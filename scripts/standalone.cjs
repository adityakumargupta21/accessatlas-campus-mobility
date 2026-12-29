const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '../public');
const target = path.resolve(process.argv[2] || path.join(__dirname, '../dist/AccessAtlas.html'));
const read = name => fs.readFileSync(path.join(root, name), 'utf8');
const html = read('index.html')
  .replace('<link rel="stylesheet" href="styles.css">', () => '<style>\n' + read('styles.css') + '\n</style>')
  .replace('<script src="core.js" defer></script>', () => '')
  .replace('<script src="app.js" defer></script>', () => '')
  .replace('</body>', () => '<script>\n' + read('core.js').replace(/<\/script/gi, '<\\/script') + '\n</script>\n<script>\n' + read('app.js').replace(/<\/script/gi, '<\\/script') + '\n</script>\n</body>');
fs.mkdirSync(path.dirname(target), { recursive: true });
fs.writeFileSync(target, html, 'utf8');
console.log('Standalone preview written to ' + target);
