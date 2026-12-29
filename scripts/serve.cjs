const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '../public');
const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8' };
const server = http.createServer((req, res) => {
  let name;
  try { name = decodeURIComponent(new URL(req.url, 'http://localhost').pathname); }
  catch { res.writeHead(400).end(); return; }
  if (name === '/') name = '/index.html';
  const allowed = new Set(['/index.html', '/styles.css', '/core.js', '/app.js']);
  if (!allowed.has(name)) { res.writeHead(404).end('Not found'); return; }
  fs.readFile(path.join(root, name.slice(1)), (err, data) => {
    if (err) { res.writeHead(500).end('Unable to read file'); return; }
    res.writeHead(200, { 'Content-Type': types[path.extname(name)], 'Cache-Control': 'no-cache' });
    res.end(data);
  });
});
server.listen(Number(process.env.PORT || 4173), '127.0.0.1', () => {
  console.log('AccessAtlas is running at http://127.0.0.1:' + server.address().port);
});
