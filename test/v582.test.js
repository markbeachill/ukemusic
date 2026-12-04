// 5.8.2: windows opened over My Practice take clicks again (About, Settings, Learn and the rest
// were left inert, so the app looked stuck), and the desktop About opens more than once.
const assert = require('assert');
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8').replace(/\r\n/g, '\n');
function test(name, fn) {
  try { fn(); console.log(`✓ ${name}`); } catch (error) { console.error(`✗ ${name}`); throw error; }
}

for (const file of ['web/pr_js.js', 'index.html']) {
  test(`My Practice leaves every dialog out of the page it makes inert (${file})`, () => {
    const line = read(file).split('\n').find((l) => l.includes('pr.inertElements = [...document.body.children]'));
    assert.ok(line, 'the inert list is there');
    assert.match(line, /el\.tagName !== 'DIALOG'/);
  });
}

test('the desktop About keeps hold of Check for new versions (it was thrown away, so About opened only once)', () => {
  const html = read('index.html');
  const start = html.indexOf('function openAbout()');
  const body = html.slice(start, html.indexOf('window.ukemusicAbout = openAbout;', start));
  assert.match(html, /const aboutCheckRow = document\.getElementById\('aboutCheckRow'\);\s*function openAbout\(\)/);
  assert.doesNotMatch(body, /getElementById\('aboutVersionCheck'\)/);
  assert.doesNotMatch(body, /getElementById\('aboutCheckRow'\)/);
  assert.match(body, /\.after\(aboutCheckRow\)/);
});

test('the version is 5.8.2', () => {
  assert.match(require('../package.json').version, /^5\.(8|9|\d\d)\./);   // 5.8.2 or later
  assert.match(read('CHANGELOG.md'), /^## v5\.8\.2 · /m);
});
