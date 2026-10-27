// Сборка без зависимостей.
//   node scripts/build.js  →  dist/                     сайт: хэшированные ассеты, PWA, предсжатые .br/.gz
//                             release/ОТП-Мания.html    один файл для показа без интернета и сервера
// SITE_URL=https://mania.example.ru делает ссылку на картинку превью абсолютной (нужно Telegram и соцсетям).
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const zlib = require('zlib');

const ROOT = path.resolve(__dirname, '..');
const SRC = path.join(ROOT, 'src');
const PUB = path.join(ROOT, 'public');
const DIST = path.join(ROOT, 'dist');
const REL = path.join(ROOT, 'release');
const SITE_URL = (process.env.SITE_URL || '').trim().replace(/\/+$/, '');

const read = (p) => fs.readFileSync(p, 'utf8');
const hash = (s) => crypto.createHash('sha256').update(s).digest('hex').slice(0, 10);
const kb = (n) => `${(n / 1024).toFixed(0)} КБ`;

function copyDir(from, to) {
  fs.mkdirSync(to, { recursive: true });
  for (const e of fs.readdirSync(from, { withFileTypes: true })) {
    const a = path.join(from, e.name), b = path.join(to, e.name);
    if (e.isDirectory()) copyDir(a, b); else fs.copyFileSync(a, b);
  }
}
function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)]));
}

// ---------- исходники ----------
const html = read(path.join(SRC, 'index.html'));
const cssFiles = [...html.matchAll(/<link rel="stylesheet" href="([^"]+)">/g)].map((m) => m[1]);
const jsFiles = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map((m) => m[1]);
const css = cssFiles.map((f) => read(path.join(SRC, f))).join('\n');
const js = jsFiles.map((f) => `/* ${f} */\n${read(path.join(SRC, f))}`).join('\n;\n');
const version = hash(css + js);
const cssName = `assets/app.${hash(css)}.css`;
const jsName = `assets/app.${hash(js)}.js`;
const strip = (h) => h.replace(/\s*<link rel="stylesheet" href="[^"]+">/g, '').replace(/\s*<script src="[^"]+"><\/script>/g, '');

// ---------- сайт ----------
const TITLE = 'ОТП Мания — цифровой офис сотрудника';
const DESC = 'Демо-стенд: ОТП Офис, аватар и гардероб, бонусы, «Выбор коллег» и кабинет руководителя.';
const abs = (p) => (SITE_URL ? `${SITE_URL}/${p}` : p);
const meta = [
  '<meta name="robots" content="noindex, nofollow">',
  '<meta name="theme-color" content="#C1FF05">',
  `<meta name="om-build" content="${version}">`,
  '<link rel="icon" href="favicon.svg" type="image/svg+xml">',
  '<link rel="icon" href="icons/icon-192.png" sizes="192x192" type="image/png">',
  '<link rel="apple-touch-icon" href="icons/apple-touch-icon.png">',
  '<link rel="manifest" href="manifest.webmanifest">',
  '<meta property="og:type" content="website">',
  '<meta property="og:locale" content="ru_RU">',
  '<meta property="og:site_name" content="ОТП Мания">',
  `<meta property="og:title" content="${TITLE}">`,
  `<meta property="og:description" content="${DESC}">`,
  `<meta property="og:image" content="${abs('og.png')}">`,
  '<meta property="og:image:width" content="1200">',
  '<meta property="og:image:height" content="630">',
  SITE_URL ? `<meta property="og:url" content="${SITE_URL}/">` : '',
  '<meta name="twitter:card" content="summary_large_image">',
].filter(Boolean).map((l) => '  ' + l).join('\n');

const site = strip(html)
  .replace('</head>', `${meta}\n  <link rel="stylesheet" href="${cssName}">\n</head>`)
  .replace('</body>', `  <script src="${jsName}"></script>\n</body>`);

fs.rmSync(DIST, { recursive: true, force: true });
copyDir(PUB, DIST);
fs.mkdirSync(path.join(DIST, 'assets'), { recursive: true });
fs.writeFileSync(path.join(DIST, cssName), css);
fs.writeFileSync(path.join(DIST, jsName), js);
fs.writeFileSync(path.join(DIST, 'index.html'), site);

const precache = ['./', cssName, jsName, 'favicon.svg', 'manifest.webmanifest']
  .concat(fs.existsSync(path.join(PUB, 'icons')) ? fs.readdirSync(path.join(PUB, 'icons')).map((f) => 'icons/' + f) : []);
fs.writeFileSync(path.join(DIST, 'sw.js'), read(path.join(__dirname, 'sw.template.js'))
  .replace('__VERSION__', version)
  .replace('__PRECACHE__', JSON.stringify(precache)));

// Предсжатые копии: Caddy и nginx отдают их без сжатия на лету
const TEXT = ['.html', '.css', '.js', '.svg', '.webmanifest', '.txt', '.json'];
let raw = 0, br = 0;
for (const f of walk(DIST)) {
  if (!TEXT.includes(path.extname(f))) continue;
  const buf = fs.readFileSync(f);
  const b = zlib.brotliCompressSync(buf, { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 11 } });
  fs.writeFileSync(f + '.br', b);
  fs.writeFileSync(f + '.gz', zlib.gzipSync(buf, { level: 9 }));
  raw += buf.length;
  br += b.length;
}

// ---------- один файл ----------
const favicon = 'data:image/svg+xml,' + encodeURIComponent(read(path.join(PUB, 'favicon.svg')));
const single = strip(html)
  .replace('</head>', `  <meta name="robots" content="noindex, nofollow">\n  <link rel="icon" href="${favicon}">\n  <style>\n${css}\n</style>\n</head>`)
  .replace('</body>', `  <script>\n${js.replace(/<\/script/gi, '<\\/script')}\n</script>\n</body>`);
fs.mkdirSync(REL, { recursive: true });
const singlePath = path.join(REL, 'ОТП-Мания.html');
fs.writeFileSync(singlePath, single);

console.log(`Сайт:      dist/  (версия ${version}, текст ${kb(raw)} → ${kb(br)} в brotli)`);
console.log(`Один файл: ${path.relative(ROOT, singlePath)}  (${kb(fs.statSync(singlePath).size)})`);
if (!SITE_URL) console.log('Подсказка: задайте SITE_URL=https://ваш-домен, чтобы превью ссылки в Telegram показывало картинку.');
