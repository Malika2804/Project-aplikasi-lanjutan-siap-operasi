import { DEFAULT_NETLIFY_QR_URL } from '../data/checklistData';
import { AppMode } from '../types/models';

interface QrSpecM {
  v: number;
  ec: number;
  g1: number;
  d1: number;
  g2: number;
  d2: number;
  align: number[];
}

const QR_SPECS_M: QrSpecM[] = [
  { v: 1, ec: 10, g1: 1, d1: 16, g2: 0, d2: 0, align: [] },
  { v: 2, ec: 16, g1: 1, d1: 28, g2: 0, d2: 0, align: [6, 18] },
  { v: 3, ec: 26, g1: 1, d1: 44, g2: 0, d2: 0, align: [6, 22] },
  { v: 4, ec: 18, g1: 2, d1: 32, g2: 0, d2: 0, align: [6, 26] },
  { v: 5, ec: 24, g1: 2, d1: 43, g2: 0, d2: 0, align: [6, 30] },
  { v: 6, ec: 16, g1: 4, d1: 27, g2: 0, d2: 0, align: [6, 34] },
  { v: 7, ec: 18, g1: 4, d1: 31, g2: 0, d2: 0, align: [6, 22, 38] },
  { v: 8, ec: 22, g1: 2, d1: 38, g2: 2, d2: 39, align: [6, 24, 42] },
  { v: 9, ec: 22, g1: 3, d1: 36, g2: 2, d2: 37, align: [6, 26, 46] },
  { v: 10, ec: 26, g1: 4, d1: 43, g2: 1, d2: 44, align: [6, 28, 50] },
  { v: 11, ec: 30, g1: 1, d1: 50, g2: 4, d2: 51, align: [6, 30, 54] },
  { v: 12, ec: 22, g1: 6, d1: 36, g2: 2, d2: 37, align: [6, 32, 58] },
  { v: 13, ec: 22, g1: 8, d1: 37, g2: 1, d2: 38, align: [6, 34, 62] },
  { v: 14, ec: 24, g1: 4, d1: 40, g2: 5, d2: 41, align: [6, 26, 46, 66] },
];

function utf8Bytes(str: string): number[] {
  return Array.from(new TextEncoder().encode(str));
}

function qrGfMul(x: number, y: number): number {
  let z = 0;
  for (let i = 7; i >= 0; i--) {
    z = (z << 1) ^ ((z >>> 7) * 0x11d);
    z ^= ((y >>> i) & 1) * x;
  }
  return z;
}

function qrRsRemainder(data: number[], degree: number): number[] {
  const div = new Array<number>(degree).fill(0);
  div[degree - 1] = 1;
  let root = 1;
  for (let i = 0; i < degree; i++) {
    for (let j = 0; j < degree; j++) {
      div[j] = qrGfMul(div[j], root);
      if (j + 1 < degree) div[j] ^= div[j + 1];
    }
    root = qrGfMul(root, 0x02);
  }
  const rem = new Array<number>(degree).fill(0);
  for (const b of data) {
    const first = rem.shift() ?? 0;
    const factor = b ^ first;
    rem.push(0);
    for (let j = 0; j < degree; j++) {
      rem[j] ^= qrGfMul(div[j], factor);
    }
  }
  return rem;
}

export function encodeQrMatrix(text: string): { size: number; modules: boolean[][] } {
  const payload = String(text || '').trim() || DEFAULT_NETLIFY_QR_URL;
  let bytes = utf8Bytes(payload);
  let spec = QR_SPECS_M.find((s) => {
    const totalData = s.g1 * s.d1 + s.g2 * s.d2;
    const countBits = s.v <= 9 ? 8 : 16;
    return 4 + countBits + bytes.length * 8 <= totalData * 8;
  });
  if (!spec) {
    spec = QR_SPECS_M[QR_SPECS_M.length - 1];
    let end = spec.g1 * spec.d1 + spec.g2 * spec.d2 - 3;
    while (end > 0 && (bytes[end] & 0xc0) === 0x80) end--;
    bytes = bytes.slice(0, end);
  }

  const totalDataCw = spec.g1 * spec.d1 + spec.g2 * spec.d2;
  const totalDataBits = totalDataCw * 8;
  const bits: number[] = [];
  const pushBits = (val: number, len: number) => {
    for (let i = len - 1; i >= 0; i--) bits.push((val >>> i) & 1);
  };

  pushBits(0b0100, 4);
  pushBits(bytes.length, spec.v <= 9 ? 8 : 16);
  for (const b of bytes) pushBits(b, 8);
  pushBits(0, Math.min(4, totalDataBits - bits.length));
  pushBits(0, (8 - (bits.length % 8)) % 8);
  let padToggle = true;
  while (bits.length < totalDataBits) {
    pushBits(padToggle ? 0xec : 0x11, 8);
    padToggle = !padToggle;
  }

  const dataCw = new Array<number>(totalDataCw);
  for (let i = 0; i < totalDataCw; i++) {
    let v = 0;
    for (let b = 0; b < 8; b++) v = (v << 1) | bits[i * 8 + b];
    dataCw[i] = v;
  }

  const dataBlocks: number[][] = [];
  const eccBlocks: number[][] = [];
  let offset = 0;
  for (let i = 0; i < spec.g1; i++) {
    const blk = dataCw.slice(offset, offset + spec.d1);
    offset += spec.d1;
    dataBlocks.push(blk);
    eccBlocks.push(qrRsRemainder(blk, spec.ec));
  }
  for (let i = 0; i < spec.g2; i++) {
    const blk = dataCw.slice(offset, offset + spec.d2);
    offset += spec.d2;
    dataBlocks.push(blk);
    eccBlocks.push(qrRsRemainder(blk, spec.ec));
  }

  const codewords: number[] = [];
  const maxD = Math.max(spec.d1, spec.d2);
  for (let col = 0; col < maxD; col++) {
    for (let b = 0; b < dataBlocks.length; b++) {
      if (col < dataBlocks[b].length) codewords.push(dataBlocks[b][col]);
    }
  }
  for (let col = 0; col < spec.ec; col++) {
    for (let b = 0; b < eccBlocks.length; b++) {
      codewords.push(eccBlocks[b][col]);
    }
  }

  const size = 17 + 4 * spec.v;
  const base = Array.from({ length: size }, () => new Array<boolean>(size).fill(false));
  const isFunc = Array.from({ length: size }, () => new Array<boolean>(size).fill(false));
  const setFunc = (r: number, c: number, dark: boolean) => {
    base[r][c] = dark;
    isFunc[r][c] = true;
  };

  const drawFinder = (r0: number, c0: number) => {
    for (let dy = -1; dy <= 7; dy++) {
      for (let dx = -1; dx <= 7; dx++) {
        const r = r0 + dy;
        const c = c0 + dx;
        if (r >= 0 && r < size && c >= 0 && c < size) {
          const dark =
            (dx >= 0 && dx <= 6 && (dy === 0 || dy === 6)) ||
            (dy >= 0 && dy <= 6 && (dx === 0 || dx === 6)) ||
            (dx >= 2 && dx <= 4 && dy >= 2 && dy <= 4);
          setFunc(r, c, dark);
        }
      }
    }
  };

  drawFinder(0, 0);
  drawFinder(0, size - 7);
  drawFinder(size - 7, 0);
  for (let i = 8; i < size - 8; i++) {
    setFunc(6, i, i % 2 === 0);
    setFunc(i, 6, i % 2 === 0);
  }

  const aligns = spec.align;
  for (const rC of aligns) {
    for (const cC of aligns) {
      const last = aligns[aligns.length - 1];
      if ((rC === 6 && cC === 6) || (rC === 6 && cC === last) || (rC === last && cC === 6)) {
        continue;
      }
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          setFunc(rC + dy, cC + dx, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
        }
      }
    }
  }

  const drawFormat = (grid: boolean[][], mask: number) => {
    let rem = (mask & 7) << 10;
    for (let i = 4; i >= 0; i--) {
      if (rem & (1 << (i + 10))) rem ^= 0x537 << i;
    }
    const fBits = (((mask & 7) << 10) | rem) ^ 0x5412;
    const put = (r: number, c: number, dark: boolean) => {
      grid[r][c] = dark;
      isFunc[r][c] = true;
    };
    for (let i = 0; i <= 5; i++) put(i, 8, ((fBits >>> i) & 1) !== 0);
    put(7, 8, ((fBits >>> 6) & 1) !== 0);
    put(8, 8, ((fBits >>> 7) & 1) !== 0);
    put(8, 7, ((fBits >>> 8) & 1) !== 0);
    for (let i = 9; i <= 14; i++) put(8, 14 - i, ((fBits >>> i) & 1) !== 0);
    for (let i = 0; i <= 7; i++) put(8, size - 1 - i, ((fBits >>> i) & 1) !== 0);
    for (let i = 8; i <= 14; i++) put(size - 15 + i, 8, ((fBits >>> i) & 1) !== 0);
    put(size - 8, 8, true);
  };

  drawFormat(base, 0);
  if (spec.v >= 7) {
    let rem = spec.v << 12;
    for (let i = 5; i >= 0; i--) {
      if (rem & (1 << (i + 12))) rem ^= 0x1f25 << i;
    }
    const vBits = (spec.v << 12) | rem;
    for (let i = 0; i < 18; i++) {
      const bit = ((vBits >>> i) & 1) !== 0;
      const a = size - 11 + (i % 3);
      const b = Math.floor(i / 3);
      setFunc(a, b, bit);
      setFunc(b, a, bit);
    }
  }

  let bitIdx = 0;
  const totalCwBits = codewords.length * 8;
  for (let right = size - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5;
    const upward = ((right + 1) & 2) === 0;
    for (let vert = 0; vert < size; vert++) {
      const r = upward ? size - 1 - vert : vert;
      for (let j = 0; j < 2; j++) {
        const c = right - j;
        if (!isFunc[r][c]) {
          const dark =
            bitIdx < totalCwBits
              ? ((codewords[bitIdx >>> 3] >>> (7 - (bitIdx & 7))) & 1) !== 0
              : false;
          base[r][c] = dark;
          bitIdx++;
        }
      }
    }
  }

  const calcPenalty = (grid: boolean[][]) => {
    let p = 0;
    for (let r = 0; r < size; r++) {
      let colColor = grid[r][0];
      let run = 1;
      for (let c = 1; c < size; c++) {
        if (grid[r][c] === colColor) {
          run++;
          if (run === 5) p += 3;
          else if (run > 5) p += 1;
        } else {
          colColor = grid[r][c];
          run = 1;
        }
      }
    }
    for (let c = 0; c < size; c++) {
      let rowColor = grid[0][c];
      let run = 1;
      for (let r = 1; r < size; r++) {
        if (grid[r][c] === rowColor) {
          run++;
          if (run === 5) p += 3;
          else if (run > 5) p += 1;
        } else {
          rowColor = grid[r][c];
          run = 1;
        }
      }
    }
    let darkCount = 0;
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (grid[r][c]) darkCount++;
        if (r < size - 1 && c < size - 1) {
          const v = grid[r][c];
          if (v === grid[r][c + 1] && v === grid[r + 1][c] && v === grid[r + 1][c + 1]) p += 3;
        }
      }
    }
    const total = size * size;
    const k = Math.floor((Math.abs(darkCount * 20 - total * 10) + total - 1) / total) - 1;
    if (k > 0) p += k * 10;
    return p;
  };

  let bestGrid = base;
  let bestPenalty = Infinity;
  let bestMask = 0;
  for (let mask = 0; mask < 8; mask++) {
    const cand = base.map((row) => row.slice());
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (isFunc[r][c]) continue;
        const inv =
          mask === 0
            ? (r + c) % 2 === 0
            : mask === 1
              ? r % 2 === 0
              : mask === 2
                ? c % 3 === 0
                : mask === 3
                  ? (r + c) % 3 === 0
                  : mask === 4
                    ? (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0
                    : mask === 5
                      ? ((r * c) % 2) + ((r * c) % 3) === 0
                      : mask === 6
                        ? (((r * c) % 2) + ((r * c) % 3)) % 2 === 0
                        : (((r + c) % 2) + ((r * c) % 3)) % 2 === 0;
        if (inv) cand[r][c] = !cand[r][c];
      }
    }
    drawFormat(cand, mask);
    const pen = calcPenalty(cand);
    if (pen < bestPenalty) {
      bestPenalty = pen;
      bestMask = mask;
      bestGrid = cand;
    }
  }
  drawFormat(bestGrid, bestMask);
  return { size, modules: bestGrid };
}

export function renderQrToCanvas(
  canvas: HTMLCanvasElement | null,
  url: string,
  targetPx = 480
): void {
  if (!canvas || !canvas.getContext) return;
  const qr = encodeQrMatrix(url);
  const quiet = 4;
  const totalMods = qr.size + quiet * 2;
  const scale = Math.max(4, Math.floor(targetPx / totalMods));
  const actualPx = totalMods * scale;
  canvas.width = actualPx;
  canvas.height = actualPx;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, actualPx, actualPx);
  ctx.fillStyle = '#0f172a';
  for (let r = 0; r < qr.size; r++) {
    for (let c = 0; c < qr.size; c++) {
      if (qr.modules[r][c]) {
        ctx.fillRect((c + quiet) * scale, (r + quiet) * scale, scale, scale);
      }
    }
  }
}

export function getQrShareUrl(baseUrl: string, shareMode: AppMode): string {
  if (shareMode !== 'kontrol') return baseUrl;
  try {
    const u = new URL(baseUrl);
    u.searchParams.set('mode', 'kontrol');
    return u.toString();
  } catch {
    return baseUrl + (baseUrl.includes('?') ? '&mode=kontrol' : '?mode=kontrol');
  }
}

export function isUnconfiguredQrUrl(url: string): boolean {
  const lower = String(url || '').trim().toLowerCase();
  return !lower || lower.includes('.run.app') || lower.includes('siap-operasi-edukasi.web.app');
}

export function isNetlifyHostedUrl(url: string): boolean {
  const lower = String(url || '').trim().toLowerCase();
  return lower.includes('.netlify.app') || lower.includes('.netlify.live');
}

export function downloadQrPosterPng(url: string, shareMode: AppMode = 'intervensi'): void {
  const poster = document.createElement('canvas');
  const W = 1080;
  const H = 1420;
  poster.width = W;
  poster.height = H;
  const ctx = poster.getContext('2d');
  if (!ctx) return;

  ctx.fillStyle = '#f1f5f9';
  ctx.fillRect(0, 0, W, H);

  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 4;
  ctx.fillRect(48, 48, W - 96, H - 96);
  ctx.strokeRect(48, 48, W - 96, H - 96);

  ctx.fillStyle = '#0284c7';
  ctx.fillRect(88, 88, W - 176, 212);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 54px -apple-system, BlinkMacSystemFont, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(
    shareMode === 'kontrol' ? 'SIAP OPERASI (KONTROL)' : 'SIAP OPERASI',
    W / 2,
    176
  );

  ctx.fillStyle = '#e0f2fe';
  ctx.font = '28px -apple-system, BlinkMacSystemFont, sans-serif';
  ctx.fillText('Edukasi Anestesi Pra-Bedah & Kuesioner APAIS', W / 2, 228);
  ctx.fillText('Scan QR untuk Buka di Google Chrome atau Safari', W / 2, 268);

  const qrCanvasTmp = document.createElement('canvas');
  renderQrToCanvas(qrCanvasTmp, url, 680);
  const qrLeft = Math.round((W - qrCanvasTmp.width) / 2);
  const qrTop = 345;
  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth = 3;
  ctx.strokeRect(qrLeft - 14, qrTop - 14, qrCanvasTmp.width + 28, qrCanvasTmp.height + 28);
  ctx.drawImage(qrCanvasTmp, qrLeft, qrTop);

  const guideY = qrTop + qrCanvasTmp.height + 68;
  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 32px -apple-system, BlinkMacSystemFont, sans-serif';
  ctx.fillText('Arahkan Kamera HP ke Kode QR di Atas', W / 2, guideY);

  ctx.fillStyle = '#334155';
  ctx.font = '26px -apple-system, BlinkMacSystemFont, sans-serif';
  ctx.fillText('iPhone: Otomatis ke Safari  |  Android: Otomatis ke Google Chrome', W / 2, guideY + 48);

  ctx.fillStyle = '#0369a1';
  ctx.font = 'bold 22px monospace';
  const displayUrl = url.length > 64 ? url.slice(0, 64) + '...' : url;
  ctx.fillText(displayUrl, W / 2, guideY + 108);

  const dataUrl = poster.toDataURL('image/png');
  const a = document.createElement('a');
  a.href = dataUrl;
  a.download =
    shareMode === 'kontrol'
      ? 'Kartu_QR_Siap_Operasi_Kontrol.png'
      : 'Kartu_QR_Siap_Operasi.png';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}
