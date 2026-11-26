// Basit yerel sunucu (Node.js). Siteyi http://localhost:8080 adresinde açar.
// Neden gerekli? Tarayıcılar JavaScript modüllerini "file://" ile açılan
// sayfalarda güvenlik nedeniyle yüklemez. Bu yüzden siteyi küçük bir sunucuyla açıyoruz.
// Çalıştırmak için:  node sunucu.js
const http = require('http');
const fs = require('fs');
const path = require('path');

const KOK = __dirname;
const PORT = Number(process.env.PORT) || 8080;
const TURLER = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json',
  '.glb': 'model/gltf-binary',
  '.bin': 'application/octet-stream',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
};

http.createServer((istek, yanit) => {
  let yol = decodeURIComponent(new URL(istek.url, 'http://x').pathname);
  if (yol.endsWith('/')) yol += 'index.html';
  const dosya = path.normalize(path.join(KOK, yol));
  if (!dosya.startsWith(KOK)) { yanit.writeHead(403); yanit.end('Yasak'); return; }
  fs.stat(dosya, (hata, bilgi) => {
    if (hata || !bilgi.isFile()) { yanit.writeHead(404); yanit.end('Bulunamadı'); return; }
    yanit.writeHead(200, {
      'Content-Type': TURLER[path.extname(dosya).toLowerCase()] || 'application/octet-stream',
      'Content-Length': bilgi.size,
      'Cache-Control': 'no-cache',
    });
    fs.createReadStream(dosya).pipe(yanit);
  });
}).listen(PORT, () => {
  console.log('Kültürel Miras 3D Gezi hazır:  http://localhost:' + PORT);
  console.log('Kapatmak için bu pencerede Ctrl + C tuşlarına basın.');
});
