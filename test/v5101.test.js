// 5.10.1: chord diagrams on the practice screens are one height whatever the chord (four frets),
// an empty diagram keeps its room, and the steadiness check plays chords of different heights and
// counts a diagram that changes size as a jump. Also: how Hard changes picks its pairs, in the docs.
const assert = require('assert');
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8').replace(/\r\n/g, '\n');
function test(name, fn) {
  try { fn(); console.log(`✓ ${name}`); } catch (error) { console.error(`✗ ${name}`); throw error; }
}

const { renderDiagramSvg } = require('../src/diagram-svg');
const heightOf = (html) => Number(html.match(/viewBox="0 0 100 (\d+)"/)[1]);

test('min_rows: every chord drawn at least that many frets high', () => {
  const C = { name: 'C', frets: [0, 0, 0, 3] };
  const B = { name: 'B', frets: [4, 3, 2, 2] };
  assert(heightOf(renderDiagramSvg(B, { hide_name: true })) > heightOf(renderDiagramSvg(C, { hide_name: true })), 'without it, B is taller');
  assert.strictEqual(heightOf(renderDiagramSvg(C, { hide_name: true, min_rows: 4 })), heightOf(renderDiagramSvg(B, { hide_name: true, min_rows: 4 })));
  // the usual is unchanged: three frets
  assert.strictEqual(renderDiagramSvg(C).match(/class="line"/g).length, renderDiagramSvg(C, { min_rows: 3 }).match(/class="line"/g).length);
});

test('My Practice draws its diagrams four frets high, and keeps an empty one\'s room', () => {
  const js = read('web/pr_js.js');
  assert.match(js, /hide_name: !named, min_rows: 4 \}\)/);
  assert.match(js, /function prBlankDiagram\(\)/);
  assert.match(js, /\$p\('prNowDiagram'\)\.innerHTML = now && now !== 'N\.C\.' \? prDiagram\(now\) : prBlankDiagram\(\);/);
  assert.match(js, /\$p\('prNextDiagram'\)\.innerHTML = next && next !== 'N\.C\.' \? prDiagram\(next\) : prBlankDiagram\(\);/);
  assert.doesNotMatch(js, /\$p\('prNextDiagram'\)\.innerHTML = '';/);
  const css = read('web/pr_css.css');
  assert.match(css, /\.practice \.pr-diagram-blank \{ visibility: hidden; \}/);
  assert(read('index.html').includes('function prBlankDiagram()'), 'synced to the desktop app');
});

test('the steadiness check plays tall and short chords and watches the diagrams\' size', () => {
  // the script needs Playwright only when it runs: read it without loading it
  const src = read('tools/practice-steady.js');
  assert.match(src, /const SIZED = \['prNowDiagram', 'prNextDiagram'\];/);
  assert.match(src, /const DRILL_CHORDS = 'C B E7 Bb';/);
  assert.match(src, /moves\(samples\[i - 1\], samples\[i\], keys, SIZED\)/);
  const steady = { SIZED: ['prNowDiagram', 'prNextDiagram'], moves: new Function(`${src.match(/function moves\(a, b, keys, sized = \[\]\) \{[\s\S]*?\n\}/)[0]}; return moves;`)() };
  // a diagram whose top stays but whose bottom moves 29 px has jumped; other parts may grow
  const a = { prNowDiagram: [10, 100, 130, 243], prTips: [0, 300, 900, 340] };
  const b = { prNowDiagram: [10, 100, 130, 272], prTips: [0, 300, 900, 360] };
  assert.deepStrictEqual(steady.moves(a, b, ['prNowDiagram', 'prTips'], steady.SIZED), { prNowDiagram: 29 });
  assert.deepStrictEqual(steady.moves(a, b, ['prNowDiagram', 'prTips']), {});
});

test('the docs say how Hard changes picks its pairs, and the gaps', () => {
  const why = read('docs/explanation/learning-a-song.md');
  assert.match(why, /\*\*How a song's practice plan picks them\.\*\*/);
  assert.match(why, /\*\*Gaps found in use\*\*/);
  assert.match(read('docs/user-guide.md'), /\*\*How Hard changes picks its pairs\.\*\*/);
});

test('the version is 5.10.1', () => {
  const { version } = require('../package.json');
  assert.match(version, /^5\.(10\.[1-9]|1[1-9]\.|[2-9]\d\.)/);
  const lock = require('../package-lock.json');
  assert.strictEqual(lock.version, version);
  assert.strictEqual(lock.packages[''].version, version);
  assert.match(read('CHANGELOG.md'), /^## v5\.10\.1 · /m);
  assert.match(read('HANDOVER.md'), /^\| 5\.10\.1 \|/m);
});
