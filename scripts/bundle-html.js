import fs from 'fs';
import path from 'path';
import zlib from 'zlib';

function crc32Buffer(buf) {
  let crc = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    crc ^= buf[i];
    for (let bit = 0; bit < 8; bit++) {
      crc = crc & 1 ? (crc >>> 1) ^ 0xedb88320 : crc >>> 1;
    }
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function buildDeflateZipBuffer(entries) {
  const prepared = entries.map((entry) => {
    const nameBytes = Buffer.from(entry.name, 'utf8');
    const rawBytes = Buffer.isBuffer(entry.content)
      ? entry.content
      : Buffer.from(entry.content, 'utf8');
    const compressedBytes = zlib.deflateRawSync(rawBytes, { level: 9 });
    const useDeflate = compressedBytes.length < rawBytes.length;
    const payloadBytes = useDeflate ? compressedBytes : rawBytes;
    const method = useDeflate ? 8 : 0;
    const crc = crc32Buffer(rawBytes);
    return {
      nameBytes,
      rawLength: rawBytes.length,
      payloadBytes,
      method,
      crc,
      offset: 0,
    };
  });

  let localTotal = 0;
  let centralTotal = 0;
  for (const item of prepared) {
    item.offset = localTotal;
    localTotal += 30 + item.nameBytes.length + item.payloadBytes.length;
    centralTotal += 46 + item.nameBytes.length;
  }

  const out = Buffer.alloc(localTotal + centralTotal + 22);
  const now = new Date();
  const dosTime =
    ((now.getHours() & 0x1f) << 11) |
    ((now.getMinutes() & 0x3f) << 5) |
    ((now.getSeconds() >> 1) & 0x1f);
  const dosDate =
    (((Math.max(1980, now.getFullYear()) - 1980) & 0x7f) << 9) |
    (((now.getMonth() + 1) & 0x0f) << 5) |
    (now.getDate() & 0x1f);
  const unixFileAttrs = (0o100644 << 16) >>> 0;

  let pos = 0;
  for (const item of prepared) {
    out.writeUInt32LE(0x04034b50, pos);
    out.writeUInt16LE(20, pos + 4);
    out.writeUInt16LE(0x0800, pos + 6);
    out.writeUInt16LE(item.method, pos + 8);
    out.writeUInt16LE(dosTime, pos + 10);
    out.writeUInt16LE(dosDate, pos + 12);
    out.writeUInt32LE(item.crc, pos + 14);
    out.writeUInt32LE(item.payloadBytes.length, pos + 18);
    out.writeUInt32LE(item.rawLength, pos + 22);
    out.writeUInt16LE(item.nameBytes.length, pos + 26);
    out.writeUInt16LE(0, pos + 28);
    pos += 30;
    item.nameBytes.copy(out, pos);
    pos += item.nameBytes.length;
    item.payloadBytes.copy(out, pos);
    pos += item.payloadBytes.length;
  }

  const centralStart = pos;
  for (const item of prepared) {
    out.writeUInt32LE(0x02014b50, pos);
    out.writeUInt16LE(0x0314, pos + 4);
    out.writeUInt16LE(20, pos + 6);
    out.writeUInt16LE(0x0800, pos + 8);
    out.writeUInt16LE(item.method, pos + 10);
    out.writeUInt16LE(dosTime, pos + 12);
    out.writeUInt16LE(dosDate, pos + 14);
    out.writeUInt32LE(item.crc, pos + 16);
    out.writeUInt32LE(item.payloadBytes.length, pos + 20);
    out.writeUInt32LE(item.rawLength, pos + 24);
    out.writeUInt16LE(item.nameBytes.length, pos + 28);
    out.writeUInt16LE(0, pos + 30);
    out.writeUInt16LE(0, pos + 32);
    out.writeUInt16LE(0, pos + 34);
    out.writeUInt16LE(0, pos + 36);
    out.writeUInt32LE(unixFileAttrs, pos + 38);
    out.writeUInt32LE(item.offset, pos + 42);
    pos += 46;
    item.nameBytes.copy(out, pos);
    pos += item.nameBytes.length;
  }

  out.writeUInt32LE(0x06054b50, pos);
  out.writeUInt16LE(0, pos + 4);
  out.writeUInt16LE(0, pos + 6);
  out.writeUInt16LE(prepared.length, pos + 8);
  out.writeUInt16LE(prepared.length, pos + 10);
  out.writeUInt32LE(centralTotal, pos + 12);
  out.writeUInt32LE(centralStart, pos + 16);
  out.writeUInt16LE(0, pos + 20);

  return out;
}

const distHtmlPath = path.resolve('dist/index.html');
if (!fs.existsSync(distHtmlPath)) {
  console.log('dist/index.html not found, skipping standalone html bundling.');
  process.exit(0);
}

const distRawHtml = fs.readFileSync(distHtmlPath, 'utf8');
let html = distRawHtml;

// 1. Baca dan encode seluruh gambar aset (banner, icon, dan gambar domain checklist) ke Base64 Data URI
const assetsDir = path.resolve('public/assets');
const imageMap = {};
if (fs.existsSync(assetsDir)) {
  const files = fs.readdirSync(assetsDir);
  for (const file of files) {
    if (!/\.(jpe?g|png|webp)$/i.test(file)) continue;
    const imgPath = path.join(assetsDir, file);
    const ext = file.toLowerCase().endsWith('.png')
      ? 'png'
      : file.toLowerCase().endsWith('.webp')
        ? 'webp'
        : 'jpeg';
    const b64 = fs.readFileSync(imgPath).toString('base64');
    const dataUri = `data:image/${ext};base64,${b64}`;
    imageMap[`/assets/${file}`] = dataUri;
    imageMap[`assets/${file}`] = dataUri;
    imageMap[`./assets/${file}`] = dataUri;
  }
}

// 2. Gantikan link stylesheet eksternal dengan inline <style> (gunakan function replacer agar aman dari pola '$')
html = html.replace(/<link rel="stylesheet"[^>]*href="([^"]+)"[^>]*>/g, (match, href) => {
  const cleanPath = href.startsWith('/') ? href.slice(1) : href;
  const filePath = path.resolve('dist', cleanPath);
  if (fs.existsSync(filePath)) {
    let css = fs.readFileSync(filePath, 'utf8');
    for (const [orig, b64] of Object.entries(imageMap)) {
      css = css.split(orig).join(b64);
    }
    return `<style>\n${css}\n</style>`;
  }
  return match;
});

// 3. Baca skrip JS dari dist/assets/*.js dan hapus tag <script type="module" ...> dari <head>
let bundledJs = '';
html = html.replace(/<script type="module"[^>]*src="([^"]+)"[^>]*><\/script>/g, (match, src) => {
  const cleanPath = src.startsWith('/') ? src.slice(1) : src;
  const filePath = path.resolve('dist', cleanPath);
  if (fs.existsSync(filePath)) {
    bundledJs = fs.readFileSync(filePath, 'utf8');
    return '';
  }
  return match;
});

// 4. Gantikan path gambar di HTML dengan Base64
for (const [orig, b64] of Object.entries(imageMap)) {
  html = html.split(orig).join(b64);
}

// 5. Gantikan path gambar di JavaScript bundle dengan Base64 & verifikasi sintaks
if (bundledJs) {
  for (const [orig, b64] of Object.entries(imageMap)) {
    bundledJs = bundledJs.split(`"${orig}"`).join(`"${b64}"`);
    bundledJs = bundledJs.split(`'${orig}'`).join(`'${b64}'`);
  }

  // Bungkus dalam IIFE agar variabel top-level aman pada skrip HTML klasik/offline
  // Escape </script> dan <!-- agar parser HTML tidak terputus
  const safeJs = `(function(){\n${bundledJs}\n})();`
    .replace(/<\/script>/gi, '<\\/script>')
    .replace(/<!--/g, '<\\!--');

  // Validasi sintaks JavaScript sebelum menulis file agar tidak pernah layar putih
  try {
    new Function(safeJs);
  } catch (err) {
    console.error('GAGAL validasi sintaks JS bundel HTML mandiri:', err);
    process.exit(1);
  }

  const scriptTag = `<script>\n${safeJs}\n</script>\n</body>`;
  // PENTING: gunakan function replacer () => scriptTag agar $& / $' di kode minified tidak merusak JS!
  if (html.includes('</body>')) {
    html = html.replace('</body>', () => scriptTag);
  } else {
    html += `<script>\n${safeJs}\n</script>`;
  }
}

// 6. Tulis berkas HTML mandiri
if (!fs.existsSync('public')) {
  fs.mkdirSync('public', { recursive: true });
}

fs.writeFileSync('public/standalone-siap-operasi.html', html, 'utf8');
fs.writeFileSync('public/siap-operasi-terbaru.html', html, 'utf8');
fs.writeFileSync('dist/standalone-siap-operasi.html', html, 'utf8');
fs.writeFileSync('dist/siap-operasi-terbaru.html', html, 'utf8');

// 7. Buat paket siap-operasi-netlify.zip bersih dari hasil build dist/ + _redirects (izin 0644, tanpa netlify.toml)
const netlifyEntries = [
  { name: 'index.html', content: distRawHtml },
  { name: '_redirects', content: '/* /index.html 200\n' },
];

const distAssetsDir = path.resolve('dist/assets');
if (fs.existsSync(distAssetsDir)) {
  const assetFiles = fs.readdirSync(distAssetsDir);
  for (const file of assetFiles) {
    const fullPath = path.join(distAssetsDir, file);
    if (fs.statSync(fullPath).isFile()) {
      netlifyEntries.push({
        name: `assets/${file}`,
        content: fs.readFileSync(fullPath),
      });
    }
  }
}

const formHtmlPath = path.resolve('public/formulir-pengumpulan-data.html');
if (fs.existsSync(formHtmlPath)) {
  netlifyEntries.push({
    name: 'formulir-pengumpulan-data.html',
    content: fs.readFileSync(formHtmlPath),
  });
}

const zipBuffer = buildDeflateZipBuffer(netlifyEntries);
fs.writeFileSync('public/siap-operasi-netlify.zip', zipBuffer);
fs.writeFileSync('dist/siap-operasi-netlify.zip', zipBuffer);

// 8. Salin output statis bersih ke folder netlify-dist/ agar ZIP source code langsung siap unggah ke Netlify
const netlifyDistDir = path.resolve('netlify-dist');
fs.rmSync(netlifyDistDir, { recursive: true, force: true });
for (const entry of netlifyEntries) {
  const destPath = path.join(netlifyDistDir, entry.name);
  fs.mkdirSync(path.dirname(destPath), { recursive: true });
  fs.writeFileSync(destPath, entry.content);
}

console.log(
  `✅ Berhasil membundel HTML mandiri (${Object.keys(imageMap).length / 3} gambar Base64), netlify-dist/, & siap-operasi-netlify.zip (${Math.round(zipBuffer.length / 1024)} KB, ${netlifyEntries.length} berkas, izin 0644)!`
);
