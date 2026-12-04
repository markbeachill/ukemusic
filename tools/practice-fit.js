// 5.1: does every My Practice exercise fit the screen? Opens each exercise in the web player at a
// PC window's size (1280×720 and 1366×768, settings shown) and an iPhone's, presses Start, and fails
// if what you need while playing is below the bottom: That was clean, the beat, where you are, the
// 12 bars of the blues, the count of One-minute changes.
//   npm run practice-fit            (builds nothing: run `node web/make.js` first)
// Needs Playwright (npm install --no-save playwright; npx playwright install chromium).
const { chromium, devices } = require('playwright');
const http = require('http');
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..', 'web', 'out');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.webmanifest': 'application/json' };
const SIZES = [
  ['PC 1280×720', { viewport: { width: 1280, height: 720 } }],
  ['PC 1366×768', { viewport: { width: 1366, height: 768 } }],
  ['iPhone', { ...devices['iPhone 13'] }]
];
for (const [, s] of SIZES) delete s.defaultBrowserType;
// what must be on screen while playing (when it's shown at all)
const NEEDED = ['prClean', 'prMobileClean', 'prBeats', 'prWhere', 'prGrid', 'prBigMain'];

(async () => {
  const server = http.createServer((q, r) => {
    let f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
    if (f.endsWith(path.sep) || f.endsWith('/')) f = path.join(f, 'index.html');
    fs.readFile(f, (e, d) => {
      if (e) { r.statusCode = 404; r.end(); return; }
      r.setHeader('content-type', TYPES[path.extname(f)] || 'application/octet-stream');
      r.end(d);
    });
  }).listen(0);
  const url = `http://localhost:${server.address().port}/`;
  const ids = require('../src/practice-catalog').EXERCISES.map((e) => e.id);
  const browser = await chromium.launch();
  const problems = [];
  for (const [label, options] of SIZES) {
    const page = await (await browser.newContext(options)).newPage();
    // 5.11: a device that has done the microphone's one-off timing check (it opens over the stage,
    // before playing starts, so it isn't what's on the screen while playing), with a microphone
    // that hears nothing, as npm run practice-steady has
    await page.addInitScript(() => {
      if (navigator.mediaDevices) navigator.mediaDevices.getUserMedia = async () => new AudioContext().createMediaStreamDestination().stream;
      try { localStorage.setItem('ukemusic.micDelay', JSON.stringify({ ms: 80 })); } catch (_e) { /* asked again */ }
    });
    await page.goto(url);
    await page.waitForFunction(() => document.querySelector('#libPractice'));
    await page.evaluate(() => document.querySelector('#libPractice').click());
    await page.waitForSelector('#practice:not([hidden])');
    await page.evaluate(() => { const s = window.ukemusicPracticeState; s.progress.seen = Object.fromEntries(['tour', 'spider', 'change', 'oneminute', 'drill', 'strum', 'blues', 'notes', 'noodle', 'metronome', 'ear'].map((k) => [k, true])); s.save(); });
    for (const id of ids) {
      await page.evaluate((x) => window.ukemusicPractice(x), id);
      await page.waitForTimeout(400);
      await page.evaluate(() => document.querySelectorAll('dialog[open]').forEach((d) => d.close()));
      await page.evaluate(() => { const b = document.querySelector('#prStart'); if (!b.disabled && !document.querySelector('#practice').dataset.mode?.startsWith('oneminute')) b.click(); });
      await page.waitForTimeout(2500);   // past a one-bar count-in at 60 bpm or more
      const below = await page.evaluate((needed) => {
        const H = window.innerHeight;
        const shown = (el) => el && el.offsetParent !== null && el.getBoundingClientRect().height > 0 && el.textContent.trim() !== '' || (el && el.id === 'prBeats' && el.offsetParent !== null && el.children.length > 0);
        return needed.filter((id) => { const el = document.getElementById(id); return shown(el) && el.getBoundingClientRect().bottom > H + 1; });
      }, NEEDED);
      if (below.length) problems.push(`${label} · ${id}: ${below.join(', ')} below the bottom`);
      await page.evaluate(() => document.querySelector('#prStop')?.click());
    }
    console.log(`${label}: ${ids.length} exercises checked`);
  }
  await browser.close();
  server.close();
  if (problems.length) {
    console.error(problems.join('\n'));
    process.exit(1);
  }
  console.log('Every exercise fits.');
})();
