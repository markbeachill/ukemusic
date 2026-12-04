// 5.9.0: do the My Practice screens keep still? Opens every exercise in the web player, at a PC
// window's size and an iPhone's, presses Start and watches for 6 seconds where each part of the
// screen is (ten times a second). Then presses "+ Add to my routine" and "Save these settings to
// my routine", and on the home screen switches the tabs and opens a song's page, Edit and Done.
// It reports:
//   - a jump: a part that moves (more than 2 px) while it stays on the screen
//   - spilling over: a part past the right edge, words cut off, a choice too long for its box,
//     the tab wider than its box (it scrolls sideways)
// Parts that appear or go (the tab after Start, say) aren't jumps themselves; what they push is.
//   node web/make.js                      (it measures web/out as it is)
//   npm run practice-steady               everything (about 12 minutes)
//   npm run practice-steady -- chucking noodle-free home      only those (exercise ids, or home)
//   npm run practice-steady -- --pc       only the PC size (or --phone)
//   npm run practice-steady -- --json out.json                the results, for the UI review page
// It stops with exit code 1 if anything jumps or spills over. Needs Playwright (as practice-fit).
const { chromium, devices } = require('playwright');
const http = require('http');
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..', 'web', 'out');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.webmanifest': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.wav': 'audio/wav', '.m4a': 'audio/mp4' };
const SIZES = [
  ['PC', 'PC 1280×720', { viewport: { width: 1280, height: 720 } }],
  ['iPhone', 'iPhone (390×664)', { ...devices['iPhone 13'] }]
];
for (const [, , s] of SIZES) delete s.defaultBrowserType;

// the parts of an exercise we follow (ids in web/pr_markup.html), and what to call them
const PARTS = {
  prGoal: 'the aim', prSaveStatus: 'the saved note', prNowName: 'the chord now', prNextName: 'the next chord',
  prNowDiagram: 'the chord diagram', prBigMain: 'the big count', prFret: 'the fretboard', prLegend: 'the key to the dots',
  prFingerNow: 'the finger picture', prSteps: 'the strum boxes', prBeats: 'the beat dots', prBeatHeard: 'the chord heard',
  prRhythm: 'the strum heard', prDelayCheck: 'the timing check', prPlanNote: 'the routine note', prWhere: 'where you are',
  prTab: 'the tab', prGrid: 'the 12 bars', prTips: 'the tips', prClean: 'That was clean', prStart: 'Start', prStop: 'Stop'
};
// 5.10.1: parts that must keep their size too, not just their place (a chord diagram that grows
// for a chord needing more frets makes the stage jump, even with nothing under it)
const SIZED = ['prNowDiagram', 'prNextDiagram'];
// 5.10.1: the shape drill plays these, in turn and quickly, so a run sees short and tall diagrams
// (C three frets, B four, E7 and Bb) and not just the first chord
const DRILL_CHORDS = 'C B E7 Bb';
// 5.11: parts that are there from the start and must stay while playing (the aim's box went on Start)
const STAYS = ['prGoal', 'prListen'];
// the home screen's parts; a pair is one place (Edit becomes Done; the steps become the editor)
const HOME = {
  prTabRoutine: 'the Today tab', prTabHistory: 'the History tab', prRoutineHeading: 'My routine heading',
  prSongsHeading: 'Songs heading', prSongTitle: 'the song\'s title', prSongPlayAll: 'Practise all',
  'prSongEdit|prSongEditDone': 'Edit / Done', 'prSongSteps|prSongEditBox': 'the steps / the editor', prHistoryHeading: 'History heading'
};

function parseArgs(argv) {
  const jsonAt = argv.indexOf('--json');
  const json = jsonAt >= 0 ? argv[jsonAt + 1] : null;
  const rest = argv.filter((a, i) => jsonAt < 0 || (i !== jsonAt && i !== jsonAt + 1));
  let sizes = SIZES;
  if (rest.includes('--pc')) sizes = SIZES.filter((s) => s[0] === 'PC');
  if (rest.includes('--phone')) sizes = SIZES.filter((s) => s[0] === 'iPhone');
  return { json, sizes, only: rest.filter((a) => !a.startsWith('--')) };
}

function serve(root) {
  const server = http.createServer((q, r) => {
    let f = path.join(root, decodeURIComponent(q.url.split('?')[0]));
    if (!f.startsWith(root)) { r.statusCode = 404; r.end(); return; }
    if (f.endsWith(path.sep) || f.endsWith('/')) f = path.join(f, 'index.html');
    fs.readFile(f, (e, d) => {
      if (e) { r.statusCode = 404; r.end(); return; }
      r.setHeader('content-type', TYPES[path.extname(f)] || 'application/octet-stream');
      r.end(d);
    });
  });
  return new Promise((resolve) => server.listen(0, '127.0.0.1', () => resolve(server)));
}

// in the page: where each part is (null: not shown). A key "a|b" is the first of them shown.
function placesIn(parts) {
  const out = {};
  for (const key of parts) {
    out[key] = null;
    for (const id of key.split('|')) {
      const el = document.getElementById(id);
      if (!el || el.offsetParent === null) continue;
      const r = el.getBoundingClientRect();
      if (!r.width && !r.height) continue;
      out[key] = [Math.round(r.left), Math.round(r.top), Math.round(r.right), Math.round(r.bottom)];
      break;
    }
  }
  return out;
}

// in the page: what spills over (inside #practice)
function spillsIn() {
  const W = document.documentElement.clientWidth;
  const root = document.getElementById('practice');
  const bad = new Set();
  const nameOf = (el) => el.id ? `#${el.id}` : `${el.tagName.toLowerCase()}${typeof el.className === 'string' && el.className ? '.' + el.className.split(' ')[0] : ''}`;
  const scrolls = (el) => /auto|scroll/.test(getComputedStyle(el).overflowX);
  for (const el of root.querySelectorAll('*')) {
    if (el.offsetParent === null || el.closest('dialog')) continue;
    const r = el.getBoundingClientRect();
    if (!r.width) continue;
    // inside a box that scrolls sideways: that box is reported, not each thing in it
    let p = el.parentElement; let inScroller = false;
    while (p && p !== root) { if (scrolls(p)) { inScroller = true; break; } p = p.parentElement; }
    if (inScroller) continue;
    if (r.right > W + 1) bad.add(`${nameOf(el)} goes past the right edge by ${Math.round(r.right - W)} px`);
    if (scrolls(el) && el.scrollWidth > el.clientWidth + 2) bad.add(`${nameOf(el)} is wider than its box (it scrolls sideways)`);
    const cs = getComputedStyle(el);
    if ((/hidden|clip/.test(cs.overflowX) || cs.textOverflow === 'ellipsis') && !el.children.length && el.scrollWidth > el.clientWidth + 2) bad.add(`${nameOf(el)} cut off: "${el.textContent.trim().slice(0, 40)}"`);
  }
  // a choice box's words wider than the box (the browser doesn't say, so measure the words)
  const c = document.createElement('canvas').getContext('2d');
  for (const s of root.querySelectorAll('select')) {
    if (s.offsetParent === null || s.closest('dialog')) continue;
    const cs = getComputedStyle(s);
    c.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    const t = s.selectedOptions[0]?.textContent || '';
    const room = s.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight) - 16;   // the arrow
    if (c.measureText(t).width > room + 2) bad.add(`#${s.id || 'select'} too narrow for "${t}"`);
  }
  return [...bad];
}

// what moved between two samples: { key: largest move }; sized: parts whose bottom must stay too
function moves(a, b, keys, sized = []) {
  const out = {};
  for (const k of keys) {
    if (!a[k] || !b[k]) continue;
    // across: a part that grows or shrinks about its middle (centred words) hasn't moved; one whose
    // left and right edges both go the same way has
    const dl = b[k][0] - a[k][0]; const dr = (b[k][2] ?? b[k][0]) - (a[k][2] ?? a[k][0]);
    const across = Math.sign(dl) === Math.sign(dr) ? Math.min(Math.abs(dl), Math.abs(dr)) : 0;
    let d = Math.max(across, Math.abs(a[k][1] - b[k][1]));
    if (sized.includes(k) && a[k][3] != null && b[k][3] != null) d = Math.max(d, Math.abs(a[k][3] - b[k][3]));
    if (d > 2) out[k] = d;
  }
  return out;
}
const say = (names, moved) => Object.entries(moved).map(([k, d]) => `${names[k] || k} ${d} px`);

async function measureExercise(page, id, title) {
  const keys = Object.keys(PARTS);
  const r = { id, title, jumps: [], spills: [] };
  await page.evaluate((x) => window.ukemusicPractice(x), id);
  await page.waitForTimeout(500);
  await page.evaluate(() => document.querySelectorAll('dialog[open]').forEach((d) => d.close()));
  await page.waitForTimeout(100);
  r.spills.push(...await page.evaluate(spillsIn));
  // 5.10.1: the shape drill: chords of different heights, in turn, fast enough to see them all
  await page.evaluate((chords) => {
    const set = document.getElementById('prDrillSet');
    if (!set || set.offsetParent === null) return;
    const put = (el, v) => { if (!el) return; el.value = v; el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); };
    put(set, chords);
    const order = document.getElementById('prDrillOrder');
    put(order, order && order.options[0].value);
    put(document.getElementById('prTempo'), 200);
  }, DRILL_CHORDS);
  // Start, then six seconds of playing, sampled in the page ten times a second
  const samples = await page.evaluate(async ({ keys, placesSrc }) => {
    const places = new Function(`return (${placesSrc})`)();
    const out = [places(keys)];
    const b = document.querySelector('#prStart');
    if (b && !b.disabled) b.click();
    for (let i = 0; i < 60; i += 1) { await new Promise((res) => setTimeout(res, 100)); out.push(places(keys)); }
    return out;
  }, { keys, placesSrc: placesIn.toString() });
  const worst = {};
  for (let i = 1; i < samples.length; i += 1) {
    for (const [k, d] of Object.entries(moves(samples[i - 1], samples[i], keys, SIZED))) worst[k] = Math.max(worst[k] || 0, d);
  }
  if (Object.keys(worst).length) r.jumps.push(`Start and playing moved ${say(PARTS, worst).join(', ')}`);
  const gone = STAYS.filter((k) => samples[0][k] && samples.some((x) => !x[k]));
  if (gone.length) r.jumps.push(`Start and playing took away ${gone.map((k) => PARTS[k]).join(', ')}`);
  for (const s of await page.evaluate(spillsIn)) if (!r.spills.includes(s)) r.spills.push(`${s} (while playing)`);
  await page.evaluate(() => document.querySelector('#prStop')?.click());
  await page.waitForTimeout(300);
  // the routine note's button, twice: "+ Add to my routine", then "Save these settings to my routine"
  for (let n = 0; n < 2; n += 1) {
    const label = await page.evaluate(() => document.querySelector('#prPlanNote button')?.textContent || null);
    if (!label) break;
    const a = await page.evaluate(placesIn, keys);
    await page.evaluate(() => document.querySelector('#prPlanNote button').click());
    await page.waitForTimeout(300);
    const moved = moves(a, await page.evaluate(placesIn, keys), keys, SIZED);
    if (Object.keys(moved).length) r.jumps.push(`${label} moved ${say(PARTS, moved).join(', ')}`);
  }
  // 5.11: the microphone's timing check, the first time on a device: with the microphone ticked and
  // no timing kept, Start opens it. It mustn't move anything (it came in the panel and pushed the
  // rest down; on a phone it scrolled the aim away). The usual run keeps a timing, so never saw it.
  const listens = await page.evaluate(() => { const l = document.getElementById('prListen'); return Boolean(l && l.offsetParent !== null && l.checked); });
  if (listens) {
    await page.evaluate((x) => { localStorage.removeItem('ukemusic.micDelay'); window.ukemusicPractice(x); }, id);
    await page.waitForTimeout(500);
    await page.evaluate(() => document.querySelectorAll('dialog[open]').forEach((d) => d.close()));
    const t = await page.evaluate(async ({ keys, placesSrc }) => {
      const places = new Function(`return (${placesSrc})`)();
      const out = [places(keys)];
      const b = document.querySelector('#prStart');
      if (b && !b.disabled) b.click();
      for (let i = 0; i < 15; i += 1) { await new Promise((res) => setTimeout(res, 100)); out.push(places(keys)); }
      const c = document.getElementById('prDelayCheck');
      return { out, opened: Boolean(c && !c.hidden) };
    }, { keys, placesSrc: placesIn.toString() });
    await page.evaluate(() => localStorage.setItem('ukemusic.micDelay', JSON.stringify({ ms: 80 })));
    const tw = {};
    for (let i = 1; i < t.out.length; i += 1) for (const [k, d] of Object.entries(moves(t.out[i - 1], t.out[i], keys, SIZED))) tw[k] = Math.max(tw[k] || 0, d);
    if (t.opened && Object.keys(tw).length) r.jumps.push(`The microphone's first timing check moved ${say(PARTS, tw).join(', ')}`);
    await page.evaluate((x) => window.ukemusicPractice(x), id);   // shut, as it was
    await page.waitForTimeout(300);
  }
  // out of the routine again, so the next exercise starts as "Trying it out"
  await page.evaluate((x) => { const s = window.ukemusicPracticeState; if (Array.isArray(s.progress.myRoutine)) s.progress.myRoutine = s.progress.myRoutine.filter((it) => it.id !== x); s.save(); }, id);
  return r;
}

async function measureHome(page) {
  const keys = Object.keys(HOME);
  const out = [];
  const step = async (title, fn) => {
    const a = await page.evaluate(placesIn, keys);
    await fn();
    await page.waitForTimeout(500);
    const b = await page.evaluate(placesIn, keys);
    const moved = moves(a, b, keys);
    const r = { id: 'home', title, jumps: [], spills: [] };
    if (Object.keys(moved).length) r.jumps.push(`moved ${say(HOME, moved).join(', ')}`);
    r.spills.push(...await page.evaluate(spillsIn));
    out.push(r);
  };
  const click = (sel) => () => page.evaluate((s) => document.querySelector(s)?.click(), sel);
  // a song to look at: the first starter song's Practise button, in Songs
  await page.evaluate(() => document.getElementById('practiceClose')?.click());
  await page.waitForTimeout(400);
  await page.evaluate(() => document.querySelector('#songList .song-practise')?.click());
  await page.waitForTimeout(1200);
  await page.evaluate(() => { const b = document.getElementById('prBack'); if (b && !b.hidden) b.click(); });
  await page.waitForTimeout(300);
  await click('#prTabRoutine')();
  await page.waitForTimeout(300);
  await step('Home: Today → Exercises', click('#prTabExercises'));
  await step('Home: Exercises → Songs', click('#prTabSongs'));
  await step('Home: Songs → History', click('#prTabHistory'));
  await step('Home: History → Today', click('#prTabRoutine'));
  await click('#prTabSongs')();
  await page.waitForTimeout(300);
  await step('Songs: the list → a song\'s page', click('#prSongPlanCards .pr-song-row'));
  await step('A song\'s page: Edit', click('#prSongEdit'));
  await step('A song\'s page: Done', click('#prSongEditDone'));
  return out;
}

async function main(argv = process.argv.slice(2)) {
  const { json, sizes, only } = parseArgs(argv);
  if (!fs.existsSync(path.join(ROOT, 'index.html'))) { console.error('Build the web player first: node web/make.js'); process.exit(2); }
  const server = await serve(ROOT);
  const url = `http://127.0.0.1:${server.address().port}/`;
  const catalog = require('../src/practice-catalog').EXERCISES;
  const seen = new Set();
  const exercises = catalog.filter((e) => e.mode && !seen.has(e.id) && seen.add(e.id) && (!only.length || only.includes(e.id)));
  const browser = await chromium.launch();
  const results = [];
  for (const [key, label, options] of sizes) {
    const page = await (await browser.newContext(options)).newPage();
    await page.addInitScript(() => {
      // a microphone that hears nothing, so the exercises that listen run as they do with one
      if (navigator.mediaDevices) navigator.mediaDevices.getUserMedia = async () => new AudioContext().createMediaStreamDestination().stream;
      try { localStorage.setItem('ukemusic.micDelay', JSON.stringify({ ms: 80 })); } catch (_e) { /* the timing check is a one-off */ }
    });
    await page.goto(url);
    await page.waitForFunction(() => document.querySelector('#libPractice'));
    await page.evaluate(() => document.querySelector('#libPractice').click());
    await page.waitForSelector('#practice:not([hidden])');
    await page.evaluate(() => {
      const s = window.ukemusicPracticeState;
      s.progress.seen = Object.fromEntries(['tour', 'spider', 'change', 'oneminute', 'drill', 'strum', 'blues', 'notes', 'noodle', 'metronome', 'ear', 'beat', 'rhythm'].map((k) => [k, true]));
      s.save();
    });
    for (const e of exercises) {
      try { results.push({ size: key, ...await measureExercise(page, e.id, e.title) }); } catch (err) { results.push({ size: key, id: e.id, title: e.title, jumps: [], spills: [], error: err.message.split('\n')[0] }); }
    }
    if (!only.length || only.includes('home')) {
      try { for (const r of await measureHome(page)) results.push({ size: key, ...r }); } catch (err) { results.push({ size: key, id: 'home', title: 'Home', jumps: [], spills: [], error: err.message.split('\n')[0] }); }
    }
    console.log(`${label}: ${exercises.length} exercises${!only.length || only.includes('home') ? ' and the home screen' : ''} measured`);
    await page.context().close();
  }
  await browser.close();
  server.close();
  for (const r of results) r.ok = !r.jumps.length && !r.spills.length && !r.error;
  const bad = results.filter((r) => !r.ok);
  if (json) fs.writeFileSync(json, JSON.stringify({ when: new Date().toISOString(), sizes: sizes.map((s) => s[1]), results }, null, 1));
  for (const r of bad) {
    console.log(`\n${r.size} · ${r.title}${r.id !== 'home' ? ` (${r.id})` : ''}`);
    for (const j of r.jumps) console.log(`  jumps: ${j}`);
    for (const s of r.spills) console.log(`  spills over: ${s}`);
    if (r.error) console.log(`  !! not measured: ${r.error}`);
  }
  console.log(`\n${results.length - bad.length} of ${results.length} screens keep still and fit.`);
  return bad.length ? 1 : 0;
}

module.exports = { PARTS, HOME, SIZED, STAYS, DRILL_CHORDS, parseArgs, moves };
if (require.main === module) main().then((code) => process.exit(code), (e) => { console.error(e); process.exit(2); });
