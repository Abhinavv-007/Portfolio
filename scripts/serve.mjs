// Local server for dist/. It behaves like Cloudflare Pages where it matters:
// clean URLs, the _headers and _redirects files, a real 404 page, byte ranges
// for video, and the contact function mounted at /api/contact.
import http from 'node:http';
import { createReadStream, existsSync, statSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.resolve(root, process.env.DIST || 'dist');

const TYPES = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8', '.map': 'application/json',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp',
  '.avif': 'image/avif', '.ico': 'image/x-icon', '.woff2': 'font/woff2', '.woff': 'font/woff', '.mp4': 'video/mp4',
  '.webm': 'video/webm', '.txt': 'text/plain; charset=utf-8', '.xml': 'application/xml; charset=utf-8',
  '.webmanifest': 'application/manifest+json', '.wasm': 'application/wasm'
};

const glob = (pattern) => new RegExp('^' + pattern.split('*').map((s) => s.replace(/[.+?^${}()|[\]\\]/g, '\\$&')).join('(.*)').replace(/:splat/g, '(.*)') + '$');

function readHeaders() {
  const file = path.join(dist, '_headers');
  if (!existsSync(file)) return [];
  const blocks = [];
  let current = null;
  for (const line of readFileSync(file, 'utf8').split('\n')) {
    if (!line.trim() || line.trim().startsWith('#')) continue;
    if (!/^\s/.test(line)) { current = { match: glob(line.trim()), set: [], unset: [] }; blocks.push(current); continue; }
    if (!current) continue;
    const text = line.trim();
    if (text.startsWith('!')) current.unset.push(text.slice(1).trim().toLowerCase());
    else { const i = text.indexOf(':'); current.set.push([text.slice(0, i).trim(), text.slice(i + 1).trim()]); }
  }
  return blocks;
}

function readRedirects() {
  const file = path.join(dist, '_redirects');
  if (!existsSync(file)) return [];
  return readFileSync(file, 'utf8').split('\n').map((l) => l.trim()).filter((l) => l && !l.startsWith('#')).map((l) => {
    const [from, to, status] = l.split(/\s+/);
    return { match: glob(from), to, status: Number(status) || 302 };
  });
}

export function createServer({ port = 4321, live = false, quiet = false } = {}) {
  const clients = new Set();
  let headerBlocks = readHeaders();
  let redirects = readRedirects();

  const headersFor = (pathname) => {
    const out = new Map();
    for (const block of headerBlocks) {
      if (!block.match.test(pathname)) continue;
      for (const name of block.unset) out.delete(name);
      for (const [k, v] of block.set) out.set(k.toLowerCase(), [k, v]);
    }
    const headers = {};
    for (const [k, v] of out.values()) {
      // Local http cannot honour these two, and they would break testing.
      if (/^strict-transport-security$/i.test(k)) continue;
      headers[k] = v.replace(/;?\s*upgrade-insecure-requests/i, '');
    }
    return headers;
  };

  const send = (req, res, file, status = 200) => {
    const st = statSync(file);
    const ext = path.extname(file).toLowerCase();
    const url = new URL(req.url, 'http://x');
    const headers = { 'content-type': TYPES[ext] || 'application/octet-stream', 'accept-ranges': 'bytes', ...headersFor(url.pathname) };
    if (!headers['Cache-Control'] && !headers['cache-control']) headers['cache-control'] = 'no-cache';
    const range = req.headers.range && /bytes=(\d*)-(\d*)/.exec(req.headers.range);
    if (range && status === 200) {
      const start = range[1] ? Number(range[1]) : 0;
      const end = range[2] ? Math.min(Number(range[2]), st.size - 1) : st.size - 1;
      res.writeHead(206, { ...headers, 'content-range': `bytes ${start}-${end}/${st.size}`, 'content-length': end - start + 1 });
      if (req.method === 'HEAD') return res.end();
      return createReadStream(file, { start, end }).pipe(res);
    }
    if (live && ext === '.html' && req.method !== 'HEAD') {
      const body = readFileSync(file, 'utf8').replace('</body>', '<script src="/__live.js"></script></body>');
      res.writeHead(status, { ...headers, 'content-length': Buffer.byteLength(body) });
      return res.end(body);
    }
    res.writeHead(status, { ...headers, 'content-length': st.size });
    if (req.method === 'HEAD') return res.end();
    createReadStream(file).pipe(res);
  };

  const isFile = (f) => existsSync(f) && statSync(f).isFile();

  const server = http.createServer(async (req, res) => {
    try {
      const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
      let pathname = decodeURIComponent(url.pathname);
      let rewritten = false;

      if (live && pathname === '/__live') {
        res.writeHead(200, { 'content-type': 'text/event-stream', 'cache-control': 'no-store', connection: 'keep-alive' });
        res.write('retry: 400\n\n');
        clients.add(res);
        req.on('close', () => clients.delete(res));
        return;
      }
      if (live && pathname === '/__live.js') {
        res.writeHead(200, { 'content-type': 'text/javascript' });
        return res.end('new EventSource("/__live").onmessage=function(){location.reload()};');
      }

      if (pathname === '/api/contact') {
        if (process.env.CONTACT_STUB === 'ok' && req.method === 'POST') {
          let body = '';
          for await (const chunk of req) body += chunk;
          if (!quiet) console.log('contact (stub):', body.slice(0, 300));
          res.writeHead(200, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' });
          return res.end(JSON.stringify({ ok: true }));
        }
        const mod = await import(pathToFileURL(path.join(root, 'functions/api/contact.js')).href);
        const chunks = [];
        for await (const chunk of req) chunks.push(chunk);
        const request = new Request(url, { method: req.method, headers: req.headers, body: ['GET', 'HEAD'].includes(req.method) ? undefined : Buffer.concat(chunks) });
        const handler = { GET: mod.onRequestGet, POST: mod.onRequestPost, OPTIONS: mod.onRequestOptions }[req.method];
        const response = handler ? await handler({ request, env: process.env }) : new Response('Method not allowed', { status: 405 });
        res.writeHead(response.status, Object.fromEntries(response.headers));
        return res.end(Buffer.from(await response.arrayBuffer()));
      }

      for (const r of redirects) {
        const m = r.match.exec(pathname);
        if (!m) continue;
        const target = r.to.replace(':splat', m[1] || '');
        if (r.status === 200) {
          const rewrittenUrl = new URL(target, url);
          if (rewrittenUrl.pathname.endsWith('/index.html')) {
            res.writeHead(308, { location: rewrittenUrl.pathname.replace(/index\.html$/, '') + rewrittenUrl.search });
            return res.end();
          }
          pathname = rewrittenUrl.pathname;
          rewritten = true;
          break;
        }
        res.writeHead(r.status, { location: target });
        return res.end();
      }

      const base = path.join(dist, pathname);
      if (!base.startsWith(dist)) { res.writeHead(403); return res.end(); }
      if (rewritten && isFile(base)) return send(req, res, base);

      if (pathname.endsWith('/')) {
        if (isFile(path.join(base, 'index.html'))) return send(req, res, path.join(base, 'index.html'));
      } else if (isFile(base) && !pathname.endsWith('.html')) {
        return send(req, res, base);
      } else if (pathname.endsWith('.html') && isFile(base)) {
        // Pages serves /page.html at /page.
        res.writeHead(308, { location: pathname.replace(/(\/index)?\.html$/, '') || '/' });
        return res.end();
      } else if (isFile(base + '.html')) {
        return send(req, res, base + '.html');
      } else if (isFile(path.join(base, 'index.html'))) {
        res.writeHead(308, { location: pathname + '/' + url.search });
        return res.end();
      }

      const notFound = path.join(dist, '404.html');
      if (isFile(notFound)) return send(req, res, notFound, 404);
      res.writeHead(404, { 'content-type': 'text/plain' });
      res.end('Not found');
    } catch (error) {
      console.error(error);
      res.writeHead(500, { 'content-type': 'text/plain' });
      res.end('Server error');
    }
  });

  server.listen(port, '127.0.0.1', () => { if (!quiet) console.log(`serving dist/ at http://127.0.0.1:${port}`); });
  return {
    server,
    reload() {
      headerBlocks = readHeaders();
      redirects = readRedirects();
      for (const res of clients) res.write('data: reload\n\n');
    }
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const port = Number(process.env.PORT || process.argv[2] || 4321);
  createServer({ port });
}
