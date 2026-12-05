// Session screen (4.35): the screen itself, shared by the desktop app's Session window
// (session.html) and the web player's full-screen view. It shows one song at a time fitted to
// the screen (src/session-fit.js), with its chord shapes, and turns songs and pages with keys,
// a clicker or a tap.
//
//   const screen = UkeSessionScreen.create(root, { css, onState, onClose })
//     root     an empty element that fills the screen
//     css      the song styles (SESSION_CSS from src/session-view.js)
//     onState  (state) => …  after every change: { index, count, page, pages, title, next, px, cols, mode, size, same, theme, blank, sections }
//              sections: [{ label, page }], the song's verses and choruses (for a "Go to" list)
//     onClose  () => …       Esc
//   screen.show({ songs, start, minPx, hideCommon, dark, size, same })   songs from sessionSong()
//     size  'fit' (each song as big as fits; the size changes from song to song) or 'same'
//           (4.73: every song the same size, a share of the screen's height, for a club that
//           wants it steady: a long song takes columns or a page turn instead of smaller text)
//     same  that share, in % of the screen's height (4.5: about 48px on a 1080p TV)
//     theme 'light' (red chords), 'blue' (dark blue chords: easier at a distance), 'dark' or
//           'contrast' (white and yellow on black, for a bright hall or a weak projector); D
//           goes round them. 4.74 (dark: true, from before, is 'dark')
//     4.89: size 'book': the music stand view, for one player with an iPad (or a laptop) on a
//           stand. One steady text size for every song (bookPx, + and − change it), columns only
//           when no line has to wrap in them, pages rather than smaller text; a tap on the right half
//           goes on, the left half back, and the top of the screen shows the bar (Close, Go to,
//           text size), which hides again on the next turn
//   screen.key(k)       a key name (KeyboardEvent.key): the remote control. 4.74: B blanks the
//                       screen (as a presenter's clicker's blank button does); 1–9 jump to that
//                       section (verse, chorus…), and '#n' to any
//   screen.playing(info) 4.74: the song playing (on the laptop, or the Group screen's own Play):
//                       { folder, title, line, chord, next, progress 0–1 }: its line lit, its page
//                       shown, the chord now and next and how far through; null when it stops
//   UkeSessionScreen.nowFrom(schedule, index, { folder, title })   the playing() info for bar
//                       `index` of a schedule (src/playback-schedule.js), for the player's onBar
//   create(…, { onPlay }) 4.74: a Play button in the screen's own bar (the web player's Group
//                       screen): onPlay({ index, playing }) plays or stops song `index`
//   screen.layout()     lay out again (after a resize, done for you)
//   screen.check()      lay out every song: [{ title, folder, px, cols, mode, pages }]
//   screen.destroy()
(function (root) {
  const CSS = `
.ss-screen { --ss-bg: #ffffff; --ss-ink: #111111; --ss-muted: #5b6662; --ss-chord: #b22222; --ss-label: #1a5276; --ss-faint: #8a8a8a; --ss-bar: #f2f2ee;
  position: relative; width: 100%; height: 100%; display: grid; grid-template-rows: auto minmax(0, 1fr); overflow: hidden; cursor: default;
  background: var(--ss-bg); color: var(--ss-ink); font-family: "Segoe UI", system-ui, Arial, "Liberation Sans", Helvetica, sans-serif; color-scheme: light;
  -webkit-user-select: none; user-select: none; -webkit-tap-highlight-color: transparent; }
.ss-screen *, .ss-screen *::before, .ss-screen *::after { box-sizing: border-box; }
.ss-screen.dark { --ss-bg: #0f1312; --ss-ink: #f2f4f3; --ss-muted: #a3b0ab; --ss-chord: #ff8a7a; --ss-label: #8ec3ea; --ss-faint: #7d8a86; --ss-bar: #1a201e; --ss-now: rgba(255, 226, 110, 0.2); color-scheme: dark; }
/* 4.74: colour schemes for a hall. blue: dark blue chords, as club screens often use; contrast: for a bright room or a weak projector */
.ss-screen.ss-t-blue { --ss-chord: #1d3f9e; --ss-label: #0e6b64; }
.ss-screen.ss-t-contrast { --ss-bg: #000000; --ss-ink: #ffffff; --ss-muted: #d0d0d0; --ss-chord: #ffd60a; --ss-label: #7fd4ff; --ss-faint: #b0b0b0; --ss-bar: #161616; --ss-now: #3a3300; color-scheme: dark; }
/* 4.74: the line playing (pale yellow), the chord now and next, how far through */
.ss-screen .ss-lyrics .ln.ss-now { background: var(--ss-now, #fff3a6); box-shadow: 0 0 0 0.15em var(--ss-now, #fff3a6); border-radius: 0.15em; }
.ss-screen .ss-lyrics .blk.ss-flash { animation: ss-flash 1.6s ease-out; }
@keyframes ss-flash { from { background: var(--ss-now, #fff3a6); } to { background: transparent; } }
.ss-screen .ss-play { display: none; align-items: baseline; gap: 0.45em; flex: 0 0 auto; font-weight: 800; }
.ss-screen.ss-playing .ss-play { display: flex; }
.ss-screen .ss-play .now { color: var(--ss-chord); }
.ss-screen .ss-play .nx { color: var(--ss-muted); font-weight: 600; font-size: 0.7em; }
.ss-screen .ss-progress { position: absolute; left: 0; bottom: 0; height: 0.6vh; min-height: 4px; width: 0; background: var(--ss-label); opacity: 0.8; display: none; transition: width 0.4s linear; }
.ss-screen.ss-playing .ss-progress { display: block; }
.ss-screen .ss-playbtn { border: 1px solid var(--ss-faint); border-radius: 999px; background: none; color: var(--ss-ink); font: inherit; font-size: 0.8em; font-weight: 700; padding: 0.05em 0.7em; cursor: pointer; flex: 0 0 auto; }
.ss-screen .ss-goto { border: 1px solid var(--ss-faint); border-radius: 999px; background: none; color: var(--ss-muted); font: inherit; font-size: 0.8em; padding: 0.05em 0.5em; flex: 0 0 auto; max-width: 12em; }
.ss-screen .ss-goto:empty, .ss-screen .ss-goto[hidden] { display: none; }
.ss-screen .ss-blank { position: absolute; inset: 0; background: #000; display: none; z-index: 5; }
.ss-screen.ss-blanked .ss-blank { display: block; }
.ss-screen .ss-bar { display: flex; align-items: baseline; gap: 1.2em; padding: 0.55vh 2vw; background: var(--ss-bar); font-size: clamp(14px, 2.2vh, 30px); white-space: nowrap; overflow: hidden; }
.ss-screen .ss-title { font-weight: 800; overflow: hidden; text-overflow: ellipsis; flex: 0 1 auto; min-width: 30%; }
.ss-screen .ss-sub { color: var(--ss-muted); overflow: hidden; text-overflow: ellipsis; flex: 0 100 auto; min-width: 0; }
.ss-screen .ss-where { flex: 0 0 auto; }
.ss-screen .ss-where { margin-left: auto; color: var(--ss-muted); font-variant-numeric: tabular-nums; }
.ss-screen .ss-size { border: 1px solid var(--ss-faint); border-radius: 999px; background: none; color: var(--ss-muted); font: inherit; font-size: 0.8em; padding: 0.1em 0.7em; cursor: pointer; flex: 0 0 auto; }
.ss-screen .ss-x { border: 0; background: none; color: var(--ss-muted); font: inherit; font-size: 1.1em; line-height: 1; padding: 0 0.1em; cursor: pointer; }
.ss-screen .ss-stage { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 2vw; padding: 1.6vh 2vw 1.4vh; min-height: 0; }
.ss-screen .ss-stage.ss-tall { grid-template-columns: 1fr; grid-template-rows: auto minmax(0, 1fr); }
.ss-screen .ss-stage.ss-tall .ss-strip { order: -1; display: flex; flex-wrap: wrap; gap: 6px 14px; }
.ss-screen .ss-box { position: relative; overflow: hidden; min-width: 0; min-height: 0; }
.ss-screen .ss-strip { display: grid; align-content: start; gap: 4px 8px;
  --text-color: var(--ss-ink); --bg-color: var(--ss-bg); --rhythm-color: var(--ss-muted); --chord-color: var(--ss-chord); --diagram-size: 80px; }
.ss-screen .ss-strip figure { margin: 0; text-align: center; color: var(--ss-chord); font-weight: 800; font-size: clamp(13px, 1.9vh, 26px); }
.ss-screen .ss-strip figure + figure { margin-top: 0.5em; }
.ss-screen .ss-stage.ss-tall .ss-strip figure + figure { margin-top: 0; }
.ss-screen .ss-strip figcaption { line-height: 1.1; }
.ss-screen .ss-strip .chord-diagram { display: block; }
.ss-screen .ss-strip svg { display: block; margin: 0 auto; }
.ss-screen .ss-strip svg .line { stroke: var(--rhythm-color); stroke-width: 2.5; }
.ss-screen .ss-strip svg .open, .ss-screen .ss-strip svg .muted { stroke-width: 2.5; }
.ss-screen .ss-strip svg .dot { fill: var(--text-color); }
.ss-screen .ss-strip svg .name { display: none; }
.ss-screen .ss-hint { position: absolute; right: 1.2vw; bottom: 1vh; color: var(--ss-muted); font-size: 13px; opacity: 0; transition: opacity 0.4s; pointer-events: none; }
.ss-screen.show-hint .ss-hint { opacity: 0.85; }
@media (max-width: 760px), (pointer: coarse) { .ss-screen .ss-hint { display: none; } .ss-screen .ss-bar { gap: 0.7em; } }
.ss-screen .ss-dots { position: absolute; left: 50%; bottom: 0.6vh; transform: translateX(-50%); display: flex; gap: 8px; pointer-events: none; }
.ss-screen .ss-dots i { width: 10px; height: 10px; border-radius: 50%; background: var(--ss-faint); opacity: 0.35; }
.ss-screen .ss-dots i.on { opacity: 1; background: var(--ss-label); }
/* 4.89: the music stand view: the bar only when asked for (a tap at the top), and its own buttons */
.ss-screen.ss-book { grid-template-rows: minmax(0, 1fr); }
.ss-screen.ss-book .ss-bar { position: absolute; left: 0; right: 0; top: 0; z-index: 4; padding: 10px 14px; font-size: 17px; flex-wrap: wrap; row-gap: 8px; align-items: center;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.18); transform: translateY(-110%); transition: transform 0.2s; }
.ss-screen.ss-book.ss-bar-on .ss-bar { transform: none; }
.ss-screen .ss-bookbtn { display: none; border: 1px solid var(--ss-faint); border-radius: 10px; background: var(--ss-bg); color: var(--ss-ink); font: inherit; font-weight: 700; min-width: 44px; min-height: 44px; padding: 0 12px; cursor: pointer; flex: 0 0 auto; }
.ss-screen.ss-book .ss-bookbtn { display: inline-block; }
.ss-screen.ss-book .ss-size, .ss-screen.ss-book .ss-playbtn, .ss-screen.ss-book .ss-sub { display: none; }
.ss-screen.ss-book .ss-x { font-size: 30px; min-width: 44px; min-height: 44px; }
.ss-screen.ss-book .ss-goto { font-size: 15px; min-height: 40px; max-width: 14em; }
.ss-screen.ss-book .ss-stage { padding: 14px 18px 22px; }
.ss-screen .ss-foot { display: none; position: absolute; left: 18px; right: 18px; bottom: 3px; font-size: 12px; line-height: 16px; color: var(--ss-muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; pointer-events: none; }
.ss-screen.ss-book .ss-foot { display: block; }
.ss-screen.ss-book .ss-dots { bottom: 6px; left: auto; right: 18px; transform: none; }
.ss-screen.ss-book .ss-hint { bottom: 22px; right: 18px; } /* 4.92.1: above the page dots */
/* 4.91: the music stand: a menu button always in the corner (the way out is never hidden), the
   songs to jump to, help, and a guide the first time */
.ss-screen .ss-menubtn { display: none; position: absolute; top: 8px; right: 10px; z-index: 3; min-width: 48px; min-height: 48px; border-radius: 12px; border: 1px solid var(--ss-faint);
  background: color-mix(in srgb, var(--ss-bg) 85%, transparent); color: var(--ss-ink); font: inherit; font-size: 15px; font-weight: 700; padding: 0 12px; cursor: pointer; opacity: 0.8; }
.ss-screen.ss-book .ss-menubtn { display: block; }
.ss-screen.ss-book.ss-bar-on .ss-menubtn { display: none; }
.ss-screen .ss-songs { display: none; border: 1px solid var(--ss-faint); border-radius: 10px; background: var(--ss-bg); color: var(--ss-ink); font: inherit; font-size: 15px; min-height: 44px; max-width: 16em; }
.ss-screen.ss-book .ss-songs:not([hidden]) { display: inline-block; }
.ss-screen.ss-book .ss-x { font-size: 17px; font-weight: 700; border: 1px solid var(--ss-faint); border-radius: 10px; padding: 0 14px; color: var(--ss-ink); }
.ss-screen .ss-guide { display: none; position: absolute; inset: 0; z-index: 6; place-items: center; padding: 16px; background: rgba(0, 0, 0, 0.45); }
.ss-screen.ss-guiding .ss-guide { display: grid; }
.ss-screen .ss-guide-card { background: var(--ss-bg); color: var(--ss-ink); border-radius: 18px; padding: 22px 24px; width: min(560px, 100%); max-height: 100%; overflow-y: auto; box-shadow: 0 16px 48px rgba(0, 0, 0, 0.35); font-size: 17px; line-height: 1.45; }
.ss-screen .ss-guide-card h2 { margin: 0 0 4px; font-size: 24px; }
.ss-screen .ss-guide-card p { margin: 0 0 12px; color: var(--ss-muted); }
.ss-screen .ss-guide-zones { display: grid; grid-template-columns: 1fr 1fr; grid-template-rows: auto auto; gap: 8px; margin: 0 0 14px; }
.ss-screen .ss-guide-zones div { border: 2px dashed var(--ss-label); border-radius: 12px; padding: 10px 12px; color: var(--ss-ink); font-size: 15.5px; }
.ss-screen .ss-guide-zones b { display: block; color: var(--ss-label); font-size: 18px; }
.ss-screen .ss-guide-zones .top { grid-column: 1 / -1; }
.ss-screen .ss-guide-card ul { margin: 0 0 16px; padding-left: 1.2em; font-size: 15.5px; }
.ss-screen .ss-guide-card button { font: inherit; font-weight: 800; font-size: 18px; min-height: 48px; padding: 0 22px; border-radius: 12px; border: 0; background: var(--ss-label); color: #fff; cursor: pointer; }
.ss-screen .ss-helpbtn { display: none; }
.ss-screen .ss-xlabel { display: none; }
.ss-screen.ss-book .ss-xlabel { display: inline; }
.ss-screen.ss-book .ss-helpbtn { display: inline-block; }
`;
  const BOOK_HINT = 'Click or tap the right half: next · the left half: back · the top: menu · + − text size · Esc end';
  const HINT = '→ / Space next · ← back · 1–9 go to a verse or chorus · + − text size · S fit each song / same size · M chords above / in the words · D colours · B blank · C common chords · Esc end';
  const THEMES = ['light', 'blue', 'dark', 'contrast']; // 4.74: D goes round them
  const SAME = { min: 2.5, max: 9, step: 0.25, usual: 4.5 }; // 'same' size: % of the screen's height
  // 4.89: the music stand view's text size, in px: about a printed A4 chord sheet shrunk to an iPad's page
  const BOOK = { min: 14, max: 48, usual: 22 };
  const bookUsual = (w, h) => Math.max(18, Math.min(26, Math.round(Math.min(w, h) / 36)));
  const esc = (t) => String(t ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

  let styled = false;
  function addStyles(doc, css) {
    if (styled) return;
    styled = true;
    const el = doc.createElement('style');
    el.textContent = CSS + (css || '');
    doc.head.appendChild(el);
  }

  /** The playing() info for bar `index` of a schedule: the line, the chord now and the next one, how far through */
  function nowFrom(schedule, index, { folder = '', title = '' } = {}) {
    const bars = (schedule && schedule.bars) || [];
    const bar = bars[index];
    if (!bar) return null;
    const name = (b) => (b && !b.tab && !b.rest && b.chord ? String(b.chord) : '');
    const chord = name(bar);
    let next = '';
    for (let k = index + 1; k < bars.length && !next; k += 1) if (name(bars[k]) && name(bars[k]) !== chord) next = name(bars[k]);
    const start = schedule.countInDuration || 0;
    const length = Math.max(0.001, (schedule.duration || 0) - start);
    return { folder, title, line: bar.line, chord, next, progress: Math.max(0, Math.min(1, (bar.time - start) / length)) };
  }

  function create(rootEl, { css = '', onState = () => {}, onClose = () => {}, closeButton = false, onPlay = null } = {}) {
    const Fit = root.UkeSessionFit;
    const doc = rootEl.ownerDocument;
    addStyles(doc, css);
    rootEl.classList.add('ss-screen');
    rootEl.innerHTML = `<header class="ss-bar"><span class="ss-title"></span><span class="ss-sub"></span><span class="ss-play" aria-live="off"><span class="now"></span><span class="nx"></span></span><span class="ss-where"></span>${onPlay ? '<button class="ss-playbtn" type="button" title="Play this song, its line lit as it goes">▶ Play</button>' : ''}${closeButton ? '<select class="ss-goto" aria-label="Go to a verse or chorus" title="Go to a verse or chorus (1–9)"></select><button class="ss-size" type="button" title="Text: each song as big as fits, or every song the same size (S)"></button><select class="ss-songs" aria-label="Go to a song" title="Go to a song" hidden></select><button class="ss-bookbtn ss-smaller" type="button" title="Smaller text (−)" aria-label="Smaller text">A−</button><button class="ss-bookbtn ss-bigger" type="button" title="Bigger text (+)" aria-label="Bigger text">A+</button><button class="ss-bookbtn ss-helpbtn" type="button" title="How the Music stand works" aria-label="How the Music stand works">?</button><button class="ss-x" type="button" title="End (Esc)" aria-label="Close">×<span class="ss-xlabel"> Close</span></button>' : ''}</header>
<main class="ss-stage"><div class="ss-box"><div class="ss-lyrics"></div></div><aside class="ss-strip" aria-label="Chord shapes"></aside></main>
<div class="ss-dots" aria-hidden="true"></div><div class="ss-hint">${HINT}</div><div class="ss-foot" aria-live="polite"></div><button class="ss-menubtn" type="button" aria-label="Menu: close, songs, text size">☰ Menu</button>
<div class="ss-guide" role="dialog" aria-modal="true" aria-label="How the Music stand works"><div class="ss-guide-card">
<h2>Music stand</h2><p>Your songs, a page at a time, at one size. No scrolling: you tap to turn the page.</p>
<div class="ss-guide-zones"><div class="top"><b>Tap the top, or ☰ Menu</b>The menu: <b style="display:inline">Close</b>, the songs to go to, a verse or chorus, the text size (A− A+)</div><div><b>← Tap the left half</b>Back a page (or to the song before)</div><div><b>Tap the right half →</b>The next page, then the next song</div></div>
<ul><li>The song and the page are along the bottom; at the end of a song, it says which comes next.</li><li>A Bluetooth page-turner pedal, or the arrow keys, turn the pages too. Esc closes it.</li><li>A setlist goes through its songs in its order: make one in Setlists.</li></ul>
<button type="button" class="ss-guide-ok">Start reading</button></div></div>
<div class="ss-progress"></div><div class="ss-blank"></div>`;
    const q = (c) => rootEl.querySelector(c);
    const els = { title: q('.ss-title'), sub: q('.ss-sub'), where: q('.ss-where'), box: q('.ss-box'), lyrics: q('.ss-lyrics'), strip: q('.ss-strip'), dots: q('.ss-dots'), goto: q('.ss-goto'), play: q('.ss-play'), progress: q('.ss-progress') };
    const s = { songs: [], i: 0, page: 0, pages: 1, minPx: 18, mode: 'auto', hideCommon: false, commonOverride: null, result: null, size: 'fit', same: SAME.usual, bookPx: 0, theme: 'light', blank: false, now: null, sections: [] };
    const book = () => s.size === 'book';
    const setBar = (on) => rootEl.classList.toggle('ss-bar-on', Boolean(on) && book());
    const modes = () => (s.mode === 'auto' ? ['over', 'inline'] : [s.mode]);

    const hidesCommon = () => s.commonOverride ?? s.songs[s.i]?.hideCommon ?? s.hideCommon;

    function layout() {
      const song = s.songs[s.i];
      if (!song) return null;
      els.title.textContent = song.title;
      els.sub.textContent = song.sub || '';
      const chords = (song.diagrams || []).filter((d) => d.svg && !(hidesCommon() && d.common));
      // the diagram's own name is hidden (the caption is bigger) and its space below cropped off
      els.strip.innerHTML = chords.map((d) => `<figure><figcaption>${esc(d.name)}</figcaption>${String(d.svg).replace('viewBox="0 0 100 145"', 'viewBox="0 4 100 108"')}</figure>`).join('');
      // 4.73: 'same': one size for every song, from the screen's height (columns or pages if a song is long)
      const rect = rootEl.getBoundingClientRect();
      const samePx = Math.max(12, Math.round(rect.height * s.same / 100));
      if (book() && !s.bookPx) s.bookPx = bookUsual(rect.width, rect.height);
      const [minPx, maxPx] = book() ? [s.bookPx, s.bookPx] : s.size === 'same' ? [samePx, samePx] : [s.minPx, Math.round(s.minPx * 2.6)];
      rootEl.classList.toggle('ss-book', book());
      const hintEl = rootEl.querySelector('.ss-hint');
      if (hintEl) hintEl.textContent = book() ? BOOK_HINT : HINT;
      // the music stand: chords above the words (unless M); another column only when no line wraps in it
      const bookModes = s.mode === 'auto' ? ['over'] : [s.mode];
      s.result = Fit.fit({ box: els.box, lyrics: els.lyrics, strip: els.strip, html: (mode) => song.html[mode], minPx, maxPx, modes: book() ? bookModes : modes(), diagramPx: s.size === 'same' ? Math.round(samePx * 0.4) : book() ? Math.round(s.bookPx * 0.6) : null, maxCols: book() ? (rect.width > rect.height * 1.05 ? 3 : 2) : 3, noWrap: book(), wrapToColumns: book() && rect.width > rect.height * 1.05, stripTop: book() });
      s.pages = s.result.pages;
      if (s.page >= s.pages) s.page = s.pages - 1;
      s.sections = [...els.lyrics.querySelectorAll('.blk')].map((el, k) => ({ label: blockLabel(el, k), page: pageOf(el) }));
      Fit.page(els.lyrics, s.page);
      lightNow();
      status();
      return s.result;
    }
    // which page an element of the song is on (the song is laid out in columns, a page a screen wide)
    function pageOf(el) {
      const stride = els.lyrics._stride || 0;
      if (!stride || s.pages < 2) return 0;
      const dx = el.getBoundingClientRect().left - els.lyrics.getBoundingClientRect().left;
      return Math.max(0, Math.min(s.pages - 1, Math.floor((dx + 2) / stride)));
    }
    function blockLabel(el, k) {
      const lab = el.querySelector('.lab');
      if (lab) return lab.textContent.trim();
      const words = (el.querySelector('.ln')?.textContent || '').replace(/\s+/g, ' ').trim();
      if (words) return `“${words.length > 24 ? `${words.slice(0, 22)}…` : words}”`;
      return el.querySelector('.ss-strum') ? 'Strum' : `Part ${k + 1}`;
    }
    function toSection(n) {
      const sec = s.sections[n];
      if (!sec) return;
      s.page = sec.page;
      Fit.page(els.lyrics, s.page);
      const el = els.lyrics.querySelectorAll('.blk')[n];
      if (el) { el.classList.remove('ss-flash'); void el.offsetWidth; el.classList.add('ss-flash'); }
      status();
    }
    // 4.74: the song playing: its line lit and on screen, the chord now and next, how far through
    const sameSong = (a, b) => Boolean(a && b) && (a.folder && b.folder ? a.folder === b.folder : a.title === b.title);
    function lightNow() {
      for (const el of els.lyrics.querySelectorAll('.ln.ss-now')) el.classList.remove('ss-now');
      const n = s.now;
      const here = n && sameSong(s.songs[s.i], n);
      rootEl.classList.toggle('ss-playing', Boolean(here));
      const pb = rootEl.querySelector('.ss-playbtn');
      if (pb) pb.textContent = here ? '■ Stop' : '▶ Play';
      if (!here) return;
      els.play.querySelector('.now').textContent = n.chord || '';
      els.play.querySelector('.nx').textContent = n.next && n.next !== n.chord ? `then ${n.next}` : '';
      els.progress.style.width = `${Math.round(Math.max(0, Math.min(1, Number(n.progress) || 0)) * 1000) / 10}%`;
      const el = Number.isFinite(n.line) ? els.lyrics.querySelector(`.ln[data-line="${n.line}"]`) : null;
      if (!el) return;
      el.classList.add('ss-now');
      const p = pageOf(el);
      if (p !== s.page) { s.page = p; Fit.page(els.lyrics, s.page); status(); }
    }
    function playing(info) {
      const before = s.now;
      s.now = info && (info.title || info.folder) ? info : null;
      // a song further on in the set: go to it
      if (s.now && !sameSong(s.songs[s.i], s.now)) {
        const k = s.songs.findIndex((song) => sameSong(song, s.now));
        if (k >= 0) { s.i = k; s.page = 0; layout(); return; }
      }
      if (before && !s.now) { lightNow(); return; }
      lightNow();
    }
    function setTheme(theme) {
      s.theme = THEMES.includes(theme) ? theme : 'light';
      rootEl.classList.toggle('dark', s.theme === 'dark');
      rootEl.classList.toggle('ss-t-blue', s.theme === 'blue');
      rootEl.classList.toggle('ss-t-contrast', s.theme === 'contrast');
    }
    function setBlank(on) {
      s.blank = Boolean(on);
      rootEl.classList.toggle('ss-blanked', s.blank);
    }
    function status() {
      const parts = [];
      if (s.songs.length > 1) parts.push(`Song ${s.i + 1} of ${s.songs.length}`);
      if (s.pages > 1) parts.push(`page ${s.page + 1} of ${s.pages}`);
      els.where.textContent = parts.join(' · ');
      const foot = rootEl.querySelector('.ss-foot');
      const nextUp = s.songs[s.i + 1] && s.page >= s.pages - 1 ? `next: ${s.songs[s.i + 1].title} →` : '';
      if (foot) foot.textContent = [s.songs[s.i]?.title || '', ...parts, nextUp].filter(Boolean).join(' · ');
      const songsEl = rootEl.querySelector('.ss-songs');
      if (songsEl) {
        songsEl.hidden = s.songs.length < 2;
        const options = s.songs.map((x, k) => `<option value="${k}">${k + 1}. ${esc(x.title)}</option>`).join('');
        if (songsEl.dataset.list !== String(s.songs.length) || songsEl.options.length !== s.songs.length) { songsEl.innerHTML = options; songsEl.dataset.list = String(s.songs.length); }
        songsEl.value = String(s.i);
      }
      els.dots.innerHTML = s.pages > 1 ? Array.from({ length: s.pages }, (_, k) => `<i class="${k === s.page ? 'on' : ''}"></i>`).join('') : '';
      const next = s.songs[s.i + 1];
      const sizeButton = rootEl.querySelector('.ss-size');
      if (sizeButton) sizeButton.textContent = s.size === 'same' ? 'Same size' : 'Fit each song';
      if (els.goto) {
        const options = s.sections.length > 1 ? `<option value="">Go to…</option>${s.sections.map((x, k) => `<option value="${k}">${k < 9 ? `${k + 1}. ` : ''}${esc(x.label)}</option>`).join('')}` : '';
        if (els.goto.innerHTML !== options) els.goto.innerHTML = options;
        els.goto.value = '';
      }
      onState({ index: s.i, count: s.songs.length, page: s.page, pages: s.pages, title: s.songs[s.i]?.title || '', next: next ? next.title : '', px: s.result?.px, cols: s.result?.cols, mode: s.result?.mode, size: s.size, same: s.same, bookPx: s.bookPx, theme: s.theme, blank: s.blank, sections: s.sections });
    }
    function go(dir) {
      setBar(false);
      if (dir > 0) {
        if (s.page < s.pages - 1) { s.page += 1; Fit.page(els.lyrics, s.page); status(); return; }
        if (s.i < s.songs.length - 1) { s.i += 1; s.page = 0; layout(); }
      } else {
        if (s.page > 0) { s.page -= 1; Fit.page(els.lyrics, s.page); status(); return; }
        if (s.i > 0) { s.i -= 1; s.page = 0; layout(); }
      }
    }
    function key(k) {
      if (rootEl.classList.contains('ss-guiding')) { if (['Enter', ' ', 'Escape', 'ArrowRight'].includes(k)) guide(false); return true; }
      if (['ArrowRight', 'ArrowDown', 'PageDown', ' ', 'Enter', 'n', 'N'].includes(k)) go(1);
      else if (['ArrowLeft', 'ArrowUp', 'PageUp', 'Backspace', 'p', 'P'].includes(k)) go(-1);
      else if (k === 'Home') { s.i = 0; s.page = 0; layout(); }
      else if (k === 'End') { s.i = Math.max(0, s.songs.length - 1); s.page = 0; layout(); }
      else if ((k === '+' || k === '=') && book()) { s.bookPx = Math.min(BOOK.max, (s.bookPx || BOOK.usual) + 1); layout(); }
      else if ((k === '-' || k === '_') && book()) { s.bookPx = Math.max(BOOK.min, (s.bookPx || BOOK.usual) - 1); layout(); }
      else if ((k === 's' || k === 'S') && book()) return true; // the music stand keeps its one size
      else if (k === '+' || k === '=') { if (s.size === 'same') s.same = Math.min(SAME.max, s.same + SAME.step); else s.minPx = Math.min(40, s.minPx + 1); layout(); }
      else if (k === '-' || k === '_') { if (s.size === 'same') s.same = Math.max(SAME.min, s.same - SAME.step); else s.minPx = Math.max(12, s.minPx - 1); layout(); }
      else if (k === 's' || k === 'S') { s.size = s.size === 'same' ? 'fit' : 'same'; s.page = 0; layout(); }
      else if (k === 'm' || k === 'M') { s.mode = s.result && s.result.mode === 'inline' ? 'over' : 'inline'; s.page = 0; layout(); } // flips what's shown
      else if (k === 'd' || k === 'D') { setTheme(THEMES[(THEMES.indexOf(s.theme) + 1) % THEMES.length]); status(); }
      else if (k === 'b' || k === 'B' || k === '.') { setBlank(!s.blank); status(); }
      else if (/^[1-9]$/.test(k)) toSection(Number(k) - 1);
      else if (/^#\d+$/.test(k)) toSection(Number(k.slice(1)));
      else if (k === 'c' || k === 'C') { s.commonOverride = !hidesCommon(); layout(); }
      else if (k === 'Escape') onClose();
      else return false;
      return true;
    }
    // click or tap: the right two-thirds go on, the left third goes back
    const onClick = (e) => {
      if (s.blank) { setBlank(false); status(); return; } // a tap brings the words back
      if (e.target.closest && (e.target.closest('.ss-goto') || e.target.closest('.ss-songs'))) return;
      if (e.target.closest && e.target.closest('.ss-guide')) { if (e.target.closest('.ss-guide-ok') || !e.target.closest('.ss-guide-card')) guide(false); return; }
      if (e.target.closest && e.target.closest('.ss-menubtn')) { setBar(true); return; }
      if (e.target.closest && e.target.closest('.ss-helpbtn')) { setBar(false); guide(true); return; }
      if (e.target.closest && e.target.closest('.ss-playbtn')) { onPlay({ index: s.i, playing: Boolean(s.now && sameSong(s.songs[s.i], s.now)) }); return; }
      if (e.target.closest && e.target.closest('.ss-x')) { onClose(); return; }
      if (e.target.closest && e.target.closest('.ss-size')) { key('S'); return; }
      if (e.target.closest && e.target.closest('.ss-smaller')) { key('-'); return; }
      if (e.target.closest && e.target.closest('.ss-bigger')) { key('+'); return; }
      const r = rootEl.getBoundingClientRect();
      if (book()) {
        // 4.89: the music stand: the bar's own taps stay in it; the top of the screen shows or hides
        // the bar; otherwise the right half goes on and the left half back
        if (e.target.closest && e.target.closest('.ss-bar')) return;
        if (e.clientY - r.top < Math.max(60, r.height * 0.14)) { setBar(!rootEl.classList.contains('ss-bar-on')); return; }
        go(e.clientX - r.left > r.width / 2 ? 1 : -1);
        return;
      }
      go(e.clientX - r.left > r.width / 3 ? 1 : -1);
    };
    rootEl.addEventListener('click', onClick);
    const songsSelect = rootEl.querySelector('.ss-songs');
    if (songsSelect) songsSelect.addEventListener('change', () => { const k = Number(songsSelect.value); if (k >= 0 && k < s.songs.length && k !== s.i) { s.i = k; s.page = 0; setBar(false); layout(); } });
    // 4.91: the guide to the music stand (the first time, and from ? in the menu)
    function guide(on) {
      rootEl.classList.toggle('ss-guiding', Boolean(on));
      if (on) { setTimeout(() => rootEl.querySelector('.ss-guide-ok')?.focus(), 50); }
    }
    if (els.goto) els.goto.addEventListener('change', () => { if (els.goto.value !== '') toSection(Number(els.goto.value)); });
    // 4.74: keep the screen awake while it's up (no screen saver mid-song); asked again when the
    // page comes back into view, as the browser lets it go when hidden
    let wake = null;
    const keepAwake = async () => {
      try { if (!wake && doc.visibilityState === 'visible' && navigator.wakeLock) { wake = await navigator.wakeLock.request('screen'); wake.addEventListener('release', () => { wake = null; }); } } catch (_e) { /* not allowed here: fine */ }
    };
    const onVisible = () => { if (s.songs.length) keepAwake(); };
    doc.addEventListener('visibilitychange', onVisible);
    let hintTimer = null;
    const hint = (ms = 2500) => { rootEl.classList.add('show-hint'); clearTimeout(hintTimer); hintTimer = setTimeout(() => rootEl.classList.remove('show-hint'), ms); };
    const onMove = () => hint();
    rootEl.addEventListener('mousemove', onMove);
    let resizeTimer = null;
    const ro = new ResizeObserver(() => { clearTimeout(resizeTimer); resizeTimer = setTimeout(() => { if (s.songs.length) layout(); }, 120); });
    ro.observe(q('.ss-stage'));

    function show(data = {}) {
      s.songs = data.songs || [];
      s.i = Math.max(0, Math.min(s.songs.length - 1, data.start || 0));
      s.page = 0;
      if (data.minPx) s.minPx = data.minPx;
      s.commonOverride = null;
      if (data.hideCommon !== undefined) s.hideCommon = Boolean(data.hideCommon);
      if (data.size) s.size = ['same', 'book'].includes(data.size) ? data.size : 'fit';
      if (Number(data.bookPx)) s.bookPx = Math.max(BOOK.min, Math.min(BOOK.max, Number(data.bookPx)));
      if (Number(data.same)) s.same = Math.max(SAME.min, Math.min(SAME.max, Number(data.same)));
      setTheme(data.theme || (data.dark ? 'dark' : s.theme));
      setBlank(false);
      setBar(false);
      layout();
      keepAwake();
      hint(4000);
      // the music stand, the first time: where to tap (gone at the first tap)
      if (book() && data.showTaps) guide(true);
      else guide(false);
    }
    function check() {
      const report = [];
      for (let i = 0; i < s.songs.length; i += 1) {
        s.i = i; s.page = 0;
        const r = layout();
        report.push({ title: s.songs[i].title, folder: s.songs[i].folder || '', px: r.px, cols: r.cols, mode: r.mode, pages: r.pages });
      }
      return report;
    }
    function destroy() { try { if (wake) wake.release(); } catch (_e) { /* gone */ } wake = null; doc.removeEventListener('visibilitychange', onVisible); ro.disconnect(); rootEl.removeEventListener('click', onClick); rootEl.removeEventListener('mousemove', onMove); clearTimeout(hintTimer); clearTimeout(resizeTimer); rootEl.innerHTML = ''; }
    return { show, key, playing, layout, check, destroy, state: s, get minPx() { return s.minPx; } };
  }

  const api = { create, nowFrom, CSS, SAME, THEMES, BOOK, bookUsual };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.UkeSessionScreen = api;
}(typeof window !== 'undefined' ? window : globalThis));
