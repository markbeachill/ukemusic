// 5.9.0: the steadiness check (tools/practice-steady.js): does any My Practice screen jump or spill
// over. These tests check it's wired up and that every part it follows still exists; the measuring
// itself needs a browser (npm run practice-steady).
const assert = require('assert');
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8').replace(/\r\n/g, '\n');
function test(name, fn) {
  try { fn(); console.log(`✓ ${name}`); } catch (error) { console.error(`✗ ${name}`); throw error; }
}

// the script needs Playwright only when it runs: read its lists without loading it
const src = read('tools/practice-steady.js');
const listOf = (name) => {
  const m = src.match(new RegExp(`const ${name} = \\{([\\s\\S]*?)\\n\\};`));
  assert(m, `no ${name} in practice-steady.js`);
  return [...m[1].matchAll(/'?([A-Za-z|]+)'?\s*:/g)].map((x) => x[1]).flatMap((k) => k.split('|'));
};

test('npm run practice-steady', () => {
  const pkg = JSON.parse(read('package.json'));
  assert.strictEqual(pkg.scripts['practice-steady'], 'node tools/practice-steady.js');
});

test('every part it follows is on the practice screen', () => {
  const markup = read('web/pr_markup.html');
  for (const id of [...listOf('PARTS'), ...listOf('HOME')]) assert.match(markup, new RegExp(`id="${id}"`), `${id} is not in web/pr_markup.html: rename it in practice-steady.js too`);
});

test('it presses Start, the routine note\'s button, and Edit and Done', () => {
  assert.match(src, /#prStart/);
  assert.match(src, /#prPlanNote button/);
  assert.match(src, /#prSongEdit'/);
  assert.match(src, /#prSongEditDone'/);
  // a part more than 2 px away from where it was is a jump
  assert.match(src, /if \(d > 2\) out\[k\] = d;/);
});

test('the UI review measures it and shows Steadiness', () => {
  const run = read('tools/ui-review/run.js');
  assert.match(run, /practice-steady\.js'\), \['--json', path\.join\(WORK, 'steadiness\.json'\)\]/);
  const build = read('tools/ui-review/build.js');
  assert.match(build, /steadiness\.json/);
  assert.match(build, /\n {2}steady,\n/);
  const page = read('tools/ui-review/page.html');
  assert.match(page, /<button id="modeSteady"[^>]*>Steadiness<\/button>/);
  assert.match(page, /function renderSteady\(\)/);
  assert.match(page, /m === 'steady'/);
});

test('the guide and AGENTS.md say when to run it', () => {
  assert.match(read('docs/how-to/maintenance-tasks.md'), /npm run practice-steady/);
  assert.match(read('AGENTS.md'), /npm run practice-steady/);
  assert.match(read('tools/ui-review/README.md'), /## Steadiness \(5\.9\.0\)/);
});

test('the moves it counts', () => {
  const m = src.match(/function moves\(a, b, keys(?:, sized = \[\])?\) \{[\s\S]*?\n\}/)[0];
  const moves = new Function(`${m}; return moves;`)();
  assert.deepStrictEqual(moves({ x: [0, 0], y: [5, 5], z: null }, { x: [2, 1], y: [5, 40], z: [0, 0] }, ['x', 'y', 'z']), { y: 35 });
});

test('the version is 5.9.0', () => {
  const { version } = require('../package.json');
  assert.match(version, /^5\.(9|\d\d)\./);
  const lock = require('../package-lock.json');
  assert.strictEqual(lock.version, version);
  assert.strictEqual(lock.packages[''].version, version);
  assert.match(read('CHANGELOG.md'), /^## v5\.9\.0 · /m);
  assert.match(read('HANDOVER.md'), /^\| 5\.9\.0 \|/m);
});
