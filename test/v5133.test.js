const assert = require('node:assert/strict');
const { test } = require('node:test');
const R = require('../src/ai-review');
const { practicePrompt } = require('../src/ai-prompt');
const bundle = require('../src/ai-bundle');

const tick = String.fromCharCode(96);
const fence = tick.repeat(3);
const song = '--START MUSIC--\n[C]A line I made up\n--END MUSIC--';
const oldNotes = 'Bring a spare pick.\n';

test('a pasted chat answer returns the named Notes alongside the song and settings', () => {
  const reply = [
    '## The song', fence, song, fence,
    '## Details', fence + 'ini', '[song]', 'capo = 2', fence,
    '## Updated notes.txt', fence + 'text', oldNotes.trim(), 'Practise the change at 75 BPM.', fence,
    '## What you changed or guessed', 'A tempo to try.'
  ].join('\r\n');
  const got = R.gather(R.fromPaste(reply));
  assert.equal(got.chart.trim(), song);
  assert.match(got.ini, /capo = 2/);
  assert.equal(got.notes, oldNotes + 'Practise the change at 75 BPM.\n');
  const current = { chart: song, notes: oldNotes };
  const compared = R.compare(current, got);
  assert.match(R.reportHtml(compared), /value="notes" checked/);
  assert.equal(R.result(current, got, compared, ['notes']).notes, got.notes);
  assert.equal(R.result(current, got, compared, []).notes, undefined);
});

test('an older answer with an unfenced Practice notes heading still brings back its notes', () => {
  const reply = [
    '### What you changed or guessed (6)', '- A tempo estimate.',
    '### 7. **Practice notes**', '- First play two bars slowly.', '  Then join them.',
    '### Practice plan', 'This is conceptually a separate section.'
  ].join('\n');
  const got = R.gather(R.fromPaste(reply));
  assert.equal(got.notes, '- First play two bars slowly.\n  Then join them.\n');
  const current = { notes: oldNotes };
  const used = R.result(current, got, R.compare(current, got), ['notes']);
  assert.ok(used.notes.includes('Bring a spare pick.'));
  assert.ok(used.notes.includes('First play two bars slowly.'));
  assert.equal(R.gather(R.fromPaste('### What you changed or guessed\n- A tempo estimate.')).notes, undefined);
});

test('a fenced notes file and an edit list can coexist without applying duplicate notes', () => {
  const notesFile = [fence + 'text notes.txt', 'Play this slowly.', fence].join('\n');
  const edits = [fence, '@@ A song.ini set song.capo', '+ 2', fence].join('\n');
  const got = R.gather(R.fromPaste(edits + '\n\n' + notesFile));
  assert.match(got.edits, /song.capo/);
  assert.equal(got.notes, 'Play this slowly.\n');
  const noteEdit = [fence, '@@ A notes.txt append', '+ Play this slowly.', fence].join('\n');
  assert.equal(R.gather(R.fromPaste(noteEdit + '\n\n' + notesFile)).notes, undefined);
});

test('a pasted chart with fenced tab stays separate from the requested Notes', () => {
  const wide = fence + tick;
  const chart = '--START MUSIC--\n' + fence + 'tab\nA|--0--|\n' + fence + '\n--END MUSIC--';
  const got = R.gather(R.fromPaste([wide, chart, wide, '**Notes:**', 'Read the bar twice.'].join('\n')));
  assert.equal(got.chart.trim(), chart);
  assert.equal(got.notes, 'Read the bar twice.\n');
});

test('both ways to copy the prompt request a separate notes.txt when asked', () => {
  const input = { title: 'A made-up title', text: song, notes: oldNotes, choice: [7] };
  assert.match(practicePrompt(input), /Notes to be updated, or choose Practice notes \(7\)/);
  for (const prompt of [bundle.text(input), bundle.zipPrompt(input)]) {
    assert.match(prompt, /unless I ask for a change/);
    assert.match(prompt, /return the updated notes\.txt/);
  }
});

