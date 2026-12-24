// Local editor. Run "npm run edit" and open http://localhost:4000
// Only this computer can reach it. It is not part of the live site.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { copyFileSync, existsSync, writeFileSync } from 'node:fs';
import { extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build, loadContent, render, root } from '../src/build.js';

const PORT = 4000;
const MAX_UPLOAD = 50 * 1024 * 1024;

const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.pdf': 'application/pdf',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
};
const uploadTypes = ['.jpg', '.jpeg', '.png', '.webp', '.pdf', '.mp4', '.webm'];

// "My Photo (1).JPG" -> "my-photo-1.jpg". Returns null for file types we don't accept.
export function safeName(name) {
  const ext = extname(name).toLowerCase();
  if (!uploadTypes.includes(ext)) return null;
  const base = name.slice(0, -ext.length).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  return `${base || 'file'}${ext}`;
}

function freeName(name) {
  const ext = extname(name);
  const base = name.slice(0, -ext.length);
  let candidate = name;
  for (let n = 2; existsSync(new URL(`assets/uploads/${candidate}`, root)); n++) candidate = `${base}-${n}${ext}`;
  return candidate;
}

async function readBody(req) {
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > MAX_UPLOAD) throw new Error('That file is over 50 MB.');
    chunks.push(chunk);
  }
  return Buffer.concat(chunks);
}

function save(content) {
  content.site.updated = new Date().toLocaleDateString('en-CA');
  render(content); // throws if something is missing, before anything is written
  const file = new URL('content/content.json', root);
  copyFileSync(file, new URL('content/content.backup.json', root));
  writeFileSync(file, `${JSON.stringify(content, null, 2)}\n`);
  build(content);
}

async function handle(req, res) {
  const send = (status, body, type = 'application/json') => {
    res.writeHead(status, { 'Content-Type': type, 'Cache-Control': 'no-store' });
    res.end(type === 'application/json' ? JSON.stringify(body) : body);
  };

  // Stops other websites from talking to the editor while it is running
  const here = [`localhost:${PORT}`, `127.0.0.1:${PORT}`];
  if (!here.includes(req.headers.host)) return send(403, { error: 'Not allowed' });
  if (req.method === 'POST' && req.headers.origin !== `http://${req.headers.host}`) return send(403, { error: 'Not allowed' });

  const url = new URL(req.url, `http://${req.headers.host}`);
  const path = decodeURIComponent(url.pathname);

  if (req.method === 'POST' && path === '/api/save') {
    save(JSON.parse(await readBody(req)));
    return send(200, { ok: true });
  }
  if (req.method === 'POST' && path === '/api/upload') {
    const name = safeName(url.searchParams.get('name') ?? '');
    if (!name) return send(400, { error: 'Use a JPG, PNG, WebP, PDF, MP4 or WebM file.' });
    const body = await readBody(req);
    const file = `assets/uploads/${freeName(name)}`;
    writeFileSync(new URL(file, root), body);
    return send(200, { file });
  }
  if (path === '/api/content') return send(200, loadContent());
  if (path === '/') return send(200, await readFile(new URL('editor/index.html', root)), types['.html']);

  if (path.startsWith('/preview/')) {
    const page = render(loadContent(), true)[path.slice(9) || 'index.html'];
    if (page) return send(200, page, types['.html']);
  }

  const file = path.replace(/^\/preview\//, '/').slice(1);
  const allowed = /^(assets|editor)\/[\w\-/.]+$/.test(file) && !file.includes('..');
  if (allowed && types[extname(file)] && existsSync(new URL(file, root))) {
    return send(200, await readFile(new URL(file, root)), types[extname(file)]);
  }
  return send(404, { error: 'Not found' });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  createServer((req, res) => {
    handle(req, res).catch((error) => {
      res.writeHead(400, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: error.message }));
    });
  }).listen(PORT, '127.0.0.1', () => console.log(`Editor: http://localhost:${PORT}  (Ctrl+C to stop)`));
}
