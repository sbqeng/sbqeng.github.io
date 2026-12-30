/* Tiny static server that behaves like GitHub Pages: files of the built site (_site) as-is, "/" -> index.html,
   and any unknown path answers 404 with the content of 404.html. */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(__dirname, '../../_site');
const PORT = Number(process.env.PORT || 8766);
const TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.pdf': 'application/pdf', '.woff2': 'font/woff2',
};

/** Decodes %-codes in an address; a broken code (such as "%") gives null instead of crashing the server. */
function safeDecode(text: string): string | null {
  try { return decodeURIComponent(text); } catch { return null; }
}

/** GitHub Pages answers unknown addresses with 404 and the content of 404.html. */
function sendNotFound(res: http.ServerResponse): void {
  res.writeHead(404, { 'Content-Type': TYPES['.html'] });
  res.end(fs.readFileSync(path.join(ROOT, '404.html')));
}

http.createServer((req, res) => {
  // GitHub Pages only reads: it refuses POST, PUT and the like.
  if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405); res.end(); return; }
  const urlPath = safeDecode((req.url || '/').split('?')[0]);
  if (urlPath === null) { sendNotFound(res); return; }
  let file = path.join(ROOT, urlPath);
  const insideRepo = file.startsWith(ROOT + path.sep) || file === ROOT;
  const isHiddenFolder = path.relative(ROOT, file).split(path.sep).some((part) => part.startsWith('.'));
  if (!insideRepo || isHiddenFolder) { sendNotFound(res); return; }
  if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
  if (fs.existsSync(file) && fs.statSync(file).isFile()) {
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream' });
    fs.createReadStream(file).pipe(res);
    return;
  }
  sendNotFound(res);
}).listen(PORT, () => console.log(`GitHub-Pages-like server on http://localhost:${PORT}`));
