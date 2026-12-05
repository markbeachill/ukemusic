// 4.86: polish from the UI review (docs/ui-improvements.md C5, D3, D4, W1, W2, W4, E4, A2, A3, L9)
const assert = require('assert');
const fs = require('fs');
const path = require('path');

function test(name, fn) {
  try { fn(); console.log(`✓ ${name}`); } catch (error) { console.error(`✗ ${name}`); throw error; }
}
const ROOT = path.join(__dirname, '..');
// Windows checks files out with \r\n line endings (core.autocrlf): read them as \n, as the build writes them
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8').replace(/\r\n/g, '\n');
const DESKTOP = read('index.html');
const WEB = read('web/app.html');

test('C5: questions are asked in the app\'s own dialog, the button named for what it does', () => {
  // (Free Practice's restore-a-backup question kept the browser's box until 4.87)
  const strip = (s) => s.replace(/askConfirm\(/g, '');
  assert.ok(!/\bconfirm\(/.test(strip(DESKTOP)), 'desktop');
  assert.ok(!/\bconfirm\(/.test(strip(WEB)), 'web');
  assert.match(DESKTOP, /await askConfirm\(`Remove the saved key "\$\{version\.name\}"\?[^`]*`, \{ ok: 'Remove', danger: true \}\)/);
  assert.match(DESKTOP, /\{ ok: 'Rewrite the song' \}/);
  assert.match(WEB, /\{ ok: back \? 'Delete my changes' : 'Delete this song', danger: true \}/);
  assert.match(WEB, /\{ ok: 'Add to Dropbox', cancel: 'Not now' \}/);
  assert.match(WEB, /\{ ok: 'Disconnect' \}/);
  // web dialogs: the heading first, Close at the foot
  assert.match(WEB, /<dialog id="featuresDialog" class="features-dialog">\n\s*<h2>Features<\/h2>/);
  assert.match(WEB, /<button id="featuresClose" class="btn primary" type="button">Close<\/button><\/div>\n<\/dialog>/);
  assert.match(WEB, /<dialog id="downloadDialog">\n\s*<h2>Download<\/h2>/);
});

test('D3, D4: Help → Keyboard Shortcuts; strum patterns beside the writing guide', () => {
  assert.match(read('main.js'), /\{ label: 'Keyboard Shortcuts', click: \(\) => sendMenuAction\('shortcuts'\) \}/);
  assert.match(DESKTOP, /case 'shortcuts':\n\s*document\.getElementById\('shortcutsDialog'\)\.showModal\(\);/);
  const list = DESKTOP.match(/<dialog id="shortcutsDialog"[\s\S]*?<\/dialog>/)[0];
  for (const key of ['<kbd>F5</kbd>', '<kbd>Shift</kbd>+<kbd>F5</kbd>', '<kbd>Space</kbd>', '<kbd>F1</kbd>', '<kbd>Ctrl</kbd>+<kbd>K</kbd>', '<kbd>Ctrl</kbd>+<kbd>L</kbd>']) assert.ok(list.includes(key), key);
  assert.match(DESKTOP, /<button id="strumsButton2" class="rib-button" type="button" data-icon="patterns"[^>]*>Strums<\/button>/);
});

test('W1, W2, W4: plain words in the status bar and the library', () => {
  assert.ok(!DESKTOP.includes('No parser warnings') || /instead of "No parser warnings\."/.test(DESKTOP));
  assert.ok(!/>No parser warnings\.</.test(DESKTOP) && !/\|\| 'No parser warnings\.'/.test(DESKTOP));
  assert.match(DESKTOP, /cursorLabel\.textContent = `Line \$\{cursor\.line\}`;/);
  assert.match(DESKTOP, /`Prints on \$\{n\} page\$\{n === 1 \? '' : 's'\}`/);
  assert.match(DESKTOP, /if \(!tab\.classList\.contains\('active'\) && stickyNotice\) setNotice\(''\);/, 'a message goes with its tab');
  assert.match(DESKTOP, /if \(days === 0\) return `Today \$\{time\}`;/);
});

test('A2, A3: a focus ring on everything; no ribbon label under 12px', () => {
  assert.match(DESKTOP, /\n {6}:focus-visible \{ outline: 2px solid var\(--accent, #0e6b64\); outline-offset: 2px; \}/);
  assert.match(DESKTOP, /\.rib-label \{[^}]*font-size: 12px;/);
});

test('L9, E4: the web player while playing on a phone; the section list; the edit preview', () => {
  assert.match(WEB, /@media \(max-width: 640px\) \{ \.player\.active #restartBtn, \.player\.active #accompanimentBtn, \.player\.active #karaokeButton, \.player\.active #learnBtn, \.player\.active #learnPracticeBtn, .player\.active #sessionBtn, \.player\.active #standBtn, \.player\.active #addToSetlistBtn \{ display: none; \}/);
  assert.match(WEB, /\.section-jump select \{min-height:36px;/);
  assert.match(WEB, /\.edit-wrap \.sheet \{ position: sticky; top: 170px; height: calc\(100vh - 200px\);/);
});

test('4.86.1: a look kept on the device without a layout still wraps long lines on a phone', () => {
  const src = WEB.match(/const LOOK_DEFAULTS = [\s\S]*?\n  \}\)\(\);/)[0];
  const run = (kept) => new Function('local', `${src}; return look;`)({ get: () => kept });
  assert.deepStrictEqual(run({ allFeatures: true }), { layout: 'lines', diagrams: 'song_start', size: 16, allFeatures: true });
  assert.strictEqual(run({ layout: 'inline', size: 20 }).layout, 'inline', 'a layout chosen stays');
  assert.strictEqual(run({ layout: 'nonsense' }).layout, 'lines');
  assert.strictEqual(run({ size: 99 }).size, 30);
  assert.strictEqual(run(null).layout, 'lines');
  assert.match(WEB, /maxLineChars: \['lines', 'table'\]\.includes\(look\.layout\) \? charsAcross\(sheet\) : 0,/, 'what wraps the lines (4.86.2: In columns too)');
});

test('4.86.2: the desktop preview splits long lines to fit (Chords above, In columns)', () => {
  assert.match(DESKTOP, /if \(!stageLook && \['lines', 'table'\]\.includes\(baseOptions\.layout \|\| 'lines'\) && state\.previewChars\) baseOptions\.maxLineChars = state\.previewChars;/);
  assert.match(DESKTOP, /function previewCharsAcross\(\) \{/);
  assert.match(DESKTOP, /preview\.addEventListener\('load', \(\) => \{\n\s*if \(playingLine\) highlightLine\(playingLine, false\);\n\s*fitPreviewLines\(\);/, 'measured in the preview\'s own font once it is drawn');
  assert.match(DESKTOP, /new ResizeObserver\(\(\) => \{\n\s*const width = preview\.clientWidth;/, 'and again when the pane changes width');
  // the renderer splits a long line at the width it's given
  const parse = require('../src/parser');
  const { renderHtml } = require('../src/renderer-html');
  const long = parse('--START MUSIC--\n[C]Amazing grace, how [F]sweet the [C]sound that saved a wretch like [G7]me. I [C]once was [C7]lost but [F]now am [C]found\n--END MUSIC--\n');
  for (const layout of ['lines', 'table']) assert.ok((renderHtml(long, { layout, maxLineChars: 40 }).match(/class="line-group/g) || []).length > 1, layout);
});

// 4.86.3: from the code review
test('4.86.3: a window stays on the app\'s page; programs and scripts are never opened', () => {
  const MAIN = read('main.js');
  assert.match(MAIN, /app\.on\('web-contents-created', \(_event, contents\) => \{\n\s*contents\.on\('will-navigate', \(event, url\) => \{\n\s*if \(url === contents\.getURL\(\)\) return;[^\n]*\n\s*event\.preventDefault\(\);/);
  assert.match(MAIN, /contents\.setWindowOpenHandler\(\(\{ url \}\) => \{\n\s*if \(\/\^https\?:/);
  const never = new RegExp(/const NEVER_OPENED = \/(.+)\/i;/.exec(MAIN)[1], 'i');
  for (const f of ['a.exe', 'A.BAT', 'x.ps1', 'run.sh', 'link.lnk', 'site.url', 'tool.js']) assert.ok(never.test(f), f);
  for (const f of ['Song.pdf', 'Song.html', 'Song.txt', 'Song.cho', 'Song.mid', 'Song.musicxml', 'style.css', 'C:\\Songs\\Amazing Grace', '/home/me/Songs']) assert.ok(!never.test(f), f);
  for (const channel of ['exports:open', 'shell:openFolder']) assert.match(MAIN, new RegExp(`handle\\('${channel}', async \\(_event, \\w+\\) => openInItsProgram\\(`));
  assert.match(MAIN, /return openInItsProgram\(openPath\);/);
});
test('4.86.3: titles from a web player file are escaped for an attribute; the plain editor\'s buttons find it', () => {
  assert.match(DESKTOP, /const esc = \(t\) => String\(t\)\.replace\(\/&\/g, '&amp;'\)\.replace\(\/<\/g, '&lt;'\)\.replace\(\/>\/g, '&gt;'\)\.replace\(\/"\/g, '&quot;'\);\n\s*const offered/);
  assert.ok(!/getElementById\('editor'\)/.test(DESKTOP), 'the plain editor is #editorFallback');
  assert.match(DESKTOP, /id="editorFallback"/);
});

console.log('v4.86 tests passed');
