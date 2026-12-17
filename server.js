// Kleinstaaterei: a static file server for Heroku, with no dependencies.
// Serves ./public on $PORT, gzips text files once and keeps them in memory,
// and refuses any path that leaves ./public.
'use strict';

const http = require('http');
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const ROOT = path.join(__dirname, 'public');
const PORT = Number(process.env.PORT) || 5000;

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.yaml': 'text/plain; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.mp3': 'audio/mpeg',
  '.ogg': 'audio/ogg',
  '.wav': 'audio/wav',
  '.woff2': 'font/woff2',
};
const TEXT = new Set(['.html', '.js', '.css', '.json', '.yaml', '.txt', '.svg']);

// path -> { body, gz, type, etag }; the game files never change while the dyno runs
const cache = new Map();

function load(file) {
  if (cache.has(file)) return cache.get(file);
  const body = fs.readFileSync(file);
  const ext = path.extname(file).toLowerCase();
  const entry = {
    body,
    gz: TEXT.has(ext) ? zlib.gzipSync(body, { level: 9 }) : null,
    type: TYPES[ext] || 'application/octet-stream',
    etag: '"' + require('crypto').createHash('sha1').update(body).digest('base64').slice(0, 27) + '"',
  };
  cache.set(file, entry);
  return entry;
}

function resolve(urlPath) {
  let p;
  try { p = decodeURIComponent(urlPath.split('?')[0]); } catch { return null; }
  if (p.includes('\0')) return null;
  if (p.endsWith('/')) p += 'index.html';
  const file = path.normalize(path.join(ROOT, p));
  if (file !== ROOT && !file.startsWith(ROOT + path.sep)) return null;
  try { return fs.statSync(file).isFile() ? file : null; } catch { return null; }
}

const server = http.createServer((req, res) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');

  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, { Allow: 'GET, HEAD' });
    return res.end();
  }
  const file = resolve(req.url);
  if (!file) {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    return res.end('Not found');
  }
  const e = load(file);
  const headers = {
    'Content-Type': e.type,
    ETag: e.etag,
    // the page is small and changes with each deploy; scripts are revalidated by ETag
    'Cache-Control': 'no-cache',
    Vary: 'Accept-Encoding',
  };
  if (req.headers['if-none-match'] === e.etag) {
    res.writeHead(304, headers);
    return res.end();
  }
  const gzip = e.gz && /\bgzip\b/.test(req.headers['accept-encoding'] || '');
  const body = gzip ? e.gz : e.body;
  if (gzip) headers['Content-Encoding'] = 'gzip';
  headers['Content-Length'] = body.length;
  res.writeHead(200, headers);
  res.end(req.method === 'HEAD' ? undefined : body);
});

server.listen(PORT, () => console.log(`Kleinstaaterei listening on port ${PORT}`));
