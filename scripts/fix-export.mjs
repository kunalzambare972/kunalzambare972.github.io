// Next.js static export on Windows writes route prefetch files as nested folders
// (__next.projects/$d$slug/__PAGE__.txt) but the browser asks for dotted names
// (__next.projects.$d$slug.__PAGE__.txt). Copy them to the requested names.
// On macOS/Linux there is nothing to copy.
import { copyFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, resolve, sep } from 'node:path';

const out = resolve(import.meta.dirname, '../out');
let copied = 0;
for (const entry of readdirSync(out, { recursive: true })) {
  const file = join(out, entry);
  const parts = relative(out, file).split(sep);
  const at = parts.findIndex((p) => p.startsWith('__next.'));
  if (at < 0 || at === parts.length - 1 || !statSync(file).isFile()) continue;
  copyFileSync(file, join(out, ...parts.slice(0, at), parts.slice(at).join('.')));
  copied++;
}
console.log(`fix-export: ${copied} prefetch file(s) renamed`);
