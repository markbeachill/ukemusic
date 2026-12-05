// 5.7.0: the AI Helper (what a song is missing, and the prompt with its menu answered), SongFix's
// full review merged into the ready-to-practise prompt, the AI chat zip as the song's files only,
// and the Stage PDF on 1 page or 2.
const assert = require('assert');
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8').replace(/\r\n/g, '\n');
function test(name, fn) {
  try { fn(); console.log(`✓ ${name}`); } catch (error) { console.error(`✗ ${name}`); throw error; }
}
const H = require('../src/ai-helper');
const ai = require('../src/ai-prompt');
const B = require('../src/ai-bundle');
const desk = read('index.html');
const web = read('web/app.html');
const main = read('main.js');

test('what a song is missing: strum, tempo, time and chord lengths', () => {
  const bare = H.missing('--START MUSIC--\n[[Verse 1]]\n[C]Walking down the [G7]road\n--END MUSIC--\n');
  assert.deepStrictEqual(bare.items, ['strum', 'tempo', 'time', 'lengths']);
  assert.deepStrictEqual(bare.words, ['strum', 'tempo', 'time', 'chord lengths']);
  const done = H.missing('--START MUSIC--\n{tempo: 90}\n{3/4 D-DUDU}\n[[Verse 1]]\n[C x2]Walking [G7:2]down the []road\n--END MUSIC--\n');
  assert.deepStrictEqual(done.items, [], 'the time from the strum, lengths written');
  assert.deepStrictEqual(H.missing('[[Intro]] | C | G |\n{Verse: D-DU-UDU}\n[C]x').items, ['tempo', 'time'], 'a line of bars and a named strum count');
  assert.strictEqual(H.missing('--START MUSIC--\n[[Verse]]\nWords only\n--END MUSIC--').lengths, false, 'no chords: nothing to time');
  assert.match(read('src/preload.js'), /aiHelper: require\('\.\/ai-helper'\)/);
});

test('the prompt: F and A in the menu, the full review in two steps, and the answer filled in for you', () => {
  const P = ai.AI_PRACTICE_PROMPT;
  assert.ok(P.includes("  F. Fill in what's missing"));
  assert.ok(P.includes('  A. All of them: a full review'));
  assert.ok(P.includes('THE FULL REVIEW (A) ALSO CHECKS'));
  for (const label of ['VERIFIED', 'INFERRED', 'PROPOSED', 'UNRESOLVED']) assert.ok(P.includes(label), label);
  assert.ok(P.includes("What I've chosen:\n"));
  assert.ok(P.split('\n').every((l) => l.length <= 74));
  const f = ai.practicePrompt({ choice: 'F', missing: ['strum', 'tempo', 'chord lengths'] });
  assert.ok(f.includes("What I've chosen: F. This song has no strum, tempo or chord lengths yet."));
  assert.ok(ai.practicePrompt({ choice: 'A' }).includes("What I've chosen: A. The full review, with the table first."));
  assert.ok(ai.practicePrompt({ choice: [5, 2] }).includes("What I've chosen: 1 2 5 6"), 'always with 1 and (5.13) 6');
  assert.ok(ai.practicePrompt().includes("What I've chosen:\n"), 'nothing chosen: the AI asks');
  const text = B.text({ title: 'Evening Walk', text: '[C]x', choice: 'F', missing: ['tempo'] });
  assert.ok(text.includes("What I've chosen: F. This song has no tempo yet."));
  // the edit list it may answer with is one Bring back reads
  const R = require('../src/ai-review');
  const parsed = R.parseEdits('@@ A Title-song.txt after line 1\n+ {tempo: 100}\n@@ C notes.txt append\n+ Practise the chorus at 80.\n');
  assert.deepStrictEqual(parsed.edits.map((e) => [e.row, e.kind]), [['A', 'after'], ['C', 'append']]);
});

test('the AI chat zip is the song\'s files only; its prompt is copied', () => {
  const song = { title: 'Evening Walk', text: '[C]x', notes: 'Hold the G.' };
  const entries = [];
  // the zip's names, read from its central directory
  const zip = B.zip(song);
  const td = new TextDecoder();
  for (let i = 0; i < zip.length - 4; i += 1) {
    if (zip[i] === 0x50 && zip[i + 1] === 0x4b && zip[i + 2] === 0x01 && zip[i + 3] === 0x02) {
      const len = zip[i + 28] | (zip[i + 29] << 8);
      entries.push(td.decode(zip.slice(i + 46, i + 46 + len)));
    }
  }
  assert.deepStrictEqual(entries, ['Evening Walk/Evening Walk-song.txt', 'Evening Walk/notes.txt']);
  assert.ok(B.zipPrompt(song).includes('The song is in the zip file attached'));
  assert.match(desk, /copyAiText\(window\.ukemusic\.aiBundle\.zipPrompt\(await aiHelperSong\(\)\)\)/);
  assert.ok(web.includes('<button id="aiZipPromptBtn" class="btn" type="button">Copy the prompt for the zip</button>'));
  assert.ok(web.includes("U.aiBundle.zipPrompt(aiSong())"));
});

test('the AI Helper: a tab beside the song on the desktop, and in Help from an AI chat on the web', () => {
  assert.match(desk, /<button id="tabAiHelper" data-feature="aiHelper" type="button" role="tab"[^>]*><span data-icon="convert"><\/span><span class="rail-label">AI Helper<\/span><\/button>/);
  const pane = desk.slice(desk.indexOf('<div id="aiHelperPane"'), desk.indexOf('<div id="linksPane"'));
  for (const id of ['aiHelperMissing', 'aiHelperPicks', 'aiHelperCopy', 'aiHelperZip', 'aiHelperZipPrompt', 'aiHelperOpen', 'aiHelperBack']) assert.ok(pane.includes(`id="${id}"`), id);
  for (const v of ['F', 'A', 'pick']) assert.ok(pane.includes(`name="aiHelperChoice" value="${v}"`), v);
  assert.match(pane, /value="F" checked/);
  assert.match(desk, /document\.getElementById\('tabAiHelper'\)\.addEventListener\('click', \(\) => showTab\('aihelper'\)\);/);
  assert.match(desk, /return \{ \.\.\.song, choice: aiHelperChoice\(\), missing: window\.ukemusic\.aiHelper\.missing\(song\.text\)\.words \};/);
  assert.ok(web.includes('<div data-feature="aiHelper" class="ai-helper">'));
  assert.ok(web.includes("U.aiBundle.text({ ...song, choice: 'F', missing: U.aiHelper.missing(song.text).words })"));
  const row = require('../src/feature-levels').FEATURES?.find?.((f) => f.id === 'aiHelper');
  assert.ok(read('src/feature-levels.js').includes("id: 'aiHelper', app: 'both'"));
  if (row) assert.strictEqual(row.level, 'all');
});

test('Stage PDF, 2 pages and Stage PDF, 1 page', () => {
  const dialog = desk.slice(desk.indexOf('<dialog id="exportDialog">'), desk.indexOf('id="exportMore"'));
  assert.ok(dialog.includes('value="sheet_stage2" /> <strong>Stage PDF, 2 pages</strong>'));
  assert.ok(dialog.includes('value="sheet_stage1" /> <strong>Stage PDF, 1 page</strong>'));
  assert.match(desk, /twoPagerDocument\(semitones, config, \{ onePage: true \}\), written, 'stage1'\);/);
  assert.match(desk, / \(stage, one page\)\.pdf/);
  assert.match(main, /const pageLimit = printStyle === 'stage1' \? 1 : 2;/);
  assert.match(main, /pages: \$\{pageLimit\} \}\)/);
  const tp = require('../src/two-pager');
  const two = tp.stepsFor(2, { hasOnce: true, hasIn: true });
  assert.deepStrictEqual(two.map((s) => [s.cols, s.once, s.spacing]), [[1, '0', 'normal'], [1, '0', 'tight'], [2, '0', 'tight'], [1, '1', 'tight'], [2, '1', 'tight']], 'two pages: the levers it always had');
  assert.ok(two.every((s) => s.chords === 'own' && !s.diagrams && !s.headings));
  const one = tp.stepsFor(1, { hasOnce: true, hasIn: true }).slice(5);
  assert.deepStrictEqual(one.map((s) => [s.cols, s.chords, s.diagrams || '', s.headings || '']), [
    [1, 'in', '', ''], [2, 'in', '', ''], [1, 'in', 'small', ''], [2, 'in', 'small', ''], [1, 'in', 'small', 'labels'], [2, 'in', 'small', 'labels']
  ], 'one page: chords in the words, smaller diagrams, part names in the margin, in that order');
  assert.ok(!tp.stepsFor(1, { hasOnce: false, hasIn: false }).some((s) => s.chords === 'in'), 'chords already in the words (or Above chosen): no step for it');
  const src = read('src/two-pager.js');
  assert.match(src, /let chosen = fitIn\(limit\);/);
  assert.match(src, /if \(!chosen && limit === 1\)/);
  assert.match(desk, /html\[data-tp-diagrams="small"\] \.chord-diagram svg/);
  assert.match(desk, /html\[data-tp-headings="labels"\] \.song-section h2\.section \{ position: absolute;/);
  assert.match(desk, /The Stage PDF, 1 page fitted on one page, but the text is small \(\$\{pt\} pt\)\./);
  assert.match(desk, /<span class="rib-label" data-scope-label="all">Stage on 1 or 2 pages<\/span>/);
});

test('the release: version, changelog and handover', () => {
  const version = require('../package.json').version;
  const [maj, min] = version.split('.').map(Number);
  assert.ok(maj > 5 || (maj === 5 && min >= 7), version);
  assert.match(read('CHANGELOG.md'), /^## v5\.7\.0 · AI Helper fills in what a song is missing, and the Stage PDF on 1 page or 2/m);
  assert.match(read('HANDOVER.md'), /^\| 5\.7\.0 \|/m);
});
