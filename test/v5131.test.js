// 5.13.1: on the Songs screen's tiles the title has the whole width; the badges sit with the tags,
// and Practise and ⋯ at the foot, on the right. The list view is unchanged.
const assert = require('assert');
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8').replace(/\r\n/g, '\n');
function test(name, fn) {
  try { fn(); console.log(`✓ ${name}`); } catch (error) { console.error(`✗ ${name}`); throw error; }
}
const desk = read('index.html');

test('tiles: the title spans the tile, the buttons sit at the foot', () => {
  assert.ok(desk.includes('.library-songs.tiles .library-row > :nth-child(1) { grid-column: 1 / 3; grid-row: 1;'));
  assert.ok(desk.includes('.library-songs.tiles .library-row > :nth-child(5) { grid-column: 1 / 3; grid-row: 4; align-self: end;'));
  assert.ok(desk.includes('.library-songs.tiles .library-row > :nth-child(7) { grid-column: 1 / 3; grid-row: 5; justify-self: end; }'));
  assert.ok(!desk.includes('.library-songs.tiles .library-row > :nth-child(7) { grid-column: 2; grid-row: 1; }'));
});

test('tiles: badges move from the title to the tags; the list keeps them in the title', () => {
  assert.ok(desk.includes('.library-songs.tiles .library-row .title-main .starter-chip, .library-songs.tiles .library-row .title-main .difficulty-chip, .library-songs.tiles .library-row .title > .artist { display: none; }'));
  assert.ok(desk.includes('.library-row .tile-only { display: none; }'));
  assert.ok(desk.includes("chip.className = 'starter-chip tile-only';"));
  assert.ok(desk.includes("chip.className = 'difficulty-chip tile-only';"));
  assert.ok(desk.includes("chip.className = 'starter-chip';"), 'the title keeps its own badge for the list');
});

test('the row\'s children stay in the order the tile CSS counts on', () => {
  assert.ok(desk.includes('row.append(title, artist, key, instrument, tags, when, rowButtons);'));
});
