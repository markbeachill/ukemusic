# Guide for AI assistants: where changes go

This file is for AI coding assistants (Claude, Codex, Copilot and others) working on ukemusic. It says which file to change for which kind of change, the rules the project keeps, and what to check before finishing. `HANDOVER.md` has the long history, version by version; this file is the map.

ukemusic is one program in two forms:

- **The desktop app** (Electron): `main.js` (the main process: files, settings, menus, PDFs; the right-click menu is `src/context-menu.js`) and `index.html` (the whole window: markup, CSS and script in one large file).
- **The web player** (phones, tablets, any browser): `web/app.html`, built with the shared code in `src/` into `web/out/` by `node web/make.js`.

Most of the music logic lives in `src/` as plain functions, used by both. Change it there once, not separately in each app.

## The rules

1. **No copyrighted songs or lyrics.** Don't write or paste the words of songs under copyright into the code, the tests, the docs or the website. Use the public-domain songs (`public domain songs/Public Domain Songs/`) or words made up for the purpose. `mysongs/` is the owner's own songs: never commit it or quote from it.
2. **Don't overwrite the owner's own files**: `src/sounds/` (recorded samples), `public domain songs/Public Domain Songs/Amazing Grace/notes.txt` and `site/img/session.webp`.
3. **Change the desktop app and the web player together** when a feature is in both. If you change one only, say why.
4. **My Practice (called Free Practice before 5.3) is shared, word for word.** The practice markup, CSS and script are in `index.html` and in `web/pr_markup.html`, `web/pr_css.css` and `web/pr_js.js`. Edit the web fragments, then run `node tools/sync-practice.js --from-web` to copy them into `index.html`. That replaces everything between the practice markers in `index.html`, so **don't put anything else inside the practice block**: desktop-only CSS put there was lost in 4.50. Run `node tools/sync-practice.js` to check the two agree (the tests do too).
5. **Karaoke is shared too (4.74), the other way round.** Edit karaoke in `index.html` (its JS from `// ── Karaoke view` to `async function toggleSongPlayback`, its CSS from `.karaoke {` to `.capo-choices {`, its markup `<div id="karaoke">`), then run `node tools/sync-karaoke.js --write` to copy it into `web/k_js.js`, `web/k_css.css` and `web/k_markup.html`. Never edit those three by hand. A desktop-only feature in karaoke must work without its helpers on the web (as trouble spots do, behind `karaokeTroubleSpots`); the web supplies the rest (`showToast`, `learnKey`) in `web/app.html`. The tests and `web/make.js` check the copies match.
6. **The simple view (4.78).** A new control (a ribbon group, a button, a settings section, a web player control) belongs to a row of `src/feature-levels.js`: give it `data-feature="id"` (a setting: also `data-feature-grey`), and add a row if none fits, with its level ('simple' for a beginner, 'all' otherwise). test/v478 checks every ribbon group and every row.
7. **Every release:** raise `"version"` in `package.json` (and both places in `package-lock.json`), add a section to `CHANGELOG.md` (a test fails without one) whose heading is the version and a headline, `## v4.99.6 · Practise a song: a Free Practice plan made from the song`, or `## v4.99.2 · Minor updates: fixes and small changes` when it's only fixes and small changes (the website's What's new page shows the headlines, the minor ones greyed). Put the date on its own italic line immediately after the heading, for example `*6 Dec 2026*`. Add a row to the table in `HANDOVER.md`, add `test/vNNN.test.js` for what changed and list it in the `test` script in `package.json`.
8. **Run `npm test` before finishing.** All tests must pass. If you changed the website (`site/`, `web/pages.js`, `web/docs.js`, the web player's page), also run `node web/make.js` then `npm run site-check`: GitHub runs the same check before publishing and won't update the site if a page fails (titles 25–70 characters, descriptions 50–160, a canonical address, one h1, alt text, working links, every page in the sitemap).
9. **Tests must pass on Windows too.** Windows checks files out with `\r\n` line endings, so a test that compares a file's text reads it with `.replace(/\r\n/g, '\n')`. The Tests workflow runs on Windows and Linux; the installers are built only when a release is made, so a Windows-only failure there stops the release (it happened to v4.67.0). To check here: clone with `git -c core.autocrlf=true clone` and run `npm test` in the clone.
10. **Plain words for users.** Labels, help and changelog entries are written for ukulele players, not programmers: say what it does and where to find it.

## Where each kind of change goes

| To change… | Change this | And also |
|---|---|---|
| How songs are written (the song format, shorthand) | `src/parser.js` (text → IR nodes), `src/song-syntax.js` (shorthand), `src/chord-names.js` | `WRITING.md` (the guide, shown in the app and on the website); `src/ai-prompt.js` if the AI prompt should know it |
| How the chord sheet looks | `src/renderer-html.js`, `src/default-style.css`, style sets in `src/style-sets.js` | Stage formats: `src/stage-formats.js`; Easy to read text (Atkinson Hyperlegible): `src/easy-read.js` (fonts in `src/easy-read-fonts.js`, made by `tools/make-easy-read-fonts.js`); lyrics only: `src/renderer-lyrics.js`; Markdown: `src/renderer-markdown.js` |
| Chord diagrams and chord shapes | `src/diagram-svg.js`, `src/chord-library.js`, `src/chords.json`, `src/shapes.js` | Instruments: `src/instruments.js` (see `INSTRUMENTS.md`) |
| Strum patterns and strum boxes | `src/strums.js` (the library), `src/strum-box.js` (how they look) | |
| Tab | `src/tab.js` | `TABLATURE.md` |
| The tune (melody) and notation | `src/melody.js`, `src/notation-svg.js`, `src/music-glyphs.js` | |
| Key, transposing, capo | `src/keys.js`, `src/transpose.js`, `src/rekey.js`, `src/capo.js`, `src/versions.js` | |
| Playback and sound | `src/playback-schedule.js` (what plays when), `src/playback-audio.js` (the sound) | Samples in `src/sounds/` belong to the owner |
| Karaoke | `src/karaoke.js` (timing) | The screen: `index.html` (the source), then `node tools/sync-karaoke.js --write` copies it to `web/k_js.js`, `k_css.css`, `k_markup.html` (rule 5) |
| Learn (from memory, quiz, changes, learn sheet) | `src/learn.js`, `src/progressions.js` (chord patterns, keys, key changes) | Desktop Learn tab and dialogs in `index.html`; the web's Learn dialog in `web/app.html`; how it works: `docs/explanation/` |
| Picking and the pick sheet | `src/picking.js`, `src/pick-sheet.js`, `src/pick-song.js` | |
| My Practice (Free Practice before 5.3) | `src/practice-catalog.js` (exercises), `src/training.js`, `src/finger-exercises.js`, `src/note-exercises.js`, `src/practice-progress.js`, `src/practice-help.js` (the words, the slides, the guide to print and the pieces of the website's guide page), `src/practice-plan.js` (the colours, Getting started, My routine: the first list, the run, suggestions, history by day and trends), `src/practice-pictures.js` (every drawing: cards, slides, hands), `src/key-charts.js` (Chords by key sheet and the keys per instrument); per-instrument starting chords: `exerciseFor()` in practice-catalog.js | The screens: `web/pr_*` then `tools/sync-practice.js --from-web` (rule 4) |
| ChordPro import and export | `src/chordpro.js`, `src/chordpro-import.js`, `src/chordpro-fields.js` | `CHORDPRO.md` |
| Pasting chord sheets from websites | `src/chord-sheet.js` | |
| The songs folder, libraries, setlists | `src/song-library.js`, `src/libraries.js`, `src/setlists.js`, `src/zip.js`; a setlist's file format, and its Dropbox sync plan, shared with the web player: `src/setlist-text.js` | File access is in `main.js`; the web player's setlists (on the device, and synced with Dropbox) are in `web/app.html` (`syncSetlists`) |
| Settings: their defaults and how they're kept | `main.js` (`DEFAULT_CONFIG`, reading and writing `config.ini`), the default config in `index.html`, song settings in `src/song-library.js` | The Settings panel is in `index.html` |
| Exports and PDFs | `main.js` (printing to PDF), `index.html` (the Export dialog), `src/exports-map.js` | |
| The Session (group) screen | `src/session-view.js`, `src/session-fit.js`, `src/session-screen.js` | Desktop: `session.html`; web: `web/app.html` |
| The AI prompts (their wording) | `src/ai-prompts/*.txt` (plain text; read by `src/ai-prompt.js`; see its README) | Keep the lines the apps fill in; the website shows them on songs.html |
| The web player's own screens | `web/app.html` | Shared helpers in `src/song-ui.js`; songs from files: `src/song-files.js`; Dropbox: `src/cloud-sync.js`; offline copy: `web/sw-template.js` |
| The desktop ribbon (its tabs and tools) | `index.html`: keep to the layout rules in the comment `4.53: the ribbon's layout` (groups of large buttons or two-row columns, a label only when a group has more than one setting, groups fold rather than wrap); `test/ribbon-layout.test.js` checks them | Run `npm run ui-review -- desktop` and look at every tab, also in a narrow window |
| Anything only in the desktop window | `index.html` (find the feature's ids: buttons are `id="…Button"`, dialogs `<dialog id="…Dialog">`) | Exposing `src/` code to the window: `src/preload.js` |
| The website | Home page: `site/index.html`; other pages: `web/pages.js`; pages made from the docs: `web/docs.js`; the features table (Features page, home page, README, JSON-LD): `web/features.js`; gallery files: `site/gallery/` | Pictures in `site/img/` (not `session.webp`); built and published by `.github/workflows/web.yml` |
| The website's pictures and gallery files | `npm run site-pictures` (`tools/site-pictures.js`): retakes every picture in `site/img` (not `session.webp`) and the gallery (`site/gallery`) from the app as it is; each scene is described in the script | Run it after a change that shows on the website's pictures (a new look, a renamed button), then look at `git diff`; needs `npm install --no-save playwright pdfjs-dist@4.10.38` and `npx playwright install chromium` once |
| Search engines and AI assistants (what the site says about itself) | My Practice page `practice/` and `sitemap.xml`: `web/pages.js` (`PRACTICE_PAGE`, made from `src/practice-catalog.js`; `PRACTICE_GUIDE_PAGE`, `practice-guide.html`, made from `src/practice-help.js`); home page title, description and JSON-LD: `site/index.html`; the web player's title, description and `<noscript>`: `web/build.js` | Only claims checked against the code (`docs/discoverability-audit.md`); keep the JSON-LD matching what the page says; `test/discoverability.test.js`; owner steps in `docs/discoverability-checklist.md` |
| Installers and releases | `package.json` (`build`), `.github/workflows/release.yml` | |

## Tests

- `npm test` runs every file in `test/`. Newer features each have `test/vNNN.test.js` (the version they arrived in): add yours the same way.
- Most of `src/` is pure functions: test them directly.
- For `index.html` and `web/app.html`, tests read the file and check the markup or settings are there (see `test/v452.test.js`).

## When you change what a screen looks like

The **UI review** (`tools/ui-review/`) takes a picture of every screen of the desktop app and of the web player on an iPad and an iPhone, so the interface can be reviewed and compared. After changing a screen:

- if the change is to a screen already in the review, run it again: `npm run ui-review` (or just that app and section: `npm run ui-review -- desktop L`);
- for a new screen, add a step that opens it to `tools/ui-review/desktop.js` and/or `tools/ui-review/web.js`, give it an id and a name in `tools/ui-review/catalog.json`, and use the same id in each app that has it.

`tools/ui-review/README.md` says how.

After changing a My Practice screen, also run `npm run practice-steady` (after `node web/make.js`): it lists anything on the practice screens that jumps or spills over. Don't add to that list. Since 5.10 an exercise's screen is five areas (aim, microphone, picture, panel, tips: see the comment in `web/pr_markup.html`): put a new part in one of them, and keep its room from the moment the exercise opens rather than showing it on Start.

## The website's style

The website (`site/`, made by `web/pages.js` and `web/docs.js`) is a manual and a download page, so it looks like one: functional, not decorative. `npm run site-check` fails a page that breaks the first four rules.

- **Four text sizes:** 28px (the page's heading), 20px (headings in it), 16px (everything else) and 14px (captions, notes, the footer). Nothing that grows with the window (`clamp()`, `vw`).
- **The system font** (`system-ui`, and `ui-monospace` for song text and code); no web fonts.
- **No decoration:** no shadows, gradients, small capital labels above headings, icon tiles, tinted cards or hover lifts. Lines and space separate things.
- **No `<p class="eyebrow">`**, no `f-card`, no `door`.
- **Colour means something:** the teal for links and buttons; a section's colour for its heading or a thin rule; the red for chords. Light and dark both.
- **One column** of text about 70 characters wide; pictures may be wider. A section is a heading, a short paragraph or list, then a picture with a one-line caption.
- **Plain words:** headings say what the section is ("Reading at a gig"), not a slogan. Say what the app does and where to press, as the user guide does.

The **user guide** (`docs/user-guide.md`, the page `user-guide.html`) uses the website's pictures (`site/img/`, made by `npm run site-pictures`). When a screen changes, retake its picture and check the guide's words still match.

## Running the tasks

`docs/how-to/maintenance-tasks.md` says how to run each task (tests, the web build, the website check and pictures, the UI review, the chord library, releases) and when. Keep it up to date when you add or change one.

## Finishing

Say what changed in plain words, what you tested, and anything the owner has to do (commit, tag a release). The owner commits and tags releases himself, unless he asks you to.

## The names we use

One name for each thing, in both apps, the menu, the guide and the website (4.82; `test/v482.test.js` keeps the retired ones out, and checks that every "Tab → Button" in the app and the guide is a real button).

| The thing | We call it | Not |
|---|---|---|
| The whole song on one screen for a group | Session screen | Group screen |
| Songs to read yourself, a page at a time (iPad on a stand) | Music stand | Songbook (that's the PDF of a setlist), page turner, reading view |
| The pictures of chords | Chord diagrams (karaoke's button: Diagrams) | Shapes |
| One way of fingering a chord | A chord shape (Write → Chord shapes) | |
| How chords sit with the words | Layout | Sheet |
| Back to the beginning | Restart | From the start |
| The big copy for a gig | Stage copy | Stage chord sheet |
| Beats in a bar | Time | Time signature |
| Save under another name | Save as new | Save new, Save as new song |
| Older saves of a song | Earlier versions | Versions |
| Bring a sheet in from the web | Paste from a website | Paste from web, Paste a chord sheet |
| Chords above the words, moved into them | Tidy chords | Tidy chords above words |
| Showing the words and chords to change them (a song opens as the sheet) | Edit words & chords; Done goes back | Edit mode, Edit lyrics, the editor (in the app's words) |
| The home screen's two tabs; the songs shown as cards or rows | Songs, My Practice; Tiles, List | Library tab, Practice tab; Cards, Grid |
| The guide to what you can type in a song (WRITING.md, guide.html, F1 in the app) | How to write songs (the button: How to write) | the song guide, the writing guide |
| How to use the app (docs/user-guide.md, docs/user-guide-phone.md) | the user guide; the guide for phones and tablets | the manual, the help |
| Files out of the desktop app | Export | |
| Files out of the web player | Download | |

Ribbon buttons have no "…"; menu items and ordinary buttons that ask something first do. A dialog that only shows something ends with Close; one that changes something, with Cancel and a button named for what it does.
