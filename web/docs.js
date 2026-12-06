// The project's documents as pages of the website: run by web/make.js (so on every website
// build), it writes site/guide.html, site/chordpro.html and site/changes.html from WRITING.md,
// CHORDPRO.md and CHANGELOG.md, in the website's own look. The .md files stay the originals;
// the pages are made fresh each time (and aren't kept in git).
const fs = require('fs');
const path = require('path');
const { markdownToHtml, foldSections } = require('../src/guide');

const APP = path.join(__dirname, '..');
const SITE = path.join(APP, 'site');
const REPO = (() => {
  const r = require(path.join(APP, 'package.json')).repository;
  const url = typeof r === 'string' ? r : (r && r.url) || '';
  return url.replace(/^git\+/, '').replace(/\.git$/, '') || 'https://github.com/markbeachill/ukemusic';
})();

const PAGES = [
  { md: 'WRITING.md', html: 'guide.html', seoTitle: "How to write songs in ukemusic: everything you can type", title: 'How to write songs', nav: 'How to write songs', blurb: 'Everything you can type in a ukemusic song, with examples. The same guide is in the app: Write → How to write.', ownIntro: true },
  { md: 'CHORDPRO.md', html: 'chordpro.html', seoTitle: "ukemusic and ChordPro: what it reads and writes", title: 'ukemusic and ChordPro', nav: 'ChordPro', blurb: 'What ukemusic does with ChordPro files, what it writes, and what it adds.' },
  { md: 'CHANGELOG.md', html: 'changes.html', seoTitle: "What's new in ukemusic: the changes in every version", title: "What's new", nav: "What's new", blurb: 'What changed in each version of ukemusic, the free ukulele app, newest first: one line each, the details a click away. Minor updates are fixes.', headlines: true, toc: false },
  // 4.95: the user guide, with the website's pictures; read straight through (no folding)
  { md: 'docs/user-guide.md', html: 'user-guide.html', seoTitle: 'ukemusic user guide: how to use the ukulele app, step by step', title: 'User guide', nav: 'User guide', blurb: 'How to use ukemusic, step by step and with pictures: songs, reading and editing, playing along, learning, My Practice, gigs and printing.', ownIntro: true, fold: false, sidebar: true },
  { md: 'docs/user-guide-phone.md', html: 'user-guide-phone.html', seoTitle: 'ukemusic on a phone or tablet: the user guide for the web player', title: 'User guide: phone and tablet', nav: 'User guide', blurb: 'How to use ukemusic on an iPhone, iPad or Android phone or tablet, step by step and with pictures from a phone.', ownIntro: true, fold: false, sidebar: true },
  { md: 'docs/explanation/how-learn-works.md', html: 'how-learn-works.html', seoTitle: "How Learn works: learning a ukulele song by heart · ukemusic", title: 'How Learn works', nav: 'How Learn works', blurb: 'What the Learn tab works out from a song, how it helps you practise, and how far to trust it.' }
];
const BY_MD = Object.fromEntries(PAGES.map((p) => [p.md, p.html]));

/** A link in a document: the other documents' pages, the rest of the repository on GitHub.
 *  base: the folder of the document the link is in (a link is relative to it, as on GitHub) */
function href(url, base = '') {
  if (/^#[\w-]+$/.test(url)) return `#guide-${url.slice(1)}`;   // 4.95: a section of the same page (its id here)
  if (/^(https?:|mailto:|#)/.test(url)) return url;
  const [rel, hash] = url.split('#');
  const file = base ? path.posix.normalize(path.posix.join(base, rel)) : rel;
  if (BY_MD[file]) return BY_MD[file] + (hash ? `#guide-${hash}` : '');
  return `${REPO}/blob/main/${encodeURI(file)}${hash ? `#${hash}` : ''}`;
}

const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// 4.69: a document with five sections or more folds into an accordion
const FOLD_FROM = 5;

function page(p, html, sections, siteCss) {
  // the menu and footer every page shares (web/pages.js)
  const { siteHeader, siteFooter, onThisPage } = require('./pages');
  const contents = p.toc === false ? '' : onThisPage(sections.map((s) => ({ id: `guide-${s.id}`, title: s.title })), { fold: !p.sidebar });
  const heading = /^<h1[^>]*>.*?<\/h1>/;
  let article = p.ownIntro ? html : html.replace(heading, (h) => `${h}\n<p class="lede">${esc(p.blurb)}</p>`);
  const introPattern = /^<h1[^>]*>.*?<\/h1>(?:\s*<p[^>]*>[\s\S]*?<\/p>)?/;
  const intro = p.sidebar ? article.match(introPattern)?.[0] || '' : '';
  if (intro) article = article.slice(intro.length);
  if (contents && !p.sidebar) article = article.replace(introPattern, (lead) => `${lead}\n${contents}`);
  article = article.replace(/(<details class="fold")/, (d) => `<p class="fold-all"><button type="button" id="foldAll">Open every section</button></p>\n${d}`);
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(p.seoTitle || `${p.title} · ukemusic`)}</title>
<meta name="description" content="${esc(p.blurb)}">
<link rel="canonical" href="https://markbeachill.github.io/ukemusic/${esc(p.html)}">
<link rel="icon" href="img/icon-64.png">
<style>
${siteCss}
/* documents (4.95: in the website's style, AGENTS.md) */
.doc-wrap { max-width: 760px; padding: 32px 0 64px; }
.doc { min-width: 0; max-width: 760px; }
.guide-contents { min-width: 0; }
@media (min-width: 1100px) {
  .doc-wrap.with-sidebar { display: grid; grid-template-columns: 220px minmax(0, 760px); gap: 0 32px; max-width: 1012px; }
  .with-sidebar .doc-intro { grid-column: 2; }
  .guide-contents { grid-column: 1; grid-row: 1 / span 2; align-self: start; position: sticky; top: 72px; max-height: calc(100dvh - 88px); overflow: auto; padding-right: 16px; border-right: 1px solid var(--line); }
  .guide-contents .page-links { margin: 0; }
  .guide-contents .page-links ul { display: block; }
  .with-sidebar .doc { grid-column: 2; }
}
.doc .lede { color: var(--muted); margin: 0 0 24px; }
.doc h1 { margin: 0 0 8px; }
.doc h2 { margin: 40px 0 10px; padding-top: 12px; border-top: 1px solid var(--line); scroll-margin-top: 16px; }
.doc h3 { margin: 24px 0 6px; scroll-margin-top: 16px; }
.doc h4 { margin: 18px 0 4px; }
.doc ul, .doc ol { padding-left: 22px; }
.doc li { margin: 4px 0; }
.doc code { font-family: var(--mono); background: var(--paper); padding: 0 4px; overflow-wrap: anywhere; }
.doc pre { font: 14px/1.5 var(--mono); border: 1px solid var(--line); padding: 12px 14px; overflow-x: auto; }
.doc table { border-collapse: collapse; width: 100%; margin: 12px 0 18px; display: block; overflow-x: auto; }
.doc th, .doc td { text-align: left; vertical-align: top; padding: 6px 10px; border-bottom: 1px solid var(--line); }
.doc th { font-weight: 700; }
.doc figure { margin: 12px 0 20px; }
.doc figure img { border: 1px solid var(--line); }
.doc figure.narrow img { max-width: 360px; }
.source { margin-top: 40px; font-size: 14px; color: var(--muted); }
/* 4.69: sections fold away (an accordion) */
.doc details.fold { border-top: 1px solid var(--line); scroll-margin-top: 16px; }
.doc details.fold:last-of-type { border-bottom: 1px solid var(--line); }
.doc details.fold > summary { list-style: none; cursor: pointer; display: flex; align-items: center; gap: 12px; padding: 12px 2px; }
.doc details.fold > summary::-webkit-details-marker { display: none; }
.doc details.fold > summary::after { content: "+"; margin-left: auto; flex: none; color: var(--teal-ink); font-weight: 700; }
.doc details.fold[open] > summary::after { content: "−"; }
.doc details.fold > summary h2 { margin: 0; padding: 0; border: 0; }
.doc details.fold > summary:hover h2 { color: var(--teal-ink); }
.doc .fold-body { padding: 0 0 16px; }
.doc .fold-all { margin: 0 0 10px; text-align: right; }
.doc details.fold > summary h2 .ver { flex: none; min-width: 5.5em; font-variant-numeric: tabular-nums; }
.doc .release-date { flex: none; min-width: 7.8em; font-size: 14px; font-weight: 400; color: var(--muted); }
.doc .headline { min-width: 0; }
@media (max-width: 640px) {
  .doc details.fold > summary h2:has(.headline) { flex-wrap: wrap; column-gap: 10px; row-gap: 2px; }
  .doc h2:has(.release-date) .headline { flex-basis: 100%; }
}
.doc details.fold > summary h2:has(.headline) { display: flex; gap: 12px; align-items: baseline; font-size: 16px; }
.doc .headline { font-weight: 400; }
.doc .headline.minor { color: var(--muted); }
.doc .fold-all button { font: inherit; font-size: 14px; color: var(--teal-ink); background: none; border: 0; cursor: pointer; padding: 4px 0; text-decoration: underline; }
</style>
</head>
<body>
${siteHeader(p.html)}
<main class="wrap doc-wrap${p.sidebar ? ' with-sidebar' : ''}">
  ${p.sidebar ? `<div class="doc doc-intro">${intro}</div><div class="guide-contents">${contents}</div>` : ''}
  <article class="doc">
${article}
    <p class="source">This page is made from <a href="${REPO}/blob/main/${p.md}">${p.md}</a> in the ukemusic repository.</p>
  </article>
</main>
${siteFooter()}
<script>
(() => {
  // 4.69: a link to a section (from the contents, or another page) opens it
  const openTarget = () => {
    const id = decodeURIComponent(location.hash.slice(1));
    const el = id && document.getElementById(id);
    if (!el) return;
    for (let x = el; x; x = x.parentElement) if (x.tagName === 'DETAILS') x.open = true;
    el.scrollIntoView();
  };
  addEventListener('hashchange', openTarget);
  openTarget();
  const all = document.getElementById('foldAll');
  if (all) all.addEventListener('click', () => {
    const folds = [...document.querySelectorAll('details.fold')];
    const open = !folds.every((d) => d.open);
    for (const d of folds) d.open = open;
    all.textContent = open ? 'Close every section' : 'Open every section';
  });
})();
(() => {
  const root = document.documentElement;
  try { const t = localStorage.getItem('ukemusic-site-theme'); if (t) root.dataset.theme = t; } catch (_e) { /* not kept */ }
  document.getElementById('theme').addEventListener('click', () => {
    const dark = root.dataset.theme ? root.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
    root.dataset.theme = dark ? 'light' : 'dark';
    try { localStorage.setItem('ukemusic-site-theme', root.dataset.theme); } catch (_e) { /* not kept */ }
  });
})();
</script>
</body>
</html>
`;
}

/**
 * 4.99.7: the changes page: each version's heading is its number and a headline
 * ("## v4.99.6 · Practise a song…" in CHANGELOG.md); a minor one ("Minor updates: …") is greyed.
 * The anchor stays the version's alone (#guide-v4-99-6), so links to a version keep working.
 */
function headlines(html) {
  return String(html).replace(/<h2 id="guide-[^"]*">(v[\d.]+)\s+·\s+([\s\S]*?)<\/h2>(?:\s*<p><em>((?:By )?\d{1,2} [A-Z][a-z]{2,3} \d{4})<\/em><\/p>)?/g, (_match, ver, line, date) => {
    const id = ver.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    const minor = /^Minor\b/.test(line);
    const when = date ? `<span class="release-date">${date}</span> ` : '';
    return `<h2 id="guide-${id}"><span class="ver">${ver}</span> ${when}<span class="headline${minor ? ' minor' : ''}">${line}</span></h2>`;
  });
}

function build() {
  const index = fs.readFileSync(path.join(SITE, 'index.html'), 'utf8');
  const siteCss = index.slice(index.indexOf('<style>') + 7, index.indexOf('</style>'));
  for (const p of PAGES) {
    const md = fs.readFileSync(path.join(APP, p.md), 'utf8');
    const base = path.posix.dirname(p.md) === '.' ? '' : path.posix.dirname(p.md);
    // 4.95: pictures from the website's own (../site/img/x.webp in the .md, as GitHub shows it, is img/x.webp here)
    const image = (u) => { const file = base ? path.posix.normalize(path.posix.join(base, u)) : u; return file.startsWith('site/') ? file.slice(5) : href(u, base); };
    const made = markdownToHtml(md, { href: (u) => href(u, base), nested: true, image, ordered: true });
    if (p.headlines) made.html = headlines(made.html);
    // the newest changes start open; the guides start as a list of their sections (the user guide reads straight through)
    const html = p.fold !== false && made.sections.length >= FOLD_FROM ? foldSections(made.html, { open: p.html === 'changes.html' ? 1 : 0 }) : made.html;
    fs.writeFileSync(path.join(SITE, p.html), page(p, html, made.sections, siteCss));
  }
  return PAGES.map((p) => p.html);
}

module.exports = { build, PAGES, href, FOLD_FROM, headlines };
if (require.main === module) console.log('pages:', build().join(', '));
