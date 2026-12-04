// 5.8.1: How it works (the practice slides) stays clickable in the web player when My Practice is
// opened from its tab, and the tour says what My Practice does now (some exercises listen).
const assert = require('assert');
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8').replace(/\r\n/g, '\n');
function test(name, fn) {
  try { fn(); console.log(`✓ ${name}`); } catch (error) { console.error(`✗ ${name}`); throw error; }
}

test('the web player\'s My Practice tab leaves dialogs out of the inert page', () => {
  const app = read('web/app.html');
  const loop = app.split('\n').find((l) => l.includes('sib.inert = true'));
  assert.ok(loop, 'the sibling loop is there');
  assert.match(loop, /'DIALOG'/);
});

test('the tour says some exercises listen, and no longer that the app can\'t hear you', () => {
  const help = require('../src/practice-help');
  const text = help.slides(null).map((s) => s.text).join(' ');
  assert.doesNotMatch(text, /can’t hear you/);
  assert.match(text, /Use the microphone/);
  assert.match(text, /That was clean/);
  assert.match(text, /Dropbox/);
  assert.doesNotMatch(read('web/pages.js'), /The app can’t hear you/);
  assert.doesNotMatch(read('web/pr_markup.html'), /can’t hear you/);
  assert.doesNotMatch(read('src/practice-pictures.js'), /can’t hear you/);
});
