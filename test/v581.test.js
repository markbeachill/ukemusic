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

const js = read('web/pr_js.js');
const css = read('web/pr_css.css');
test('a card played cleanly is not styled as the That was clean button (it became a green circle)', () => {
  assert.match(js, /card\.classList\.add\(`pr-card-\$\{state\}`\)/);
  assert.doesNotMatch(js, /card\.classList\.add\(`pr-\$\{state\}`\)/);
});
test('← says where it goes, not "All exercises"', () => {
  assert.doesNotMatch(read('web/pr_markup.html'), /All exercises<\/span>/);
  assert.match(js, /function prBackLabel\(\)/);
  assert.match(js, /r\.songTitle && !r\.mine \? r\.songTitle/);
});
test('the Songs tab says Songs, a done step keeps its number, the kinds are equal widths', () => {
  assert.doesNotMatch(js, /`Songs \$\{plans\.length\}`/);
  assert.match(js, /<span class="pr-path-num">\$\{st\.number\}<\/span>/);
  assert.match(css, /\.pr-exercises \.pr-cats \{ display: grid; grid-template-columns: repeat\(4/);
  assert.match(css, /\.practice\.pr-under-home\[data-view="home"\] \.pr-title \{ visibility: hidden; \}/);
});
test('One-minute changes has a square picture: two chords and a timer, no round stopwatch', () => {
  const pic = require('../src/practice-pictures').named('oneminute');
  assert.match(pic, /1:00/);
  assert.doesNotMatch(pic, /<circle cx="50" cy="56" r="30"/);
});
