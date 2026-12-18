// Static server mimicking Vercel cleanUrls + Expo static dynamic routes ([id].html).
const http = require('http'), fs = require('fs'), path = require('path');
const root = path.resolve(process.argv[2]); const port = +process.argv[3] || 8081;
const types = { '.html':'text/html', '.js':'application/javascript', '.css':'text/css', '.png':'image/png', '.svg':'image/svg+xml', '.json':'application/json', '.ttf':'font/ttf', '.ico':'image/x-icon', '.txt':'text/plain', '.xml':'application/xml' };
function resolve(dir, segs) {
  if (!segs.length) return fs.existsSync(path.join(dir, 'index.html')) ? path.join(dir, 'index.html') : null;
  const [s, ...rest] = segs;
  const cands = [s, ...fs.readdirSync(dir).filter(n => /^\(.*\)$/.test(n))];
  for (const c of cands) {
    const p = path.join(dir, c);
    if (c === s && !rest.length && fs.existsSync(p) && fs.statSync(p).isFile()) return p;
    if (c === s && !rest.length && fs.existsSync(p + '.html')) return p + '.html';
    if (fs.existsSync(p) && fs.statSync(p).isDirectory()) { const r = resolve(p, c === s ? rest : segs); if (r) return r; }
  }
  for (const n of fs.readdirSync(dir).filter(n => /^\[.*\]/.test(n))) {
    const p = path.join(dir, n);
    if (!rest.length && n.endsWith('.html')) return p;
    if (fs.statSync(p).isDirectory()) { const r = resolve(p, rest); if (r) return r; }
  }
  return null;
}
http.createServer((req, res) => {
  const segs = decodeURIComponent(req.url.split('?')[0]).split('/').filter(Boolean);
  const f = resolve(root, segs) || path.join(root, '+not-found.html');
  res.writeHead(fs.existsSync(f) ? 200 : 404, { 'content-type': types[path.extname(f)] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(res);
}).listen(port, () => console.log('serving', root, 'on', port));
