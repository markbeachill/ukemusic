# My Practice, and feedback the app can hear

*A design note, 3 December 2026. A plan with sketches for review: nothing here is built yet. The sketches are rough layouts with made-up example data. It follows on from section 11 of [How ukemusic helps you learn a song](learning-a-song.md#11-what-learn-faster-perform-better-adds-december-2026) (the gaps against Gebrian's* Learn Faster, Perform Better *and whether the app can hear a strum pattern).*

## Summary

- **Free Practice's home becomes My Practice**, one full screen with three parts: **My routine** (one list you choose), **Songs I'm working on** (each song's plan, which you can edit) and **History** (what you did, and how it's going).
- **You choose; the app suggests.** "Today's practice" goes. Its picks, and new ones such as your slowest change, come up as suggestions you add or wave away.
- **A song's Practise jumps to My Practice** with that song's plan open, plays it, and takes you back to the song when you've finished.
- **A new exercise, Changes on the beat:** one strum on beat 1, change, strum on the next beat 1, to a tempo. It's the step after One-minute changes: the change has to land in time, not just fast.
- **Feedback in six steps**, starting with whether each strum lands on the beat. Steps 1 to 3 together let the app tell you "that was clean" instead of you pressing a button.

**The tick, as read here:** a tick switches an item on or off, and **▶ Play my routine** plays the ticked items one after another, top to bottom. Unticked items stay in the list for another day. Finishing an item doesn't untick it: it gets a separate "done 09:12" mark for today, and the run moves on.

## A. My Practice

Today the Free Practice home shows Today's practice (three exercises the app picks: the Getting started path, then whatever you've left longest; `suggest()` in `src/practice-plan.js`), your week, recent exercises, songs you've practised, Getting started, and every exercise. Saved routines are hidden in the Routines category. That's a lot of the app's choosing, and your own routines are the hardest thing to find.

| Now | Proposed |
|---|---|
| Today's practice: three exercises the app picks | **My routine**: one list you build; ticked items play in order |
| Two named routines (10-minute daily, 5 minutes before playing) under a category | Merged into My routine, unticked, so nothing you made is lost |
| Practise a song: the last six songs' plans, as shortcuts | **Songs I'm working on**: each plan editable, with its own history; a song can also be one item in the routine |
| Your week (seven bars) and a line of progress per card | **History**: every session kept, by day and by exercise, with a trend |
| Open any exercise from All exercises | The same, as **Try it out**: it doesn't change your routine, and at the end offers "Add to my routine with these settings" |
| Getting started path | Stays. A new player's routine starts filled with its first steps |

### Sketch 1: on a PC (1280 × 720 window)

![My Practice on a PC: the routine list on the left, songs and history on the right](img/my-practice/home-pc.png)

The routine is the main thing, on the left; songs and a short history on the right, the full history one click away. It fits a 1280 × 720 window without scrolling with up to about eight routine items; a longer list scrolls inside its own box.

### Sketch 2: on a phone

| Routine | Songs | History |
|---|---|---|
| ![Phone, Routine tab](img/my-practice/home-phone-routine.png) | ![Phone, Songs tab with a plan open](img/my-practice/home-phone-songs.png) | ![Phone, History tab](img/my-practice/home-phone-history.png) |

On a phone the three parts are tabs, so each fits without scrolling the page. The play button is fixed at the bottom, as the exercise screen's Start already is.

### How the routine works

- **One list.** Each item is an exercise with its own settings and length, or a whole song's plan.
- **The tick** puts it in the run. **▶ Play my routine** plays the ticked items in list order, with the run bar routines already have (Skip, End). The button says how long the ticked items take.
- **Done today** is separate: a mark with the time, cleared tomorrow. Stop half way and Play carries on from the first ticked item not done today.
- **At the end** a short summary: what you played, any new bests, any suggestion that came out of it.
- **Changing an item:** click it to open the exercise with its settings; "Save to my routine" keeps the change. Opening an exercise from All exercises is trying it out and never changes the routine.

### Suggestions, not choices

At most one or two at a time, each with its reason; "Not now" hides one for a week. Sources: your slowest change (One-minute scores, song plans); an item not played for a fortnight (what Today's practice did); the next Getting started step; a song's trouble spots; and, once the app can hear it, "Clean five times in a row at 74. Move it to 78?"

### Sketch 3: from a song to its practice and back

![Song, Learn, Practise opens My Practice on the song's plan, plays it, then Back to the song](img/my-practice/song-flow.png)

One home for practice means one history: a song practised from the song or from My Practice is the same plan with the same record.

### History

The app keeps totals today (time per exercise and per day, best and last tempo, the last 30 one-minute scores), not sessions. The plan adds a session log to `practice.json`: one short entry per exercise played (date and time, exercise and settings, minutes, tempo, result). A year of daily practice is about 2,000 entries, well under 200 KB. Views: by day, and by exercise or song with a chart of best tempo or score over time, kept apart by settings as contexts already are. The file stays where it is (the songs folder on a PC, the device in the web player); Dropbox doesn't carry it yet, so a phone and a PC have separate histories.

### New exercise: Changes on the beat

One strum on beat 1, change during the rest of the bar, strum the new chord on the next beat 1, at a tempo you set. One-minute changes asks "how fast?"; this asks "in time?".

- **A ladder:** change every bar, then every 2 beats, then every beat; each rung keeps its own best tempo.
- **The click** plays on beats 2, 3 and 4 by default, so your strum is the only sound on 1. That helps you hear yourself and helps the microphone. A setting puts it back.
- **With the microphone:** each strum gets a dot on a beat lane (early, on time, late) and the chord heard. Without it: "✓ That was clean" as now.
- Built on Chord switching (mode `change`, the same chord pickers and partners). Song plans use it for "on the beat" steps, after the one-minute step.

### Sketch 4: Changes on the beat in a routine run

![Changes on the beat on a PC, with the run bar, a beat lane of early, on-time and late strums, and clean in a row](img/my-practice/beat-pc.png)

![The same on a phone](img/my-practice/beat-phone.png)

The lane, the clean-in-a-row marks and the advice line replace One-minute changes' big count, and fit the 1280 × 720 window and the phone, as 5.0's "every exercise fits the screen" requires.

### What it means in the code

- `src/practice-plan.js`: `suggest()` becomes the source of suggestion cards. New pure functions: run order, done today, suggestions with reasons.
- `src/practice-progress.js`: a `myRoutine` list (items with `on`, settings, minutes, or a song plan) and a session `log`. On first open the old `routines` are merged in, unticked; nothing is deleted, so an older version still reads the file.
- `src/song-practice.js`: plans gain per-step ticks; "on the beat" steps use the new exercise.
- `src/practice-catalog.js`: the new exercise.
- Screens: `web/pr_markup.html`, `pr_css.css`, `pr_js.js`, then `node tools/sync-practice.js --from-web` (AGENTS.md rule 4). The song's Practise in `index.html` and `web/app.html` opens My Practice on the song and returns.
- The name "Free Practice" is on the website, in the guides and in the tour, so a rename reaches those too.

## B. Better feedback, step by step

**What the app hears today** (5.1, `prEarStart` in `web/pr_js.js`, `src/chord-ear.js`): every 20 ms it measures the microphone's loudness over the last 1,024 samples (about 21 ms). A jump to 1.8 times the last reading, well above the room, is a strum, at most one every 0.28 s. 0.2 s later it takes a long look at the sound (8,192 samples, about 0.17 s), finds the notes and matches them with the chords it's listening for; `checkStrum` says which string may be muted or extra. A strum's time is the browser's clock when the 20 ms check ran, not the audio's own clock.

So it knows roughly when, and which chord. It can't yet time a strum to a few milliseconds, know how late the microphone and speakers are, or hear strokes closer than 0.28 s apart. Each step fixes one of these and is useful by itself.

1. **Strum timing against the click** (medium). Early, on time or late for each single strum, as on the lane in Sketch 4.
   - *Built on:* the strum detector as it is; 0.28 s is plenty for one strum a bar.
   - *Needs:* strums stamped with the audio context's clock and compared with when the click was scheduled; a check every 5 ms on a short window instead of every 20 ms on 21 ms (or timing is only good to about ±20 ms); a one-off **"strum along" check** per device (a muted chuck along with eight clicks; the average gap is this device's delay, tens of ms on a PC, 200 ms or more with Bluetooth). The check has to come here, not at step 4: without it every strum looks late. And the click kept off beat 1, or headphones, so the app doesn't time its own click.
   - *Limits:* "on time" starts generous (±60 ms) and narrows. A room with other players is out of scope.
2. **"Clean" measured, not pressed** (small). Right chord (`identify`), in the on-time band (step 1), no muted or extra string (`checkStrum`). A strum the app couldn't place is a grey ring: it neither counts nor breaks a run. The manual button stays for when the mic is off.
3. **Clean in a row, tempo up and partly back** (small). Five clean in a row (settable) moves the tempo; instead of `logClean`'s +5 every time, up and partly back, as in Gebrian's interleaved clicking up: 60, 64, 62, 66, 64, 68. Needs a pure tempo-step function and the history log. *Steps 1 to 3 could ship as one release.*
4. **Strum rhythm on an eighth-note grid** (large). Which of the eight slots of a pattern such as D-DU-UDU you played, missed or added, and drift over the bars; missing strokes tell most patterns apart without knowing direction.
   - *Needs:* an onset detector that runs on every block of audio (an AudioWorklet, spectral flux) with about 70 ms between strokes (the current 0.28 s misses eighth notes above about 107 bpm); a set of recorded strums made for the purpose, to tune it; the delay check repeated with the pattern.
   - *Limits:* light up-strokes on a quiet uke across a room may be missed: say "couldn't hear", not "missed", when the level is low.
5. **Accents and chucks** (medium). Each stroke's loudness against the others in the bar; a chuck is a stroke with a sharp start, almost no notes (a flat chroma) and a fast decay.
6. **Down or up, as a hint only** (large, uncertain). The one direct clue is the order strings sound in, a few ms apart, and on a re-entrant uke not even that runs low to high. If done at all, a hint over several bars ("your up-strokes sound like downs"), never a mark against one stroke.

### A possible order of releases

| Release | What |
|---|---|
| 5.3 | My Practice (routine, songs, history log, suggestions, try it out), Song → Practise and back, Changes on the beat with the chord heard and "✓ That was clean" |
| 5.4 | Feedback steps 1 to 3 |
| 5.5 | Steps 4 and 5 (also gives Learn its missing rhythm test) |
| Later | Step 6 if tests say it's reliable; history carried by Dropbox |

## Open decisions

1. **What the tick means.** On or off for the run, with a separate "done today" mark? *Recommend: yes, as sketched.*
2. **The name.** Rename the "Free Practice" tab to "My Practice" (tab, website, guides, tour), or keep Free Practice for the catalogue? *Recommend: rename the tab; keep "All exercises" as the catalogue.*
3. **The two old named routines.** Merge unticked, or drop? *Recommend: merge unticked.*
4. **Songs in the routine.** A song's plan as one routine item, or songs only in their own section? *Recommend: one item.*
5. **Phone layout.** Tabs or one long page? *Recommend: tabs, in line with the no-scroll work.*
6. **Changes on the beat's click.** No click on beat 1 by default? *Recommend: yes, with a setting.*
7. **The timing delay check.** Offered the first time Listen is switched on, or only from Settings? *Recommend: offered the first time, kept per device, redo from Settings.*
8. **Scope of 5.3.** My Practice and the new exercise first, feedback after? *Recommend: yes.*

## References

- Gebrian, M. (2024). *Learn Faster, Perform Better: A Musician's Guide to the Neuroscience of Practicing*. Oxford University Press.
- Ericsson, K. A., Krampe, R. T., & Tesch-Römer, C. (1993). The role of deliberate practice in the acquisition of expert performance. *Psychological Review*, 100(3), 363–406.
