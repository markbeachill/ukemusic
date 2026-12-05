// The website's pages for each purpose (Learn, Practise, Perform, Teach, Chord sheets),
// "Bring your songs" and "Phone and tablet": run by web/make.js (so on every website build), they're written into site/
// in the home page's own look, and aren't kept in git. The words are here, as data; each page
// stands on its own, so some things are said on more than one page.
const fs = require('fs');
const path = require('path');
const { AI_PROMPT, AI_PRACTICE_PROMPT, AI_CHAT_URL } = require('../src/ai-prompt');

const APP = path.join(__dirname, '..');
const SITE = path.join(APP, 'site');
const SITE_URL = 'https://markbeachill.github.io/ukemusic/';   // canonical addresses, sitemap, structured data
const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** The menu at the top of every page: what you want to do, then getting it */
const NAV = [
  { href: 'features.html', label: 'Features' },   // 4.66
  { href: 'learn.html', label: 'Learn' },
  { href: 'practise.html', label: 'Practise' },
  { href: 'perform.html', label: 'Perform' },
  { href: 'teach.html', label: 'Teach' },
  { href: 'chord-sheets.html', label: 'Chord sheets' },
  { href: 'songs.html', label: 'Add songs' },   // 4.66: getting songs in from the web, mostly (was "Your songs")
  { href: 'user-guide.html', label: 'User guide' }   // 4.95
];
function siteHeader(current = '', base = '') {
  const links = NAV.map((n) => `<a class="opt" href="${base}${n.href}"${n.href === current ? ' aria-current="page"' : ''}>${esc(n.label)}</a>`).join('');
  const get = `<a href="${base || './'}#get">Get it</a>`;
  return `<header class="top">
  <div class="wrap">
    <a class="brand" href="${base || './'}"><img src="${base}img/icon-64.png" alt="">ukemusic</a>
    <nav class="links" aria-label="Site navigation">${links}${get}</nav>
    <div class="mobile-nav">
      <details class="site-menu"><summary>Menu</summary><nav aria-label="Site navigation">${links}</nav></details>
      ${get}
    </div>
  </div>
</header>`;
}

function onThisPage(links) {
  if (links.length < 2) return '';
  const items = `<ul>${links.map(({ id, title }) => `<li><a href="#${esc(id)}">${esc(title)}</a></li>`).join('')}</ul>`;
  return links.length > 8
    ? `<nav class="page-links" aria-label="On this page"><details><summary>On this page</summary>${items}</details></nav>`
    : `<nav class="page-links" aria-label="On this page"><strong>On this page</strong>${items}</nav>`;
}

function withPageContents(body) {
  const links = [];
  const used = new Set([...body.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]));
  const headings = body.replace(/<h([23])([^>]*)>([^\n]*?)<\/h\1>/g, (all, level, attrs, inner) => {
    if (level !== '2' && !attrs.includes('data-page-topic')) return all;
    const title = inner.replace(/<[^>]*>/g, '').replace(/&amp;/g, '&').trim();
    if (!title) return all;
    let id = attrs.match(/\bid="([^"]+)"/)?.[1];
    if (!id) {
      const base = 'topic-' + title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
      id = base;
      for (let n = 2; used.has(id); n += 1) id = `${base}-${n}`;
      used.add(id);
      attrs += ` id="${id}"`;
    }
    links.push({ id, title });
    return `<h${level}${attrs}>${inner}</h${level}>`;
  });
  return headings.replace(/(<div class="page-hero"><div class="wrap">[\s\S]*?)(\n<\/div><\/div>)/,
    (_all, hero, end) => `${hero}\n  ${onThisPage(links)}${end}`);
}

/** The footer: the reference pages, and the light/dark switch */
function siteFooter() {
  return `<footer>
  <div class="wrap">
    <span>ukemusic by Mark Beachill · MIT licence · <a class="repo-link" href="https://github.com/markbeachill/ukemusic">ukemusic on GitHub</a></span>
    <span class="ref">Reference: <a href="user-guide.html">User guide</a> · <a href="features.html">Features</a> · <a href="gallery.html">Gallery</a> · <a href="dropbox.html">Shared Dropbox folder</a> · <a href="phone.html">Phone and tablet</a> · <a href="instruments.html">Ukulele, baritone or guitar</a> · <a href="guide.html">How to write songs</a> · <a href="chordpro.html">ChordPro</a> · <a href="how-learn-works.html">How Learn works</a> · <a href="changes.html">What's new</a> · <a href="practice/">My Practice: all exercises</a></span>
    <button class="theme" id="theme" type="button">Light / dark</button>
  </div>
</footer>`;
}
const THEME_SCRIPT = `<script>
(() => {
  const root = document.documentElement;
  try { const t = localStorage.getItem('ukemusic-site-theme'); if (t) root.dataset.theme = t; } catch (_e) { /* not kept */ }
  document.getElementById('theme').addEventListener('click', () => {
    const dark = root.dataset.theme ? root.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
    root.dataset.theme = dark ? 'light' : 'dark';
    try { localStorage.setItem('ukemusic-site-theme', root.dataset.theme); } catch (_e) { /* not kept */ }
  });
  for (const b of document.querySelectorAll('[data-copy]')) {
    b.addEventListener('click', async () => {
      const text = document.getElementById(b.dataset.copy).textContent;
      try { await navigator.clipboard.writeText(text); b.textContent = 'Copied'; }
      catch (_e) { const r = document.createRange(); r.selectNodeContents(document.getElementById(b.dataset.copy)); getSelection().removeAllRanges(); getSelection().addRange(r); b.textContent = 'Selected: press Ctrl+C'; }
      setTimeout(() => { b.textContent = 'Copy the prompt'; }, 2500);
    });
  }
})();
</script>`;

// Extra styles for these pages (the rest comes from the home page)
const PAGE_CSS = `
/* 4.95: plain, as the website's style asks (AGENTS.md): four text sizes, no boxes or shadows */
.course-wrap, .table-scroll { overflow-x: auto; margin: 8px 0 20px; }
table.course, table.compare { width: 100%; border-collapse: collapse; }
table.course { min-width: 560px; }
table.course th, table.course td, table.compare th, table.compare td { padding: 6px 10px; border-bottom: 1px solid var(--line); text-align: left; vertical-align: top; }
table.course thead th, table.compare thead th { border-bottom: 2px solid var(--ink); }
table.course td { color: var(--muted); }
table.compare tbody th { color: var(--muted); font-weight: 600; width: 7em; }
.prompt-box pre { border: 1px solid var(--line); padding: 14px; font: 14px/1.55 var(--mono); white-space: pre-wrap; margin: 0; max-height: 460px; overflow: auto; }
.prompt-box .btn { margin: 10px 0 0; }
.g-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(180px, 1fr)); gap: 20px; margin-top: 12px; }
.g-card { display: flex; flex-direction: column; gap: 4px; text-decoration: none; color: var(--ink); }
.g-thumb { display: block; background: #fff; border: 1px solid var(--line); overflow: hidden; aspect-ratio: 210 / 297; }
.g-thumb img { width: 100%; height: 100%; object-fit: cover; object-position: top; }
.g-card:hover .g-thumb { border-color: var(--teal); }
.g-name { font-weight: 700; }
.g-name small, .g-what, .g-more { font-size: 14px; color: var(--muted); font-weight: 400; }
.g-more { margin-top: 12px; }
.ex-cat { margin: 0 0 28px; }
.ex-cat h3 { font-size: 20px; margin: 0 0 4px; }
.ex-cat > p { color: var(--muted); margin: 0 0 8px; }
.ex-list { margin: 0; padding-left: 20px; columns: 2; column-gap: 40px; }
@media (max-width: 760px) { .ex-list { columns: 1; } }
.ex-list li { break-inside: avoid; margin: 0 0 8px; }
.ex-list .ex-name { font-weight: 700; }
.ex-list .ex-level { font-size: 14px; color: var(--teal-ink); margin-left: 6px; }
.ex-list .ex-aim { display: block; color: var(--muted); }
.songs-pd { columns: 2; column-gap: 40px; }
@media (max-width: 760px) { .songs-pd { columns: 1; } }
.faq h3 { margin: 20px 0 4px; }
.faq p { margin: 0; color: var(--muted); }
`;

/** "Which version for this?": the web player or the desktop app, the best one for the page marked */
function versionsBlock(best, web, desk) {
  return `<div class="versions">
  <div class="card${best === 'web' ? ' best' : ''}"><span class="tag">${best === 'web' ? 'Start here' : 'On a phone or tablet'}</span><h3>The web player</h3><p style="margin:0;color:var(--muted)">Nothing to install: it runs in any browser, with songs to try straight away.</p><ul>${web.map((x) => `<li>${x}</li>`).join('')}</ul><a class="btn primary" href="app/">Try the web player</a></div>
  <div class="card${best === 'desktop' ? ' best' : ''}"><span class="tag">${best === 'desktop' ? 'Best for this' : 'For your own songs'}</span><h3>The desktop app</h3><p style="margin:0;color:var(--muted)">Free for Windows, Mac and Linux. Works offline; your songs are files you keep.</p><ul>${desk.map((x) => `<li>${x}</li>`).join('')}</ul><a class="btn" href="./#get">Download the app</a></div>
</div>`;
}
function featureRow(f, flip) {
  const list = f.list ? `<ul>${f.list.map((x) => `<li>${x}</li>`).join('')}</ul>` : '';
  // 4.95: the picture under the words, with a one-line caption (the picture's description)
  const shot = f.img ? `<figure><img class="shot" src="img/${f.img}" loading="lazy" width="1360" height="${f.h || 860}" alt="${esc(f.alt || '')}"><figcaption>${esc(f.cap || f.alt || '')}</figcaption></figure>` : (f.html || '');
  return `<div class="feature${shot ? '' : ' text-only'}"${f.id ? ` id="${f.id}"` : ''}><div class="text"><h3 data-page-topic>${f.h3}</h3>${(f.p || []).map((x) => `<p>${x}</p>`).join('')}${list}</div>${shot}</div>`;
}

// ── The pages ──
const PAGES = [
  {
    file: 'learn.html', title: 'Learn a song by heart', blurb: 'Get a song into your head and your fingers, so you can play it without the sheet.',
    h1: 'Learning a song by heart',
    lede: 'ukemusic works out how your song is put together (its key, its chords as numbers, its parts and the patterns in them) and then helps you practise it the way memory works best.',
    solo: ['Play along with the chords fading away: shown the first time, then as numbers, then gone', 'A quick quiz on each change: which chord comes next?', 'The hardest changes first, with what each finger does', 'Your trouble spots, collected as you go, to loop slowly', 'Fingerpick any song instead of strumming: five standard patterns and a pick sheet', 'Fingerpicking tab in layers: the chords, then the picking on open strings, then both'],
    group: ['A one-page learn sheet for everyone, to print or send round', 'Next chord? on the big screen, as a game for the room', 'Play it in the group\'s key, thinking in numbers', 'Chord patterns: "the chorus is the verse\'s first line": less to learn'],
    features: [
      { h3: 'Play from memory', p: ['Karaoke with the chords fading out. Each part shows its chords the first time it comes, then a <b>?</b>; next time try the numbers only, then nothing at all. Tap a <b>?</b> if you need it: the ones you looked at become your trouble spots.', 'Remembering beats re-reading: that\'s one of the best-tested findings about memory.'], img: 'learn-memory.webp', alt: 'The Wild Rover playing from memory: the first verse with its chords, the rest to come as question marks' },
      { h3: 'Next chord?', p: ['The song\'s changes one at a time, with the words either side: you\'re playing C, what comes next? Hear each answer before you choose, and hear the real change after. The ones you miss go on your list.'], img: 'learn-quiz.webp', alt: 'The Next chord? quiz: four chords to choose from, each with a button to hear it' },
      { h3: 'The learn sheet', p: ['One page to keep on your music stand: the chords and how each one feels ("home", "tension", "the sad home"), the song\'s parts with their first words, a chord map with the familiar patterns marked, the five hardest changes with finger tips, and the song on the circle of fifths.'], img: 'learn.webp', alt: 'A learn sheet for Danny Boy' },
      { h3: 'The hardest changes first', p: ['Every chord change in the song, hardest first, with both shapes and what each finger does: which one stays put, which slides, which moves to another string. Practise any of them on its own, or see how many clean changes you can make in a minute.'], img: 'changes.webp', h: 860, alt: 'The changes in It\'s a Long Way to Tipperary, hardest first, with the two shapes and finger tips for each' },
      { h3: 'Pick it instead of strumming', p: ['Any song can be fingerpicked to sing along to: the chords stay, your right hand picks a pattern. Five standard ukulele patterns, easiest first: one string a beat, up twice a bar, up and back, pinch and roll, and the alternating thumb. Play along in karaoke with each string shown as it comes, and your first note sounded in the count-in.', 'Write the tune in ({melody: E E F G …}) and ukemusic plays it quietly while you learn, or makes a picked solo from it: the tune on top of the chords, a chord melody.', 'The pick sheet lays the song out like a fingerstyle songbook: the pattern counted out, the chord boxes, then each line as tab with the chord over the bar where it starts and the words underneath.'], img: 'pick-sheet.webp', h: 1416, alt: 'A pick sheet: the Alternating thumb pattern counted out, the chord boxes, and the song as tab with the chords over it and the words under it' },
      { h3: 'Fingerpicking, in layers', p: ['A song with tab? When it sits on chord shapes, ukemusic says which, bar by bar ("Hold C, pick g-C-E-A"). Learn it in four steps, each played along: the chords strummed, the picking on open strings, both slowly, then both in time. From memory fades the tab like the chords.'], img: 'picking.webp', h: 860, alt: 'Picking in steps: four steps to play, and the intro read as hold C, then G7, with the picking pattern' },
      { h3: 'Think in numbers', p: ['Turn on Numbers and the sheet shows the chords as numbers in the key: I is home, IV and V are away. Then play it in another key from memory, with the numbers to guide you.'], img: 'learn-numbers.webp', h: 860, alt: 'The Learn tab with the song\'s chords shown as numbers: I, V7, IV, II7' },
      { h3: 'Understand it, and it sticks', list: ['<b>Numbers:</b> a song in numbers (I, IV, V…) is the same in every key. Learn it once, play it anywhere', '<b>Patterns:</b> four-chord pop, the 50s progression, the three-chord trick, named where they happen, so you spot them in the next song', '<b>The circle of fifths:</b> turned so the song\'s home is at the top, with how it moves', '<b>Another key:</b> play it from memory in a different key: if you can, you know the song'] }
    ],
    best: 'web',
    web: ['From memory, Next chord?, Pick (the patterns, the pick sheet, tab in steps), the learn sheet, Chord patterns, the circle'],
    desk: ['Everything on the left, plus trouble spots kept with each song', 'The hardest changes, each with a drill', 'Learn sheets saved for every song at once'],
    more: '<p>How it works things out, and how far to trust it: <a href="how-learn-works.html">How Learn works</a>.</p>'
  },
  {
    file: 'practise.html', seoTitle: 'Ukulele practice: exercises, metronome, slowed-down songs · ukemusic', title: 'Practise', blurb: 'My Practice with a moving fretboard and a metronome, and your songs slowed down, looped and sped up.',
    h1: 'Practising',
    lede: 'Warm-ups, chord changes, strumming, picking and scales, each with a moving fretboard and a metronome. And your own songs: slowed down, looped, and a little faster each time round.',
    solo: ['My Practice: no song needed', 'Routines for the days you have ten minutes', 'One-minute chord changes, with your scores kept', 'Your progress over the weeks'],
    group: ['Warm up together with an exercise on the big screen', 'Everyone strums the same pattern with the metronome', 'Loop the tricky bit of the club\'s next song, slowly', 'Count in, and keep the room in time'],
    features: [
      { h3: 'My Practice', p: ['43 exercises, marked beginner, improver or intermediate: warm-ups, chord switching, strumming patterns, fingerpicking, scales and noodling. Four tabs, the same on a computer and a phone: Today (your routine, ticked to play one after another), Exercises (every exercise, + Add to put one in your routine, as often as you like with other settings), Songs (the songs you\'re working on) and History. Getting started suggests an order for a beginner.', 'Each kind of exercise has its own colour and picture, and its own slides (How it works) showing what the screen does and which finger is which. Start, Stop and the speed are always at the bottom; the settings are behind the cog, and each exercise remembers yours. <a href="practice-guide.html">The My Practice guide</a>.', 'Your routine, song plans and history are kept on the device, and go with your songs through Dropbox: practice on a phone and a PC is merged, every session from both. Keep your practice safe has a separate practice backup; song backups don\'t include it.', '<a href="practice/">See all 43 exercises, by category</a>'], img: 'practice.webp', alt: 'My Practice: the tabs Today, Exercises, Songs and History; the exercises as coloured cards with pictures, each with + Add' },
      { h3: 'One-minute changes, hands free', p: ['How many clean changes between two chords in a minute? Three beeps give you time to get your hand on the first chord, a beep says ten seconds to go, and three say stop. Nothing to press while you play: strum each chord and, with Use the microphone ticked, the app hears which chord it is and counts the changes, or count in your head. Your scores are kept, pair by pair.'], img: 'one-minute.webp', alt: 'One-minute changes from C to F, with Use the microphone ticked' },
      { h3: 'In time? The app can hear it', p: ['Changes on the beat is one strum on each beat 1, then change. With the microphone on, each strum is a dot on a lane: early, on time or late, by how many milliseconds, and whether it was the right chord with every string ringing. Five clean in a row and the tempo goes up, then partly back: 60, 64, 62, 66.', 'Every device hears a little late, Bluetooth most of all, so a 20-second check the first time measures yours.'], img: 'beat-heard.webp', alt: 'Changes on the beat: the last strum on time, four clean in a row' },
      { h3: 'Your strum, stroke by stroke', p: ['In the strumming exercises the app plays the click and listens to you: every stroke of the bar, played, missed or added, and whether you\'re ahead or behind. Accents should stand out and chucks should stop dead; when they don\'t, a tip says what to try.'], img: 'strum-heard.webp', alt: 'The island strum heard: one up-stroke missed in a bar, a tip to keep the hand moving' },
      { h3: 'Practise your songs', p: ['Press Play and hear the song on a real ukulele, the way it\'s written. Slow it down, loop the part you\'re learning, or have it speed up a little each time round.'], list: ['Waltzes, swing and shuffle feel, picked out from the strum', 'Tap the tempo, or count yourself in', 'The strum lit up as it plays, with the next chord shapes'], img: 'playing.webp', alt: 'A song playing, the current line and its strum lit' },
      { h3: 'Practise the hard changes', p: ['Learn → Changes lists every change in the song, hardest first, with what each finger does. One click turns any of them into a one-minute challenge that listens, counts your clean changes and keeps your best score, or a drill to a beat.'], img: 'changes.webp', h: 860, alt: 'The changes in a song, hardest first, each with Practise and To a beat buttons' }
    ],
    best: 'web',
    web: ['All of My Practice, routines and progress', 'Play along with your songs: slower, looped, faster'],
    desk: ['Everything in the web player', 'Drills made from the changes in your own songs', 'Your practice kept on your computer'],
    more: ''
  },
  {
    file: 'perform.html', seoTitle: 'Perform: Stage copies, setlists and the Session screen · ukemusic', title: 'Perform', blurb: 'Read at a gig on paper (Stage copies), on your tablet (the Music stand) or on the room\'s screen (the Session screen), with setlists and songbooks.',
    h1: 'Playing at a gig or a club night',
    // 4.92: three ways to read a song at a gig, and which is for what
    compare: `<h2>Which one to use: paper, your tablet or the room's screen</h2>
<div class="table-scroll"><table class="compare">
<thead><tr><th></th><th scope="col"><a href="#music-stand">Music stand</a></th><th scope="col"><a href="#session-screen">Session screen</a></th><th scope="col"><a href="#stage-copies">Stage copy</a></th></tr></thead>
<tbody>
<tr><th scope="row">For</th><td>You, reading on your own stand</td><td>The whole room: a club night, a jam</td><td>You, with no screen at all</td></tr>
<tr><th scope="row">On</th><td>An iPad or a laptop</td><td>A TV or projector (or the laptop itself)</td><td>Paper: printed, or a PDF</td></tr>
<tr><th scope="row">Text</th><td>One steady size for every song; a long song turns a page</td><td>Each song as big as it will go, to read across the room</td><td>Big and bold, the chords where you like them</td></tr>
<tr><th scope="row">Turning</th><td>A tap on the right half, or a pedal</td><td>The laptop's arrow keys, a clicker, or a tap</td><td>Stage PDF on 1 page or 2, so there's no turn mid-song</td></tr>
<tr><th scope="row">A setlist</th><td>Song after song, in its keys</td><td>Song after song, with what's next on the laptop</td><td>A songbook PDF of the whole set</td></tr>
<tr><th scope="row">In</th><td>The web player and the desktop app</td><td>The web player and the desktop app</td><td>Both (Stage on 1 or 2 pages and songbooks: the desktop app)</td></tr>
</tbody></table></div>
`,
    lede: 'Three ways to read a song at a gig: a Stage copy on paper, the Music stand on your own tablet, and the Session screen on the TV for the whole room. Setlists go song by song on any of them.',
    solo: ['On a tablet: the Music stand, song after song, a tap to turn the page', 'On paper: a Stage copy, big, bold and easy to scan', 'Setlists, and a songbook PDF of the whole set', 'Stage PDFs copied to your gig folder as you export'],
    group: ['The Session screen: the whole song on one TV or projector, laid out so nobody scrolls', 'Arrow keys, a presentation clicker or a tap for the next song', 'Karaoke for the room: big words that light up as you sing', 'Check the whole library fits one screen before the night'],
    features: [
      { id: 'music-stand', h3: 'Music stand: reading on your own, from a tablet', p: ['Your own songs on an iPad (or a laptop) on your music stand, instead of paper: one steady size for every song, chords above the words, and pages rather than smaller text. From the songs list, or song after song through a setlist, in its order and its keys.', 'The song and the page are along the bottom, and at the end of a song it says which comes next. A Bluetooth page-turner pedal or the arrow keys turn the pages too. For the whole room, use the <a href="#session-screen">Session screen</a>; to print, a <a href="#stage-copies">Stage copy</a>.'], img: 'music-stand.webp', h: 1020, alt: 'The Music stand on an iPad on its side: Danny Boy, the first song of a setlist, both verses side by side with the chord shapes across the top' },
      { h3: 'How to use the Music stand', p: ['The first time it opens, it shows you how: tap the right half of the screen for the next page (and then the next song), the left half to go back, and the top, or ☰ Menu in the corner, for the menu. The menu has Close, the songs to jump to, a verse or chorus to go to, the text size (A− A+), and ? for these instructions again.', 'To make a setlist in the web player: <strong>+ Setlist</strong> on a song, or <strong>Setlists → + New setlist</strong> in the songs list. With Dropbox, the setlists are shared with the desktop app.'], img: 'music-stand-guide.webp', h: 1020, alt: 'The Music stand\'s first-time guide: tap the top for the menu, the left half to go back, the right half for the next page' },
      { id: 'session-screen', h3: 'The Session screen: for the whole room', p: ['For a club night or a jam: the whole song on one screen, as big as it will go, for everyone to read across the room. Verses and choruses in columns, never split, with the chord shapes down the side. With a TV plugged in, the song fills it while the laptop shows what\'s next. (Reading on your own? The <a href="#music-stand">Music stand</a> keeps one size and turns pages.)'], img: 'session-setlist.webp', h: 765, alt: 'The Session screen: It\'s a Long Way to Tipperary in two columns, song 2 of 5 in the setlist' },
      { h3: 'Setlists and songbooks', p: ['Put the night\'s songs in order, in the keys you play them. Run the setlist on the Session screen, make one songbook PDF of the whole set, or a folder with a PDF per song for a tablet.'], img: 'setlist.webp', h: 860, alt: 'A setlist called Club night with five songs, and buttons for the Session screen and a songbook PDF' },
      { id: 'stage-copies', h3: 'Stage copies: on paper', p: ['Print the song sheet for practice and a Stage copy for the gig, with the chords where they suit you: Auto (the default: chords above the words on screen, the easiest to read, and in the words when printed, the fewest pages), Chords above, Chords above in [ ], Chords in the words, or Heavy. Choruses printed every time, or once and then "as before".'], img: 'stage.webp', h: 765, alt: 'A Stage copy: plain words with the chords in them' },
      { h3: 'Karaoke for the whole room', p: ['Full screen, big words that light up as you sing, with the chord above each word and the shapes down the side. Tap any line to start from there.'], img: 'karaoke.webp', alt: 'The karaoke view' }
    ],
    best: 'desktop',
    web: ['The Music stand, the Session screen and karaoke from a tablet or laptop', 'Setlists, synced with the desktop app through Dropbox'],
    desk: ['Songbook PDFs of a setlist', 'A gig check of a setlist: keys, capos, and what to look at first', 'Stage copies in every format, and the gig folder', 'The Session screen on a second display, with what\'s next on the laptop'],
    more: ''
  },
  {
    file: 'teach.html', seoTitle: 'Teach ukulele: handouts, the club screen and learn sheets · ukemusic', title: 'Teach', blurb: 'For club leaders and teachers: one song file becomes handouts, the screen at the front, learn sheets and practice at home.',
    h1: 'Teaching a club or a class',
    lede: 'Type or import a song once, and it becomes the handout, the screen at the front of the room, a learn sheet for homework, and something to play along with at home.',
    solo: ['Prepare at home: the song in the group\'s key, with the shapes you teach', 'Make handouts: song sheet, Stage copy, words only, learn sheet', 'A songbook PDF for the term from a setlist', 'Bring in a whole folder of the club\'s ChordPro songs at once'],
    group: ['The song on the screen at the front, chords and shapes for all to see', 'Next chord? as a quiz for the room', 'Everyone loops the tricky bit together, slowly', 'Players take the songs home in the web player and practise'],
    features: [
      { h3: 'The screen at the front', p: ['The Session screen puts the song on the TV or projector, big enough for the back row, and goes through a setlist with a clicker. Karaoke lights up the words as the group sings.'], img: 'session-setlist.webp', h: 765, alt: 'The Session screen, song 2 of 5 in a club night setlist' },
      { h3: 'Teach the tricky changes', p: ['For each song, the changes that will trip the group up, hardest first, with what each finger does. Drill one together before you play the song.'], img: 'changes.webp', h: 860, alt: 'The changes in a song, hardest first, with finger tips' },
      { h3: 'Handouts that teach', p: ['A learn sheet for each song: the chords and how they feel, the parts with their first words, the patterns marked, the hardest changes with finger tips. Players learn the song, not just the shapes.'], img: 'learn.webp', alt: 'A learn sheet for Danny Boy' },
      { h3: 'Suit the room', list: ['Any key for the group\'s voices, with the chords spelled right', 'A capo, and the shapes to finger', 'Ukulele (high or low G), baritone and guitar, each with its own shapes', 'Choose the shape you teach for a chord, kept with the song'] }
    ],
    best: 'desktop',
    web: ['For your players: practise at home, play along, learn by heart', 'They bring in the songs you send with "Add songs from files…"'],
    desk: ['Write and import songs; ChordPro songbooks in one go', 'Handouts, learn sheets and songbooks', '"Phone and tablet…" saves your songs in one file to share with the group'],
    course: true, // 4.67: six beginner songs in teaching order (BEGINNER_COURSE)
    more: '<div class="note-box"><p><b>What it doesn\'t do yet:</b> there are no student accounts and no sharing server. You share songs as a file (or printouts), and players load them into the web player. Ideas for teaching features are welcome on <a class="repo-link" href="https://github.com/markbeachill/ukemusic">GitHub</a>.</p></div>'
  },
  {
    file: 'chord-sheets.html', seoTitle: 'Ukulele chord sheets in any key, with shapes and strums · ukemusic', title: 'Chord sheets', blurb: 'Clear chord sheets in any key, capo or instrument, with chord shapes and the strum.',
    h1: 'Chord sheets',
    lede: 'Bring a song in, or type it with the chords in square brackets. ukemusic draws the sheet with the chord shapes and the strum, in any key, for any instrument, and prints it beautifully.',
    solo: ['Any key in a click, or a capo with the shapes to finger', 'Ukulele, baritone or guitar, left-handed too', 'Choose a different shape for a chord, kept with the song', 'Every save keeps the earlier versions'],
    group: ['One file, the same sheet for everyone', 'Stage copies, words-only sheets and songbooks', 'ChordPro in and out, for other chord apps', 'A library you can share as a single pack file'],
    features: [
      { h3: 'Type it once', p: ['A song is a plain text file you can read anywhere. Put each chord in square brackets just before the word where it changes, and everything else follows: the sheet, the shapes, the strum, the playback and the printing.', 'A song opens as the sheet to play from. <strong>✎ Edit words &amp; chords</strong> puts the words beside it, as here, and <strong>Done</strong> puts them away. Whatever you change, the words or the tempo while you play, waits for <strong>Save</strong> or <strong>Discard</strong>.'], img: 'editor.webp', alt: 'The song typed on the left, the chord sheet on the right' },
      { h3: 'Or move the chords with the mouse', p: ['Turn on Edit chords on the sheet (Write → On the sheet, or right-click the sheet) and drag a chord to the word where it\'s played, even part way into a word. Click a chord to change it, choose its shape or take it out; click in the words to put one there. The song changes as if you\'d typed it.'], img: 'chord-edit.webp', h: 860, alt: 'A chord being changed on the sheet: a small menu of the song\'s chords next to it' },
      { h3: 'Every format you need', p: ['Reading from a tablet instead of paper? The <a href="perform.html#music-stand">Music stand</a> shows your songs a page at a time, a tap to turn.'], list: ['PDF and web page, in your own style or a Stage format', 'Words only, Markdown for notes apps, ChordPro for other chord apps', 'A songbook PDF from a setlist', 'Tab and melody beside the words'], img: 'stage.webp', h: 765, alt: 'A Stage copy' },
      { h3: 'Your songs, in libraries', p: ['Songs live in ordinary folders on your computer. Keep several libraries, search by artist, tag or key, and put songs into setlists. ukemusic comes with a library of public-domain songs to start you off.'], img: 'library.webp', alt: 'The library of songs' }
    ],
    best: 'desktop',
    web: ['Read your songs in any key, capo or instrument', 'Download a sheet as a web page or ChordPro'],
    desk: ['Write and edit songs', 'Every export and print format', 'Libraries, setlists, versions and history'],
    more: '<p>Everything you can type: <a href="guide.html">How to write songs</a>.</p>'
  }
];

// 4.67: the six beginner songs in the Public Domain Songs library, in teaching order (the Teach page).
// From public domain songs/Beginner ChordPro (its "Teaching through a small song collection.md").
const BEGINNER_COURSE = [
  { song: 'Buffalo Gals', chords: 'C, G7', step: 'One change, and back home', sign: 'The chorus twice without stopping at the change' },
  { song: 'Drunken Sailor', chords: 'Am, G', step: 'A steady pattern, and a minor sound', sign: 'Keeping the beat through the quick return to Am' },
  { song: 'Oh! Susanna', chords: 'C, F, G7', step: 'F, at a chorus everyone knows', sign: 'From verse to chorus without losing the beat' },
  { song: 'Down by the Riverside', chords: 'C, F, G7', step: 'The same shapes in a new pattern', sign: 'The chorus with even down-strums' },
  { song: 'When the Saints Go Marching In', chords: 'C, F, G7', step: 'Coming in after the pickup; G7 leading home', sign: 'Starting with the group and ending together on C' },
  { song: 'Auld Lang Syne', chords: 'C, F, G7', step: 'A slower beat and longer phrases', sign: 'A verse and chorus with fewer looks at the sheet' }
];
const COURSE_LINK = 'https://github.com/markbeachill/ukemusic/tree/main/public%20domain%20songs/Beginner%20ChordPro';
function courseSection() {
  const rows = BEGINNER_COURSE.map((c) => `<tr><th scope="row">${esc(c.song)}</th><td>${esc(c.chords)}</td><td>${esc(c.step)}</td><td>${esc(c.sign)}</td></tr>`).join('');
  return `
<section id="beginner-songs"><div class="wrap">
  <h2>Six beginner songs, in teaching order</h2>
  <p class="intro">The public-domain songs that come with ukemusic include six with new, simple chords for beginners. Each is a small step on from the one before: finish a song you know while learning one thing at a time. They work for ukulele, baritone and guitar.</p>
  <div class="course-wrap"><table class="course">
    <thead><tr><th scope="col">Song</th><th scope="col">Chords</th><th scope="col">What it teaches</th><th scope="col">You're getting there when…</th></tr></thead>
    <tbody>${rows}</tbody>
  </table></div>
  <h3>A lesson that works</h3>
  <ol class="steps">
    <li><span><b>Hear it and sing it first.</b> Sing a line while everyone taps the beat, so the tune, the pickup and the ending are in their heads before their fingers are busy.</span></li>
    <li><span><b>Practise the one change that holds people up,</b> slowly, first without strumming, then with one strum per chord. Each song's <b>Learn</b> shows its hardest changes, and My Practice has <b>Chord switching</b> for any pair.</span></li>
    <li><span><b>Keep the strum simple.</b> One down-strum on each new chord, then four even down-strums a bar. Add an up-strum or a swing when the changes are comfortable; slow the tempo down as much as you need.</span></li>
    <li><span><b>Back to the song quickly.</b> Loop the tricky line a few times, then play the whole verse or chorus.</span></li>
    <li><span><b>Take a little help away.</b> Look away for a line, say the next chord before you play it, or use <b>Play from memory</b>, which shows fewer chords each time.</span></li>
  </ol>
  <p class="intro" style="margin-top:22px"><b>Twenty minutes with a group:</b> 3 minutes singing and tapping a chorus everyone knows, 4 on one change, 5 on a new verse and chorus with plain down-strums, 4 on an awkward line, and 4 on a song everyone can already play. Agree a count-in and a clear ending; anyone who loses their place keeps tapping and comes back in at the next chorus.</p>
  <p class="intro">Judge progress by steadier rhythm, easier changes and getting back in, not speed. The songs are in the app's Public Domain Songs library, each with notes on where its words come from and a tip, and as <a href="${COURSE_LINK}">ChordPro files with the full teaching notes</a> for other apps.</p>
</div></section>`;
}

// "Add songs from the web": every way in, and the AI prompts
const SONGS_PAGE = {
  // 4.66: "Add songs from the web" (it was "Bring your songs"): pasting from a website first, writing your own last
  file: 'songs.html', seoTitle: 'Add songs from the web: paste any chord sheet · ukemusic', title: 'Add songs from the web', blurb: 'Paste a chord sheet from any website, import ChordPro songbooks, or use an AI chat to fill in the strum, tempo and bars a sheet leaves out.',
  body: () => `
<div class="page-hero"><div class="wrap">
  <h1>Adding songs</h1>
  <p class="lede">Found a song on a chord website? Copy it and paste it in: ukemusic moves the chords into the words and finds the parts. Most sheets leave out the timing (how long each chord lasts, the strum, the tempo), so <a href="#ai">fill that in with an AI chat</a>, and the song becomes everything else: playback, karaoke, practice and a learn sheet.</p>
</div></div>
<section><div class="wrap">
  <h2>Paste from a website</h2>
  <p class="intro">The usual way in. Chord sheets with the chords on their own line above the words, or in the words, or in ChordPro, all work.</p>
  <ol class="steps">
    <li><span><strong>Copy the song</strong> from the website: select from the title to the last chord, and copy (Ctrl+C, or Copy on a phone).</span></li>
    <li><span><strong>Paste it into ukemusic.</strong> <b>New song → Paste from a website</b>, on the Songs page of the web player or the desktop app (in a song you're editing, also File → Paste from a website).</span></li>
    <li><span><strong>Give it a title</strong> and look it over: the chords sit in the words, and the parts have headings.</span></li>
    <li><span><strong>Press Play</strong> and listen alongside the recording. Most sheets don't say how many bars each chord lasts, or the strum and tempo: the <a href="#ai">ready-to-practise AI prompt</a> fills them in.</span></li>
  </ol>
</div></section>
<section><div class="wrap">
  <h2>More ways in</h2>
  <div class="grid two">
    <div class="card"><h3>Your club's songbook</h3><p>A whole folder of ChordPro songs comes in at once, one song each, with tags and links; on the desktop each subfolder becomes a setlist. The web player takes the files, or the folder zipped. Sharing songs with a club or band? <a href="dropbox.html">Use a shared Dropbox folder</a>.</p></div>
    <div class="card"><h3>Sheets that leave out the timing</h3><p>Most chord sheets give the chords but not how long each lasts, the strum or the tempo. An AI chat can fill those in, so the song plays right and you can practise it; it tidies PDFs and scans too. <a href="#ai">How, with prompts to copy</a>.</p></div>
    <div class="card"><h3>Songs to start with</h3><p>Public-domain songs come with ukemusic, words, chords and strums, ready to play: Amazing Grace, Danny Boy, The Wild Rover and more.</p></div>
    <div class="card"><h3>Change one, or write your own</h3><p>Every song is words with the chords in square brackets, <code>[C]Oh my [G7]darling</code>, so changing a chord or writing a song of your own is just typing. Or turn on <b>Edit chords on the sheet</b> and drag each chord to the word where it's played, or click it to change it. The <a href="guide.html">How to write songs</a> has the rest: strums, timings, tab.</p></div>
  </div>
  <div class="note-box" style="margin-top:20px"><p><b>On a phone or tablet?</b> The web player pastes from websites too, and takes song files, ChordPro, a zipped songs folder or the desktop app's file. <a href="phone.html">How to put it on your Home Screen and keep your songs safe</a>.</p></div>
</div></section>
<section id="ai"><div class="wrap">
  <h2>Fill in what the chord sheet leaves out, with an AI chat</h2>
  <p class="intro"><b>Sheets from the web very often don't work in ukemusic as they are.</b> They're written for people who already know the song, so they give the chords and roughly where they change, and leave out how long each chord lasts, the strum, the tempo and the time. ukemusic needs those to play along with you, run karaoke, and make practice from the song, so a sheet has to be fixed for timing first. An AI chat such as Claude, ChatGPT or Gemini can do that from what it knows of the song, and tell you what it guessed so you can check it by ear.</p>
  <ol class="steps">
    <li><span><strong>Get the song into ukemusic</strong> first, usually with <b>Paste from a website</b>, or have the sheet ready to paste into the chat.</span></li>
    <li><span><strong>Copy the ready-to-practise prompt below</strong> (it's in the apps too: in the desktop app <b>File → Paste from a website</b>, in the web player <b>Edit → Help from an AI chat</b>, both of which fill in the song for you) and <strong><a href="${AI_CHAT_URL}" target="_blank" rel="noopener">open an AI chat</a></strong>.</span></li>
    <li><span><strong>Paste the prompt</strong> with the sheet, choose what you want from its menu, and copy its answer back into ukemusic.</span></li>
    <li><span><strong>Press Play and check it</strong> against the recording. The bars and the strum are guesses from what the AI knows of the song: its list of <b>what it changed or guessed</b> says where to listen.</span></li>
  </ol>
  <p><b>A sheet that won't paste cleanly?</b> A PDF where the chords have lost their places, a sheet that says "two bars of Dm" in words, or chords at the top and words somewhere else: the <b>tidy a sheet</b> prompt puts it into ukemusic's format first.</p>
  <h3 id="ai-prompts" style="margin-top:32px">The prompts, to copy</h3>
  <p><b>Which one?</b> To fill in the timing, so the song is right for playing along, practising and learning, use <b>ready to practise</b>. To get a messy sheet into ukemusic's format and nothing more, use <b>tidy a sheet</b>. Both keep to the words you give them.</p>
  <h3 style="margin-top:24px">The prompt: ready to practise</h3>
  <p>Fills in what the sheet leaves out, for a song you want to practise, play along with and learn, from a website or already in ukemusic. Fill in the first few lines about you and the song, and paste the sheet at the end. <b>The AI then shows a menu and waits</b>: answer <code>F</code> to fill in only what the song is missing (its strum, tempo, time and chord lengths), <code>A</code> for a full review (a table of changes for you to approve first), or the numbers you want (for example <code>2 5</code>; 1 and 6 always come with them), so you can do a little at a time. In the desktop app the song's <b>AI Helper</b> tab answers the menu for you.</p>
  <ul class="facts" style="margin:14px 0 18px">
    <li><strong>1. Format</strong>the song in ukemusic's format, your words kept exactly (always done)</li>
    <li><strong>2. Timing</strong>every chord's length, so playback follows the recording</li>
    <li><strong>3. Parts</strong>the same name for the same part, so repeats are recognised</li>
    <li><strong>4. Chords</strong>checked against the song, with any change explained</li>
    <li><strong>5. Strums</strong>patterns for your level</li>
    <li><strong>6. What it changed or guessed</strong>so you can play along and check it (always done)</li>
    <li><strong>7. Practice notes</strong>the hard changes, easier shapes, a tempo to start at</li>
  </ul>
  <p>The answer: the song in a box to copy into ukemusic, the song's key, time, tempo and strums for its Info tab, then the checks and practice notes, which are worth keeping on the song's Notes tab.</p>
  <div class="prompt-box"><pre id="aiPracticePrompt">${esc(AI_PRACTICE_PROMPT)}</pre><button class="btn primary" type="button" data-copy="aiPracticePrompt">Copy the prompt</button></div>
  <h3 style="margin-top:32px">The prompt: tidy a sheet</h3>
  <p>For a sheet that won't paste cleanly. It puts the sheet into ukemusic's format, and nothing more: the chords in their places, the parts named, a strum if the sheet gives one. At the end it lists anything it wasn't sure of. Copy it, paste your sheet where it says, and copy the answer into ukemusic.</p>
  <div class="prompt-box"><pre id="aiPrompt">${esc(AI_PROMPT)}</pre><button class="btn primary" type="button" data-copy="aiPrompt">Copy the prompt</button></div>
  <div class="note-box" style="margin-top:28px"><p><b>Your sheet, your responsibility.</b> Use songs you have the right to use: your own copy, for your own practice or your club's. The prompt asks the AI to work only from the sheet you give it, and not to add or invent any words. ukemusic itself only ships songs that are out of copyright, and your songs stay on your computer.</p></div>
</div></section>
<section><div class="wrap">
  <h2>Then what?</h2>
  <p class="intro">Once a song is in, it's ready for everything.</p>
  <div class="next-pages"><a class="btn" href="learn.html">Learn it</a><a class="btn" href="practise.html">Practise it</a><a class="btn" href="perform.html">Perform it</a><a class="btn" href="teach.html">Teach it</a><a class="btn" href="chord-sheets.html">Print it</a></div>
</div></section>`
};

// "Phone and tablet" (4.45): the web player as an app, getting songs in, keeping them safe
const PHONE_PAGE = {
  file: 'phone.html', seoTitle: 'Ukulele songs and practice on your phone or tablet · ukemusic', title: 'Phone and tablet', blurb: 'ukemusic on an iPad, iPhone, Android or Chromebook: put it on your Home Screen, bring your songs in, write and change them, and keep them safe.',
  body: () => `
<div class="page-hero"><div class="wrap">
  <h1>ukemusic on a phone, tablet or Chromebook</h1>
  <p class="lede">The web player runs in the browser, with nothing to download from an app store. Put it on your Home Screen and it opens like an app, works without a connection, and keeps your songs on the device: play them, sing them, learn them, and write new ones.</p>
  <div class="cta"><a class="btn primary" href="app/">Open the web player</a><span class="note">Free · Safari, Chrome, Edge, Firefox</span></div>
</div></div>
<section><div class="wrap">
  <h2>1. Put it on your Home Screen</h2>
  <p class="intro">Open the web player first, then:</p>
  <div class="grid two">
    <div class="card"><h3>iPad and iPhone</h3><ol class="steps">
      <li><span>In <strong>Safari</strong>, press the <strong>Share</strong> button (the square with an arrow).</span></li>
      <li><span>Choose <strong>Add to Home Screen</strong>, then <strong>Add</strong>.</span></li>
      <li><span>From now on, open ukemusic from its <strong>icon</strong>, not from Safari.</span></li>
    </ol></div>
    <div class="card"><h3>Android</h3><ol class="steps">
      <li><span>In <strong>Chrome</strong>, press the <strong>⋮</strong> menu.</span></li>
      <li><span>Choose <strong>Install app</strong> (or <strong>Add to Home screen</strong>), then <strong>Install</strong>.</span></li>
      <li><span>ukemusic is with your other apps, and opens in its own window.</span></li>
    </ol></div>
    <div class="card"><h3>A computer or Chromebook</h3><p>In <strong>Chrome</strong> or <strong>Edge</strong>, press the install button at the end of the address bar (or the menu → <strong>Install ukemusic</strong>). On a Mac, Safari's <strong>File → Add to Dock</strong> does the same. For writing lots of songs, the <a href="./#get">desktop app</a> does more.</p></div>
    <div class="card"><h3>Without a connection</h3><p>Once it has opened with a connection, ukemusic opens and plays with none, at a gig or on a train: the songs, the sounds and everything else are kept on the device. When there's a new version, it arrives the next time it opens with a connection.</p></div>
  </div>
  <div class="note-box" style="margin-top:20px"><p><b>On iPad and iPhone, the Home Screen app keeps its own songs.</b> They're separate from Safari's: songs you add in a Safari tab don't appear in the icon, and the other way round. So add it to your Home Screen first, and bring your songs in there.</p></div>
</div></section>
<section><div class="wrap">
  <h2>2. Bring your songs in</h2>
  <p class="intro">The public-domain songs that come with it are always there, beside your own (hide them if you like). Change one and it becomes yours.</p>
  <div class="grid two">
    <div class="card"><h3>From files</h3><p>Press <strong>Add songs from files…</strong> and choose one or more from the Files app, iCloud Drive, Google Drive, OneDrive or Downloads:</p><ul>
      <li>ukemusic songs (<code>…-song.txt</code>)</li>
      <li>ChordPro (<code>.cho</code>, <code>.chopro</code>, <code>.pro</code>)</li>
      <li>chord sheets with the chords above the words</li>
      <li>a <strong>zipped songs folder</strong>, with each song's key, tempo and notes (on an iPad, press and hold a folder in Files and choose <strong>Compress</strong>)</li>
      <li>a backup, or the desktop app's file</li>
    </ul><p>You see what's new, what's changed and what's the same before anything comes in.</p></div>
    <div class="card"><h3>From the desktop app</h3><ol class="steps">
      <li><span>In the desktop app's library, press <strong>Phone and tablet… → Save songs for the web player…</strong></span></li>
      <li><span>Save the file somewhere the tablet can reach: iCloud Drive, OneDrive or Google Drive, or email it to yourself.</span></li>
      <li><span>In the web player, press <strong>Add songs from files…</strong> and choose it.</span></li>
    </ol><p>Do it again whenever you like: new songs are added and changed ones updated, and anything you've changed on the tablet is kept unless you say so.</p></div>
  </div>
</div></section>
<section><div class="wrap">
  <h2>3. Write and change songs</h2>
  <div class="feature text-only"><div class="text">
    <p><strong>New song</strong> starts one; <strong>✎ Edit words &amp; chords</strong> on any song changes it. Type the words with the chords in square brackets, as in the <a href="guide.html">How to write songs</a>. On an iPad the chord sheet is beside the words as you type; on a phone, press <strong>Preview</strong>.</p>
    <ul>
      <li>Buttons type what touch keyboards hide: <code>[&nbsp;]</code> a chord, <code>[[&nbsp;]]</code> a heading, <code>{&nbsp;}</code> a strum, <code>|</code> a bar line, ♪ a tune line</li>
      <li><strong>Details</strong>: title, artist, year, key, capo, tempo, time and tags</li>
      <li><strong>Notes</strong>, <strong>Make a copy</strong> and <strong>Delete</strong></li>
      <li>Everything is saved as you type</li>
      <li>Songs changed here are marked <strong>changed here</strong> in the list, until the desktop app has them</li>
    </ul>
  </div></div>
</div></section>
<section><div class="wrap">
  <h2>4. Keep them safe</h2>
  <div class="grid two">
    <div class="card"><h3>Back up all songs</h3><p>Every song in one file. On an iPad or phone the share sheet opens: choose <strong>Save to Files</strong> (iCloud Drive is a good place), Google Drive, or Mail. Do it now and then, and after writing something you'd hate to lose.</p><p>To bring songs back, choose the backup with <strong>Add songs from files…</strong></p></div>
    <div class="card"><h3>Where they're kept</h3><p>On the device, in the browser's own storage. They don't go anywhere else by themselves (unless you <a href="#dropbox">keep them in Dropbox</a>).</p><p><strong>Deleting the Home Screen icon, or clearing the browser's website data, deletes them</strong>, so keep a backup.</p></div>
  </div>
</div></section>
<section><div class="wrap">
  <h2>5. Back to your computer</h2>
  <ol class="steps">
    <li><span>In the web player, press <strong>Back up all songs</strong> and save the file where the computer can reach it.</span></li>
    <li><span>In the desktop app's library, press <strong>Phone and tablet… → Bring in songs from the web player…</strong> and choose that file.</span></li>
    <li><span>Tick the songs to bring in: the ones you wrote or changed on the tablet. Changed songs keep their earlier version in the song's history, and a song you've changed on the computer since is left alone.</span></li>
  </ol>
</div></section>
<section id="dropbox"><div class="wrap">
  <h2>6. One set of songs, everywhere: Dropbox</h2>
  <p>For a club or band, start with the <a href="dropbox.html">guide to sharing a Dropbox songs folder</a>, including permissions and working together.</p>
  <p class="intro">Put the desktop app's songs folder in Dropbox, and the web player reads and writes the same songs. Change a song on the iPad and it's on your computer a moment later; change it on the computer and the iPad has it the next time it syncs. No files to move about.</p>
  <div class="grid two">
    <div class="card"><h3>Once, on your computer</h3><ol class="steps">
      <li><span>Install <strong>Dropbox</strong> (a free account is fine) and put your ukemusic songs folder inside it.</span></li>
      <li><span>In the desktop app, <strong>Settings → Songs folder</strong>: choose it there.</span></li>
      <li><span>Make a Dropbox app key for ukemusic (below). It's free and takes about five minutes.</span></li>
    </ol></div>
    <div class="card"><h3>Then, on the iPad or phone</h3><ol class="steps">
      <li><span>In the web player, press <strong>Dropbox…</strong> and <strong>Connect to Dropbox</strong>. On a Home Screen app on iPhone or iPad, press <strong>Connect with a code</strong>: Dropbox shows a code to paste back.</span></li>
      <li><span>Choose your songs folder (the one with a folder for each song) and press <strong>Use this folder</strong>.</span></li>
      <li><span>That's it: it syncs when it opens, a few seconds after you change a song, and with <strong>Sync now</strong>.</span></li>
    </ol></div>
  </div>
  <div class="grid two" style="margin-top:16px">
    <div class="card"><h3>How it behaves</h3><ul>
      <li>The songs are kept on the device too, so it works offline; changes go when the connection's back</li>
      <li>Only the song folders (the song, its song.ini and notes) and the setlists are touched; exports and history are left alone</li>
      <li>A new song becomes a new folder; renaming a song renames its folder; deleting one moves it to <strong>Archived songs</strong></li>
      <li>Changed in both places between syncs? Both are kept: the computer's, and "… (changed on this device)"</li>
      <li>If a song is open in the desktop app while you change it on the iPad, open it again on the computer to see the change</li>
      <li>iCloud Drive can't do this: Apple doesn't let web apps reach it</li>
    </ul></div>
    <div class="card"><h3>Making the Dropbox app key</h3><ol class="steps">
      <li><span>Go to <a href="https://www.dropbox.com/developers/apps">dropbox.com/developers/apps</a> and press <strong>Create app</strong>: <strong>Scoped access</strong>, <strong>Full Dropbox</strong>, and any name (ukemusic-yourname).</span></li>
      <li><span><strong>Permissions</strong>: tick <code>files.metadata.read</code>, <code>files.metadata.write</code>, <code>files.content.read</code> and <code>files.content.write</code>, then <strong>Submit</strong>.</span></li>
      <li><span><strong>Settings → OAuth 2</strong>: add the web player's address as a <strong>Redirect URI</strong> (this site's address with <code>app/</code> on the end), and set <strong>Allow public clients (PKCE)</strong> to <strong>Allow</strong>.</span></li>
      <li><span>Copy the <strong>App key</strong> into the web player's Dropbox dialog (or, if you run this website, into <code>DROPBOX_APP_KEY</code> in <code>web/app.html</code>, so nobody else needs one). The key isn't a password: it's safe to share.</span></li>
    </ol></div>
  </div>
</div></section>
<section><div class="wrap">
  <h2>Good to know</h2>
  <div class="feature text-only"><div class="text"><ul>
    <li>Key, capo, instrument and tempo changes you make while playing are kept on each device</li>
    <li>Practice progress is kept on each device too</li>
    <li>Sound needs a tap first (browsers don't play sound by themselves); on an iPhone, the silent switch can mute it</li>
    <li>It works in Safari, Chrome, Edge and Firefox; installing works in Safari, Chrome and Edge, and Firefox on Android</li>
    <li>For big jobs (a whole club songbook, printing, PDFs, setlist songbooks) the <a href="./#get">desktop app</a> does more</li>
  </ul></div></div>
  <div class="next-pages" style="margin-top:20px"><a class="btn primary" href="app/">Open the web player</a><a class="btn" href="songs.html">Add songs from the web</a><a class="btn" href="guide.html">How to write songs</a></div>
</div></section>`
};

const DROPBOX_PAGE = {
  file: 'dropbox.html', title: 'Share song files with Dropbox',
  blurb: 'Set up a shared Dropbox songs folder for your ukulele club or band, open it in ukemusic, sync phones and tablets, and avoid conflicting edits.',
  body: () => `
<div class="page-hero"><div class="wrap">
  <h1>Sharing songs with a group, through Dropbox</h1>
  <p class="lede">Keep your club or band's ukemusic songs in Dropbox. Each member opens the same collection through their own Dropbox account, so a saved change can reach everyone when their devices sync.</p>
  <div class="cta"><a class="btn primary" href="#setup">Set up the folder</a><a class="btn" href="#devices">Open it in ukemusic</a></div>
</div></div>
<section><div class="wrap">
  <h2>Choose who looks after the songs</h2>
  <p class="intro">A simple arrangement is one song librarian who makes changes, with everyone else taking copies to play. If several people edit, agree who is working on each song before starting.</p>
  <div class="grid two">
    <div class="card"><h3>Can edit</h3><p>For the librarian and trusted contributors. Editors can add, change and delete files in the shared folder. Use this permission for ukemusic's two-way Dropbox sync.</p></div>
    <div class="card"><h3>Can view</h3><p>For members who only need to read or download songs. Download a copy to use locally, or import it into the web player. Local edits do not update the group's folder. The web player's Dropbox sync can write changes, so use downloaded copies for this arrangement.</p></div>
  </div>
  <p>Dropbox explains <a href="https://help.dropbox.com/share/set-file-folder-permissions">sharing permissions</a> and <a href="https://help.dropbox.com/share/share-file-or-folder">view-only download links</a>. A link for downloading copies is different from joining a shared folder that stays in sync.</p>
</div></section>
<section id="setup"><div class="wrap">
  <h2>1. Set up and share the folder</h2>
  <ol class="steps">
    <li><span><strong>Keep a backup.</strong> Copy your existing ukemusic songs folder somewhere outside Dropbox before changing your setup.</span></li>
    <li><span><strong>Create a folder in Dropbox</strong> called, for example, <strong>Club songs</strong>. Copy the contents of your ukemusic songs folder into it, keeping each song's whole folder together.</span></li>
    <li><span><strong>Share the folder on dropbox.com.</strong> Select <strong>Share</strong>, enter each member's email address, choose <strong>Can edit</strong> or <strong>Can view</strong>, and send the invitation. Give people the access agreed above.</span></li>
    <li><span><strong>Each member accepts the invitation</strong> using their own Dropbox account and adds the shared folder to their Dropbox. For desktop use, install the Dropbox app and wait for the folder to finish syncing.</span></li>
    <li><span><strong>Make the songs available offline</strong> on each computer: right-click the shared songs folder in File Explorer or Finder and choose Dropbox's <strong>Make available offline</strong>. Wait for the download to finish before opening it in ukemusic.</span></li>
  </ol>
  <p>Keep personal songs outside the group's folder. Share the songs folder itself, rather than your whole Dropbox. See Dropbox's <a href="https://help.dropbox.com/sync/access-files-offline">offline file instructions</a> if the menu differs on your device.</p>
  <div class="note-box"><p><strong>Keep the folder structure.</strong> ukemusic expects one folder per song, with a file ending in <code>-song.txt</code> inside. Keep <code>song.ini</code> and <code>notes.txt</code> alongside it if present; they hold the song's settings and notes. PDFs and exported sheets are useful copies, but do not replace the editable song files.</p></div>
  <pre class="cmd" aria-label="Example shared songs folder">Dropbox/
  Club songs/
    Amazing Grace/
      Amazing Grace-song.txt
      song.ini
      notes.txt
    Danny Boy/
      Danny Boy-song.txt</pre>
</div></section>
<section id="devices"><div class="wrap">
  <h2>2. Open the songs in ukemusic</h2>
  <div class="grid two">
    <div class="card"><h3>On a computer</h3><ol class="steps">
      <li><span>In the desktop app, open <strong>Settings → Songs folder</strong>.</span></li>
      <li><span>Choose your local Dropbox <strong>Club songs</strong> folder: the folder containing all the individual song folders.</span></li>
      <li><span>Open a song from the library. Editors save normally; Dropbox sends the changed files to the other members.</span></li>
    </ol><p>Each computer selects its own local copy of the shared folder. The path can be different on every computer. View-only members should work in a downloaded copy outside the shared folder.</p></div>
    <div class="card"><h3>On a phone, tablet or in a browser</h3><ol class="steps">
      <li><span>Open the <a href="app/">web player</a> and press <strong>Dropbox…</strong>. If it asks for an app key, follow the <a href="phone.html#dropbox">Dropbox connection and app-key instructions</a>.</span></li>
      <li><span>Press <strong>Connect to Dropbox</strong> and sign in with your own account. In an iPhone or iPad Home Screen app, use <strong>Connect with a code</strong>.</span></li>
      <li><span>Choose the shared <strong>Club songs</strong> folder in your Dropbox, then <strong>Use this folder</strong>. Choose the collection, not one song or all of Dropbox.</span></li>
      <li><span>Press <strong>Sync now</strong> and check it finishes. If asked to upload songs already on your device, only agree if they belong in the group's collection.</span></li>
    </ol><p>This connection syncs both ways and needs edit access. For view-only use, download song files or a ZIP of the songs folder from Dropbox, then import them into the web player instead.</p></div>
  </div>
  <p>The web player keeps songs on the device for offline use and syncs when it opens, shortly after a change, or with <strong>Sync now</strong>. Its Dropbox sync handles song text, song settings and notes, the setlists, and My Practice (<code>practice.json</code> beside the songs, as the desktop app keeps it); it leaves exports and history alone. Practice from two devices is merged: every session from both, and the routine as you last changed it.</p>
</div></section>
<section><div class="wrap">
  <h2>3. A routine for rehearsals and edits</h2>
  <ol class="steps">
    <li><span><strong>Before rehearsal:</strong> connect to the internet and let Dropbox finish. In the web player, press <strong>Sync now</strong>. Open the songs you need and check they work before leaving your connection.</span></li>
    <li><span><strong>Before editing:</strong> agree who is changing the song, sync first, then open it. If it was already open on a computer while someone changed it elsewhere, open it again to load the new version.</span></li>
    <li><span><strong>After editing:</strong> save, wait for Dropbox or the web player to report that syncing has finished, then tell the next editor the song is ready.</span></li>
    <li><span><strong>For your own arrangement:</strong> work on a separate copy outside the shared collection, or agree a clearly named group variant such as <strong>Amazing Grace - easy key</strong>.</span></li>
  </ol>
  <div class="note-box" style="margin-top:24px"><p><strong>Changes affect the group.</strong> Renaming, deleting or archiving a shared song can affect everyone when they sync. The web player moves deleted songs to <strong>Archived songs</strong>. Keep a separate backup of the collection and agree who manages removals.</p></div>
</div></section>
<section><div class="wrap">
  <h2>If something goes wrong</h2>
  <details><summary>I cannot see the shared songs</summary><p>Check that you accepted the invitation with the account you are using, that the folder is visible on dropbox.com, and that syncing has finished. In ukemusic, select the folder containing the individual song folders. A folder of PDFs alone will not become an editable ukemusic library.</p></details>
  <details><summary>A change has not arrived</summary><p>Save on the device where you made the change, check its connection and sync status, then sync the receiving device. Reopen a song already open in the desktop app. Check that both devices chose the same shared collection.</p></details>
  <details><summary>I cannot save or sync changes</summary><p>Check your permission with the folder owner: <strong>Can view</strong> does not allow uploads or edits. Check Dropbox for storage or sync errors too. Keep a local backup of unsynced work before disconnecting or changing folders.</p></details>
  <details><summary>There are two versions of a song</summary><p>If the web player finds changes on both sides since the last sync, it keeps the Dropbox version and a copy labelled <strong>… (changed on this device)</strong>. Dropbox's desktop app can separately create a <strong>conflicted copy</strong> when people edit the same file. Keep both, compare the changes, and ask the librarian to combine them before removing either. See <a href="https://help.dropbox.com/organize/conflicted-copy">Dropbox's conflicted-copy guidance</a>.</p></details>
  <div class="next-pages" style="margin-top:28px"><a class="btn" href="songs.html">Add songs from the web</a><a class="btn" href="phone.html#dropbox">Connect a phone or tablet</a><a class="btn" href="./#get">Get ukemusic</a></div>
</div></section>`
};


// 4.52: the gallery: what the app makes, as real files (site/gallery/, made from three public-domain
// songs by the desktop app; gallery.json lists them with their page counts)
const GALLERY_KINDS = [
  { file: 'sheet.pdf', name: 'Chord sheet', what: 'The song to print: the chord shapes and the strum at the top, the chords over the words.' },
  { file: 'stage.pdf', name: 'Stage copy', what: 'For a gig or a club night: big plain words with the chords in them, the fewest pages.' },
  { file: 'stage2.pdf', name: 'Stage PDF, 2 pages', what: 'Printed, for a music stand: the Stage copy as big as fits on two pages, so there\'s no page to turn. Stage PDF, 1 page always fits one. (On a tablet, the app\'s Music stand does this on screen.)' },
  { file: 'learn.pdf', name: 'Learn sheet', what: 'The chords and what each one does, the parts of the song, the chord map with its patterns, the changes to practise and the circle of fifths.' },
  { file: 'pick.pdf', name: 'Pick sheet', what: 'The song set out for fingerpicking: the pattern counted out, then the song as tab with the chords over it and the words under it.' },
  { file: 'lyrics.pdf', name: 'Words only', what: 'The words, for singers, with the section names.' }
];
const GALLERY_SONGS = {
  'wild-rover': 'A waltz with a written strum: the strum box, three chords, and a chorus that comes back.',
  'brahms-lullaby': 'With its tune written in: the tune is drawn as music over the chord sheet and set out as tab on the pick sheet.',
  'danny-boy': 'More chords (Fm, D7): the learn sheet says what each does, and where the song borrows from the minor key.'
};
const GALLERY_PAGE = {
  file: 'gallery.html', title: 'Gallery: what ukemusic makes',
  blurb: 'Real files made by ukemusic from public-domain songs: chord sheets, Stage copies, learn and pick sheets, a songbook, ChordPro, Markdown and a web page.',
  body: () => {
    let list = [];
    try { list = JSON.parse(fs.readFileSync(path.join(SITE, 'gallery', 'gallery.json'), 'utf8')); } catch (_e) { /* no gallery yet */ }
    const pagesText = (n) => `${n} page${n === 1 ? '' : 's'}`;
    const songs = list.filter((g) => g.slug !== 'songbook').map((g) => {
      const cards = GALLERY_KINDS.filter((k) => g.pages[k.file]).map((k) => {
        const base = `gallery/${g.slug}/${k.file}`;
        return `<a class="g-card" href="${base}"><span class="g-thumb"><img src="${base.replace(/\.pdf$/, '.webp')}" loading="lazy" alt="${esc(`${k.name} for ${g.title}, page 1`)}"></span><span class="g-name">${esc(k.name)} <small>PDF · ${pagesText(g.pages[k.file])}</small></span><span class="g-what">${esc(k.what)}</span></a>`;
      }).join('');
      const more = [['sheet.html', 'Web page'], ['lyrics-stage.pdf', 'Words, Stage copy (PDF)'], ['song.cho', 'ChordPro (.cho)'], ['song.md', 'Markdown'], ['lyrics.txt', 'Words as text']]
        .map(([f, n]) => `<a href="gallery/${g.slug}/${f}">${esc(n)}</a>`).join(' · ');
      return `<section class="g-song"><div class="wrap">
  <h2>${esc(g.title)}</h2>
  <p class="intro">${esc(GALLERY_SONGS[g.slug] || '')}</p>
  <div class="g-grid">${cards}</div>
  <p class="g-more">Also: ${more}</p>
</div></section>`;
    }).join('\n');
    const book = list.find((g) => g.slug === 'songbook');
    const bookHtml = book ? `<section><div class="wrap">
  <h2>A songbook</h2>
  <p class="intro">A setlist of five songs as one PDF, in order, with a contents page: made from the library's Setlists tab (Songbook PDF…).</p>
  <div class="g-grid"><a class="g-card" href="gallery/songbook/club-night.pdf"><span class="g-thumb"><img src="gallery/songbook/club-night.webp" loading="lazy" alt="The Club night songbook, the first song's page"></span><span class="g-name">Club night <small>PDF · ${pagesText(book.pages['club-night.pdf'])}</small></span><span class="g-what">The Wild Rover, It's a Long Way to Tipperary, Danny Boy, Amazing Grace and Scarborough Fair.</span></a></div>
</div></section>` : '';
    return `
<div class="page-hero"><div class="wrap">
  <h1>What ukemusic makes</h1>
  <p class="lede">Real files, made by the app from three public-domain songs: open any of them. Your songs come out the same way, on A4 or Letter, in the style you choose.</p>
  <div class="cta"><a class="btn primary" href="app/">Try it in your browser</a><a class="btn" href="./#get">Download the app</a></div>
</div></div>
${songs}
${bookHtml}
<section><div class="wrap">
  <h2>Making them</h2>
  <p class="intro">In the desktop app: <strong>Export → Export now</strong> for a song (tick the kinds you want: the chord sheet, the Stage PDF and the Stage PDF on 1 page or 2 are at the top), <strong>Learn → Learn sheet</strong>, <strong>Picking → Pick sheet</strong>, and <strong>Songbook PDF…</strong> on a setlist. Where a Stage copy puts the chords (Auto, Chords above, Chords above in [ ], Chords in the words, or Heavy) is on the <strong>Export</strong> tab, with the choices for the Stage on 1 or 2 pages beside it. The web player prints and saves PDFs from <strong>Download</strong>.</p>
  <div class="next-pages" style="margin-top:20px"><a class="btn" href="chord-sheets.html">Chord sheets</a><a class="btn" href="learn.html">Learn a song</a><a class="btn" href="perform.html">Perform</a></div>
</div></section>`;
  }
};

// ── 4.64: Ukulele, baritone or guitar, left- or right-handed: how instruments work everywhere ──
const INSTRUMENTS_PAGE = {
  file: 'instruments.html', image: 'editor.webp',
  title: 'Ukulele, baritone or guitar',
  seoTitle: 'Ukulele, baritone or guitar, left- or right-handed · ukemusic',
  blurb: 'ukemusic works for ukulele (high or low G), baritone ukulele and guitar, left- or right-handed: songs, chord sheets and My Practice, all for what you play.',
  body: () => `
<div class="page-hero"><div class="wrap">
  <h1>Ukulele, baritone or guitar, left- or right-handed</h1>
  <p class="lede">ukemusic is a ukulele app first, and works the same for a ukulele with a low G, a baritone ukulele and a guitar. Choose what you play once: your songs, chord sheets, playback and My Practice all follow it, and left-handed players get every chord diagram mirrored.</p>
  <div class="cta"><a class="btn primary" href="app/">Try it in your browser</a><a class="btn" href="./#get">Download the desktop app</a></div>
</div></div>
<section><div class="wrap">
  <h2>The instruments</h2>
  <p class="intro">A song is written once: a G is a G on every instrument. What you play decides the rest.</p>
  <div class="grid two">
    <div class="card"><h3>Ukulele (G C E A)</h3><p>Soprano, concert and tenor, with the high G. Ukulele chord shapes, tab on four strings, and real ukulele sounds.</p></div>
    <div class="card"><h3>Ukulele with a low G</h3><p>The same shapes and tab as a high-G ukulele; playback sounds the G string an octave lower, as yours does.</p></div>
    <div class="card"><h3>Baritone ukulele (D G B E)</h3><p>Baritone shapes (the top four strings of a guitar), tab for D G B E, and the baritone's own starting points in My Practice.</p></div>
    <div class="card"><h3>Guitar (E A D G B E)</h3><p>Guitar shapes with the muted strings marked, six-string tab, and a real nylon-string guitar to play along with (or made steel or nylon strings).</p></div>
  </div>
</div></section>
<section><div class="wrap">
  <h2>Your instrument: chosen once</h2>
  <ul class="facts">
    <li><strong>Asked at the start</strong>The desktop app asks what you play the first time it opens; the web player asks on your first visit.</li>
    <li><strong>Change it any time</strong>Desktop: Settings → All songs → <b>Your instrument</b>, the first setting. Web player: <b>Your instrument</b>, under Your songs.</li>
    <li><strong>New songs</strong>are made for your instrument, and keep it if you change the default later. A song copied from another keeps that one's.</li>
    <li><strong>One song, another instrument</strong>Each song can have its own: its <b>Instrument</b> menu. <b>Default (Guitar)</b>, at the top, means it follows yours (the public-domain songs do); the library shows which songs have their own.</li>
  </ul>
</div></section>
<section><div class="wrap">
  <h2>Song sheets, playback and exports</h2>
  <ul class="facts">
    <li><strong>Chord diagrams</strong>for your instrument, on screen and in every PDF; click one to choose another shape for that song.</li>
    <li><strong>Tab</strong>shown with your instrument's strings, and converted when it was written for another.</li>
    <li><strong>Playback</strong>with your instrument's sound: real recordings of a ukulele, and of a nylon-string guitar for the baritone and guitar.</li>
    <li><strong>A capo</strong>on any instrument: the sheet shows the shapes to finger, playback stays in the song's key.</li>
    <li><strong>Exports</strong>say which instrument they're for (<code>_uke</code>, <code>_bar</code>, <code>_gtr</code>), so a club's ukulele and guitar copies never get mixed up.</li>
    <li><strong>A club with mixed instruments</strong>shares one song file: each player sees it for their own instrument.</li>
  </ul>
</div></section>
<section><div class="wrap">
  <h2>My Practice</h2>
  <ul class="facts">
    <li><strong>Follows your instrument</strong>(or the song's, when you come from a song): shapes, the fretboard, scales, tunes and the backing.</li>
    <li><strong>Starts where you start</strong>On baritone and guitar the beginner chords are G, C, D and Em, the first barre is F and the blues is in E.</li>
    <li><strong>Picking patterns</strong>are named with your strings: on a baritone or a guitar, "Up: D G B E".</li>
    <li><strong>Chords by key, to print</strong>two pages for your instrument, with the keys that suit it.</li>
    <li><strong>Scores for each instrument</strong>so a guitar score isn't compared with a ukulele one.</li>
  </ul>
</div></section>
<section><div class="wrap">
  <h2>Left-handed</h2>
  <p class="intro">Turn on left-handed and every chord diagram is mirrored, with the strings running the other way, as on a left-handed instrument: on screen, in every export and PDF, the Chords by key sheet and My Practice. One setting covers every song and instrument.</p>
  <ul class="facts">
    <li><strong>Desktop</strong>Settings → All songs → Chord diagrams → <b>Left-handed</b>.</li>
    <li><strong>Web player</strong>Display → <b>Left-handed</b>, on that device.</li>
  </ul>
  <div class="next-pages" style="margin-top:20px"><a class="btn primary" href="app/">Try it in your browser</a><a class="btn" href="practice/">My Practice</a><a class="btn" href="chord-sheets.html">Chord sheets</a><a class="btn" href="https://github.com/markbeachill/ukemusic/blob/main/INSTRUMENTS.md">The details, on GitHub</a></div>
</div></section>`
};

// ── 4.66: Features: what each app does, from web/features.js (also the home page's short table,
// the README's table and the structured data's featureList, all kept in step by build()) ──
const FEATURES = require('./features');
const FEATURES_PAGE = {
  file: 'features.html', image: 'editor.webp',
  title: 'Features',
  seoTitle: 'Features: the web player and the desktop app compared · ukemusic',
  blurb: 'Everything ukemusic does, and which app does it: getting songs in from the web, playing along, learning, My Practice, printing, groups and instruments.',
  body: () => `
<div class="page-hero"><div class="wrap">
  <h1>Features: the web player and the desktop app</h1>
  <p class="lede">The web player runs on phones, tablets and any computer; the desktop app on Windows, Mac and Linux. ${esc(FEATURES.desktopAdds())} Both are free, work offline and need no account. Each heading links to more about it.</p>
  <div class="cta"><a class="btn primary" href="app/">Try it in your browser</a><a class="btn" href="./#get">Download the desktop app</a></div>
</div></div>
<section><div class="wrap">
  <h2>Feature comparison</h2>
  ${FEATURES.tableHtml()}
  <h2>Songs, cost and accounts</h2>
  <p class="intro">${esc(FEATURES.WHAT_IT_ISNT)}</p>
</div></section>`
};

/** 4.66: the home page and the README carry the features table between their features:start and
 *  features:end markers, and the home page's structured data its featureList: made here, from
 *  web/features.js. Returns the text with them filled in (unchanged if already up to date). */
function withFeatures(text, kind) {
  // 4.67: the home page has a card for each section (the README keeps the whole table)
  const table = kind === 'readme' ? FEATURES.tableMarkdown(SITE_URL) : `      ${FEATURES.routesHtml()}`;   // 4.99.13: four routes
  let out = text.replace(/(<!-- features:start[^>]*-->)[\s\S]*?(\n[ \t]*<!-- features:end -->)/, (_m, a, b) => `${a}\n${table}${b}`);
  // 4.99.10: the sentence that says what the desktop app adds, from web/features.js
  out = out.replace(/<!-- adds -->[\s\S]*?<!-- \/adds -->/g, `<!-- adds -->${FEATURES.desktopAdds()}<!-- /adds -->`);
  if (kind === 'home') {
    out = out.replace(/(\/\* features-css:start[^*]*\*\/)[\s\S]*?(\/\* features-css:end \*\/)/, (_m, a, b) => `${a}${FEATURES.CSS}${b}`);
    const list = (app) => JSON.stringify(FEATURES.featureList(app));
    out = out.replace(/("@id": "https:\/\/markbeachill\.github\.io\/ukemusic\/#desktop",[\s\S]*?"featureList": )\[[^\]]*\]/, (_m, a) => `${a}${list('desktop')}`)
      .replace(/("@id": "https:\/\/markbeachill\.github\.io\/ukemusic\/app\/#webapp",\s*"featureList": )\[[^\]]*\]/, (_m, a) => `${a}${list('web')}`);
  }
  return out;
}
function writeIfChanged(file, text) {
  if (fs.readFileSync(file, 'utf8') !== text) fs.writeFileSync(file, text);
}

// ── My Practice, as a page of its own (practice/): every exercise written out from the practice
// catalogue itself, so the page always matches the app; for people, search engines and AI assistants
// who need to see what's there without running the app
const PRACTICE_PAGE = {
  file: 'practice/index.html', dir: 'practice', path: 'practice/', image: 'practice.webp',
  title: 'Free, open-source ukulele practice: 43 exercises in your browser',
  seoTitle: 'Free ukulele practice: 43 exercises in your browser · ukemusic', // under 70 characters (Bing)
  blurb: '',
  body() {
    const catalog = require('../src/practice-catalog');
    const { MELODIES } = require('../src/note-exercises');
    const exercises = catalog.EXERCISES;
    const cats = catalog.CATEGORIES.filter((c) => exercises.some((e) => e.cat === c.id));
    const count = (level) => exercises.filter((e) => e.level === level).length;
    const n = exercises.length;
    const songs = starterSongs();
    // under 160 characters (Bing's Site Scan)
    this.blurb = `My Practice: ${n} ukulele exercises (warm-ups, chord changes, strumming, picking, scales, improvising) with a metronome and routines. Free, in your browser.`;
    const catHtml = cats.map((c) => `<div class="ex-cat" id="${esc(c.id)}">
  <h3>${esc(c.name)} <small class="muted">(${exercises.filter((e) => e.cat === c.id).length})</small></h3>
  <p>${esc(c.aim)}.</p>
  <ul class="ex-list">${exercises.filter((e) => e.cat === c.id).map((e) => `<li><span class="ex-name">${esc(e.title)}</span><span class="ex-level">${esc(e.level)}</span><span class="ex-aim">${esc(e.aim)}</span></li>`).join('')}</ul>
</div>`).join('\n');
    const routines = catalog.DEFAULT_ROUTINES.map((r) => `<li><strong>${esc(r.name)}:</strong> ${r.steps.map((st) => `${esc(exercises.find((e) => e.id === st.id).title)} (${st.minutes} min)`).join(', ')}</li>`).join('');
    const progressions = catalog.PROGRESSIONS.map((x) => esc(x.name)).join(', ');
    const tunes = MELODIES.map((m) => esc(m.name)).join(', ');
    this.jsonld = {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'WebPage', '@id': `${SITE_URL}practice/#page`, url: `${SITE_URL}practice/`, name: `${PRACTICE_PAGE.title} · ukemusic`,
          description: this.blurb, inLanguage: 'en', isPartOf: { '@id': `${SITE_URL}#website` }, about: { '@id': `${SITE_URL}app/#webapp` },
          primaryImageOfPage: `${SITE_URL}img/practice.webp`
        },
        {
          '@type': 'WebApplication', '@id': `${SITE_URL}app/#webapp`, name: 'ukemusic web player', url: `${SITE_URL}app/`,
          applicationCategory: 'EducationalApplication', applicationSubCategory: 'Ukulele practice',
          operatingSystem: 'Any (in a web browser)', browserRequirements: 'A current browser with JavaScript: Safari, Chrome, Edge or Firefox',
          isAccessibleForFree: true, offers: { '@type': 'Offer', price: '0', priceCurrency: 'GBP' },
          license: 'https://github.com/markbeachill/ukemusic/blob/main/LICENSE',
          softwareVersion: require('../package.json').version,
          screenshot: `${SITE_URL}img/practice.webp`,
          featureList: [
            `${n} practice exercises in ${cats.length} categories: ${cats.map((c) => c.name).join(', ')}`,
            'Metronome with tap tempo; tempo set per exercise',
            'Ready-made and your own practice routines',
            'My routine: one list of exercises and songs you choose, ticked to play one after another; suggestions you accept or not; and a suggested order for beginners',
            'Picture slides that show how each kind of exercise works, and a guide to print',
            'For ukulele (high or low G), baritone ukulele and guitar',
            'Chords by key: a two-page sheet to print, for your instrument',
            'Progress kept on your device: time practised, days in a row, best tempo, one-minute change scores',
            `${songs.length} public-domain songs to play along with`,
            'Works offline once opened; no account'
          ],
          author: { '@type': 'Person', name: 'Mark Beachill' }
        },
        {
          '@type': 'SoftwareSourceCode', name: 'ukemusic source code', codeRepository: 'https://github.com/markbeachill/ukemusic',
          programmingLanguage: 'JavaScript', license: 'https://github.com/markbeachill/ukemusic/blob/main/LICENSE',
          targetProduct: { '@id': `${SITE_URL}app/#webapp` }
        }
      ]
    };
    return `
<div class="page-hero"><div class="wrap">
  <h1>My Practice: ${n} ukulele exercises</h1>
  <p class="lede">${n} short exercises for warm-ups, chord changes, strumming, fingerpicking, scales and tunes, and improvising, shown on a moving fretboard in time with a metronome. Part of ukemusic: free, open source, and in your browser, with nothing to install and no account.</p>
  <div class="cta"><a class="btn primary" href="app/#practice">Start my practice</a><a class="btn" href="https://github.com/markbeachill/ukemusic">See the source on GitHub</a><span class="note">Free · MIT licence · phones, tablets and computers</span></div>
</div></div>
<section><div class="wrap">
  <h2>At a glance</h2>
  <ul class="facts">
    <li><strong>${n} exercises</strong>in ${cats.length} categories: ${count('Beginner')} beginner, ${count('Improver')} improver, ${count('Intermediate')} intermediate</li>
    <li><strong>Routines</strong>${catalog.DEFAULT_ROUTINES.length} ready-made, timed, back to back, or make your own</li>
    <li><strong>Progress</strong>time practised today, days in a row, your best tempo and one-minute scores, kept on your device</li>
    <li><strong>Free and open source</strong>MIT licence; no account, no adverts, no tracking</li>
    <li><strong>Anywhere</strong>in any current browser on a phone, tablet or computer; works offline once opened</li>
    <li><strong>${songs.length} public-domain songs</strong>to play along with when you've warmed up</li>
    <li><strong>Your instrument</strong>ukulele (high or low G), baritone ukulele or guitar: the shapes, the fretboard and the starting chords follow it</li>
    <li><strong>Chords by key, to print</strong>two pages for your instrument: the chords in each key, and the common progressions in every key, major and minor</li>
  </ul>
</div></section>
<section><div class="wrap">
  <div class="feature"><div class="text"><h2>Who it's for</h2>
    <p>Beginners finding their way round the neck, self-taught players filling in gaps, and improvers who want a routine. Each exercise says what it's for and what to aim at, and <strong>Getting started</strong> suggests an order for a beginner, one new thing at a time: steady down-strums, the change from C to F, the up-strum, and on to a first scale and a first tune of your own. <strong>My routine</strong> is your own list: tick what to play today and it takes you through them, one after another. <a href="practice-guide.html">The My Practice guide</a> shows how it all works, in pictures.</p>
    <p>Open an exercise and press Start: the notes or chords show on a fretboard as they come, in time with the metronome. Make it slower or faster, change the chords, key or pattern, and the exercise remembers your settings.</p></div>
    <figure><img class="shot" src="img/practice.webp" loading="lazy" width="1360" height="860" alt="ukemusic My Practice: the exercises as cards, each marked beginner, improver or intermediate"></figure></div>
</div></section>
<section><div class="wrap">
  <h2>All ${n} exercises</h2>
  <p class="intro">Every exercise in My Practice, by category, with its level and what it's for. All of them are in the free web player and in the desktop app.</p>
${catHtml}
  <div class="ex-cat"><h3>My routine</h3><p>A few exercises back to back, timed, for the days you have ten minutes. Two are ready to use, and you can make your own:</p><ul>${routines}</ul></div>
  <p style="color:var(--muted)">Common progressions practises ${progressions}, in any key. Melody repetition has ${tunes}.</p>
</div></section>
<section><div class="wrap">
  <h2>How it keeps you going</h2>
  <ul>
    <li><strong>A metronome</strong> in every exercise, and on its own with tap tempo.</li>
    <li><strong>Slower and faster</strong>: each exercise remembers its tempo, and your best tempo for each setup.</li>
    <li><strong>One-minute changes</strong>: count how many clean changes you make in sixty seconds between two chords, and watch your best score.</li>
    <li><strong>Clean rounds</strong>: press "That was clean" when a round goes well.</li>
    <li><strong>Today and days in a row</strong> at the top of the screen.</li>
  </ul>
  <div class="note-box"><p><strong>It doesn't judge your playing.</strong> You decide when a round was clean. For one-minute changes, Use the microphone can hear which chord you strum and count the changes with the microphone, or you count them yourself. Your progress stays on the device you practise on (in the browser for the web player, in your songs folder for the desktop app), with its own backup.</p></div>
</div></section>
<section><div class="wrap">
  <div class="feature"><div class="text"><h2>Then play some songs</h2>
    <p>ukemusic comes with songs that are out of copyright, with their words, chords and strums, to play along with (slowed down or looped), sing with karaoke, or learn by heart:</p>
    <ul class="songs-pd">${songs.map((x) => `<li>${esc(x.title)}${x.by ? ` <span style="color:var(--muted)">(${esc(x.by)})</span>` : ''}</li>`).join('')}</ul>
    <p>Each one notes where it comes from and why it's free to use. Add your own songs too: <a href="songs.html">bring your songs</a>.</p></div>
    <figure><img class="shot" src="img/playing.webp" loading="lazy" width="1360" height="860" alt="The Wild Rover playing in ukemusic: the current line lit, with its chord, the strum and the next chord shapes"></figure></div>
</div></section>
<section><div class="wrap">
  <h2>In your browser, or on your computer</h2>
  <p class="intro">My Practice is the same in both. The web player needs nothing installed: open it, or add it to your Home Screen to use it like an app and offline. The desktop app (Windows, Mac, Linux) adds drills made from the chord changes in your own songs, and keeps your progress in your songs folder.</p>
  <div class="next-pages"><a class="btn primary" href="app/#practice">Start my practice</a><a class="btn" href="./#get">Download the desktop app</a><a class="btn" href="practise.html">Practising your songs</a><a class="btn" href="phone.html">Phone and tablet</a></div>
</div></section>
<section class="faq"><div class="wrap">
  <h2>Questions</h2>
  <h3>Is it really free?</h3><p>Yes. ukemusic is free and open source under the MIT licence. There's no paid version, no account and no adverts.</p>
  <h3>Where's the source code?</h3><p>On GitHub: <a href="https://github.com/markbeachill/ukemusic">github.com/markbeachill/ukemusic</a>, with the <a href="https://github.com/markbeachill/ukemusic/blob/main/LICENSE">licence</a> and the <a href="https://github.com/markbeachill/ukemusic/blob/main/THIRD_PARTY_NOTICES.md">third-party notices</a> (the ukulele and guitar sounds are CC0 recordings from FreePats).</p>
  <h3>Does it work on an iPhone, iPad or Android phone?</h3><p>Yes: the web player runs in Safari, Chrome, Edge and Firefox. Add it to your Home Screen and it opens like an app, and works without a connection.</p>
  <h3>Is it only for ukulele?</h3><p>It's for ukulele first, and works the same for ukulele with a low G, baritone ukulele and guitar: choose yours and the chord shapes, tab, playback and My Practice follow it. On baritone and guitar the exercises start with G, C, D and Em, where those players start. Left-handed players can mirror every chord diagram. <a href="instruments.html">How instruments work</a>.</p>
  <h3>Do I need to read music?</h3><p>No. Exercises show the notes and chords on a fretboard as they come, and songs are chord sheets with the strum written out.</p>
</div></section>`;
  }
};

/** The starter songs with their words (the same as the web player's): [{ title, by }] */
function starterSongs() {
  try {
    const lib = require('../src/song-library');
    const root = path.join(APP, 'public domain songs', 'Public Domain Songs');
    return lib.listSongs(root).filter((x) => !/needs words/i.test(String(x.tags || ''))).map((x) => {
      const r = lib.readSong(x.folder);
      const song = (r.settings && r.settings.song) || {};
      return { title: x.title, by: [song.artist, song.year].filter(Boolean).join(', ') };
    });
  } catch (_e) { return []; }
}

function pageBody(p) {
  const rows = p.features.map((f, i) => featureRow(f, i % 2 === 1)).join('\n');
  return `
<div class="page-hero"><div class="wrap">
  <h1>${esc(p.h1)}</h1>
  <p class="lede">${esc(p.lede)}</p>
  <div class="cta"><a class="btn primary" href="app/">Try it in your browser</a><a class="btn" href="./#get">Download the app</a><span class="note">Free · Windows, Mac, Linux, phones and tablets</span></div>
</div></div>
<section><div class="wrap">
  <div class="who">
    <div class="card"><h3>On your own</h3><ul>${p.solo.map((x) => `<li>${x}</li>`).join('')}</ul></div>
    <div class="card"><h3>In a group</h3><ul>${p.group.map((x) => `<li>${x}</li>`).join('')}</ul></div>
  </div>
</div></section>
${p.compare ? `<section><div class="wrap">${p.compare}</div></section>` : ''}
<section><div class="wrap">
${rows}
</div></section>
${p.course ? courseSection() : ''}
<section><div class="wrap">
  <h2>The web player or the desktop app</h2>
  ${versionsBlock(p.best, p.web, p.desk)}
  ${p.more ? `<div style="margin-top:28px">${p.more}</div>` : ''}
  <p style="margin-top:28px;color:var(--muted)">Your songs come in from websites, songbooks, ChordPro files or an AI chat: <a href="songs.html">add songs from the web</a>.</p>
</div></section>`;
}

// ── The My Practice guide (4.87): how the exercises work, in pictures. The same words and drawings
// as the slides in the app (src/practice-help.js), so the page can't drift from it. ──
const PRACTICE_GUIDE_PAGE = {
  file: 'practice-guide.html', image: 'practice.webp',
  title: 'My Practice guide',
  seoTitle: 'My Practice guide: how the ukulele exercises work · ukemusic',
  blurb: 'How ukemusic’s My Practice works, in pictures: where to start, which finger is which, what each kind of exercise shows, and a suggested order for beginners.',
  body() {
    const help = require('../src/practice-help');
    const g = help.guideParts();
    const n = require('../src/practice-catalog').EXERCISES.length;
    const card = (s, colour) => `<li class="pg-card" style="color:${colour}"><div class="pg-pic">${s.picture.replace(' class="pr-pic"', '')}</div><h3>${esc(s.title)}</h3><p>${esc(s.text)}</p></li>`;
    return `
<style>
.pg-grid { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 24px; }
.pg-card h3 { margin: 8px 0 2px; color: var(--ink); }
.pg-card p { margin: 0; color: var(--muted); }
.pg-pic { border: 1px solid var(--line); padding: 10px 24px; }
.pg-pic svg { display: block; width: 100%; height: auto; max-height: 150px; }
.pg-kind { margin-top: 28px; }
.pg-kind h3.pg-name { font-size: 20px; margin: 0 0 2px; }
.pg-kind .pg-count { color: var(--muted); margin: 0 0 10px; }
.pg-path { margin: 0; padding: 0; list-style: none; display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 12px 24px; }
.pg-path li { display: grid; grid-template-columns: 28px 72px 1fr; gap: 10px; align-items: center; }
.pg-path .num { font-weight: 700; }
.pg-path svg { display: block; width: 100%; height: auto; }
.pg-path strong { display: block; color: var(--ink); }
.pg-path span.why { color: var(--muted); font-size: 14px; }
</style>
<div class="page-hero"><div class="wrap">
  <h1>The My Practice guide</h1>
  <p class="lede">How the ${n} practice exercises work, in pictures: where to start, which finger is which, and what each kind of exercise shows on the screen. The same slides are in the app: press “How it works” in any exercise.</p>
  <div class="cta"><a class="btn primary" href="app/#practice">Start my practice</a><a class="btn" href="practice/">See all ${n} exercises</a></div>
</div></div>
<section><div class="wrap">
  <h2>How it works</h2>
  <ol class="pg-grid">${g.tour.map((s) => card(s, '#0f766e')).join('')}</ol>
</div></section>
<section><div class="wrap">
  <h2>Your hands</h2>
  <p class="intro">The exercises use numbers for the fingers that press the strings and letters for the fingers that pick them.</p>
  <ul class="pg-grid">${g.hands.map((s) => card(s, '#0f766e')).join('')}</ul>
</div></section>
<section><div class="wrap">
  <h2>Getting started: a suggested order</h2>
  <p class="intro">New to the instrument? Ten steps, one new thing at a time. It’s only a suggestion: every exercise is open from the start, and the app ticks a step when you’ve played it cleanly.</p>
  <ol class="pg-path">${g.path.map((s) => `<li style="color:${s.colour}"><span class="num">${s.number}</span>${s.picture.replace(' class="pr-pic"', '')}<span><strong>${esc(s.name)}</strong><span class="why">${esc(s.title)}. ${esc(s.why)}</span></span></li>`).join('')}</ol>
</div></section>
<section><div class="wrap">
  <h2>The nine kinds of exercise</h2>
  <p class="intro">Every exercise is one of these. Each has its own colour in the app, and its own slides the first time you open one.</p>
  ${g.kinds.map((k) => `<div class="pg-kind"><h3 class="pg-name" style="color:${k.colour}">${esc(k.name)}</h3><p class="pg-count">${k.count} exercise${k.count === 1 ? '' : 's'}</p><ol class="pg-grid">${k.slides.map((s) => card(s, k.colour)).join('')}</ol></div>`).join('\n  ')}
</div></section>
<section><div class="wrap">
  <h2>A few things worth knowing</h2>
  <ul>
    <li><strong>Some exercises listen.</strong> With 🎤 Use the microphone ticked, One-minute changes, Changes on the beat and the strumming exercises hear what you play. In the others you decide when a round was clean; “That was clean” records it with the speed, and the app remembers your best.</li>
    <li><strong>Slow is good.</strong> Start below the speed you can manage, and add 5 bpm when several rounds feel easy.</li>
    <li><strong>Settings are optional.</strong> Each exercise starts ready to play. The settings (chords, key, pattern, sound) are behind the cog, and it remembers your changes.</li>
    <li><strong>A little, most days.</strong> Keep My routine short, eight or ten minutes; History shows your week.</li>
    <li><strong>To print.</strong> In the app, “My Practice guide, to print” makes this guide as pages, with every exercise listed.</li>
  </ul>
  <div class="cta"><a class="btn primary" href="app/#practice">Start my practice</a><a class="btn" href="practise.html">More about practising with ukemusic</a></div>
</div></section>`;
  }
};

function wrapPage(p, body, siteCss) {
  const url = SITE_URL + (p.path !== undefined ? p.path : p.file);
  const ld = p.jsonld ? `\n<script type="application/ld+json">\n${JSON.stringify(p.jsonld, null, 2).replace(/</g, '\\u003c')}\n</script>` : '';
  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(p.seoTitle || `${p.title} · ukemusic`)}</title>
<meta name="description" content="${esc(p.blurb)}">
<link rel="canonical" href="${esc(url)}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="ukemusic">
<meta property="og:url" content="${esc(url)}">
<meta property="og:title" content="${esc(p.title)}">
<meta property="og:description" content="${esc(p.blurb)}">
<meta property="og:image" content="${SITE_URL}img/${esc(p.image || 'editor.webp')}">
<meta name="twitter:card" content="summary_large_image">${ld}
<link rel="icon" href="img/icon-64.png">
<link rel="apple-touch-icon" href="img/icon-192.png">
<style>
${siteCss}
${PAGE_CSS}
</style>
</head>
<body>
${siteHeader(p.file)}
<main>
${withPageContents(body)}
</main>
${siteFooter()}
${THEME_SCRIPT}
</body>
</html>
`;
  // a page in a folder (practice/): its links and pictures are one level up
  return p.dir ? html.replace(/((?:href|src)=")(?![a-z][a-z0-9+.-]*:|#|\/)/gi, '$1../') : html;
}

function build() {
  // 4.66: the features table into the home page and the README first (both are in git: commit them)
  const home = path.join(SITE, 'index.html');
  const homeHtml = fs.readFileSync(home, 'utf8').replace(/<header class="top">[\s\S]*?<\/header>/, () => siteHeader());
  writeIfChanged(home, withFeatures(homeHtml, 'home'));
  writeIfChanged(path.join(APP, 'README.md'), withFeatures(fs.readFileSync(path.join(APP, 'README.md'), 'utf8'), 'readme'));
  const index = fs.readFileSync(path.join(SITE, 'index.html'), 'utf8');
  const siteCss = index.slice(index.indexOf('<style>') + 7, index.indexOf('</style>'));
  for (const p of PAGES) fs.writeFileSync(path.join(SITE, p.file), wrapPage(p, pageBody(p), siteCss));
  fs.writeFileSync(path.join(SITE, SONGS_PAGE.file), wrapPage(SONGS_PAGE, SONGS_PAGE.body(), siteCss));
  fs.writeFileSync(path.join(SITE, PHONE_PAGE.file), wrapPage(PHONE_PAGE, PHONE_PAGE.body(), siteCss));
  fs.writeFileSync(path.join(SITE, INSTRUMENTS_PAGE.file), wrapPage(INSTRUMENTS_PAGE, INSTRUMENTS_PAGE.body(), siteCss));
  fs.writeFileSync(path.join(SITE, FEATURES_PAGE.file), wrapPage(FEATURES_PAGE, FEATURES_PAGE.body(), siteCss));
  fs.writeFileSync(path.join(SITE, DROPBOX_PAGE.file), wrapPage(DROPBOX_PAGE, DROPBOX_PAGE.body(), siteCss));
  fs.writeFileSync(path.join(SITE, GALLERY_PAGE.file), wrapPage(GALLERY_PAGE, GALLERY_PAGE.body(), siteCss));
  fs.writeFileSync(path.join(SITE, PRACTICE_GUIDE_PAGE.file), wrapPage(PRACTICE_GUIDE_PAGE, PRACTICE_GUIDE_PAGE.body(), siteCss));
  const practiceBody = PRACTICE_PAGE.body();   // (sets its description and structured data)
  fs.mkdirSync(path.join(SITE, PRACTICE_PAGE.dir), { recursive: true });
  fs.writeFileSync(path.join(SITE, PRACTICE_PAGE.file), wrapPage(PRACTICE_PAGE, practiceBody, siteCss));
  for (const file of gallerySheets()) {
    const sheet = path.join(SITE, file);
    writeIfChanged(sheet, galleryNavigation(fs.readFileSync(sheet, 'utf8'), siteCss));
  }
  fs.writeFileSync(path.join(SITE, 'sitemap.xml'), sitemap());
  return [...PAGES.map((p) => p.file), SONGS_PAGE.file, PHONE_PAGE.file, INSTRUMENTS_PAGE.file, FEATURES_PAGE.file, DROPBOX_PAGE.file, GALLERY_PAGE.file, PRACTICE_GUIDE_PAGE.file, PRACTICE_PAGE.file, 'sitemap.xml'];
}

/** A gallery song's web page (sheet.html, as the app exports it) with a title, a description and
 *  its address, for search engines (Bing's Site Scan asks for them). Done once: running it again
 *  changes nothing. */
function galleryPageHead(html, title, slug) {
  if (/<meta name="description"/.test(html)) return html;
  const head = `<title>${esc(title)}: ukulele chord sheet · ukemusic gallery</title>\n`
    + `    <meta name="description" content="${esc(title)}, a public-domain song, as a ukulele chord sheet web page made by ukemusic: the chords above the words, the chord shapes and the strum.">\n`
    + `    <link rel="canonical" href="${SITE_URL}gallery/${esc(slug)}/sheet.html">`;
  return html.replace(/<title>[^<]*<\/title>/, () => head);
}

/** Give the gallery's exported chord sheets the same way back to the site. */
function galleryNavigation(html, siteCss) {
  const nav = siteCss.slice(siteCss.indexOf('/* The top of every page */'), siteCss.indexOf('/* Buttons */'));
  const head = `<!-- site-navigation:style -->
<style>
${nav}
header.top { --bg: var(--bg-color, #fff); --ink: var(--text-color, #111); --teal-ink: #0f766e; --line: #becaca; font: 16px/1.6 system-ui, sans-serif; }
.top .wrap { width: min(1000px, 100% - 32px); margin-inline: auto; }
@media print { .sheet-summary { display: none; } }
</style>
<!-- /site-navigation:style -->`;
  const header = `<!-- site-navigation:header -->
${siteHeader('', '../../')}
<!-- /site-navigation:header -->`;
  const summary = '<p class="sheet-summary">An example chord sheet from ukemusic, with chord shapes and strumming. <a href="../../gallery.html">See more examples</a>.</p>';
  if (!/<meta name="viewport"/i.test(html)) html = html.replace(/<\/head>/i, '<meta name="viewport" content="width=device-width, initial-scale=1">\n</head>');
  html = html.includes('<!-- site-navigation:style -->')
    ? html.replace(/<!-- site-navigation:style -->[\s\S]*?<!-- \/site-navigation:style -->/, () => head)
    : html.replace(/<\/head>/i, () => head + '\n</head>');
  html = html.includes('<!-- site-navigation:header -->')
    ? html.replace(/<!-- site-navigation:header -->[\s\S]*?<!-- \/site-navigation:header -->/, () => header)
    : html.replace(/<body[^>]*>/i, (body) => body + '\n' + header + '\n');
  return html.includes('class="sheet-summary"') ? html : html.replace(/<\/h1>/i, (end) => end + summary);
}

/** sitemap.xml: every page of the website, for search engines (submit it in Google Search Console and
 *  Bing Webmaster Tools; the host's robots.txt isn't ours, so it can't point to it) */
function gallerySheets() {
  try {
    return JSON.parse(fs.readFileSync(path.join(SITE, 'gallery', 'gallery.json'), 'utf8'))
      .map((g) => `gallery/${g.slug}/sheet.html`).filter((f) => fs.existsSync(path.join(SITE, f)));
  } catch (_e) { return []; }
}
function sitemap() {
  const docs = ['guide.html', 'chordpro.html', 'changes.html', 'how-learn-works.html', 'user-guide.html', 'user-guide-phone.html'];
  const sheets = gallerySheets();
  const paths = ['', PRACTICE_PAGE.path, 'app/', ...PAGES.map((p) => p.file), SONGS_PAGE.file, PHONE_PAGE.file, INSTRUMENTS_PAGE.file, FEATURES_PAGE.file, DROPBOX_PAGE.file, GALLERY_PAGE.file, PRACTICE_GUIDE_PAGE.file, ...docs, ...sheets];
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${paths.map((x) => `  <url><loc>${SITE_URL}${x}</loc></url>`).join('\n')}
</urlset>
`;
}

module.exports = { BEGINNER_COURSE, build, wrapPage, withFeatures, galleryPageHead, PRACTICE_PAGE, PRACTICE_GUIDE_PAGE, sitemap, SITE_URL, PAGES, SONGS_PAGE, PHONE_PAGE, INSTRUMENTS_PAGE, FEATURES_PAGE, DROPBOX_PAGE, GALLERY_PAGE, NAV, siteHeader, siteFooter, onThisPage, PAGE_CSS };
if (require.main === module) console.log('pages:', build().join(', '));
