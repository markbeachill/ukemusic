# ukemusic 5.0.0: code, UI and website review

Reviewed 1 December 2026, against main at 4.99.28 (commit 438889a). Findings 1 to 8 were fixed for 5.0.0 (see What was done, at the end); 9 to 12 are left for later.

## What was checked

- **Code:** `npm test` (902 checks, all pass); `npm audit`; `npm outdated`; a read of the 4.99.28 song-settings move (`src/song-header.js`, `moveSettingsToText` in `src/song-library.js`); escaping of song text on the sheet (tried HTML in titles, headings, chords and words: all escaped); window and link safety in `main.js`; tests that exist but aren't run (only `v428`, which is retired on purpose); GitHub's open issues (none) and recent Actions runs (all green).
- **UI:** a full `npm run ui-review` in the cloud: desktop 98, iPad 67 and iPhone 60 pictures. I looked at a sample of them closely, and checked the items still open in `docs/ui-improvements.md`.
- **Website:** `npm run site-check` (all 24 pages pass); every page loaded at phone width to look for broken pictures and sideways scrolling; the download section and the v4.99.28 release files; the wording, checked against the current app.

## Must fix before 5.0.0 (recommended)

1. **The Mac download instructions are out of date** (website, download section). The page says "right-click it and choose Open". On macOS 15 (Sequoia) and later, that no longer opens an app that isn't signed: you have to go to System Settings → Privacy & Security → Open Anyway. On Apple silicon, an unsigned download can also say it's "damaged". This needs checking on a real Mac, then rewording. Mac users who can't open the app are the most likely to give up.
2. **The guide's pictures need retaking**, including the Song tab picture (`site/img/guide/desktop-S10.jpg`), and the session setlist picture. My review run already shows the new label "The song's strum", so retaking them will fix it. On your PC this means `npm run ui-review -- desktop`, then `npm run guide-pictures` and `npm run site-pictures`. The picture tool now allows for Windows display scaling (on branch `prepare-5.0.0`).
3. **A `{time: 3/4}` line in the middle of a song is treated as the whole song's time.** This is how ChordPro (and AI chats) often write a time change. `readSongHeader` takes the first `{time}` line anywhere in the music, the line isn't shown on the sheet, and the Time box rewrites that mid-song line. The fix is to read and write `{time}` and `{tempo}` only in the song's head (before the first words or heading), and to treat a later `{time}` as a time change.
4. **Update the packages.** A build-only package has a critical advisory (`cross-spawn`, command injection on Windows through batch files). It's used by electron-builder when it makes the installers, not by the app itself, and `npm audit fix` clears it. Electron 45.2.3 → 45.5.0 is a patch update with security fixes.

## Worth fixing for 5.0.0

5. **The UI review tool can't reach 7 iPhone screens** (P4 Session screen, A1–A4 and A7 Strum or pick, P6). On a phone those buttons are moved into the extras row, and the review's steps don't open it first. Without this fix the iPhone review isn't complete.
6. **Delete three merged branches** on GitHub: `claude/project-thread-mz5b6n`, `docs-song-settings-in-text` and `song-settings-in-text`.
7. **The user guide scrolls sideways on the smallest phones.** At 320 px wide, the table "You know / Now playing / Press / What you get" is 29 px too wide.
8. **UI review leftovers** (`docs/ui-improvements.md`, "Not done"): greyed buttons don't say why (A4); the desktop at 1024 wide gets a sideways scrollbar (E4); tooltips are long (D1); there's no "open a song and press Play" for a first visit (D5).

## Later, or only if you want them

9. **The Song tab shows the song's strum twice**: the menu "As written ↓>·↓↑↓↑" and the text "As written: D>-DUDU" next to Build a strum.
10. **The web player's offline copy gets a new version number every time it's built**, even when the code is the same (two builds of the same code gave `4.99.28-4c69bb5d24` and `-fce5c6e1f1`). Phones may then download everything again after each website update. Worth a look.
11. **Dropbox on phones and tablets asks for a Dropbox "app key"** from dropbox.com/developers. That's a big hurdle for most players, and a bigger job to fix.
12. **A new-version notice in the desktop app.** The app never says a newer version is out (see the question in the thread).

## Done before the review

- `tools/site-pictures.js`: the Session screen picture allows for a window a pixel off size (Windows display scaling).
- `HANDOVER.md`: its header now says 4.99.28 and points to AGENTS.md, the version table, the changelog and the maintenance tasks, with the old sections marked as history.

## What was done for 5.0.0

| # | Outcome |
|---|---|
| 1 | The download section says how to open the app on macOS 15 and later (Open Anyway), and what to do if it says it's damaged (`xattr -cr`). Still worth a try on a real Mac. |
| 2 | Pictures retaken on the owner's PC after the changes (`npm run ui-review -- desktop`, `npm run guide-pictures`, `npm run site-pictures`). |
| 3 | `{tempo}` and `{time}` are read and written only in the song's head; a later `{time: 3/4}` is a time change, parsed as `{3/4}` (test/v500). |
| 4 | Electron 45.5.0; `npm audit fix` (cross-spawn 7.1.2); `npm audit` finds nothing. |
| 5 | `tools/ui-review/web.js` opens the phone's ⋯ row first (`extra()`); all 67 iPhone screens are taken. |
| 6 | The three merged branches are deleted from the owner's PC (the cloud can't delete branches). |
| 7 | No change: on a closer look the table scrolls inside its own box (`.doc table { display: block; overflow-x: auto }`) and the page itself doesn't scroll sideways at 320, 360, 375 or 390 wide. |
| 8 | A4: `data-why-disabled` tooltips, and Tab in steps says when the song has no tab. E4: a tab folds its groups when it's shown (the Picking tab at 1024 wide went off the side); the rest of E4 (the song's tabs wrapping, a sideways scrollbar) no longer happens at 1024 wide. D1: the 81 ribbon tooltips over 80 characters are shortened (the style sets' descriptions, shown on their menu's choices, are as they were). D5: the first-visit line in both apps. |
