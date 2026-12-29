const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const dest = path.join(root, 'dist');
fs.mkdirSync(dest, { recursive: true });
for (const file of ['index.html', 'styles.css', 'core.js', 'app.js']) {
  fs.copyFileSync(path.join(root, 'public', file), path.join(dest, file));
}
console.log('Static site built in dist/');
