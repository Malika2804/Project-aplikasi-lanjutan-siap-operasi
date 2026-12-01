function computeCrc32Bytes(bytes: Uint8Array): number {
  let crc = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) {
    crc ^= bytes[i];
    for (let bit = 0; bit < 8; bit++) {
      crc = crc & 1 ? (crc >>> 1) ^ 0xedb88320 : crc >>> 1;
    }
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function buildStoreZipUint8Array(entries: { name: string; content: string }[]): Uint8Array {
  const encoder = new TextEncoder();
  const prepared = entries.map((entry) => {
    const nameBytes = encoder.encode(entry.name);
    const dataBytes = encoder.encode(entry.content);
    const crc = computeCrc32Bytes(dataBytes);
    return { nameBytes, dataBytes, crc, offset: 0 };
  });

  let localTotal = 0;
  let centralTotal = 0;
  for (let i = 0; i < prepared.length; i++) {
    prepared[i].offset = localTotal;
    localTotal += 30 + prepared[i].nameBytes.length + prepared[i].dataBytes.length;
    centralTotal += 46 + prepared[i].nameBytes.length;
  }

  const out = new Uint8Array(localTotal + centralTotal + 22);
  const view = new DataView(out.buffer);
  const dosTime = (9 << 11) | (0 << 5) | 0;
  const dosDate = ((2026 - 1980) << 9) | (11 << 5) | 1;

  let pos = 0;
  for (let i = 0; i < prepared.length; i++) {
    const item = prepared[i];
    view.setUint32(pos, 0x04034b50, true);
    view.setUint16(pos + 4, 20, true);
    view.setUint16(pos + 6, 0x0800, true);
    view.setUint16(pos + 8, 0, true);
    view.setUint16(pos + 10, dosTime, true);
    view.setUint16(pos + 12, dosDate, true);
    view.setUint32(pos + 14, item.crc, true);
    view.setUint32(pos + 18, item.dataBytes.length, true);
    view.setUint32(pos + 22, item.dataBytes.length, true);
    view.setUint16(pos + 26, item.nameBytes.length, true);
    view.setUint16(pos + 28, 0, true);
    pos += 30;
    out.set(item.nameBytes, pos);
    pos += item.nameBytes.length;
    out.set(item.dataBytes, pos);
    pos += item.dataBytes.length;
  }

  const centralStart = pos;
  const unixFileAttrs = (0o100644 << 16) >>> 0;
  for (let i = 0; i < prepared.length; i++) {
    const item = prepared[i];
    view.setUint32(pos, 0x02014b50, true);
    view.setUint16(pos + 4, 0x0314, true);
    view.setUint16(pos + 6, 20, true);
    view.setUint16(pos + 8, 0x0800, true);
    view.setUint16(pos + 10, 0, true);
    view.setUint16(pos + 12, dosTime, true);
    view.setUint16(pos + 14, dosDate, true);
    view.setUint32(pos + 16, item.crc, true);
    view.setUint32(pos + 20, item.dataBytes.length, true);
    view.setUint32(pos + 24, item.dataBytes.length, true);
    view.setUint16(pos + 28, item.nameBytes.length, true);
    view.setUint16(pos + 30, 0, true);
    view.setUint16(pos + 32, 0, true);
    view.setUint16(pos + 34, 0, true);
    view.setUint16(pos + 36, 0, true);
    view.setUint32(pos + 38, unixFileAttrs, true);
    view.setUint32(pos + 42, item.offset, true);
    pos += 46;
    out.set(item.nameBytes, pos);
    pos += item.nameBytes.length;
  }

  view.setUint32(pos, 0x06054b50, true);
  view.setUint16(pos + 4, 0, true);
  view.setUint16(pos + 6, 0, true);
  view.setUint16(pos + 8, prepared.length, true);
  view.setUint16(pos + 10, prepared.length, true);
  view.setUint32(pos + 12, centralTotal, true);
  view.setUint32(pos + 16, centralStart, true);
  view.setUint16(pos + 20, 0, true);

  return out;
}

async function fetchStandaloneHtmlContent(): Promise<string> {
  const res = await fetch('/standalone-siap-operasi.html');
  if (!res.ok) {
    throw new Error('Tidak dapat membaca berkas standalone HTML.');
  }
  return res.text();
}

function triggerBlobDownload(blob: Blob, filename: string): void {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(link.href), 2000);
}

export async function downloadStandaloneIndexHtml(): Promise<void> {
  const htmlContent = await fetchStandaloneHtmlContent();
  triggerBlobDownload(new Blob([htmlContent], { type: 'text/html;charset=utf-8' }), 'index.html');
}

export async function downloadNetlifyZipBundle(): Promise<void> {
  try {
    const prebuiltRes = await fetch('/siap-operasi-netlify.zip');
    if (prebuiltRes.ok) {
      const contentType = prebuiltRes.headers.get('content-type') || '';
      if (!contentType.includes('text/html')) {
        const buf = await prebuiltRes.arrayBuffer();
        if (buf.byteLength > 100) {
          triggerBlobDownload(
            new Blob([buf], { type: 'application/zip' }),
            'siap-operasi-netlify.zip'
          );
          return;
        }
      }
    }
  } catch {
    // fallback to client-side ZIP assembly
  }

  const cleanHtml = await fetchStandaloneHtmlContent();
  const redirectsContent = '/* /index.html 200\n';

  const entries: { name: string; content: string }[] = [
    { name: 'index.html', content: cleanHtml },
    { name: '_redirects', content: redirectsContent },
  ];

  try {
    const formRes = await fetch('/formulir-pengumpulan-data.html');
    if (formRes.ok) {
      const formHtml = await formRes.text();
      if (formHtml.includes('Formulir Pengumpulan Data')) {
        entries.push({ name: 'formulir-pengumpulan-data.html', content: formHtml });
      }
    }
  } catch {
    // optional companion form
  }

  const zipBytes = buildStoreZipUint8Array(entries);

  triggerBlobDownload(
    new Blob([zipBytes.buffer as ArrayBuffer], { type: 'application/zip' }),
    'siap-operasi-netlify.zip'
  );
}

export function sha256Hex(input: string): string {
  function rightRotate(value: number, amount: number): number {
    return (value >>> amount) | (value << (32 - amount));
  }
  const maxWord = Math.pow(2, 32);
  let ascii = input;
  let result = '';
  const words: number[] = [];
  const asciiBitLength = ascii.length * 8;
  let hash: number[] = [];
  const k: number[] = [];
  let primeCounter = 0;
  const isComposite: Record<number, number> = {};
  for (let candidate = 2; primeCounter < 64; candidate++) {
    if (!isComposite[candidate]) {
      for (let i = 0; i < 313; i += candidate) {
        isComposite[i] = candidate;
      }
      hash[primeCounter] = (Math.pow(candidate, 0.5) * maxWord) | 0;
      k[primeCounter++] = (Math.pow(candidate, 1 / 3) * maxWord) | 0;
    }
  }
  ascii += '\x80';
  while ((ascii.length % 64) - 56) ascii += '\x00';
  for (let i = 0; i < ascii.length; i++) {
    const j = ascii.charCodeAt(i);
    if (j >> 8) return '';
    words[i >> 2] = (words[i >> 2] || 0) | (j << (((3 - i) % 4) * 8));
  }
  words[words.length] = (asciiBitLength / maxWord) | 0;
  words[words.length] = asciiBitLength;
  for (let j = 0; j < words.length; ) {
    const w = words.slice(j, (j += 16));
    const oldHash = hash;
    hash = hash.slice(0, 8);
    for (let i = 0; i < 64; i++) {
      const w15 = w[i - 15] || 0;
      const w2 = w[i - 2] || 0;
      const a = hash[0];
      const e = hash[4];
      const wVal =
        i < 16
          ? w[i] || 0
          : ((w[i - 16] || 0) +
              (rightRotate(w15, 7) ^ rightRotate(w15, 18) ^ (w15 >>> 3)) +
              (w[i - 7] || 0) +
              (rightRotate(w2, 17) ^ rightRotate(w2, 19) ^ (w2 >>> 10))) |
            0;
      w[i] = wVal;
      const temp1 =
        (hash[7] +
          (rightRotate(e, 6) ^ rightRotate(e, 11) ^ rightRotate(e, 25)) +
          ((e & hash[5]) ^ (~e & hash[6])) +
          k[i] +
          wVal) |
        0;
      const temp2 =
        ((rightRotate(a, 2) ^ rightRotate(a, 13) ^ rightRotate(a, 22)) +
          ((a & hash[1]) ^ (a & hash[2]) ^ (hash[1] & hash[2]))) |
        0;
      hash = [((temp1 + temp2) | 0), ...hash];
      hash[4] = (hash[4] + temp1) | 0;
    }
    for (let i = 0; i < 8; i++) {
      hash[i] = (hash[i] + oldHash[i]) | 0;
    }
  }
  for (let i = 0; i < 8; i++) {
    for (let j = 3; j + 1; j--) {
      const b = (hash[i] >> (j * 8)) & 255;
      result += (b < 16 ? '0' : '') + b.toString(16);
    }
  }
  return result;
}
