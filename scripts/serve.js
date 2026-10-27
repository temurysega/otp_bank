// Локальный сервер без зависимостей.
//   node scripts/serve.js src          — разработка: отдаёт исходники без кэша
//   node scripts/serve.js dist --prod  — проверка продакшен-сборки с теми же заголовками, что на сервере
const http = require('http');
const fs = require('fs');
const path = require('path');
const { SECURITY_HEADERS, cacheControl } = require('./headers');

const args = process.argv.slice(2);
const prod = args.includes('--prod');
const dir = args.find((a) => !a.startsWith('--')) || 'src';
const root = path.resolve(__dirname, '..', dir);
const port = Number(process.env.PORT || (prod ? 5181 : 5178));

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8',
  '.woff2': 'font/woff2',
};

http.createServer((req, res) => {
  let urlPath;
  try { urlPath = decodeURIComponent(req.url.split('?')[0]); } catch (e) { res.writeHead(400); return res.end(); }
  let file = path.join(root, path.normalize(urlPath));
  if (!file.startsWith(root)) { res.writeHead(403); return res.end(); }
  fs.stat(file, (err, st) => {
    if (!err && st.isDirectory()) file = path.join(file, 'index.html');
    else if (err && !path.extname(file)) file = path.join(root, 'index.html');
    fs.readFile(file, (err2, buf) => {
      if (err2) { res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }); return res.end('Не найдено'); }
      const headers = { 'Content-Type': TYPES[path.extname(file).toLowerCase()] || 'application/octet-stream' };
      if (prod) Object.assign(headers, SECURITY_HEADERS, { 'Cache-Control': cacheControl(path.relative(root, file).replace(/\\/g, '/')) });
      else headers['Cache-Control'] = 'no-store';
      res.writeHead(200, headers);
      res.end(buf);
    });
  });
}).listen(port, '127.0.0.1', () => {
  console.log(`ОТП Мания: http://localhost:${port}  (${prod ? 'проверка прод-сборки' : 'разработка'}, папка ${dir})`);
});
