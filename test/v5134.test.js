const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');
const { siteHeader, wrapPage } = require('../web/pages');

const read = (file) => fs.readFileSync(path.join(__dirname, '..', file), 'utf8').replace(/\r\n/g, '\n');
const desktop = read('index.html');
const web = read('web/app.html');
const dialog = (html, id) => {
  const start = html.indexOf('<dialog id="' + id + '"');
  const end = html.indexOf('</dialog>', start);
  assert.ok(start >= 0 && end > start, id);
  return html.slice(start, end);
};

test('long reference dialogs put Close before the scrolling content', () => {
  for (const [html, ids] of [
    [desktop, ['aboutDialog', 'instrumentHelpDialog', 'pickHelpDialog', 'phoneDialog', 'patternsDialog', 'shortcutsDialog']],
    [web, ['aboutDialog', 'instrumentHelpDialog', 'pickHelpDialog', 'learnInfoDialog', 'guideDialog']]
  ]) {
    assert.match(html, /\.info-dialog-body\s*\{[^}]*overflow:\s*auto/);
    for (const id of ids) {
      const markup = dialog(html, id);
      assert.match(markup, /aria-labelledby=/, id);
      assert.match(markup, /class="info-dialog-head"[^>]*>[\s\S]*?<button[^>]*>Close<\/button>[\s\S]*?class="[^"]*info-dialog-body/, id);
      assert.equal((markup.match(/>Close<\/button>/g) || []).length, 1, id);
    }
  }
  assert.match(dialog(desktop, 'guideDialog'), /class="guide-head"[\s\S]*?id="guideClose"[\s\S]*?id="guideBody"/);
});

test('the same site navigation includes a compact menu and works from nested pages', () => {
  const home = read('site/index.html');
  assert.match(home, /header\.top\s*\{[^}]*position:\s*sticky;[^}]*top:\s*0/);
  assert.match(home, /scroll-padding-top:/);
  assert.match(siteHeader('teach.html'), /<details class="site-menu"><summary>Menu<\/summary>/);
  assert.match(siteHeader('', '../../'), /href="\.\.\/\.\.\/user-guide\.html"/);
  assert.match(home, /class="page-links"[\s\S]*?href="#what-it-does"/);
});

test('a page introduction links below to stable, unique heading targets', () => {
  const body = '<div class="page-hero"><div class="wrap">\n<h1>Trial</h1><p class="lede">A short introduction.</p>\n</div></div>\n'
    + '<h2 id="existing">First</h2>\n<h3 data-page-topic>Second &amp; third</h3>\n<h2>First</h2>\n<h2>First</h2>';
  const page = wrapPage({ file: 'trial.html', title: 'Trial', blurb: 'Something to try in ukemusic.' }, body, '');
  const outline = page.match(/<nav class="page-links"[\s\S]*?<\/nav>/)[0];
  const targets = [...outline.matchAll(/href="#([^"]+)"/g)].map((m) => m[1]);
  assert.deepEqual(targets, ['existing', 'topic-second-third', 'topic-first', 'topic-first-2']);
  for (const target of targets) assert.equal(page.split('id="' + target + '"').length, 2);
  assert.ok(page.indexOf(outline) < page.indexOf('<h2 id="existing">'));
  assert.match(read('web/docs.js'), /onThisPage\(sections\.map/);
});

