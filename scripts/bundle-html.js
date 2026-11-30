import fs from 'fs';
import path from 'path';

const distHtmlPath = path.resolve('dist/index.html');
if (!fs.existsSync(distHtmlPath)) {
  console.log('dist/index.html not found, skipping standalone html bundling.');
  process.exit(0);
}

let html = fs.readFileSync(distHtmlPath, 'utf8');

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

console.log(`✅ Berhasil membundel HTML mandiri (${Object.keys(imageMap).length / 3} gambar Base64 tertanam, sintaks terverifikasi)!`);
