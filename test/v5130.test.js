// 5.13.0: the AI chat buttons leave the Export tab (all on the AI Helper tab), "Pick checks" becomes
// "Choose the jobs", and "Check by ear" becomes "What you changed or guessed", always asked for.
const assert = require('assert');
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8').replace(/\r\n/g, '\n');
function test(name, fn) {
  try { fn(); console.log(`✓ ${name}`); } catch (error) { console.error(`✗ ${name}`); throw error; }
}
const ai = require('../src/ai-prompt');
const desk = read('index.html');
const web = read('web/app.html');

test('the Export tab has no AI chat group; Bring back opens from the AI Helper', () => {
  for (const id of ['aiCopyButton', 'aiZipButton', 'aiBackButton']) assert.ok(!desk.includes(`id="${id}"`), id);
  assert.ok(!desk.includes('<span class="rib-label">AI chat</span>'));
  assert.match(desk, /document\.getElementById\('aiHelperBack'\)\.addEventListener\('click', openAiReview\);/);
  assert.match(desk, /function openAiReview\(\) \{[\s\S]*?aiReviewDialog\.showModal\(\);/);
  const row = require('../src/feature-levels').FEATURES?.find?.((f) => f.id === 'aiChat');
  if (row) assert.strictEqual(row.app, 'web');
});

test('AI Helper: Choose the jobs, no Check by ear box, and a line on what comes back', () => {
  const pane = desk.slice(desk.indexOf('<div id="aiHelperPane"'), desk.indexOf('<div id="linksPane"'));
  assert.ok(pane.includes('<b>Choose the jobs</b>'));
  assert.ok(!/Pick checks|Check by ear/.test(pane));
  assert.ok(!pane.includes('value="6"'));
  assert.ok(pane.includes('Every answer ends with a list of what the AI changed or guessed, so you can play along and check those spots yourself.'));
});

test('the prompt: 6 is what it changed or guessed, always given with 1', () => {
  const P = ai.AI_PRACTICE_PROMPT;
  assert.ok(!/check by ear/i.test(P));
  assert.ok(P.includes('  6. What you changed or guessed, so I can play it and check'));
  assert.ok(P.includes('(1 and 6 always come with them)'));
  assert.ok(P.includes("You can't hear the song"));
  assert.ok(P.split('\n').every((l) => l.length <= 74));
  assert.strictEqual(ai.choiceLine([2, 5]), '1 2 5 6');
  assert.strictEqual(ai.choiceLine([]), '1 6', 'nothing ticked: format and the list, not the menu again');
  assert.strictEqual(ai.choiceLine(null), '', 'no choice: the chat asks');
});

test('web player: fill in, full review, let the chat ask; no duplicate buttons', () => {
  assert.ok(!web.includes('id="aiCopyBtn"'));
  assert.ok(web.includes('>Copy: let the chat ask</button>'));
  assert.match(web, /\$\('aiPracticeBtn'\)\.addEventListener\('click', \(e\) => copyPrompt\(e\.currentTarget, U\.aiBundle\.text\(aiSong\(\)\), 'Copy: let the chat ask'\)\);/);
  assert.ok(!/check by ear/i.test(web));
});

test('the release: version, changelog and handover', () => {
  const version = require('../package.json').version;
  const [maj, min] = version.split('.').map(Number);
  assert.ok(maj > 5 || (maj === 5 && min >= 13), version);
  assert.match(read('CHANGELOG.md'), /^## v5\.13\.0 · AI Helper: clearer choices, and the AI chat buttons leave the Export tab/m);
  assert.match(read('HANDOVER.md'), /^\| 5\.13\.0 \|/m);
});
