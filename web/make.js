// Build the web version into web/out (run from anywhere: node web/make.js).
// Needs esbuild (npm install --no-save --prefix web esbuild@0.24.0) and, for the sounds, ffmpeg.
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const WEB = __dirname;
const APP = path.join(WEB, '..');
require('../tools/sync-practice').sync();
require('../tools/sync-karaoke').sync(); // 4.74: karaoke is the desktop's own code
process.chdir(WEB);

// 1. Bundle the desktop app's own code for the browser
require('esbuild').buildSync({
  entryPoints: ['entry.js'], bundle: true, format: 'iife', globalName: 'UMW', platform: 'browser', minify: true,
  alias: { fs: './stubs/fs.js', path: './stubs/path.js', electron: './stubs/electron.js', zlib: './stubs/zlib.js' },
  loader: { '.md': 'text', '.txt': 'text' }, define: { __dirname: '"/app/src"' },
  banner: { js: 'var process = { env: {}, resourcesPath: "", platform: "web", versions: {} };' },
  outfile: 'umw.js'
});

// 2. Put the page together (out/index.html and out/ukemusic-web.html)
require('./build.js');

// 2b. The documents as website pages (site/guide.html, chordpro.html, changes.html)
console.log('pages:', require('./docs.js').build().join(', '));
// 2c. The pages for each purpose (Learn, Practise, Perform, Teach, Chord sheets) and Your songs
console.log('pages:', require('./pages.js').build().join(', '));

// 3. The samples as WAV (Safari can't decode FLAC): the ukulele's in sounds/, and (4.72) the
// nylon guitar's in sounds/guitar/ at 22.05 kHz (playback filters above 10 kHz, so nothing is lost,
// and the offline copy is half the size)
for (const [set, dir, rate] of [['ukulele', '', null], ['guitar', 'guitar', '22050']]) {
  const sounds = path.join(WEB, 'out', 'sounds', dir);
  fs.mkdirSync(sounds, { recursive: true });
  const src = path.join(APP, 'src', 'sounds', set);
  for (const f of fs.readdirSync(src)) {
    const from = path.join(src, f);
    if (f.endsWith('.flac')) {
      const to = path.join(sounds, f.replace(/\.flac$/, '.wav'));
      if (fs.existsSync(to)) continue;
      try { execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-i', from, ...(rate ? ['-ar', rate] : []), to]); } catch (_e) { console.warn('ffmpeg not found: skipped', f); }
    } else fs.copyFileSync(from, path.join(sounds, f));
  }
}

// 4. The public-domain starter songs as a "Songs for the web" file (load it with Update songs)
const lib = require(path.join(APP, 'src', 'song-library.js'));
const web = require(path.join(APP, 'src', 'web-songs.js'));
const root = path.join(APP, 'public domain songs', 'Public Domain Songs');
if (fs.existsSync(root)) {
  // songs with words to play (not the ones still waiting for their words)
  const songs = lib.listSongs(root).filter((s) => !/needs words/i.test(String(s.tags || ''))).map((s) => {
    const r = lib.readSong(s.folder);
    return { title: s.title, content: r.content, settings: r.settings, notes: r.notes, practicePlan: r.practicePlan };   // 4.99.19: a starter song's own plan too
  });
  const version = require(path.join(APP, 'package.json')).version;
  // 5.2: no build time in it, so the same songs make the same file (and phones don't fetch the offline copy again)
  fs.writeFileSync(path.join(WEB, 'out', 'public-domain-songs.json'), JSON.stringify(web.buildWebSongs(songs, { appVersion: version, exported: '' })));
  console.log('starter songs:', songs.length);
}

// 5. The offline copy (4.45): sw.js, with every file the player needs and a version that changes
// whenever any of them does (so a new website build replaces the old copy). 5.2: each file has its
// own fingerprint too, so a phone fetches only the files that changed, not the sounds every time.
{
  const crypto = require('crypto');
  const out = path.join(WEB, 'out');
  const files = ['./', 'index.html', 'manifest.webmanifest'];
  for (const dir of ['icons', 'sounds', 'sounds/guitar']) for (const f of fs.readdirSync(path.join(out, dir)).sort()) if (fs.statSync(path.join(out, dir, f)).isFile()) files.push(`${dir}/${f}`);
  if (fs.existsSync(path.join(out, 'public-domain-songs.json'))) files.push('public-domain-songs.json');
  const fingerprint = (f) => crypto.createHash('sha1').update(fs.readFileSync(path.join(out, f === './' ? 'index.html' : f))).digest('hex').slice(0, 12);
  const hashes = Object.fromEntries(files.map((f) => [f, fingerprint(f)]));
  const hash = crypto.createHash('sha1');
  for (const f of files.slice(1)) hash.update(fs.readFileSync(path.join(out, f)));
  const version = `${require(path.join(APP, 'package.json')).version}-${hash.digest('hex').slice(0, 10)}`;
  const sw = fs.readFileSync(path.join(WEB, 'sw-template.js'), 'utf8').replace('__VERSION__', version).replace('__FILES__', JSON.stringify(hashes));
  fs.writeFileSync(path.join(out, 'sw.js'), sw);
  console.log('offline copy:', files.length, 'files,', version);
}
