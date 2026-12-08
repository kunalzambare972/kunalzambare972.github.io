// Minimal static server for the exported site in out/ (with byte ranges, so video can seek).
import { createServer } from 'node:http';
import { createReadStream, existsSync, statSync } from 'node:fs';
import { extname, join, normalize, resolve, sep } from 'node:path';

const root = resolve(import.meta.dirname, '../out');
const types = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
  '.txt': 'text/plain', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.mp4': 'video/mp4',
  '.woff2': 'font/woff2', '.ico': 'image/x-icon',
};

export function serve(port = 4173) {
  const server = createServer((req, res) => {
    let file;
    try {
      file = join(root, normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)));
    } catch {
      return res.writeHead(400).end();
    }
    if (file !== root && !file.startsWith(root + sep)) return res.writeHead(403).end();
    if (existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html');
    let status = 200;
    if (!existsSync(file)) [file, status] = [join(root, '404.html'), 404];
    const { size } = statSync(file);
    const headers = { 'content-type': types[extname(file)] ?? 'application/octet-stream', 'accept-ranges': 'bytes' };
    const range = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range ?? '');
    if (range && status === 200 && +range[1] < size) {
      const start = +range[1];
      const end = Math.min(range[2] ? +range[2] : size - 1, size - 1);
      res.writeHead(206, { ...headers, 'content-range': `bytes ${start}-${end}/${size}`, 'content-length': end - start + 1 });
      return createReadStream(file, { start, end }).pipe(res);
    }
    res.writeHead(status, { ...headers, 'content-length': size });
    createReadStream(file).pipe(res);
  });
  return new Promise((done) => server.listen(port, '127.0.0.1', () => done(server)));
}

if (process.argv[1] === import.meta.filename) {
  const port = Number(process.env.PORT) || 4173;
  await serve(port);
  console.log(`Serving out/ at http://localhost:${port}`);
}
