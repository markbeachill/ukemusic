const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const { headlines } = require('../web/docs');
const read = (file) => fs.readFileSync(path.join(__dirname, '..', file), 'utf8').replace(/\r\n/g, '\n');

test('every version has a date and the website keeps it in the collapsed heading', () => {
  const versions = [...read('CHANGELOG.md').matchAll(/^## (v[\d.]+) · [^\n]+\n\n\*((?:By )?\d{1,2} [A-Z][a-z]{2,3} \d{4})\*/gm)];
  assert.equal(versions.length, read('CHANGELOG.md').match(/^## v/gm).length);
  assert.ok(versions.some(([, , date]) => date.startsWith('By ')));
  const shown = headlines('<h2 id="guide-v5-13-6-title">v5.13.6 · Setup help</h2>\n<p><em>6 Dec 2026</em></p>\n<p>Details</p>');
  assert.match(shown, /<h2 id="guide-v5-13-6">.*<span class="release-date">6 Dec 2026<\/span>.*<\/h2>\n<p>Details<\/p>/);
});

test('Setup mic opens the existing listener and uses one timing check on home and in exercises', () => {
  const html = read('web/pr_markup.html');
  const js = read('web/pr_js.js');
  assert.match(html, /id="prSetupMic"[^>]*aria-controls="prEarTest"/);
  assert.equal(html.match(/id="prDelayCheck"/g).length, 1);
  assert.match(js, /open && inSetup\) home\.append\(panel\)/);
  assert.match(js, /request !== pr\.earRequest[\s\S]*?track\.stop\(\)/);
});

test('desktop Guide and Write use the online user guide and the existing AI Helper', () => {
  const app = read('index.html');
  assert.match(app, /id="libLibraryButton"[^\n]*\n[^\n]*id="libGuideButton"/);
  assert.match(read('main.js'), /help:userGuide.*new URL\('user-guide.html', SITE_URL\)/);
  assert.match(app, /writeAiHelperButton'\)\.addEventListener\('click', \(\) => \{\s*showTab\('aihelper'\)/);
});
