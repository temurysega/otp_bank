// Заголовки безопасности и кэширования. Те же правила продублированы в deploy/Caddyfile
// и deploy/nginx/*.conf — при изменении поправьте все три места.
const CSP = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' https://fonts.gstatic.com",
  "img-src 'self' data: blob:",
  "connect-src 'self'",
  "manifest-src 'self'",
  "worker-src 'self'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  "object-src 'none'",
].join('; ');

const SECURITY_HEADERS = {
  'Content-Security-Policy': CSP,
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=()',
  'Cross-Origin-Opener-Policy': 'same-origin',
  'X-Robots-Tag': 'noindex, nofollow',
};

// Файлы с хэшем в имени кэшируются навсегда, точка входа — никогда
function cacheControl(rel) {
  if (rel.startsWith('assets/')) return 'public, max-age=31536000, immutable';
  if (rel === '' || rel === 'index.html' || rel === 'sw.js' || rel.endsWith('.webmanifest')) return 'no-cache';
  return 'public, max-age=86400';
}

module.exports = { CSP, SECURITY_HEADERS, cacheControl };
