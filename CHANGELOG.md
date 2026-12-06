# Changelog

Dates come from Git tags where available, or from when the entry first appears in Git. “By” marks older entries already present when the project was imported.

## v5.13.6 · Set up your microphone and find writing help

*6 Dec 2026*

- **Setup mic** on My Practice home opens the chord listener and timing check.
- **Guide** beside Library opens the online user guide. **Help → ukemusic website** opens the site.
- **Write → AI Helper** opens the current song’s AI tools. Undo and Redo take less room, and the ribbon’s group names are easier to read.
- The writing guides show where to bring back an AI reply, and What’s new shows a date for each version.

## v5.13.5 · Bring in a song and practise its hard changes

*5 Dec 2026*

- **Practise this song** now sits beside Learn in both apps. Open the practice plan, drill its chord shapes, or pick any change from the hardest-first list.
- On desktop, **Song → Suggest** under Written key explains the key guess. Learn explains how to try another key, and Picking separates how the song starts from where a pattern changes.
- Show or hide the common chord diagrams for one song, or follow the all-songs default.
- The website makes Adding songs easier to find and explains AI Helper in the apps. Both user guides have a section list on the left on wide screens.

## v5.13.4 · Minor updates: easier to close help and find your place on the website

*5 Dec 2026*

- **Close** stays at the top of About and the long help windows while you read.
- The website menu stays visible while you scroll. On a phone it fits behind **Menu**. Pages start with a short introduction, with **On this page** links where there are several sections to find.

## v5.13.3 · Minor updates: bring back Notes from an AI chat

*5 Dec 2026*

- **Bring back the answer** now picks up **Notes** and **Practice notes** from a pasted reply. The AI Helper prompt asks for a separate notes.txt block when you request an update. You can check the Notes before keeping them with the song.

## v5.13.2 · Minor updates: safer saves and imports, fixes for playback and practice

*5 Dec 2026*

- Songs keep separate Earlier versions even when you save twice in one minute. A failed desktop save leaves the original file in place. Closing the app waits for Notes to save.
- The web player keeps older browser songs until they have been copied to the new storage. Imports pick up changes to saved settings and keep different song titles that happen to have similar names. Dropbox retries an archive that failed.
- A rename that changes only capital letters keeps the setlist. ChordPro folder imports use a fresh name if a setlist already has that name. The web Session screen keeps each song in its chosen key, with its capo and instrument.
- Stop cancels playback that is still starting, and timed tab uses the Time written on the tab. Changing key also moves chords with uncommon spellings. Paste from a website keeps lines of words that start with a section name, and AI Helper keeps dollar signs in the source text.
- New Pick sheets stay current, and a Stage PDF keeps a part together when a split would leave a single line or a blank page. My strums tells you when it is full.
- My Practice keeps unreadable progress files for recovery, includes sessions from both devices in its totals, and shows zero scores in trends.

## v5.13.1 · Minor updates: song titles have room on the tiles

*5 Dec 2026*

- **Song titles get the whole width of a tile.** On the Songs screen's tiles, **Practise** and **⋯** sat beside the title, so titles wrapped early, and a title with a **Starter song** badge was cut short ("C…"). Now the title is at the top on its own, the badges and tags sit near the bottom, and **Practise** and **⋯** are at the bottom right of every tile, in line from tile to tile.
- **"Also in G"** is on the artist line on a tile. The list view is as it was.

## v5.13.0 · AI Helper: clearer choices, and the AI chat buttons leave the Export tab

*5 Dec 2026*

- **The AI chat buttons are only on the AI Helper tab now.** The Export tab's **AI chat** group (Copy for AI chat, AI chat zip, Bring back) did the same as the song's **AI Helper** tab, which also says what the song is missing and answers the AI's questions for you. Helping with the song is writing, not exporting, so it's all on the AI Helper tab: copy the prompt with the song, save the song as a zip, and **Bring back the answer**.
- **Choose the jobs** (it was **Pick checks**): tick Timing, Parts, Chords, Strums or Practice notes. "Pick" sounded like fingerpicking, and not all of them are checks.
- **"Check by ear" is gone.** It sounded as if the AI listens to the song; it can't. Every answer now ends with a list of **what the AI changed or guessed**, so you can play along and check those spots yourself. It's no longer something you can untick, and the AI prompt's menu calls it "6. What you changed or guessed".
- **Choose the jobs with nothing ticked** no longer makes the chat ask again: it puts the song in ukemusic's format and lists what it changed or guessed.
- **Web player:** Edit → Help from an AI chat is shorter: **Copy: fill in what's missing**, **Copy: full review** and **Copy: let the chat ask** (in place of two buttons that did the same), the zip, Bring back, and **Copy prompt: tidy a sheet** at the end.

## v5.12.0 · Stage PDFs on 1 or 2 pages fill the page, with plain words and bold chords

*4 Dec 2026*

- **Bigger text when there's room.** **Stage PDF, 2 pages** and **Stage PDF, 1 page** used to stop at your Stage text size, even with half a page left over. They now make the text bigger (up to 30 pt) while every line still fits on one line, so a short song reads from further away.
- **Down to the bottom margin.** Whatever room is still left is shared out between the lines, so the song reaches the foot of the page instead of stopping part-way down. On 2 pages the parts move over to the second page as the first opens out. The margins stay as they were.
- **Plain words, bold chords.** On these two copies the words are now in ordinary type and only the chords are bold, so the chords stand out and the words are easier to read when the text is small. The Heavy Stage format keeps its all-bold look.
- **Fixed: a song with hidden blank lines came out tiny on 1 page.** Once the gaps were closed up, blank lines near the top of a song were measured as if they took most of a page, so a song that fitted easily (Baby Love, say) was printed at the smallest size with a third of the page empty. They now take no room.
- **Long parts can break across columns and pages.** A part longer than about a third of a page (common in a song with few headings) now starts in the room left at the foot of a column and goes on in the next, instead of leaving that room empty. Short parts still keep together.
- **The strum box stays on one line.** With the bigger text, a strum box wider than the page is made a little smaller to fit, rather than breaking onto two lines.

## v5.11.0 · A clearer song plan editor, and the microphone's timing check keeps still

*4 Dec 2026*

- **Start again is at the top.** On a song's plan (**Edit** on its page in My Practice, or the song's Practice tab), **↺ Start again with automatic choices** now sits beside **Practise this plan**, instead of at the foot of the page.
- **Steps or Text.** Two buttons at the top switch between the steps as rows and the plan as text. How to write a plan as text (each step word, the speed, notes, **Then:**) shows only with the text, under its own heading, and the text stands out in a box of its own.
- **Speed, not "at".** Each step's speed box is labelled **Speed**, with "bpm or %" beside it. On a change step it says that a speed makes it changes to a beat.
- **+ Add step offers what's useful.** A change the plan already practises isn't offered again. When the plan already has **Hard changes**, another says it's the next two hardest (which is what it gives). Sections with the same chords are one choice ("Verse 1, same chords as Verse 2, Verse 3 and 2 more"). The step you add lights up for a moment, so you can see where it went.
- **The microphone's timing check doesn't move anything.** The first time you press Start in a strum exercise with the microphone ticked, the 20-second timing check came up in the middle of the screen and pushed the rest down; on a phone the page also scrolled, so the aim at the top went out of sight. It now opens over the stage (on a phone, at the foot of the screen), and closing it moves nothing.
- **On a phone, where you are stays on the screen.** With the microphone on, a strum exercise's "where you are" line sat below the bottom of a phone's screen. It now comes straight under the beat, above what the microphone heard. In the 12-bar blues the chord diagrams are smaller on a phone for the same reason.
- **A song's plan editor fits a phone.** A long **+ Add step** choice made the whole page wider than the screen.
- **The check finds it.** `npm run practice-steady` now also presses Start once with no timing kept, so it sees the timing check, and reports the aim or the microphone switch going away while playing. `npm run practice-fit` now has a working microphone, which is how it found the phone problem above.

## v5.10.1 · Chord diagrams keep still, and how Hard changes picks its pairs

*4 Dec 2026*

- **Chord diagrams are all one size.** In My Practice a chord that needs four frets (B on a ukulele, say) drew a taller diagram than one that needs three (C), so the tips and everything under the diagram moved down and back as the chords changed, in the shape drill and wherever a diagram changes while you play. Every diagram on the practice screens is now four frets high. When there's no next chord, or the chord is N.C., the diagram's room is kept, empty, so nothing moves.
- **The check plays awkward chords.** `npm run practice-steady` now plays C, B, E7 and Bb in the shape drill, quickly enough to see all four, and counts a chord diagram that changes size as a jump.
- **How a song's plan picks its hard changes.** The user guide and *How ukemusic helps you learn a song* now say how **Hard changes 2** chooses its pairs (the finger-movement score, ties to the change played more often), why one line shows two names, and how to pick a pair yourself (**Change Am to F**). The gaps found so far are listed there too: the rule's reasons aren't shown, the Songs tab's copy of a plan goes stale after a capo or chord change, and a Hard changes line's minutes do nothing.

## v5.10.0 · My Practice keeps still: one layout for every exercise

*4 Dec 2026*

- **Nothing jumps when you press Start.** Every exercise now has the same five parts, in the same order: the aim, the microphone, the picture (the chords, the fretboard, the 12 bars or the count), the beat with where you are, and the tips. Each part keeps its size from the moment the exercise opens, so pressing Start, playing and Stop change what's shown, not where it is. Before, the aim shrank, the key to the dots vanished and what the microphone heard pushed everything down.
- **Noodling keeps its shape.** Noodling, the scales, picking and the finger exercises had no layout of their own, so their strum boxes floated to one side. They now use the same layout as everything else: the fretboard on top, the strum and the beat centred under it.
- **Saving to your routine doesn't move anything.** **+ Add to my routine** and **Save these settings to my routine** change the words in the note, not its size, so the chords and strum boxes stay put.
- **A song's Edit and Done are in the same place.** On a song's page in My Practice, **Edit** turns into **Done** where it was, and the steps turn into the editor below it.
- **Nothing cut off.** On a phone an exercise's name goes onto two lines instead of ending in "…". The progression and the backing have their key on a line of their own ("in C"), so a long name like "I–V–vi–IV (the pop progression)" fits. Start and Stop sit under a line at the foot of the settings.
- The new check (`npm run practice-steady`) now finds no screen that jumps or spills over.

## v5.9.0 · A check that the practice screens keep still

*4 Dec 2026*

- **A check for jumping and spilling over.** A new check opens every My Practice exercise at a PC window's size and an iPhone's, presses Start and watches for six seconds. It notes any part of the screen that moves, anything cut off or wider than the screen, and what moves when you press **+ Add to my routine** or **Save these settings to my routine**. It also switches the home screen's tabs and opens a song's page with **Edit** and **Done**. Run it with `npm run practice-steady`.
- **Steadiness in the UI review.** The UI review measures the same with the iPad and iPhone pictures, and its page has a new **Steadiness** view: each screen in green when it keeps still and fits, or in red with what moved and by how much.
- Nothing on the screens has changed yet: this is the starting point for making every practice screen keep still.

## v5.8.3 · Minor updates: My Practice's tabs line up, and a song's page is simpler

*4 Dec 2026*

- **Every My Practice tab is the same width.** Today, Songs and History were narrower than the tabs above them, and only Exercises lined up. All four now fill the width of the tabs. On a phone, those three no longer poke past the edge of the screen.
- **A song's page has one button for the song.** **← Song practice** has gone: press **Songs** at the top to go back to the list. The song's button now sits beside its title. It says **Back to the song** when you came from that song, and **Open the song** when you came from the list.
- **Open the song works for the songs that come with the web player.** On a song's page in My Practice, the song button for one of the web player's own songs (Amazing Grace, say) said the song wasn't on this device any more. It now opens the song.

## v5.8.2 · Minor updates: windows over My Practice can be clicked again

*4 Dec 2026*

- **About, Settings and the rest work over My Practice.** With My Practice open, a window opened on top of it (Help → About from the menu, Settings, Learn, the strum builder, a chord's help and so on) showed but took no clicks and no keys, so the app looked frozen and had to be closed. Every such window now works, in the desktop app and the web player.
- **About opens more than once.** In the desktop app, About (Help → About, or Settings → About ukemusic) opened the first time only; after you'd closed it once it didn't open again until you restarted the app.

## v5.8.1 · Minor updates: How it works can be clicked again, and My Practice tidied

*4 Dec 2026*

- **How it works works on the web again.** In the web player, opening My Practice from its tab left the How it works slides on screen but not clickable (Next, Back and Close did nothing, so the first-visit slides could only be closed by reloading). The slides, and the Ask dialog, now stay clickable. The desktop app wasn't affected.
- **The slides say what My Practice does now.** The tour no longer says the app can't hear you: with the microphone ticked, One-minute changes, Changes on the beat and the strumming exercises listen, and That was clean is for the rest. It mentions the Songs tab, and that your practice goes with Dropbox. The website's My Practice guide says the same.
- **No more green circles.** An exercise you'd played cleanly turned into a big green circle on Exercises (its card borrowed the That was clean button's style). Cards stay square, with ✓ Clean in the corner.
- **← says where it goes.** In an exercise, the button top left said "All exercises" even when you'd come from a song. It now names where it goes back to: the song's page, Today, Exercises, Songs or History.
- **Getting started keeps its numbers.** A done step showed only a tick in its circle (7 became ✓); now the number stays, filled in, with a small tick in the corner.
- **Tidier My Practice.** The kinds of exercise are a grid of equal buttons, not pills of seven widths. The Songs tab says just "Songs" (it said "Songs 7"). In the web player the bar under the tabs no longer says My Practice a second time. One-minute changes has a square picture (two chords and a timer) like the others.

## v5.8.0 · A page for each song in My Practice: skip a step, play just one, edit in place

*4 Dec 2026*

- **Songs is a list, and each song has its own page.** Tap a song in My Practice → **Songs** to open its page: its steps, one under another, with **▶ Practise all** at the top. A song's **Practise** (beside it in the song list, **Learn → Practise this song**, or its **Practice** tab) goes straight to this page.
- **Skip a step, or play just one.** Each step has a switch: switch it off and **Practise all** leaves it out, this time and next time. **▶** on a step plays just that step, then comes back to the page.
- **Two ways back.** **← Song practice** goes back to the list of songs; **Back to the song** closes My Practice on that song, in the key you practise it in. A run, a single step or **End plan** all come back to the song's page.
- **Edit on the same page.** **Edit** turns the page into the plan editor (minutes, tempos, notes, move, remove, **+ Add step**, **Edit as text**, **Start again from the song**); **Done** saves and shows the new steps. The separate editor box is gone. **Remove this song** is at the foot of Edit, away from the play buttons.
- **Buttons that match.** My Practice's home uses one button style and one height (taller on a phone), with one filled button for the main thing to do (**Practise all**, **Play my routine**, **Done**).

## v5.7.0 · AI Helper fills in what a song is missing, and the Stage PDF on 1 page or 2

*4 Dec 2026*

- **AI Helper, a new tab beside the song** (desktop; in the web player, Edit → Help from an AI chat). It shows what the song is missing for playing along: a strum, a tempo, the time, or chord lengths (when every chord just plays one bar). Choose what the AI chat should do: **Fill in what's missing** (and nothing else), a **Full review**, or **Pick checks**. **Copy the prompt with the song** puts it all on the clipboard to paste into Claude, ChatGPT or Gemini; then **Bring back the answer** shows what would change before anything does.
- **One prompt for getting a song right.** The ready-to-practise prompt now takes in the owner's SongFix review: its menu starts with **F. Fill in what's missing** and **A. All of them**, a full review that first gives a lettered table of changes, each marked VERIFIED, INFERRED, PROPOSED or UNRESOLVED, and changes only what you say yes to. The full review also checks the holds between parts, the same fix in every verse, the tempo and the first note sung. The chat can answer with the whole song or an edit list, and Bring back reads both. **Tidy a sheet** is unchanged.
- **The AI chat zip is the song's files only.** The prompt isn't inside it any more: saving the zip copies the prompt for it, to paste into the chat with the zip attached (web player: **Copy the prompt for the zip**).
- **Stage PDF, 1 page and Stage PDF, 2 pages** (Export; they replace the Two-page Stage PDF). **2 pages** is the biggest text that fits on two pages or fewer; it no longer squeezes a song onto one page with smaller text. **1 page** always fits the song on one page. In turn it closes the gaps, goes to two columns, prints a repeated chorus once, puts the chords in the words, makes the chord diagrams smaller, and puts the part names in the margin. If that still isn't enough, it makes the text smaller and the export says so ("the text is small, 8.5 pt"). The ribbon group is now **Export → Stage on 1 or 2 pages**.

## v5.6.0 · My Practice in four tabs, exercises you add from a catalogue, songs from where songs are

*3 Dec 2026*

- **Four tabs, the same on a computer and a phone:** **Today** (your routine), **Exercises**, **Songs** and **History**. Each tab shows one thing; nothing hangs underneath it, and the tabs stay at the top as you scroll. It opens on Today.
- **Exercises is a catalogue.** Every exercise, by kind, with its picture and a line on what it's for. **Getting started** is the first kind until you've done it. **+ Add** puts an exercise in your routine, and you can add the same one again with other settings: One-minute changes for Am → F and again for C → G7, say. Each card says how many are in your routine (**✓ In my routine ×2**). **Add and set it up…** adds it and opens it, to choose its chords and tempo. The long **+ Add an exercise** list is gone: that button now opens the Exercises tab.
- **Songs come from where songs are.** **Practise** beside each song in the song list (and in its ⋯ menu on the desktop) puts it in My Practice with its steps, like **Learn → Practise this song**. The **+ Add a song** list is gone: that button opens the Songs tab, which says how to add one when it's empty.
- **A song's steps are changed in My Practice.** **Change steps** on a song's card opens the plan editor (minutes, tempos, notes, + Add step, Edit as text) over My Practice, and **Done** comes back to the card with the new steps. The song's own **Practice** tab (beside Notes on the desktop, under Edit on the web) now opens My Practice on that song, rather than the older plan screen inside the song. This was why a song's Practise seemed to live in the old screens.
- **Keep your practice safe** is in History; **How My Practice works**, the guide to print and the chord listener test are at the foot of Exercises.

## v5.5.0 · The strumming exercises hear your strum: every stroke, played, missed or added

*3 Dec 2026*

- **Every stroke heard.** In the Strumming & rhythm exercises, with **🎤 Use the microphone** ticked, a new listener hears each stroke as it happens, down to about 70 ms apart (eighths at any tempo you'd strum, sixteenths up to about 100 bpm). It runs on every block of sound in the background, so nothing is missed while the screen is busy.
- **The bar, stroke by stroke.** Under the strum, the last two bars are drawn as eighths (or sixteenths): **green** played, **red dashed** missed, **orange** added, **grey dashed** couldn't hear (a light up-stroke on a quiet uke). Hover a stroke for how early or late it was. A line says how many of the bar's strokes you played and whether you're ahead or behind.
- **Accents and chucks.** An accented stroke (`>`) should stand out from the others in its bar; a chuck (`X`) should die away at once. When they don't, the stroke turns amber and a tip says what to try.
- **A tip when something keeps happening:** the same up-stroke missed, dragging or rushing, accents that don't stand out, chucks that still ring.
- **The app plays the click, you play the strum.** While it listens, the app's own strum is quiet (Learn a strum's Listen bars still play), so the microphone hears only you. It hears the click in the count-in and leaves it out. With headphones, **Play the strum too while it listens** brings the app's strum back.
- It can't tell a down-stroke from an up by ear yet (step 6 of the plan, and maybe never reliably): it hears which strokes you play, when, and how loud.
- The 20-second timing check from 5.4 now comes before the strumming exercises too, the first time on a device.
- The microphone tick box says "it hears what you play".

## v5.4.0 · Changes on the beat hears whether you're in time, and My Practice goes with Dropbox

*3 Dec 2026*

- **In time, heard.** In **Changes on the beat**, with the microphone on, each strum is a dot on a lane: early, on time or late, and by how many milliseconds. The app times the start of the strum to a millisecond or two, on the music's own clock.
- **A 20-second timing check, once a device.** Every device hears a little late (Bluetooth most of all), so the first time you press Start with the microphone on, the app asks you to chuck on six silent beats. It keeps the answer on that device; **Check the microphone's timing again** is in the exercise's settings. **Not now** keeps the 5.3 listening (the chord only).
- **Clean is heard, not pressed.** A strum is clean when it's the chord due, in time (within 60 ms to start, 40 or 25 when you're ready) and no string is quiet or extra. A strum the app can't place is a grey ring: it neither counts nor breaks a run. With the microphone off, **✓ That was clean** is there as before.
- **Clean in a row moves the tempo, up and partly back.** Five clean in a row (3, 5 or 8, or don't move it) is recorded as a clean round and the tempo goes up 4, then back 2 the next time: 60, 64, 62, 66, 64, 68. A line of advice says when you're mostly late, mostly early, or all over the place.
- **🎤 Use the microphone** is one tick box above the chords in One-minute changes and Changes on the beat, ticked unless you untick it. It replaces the setting and the **Count by listening** button.
- **My Practice goes with Dropbox.** Your routine, song plans and history are in `practice.json` in the songs folder. The web player's Dropbox sync now carries it both ways, and the desktop app no longer overwrites what another computer saved there: the two are merged, with every session from both and the routine as you last changed it. Dropbox's "conflicted copy" files are merged in too.

## v5.3.0 · My Practice: your own routine, the songs you're working on, your history

*3 Dec 2026*

- **Free Practice is now My Practice**, and its home screen is yours to shape. **Today's practice** (three exercises the app picked) is gone; in its place:
  - **My routine**: one list of exercises and songs that you choose. Tick what to play today and press **Play my routine**: the ticked ones play one after another, top to bottom, with the same bar as before (Step back, Next step, End). An item you've played today shows **✓ done** with the time, and the button then says **Carry on**. Move items with ↑ ↓, take them out with ✕, change their minutes, and click one to open it with its settings: **Save these settings to my routine** keeps a change.
  - The first time, the list starts with what Today's practice would have given you, ticked, and the steps of any routines you made yourself, unticked, so nothing is lost. The Routines category has gone from All exercises.
  - **Suggestions** under the list, each with its reason: your slowest change ("Am → F is your slowest change (best 22 in a minute). Add Changes on the beat for it?"), the next Getting started step, a song you're working on that isn't in the routine, or an item you haven't played for a fortnight. **Add** it, or **Not now** hides it for a week. The app suggests; you choose.
  - **Opening an exercise from All exercises is trying it out**: your routine isn't changed, and **+ Add to my routine** adds it with the settings it has then.
  - **Songs I'm working on** (it was Practise a song): each song's plan, with a tick on each step so you can leave some out today, **▶ Practise**, **Edit plan**, and **+ Add to my routine**, which puts the whole plan in the routine as one item. Twelve songs are kept (it was six).
  - **History**: your week, a line showing how your best result has gone day by day (a one-minute score, or the tempo you played cleanly), and **All history**: every day you practised, what you played, for how long, and your scores and clean rounds. From now on every exercise you play is kept for this (the last 3,000).
  - On a phone the three parts are tabs: **Routine**, **Songs** and **History**.
- **A song's Learn → Practise this song** opens My Practice on Songs, with that song's plan open, instead of a box over the song. Tick the steps you want and press **▶ Practise**; at the end, **Back to** the song closes My Practice and you're where you were.
- **New exercise: Changes on the beat** (Chords). One strum on beat 1, change chord during the rest of the bar, one strum of the new chord on the next beat 1, at a tempo you set. It's the step after One-minute changes: the change has to land in time, not just fast. Then every 2 beats, then every beat (**Change**).
  - The click is off on beat 1, so your strum is the only sound there: you hear yourself, and so does the microphone. **Click on beat 1 too** puts it back.
  - With **Count my changes by listening** on, it shows the chord it heard at each strum, crossed out when it wasn't the chord due then. Timing (early or late) comes in a later version.
  - **To a beat** in Learn → Changes, **Practise changing C to F to a beat** on the editor's right-click, and a song plan's **to a beat** steps now open Changes on the beat (they were Chord switching).
- The plan for this, and for the feedback to come (timing against the click, "clean" measured instead of pressed, clean several times in a row, then rhythm), is in `docs/explanation/my-practice-plan.md`.

## v5.2.1 · Practising a change is One-minute changes, listening; what an update keeps, explained

*3 Dec 2026*

- **Practising a chord change now opens One-minute changes**, with **Count by listening** on: a minute of changes, counted by the microphone, with tips after the minute (a string that was often quiet, an extra note) and your score kept. It used to open Chord switching, back and forth to a beat. Where:
  - **Learn → Changes**: **Practise** on a change is One-minute changes; **To a beat** is the old drill.
  - **Right-click a chord** in the editor: **Practise changing C to F (one minute)**, or **… to a beat**.
  - **Practise this song** (a song's practice plan): its **Trouble spots**, **Hard changes** and **Change** steps are One-minute changes, a minute for each of the song's hardest pairs. Write **to a beat** after the step (**Hard changes 2 to a beat**), or give it a tempo (**at 60**), for the beat drill instead; plans you've already written with a tempo stay as they were. **+ Add step** offers both.
- **Count by listening** is on unless you've turned it off. If the microphone isn't available, you count in your head as before.

- **Web player:** under **More**, a line now says that updates never change your songs, settings or practice, that they're kept in this browser on this device only, and that clearing the browser's website data loses them, so back up or use Dropbox. **More** opens the guide.
- **The phone and tablet guide** says in full what an update keeps, when your songs can be lost (clearing website data, a private window, Safari on an iPhone or iPad after a few weeks unused), that each device keeps its own copy, and what Dropbox and Back up all songs keep safe.
- **What the AI chat is for:** the website's **Add songs from the web** page, the apps' AI help (desktop **File → Paste from a website**, web player **Edit → Help from an AI chat**), the README and the guides now say it plainly: sheets from the web very often leave out how long each chord lasts, the strum, the tempo and the time, so they need fixing before ukemusic can play along and make practice from them, and the **ready to practise** prompt fills that in. It comes first; **tidy a sheet** is for a sheet that won't paste cleanly.

## v5.2.0 · A Library screen, zoom for the chord sheet, and Check for new versions

*2 Dec 2026*

- **Library**, beside **Settings** on the home screen, opens a screen of its own: this library's name, how many songs it has, its folder and **Open library folder**. With all features on, it also lists your other libraries to switch to, and has New library, Add a library folder, library packs, Import ChordPro files, Check songs fit one screen and **Export every song**. The folder's name and the library's ▾ menu are no longer at the top, and Open library folder and Export every song have moved here from above your songs. Library is there in the simple view too.
- **Zoom the chord sheet** on screen, as in a word processor: **− 100% +** at the bottom right, or hold **Ctrl** and turn the mouse wheel over the sheet. It only changes how big the sheet looks on this computer: the song, its PDFs and exports keep their own size (**Display → Text** still changes that).
- **The column beside the sheet** (Details, Links, Notes…) is hidden when you open a song, so the chord sheet has the width. Press **Show** (or any of its tabs) to see it; ukemusic remembers what you chose.
- **Help → Check for New Versions**, and a **Check for new versions** button in the About box, ask whether a newer ukemusic is out, with a link to download it. It only asks when you press it.
- **About ukemusic** is now at the foot of the list of sections in Settings, in place of the button beside Close.
- **Web player:** the copy kept for using it offline no longer downloads everything again after each website update. Only the files that changed are fetched, so the sounds are downloaded once.

## v5.1.0 · One-minute changes hears which chord you play

*2 Dec 2026*

- **Count by listening** in One-minute changes now hears *which* chord each strum is, not just that you strummed. A change counts only when the chord heard is the other one of the pair, so strumming C, C, C counts nothing. As you play, the chords it hears line up beside the count (C F C F ? …); at the end it shows them all (C 12 · F 11 · not sure 1) and the total to check before you save.
- It works on any instrument: a C chord is the same notes on a ukulele, a baritone or a guitar. Playing your ukulele shapes on a baritone (the instrument **Baritone, ukulele shapes**), it listens for the chords as they sound there, a fourth lower.
- **What went wrong:** after the minute, it says what it heard most often that wasn't quite right: a string that was often quiet ("F: the G string (fret 2, A) was quiet in 4 of 11 strums") or a note that isn't in the chord ("C: an extra B was heard… the B string may be sounding open"), and how many strums didn't sound clearly like either chord. It's a hint: a note two strings share can't be told apart.
- **Every Free Practice exercise fits the screen**, on a PC (a 1280×720 window, settings shown) and on a phone, so you don't scroll while you play:
  - **✓ That was clean** is beside Start and Stop (on a phone, above them), not at the foot of the page.
  - The aim of the exercise becomes one small line once you press Start, and the key to the fretboard goes while you play.
  - The chord's name shows once, big, above its diagram.
  - The picture of the hand above the fretboard goes after the count-in; the beat and where you are come before the tab.
  - On a wide window the chords sit beside the strum and the beat, and the 12-bar blues' bars beside the chords. One-minute changes has the chords and the count side by side.
  - On a short window the diagrams, fretboard and strum boxes are drawn smaller.
  - On a phone, the app's top bar is out of the way while an exercise is open (its ← and ✕ take you back), and One-minute changes shows the count above the chords.
  - The +1 change button in One-minute changes was white on white before Start; it's green.
- **Count by listening stays on** once you turn it on, for every pair of chords, every instrument, and in Today's practice and a song's practice plan. It used to be kept only for the exercise you turned it on in, and not at all in a routine.
- New, at the foot of Free Practice: **Test the chord listener**. Strum one chord at a time and it lists the chord it heard for each strum, how sure it was, the notes it heard and any string that was quiet or note that was extra, so you can see whether it hears your chords. Type chords (such as `C F`) to listen for only those. Nothing is recorded or kept.

## v5.0.0 · ukemusic 5: checked from end to end, and easier to start

*1 Dec 2026*

Version 5 follows a review of the code, both apps' screens and the website. The 4.99 versions added a lot (other instruments, a practice plan for each song, help from an AI chat, the strum builder, the song's tempo, time and strum kept in the song itself). This version tidies and checks all of it.

- **New here?** Above your songs, the first few times: **New here? Open Amazing Grace and press Play.** It goes once you've played a song, or with its **✕**. In both apps.
- **A change of time written the ChordPro way**, `{time: 3/4}` further down the song, now changes the time from that point, like `{3/4}`. It used to be taken as the whole song's time. A `{time}` line at the top is still the song's own time, and **Song → Time** changes only that one.
- **Greyed buttons say why** when you point at them: **Stop** (nothing is playing), **Remove this version** (choose a saved key first), **Make this the song's key** (change the key to play in first), **Tab in steps** (the song has no tab of its own), and the main button in some dialogs.
- **Shorter tooltips** on the desktop's tabs: each says what the button does in a few words, with its shortcut and whether it's saved with the song.
- **Desktop, in a narrow window:** the Picking tab (and any tab opened after the window was sized) folds its groups to fit, instead of running off the side.
- **Website:** how to open the Mac app on macOS 15 and later (System Settings → Privacy & Security → **Open Anyway**), and what to do if the Mac says it's damaged.
- **Up to date:** Electron 45.5.0, with its security fixes, and the tools that build the installers.
- The guide's and the website's pictures are retaken, so they show the screens as they are now.

## v4.99.28 · A song's tempo, time and strum are kept in the song itself

*1 Dec 2026*

- The song's **tempo**, **time** and **strum** are now lines at the top of the song, not hidden away in song.ini: `{tempo: 84}`, `{time: 3/4}` and its first strum pattern, like `{D-DU-UDU}`. What the sheet shows, what plays and what the buttons say can no longer disagree.
- **Song → Tempo** and **Time**, **Info → Tempo** and **Time**, and **This song → Strum** change those lines for you. A line you type changes the buttons. Either way gives the same song.
- Your songs move over by themselves the first time each one is opened: the tempo and time from song.ini become the lines at the top. Where the song's words already had a strum or a time, the song's own words win. The song as it was is kept in its earlier versions.
- `{tempo}` and `{time}` are ChordPro's own, so another ChordPro app reads the song the same way.
- New: put `{x_display: strum-plus}` at the top of a song to show its strum again under each section's heading, as a small reminder. It only shows where strum patterns are shown.
- Web player: **Edit → Info → Tempo** and **Time** change the lines too. Its **−** and **+** tempo buttons still only change how fast it plays on that device.
- How to write songs has a new section on these lines: **The song's tempo, time and strum**.
- **Song → Strum where none is written** is now **Song → The song's strum**, since it writes the song's first strum line.
- The user guide (and the guide for phones and tablets) say where the tempo, time and strum are kept, with `{x_display: strum-plus}`.

## v4.99.27 · Minor updates: clearer About credits

*26 Nov 2026*

- A shorter **About** box in both apps credits the FreePats nylon-string guitar recordings used for guitar and baritone ukulele, credits the music and Easy to read fonts, and links to the full licence details.

## v4.99.26 · AI chat: leave what works, and paste the answer into Bring back

*22 Nov 2026*

- **Ready to practise prompt**, after a real answer for Amazing Grace:
  - it leaves notation that already works as it is (`[Cx3]` and `[C x3]` are the same; a chat had rewritten every one);
  - it says what a plain chord does: on the beat it's a whole bar, after a chord of a few beats it's the rest of that bar;
  - anything taken out of the song (a comment, a recap, a second ending) has to be said, and given back ready for your notes;
  - given the song's zip, a chat that can give files back returns the changed ones as a zip, ready for Bring back.
- **Bring back** takes the chat's answer pasted in (desktop: **Or paste what the chat wrote**; web player: **Paste what the chat wrote**): the song from its code block, or an edit list. A song pasted that's only the music keeps your song's lines above `--START MUSIC--` (its title, a practice tempo).
- Bring back says when chord markers were only written another way that plays the same, so you know that change wasn't needed.

## v4.99.25 · Bring back from an AI chat, checked first

*22 Nov 2026*

- **Bring back** (desktop: Export → AI chat; web player: Edit → Help from an AI chat → **Bring back from an AI chat**): choose what the chat gave you, a zip, the song's files, or an edit list (`EDITS.txt`), and ukemusic checks it against the song **before anything changes**:
  - whether the **words** change, or only the chords and directions;
  - whether the **chords** change, or all move up together (**a change of key**), and any written key change;
  - **how many bars** the song and each part play, before and after;
  - which **settings** change (a setting the chat left out is kept);
  - whether any of **your notes** would be lost (they're kept, added back at the end);
  - whether ukemusic can run every step of the **practice plan**.
- Each file has a tick; one with something to look at starts unticked. With an edit list, tick the rows you agreed with in the chat. Nothing changes until **Use the ticked files**: then Save keeps the song and its settings, and the version before stays in its history.

## v4.99.24 · The song for an AI chat, with its settings, notes and plan

*22 Nov 2026*

- **Export → AI chat** (desktop) and **Edit → Help from an AI chat** (web player): the song for an AI chat (Claude, ChatGPT, Gemini…) with the ready-to-practise prompt **and the song's other files**: its settings (tempo, key, time, capo, credits), its notes and its practice plan, so the chat sees all of it, not only the sheet.
- **Copy for AI chat** copies it all as one text to paste, each file under its own heading.
- **AI chat zip** saves the song's folder as a zip (the song, song.ini, notes.txt, learn/practice-plan.txt) with the prompt in `ai-prompt.txt`, to attach to a chat. The desktop app puts it in the song's exports folder; the web player downloads it. The web player's **Add songs from files** opens the zip as the song again, leaving the prompt out.

## v4.99.23 · Ready to practise: the AI says what each change rests on

*22 Nov 2026*

- **Copy AI prompt: ready to practise** now asks the AI to say what each change rests on: the sheet, what it knows of the song, or a guess. It can't hear the recording, so it no longer calls a timing or tempo "as on the recording" unless it's sure, and an estimated tempo is marked as one, apart from the slower tempo to practise at.
- **Timing:** the AI keeps the sheet's chord lengths and where its chords fall unless it's confident they're wrong, and lists anything it's unsure of under **Check by ear**.
- **Chord summaries and second endings:** a chord recap or a second version of the ending at the end of a sheet would be played as extra bars. The AI now takes it out of the song, gives it back for the Notes tab, and says how many bars that saves.
- The menu, the rule about keeping your words, and what the apps fill in are as they were. The guide to the prompt (docs/song-prep-prompt.md) says the same.

## v4.99.22 · Change a practice plan row by row

*20 Nov 2026*

- **The plan as rows** (the Practice tab; web: ✎ Edit → Practice): each step is a row with its minutes, its tempo (60, or 70% of the song's; empty for the usual) and its note, and **▲ ▼ ✕** to move it up, down or remove it. **+ Add step** puts one in at the end. Fits a phone.
- **Edit as text** shows the whole plan as text, for writing or pasting one in. A row's change rewrites its own line, so plans written by hand, sharing a song and the learn sheet are as they were.
- The user guide's picture of the Practice tab shows the rows.

## v4.99.21 · Plan steps play the song itself, until it's clean

*20 Nov 2026*

- **A section, as the song plays it:** a plan's **Section Chorus** and **Chords in order** steps now play that part of the song itself: its own bars, strum and timing (a chord held for two bars stays held; two changes in a bar stay two), with its words, round and round. They used to turn it into a list of chords, a bar each.
- **Again, Slower, That was clean:** under the passage, **↺ Again** starts it from the top, **Slower** takes 5 bpm off, and **✓ That was clean** marks a clean time round (once it's been right through).
- **The time is a guide:** when a passage step's minutes are up it doesn't move on by itself; **Next step** when it's clean.
- In the desktop app and the web player. Plans kept from before (without the song's text) work as they did.

## v4.99.20 · Practise this song: a preview, clearer steps, and the right trouble spot

*20 Nov 2026*

- **Your trouble spot's own change:** a trouble spot now practises the change at the line you marked (an F marked in the chorus after G is G → F, though the verse comes to F from C).
- **A preview first:** Practise this song shows the plan before it starts (how many steps, about how long, each step), with **Start**, a step to begin at, and **Edit plan** (with all features: the song's Practice tab, or ✎ Edit → Practice).
- **While it runs:** the step is the heading (**Am → G7**, **Practise the chord shapes**, **Learn the strum**, **Strum the chord sequence**); under it, on its own line, the step, what kind it is and its time left, with **Step back**, **Next step** and **End plan**. The exercise's settings stay tucked away (Settings shows them). Fits a phone.
- **No help slides in the middle of a plan** (or at its end): a line says **?** explains a new exercise.
- **At the end:** **Play it from memory**, **Play it with the chords**, or **Do one step again**, which comes back to the end.
- **The Practice tab:** no **Keep this plan** button (a change is saved as you type); **+ Add step** lists the song's own steps first, Free Practice's exercises behind **More exercises…** (not the noodling ones).

## v4.99.19 · Practice plans travel with their songs

*20 Nov 2026*

- **A song's own practice plan goes wherever the song goes:** through **Dropbox** between the web player and the desktop app (learn/practice-plan.txt in the song's folder), in the web player's **backups** and the desktop's **Songs for the web**, in a **zipped songs folder** brought in, in **library packs** (a club's songs come with the leader's plans; the learn sheets stay behind), and when a song is **copied to another library**.
- Bringing songs in from the web player, a different plan is a change like the notes ("practice plan"), and comes in when you choose it.
- A song with no plan of its own syncs exactly as before.

## v4.99.18 · + Add step from the song; your plan on the learn sheet

*20 Nov 2026*

- **+ Add step** (the Practice tab; web: ✎ Edit → Practice) now offers the song itself: its first chords as a Shapes line, each of its hardest changes (Change Am to G7…), its strum, and each of its sections, written in the song's own key; as well as every Free Practice exercise.
- **The learn sheet prints your plan:** a song with its own plan has it on the learn sheet, under **Practising it**, in place of the usual steps: the opening words, each step with its minutes, tempo and note, the ending, and how long it takes. A handout for the group.

## v4.99.17 · A song's own practice plan, to change and keep with the song

*20 Nov 2026*

- **A Practice tab on a song** (all features; in the web player, **✎ Edit → Practice**): the plan **Learn → Practise this song** runs, as steps and as text to change. Until you change it, ukemusic makes it from the song each time. Change a line, or press **Keep this plan**, and it's yours: kept with the song (learn/practice-plan.txt in its folder) and never rewritten unless you press **Start again from the song**.
- **One line per step:** minutes, what to do, **at** a tempo (60, or 70% of the song's) and **;** a note. **Shapes**, **Trouble spots**, **Hard changes 2**, **Change G7 to C**, **Strum** (or **Strum D-DU-UDU**), **Chords in order**, **Section Chorus**, and **Exercise:** any of Free Practice's 42 exercises by name. **+ Add step** puts in a ready-made line.
- **Following the song:** Shapes, Hard changes, Strum and Chords in order on their own follow the song as it is; chords you write stay as written, in the song's key, and move with it when you play it in another key or with a capo. A chord the song no longer has, or a line ukemusic can't read, is marked.
- **Notes while you practise:** the words before the first step show when the plan starts, each step's note shows above that exercise in Free Practice, and **Then:** is what it says at the end.
- Still to come: the plan in Dropbox sync, library packs and the web player's backups (for now the web player keeps it on the device), and the plan printed on the learn sheet.

## v4.99.16 · Accents and palm mutes show in every strum display

*20 Nov 2026*

- **Strums, everywhere they're drawn:** the player's strip (desktop and web), karaoke, the Music stand, Free Practice, the strum menus and the sheet now share one list of symbols (`src/strum-symbols.js`). A palm-muted stroke shows as ⇣ everywhere, not the letter M.
- **Accents** (a `>` after a stroke: Amazing Grace's `D>DD`, the heavy first strum of a waltz) look as they do in the sheet's strum box: in the chord colour and underlined. The web player's strip didn't show them at all; the others only made the arrow a little bolder.
- The strum menus keep the accent: Waltz (simple) is ↓>↓↓.
- A test draws `B>-bDM>UX` (every kind of stroke) in each of them.

## v4.99.15 · Minor updates: fixes and small changes

*20 Nov 2026*

- **User guide:** a picture of **Gig check** (the UI review takes it: step X4).
- **Website:** the Perform page lists Gig check under the desktop app; the Features page's first line read wrongly ("runs on Windows, Mac and Linux" without saying what did).

## v4.99.14 · Minor updates: fixes and small changes

*20 Nov 2026*

- **Desktop:** the tools, once hidden (the arrow at the right of the tabs), stay hidden, next time too, until you click a tab or the arrow. Opening the app and **Done** editing used to bring them back.

## v4.99.13 · The home page starts from what you want to do

*20 Nov 2026*

- **Website:** the home page is shorter at the top, and its nine feature cards are now four routes, each with its links: **Play along**, **Practise**, **Run a club night** and **Print a chord sheet**. Everything else is still on the Features page and further down.

## v4.99.12 · Gig check: a setlist's keys, capos and problems before the gig

*20 Nov 2026*

- **Setlists → Gig check** (desktop): the set in order with each song's key and capo. It marks what to look at before the gig: a song no longer in the songs folder, one in the set twice, one written for another instrument, one that needs a page turn (or the smallest text) on the Session screen. Capo changes between songs are noted. **Next to look at** goes through them; **Open** opens a song in the setlist's key.
- The user guide and the Features page say so.

## v4.99.11 · One row of play buttons on a phone, and Repeat a section in the web player

*20 Nov 2026*

- **Web player, on a phone:** the player is one row: **Play**, **Karaoke**, **Learn**, **⋯** and the tempo. **⋯** shows the rest (Restart, Strum or pick, Music stand, + Setlist, Session screen) on a row below. More of the song shows above it.
- **Web player:** **Repeat it**, beside **Jump to section** (all features): Play plays that section round and round until Stop, like the desktop's Loop current section.
- **Web player:** **More** (in your songs) says whether it works offline on this device.
- The phone guide, its pictures and the website's phone picture show the new player.

## v4.99.10 · Straight into a song from the home page

*20 Nov 2026*

- **Website:** the home page and the Features page said the desktop app adds setlists, Stage copies and learn sheets, which the web player has too. The sentence is now written from the features list itself, so it can't drift: looping a part, songs kept in several keys, songbook PDFs, exporting every song, the Session screen on a second screen and your own chord shapes.
- **Website:** "Or straight in: ▶ Play Amazing Grace · Start Free Practice" under the home page's buttons. The song opens in the web player, ready to play; what you play is asked afterwards, back in the song list.
- **Web player:** `app/#song=<song>` opens one of the built-in songs.

## v4.99.9 · Practise a song ends at the song: play it from memory; your trouble spots come first

*20 Nov 2026*

- **Practise this song** ends at the song: **Play it from memory** takes you back to it, in the key you practised it in, and starts Play from memory (chords the first time each part comes). **Go through a step again** picks any step to do once more.
- **◀ Back** on the plan's bar goes back a step.
- On the desktop, a song's **trouble spots** (Learn → Trouble spots) come first in its plan: the changes into the chords you stumbled on, before its hardest changes.

## v4.99.8 · Minor updates: fixes and small changes

*19 Nov 2026*

- The website's feature list, its home page and the README now include 4.99's: the strum builder and My strums, Learn a strum, Practise this song, and your ukulele shapes on a baritone.
- The user guide has pictures of each: the strum builder, Learn a strum, a Practise this song plan running, and the chords with what they sound as on a baritone. The Free Practice home and the Song tab pictures are new too.
- Song tab: **Build a strum** and what the song's strum is as written sit on one line (they overlapped the group's name).

## v4.99.7 · What's new: a headline for each version

*19 Nov 2026*

- **What's new** (the website's changes page) is easier to look down: each version is one line, its number and a headline saying what's new in it, with the details a click away. Versions with only fixes and small changes say **Minor updates**, in grey.
- The release notes on GitHub start with the version's headline.

## v4.99.6 · Practise a song: a Free Practice plan made from the song

*19 Nov 2026*

- **Practise this song** (Learn tab; the web player: Learn): a plan in Free Practice made from the song, run one step after another like a routine, a few minutes each: its chord shapes (the shapes drill), its two hardest changes (chord switching), its strum in steps (Learn a strum, at 70% of the song's tempo, on its first chords), then its chords in order with its strum (85%). The bar at the top says which step it's on; **Next ▶** skips one. At the end it says what's next: the song itself, from memory, at its own speed.
- **Practise a song** on Free Practice's home screen lists the last six songs you've practised: press one to go through its plan again. They're kept with your practice progress.

## v4.99.5 · Free Practice: Learn a strum in steps, and Strum switch

*19 Nov 2026*

- **Learn a strum** (Free Practice → Strumming & rhythm): any strum, from the library or My strums, in four steps: **Listen** (2 bars, the app louder), **Muted** (4 bars of chucks: copy the hand's movement on muted strings), **On one chord** (4), then **With the changes** (8). The step shows under the bar as it comes. With **Add 5 bpm after a clean round**, each **That was clean** makes the next round faster. **Learn it in steps** is a setting, so it works for any strum.
- **Strum switch:** two strums in turn, two bars each (**Switch with** under Pattern): change the strum without losing the beat.
- Free Practice now has 42 exercises; its strum lists name 6/8 strums correctly.

## v4.99.4 · Strum builder and My strums; bass-note and muted strums; nine more strums

*19 Nov 2026*

- **The strum builder** (Song → **Build a strum**, Help → Strum Builder, **Build your own…** in the strum library; the web player: **Build a strum…** in a song's Strum menu). A bar as a row of slots counted 1 & 2 & …: choose the time (4/4, 3/4, 6/8, 2/4) and the slots in a beat (beats, eighths, triplets, sixteenths), pick a stroke (down, up, chuck, muted, bass, other bass, rest, or an accent) and tap the slots to place it, or type the letters. It shows the strum as it looks on the sheet, says how to play it (down on the numbers, up on the "&"s; anything that breaks the down-up motion), and **Hear it** plays a few bars on the song's instrument.
- **My strums:** name it and save it. They're kept in your settings (the web player: on this device) and show wherever you choose a strum: the song's strum and Free Practice. **Use for this song** makes it the song's strum where none is written; **Add to the words** puts it in as a {…} line. A song keeps the pattern itself, so it plays the same on another computer.
- **New strokes:** `B`, the chord's bass note on its own (its root on the lowest string that has it), and `b`, the other bass note (usually the fifth), for boom-chick on a guitar or baritone; `M`, a palm-muted down (short and thuddy). On the sheet, in playback and in Free Practice's pictures.
- **Nine more strums** (27 in all): Down, then down-ups; Alternating bass (boom-chick); Alternating bass with ups; Bass and island; Bossa nova (simple); Palm-muted eighths; Waltz with bass (oom-pah-pah); 6/8 with bass; Polka with bass. The ones for a guitar or baritone say so, and the island strum's guitar names (folk, campfire) are given.
- How to write songs, and both user guides, explain them.

## v4.99.3 · Both chord names on the sheet; help on keeping your shapes on another instrument

*19 Nov 2026*

- **Both names on the sheet.** With **Bari, uke shapes** or **Uke, bari shapes**, each chord diagram says what the shape sounds as under its name (**C**, *sounds G*): on the sheet, in prints and exports, on the Music stand and Session screen, and in the web player. A capo is counted in.
- **Your shapes?** under the Instrument menu (the web player: **?** beside it): playing a song on another instrument, and how to keep the shapes you know by moving the key yourself, for every pair of instruments (ukulele to baritone or guitar: five down; back: five up; baritone and guitar, high and low G: nothing).
- The user guides explain it by hand too: a table in Switching instruments, and a new section in the phone guide, Playing it on another instrument.

## v4.99.2 · Minor updates: fixes and small changes

*19 Nov 2026*

- **Bari, uke shapes and Uke, bari shapes:** Free Practice from such a song opens for the instrument the shapes belong to (it showed a blank instrument), and **First note** sounds and names the note as it sounds on the instrument you're holding.
- INSTRUMENTS.md: "Bari, uke shapes" is a baritone with the key five down, named as on a ukulele; and what to know (Free Practice, string names, export names, older versions).

## v4.99.1 · Minor updates: fixes and small changes

*19 Nov 2026*

- **User guide: Switching instruments** (under Key, capo, instrument and tempo): what changes when you switch, where the choices are (one song, every song, the web player), C–D7–F–C on each instrument, keeping the shapes you know (Bari, uke shapes and Uke, bari shapes), and moving the key yourself, and why: to sing it higher or lower, for easier shapes, or to keep your ukulele shapes on a guitar (five down, C to G). The phone guide links to it.

## v4.99.0 · Your ukulele shapes on a baritone (and baritone shapes on a ukulele)

*19 Nov 2026*

- **The shapes you know, on the other instrument** (all features). A song's **Instrument** menu has two more: **Bari, uke shapes** plays your ukulele shapes on a baritone (the sheet keeps the ukulele chords and shapes, and it sounds a fourth lower: C–D7–F–C sounds as G–A7–C–G), and **Uke, bari shapes** plays your baritone (or guitar) shapes on a ukulele, a fourth higher. Playback sounds as the instrument you're holding, the tune too, and the line under the song says the key it sounds in (Key C · sounds in G). Settings → Your instrument has them too; the first-time question and Free Practice keep to the four instruments.
- INSTRUMENTS.md explains it, with what the familiar shapes become (the ukulele's F shape on a baritone is C with E at the bottom).

## v4.98.0 · A song's tabs as a strip down the left; hide the column while reading

*19 Nov 2026*

- **The song's tabs are a rail down the left edge.** Details, Links, Exports, Notes and ChordPro are a narrow strip of icons with their names, so the column beside the sheet keeps its width for the words (Words & chords joins the top while you edit).
- **Hide the column while reading.** Click the open tab again, or **Hide** at the bottom of the strip, and the sheet has the whole width; any tab (or **Show**) brings it back. It stays the way you left it from song to song; until you choose, it shows for a song with notes.
- **A dot on Notes** when the song has notes.
- The user guide, README and pictures show the rail.

## v4.97.1 · Minor updates: fixes and small changes

*19 Nov 2026*

- The guide to everything you can type in a song now has one name everywhere: **How to write songs**. Before, it was "the song guide" on the website, "Writing" on the Write tab, and "How to write songs" in Help and the web player. The Write tab's button is now **How to write** (F1).
- Both user guides have a new section, **Writing a song: the basics**: chords in square brackets, parts and strums, with an example.
- Both user guides open with a line linking to the other user guide, How to write songs and ukemusic and ChordPro. ChordPro is also linked where songs come in from files.

## v4.97.0 · A user guide for phones and tablets

*18 Nov 2026*

- New: **a user guide for phones and tablets** (`user-guide-phone.html`, from `docs/user-guide-phone.md`). It covers the web player step by step, with 17 pictures from an iPhone:
  - putting it on the Home Screen, your songs, adding a song;
  - a song's tools, playing along, learning, changing a song;
  - Free Practice, setlists, the Music stand on a tablet;
  - downloading and printing, and keeping your songs safe.
- The main user guide links to it at the top, and its phone section points there.
- `npm run guide-pictures` copies the pictures both guides use from the UI review.

## v4.96.0 · Simple view reviewed; Settings starts with your instrument

*19 Nov 2026*

- **The simple view, reviewed.** Comparing the two views tab by tab, some hidden items made little difference, so they're now in the simple view:
  - the song's **Links**, **Exports** and **ChordPro** tabs, and its other details (album, source, difficulty, licence);
  - **Earlier versions** (File);
  - **Suggest** a capo (Song);
  - **Changes** and **Shapes** (Learn).
  
  What it still hides makes a real difference: the Display tab's styles and the tune, the Export tab's Stage copies and other formats, the Session screen, sound and feel, the rest of Learn, and the Picking tab.
- **Settings starts with what matters first:** Your instrument, then **Features: the simple view** (the Show all features switch), then Opening a song. The table that chooses what the simple view shows is at the end, with a link to it.
- **Settings from the home screen** shows only the settings for all songs. The This song tab appears when a song is open.

## v4.95.1 · Minor updates: fixes and small changes

*19 Nov 2026*

- When you're reading a song (not editing), its **Details**, **Links**, **Exports**, **Notes** and **ChordPro** tabs now stay beside the sheet, in a narrower column. Before, they were only there while editing. Only **Words & chords** waits for **✎ Edit words & chords**.
- The column opens on the song's notes if it has any (otherwise Details), and after that on the tab you last looked at. **Done** goes back to it.
- The user guide, the README, and the guide's and website's pictures of a song open have been updated.

## v4.95.0 · A plainer website, and a user guide with pictures

*18 Nov 2026*

- The website has a plainer design, closer to a manual than an advert:
  - Four text sizes (28, 20, 16 and 14px), the system font, and one column of text with pictures and captions under the words.
  - The feature cards, door tiles, icons, small capital labels, shadows and the web font have gone. Headings say what each section is ("Playing at a gig or a club night", "Adding songs").
  - The rules are in AGENTS.md ("The website's style"), and `npm run site-check` fails a page that breaks them.
- New **user guide** (`user-guide.html`, from `docs/user-guide.md`), in the menu on every page. It covers the home screen, adding songs, reading and editing, saving and Discard, key and capo, playing along, Learn, Picking, Free Practice, setlists, the Music stand and Session screen, printing, Settings and the simple view, the web player, and keeping songs safe.
- The guide's pictures come from the website's own and from the UI review. `npm run guide-pictures` copies the UI review pictures it names into `site/img/guide/`.
- The UI review's L4 shows New song's choices (L12 is Write your own), and its song pictures show a song as it opens (not editing).
- The practice page now mentions Count by listening.

## v4.94.2 · Minor updates: fixes and small changes

*19 Nov 2026*

- Opening Free Practice when it was already open (an exercise straight from its home) took the page behind it twice, so after Close the rest of the app stayed unclickable. Now the page behind is only taken the first time. In site-pictures this made the exports (gallery files, the Stage, learn and pick sheet pictures, the songbook) time out.
- site-pictures and the UI review close Free Practice before going back to the library. The UI review uses New song's choices (L12: write your own; L6: paste), shows the Write tab while editing (B3), and S1's caption describes the song opening as the sheet.

## v4.94.1 · Minor updates: fixes and small changes

*19 Nov 2026*

- The home screen's **Songs** and **Free Practice** are now tab shapes on the top bar's edge. The one in use is joined to the page under it, in its colour with a coloured top edge (blue for Songs, orange for Free Practice). The other is a grey tab. The web player is the same.
- Switching between **Songs** and **Setlists** no longer shifts the page sideways. The scroll bar's room is always kept, so the page doesn't move when the scroll bar comes and goes.
- Website pictures of the home screen and Free Practice retaken.

## v4.94.0 · Home screen: Songs and Free Practice tabs, songs as tiles

*19 Nov 2026*

- Home screen: **Songs** and **Free Practice** are tabs at the top. Free Practice opens under them, so Songs takes you straight back. The orange Free Practice button has gone.
- The songs show as **tiles** (title, artist, key, tags), or as the **list** with every detail. Tiles sort A to Z, by artist, by key or by last changed. The choice is kept.
- **New song** asks how: **Paste from a website**, **Write your own** or **Import a file**. The separate Paste button has gone.
- In a song: **×** at the top right closes it. While reading (not editing), a firm line sits between the tools and the song, and File's Bring in (import, paste) is only there while editing.
- **Practice speed** (Play tab) is in the simple view: play slower without changing the song's saved tempo.
- Web player: the same Songs and Free Practice tabs (on a phone, under the top bar), and New song asks how (paste, write, or add song files).
- Website pictures retaken for the new home screen and song screen.

## v4.93.0 · Edit words & chords: a song opens as the sheet, with Save and Discard

*19 Nov 2026*

- A song now opens as the sheet to play from, the whole width of the window, without the editor. **✎ Edit words & chords** (at the top, or F2, or Edit → Edit Words and Chords) shows the words and chords beside the sheet, and **Done** puts them away. The Write tab, Tidy chords and Edit chords on the sheet come with editing.
- **Save** and **Discard** appear beside "Not saved" whenever anything is unsaved, editing or not. A tempo, picking pattern or other song setting changed while playing waits for Save the same way as the words. Discard (after asking) takes the song back to how it was last saved.
- New songs, pasted and imported songs open ready to change. To have every song open that way, tick Settings → Opening a song.
- Web player: the song page's button is now **✎ Edit words & chords** (✎ Edit on a phone).
- The website, README, feature list and pictures show the new layout.

## v4.92.1 · Minor updates: fixes and small changes

*19 Nov 2026*

- Music stand on a laptop, or an iPad on its side: a song with a long line or two was shown in one column over more pages, with half the screen empty. Now it uses two columns and wraps only those long lines (the chords stay over their words), on no more pages than one column would need. On an upright iPad it is still one column of whole lines.
- Music stand: the tap hint no longer sits on top of the page dots.

## v4.92.0 · Minor updates: fixes and small changes

*18 Nov 2026*

- The feature list gives the Music stand its own section, "Read from a tablet", instead of mixing it with printing and playing together. Printing is now "Stage copies to print".
- The Perform page starts with a "Which one?" table that compares the Music stand (your own tablet), the Session screen (the room's TV) and the Stage copy (paper). Each has its own heading, and each heading links to the other two.
- The home page and the chord-sheets page point from printing to the Music stand, and from the Music stand to the Session screen.
- WRITING.md: "Which to use at a gig".

## v4.91.0 · Music stand: a guide the first time, a menu in the corner, jump between songs

*18 Nov 2026*

The Music stand made easier to find your way in and out of, and to use with setlists. Web player and desktop.

- **A guide the first time it opens** (and from **?** in its menu). It shows the three places to tap: the top or ☰ Menu for the menu, the left half to go back, the right half for the next page and then the next song. It also mentions the pedal, Esc and setlists. **Start reading**, a tap outside the card, or Enter closes it, and that tap never turns a page. It replaces the few seconds of tap zones.
- **☰ Menu is always in the corner**, so the way out is never hidden. On an iPad there's no Esc key, and a tap at the top was easy to miss.
- **The menu:** **× Close** says what it does, there's a list of **the songs** (jump to any of them in a setlist), Go to a verse or chorus, A− A+, and **?**.
- **At the end of a song**, the line along the bottom says what comes next ("next: The Wild Rover →").
- **Setlists in the simple view** (desktop and web), since the Music stand goes through them.
- **Web player: + Setlist** beside Music stand on a song puts it in a setlist, takes it out again, or starts a new one with it.
- **The website:** the home page has a Music stand section. The Perform page describes it and how to use it, with two new pictures: the Music stand on an iPad going through a setlist, and its first-time guide (`site/img/music-stand.webp`, `site/img/music-stand-guide.webp`). The guide (How to Write Songs) has "On a tablet on a music stand", and the README's table lists it.

## v4.90.1 · Minor updates: fixes and small changes

*18 Nov 2026*

- **Website pictures.** The Free Practice picture had been taken with the first-visit slides open in front of it: the picture script now closes them. New pictures, on the Practise and Perform pages:
  - one-minute changes with Count by listening on (`site/img/one-minute.webp`)
  - the Music stand on an iPad on its side (`site/img/music-stand.webp`)
- The website text says what's new in Free Practice (Today's practice, Getting started, the slides, the guide), that the web player has setlists and the Music stand, and that one-minute changes need nothing pressed.
- **Music stand:** the chord shapes go in a row across the top on a wide screen too, so the words have the whole width. On an iPad on its side, Danny Boy's two verses now sit side by side on one page instead of turning a page after the first.

## v4.90.0 · Setlists in the web player, synced with the desktop app

*19 Nov 2026*

**Setlists in the web player**, so an iPad can read a set in your own order with Music stand. Same format and folder as the desktop app.

- **In the songs list:** a Setlists section (with "Show all features", as on the desktop). Each setlist has **Music stand** (song after song, a tap to turn the page), **Session screen** and **Edit**.
- **The editor:** a name, the songs in order (↑ ↓ to move, ✕ to take one out), and a search to add songs. A song's key in the setlist ("| +2", as the desktop writes it) is kept and played in that key.
- **With Dropbox,** setlists sync with the songs, in the songs folder's Setlists folder, so the desktop app and the web player share them. One changed in both places is kept twice (the second as "… (changed on this device)"). One deleted in either place goes from the other unless it was changed there first. A song renamed in the web player is renamed in its setlists, as on the desktop.
- Without Dropbox, setlists stay on the device.
- **Desktop:** nothing changes; its setlist files are written as before (the format is now one shared file, `src/setlist-text.js`).

## v4.89.0 · Music stand: read songs from a tablet on a stand, a page at a time

*18 Nov 2026*

**Music stand**: a new way to read songs yourself, from an iPad (or a laptop) on a music stand. It uses the Session screen's machinery, which was made for a TV across a room: there, each song is made as big as fits, so the text changed size from song to song (18 to 46px on an iPad) and long songs were squeezed into three narrow columns.

- **One steady size** for every song: about a printed A4 chord sheet shrunk to an iPad's page (23px on an iPad Air). A− and A+ change it, and it's kept for next time.
- **Pages rather than smaller text.** Chords sit above the words. A second column is used only when no line has to wrap in it, so upright on an iPad it's usually one column, and on its side two or three.
- **Tap the right half** for the next page, or the next song after the last page; **the left half** goes back. A pedal or the arrow keys do the same.
- **Tap the top** for the bar: Close, Go to a verse or chorus, A− and A+. It hides again at the next turn, so the whole screen is the song. The song and page are shown small along the bottom.
- The first time, it shows where to tap (Back, Next, the menu) for a few seconds.
- **Web player:** the Music stand button (next to Session screen) goes through the songs as your library lists them, starting at the open song. It's in the simple view.
- **Desktop:** Play → Music stand for the open song, and Music stand in a setlist for the whole setlist. It opens on this screen (the Session screen goes to the TV). Esc ends it.
- The Session screen itself is unchanged.

## v4.88.1 · Minor updates: fixes and small changes

*19 Nov 2026*

Web player and desktop: two count-in faults.

- **Web player: Play had no count-in when you'd tapped a line.** Play plays from the line you last tapped, and tapping the sheet (to scroll, or the first line of words) selects a line, so Play then started straight in with no count-in. Starting again from the top had one, which is why it seemed to come and go. Play now always counts in, from any line, as the desktop app does, and karaoke started from a line does too. A restart in the middle of a song (changing a setting while it plays) still carries straight on.
- **Desktop and web: the sung first note was late.** A song's first note to sing (`first_note`) is meant to sound with the first click of the count-in; it sounded with the last one. The player now plays everything in time order.

## v4.88.0 · Free Practice hands-free: one-minute changes with beeps, strums counted by listening

*19 Nov 2026*

Free Practice reviewed for practising with your hands on the instrument, where you can't press anything. Desktop and web player alike.

- **One-minute changes: nothing to press during the minute.** Before, the minute started the moment you pressed Start, and counting meant tapping a button between chord changes, which nobody can do with both hands on the instrument. Now:
  - Three beeps give you time to get your hand on the first chord; a higher fourth beep is go. A beep says ten seconds to go, and three beeps say stop.
  - **Count by listening** (the 🎤 button, or the tick box in the settings): strum once on each chord and the microphone counts the strums. The first strum is the first chord, so 12 strums are 11 changes. Its own beeps aren't counted. Nothing is recorded, and the microphone is let go at the end of the minute. At the end the total is filled in: take off any changes that weren't clean, then save.
  - Without it, count in your head and enter the total at the end, as before. The button is now **+1 change**, for a friend counting for you.
  - If the microphone isn't allowed or there isn't one, it says so and you count in your head.
- **A page-turner pedal works like Space.** Pedals send Page Down/Up or the arrow keys: in an exercise they Start and Stop, and in one-minute changes they count +1.
- **The screen stays on in an exercise.** An iPad or a phone dimmed after a minute or two while your hands were on the strings.
- **Routines and Today's practice:**
  - When a step's time is up, the round you're in finishes (up to half a minute more) instead of stopping mid-bar; the routine bar says "last round".
  - Then the next exercise shows for three seconds ("Next: Chord switching. It starts in a moment.") before its count-in, so there's time to read it and move your hand.
- **Mac:** the app says why it asks for the microphone (Count by listening).

## v4.87.0 · Free Practice redesigned: Today's practice, Getting started, pictures

*17 Nov 2026*

Free Practice has a new home screen, a cleaner exercise screen and instructions in pictures. The 40 exercises, your progress, your routines and your settings are unchanged. Desktop and web player alike.

- **Today's practice.** A card at the top picks three exercises for today, about eight minutes, with one Start button that takes you through them. For a beginner it's the next steps of Getting started; after that it's a warm-up, something for chords or rhythm and something for the tune, the ones you've left longest. It's the same all day and different tomorrow.
- **Getting started: a suggested order.** Ten steps for a beginner, one new thing at a time, from a first strum to a first tune of your own. It's a suggestion: nothing is locked. A step is ticked when you've played it cleanly (a score for One-minute changes, a minute of it for noodling). It replaces "Start here".
- **Your week.** The last seven days, today's minutes, days in a row, and how many of the exercises you've tried.
- **A colour and a picture for each kind of exercise.** Warm-ups, chords, strumming, fingerpicking, scales and noodling each have a colour, on their cards, their steps and their exercise screen (the buttons stay the app's own colour). Every card has a small drawing of what the exercise is (the strum as arrows, the two chords, the fretboard, the picking fingers) and says New, Started or Clean. The category buttons are a row of coloured chips; the emoji are gone.
- **"How it works": slides with pictures.** Help is now five or six slides for each exercise, one idea to a slide, each with a drawing: what Start and Show me do, what the dots mean, which finger is which (the fretting hand's 1 to 4, the picking hand's p i m a, the strumming hand), and the goal. They show the first time you open each kind of exercise, and from "How it works" after that. The first time Free Practice opens, six slides say what it is and where to start. Arrow keys turn the slides.
- **A guide to print, and on the website.** "Free Practice guide, to print" makes the same slides as pages, with the suggested order and every exercise listed (a PDF in Practice sheets on the desktop; your browser's Print on the web). The website has it as a page, `practice-guide.html`, linked from the Free Practice page.
- **One exercise screen for desktop, iPad and phone.** The bar is one row at every width (on a phone it was three). The settings are a panel that opens from the cog: open beside the exercise on a wide window, shut on an iPad held upright or a phone, where the chords and arrows are now larger. Start, Stop and the speed are always at the bottom when the settings are shut. "That was clean" has moved from the bar to under the exercise, and "Reset" into the settings.
- **Fixed on the phone:** the category buttons overlapped the heading, and a long title pushed the screen wider than the phone.
- **Restoring a practice backup** asks in the app's own box ("Replace"), not the browser's.
- **For the UI review:** the Free Practice pictures follow the new screens (the tour is F18).

The website's Free Practice picture (`site/img/practice.webp`) shows the old screen until `npm run site-pictures` is run.

## v4.86.3 · Minor updates: fixes and small changes

*19 Nov 2026*

From a review of the code. Nothing changes in how the app looks.

- **Desktop: a file dropped on the window can't replace the app.** Dropping a file (a PDF, a web page) on the window, or a link inside a page, could take the window off the app's own page: an unsaved song would have gone, and the new page would have had the app's access to your files. Windows now stay on the app's pages; web links open in the browser.
- **Desktop: the app never starts a program or a script.** "Open" and "Open folder" open folders and the files the app makes (PDFs, web pages, text, music files) in their usual programs. A program or script (.exe, .bat, .ps1, .sh and the like) is refused.
- **Desktop: "Get songs from the web player" escapes titles fully.** A title with a quote mark in the web player's file could break out of the tick-box list.
- **Desktop: the Write tab's Chord, Heading, Strum and Bar line buttons work in the plain editor** (the one used if the main editor can't start); they looked for the wrong box and did nothing.

## v4.86.2 · Minor updates: fixes and small changes

*19 Nov 2026*

- **Desktop: the preview breaks long lines to fit it**, in "Chords above" and "In columns". A song written with a verse on one long line ran off the right of the preview, so it scrolled sideways. The preview now fits the lines again when you resize it or change the text size. PDFs and printing are unchanged: they already split lines to fit the page.
- **Web player: "In columns" breaks long lines to fit** too, as "Chords above" already did.

## v4.86.1 · Minor updates: fixes and small changes

*19 Nov 2026*

- **Web player: long lines wrap on a phone again.** If the display settings kept on the device didn't include a layout (as could happen, and did in the UI review), long lines ran off the right of the sheet instead of wrapping: The Wild Rover showed it. The settings kept on a device are now filled in from the defaults and checked.
- **`@playwright/test` is out of the app's dependencies** (it would have been packed into the installer); the UI review uses the Playwright in `tools/node_modules`.
- **For maintainers:** `npm run ui-review` works on a computer without Playwright's own browser (it uses Edge or Chrome, as `npm run site-pictures` does); it answers "You have unsaved changes" itself (Discard), which had left the Learn and Picking pictures showing the wrong song; and each section can be run on its own.

## v4.86.0 · Minor updates: fixes and small changes

*19 Nov 2026*

Polish from the UI review (C5, D3, D4, W1, W2, W4, A2, A3, L9, part of E4).

- **Questions are asked in the app's own dialog, with the button named for what it does:** "Remove", "Rewrite the song", "Delete this song", "Disconnect", "Add to Dropbox / Not now". They were the browser's own "OK / Cancel" boxes. (Free Practice's restore-a-backup question is unchanged.)
- **Help → Keyboard Shortcuts** lists them all: F5 plays, Space plays or pauses, Ctrl+L goes to your songs, and the rest.
- **Write → Help → Strums** opens the strum patterns, beside the writing guide.
- **A plainer status bar:** "Line 12" (was "Ln 12, Col 1"); "Prints on 2 pages" (was "PDF: 2 pages"); nothing where it said "No parser warnings." A message no longer follows you to another tab, and a long one shows in full when you point at it.
- **The library's "Last changed"** fits on one line ("Today 07:03").
- **Keyboard users** get a clear focus ring on every button, list and tab; the ribbon's group names are 12 px, not 11.
- **Web player, playing on a phone:** the player is Pause, Stop, the chord now and next, and the tempo, on one row; it takes about a quarter of the screen (it took a third), so two more lines of the song show.
- **Web player:** "Jump to section" looks like the other controls; the preview beside the editor fills the height of the window; Features and Download start with their heading and end with Close.
- **`docs/ui-improvements.md`** now starts with "Where this stands": what each release did, and what was left, with the reason.

## v4.85.0 · Minor updates: fixes and small changes

*19 Nov 2026*

Where settings live (UI review L5, L6, L7, L8).

- **Each group of settings on Display and Export says what it's for:** "· this song" or "· all songs", in its name. Before, you had to point at each control to find out. Left-handed, Hide common and Easy to read, which are for every song, have a group of their own ("For every song") instead of sitting among this song's settings.
- **A song's Details has its title (with Rename…), tempo and time**, as the web player's Details does. They are still on the Song tab (and Rename on File): change them in either place.
- **Song → "Key to play in"** is the group's name, so it isn't taken for the key the song is written in (Details → Written in).
- **The Export choices' buttons stay in view** when the list of formats is long.
- **Web player: "Strum or pick"** is the one name for the strum or picking it plays: it was "Accompaniment" on the song page and the player, "Pick" on its dialog and "Strumming" inside it.

## v4.84.0 · Minor updates: fixes and small changes

*19 Nov 2026*

The desktop app: one of each (UI review L1, L3, L4, C3, D2).

- **Chord, Heading, Strum, Bar line and Tune buttons on Write → Put in**, as the web player has: each writes the brackets at the cursor, with the cursor inside, so nobody has to hunt for [ ] and { } to start a song.
- **‹ Songs, top left,** goes back to your songs. It replaces the × at the end of the ribbon, which sat beside "hide the tools" and looked as if it closed them. File → Close and Ctrl+W are as before.
- **Settings is a button at the end of the tab row** (the same corner as on the library). It was a tab that held one button. With a song open it starts on This song; in the simple view, on All songs. About is in Settings, and in the Help menu.
- **The preview's header has an "Edit chords" switch**, the same setting as Write → On the sheet and the right-click menu, and with it on the header says what you can do: drag a chord to its word, click a chord to change it.
- **The top bar's button says Play** (then Pause, then Resume). It read "Play / Pause" until first pressed. Play and Stop stay on the Play and Picking tabs too.

## v4.83.0 · Minor updates: fixes and small changes

*19 Nov 2026*

The web player's library and phone layout (UI review C7, S7, E1, E2, E3, C2).

- **Paste from a website and New song are at the top of the library**, as on the desktop: they were under the song list, three screens down on a phone. Add songs from files, Dropbox and Back up are behind **More ▾** beside them.
- **Settings on the library.** Show all features, the Features list, the display choices for all songs (layout, chord diagrams, left-handed, easy to read, the tune, text size), light or dark, backing up and About are now reached without opening a song. A song's own Settings keeps this song's choices, with "Settings for all songs…" at the foot.
- **Tick boxes, not buttons whose label was their state:** Hide common, Left-handed, Easy to read (they read "Common: shown", "Left-handed: off").
- **Easier to tap and read on a phone:** every button, list and tab is at least 44 px high (key, capo and tempo − and + were 32–34), and nothing is smaller than 13 px (labels were 11).
- **The Edit page starts with the song:** the two help lines are under the editor, the line about saving shows the first time only, and the insert buttons are one row that scrolls sideways.
- **Edit chords on the sheet, on a phone,** now shows the sheet when you turn it on (it was behind Preview, so nothing seemed to happen).
- **First run:** "What do you play?" is asked once (the instrument list above it waits until you've answered).

## v4.82.0 · Minor updates: fixes and small changes

*19 Nov 2026*

One name for each thing (UI review C1, C4, C6, W3).

- **Session screen** is its name everywhere: the desktop's Play tab and the web player both said "Group screen" on the button while the rest of the app, the guide and the website said Session screen.
- **The same names in both apps and the menu:** Save as new; Earlier versions; Paste from a website; Restart (karaoke said "From the start"); Stage copy; Time; and on the web, Layout (was "Sheet") and Chord diagrams (was "Shapes"; karaoke's button is "Diagrams").
- **Directions that point at real buttons.** Help text and the song guide still sent you to "Pick → Pattern", "View → The tune", "the This song tab", "Learn → Trouble", "File → Tidy chords above words" and others, from before those were renamed. All fixed.
- **Clearer group names on the ribbon:** Put in; Key and patterns; Chord changes; Chords as numbers; How the song works; and on Learn → Play from memory, "Show" where it said "Help". The Write button for fingerings is "Chord shapes"; File's is "Add to setlist"; Display's is "Reset size".
- **No "…" on ribbon buttons** (a few had it, most didn't).
- **For maintainers:** `AGENTS.md` has "The names we use"; a test keeps the retired names out and checks every "Tab → Button" in the app and the guide against the ribbon. The website's pictures show the old labels until `npm run site-pictures` is run again.

## v4.81.0 · Minor updates: fixes and small changes

*19 Nov 2026*

The simple view, sealed, and a shorter menu bar (UI review S3, S5, S6, S8, S9, L2).

- **Nothing hidden shows through any more.** In the simple view the Export choices offer the chord sheet PDF only (Stage copies and the other kinds of file aren't ticked behind your back); a song's ⋯ menu has no "Add to a setlist"; the library's switcher, "Open library folder" and "Export every song" wait for all features, and so do Album, Source, Difficulty and Licence in a song's Details. On the web, Download offers the song file and the chord sheet page.
- **Simpler by default.** Earlier versions, Tidy chords, Suggest a capo and the saved keys menu are now "all features" things. **Phone and tablet** stays in the simple view. As ever, each is a tick in Settings → Features.
- **Settings in the simple view** opens on the page you can change (All songs), and a greyed section is just its heading, "shown with all features", not a long greyed list.
- **More features** (on the ribbon) keeps you on the tab you were on, and its message has a **Back to simple** button.
- **The Features table** is grouped under where each feature is (File, Write, Song…), with a plain tick box per row.
- **A short menu bar: File, Edit, View, Help.** Everything else is on the ribbon, under one name. The shortcuts all still work: F5 plays, Shift+F5 stops, Ctrl+K guesses the key, Ctrl+Alt+E edits the style. Help has **How to Write Songs** (F1) and **Strum Patterns**. The library's own ▾ menu has what the Library menu had.

## v4.80.0 · Minor updates: fixes and small changes

*19 Nov 2026*

First of the changes from the UI review (`docs/ui-improvements.md`): the simple view, fixed.

- **Ribbon groups no longer stay folded in the simple view:** the ribbon was fitted while every group was still there, so a group could sit folded behind a ▾ button with half the ribbon empty. It's now fitted again after the simple view hides things, and when a song brings a feature back.
- **The hint line under the ribbon** no longer names things the simple view has hidden (Loop, Practice speed, changes, a new key).
- **Group names follow what's shown:** "Layout and tab" is "Layout" when the tab look is hidden; "Full screen" is "Karaoke" when the Session screen is. The library's lone "Songs" tab goes when Setlists is hidden.
- **Greyed settings can't be changed from the keyboard** either (they could be reached with Tab).
- **For maintainers:** `npm run ui-review` has a new section, "The simple view", for all three apps, and the web review turns all features on for its other sections (since 4.78 it had been running in the simple view).

## v4.79.0 · Minor updates: fixes and small changes

*19 Nov 2026*

- **Edit chords on the sheet is on the Write tab:** **Write → Edit chords → On the sheet** turns it on or off (the button stays pressed while it's on), in the simple view too. It has left the Display tab.
- **Or right-click the sheet:** right-click the preview (desktop) or the sheet on the web Edit page for a small menu with **Edit chords on the sheet**, ticked when it's on. On a Stage copy, or with the chords shown as numbers, the menu says why it can't be used.
- **The song guide (WRITING.md), the Features list and the website say so:** the Songs and Chord sheets pages describe it, and Chord sheets has a new picture (`site/img/chord-edit.webp`, a new `chord-edit` scene in `npm run site-pictures`).

## v4.78.4 · Minor updates: fixes and small changes

*10 Nov 2026*

- **`npm run site-pictures` needs less setting up.** Without Playwright's own browser downloaded, it uses the Microsoft Edge or Google Chrome already on the computer. Its two helpers (Playwright and pdf.js) can be kept in `tools/node_modules`, apart from the app's own packages.

## v4.78.3 · Minor updates: fixes and small changes

*19 Nov 2026*

- **Display → Layout and tab:** **Tab look** sits beside the layout choice again, instead of below Edit chords on the sheet, where it covered the group's name.

## v4.78.2 · Minor updates: fixes and small changes

*19 Nov 2026*

- **`npm run site-pictures` works with newer pdf.js.** pdf.js 5 and later no longer open a PDF from its address alone, so the Stage, learn-sheet and gallery pictures stopped with a getDocument error. The website's pictures and gallery are retaken from v4.78.
- **PDFs, pictures, fonts and sounds are marked as binary for git** (`.gitattributes`), so git never changes their line endings, which can spoil a PDF.

## v4.78.1 · Minor updates: fixes and small changes

*19 Nov 2026*

- **`npm run site-check` builds the site first.** Some pages (Features, Instruments) are made by the build and not kept in git, so on a computer where the build hadn't been run, the check reported links to them as broken. Run on its own (`node tools/site-check.js`), it now says that the build is needed instead.

## v4.78.0 · Simple view: ukemusic starts simple, with more features to turn on

*19 Nov 2026*

### A simple view for beginners
- **ukemusic now starts simple for someone new.** It shows what you need to **play a song** and **add a song**: open, save, paste or import, key, capo, instrument, layout, chord diagrams, text size, play, karaoke, tempo, play from memory, Next chord?, PDF and print.
- **What waits until you turn on all features:**
  - Stage copies, setlists and songbooks, style sets and the Group screen
  - picking, practice speed, sound and feel, count-in
  - numbers, bold and italic, section names, the song's Links, Exports and ChordPro tabs
- **Hidden is not off.** A song that uses a hidden feature plays and prints as before, and keyboard shortcuts still work.
- **A song brings back what it uses.** The Picking tab appears for a song with picking or tab, and the tune setting for a song with its tune written in.
- **In Settings, the settings for hidden features are greyed, not hidden,** so you can see what's there.
- **Show all features:**
  - **Desktop:** **More features…** at the end of the ribbon, or Settings → **Features**.
  - **Web player:** Settings → Show all features.
  - The first-run question can turn it on too: a box under "What do you play?", for anyone running a club or writing songs.
- **Choose what the simple view shows.** Settings → Features (web: Settings → Features…) lists every feature, where it is, and a tick for "in the simple view". Untick or tick any of them. **Back to the defaults** undoes your changes.
- **If you used ukemusic before, nothing changes.** Every feature stays shown.

### Chord diagrams on the right-hand side
- **A new place for chord diagrams: the right-hand side.** An option: they go in a column to the right of the words, in the order the chords come, as in many club songbooks. It's in Display → Chord diagrams and Settings, and in the web player's Shapes. It works for PDFs and printing too.

## v4.77.0 · Edit chords on the sheet: drag a chord to move it

*19 Nov 2026*

### Edit chords on the sheet (an option)
- **Turn it on:**
  - **Desktop:** Display → **Edit chords on the sheet**.
  - **Web player:** the Edit page → **Edit chords on the sheet**, beside the preview.
  - It's off until you turn it on, and the choice is remembered.
- **Then, on the sheet:**
  - **Drag a chord** to where it's played: along the words, part way into a word, or onto another line. A line shows where it will land.
  - **Click a chord** to change it to another of the song's chords, or type one. Its timing (×2, :2) stays. You can also **take it out**, or, on desktop, open **Its shape…**.
  - **Click in the words** to put a chord there.
  - **Drag a chord shape** from the diagrams onto the words to put that chord there.
- **The change is made in the song's words, as if you'd typed it,** so Undo, saving and everything else work as usual. If you prefer typing [C], nothing changes for you.
- **Works in every layout:** chords above (with spaces or in columns), in the words, and raised. Also in another key or with a capo: a chord named on the sheet is written in the song's own key.
- **Not on a Stage copy, or with the chords shown as numbers,** because those aren't the song as written.

## v4.76.0 · Chords raised in the words; your club's logo on printed sheets

*19 Nov 2026*

### For clubs: sheets that look like your songbook
- **New layout: Chords raised in the words.** Each chord sits in bold, a little above the start of its word, with no brackets and no line of its own. It's as compact as Chords in the words, and the chords stand out more, as in many club songbooks.
  - **Desktop:** Display → Layout, or Settings → Layout.
  - **Web player:** Layout.
  - It's also a **Stage copy format**, next to the others.
- **Your club's logo on printed sheets.** It goes on the top right of each sheet and PDF, and on a songbook's cover.
  - **Desktop:** Settings → How the chord sheet looks → **Club logo**. A copy is kept with your settings.
  - **Web player:** Download → **Club logo…**, kept on this device.
  - A PNG, JPEG, GIF, WebP or SVG picture.
- **An "Updated" date at the foot of sheets**, such as "Updated 9 Nov 2026": when the song was last saved. When a club has several copies going round, it shows which one is the newest. It's off unless you turn it on:
  - **Desktop:** Settings → How the chord sheet looks.
  - **Web player:** Download → "Updated" date.
- **Songbook PDFs can start with a cover:** the setlist's name, your logo, how many songs and the date. Tick it when you make the songbook. It's on by default; untick it for the songbook as before.
- **How many pages a song will print on, while you work.**
  - **Desktop:** the status bar says "PDF: 1 page" as you edit (not for the Stage look, whose copies fit themselves to one or two pages).
  - **Web player:** the Download box says how many pages the sheet prints on.
  - Now and then it's one short, because a part of a song is never split across pages.

## v4.75.0 · Minor updates: fixes and small changes

*19 Nov 2026*

### Desktop and web player: one copy of the shared parts
- **Fixed: left-handed chord shapes on the web player's Group screen.** With Left-handed on, the song sheet's shapes were flipped but the Group screen's weren't. Now they are.
- **Four parts that each app had its own copy of are now one copy, shared by both,** so they can't drift apart:
  - the words colouring in as they're sung
  - the **Next chord?** quiz
  - how a Stage copy is laid out
  - how a song is prepared for the Session screen
- **Nothing else changes.** Song sheets, Stage copies and the Session screen were compared before and after, on desktop and web, and are the same.
- **What still differs, on purpose:**
  - The desktop's quiz shows the line number and keeps a missed answer as a trouble spot (the web player doesn't keep trouble spots).
  - The web player's downloaded and printed sheets stay plainer than the desktop's.

## v4.74.0 · Karaoke the same in both apps, with the chord now and next

*19 Nov 2026*

### The Session screen follows the music
- **The line being played lights up** on the Session screen (pale yellow), and the page turns to it by itself.
  - **Desktop:** press Play on the laptop and the TV follows. If the song is later in the set, the TV goes to it.
  - **Web player:** the Group screen has its own **▶ Play** button.
- **The chord now and the next one** show in the screen's top bar while it plays ("G7 then C"). A thin bar along the bottom shows how far through the song you are.
- **Blank the screen:** press B, or the clicker's blank button, for a black screen between songs or while you talk. Press B again, or tap, to bring the words back. On desktop, the laptop's bar has a **Blank** button.
- **Go to a verse or chorus:** keys 1 to 9 jump to that part of the song, which flashes so everyone finds it. A **Go to…** list has every part: on the laptop's bar (desktop) and in the Group screen's bar (web).
- **Colours for a hall:** press D, or **Colours** on the laptop's bar, to go round four schemes. Your choice is kept.
  - **Light:** red chords, as before.
  - **Blue chords:** dark blue, easier to read from the back of a room.
  - **Dark.**
  - **High contrast:** white words and yellow chords on black, for a bright hall or a weak projector.
- **The screen stays awake:** no screen saver or sleep while the Session screen is up.
- **Fixed:** on the web player, the Group screen's dark mode showed light text on a white background.
- With **Stage → choruses once**, the shortened song's lines aren't the song's own, so nothing is lit; the chord now and next still show.

### Karaoke: the same on desktop and web
- **The web player's karaoke is now the desktop's own code,** copied over and checked by the tests, so the two can't drift apart again. What this brings to the web:
  - sung words take the accent colour, as on desktop
  - from memory: a chord's number stays right for chords like C×2
  - the same messages when you finish
- **Trouble spots stay desktop-only** (the web player doesn't keep them), so the ⚑ button and T don't appear there.

## v4.73.0 · Karaoke full screen, with words sized to the screen

*19 Nov 2026*

### Big screens for a club
- **Karaoke has a full screen button** (⛶, or press F). The words fill the whole screen, and the bar slides away when the mouse is still; move the mouse to bring it back. Esc leaves full screen first, then closes karaoke.
- **Karaoke words are sized to the screen.** They're bigger on a TV, smaller on a phone, and resize when the window does. A− and A+ now make them relatively smaller or bigger, and that's kept. A size you'd set before is carried over.
- **The Session screen can show every song at the same size.** Fitting each song makes the most of the screen, but a short song comes up huge and a long one small. Choose **Same size** to keep the words one size from song to song, as a club playing along may prefer. A long song then takes more pages.
  - **Desktop:** on the laptop's bar while the Session screen is on the TV: **Fit each song / Same size**, with A− and A+. On the TV window, press S, + and −.
  - **Web player:** the Group screen's **Fit each song / Same size** button, or S; + and − change the size.
  - Your choice is kept for next time.

## v4.72.0 · Real guitar recordings for the guitar and baritone

*19 Nov 2026*

### A real guitar to play along with
- **The guitar plays real recordings now:** 18 notes, from the low E up to C6, of a Spanish classical (nylon-string) guitar from FreePats. Before, it had only the app's own steel or nylon sound. Real guitar is the new default. Anyone on Steel strings, the old default, moves to it once; anything chosen since is kept. Steel and nylon strings are still there: Play → Sound, or Settings → Playback → Guitar sound.
- **The baritone ukulele plays the guitar recordings too.** A baritone has nylon strings and is tuned like a guitar's top four, so this is much closer than the tenor ukulele recordings pitched down. To use the app's own sound instead, choose Plucked string or Hollow body.
- **The web player uses the recordings for guitar and baritone,** in songs and in Free Practice. They're in its offline copy: 2.3 MB, at a sample rate that loses nothing you'd hear.
- **Prepared to play evenly:**
  - each note trimmed to start straight away, so a strum's strings come in turn
  - each retuned by its own few cents
  - two notes that die away too soon (A3 and C4) borrow their neighbours
  - the level matched to the ukulele's
- **The ukulele recordings are unchanged.**
- **The recordings are public domain** (CC0), like the ukulele's: `src/sounds/guitar/README.txt` and the third-party notices say where they come from and what was changed.

## v4.71.0 · Easy to read: a setting for a clearer font

*9 Nov 2026*

### Easy to read text
- **New setting: Easy to read.** It puts song sheets, Stage copies and the Session screen in **Atkinson Hyperlegible**, a typeface the Braille Institute made for readers with low vision. Letters that are easily confused are easy to tell apart: I, l and 1; O and 0; b and d. That helps at arm's length on a music stand, or on a tablet under stage lights.
  - **Desktop:** Display → Text → **Easy to read**, beside Usual.
  - **Web player:** Display → **Easy to read: on/off**, remembered on this device.
- **Chords above the words still line up.** Where chords sit over the words with spaces, it uses Atkinson Hyperlegible Mono (every letter the same width, like the Courier it replaces). Everywhere else, it uses Atkinson Hyperlegible Next.
- **It works offline and in print.** The fonts are inside the app, so it's the same on screen, in PDFs, in songbooks, in downloaded sheets and with no connection. It adds about 100 KB.
- **The fonts are free,** under the SIL Open Font License. The licences are in `src/fonts/` and in the third-party notices.

## v4.70.0 · Stage copies: Auto picks the layout

*19 Nov 2026*

### Stage copies: chords above on screen
- **Auto is the new default for Stage copies:** the chords go above the words on screen, which is easiest to read on a phone or tablet at a gig. When printed, they go in the words, which takes the fewest pages. If you had Compact, the old default, you're moved to Auto once: printing is the same, and the screen now has the chords above. A layout chosen since is kept, and so is a song's own.
- **The layouts are named by where the chords go:**
  - Auto
  - Chords above (was Clear)
  - Chords above, in [ ] (was Brackets)
  - Chords in the words (was Compact)
  - Heavy

  This applies in Settings → Stage copies, on the Export tab, and in the web player's Stage menu.
- **No setting that isn't being used:** while the look is Stage copy, the chords go where the Stage layout says, so the web player hides **Sheet**. The desktop app's View tab shows "Chords: as the Stage format" in place of **Layout**. They come back with the song sheet look.
- Stage copies stay black on white: that's what makes them easy to read at a gig and copy cleanly.

## v4.69.0 · Web player: the built-in songs always there beside yours

*19 Nov 2026*

### Built-in songs and your own, together (web player)
- **The built-in songs are always there, beside your own.** Before, the web player showed the public-domain songs only until you had songs of your own:
  - writing a song quietly kept all of them as yours
  - adding songs from files or Dropbox replaced them
  - "Bring back the public-domain songs" replaced yours
- **The library now lists Your songs first, then Built-in songs.** A **Hide** link puts the built-in songs away, and "Show the 16 built-in songs" brings them back.
- **Change a built-in song and it becomes yours:** it's listed under Your songs, marked **Built-in, changed**, in place of the built-in one. Delete it to go back to the built-in song. A built-in song can't be deleted. Make a copy of one and the copy is simply yours.
- **Only your songs are kept, backed up and synced with Dropbox.** The built-in songs come with the web player, so they're up to date when it is.
- **Copies from before are tidied away:** if an older version kept the built-in songs as yours and you never changed them, they're put away, since the built-in ones are the same. Any you changed stay, marked.

### Long help pages fold up
- **The web player's guide (the ? button) opens as a list of its sections.** Tap one to open it. **Find in the guide** opens just the sections with what you typed, and **Open all** opens the rest.
- **On the website, the song guide and What's new fold the same way:** the guide starts as a list of sections, and What's new opens at the latest version. The contents list beside each page, and links from elsewhere, open the section they point to. **Open every section** opens them all.

## v4.68.2 · Minor updates: fixes and small changes

*7 Nov 2026*

### The beginner songs, in time
- **The six beginner songs play in time with their tunes.** They'd come in without chord lengths, so playback gave every chord one bar. Drunken Sailor gained an extra bar at "Early in the morning", which, with its slow practice tempo, made it plod. Each chord now has its length: Drunken Sailor is 120 with G and Am sharing that last bar, and an accented strum. The Saints have their classic 16 bars, and Oh! Susanna, Buffalo Gals, Down by the Riverside and Auld Lang Syne follow their tunes too. The tempos are livelier (Buffalo Gals, Oh! Susanna and the Saints 100; Down by the Riverside 104). Use the tempo control to slow down while learning.

## v4.68.1 · Minor updates: fixes and small changes

*7 Nov 2026*

### The installers build again
- **The v4.67.0 installers didn't build:** the Windows build stopped at its tests. Windows checks the files out with Windows line endings (`\r\n`), and three of the newest tests (4.66–4.68) compared file contents as if they had Unix ones (`\n`). The tests now read files the same way on any system. The Mac and Linux builds were fine.
- **The tests now run on Windows as well as Linux on every push,** so a problem like this shows up straight away, not when a release is made.
- **Updates:** Electron 45.1.0 → 45.2.3, which brings Chromium's latest fixes. electron-builder 26.15.3 → 26.18.0.
- **npm audit is clean.** The 6 warnings were all one problem: a pattern-matching library (minimatch) used by the installer builder, which could be slowed down by a crafted pattern. That only matters while building, not in the app. `npm audit fix --force` would have gone back to an old installer builder (electron-builder 24), so instead `package.json` swaps the affected copies of minimatch for the fixed version (an npm override).
- **GitHub Actions:** checkout, setup-node and upload-artifact move to their current versions, which run on Node 24. GitHub has deprecated Node 20, and the builds were showing warnings.

## v4.68.0 · Minor updates: fixes and small changes

*19 Nov 2026*

### Features, with more colour
- **The home page shows the features as eight cards,** with headings that say what you get:
  - Any chord sheet from the web
  - Play along, with karaoke
  - Learn it by heart
  - Free Practice
  - Chord sheets to print
  - Play together
  - Ukulele, baritone or guitar
  - Free, offline, no account

  Each card has a line, an icon and a colour, and links to its page. On a phone they're compact rows. A line under them says what the desktop app adds and links to the full comparison. Before, this was a short table.
- **The Features page's table is in colour:** each section has a coloured band with its icon, and ticks are round badges in the section's colour. The colours have their own versions in dark mode.
- **Plainer wording:** "Playback with the chords and the strum (or picking)" is now "It plays along with you: the chords and the strum, or picking".
- The cards, the table and their styles all come from `web/features.js`. The build puts the styles into the home page, which every page shares.
- The home page had two sections with the id `features`. The new one is now `what-it-does`.

## v4.67.0 · Six beginner songs, also as ChordPro files

*7 Nov 2026*

### Six beginner songs
- **The Public Domain Songs library has six new beginner songs, in teaching order:**
  - Buffalo Gals (C, G7)
  - Drunken Sailor (Am, G)
  - Oh! Susanna, Down by the Riverside, When the Saints Go Marching In and Auld Lang Syne (C, F, G7)

  Each has simple new chords, a strum of four down-strums and a tip in its notes. The notes also say where its words come from and why they're free to use. That makes 16 songs with words, in the app and the web player.
- **They're also a folder of ChordPro files,** `public domain songs/Beginner ChordPro`, with a README of sources and notes on teaching with them. The zip copy has gone.
- **Two chord changes moved** to where the tune changes: Oh! Susanna's G7 on "true love" and "Su-sanna", and the Saints' F on "be in that number".
- **The website's Teach page has "A course in six songs".** It shows what each song teaches and when you're getting there, a lesson in five steps and a twenty-minute group session.

### ChordPro import keeps the notes
- **A ChordPro file's `#` comments and its subtitle now go into the song's notes,** under the title and above the history. Many files say there where a song is from or what to check. This applies to Import ChordPro files, Import text file and Paste from a website on the desktop, and to adding songs in the web player. Before, they were only on the song's ChordPro tab. They're still there, so an export writes them back.

## v4.66.0 · Paste from a website in the web player; a Features page

*19 Nov 2026*

### Any chord sheet from the web
- **The website and README lead with what most people do: paste a chord sheet from a website.** New headline: "Any chord sheet from the web, ready to play along, learn and practise." Under the buttons: free and open source, works offline, no account, no adverts.
- **"Your songs" is now "Add songs"** in the website's menu. Its page, **Add songs from the web**, starts with pasting from a website in four steps. Then come the other ways in: your club's songbook, difficult sheets and PDFs (with the AI prompts), the songs to start with, and writing your own.
- **The web player has Paste from a website**, first in the songs list. Paste a chord sheet (chords above the words, chords in the words, or ChordPro), check the title it guessed, and it becomes a song in your instrument. New song is still beside it.
- **The desktop library has a Paste from a website button**, before New song. It opens the same paste window as File → Paste from website.

### A features table
- **A new Features page** (`features.html`, first in the menu) compares the web player and the desktop app feature by feature: getting songs in, play along, learning by heart, Free Practice, printing and sharing, playing together, your instrument, and free, offline and private. Each heading links to its page. What the web player can't do yet (setlists, songbook PDFs, looping a part) is shown with a dash.
- **The home page has the short version**, and the README has the whole table.
- **All of them come from one list, `web/features.js`.** Building the website updates the home page, the README and the features that search engines read. A test checks they match.

## v4.65.0 · Minor updates: fixes and small changes

*7 Nov 2026*

### Default, or the song's own instrument
- **The Instrument menu now starts with Default (Uke), Default (Low G), Default (Baritone) or Default (Guitar)**, naming your instrument. It means the song follows yours. The other choices are the song's own instrument, saved with it. Before, the menu showed your instrument in both cases, so you couldn't tell them apart. You couldn't choose your own instrument for a song either, or switch a song back to following yours from the ribbon.
- **The public-domain songs show Default (…)**: they're for whatever you play. Amazing Grace had been saved as baritone by mistake; it follows yours again.
- **The library's Instrument column** shows "Default (…)" in grey for songs that follow yours, and the instrument for songs with their own. In the web player, a song with its own instrument that isn't yours says which beside its artist.
- The labels are short so the menu doesn't get wider: "Default (Low G)" rather than "Default (Low G Uke)".

## v4.64.0 · Left-handed in the web player; an Instruments page on the website

*6 Nov 2026*

### Ukulele, baritone or guitar, left- or right-handed
- **The website's home page and the README now say it up front**: for ukulele, baritone ukulele and guitar, left- or right-handed. Both link to a new page, **Ukulele, baritone or guitar** (`instruments.html`). It explains the four instruments, choosing yours, songs with their own instrument, song sheets, playback and exports, Free Practice, and left-handed diagrams.
- **The web player has Left-handed** under Display: every chord diagram mirrored on that device, on the song sheets, prints and Free Practice.

### AI prompts
- **The "ready to practise" prompt starts with a menu.** The AI asks which parts you want first: 1 Format, 2 Timing, 3 Parts, 4 Chords, 5 Strums, 6 Check by ear, 7 Practice notes, or A for all of them. Answer `1 2 5`, say, and come back for the rest later.
- **The prompts are plain text files** in `src/ai-prompts/` (`ai-convert.txt`, `ai-practice.txt`). The desktop app, the web player and the website all use them, so one change reaches everything. The README there says how.
- **The website's Bring your songs page** explains which prompt to use, the menu and what comes back. It links straight to them at `songs.html#ai-prompts`, as the README does.

## v4.63.0 · ChordPro: bar lines, songbook marks and bold or italic words come and go

*6 Nov 2026*

### ChordPro export: closer to what other apps understand
- **Bar lines** (`| C | G D | % |`) go out as a ChordPro chord grid, a cell for each beat: `| C . . . | G . D . | % |`. Chord lengths come across exactly (`| D:3 A:1 |` is `| D . . A |`), with the line's label and `(x2)`. Before, they went out as a line of text.
- **Songbook marks** go out as a chord with a note above it, so other apps show a real chord name instead of "C↓" or "x": `[C↓]` is `[C][*↓]`, `[x]` is `[*x]`, `[Bm7.Am7]` is `[Bm7][*+][Am7]`, and a bar marker is `[*|]`.
- **Bold, italic and underline** can go out as ChordPro markup (`<b>`, `<i>`, `<u>`), with a harmony part in italics: tick **with bold, italic and underline (ChordPro markup)** in Export, or the tick under ChordPro in the web player's Download. It's off to start with, because apps that don't know the markup show the tags.
- **Everything comes back into ukemusic as it was written.**

### ChordPro import
- **Grids from other apps come in as bar lines with their beats** (`| G . D . |` is `| G D |`, `| D . . A |` is `| D:3 A:1 |`), with `%` and `%%` repeats, the line's label and `x2`. Before, they came in as a list of chords.
- **Markup** (`<b>`, `<i>`, `<u>`, `<strong>`, `<em>`) comes in as bold, italic and underline; other tags are taken out.

### The ChordPro page
- **A new last section**: everything in ukemusic's own notation, what it becomes in ChordPro, what other apps show, and what can't be converted. Tables on the page with a `|` in them now show properly.

## v4.62.0 · Web player: your instrument for every song

*6 Nov 2026*

### Your instrument in the web player
- **Under Your songs there's now Your instrument**, and on your first visit the web player asks what you play. Songs that don't have an instrument of their own use it, new songs are made for it, and Free Practice opened from Your songs is for it.

### The website
- **The Free Practice page** says it follows your instrument (ukulele with high or low G, baritone ukulele or guitar) and mentions the Chords by key sheet. "Is it only for ukulele?" has a fuller answer, and the README says the same.

## v4.61.0 · Free Practice: chords by key, and progressions from memory

*19 Nov 2026*

### Chords by key, to print
- **Free Practice → Chords & changes → Chords by key, to print**: two pages made for your instrument (and left-handed, if you've set that).
  - Page 1 has a row for each key: the chords that belong together (I, ii, iii, IV, V, vi and V7) with their shapes. The four that play most songs (I, IV, V and vi) are shaded, and each key's relative minor is named, since it shares the row.
  - Page 2 has the common progressions written out in every key: four major and four minor, plus a few lines on how to practise them.
- **The keys suit the instrument**: C, G, F, D, A and B♭ on ukulele; G, C, D, A, E and F on baritone and guitar.
- **Where it goes**: on the desktop it's a PDF in your songs folder, in Practice sheets, and it opens straight away. In the web player it opens the browser's Print, where you can save a PDF.

### Progressions from memory
- **A new exercise in Chords & changes.** It gives you only the key and the numbers ("In D major: I – V – vi – IV") and plays a backing. You find the chords; they appear, with their shapes, the second time round (or the third, or never).
- **Each Start picks a new progression and key** for your instrument, major or minor (you can switch either off).

### Minor progressions
- **Common progressions has four minor ones**: i–iv–v, i–iv–V7–i, i–VI–III–VII and i–VII–VI–V (the Andalusian). Each is played in the key's relative minor (in C: A minor).

## v4.60.0 · Free Practice follows your instrument, baritone and guitar too

*19 Nov 2026*

### Free Practice for your instrument
- **Free Practice now uses your instrument**: the one in Settings → All songs, or the open song's if you come from a song. Before, it kept the instrument it was first opened with, so most people only ever had standard ukulele. All 39 exercises work on ukulele, ukulele with low G, baritone ukulele and guitar: chord shapes, the fretboard, scales, tunes and the backing all follow the instrument.
- **Instrument / tuning** in an exercise tries another instrument until you close Free Practice; the exercise starts again for it.
- **On baritone and guitar the exercises start where those players start**: G, Em, C and D instead of C, Am, F and G (F is a barre there), the first barre is F, and the 12-bar blues is in E.
- **Picking patterns are named with your strings** (on a baritone or a guitar: Up: D G B E).
- **Your own changes to an exercise, and your one-minute-change scores, are kept for each instrument**, so a guitar score isn't compared with a ukulele one.
- **Fixed:** an exercise opened straight from a song (right-click a chord → Practise changing, or Learn's practise buttons) wouldn't start.

## v4.59.0 · ukemusic asks what you play, the first time

*19 Nov 2026*

### Your instrument
- **The first time ukemusic starts, it asks what you play**: ukulele (soprano, concert or tenor), ukulele with low G, baritone ukulele or guitar. Then it asks where to keep your songs, as before.
- **Settings → All songs starts with Your instrument.** It's the default for every song that hasn't been given an instrument of its own.
- **A new song is made for your instrument, and keeps it.** If you change the default later, songs you've already made stay as they are. A song saved as a new song, or written out with a picking pattern, keeps the instrument of the song it came from. A folder of ChordPro files is imported for your instrument.

## v4.58.0 · Right-click menus

*6 Nov 2026*

### Right-click menus
- **Right-click wherever you can type** (the song, your notes, a song's details, Settings) for **Undo, Redo, Cut, Copy, Paste and Select all**. A misspelt word in your notes or details shows spelling suggestions and **Add to dictionary**. Right-click text you've selected in the preview to **Copy** it.
- **In the song itself, right-click a chord** for **Chord shape for G…** (choose the shape you play) and **Practise changing G to Am** (Free Practice's chord switching, with that chord and the next one in the song). The names are the chords as the sheet shows them, in the key you're viewing and with your capo.
- **Anywhere in the song**, the menu also has **Paste from website…**, **Tidy chords above words** and **Insert tab block**. Paste goes where you right-clicked, and a tab block goes on the line below it.

### The website, for search engines
- **Every page has a title and description of the right length** for Bing and Google (titles under 70 characters, descriptions under 160), and the short ones (Perform, Practise, Teach…) say more about what's there.
- **The guide pages and the gallery's song sheets** now have their own address and description for search engines, and the web player has one main heading. The gallery's song sheets are in the sitemap.
- **The website is checked before it goes up.** Every page is checked as search engines check it (title and description lengths, its address, one main heading, picture descriptions, links that work, the sitemap); if any page fails, the website isn't updated and the problem is listed on GitHub. `npm run site-check` does the same check on your computer.

## v4.57.0 · A song's settings are kept when you Save

*19 Nov 2026*

### A song's settings are saved with the song
- **Changing the instrument, tempo, time, key shift, the song's details or any of its settings now counts as an unsaved change**, the same as changing its words. The badge says **Unsaved changes**, **Save** keeps them, and closing the song or the app asks **Save, Discard or Cancel**. Before, these changes were written into the song straight away, so closing never asked and it looked as if they hadn't been kept.
- **Save version** and **Remove version** still keep the version at once.
- **A new song you haven't saved yet keeps its own settings.** Choosing an instrument (or tempo, or a ribbon setting) for it used to change the default for all songs; now it goes with the song when you save it. The defaults are in Settings → All songs, which still saves as you change them.

## v4.56.0 · Paste from a website, with help from an AI chat

*4 Nov 2026*

### Help from an AI chat, in more places
- **File → Paste from website** has a second prompt, **Copy AI prompt: ready to practise**: as well as putting a sheet into ukemusic's format, it asks the AI to give each chord its length (so playback follows the recording), name the parts the same way each time, suggest strums for your level, and list what to check by ear and how to practise the hard bits. It takes the sheet you've pasted in the window or, if that's empty, the song that's open, with its title.
- **An "open an AI chat" link** beside the prompts opens Claude in your browser (any AI chat will do).
- **The web player** has both prompts and the link under **Edit → Help from an AI chat**.
- **The website's Bring your songs page** has both prompts to copy, and the link.

### Tidier spacing between parts
- **No more double gaps before a heading.** Blank lines just before a part's heading (one or several) showed as well as the heading's own space. Now only the heading's space shows, and two or more blank lines in a row inside a part show as one. It works with every style set, including ones you've changed. With the part names hidden, the blank line still separates the parts.

### The website's pictures
- Every picture on the website and in the gallery is retaken from the app as it is now (`npm run site-pictures`), and the gallery has the Two-page Stage PDF.

## v4.55.0 · Strum patterns on one line; songs try to fit one page

*4 Nov 2026*

### The one-line strum box for every song
- **Strum patterns are shown on one line by default**: the time, arrows, letters and the pattern's name, and now **the tempo** on the song's first pattern (`3/4  120 bpm  ↓ · ↓ ↑ ↓ ↑  D>-DUDU  Waltz`). The info boxes, with the count under the arrows, are still in Display → Strum patterns → Show as, and in Settings.
- **For every song, once:** your settings move to One line, and a strum style a song had of its own from before is let go. A style you choose after this, for all songs or for one, is kept. The web player uses One line too.

### The Two-page Stage PDF: one page when it fits
- **It now tries one page first.** If the whole song goes on one page without the text getting smaller than your smallest size (12 pt to start with), you get one page; otherwise two, as before. Before, a song that the ordinary Stage PDF squeezed onto one page could come out on two. With the public-domain songs it's now never longer than the Stage PDF, and five of them that take two pages there fit on one.

### The website, for search engines and AI assistants
- **A Free Practice page** (`/practice/`): all 39 exercises by category, with their levels and aims, the routines, how progress works, the public-domain songs, and **Start free practice**. It's made from the practice catalogue itself, so it always matches the app.
- **`app/#practice`** opens the web player straight into Free Practice.
- **Every page** has a canonical address and share-preview tags. The home page and the practice page have structured data (schema.org), and there's a **sitemap**.
- **The web player** has a proper title and description, and says what it is when JavaScript is off.
- **The home page** says it's free, open source and has Free Practice in its title and description, and no longer says the web player can't edit songs (it can, since 4.47).
- **README:** a "What is ukemusic?" section at the top.
- The audit, the facts it checked, and the steps for Search Console, Bing and GitHub are in `docs/discoverability-audit.md` and `docs/discoverability-checklist.md`.

## v4.54.0 · Minor updates: fixes and small changes

*2 Nov 2026*

### Three PDFs to choose from: Chord sheet, Stage, Two-page Stage
- **The Export box now has three separate choices at the top**: the **Chord sheet PDF** (your style set, for printing), the **Stage PDF** (big and bold, for playing from) and the **Two-page Stage PDF** (for a music stand). The Stage PDF used to come with the chord sheet PDF every time; now you tick the ones you want. The web page (under More formats) still comes as both copies.
- If you'd saved "Make these my usual" with the chord sheet PDF ticked, the Stage PDF stays ticked too, as before. Until you choose, the chord sheet and Stage PDFs are ticked.

### The Two-page Stage PDF
- The song laid out to fit two pages, so there's no page to turn mid-song. It goes in the Stage folder (and the gig folder, if you have one) as "… (stage, two pages).pdf".
- **Its choices are on the ribbon's Export tab (Two-page Stage)**: the chords **above the words**, **in the words** (which fits the most) or **as the Stage format**; and the **smallest text**, 11 to 14 pt (12 pt to start with). They're also in Settings → Stage copies; both places stay the same.
- It fits the song in this order, stopping as soon as it fits: the text as big as will go (up to the Stage size, down to the smallest size you choose); then the gaps closed up (no blank lines, less space between parts); then two columns a page, with a line between them; then a repeated chorus printed once ("Chorus — as before"). A verse or chorus is never split across columns or pages unless it's taller than a whole column. A song that fits on one page at the Stage size stays on one page.
- The words are bold, so the smaller sizes stay easy to read at a music stand.
- A song too long for two pages even then takes a third page, rather than going smaller (the export message says so, and suggests chords in the words or a smaller size on the ribbon).

## v4.53.0 · Minor updates: fixes and small changes

*2 Nov 2026*

### Tidier ribbon buttons
- Ribbon buttons size to their text with a small minimum, wrap longer labels, and align icons and controls at the top. Dropdowns keep the room their choices need.
- File uses **Close**, **Save**, **Save new**, **Rename**, **Versions**, **Import file**, **Paste from web**, **Tidy chords** and **Setlist**. Archive is removed from this ribbon; library archiving remains available.
- Write uses **Insert tab**, **Chords**, **B I U**, **Guess key**, **Patterns**, **Undo**, **Redo** and **Writing**. Strums moves to **Help → Strums**; the redundant “Selected words” label is removed.
- **This song** is renamed **Song**, with its controls unchanged.
- Learn uses **Play in new key**, **Practise trouble spots** and **Circle of fifths**. The chord-help button says **Play with fewer chords**, **Play with chord numbers** or **Play without chords**, matching the chosen help in both desktop and web.
- **Choose picking** replaces **Change here**; it still changes the pattern from the current line onwards. Picking help uses the new name.
- Ribbon tabs share one height so switching tools does not move the song. Inactive tools stay hidden and cannot receive keyboard focus.
- **The ribbon no longer wraps onto a second row in a smaller window.** When a tab's tools don't fit, groups fold from the right into a single button each (**Practice ▾**, **Strum patterns ▾**…), which opens that group below it. The tabs close up a little in a narrow window, so Hide and Close stay in view.
- **One layout on every tab.** Large buttons have the icon over the name; smaller controls sit in neat columns of two rows, all lined up from the top, with the group's name underneath. A group with one setting is named by its group (no label repeated above it); a group with two settings labels each beside it (Tempo and Time, Sound and Feel, Set and Show).
- Some groups are split so each name says what's in it: File has **Save** and **Song file**; Song has **Tempo and time** and **Strum where none is written**, with the written strum shown under it; Play has **Play**, **Full screen**, **Practice**, **Sound and feel** and **Count in and voice**; Learn has **Play from memory**, **Test yourself** and **Another key**; Picking has **The tune**. On Song, the key's − and + sit under the key, beside Keys ▾.
- A setting this song has its own value for says so in its group's name (**· this song**).
- **Accompaniment is now called Picking.**
- Section captions provide context below the controls, with fewer repeated labels above. Play uses **Loop current section**, **Speed up each loop**, **Auto feel** and **Even**. Detailed explanations remain in the bottom hint line; dropdowns retain accessible names.

## v4.52.0 · Minor updates: fixes and small changes

*30 Oct 2026*

### Compact Stage copies by default
- **Compact** (the chords in the words, the fewest pages) is now the Stage format for every song, unless you choose another. Settings from before this version move to Compact once; choose Clear, Brackets or Heavy again in Settings → Export, or for one song in Export → Stage, and it's kept. Compact is first in the lists.

### Fixed
- The **Changes**, **Next chord?**, **Circle**, **Picking**, **Trouble spots** and **About** windows in the desktop app had lost their look in 4.50 (a huge chord shape filled the Changes window). Their styles are back.
- The pick pattern "Up, twice a bar" no longer says "a bar of 4/4" on a song in 3/4.

### The website and README
- A **Gallery**: real files made by the app from three public-domain songs (chord sheets, Stage copies, learn sheets, pick sheets, words only, a songbook, and the song as a web page, ChordPro and Markdown), to open and look through.
- New pictures throughout, showing this version. The README has them too, with a quick tour.
- The home page heading has no stray "C" over "songs".

## v4.51.0 · A clearer song page in the web player; safer saving

*30 Oct 2026*

### A clearer song workspace
- The web song sheet opens with the words visible. Introductory chord shapes, tune notation and rhythm sit in an optional Song overview; the stopped player is compact on a phone.
- Playing choices are labelled as personal to this song on this device. Reset playing choices returns to the song's saved settings. Original key, sounding key and capo chord shapes are shown together.
- Settings separates playing controls from Display preferences. Labels now use Instrument, Accompaniment, Time signature, Details, Song sheet, Stage copy and Group screen.
- Jump to section and a selected line's Play from here make passages easier to reach. Play now pauses and resumes without losing position; Restart and Stop remain explicit. Desktop has a compact transport above the ribbon and an original-key/full-speed reset.
- Accompaniment is directly accessible. Choosing a picking pattern keeps the chooser open; Hear example and Play in Karaoke are separate actions. The desktop distinguishes written patterns from the fallback for unmarked passages.

### Safer editing and accessible playback
- Failed web saves keep the editor open and retain unsaved changes. Retry save and Save a local copy provide recovery. Saves are serialized so typing during a write cannot lose the latest changes.
- Shared Dropbox songs clearly say that archiving affects other devices and folder members, and explain recovery through Archived songs.
- Karaoke and the web Group screen isolate background controls, move focus into the screen and restore it on close. Karaoke lines can be played from the keyboard; editor tabs support arrow-key navigation.
- The Group screen previews its song queue. Download includes Print / Save PDF, and editing provides optional insertion-button help while preserving the editing position when returning from Preview.

## v4.50.0 · Free Practice easier to start and come back to; your practice kept

*30 Oct 2026*

### Free Practice: easier to start and return to
- Exercises open straight away. Optional **Help** contains instructions and a goal for that exercise only, with a **Close help** button that stays visible on a phone.
- **Recent exercises** shows the last three distinct exercises you started. It survives closing and reopening; browsing or watching a demonstration does not move an exercise into the list.
- A short **Start here** route offers three beginner exercises. Each exercise shows what a successful round should feel like.
- The phone playing view keeps the exercise and Start/Stop in view. **Edit settings** opens the controls; **Back to playing** returns to the exercise. Tempo can be changed without opening settings.

### Keep your practice
- Progress, recent history, personal exercise settings, scores and routines are saved in the public web player between visits. They stay on that browser/device, separately from Dropbox songs. Desktop practice continues to use `practice.json` in the songs folder.
- **Keep your practice safe** provides a separate practice backup and restore. Song backups continue to hold songs; practice backups include routines, settings and history.
- Each exercise starts with its own defaults and remembers your changes. **Reset exercise** restores its starting setup. Opening Soft and loud no longer changes the next rhythm exercise.
- **That was clean** is available after playing a full round. Clean results keep the setup they were played with, so the best tempo for one chord pair is separate from another. Increasing the tempo by 5 bpm is optional.

### Timed changes and routines
- In **One-minute changes**, play for a full minute, then enter your total and press **Save score**. A partner can still use the live counter. Each transition counts once; a return trip counts twice.
- Back, Escape, Close and changing exercises stop abandoned attempts, including their separate timers. Scores keep the identity of the exercise that was timed.
- Routines can capture an exercise's saved personal setup: chord pair, key, pattern, instrument and tempo. Steps can move up or down. One-minute changes always occupies one minute and waits for its score before advancing.

### Other practice improvements
- Instrument/tuning and handedness are visible in practice. Left-handed diagrams and the animated fretboard follow the selected handedness; background controls cannot receive keyboard focus while practice is open.
- Progressions, scales and blues offer all twelve keys. Three-note noodling now uses exactly three pitch classes.
- Ear training offers 2–6-note phrases, **Repeat this phrase** and **New phrase**. **Make a melody** clearly creates a song template with empty tab; it does not record your playing.
- Shared desktop/web practice checks and regression tests cover storage, old-data migration, recent history, saved settings, contextual results and timer cleanup.

## v4.49.1 · Minor updates: fixes and small changes

*29 Oct 2026*

### Learn sheets for songs that change key
- A `{key: G}` above the song's first chord is the key the song is in, not a key change (a song with `{key: G}` before verse 1 and `{key: A}` before verse 3 was said to be in D).
- The chords are listed in each key: "The chords in G", then "After the key change: the chords in A". A chord that comes in both (E7) is listed in both, with what it does in each: in G it leads into A, the new key.
- Chord map: a part that comes again in the new key says so under it: "Verse 3 and Verse 4: the same in A, the same numbers. Play A for G, A7 for G7, D for C, E7 for D7."
- The chord map leaves out the tab's bars (the Picking section has them).
- The circle of fifths is drawn for the key the song starts in, with a note on where the key change moves home.

## v4.49.0 · Key changes in songs

*29 Oct 2026*

### Key changes
- **`{key: A}`** on a line of its own: the song changes key there ("Folsom Prison Blues" moves from G up to A). The sheet shows a small **Key change: A** mark; karaoke says it as it comes; changing the key you play in, or rewriting the song in another key, moves it too; ChordPro saves it as `{key: A}` mid-song, and a second `{key}` in a ChordPro file comes in as a key change.
- **Learn counts the chords after a key change in the new key**, so a verse a tone up is still the same verse (one pattern to learn, and the learn sheet says so: "Verse 3 is Verse 1's chords, up a tone"). The chords on the learn sheet are numbered in the key they come in, and its key reads "G major, then A major (Verse 3)". The song's key is guessed from the part before the change (a song half in G and half in A was being called D).
- **Learn spots a key change you haven't written**: one that comes and stays to the end. The learn sheet and Chord patterns say "It seems to move up a tone to A at Verse 3: write {key: A} on a line above it".
- **The chord that leads into it**: when the chord just before is the new key's five (E7 into A), Learn says so: the pivot, or turnaround.
- Fixed: a `{melody}` or `{pick}` line inside a verse no longer splits it into separate parts in Learn.

## v4.48.0 · Eight more chord progressions recognised; sync through Dropbox

*29 Oct 2026*

### Learn: more of the chord patterns players know
- **Eight standard progressions added**, so Learn, the learn sheet and Chord patterns name them: **Eight Days a Week** (I – II7 – IV – I), the **garage-rock riff** (I – IV – V – IV: "Wild Thing", "Twist and Shout"), **Pachelbel's Canon** (I – V – vi – iii – IV – I – IV – V: "Streets of London"), **Salty Dog** (VI7 – II7 – V7 – I: "Sweet Georgia Brown"), the **minor four** (I – IV – iv – I), **Creep** (I – III – IV – iv), **minor rock** (i – VI – VII – i) and **Watchtower** (i – VII – VI – VII).
- **A part that's one loop says so.** When a pattern is the whole part, its note adds "Here it's the whole part, round 8 times". When the loop has no famous name, it's still marked as **One loop**: these four chords, round and round, learn them and you have the part.
- **Round the circle** anywhere: four or more chords each a fourth up from the last (Em → Am → Dm → G) are marked even when they don't end at home (the named Circle only counted vi – ii – V – I).


### Your songs in Dropbox, from the web player
The web player can keep its songs in the desktop app's own songs folder, in Dropbox: one set of songs, changed anywhere. Change a song on the iPad and it's in the folder on your computer a moment later (Dropbox syncs it); change it on the computer and the iPad has it the next time it syncs.
- **Dropbox…** (in the web player's song list, on the website): sign in to Dropbox, then choose the songs folder (the one the desktop app uses, with a folder for each song). The songs there replace the public-domain ones; songs you already had on the device can go into the folder too (it asks once).
- It reads and writes the song folders exactly as the desktop keeps them: `Title/Title-song.txt`, `song.ini` (key, tempo, artist…) and `notes.txt`. Exports, history, learn sheets, setlists and Archived songs are left alone. A new song becomes a new folder; renaming a song renames its folder and file; deleting one moves it to **Archived songs** in the folder (so the desktop can bring it back).
- It syncs when it opens, a few seconds after you change a song, when the connection comes back, and with **Sync now**. Only the files that changed are sent.
- **Changed in both places** between syncs: nothing is lost. The computer's version stays as the song, and this device's is kept beside it as "… (changed on this device)", in both places.
- The songs are still kept on the device, so it all works without a connection; changes wait and go when it's back.
- Signing in uses Dropbox's own page (PKCE: no password or secret is kept, only the sign-in on that device). On a Home Screen app on iPhone or iPad, Dropbox shows a code to copy back. **Disconnect** stops syncing and keeps the songs on the device.
- It needs a free Dropbox app key, made once at dropbox.com/developers: the steps are on the website's Phone and tablet page.

## v4.46.0 · The words colour in as they're sung; the shapes drill in order

*28 Oct 2026*

### Playing beside the editor
- **The words being sung colour in word by word**, in the desktop preview and now in the web player too. Before, a coloured band swept across the line's whole box, so a line that wraps onto two rows (a long line, or Chords in the words) filled both rows at once. Now each word is coloured as it's begun, along the first row and on into the second, as you read it.

### Practice
- **Chord shapes drill: Order.** **In turn, as typed** (now the usual) goes through the chords as you typed them, round and round, so a song's changes (`Dm Dm F G`) can be drilled in its order; **Mixed up** is the old way (any order, never the same chord twice running). Learn's "practise the shapes" still mixes them up.


## v4.45.0 · The web player keeps and edits your songs

*28 Oct 2026*

### The web player: write and keep your songs on a phone or tablet
The web player (ukemusic in the browser: iPad, iPhone, Android, or any computer) now keeps your songs on the device and lets you write and change them, not just play them.
- **New song** and **Edit**: the words and chords in the same editor as the desktop app, with the chord sheet beside it (on a narrow screen, behind **Preview**). Buttons type the brackets that touch keyboards hide: `[ ]` chord, `[[ ]]` heading, `{ }` strum, `|` bar, ♪ tune. **Details** (title, artist, year, written by, key, capo, tempo, time, tags) and **Notes**; **Make a copy** and **Delete**. Changes are saved as you type.
- **Add songs from files…**: pick song files from the Files app, Google Drive or Downloads: ukemusic's own (`…-song.txt`), ChordPro (`.cho`, `.chopro`, `.pro`, or ChordPro in a `.txt`), chord sheets with the chords above the words, a **zipped songs folder** (each song with its key, tempo and notes), or a backup. You see what's new, what's changed and what's the same before anything comes in; songs you've changed on the device are kept unless you say so.
- **Back up all songs**: every song in one file, through the share sheet (Save to Files, Drive, Mail…) or as a download. It's the same format as the desktop's file for the web player.
- Songs are kept in the browser's own database (IndexedDB) and the browser is asked to keep them; songs kept by earlier versions move across by themselves. A song changed on the device is marked **changed here** in the list until the desktop app has it.
- The public-domain songs shown at the start become yours as soon as you write or change a song.
- **A proper web app.** It has a web app manifest and icons, so **Add to Home Screen** (iPhone, iPad) and **Install app** (Android, Chrome and Edge on a computer) give it its own icon and window. And it **works offline**: once opened with a connection, the page, the songs, the sounds and the fonts are kept on the device, so it opens and plays with no signal; a new version arrives the next time it opens online.
- **Website: Phone and tablet**, a new page: putting it on your Home Screen (iPad and iPhone, Android, a computer), bringing songs in, writing and changing them, keeping them safe, and taking them back to the computer, with a warning that on iPad and iPhone the Home Screen app keeps its own songs, separate from Safari's. Linked from the home page, Bring your songs, the footer and the web player. The Teach page uses the new names (Add songs from files…, Phone and tablet…).

### Desktop: Phone and tablet…
- **Phone and tablet…** in the library (beside Export every song…): **Save songs for the web player…** (every song in one file, as before, when the button had gone missing) and **Bring in songs from the web player…**: choose the web player's backup and see the songs written or changed there, each with a tick box. New songs are added; changed songs are updated, keeping the earlier version in the song's history and a line in its notes. A song that's only different because it changed on the computer since is left alone.

## v4.44.0 · Pick: fingerpick a song, with five patterns and a pick sheet

*28 Oct 2026*

### Pick: fingerpick a song instead of strumming
A new **Pick** tab. The chords stay; your right hand picks a pattern instead of strumming.
- **Pattern** (saved with the song): five standard ukulele patterns, easiest first, played a finger to a string (thumb g, index C, middle E, ring A):
  1. **One string a beat:** g C E A.
  2. **Up, twice a bar:** g C E A g C E A.
  3. **Up and back:** g C E A E C (made for 3/4 and 6/8).
  4. **Pinch and roll:** g+A, C, E, C.
  5. **Alternating thumb (Travis):** the thumb on every beat, swapping g and C, the fingers on E and A in between.
  Each has a 3/4 and a 6/8 version. On a guitar the thumb takes the chord's bass note and the fingers the top three strings. Marked strums ([C↓], {stop}) stay strummed, and a chord that changes mid-bar starts the pattern again.
- **Play** and **Karaoke** play the song picked; the strip shows each string as it's picked.
- **Pick sheet:** the song laid out like a fingerstyle songbook: the pattern counted out (count, finger, string), the chord boxes, then each line as tab with the chord over the bar where it starts and the words under it. A PDF and a web page in the song's learn folder, and in **Export** (under *To learn from*, also for every song).
- **Tab in steps…** (moved here from Learn): for a song with its own tab. Tab written in the song is always played and shown as written; the pattern is only for the chords.
- **How it works:** a short explainer: picking to sing along to (the pattern is the accompaniment; a picked solo, with the tune on top, needs the song's tune written in: then the Chord melody pattern makes one), singing over it, the fingers, the patterns, how tab and chord boxes go together, and songs with their own tab.
- **The tune.** A song can carry its melody, a line at a time: `{melody: E E F G | G F E D | C C D E | E. D/2 D2}` above the words, by note name in the written key (E2 two beats, E/2 half, E. dotted, r a rest; each note the nearest to the one before, ' and , for octaves; a short first bar is a pickup). Or in ABC: `{melody abc: …}`. Verses share the tune: a line without one borrows it from an earlier line with the same chords. Tunes move with the key, and when a song is rewritten in another key.
  - **Pick → Play the tune** plays it quietly over the chords while you learn.
  - **The tune as notes.** A song with its tune written in shows it as music on a staff: by default **a strip at the top**, each tune once (verse 2 isn't drawn again) with its chords above the staff; or **over every line**, like a printed songbook; or hidden (**View → The tune**, saved with the song; the default in Settings → All songs). Treble clef, at the pitch sung, with the key signature of the key you're playing in (or, when the key is only guessed from the chords, the one that fits the tune), ties across bar lines, beamed eighths, triplets and pickups. In PDFs, web pages and the web version too; not on Stage copies. The note being sung lights up as the song plays. The music symbols are the Bravura font's (SIL Open Font License).
  - **Chord melody**, a sixth pattern: a picked solo, the tune on the top strings from the chord you're holding with a chord note under it on beat 1. The pick sheet shows it as tab, pickup and all.
  - Ode to Joy, Amazing Grace, Brahms' Lullaby and Scarborough Fair have their tunes written in. (Scarborough Fair's held chords are now as long as the tune holds them: `[Amx2]`, `[Gx2]`, so it plays at the pace it's sung.)
- **Write out ▾ → The whole song** (Pick): makes a new song in your library with the picking written out as tab you can edit note by note: each picked line in a `` ```tab 4/4 `` block, chords over the bars, words under them, pickups at the end of the bar before. The dialog sets the name, pattern, key, chord names and words, says how many lines it will write, and opens the new song. Lines that aren't picked (N.C., a marked strum), headings and the song's own tab are kept as they are. The original isn't changed. The new song keeps the pattern it was written out with (shown on its Pick tab).
- **Stop** on the Pick tab, beside Play.
- **ChordPro:** `{pick}` and `{melody}` lines are exported as ChordPro custom directives (`{x_ukemusic_pick: …}`, `{x_ukemusic_melody: …}`), which other ChordPro apps ignore and ukemusic reads back. (Before, their contents leaked into the words of the export.) Tab written out by its bars keeps its time (`{x_ukemusic_tab_time: 4/4}`), and a song using any of ukemusic's own directives starts with `# ukemusic:` comment lines (which ChordPro never shows) explaining each one; ukemusic leaves them out on import. See CHORDPRO.md.
- **ChordPro and ABC tunes.** Export → ChordPro has a new option, **with the tune as notation (ABC)**: a song with its tune written in also gets it as an ABC block in each section with a tune of its own, which ChordPro apps that draw ABC show as a stave (off by default, as other apps may show it as text). Bringing ChordPro in, an ABC tune in the file is shared out over the lines after it, bar for bar, and becomes `{melody}` lines when the bars match; when they don't, it's kept on the song's ChordPro tab and the import says so. Exports in another key now move the `{melody}` lines with the chords.
- **Change the pattern as the song goes:** a `{pick}` line changes it from there on, like a strum line: by name (`{pick: up and back}`, `{pick: travis}`), your own by string (`{pick: g C E A E C}`, `g+A` together, `-` a rest) or by finger (`{pick: p i m a m i}`), named to use again (`{pick V: …}`, then `{pick V}`), or `{pick: strum}`. The chords stay chords. **Pick → Change here** adds the line at the cursor; the pick sheet marks where the pattern changes.
- **Pick → Write out ▾ → This line:** just the line at the cursor becomes tab, there in the song, to change single notes; the rest stays chords and patterns (a tune it had moves to the next line that was sung to it). Edit → Undo takes it back.
- **`` ```tab 4/4 ``**: tab with a time after the word tab is timed by its bars (each |…| a whole bar) instead of by the spacing, so held notes and slow patterns play exactly. Plain `` ```tab `` blocks play as before.
- **First note** (Info → The music): the first note you sing. It's sounded with the first click of the count-in, in the key you're playing in, shown in karaoke and on the pick and learn sheets, and there's a **First note** button on the Pick tab. Set for Amazing Grace, Ode to Joy, Brahms' Lullaby and Scarborough Fair.
- **Two classical songs** in Public Domain Songs: **Ode to Joy** (Beethoven, with Henry van Dyke's words) and **Brahms' Lullaby**, set to be picked. Four songs now link to published picking arrangements.
- **Web player:** Learn → **Pick** has the patterns, the pick sheet and the same explainer; the Strum menu can pick too.

## v4.43.0 · Fingerstyle: picking from a song's tab

*19 Nov 2026*

### Fingerstyle: learning tab
- **Learn → Picking…** (and **Learn → Picking in steps** in the web player) learns a song's tab in layers, each step played in karaoke:
  1. **The chords, strummed:** each bar of tab played as the chord shape it sits in, so your fretting hand learns the changes first.
  2. **The picking on open strings:** the same picking with every string open, so your picking hand learns the pattern on its own.
  3. **Both, slowly:** the tab as written at two-thirds speed.
  4. **Both, in time.**
  Tap a line to start from there; the step is kept.
- When a passage of tab sits on chord shapes, ukemusic says so, bar by bar: "Hold C, pick g-C-E-A" (strings by name; g+A means picked together). A passage that doesn't (a tune, picked note by note) is left as a tune: no shapes are named, and step 1 plays its notes slowly instead of strumming chords that aren't there.
- **From memory** fades the tab too: "first time only" shows a passage the first time and hides it after (tap to see the shapes and picking); "as numbers" shows the shapes and patterns instead of the tab.
- The **learn sheet** has a **Picking** section: each passage once (with ×2 when it comes twice), bar by bar.

### Changed
- **Learn → The changes…** is now **Changes…**, so the Learn tab still fits on one row.

## v4.42.0 · Learn in the web player

*27 Oct 2026*

### Learn in the web player
The web player has a **Learn** button beside Karaoke, with the same analysis as the desktop app:
- **From memory:** karaoke with the chords fading: each part's chords the first time it comes and a `?` after that, then numbers only, then none. Tap a `?` to see the chord; when you close, it says which ones you looked at. The chord shapes are hidden so they don't give it away.
- **Next chord?:** the quiz on the song's changes, with each answer to hear first.
- **Learn sheet:** shown in the player, in the key and capo you're using, to print (or Save as PDF) or download as a web page.
- **Chord patterns** and the **circle of fifths**, to read.
- On a phone, the play bar puts its buttons on one row and the chord now and the tempo below (with Learn added, they no longer fitted).

Trouble spots, exporting learn sheets and the Exports tab stay in the desktop app: the web player plays songs rather than keeping files.

### Copy AI prompt
- **File → Paste from website** has a **Copy AI prompt** button: it copies a prompt that tells an AI chat (Claude, ChatGPT, Gemini…) ukemusic's song format. Paste it into the chat with a difficult chord sheet (a PDF, a scan, the timing written in words), then paste the answer back here. It's the same prompt as on the website's *Bring your songs* page.

### Fixed
- A setlist with long song names or artists ran its rows under "Adding songs" beside it. Long names are now cut short with "…".

### A new website
- **The front page** now starts from what you want to do, not just chord sheets: *Bring your songs. Learn them, practise them, play them together.* Six doors (Learn, Practise, Perform, Teach, Chord sheets and Bring your songs) and a plain choice between the web player and the desktop app.
- **A page for each purpose:** Learn, Practise, Perform, Teach and Chord sheets, each with what it does on your own and in a group, pictures, and which version suits it best.
- **Bring your songs:** every way to get songs in (websites, club songbooks, ChordPro, typing) and **how to tidy a difficult chord sheet with an AI chat**, with a prompt to copy that describes ukemusic's format.
- New pictures from the app: a setlist, the Session screen going through it, the changes with finger tips, the chords as numbers, and a real Stage copy.
- How Learn works moved to `how-learn-works.html`; the song guide, ChordPro, How Learn works and What's new are linked from every page's footer. On a phone, the menu is a row under the name.

## v4.41.0 · Minor updates: fixes and small changes

*19 Nov 2026*

### Learn sheets, checked against eight songs
We made learn sheets for eight songs (four traditional, four from a songbook) and checked every part against the song. These are the fixes.

**The key**
- **A riff song's key:** the guess also goes by where the song's parts start. A song that starts most of its parts on one chord, starts on it and plays it as much as any is at home there, even when its chords fit another scale better (a funk riff on Dm, F and G is in D minor, not C major). Used everywhere the app guesses a key: the status bar, Info, the library, Guess the key (which now says why), the web player, Learn and Chord patterns.
- The status bar says 6/8 for a song in 6/8 (it said 6/4), and **This song → Time** has 6/8 and 2/4 (a 6/8 song showed a blank time there, and 6/8 couldn't be chosen).

**Major and minor keys**
- **What each chord does** depends on the kind of key: in C, A major "leads to two (ii)" and E7 "leads to the sad six"; in A minor, F is "away, warm" and D major is "a brighter four, borrowed (Dorian)". Fm in C is "the sad four, borrowed from the minor key".
- **A minor key's own five** (E or E7 in A minor) is family, the strongest way home, not "from outside it". The chords are listed in the right order for the kind of key.
- **Circle notes go by the numbers first:** "five to one", "four to one, the Amen sound" (only for IV to I; F → Am in A minor used to get it), "from home out to five". "Down a fifth" only for moves round the same ring.
- **Chords from outside the key say what they are:** "Fm: the sad four (iv), borrowed from C minor", "D7: the five of G (II7): it leads to G" (or "here used as a colour on the way somewhere else" when the song doesn't go there).

**Parts and words**
- The chord map names a part as the route does: "Chorus and Verse" when they share the chords (it said "Verse ×5, new words each time" for a song whose chorus repeats). The words say **the same**, **mostly the same**, **new, with some coming back**, or **new each time**; a part with no words (an intro) doesn't count.
- The first verse sung again at the end isn't called a chorus; the summary says "The first verse comes back at the end."
- A part made of two others says so: "= the start of B, then A".
- When the whole song is one chord pattern: "One chord pattern for the whole song: learn it once, then it's the words."

**Patterns**
- New: **Five of five (II7–V7–I)**, D7 G7 C, the old-time and music-hall favourite.
- Patterns are numbered in the order they come in the song; the same loop isn't marked twice (Four-chord pop and Sad four-chord); a short pattern isn't found round the end of a part ("C G7 | C").

**Documentation**
- A short paper on how Learn works out a song, where each idea comes from and how far to trust it: `docs/explanation/learning-a-song.md`. A shorter version is on the website as **How Learn works**, and the website's front page now has a Learn section.

**Wording and layout**
- Finger tips: "put your index finger across the G C E strings" (it said "on the across the").
- Chord diagrams that reach the 4th fret line up with the rest.

## v4.40.5 · Minor updates: fixes and small changes

*19 Nov 2026*
- **The Exports tab lists the learn sheets**, under *Learn sheets*: look at them there, open them, and see "old" on one made before the song last changed. **Delete all** and **Delete old ones** include them; your trouble spots are never deleted.

## v4.40.4 · Minor updates: fixes and small changes

*19 Nov 2026*
- **Learn sheets from Export:** Export → More formats has **Learn sheet (PDF and web page)**. Tick it and Export makes the song's learn sheet too, in its learn folder; with *every saved key* ticked, one for each key. **Library → Export every song…** does it for the whole library in one go.

## v4.40.3 · Minor updates: fixes and small changes

*19 Nov 2026*

### The learn sheet takes the best of Chord patterns
- It starts with **the chords and how they feel**: each shape with its number and what it does ("home", "tension (wants to go home)", "the sad home", "rock / Celtic colour"), home first, then IV and V, then the minors, then the ones from outside the key.
- **The song's route** shows the first words of each part, as Chord patterns does, and under it how much there is to learn: how many parts, which to learn first, and which parts are only bits of others.
- The separate "Patterns in it" list is gone when the chord map marks the patterns where they happen.
- Fixed: the words at the start of each chord-map row didn't appear on sheets made in the app.
- A home chord with a seventh (I7, like C7 in C) is "home, leaning on to four", not just "home".

## v4.40.2 · Minor updates: fixes and small changes

*19 Nov 2026*

### The learn sheet's chord map: words, patterns where they are, and what's really new
- **The words as cues:** each row of the chord map starts with the first words of its line ("Baby love, my baby love…"), so you can find your place and tie the chords to the singing. A part that comes more than once says whether it has **the same words each time** (learn them once) or **new words each time**.
- **Named patterns where they happen:** the bars of a familiar progression are shaded and numbered ①②, with a line under the part: "① Circle: Em Am D G (back to the start), vi ii V I, in the line “tell me, what did I do…”. Each chord a fourth up from the last, round to home." Each pattern is explained the first time and just named after that, so you learn the names as you go.
- **What's really new:** a part that's only the start of another says so ("Refrain = the start of C"), a last verse that repeats its opening says "C, then the start of C again", and a one-chord bit says "one chord". "Learn first" only picks a part that's really its own.
- A part heard once uses its name from the song (Baby Love's last verse showed as "Verse 3").
- **Chord patterns** shows the same: each named pattern with its chords and the line it's in (explained once), "the same words / new words each time", "= the start of C" on a part that's only a bit of another, and a line at the top saying which parts aren't really new.

## v4.40.1 · Minor updates: fixes and small changes

*19 Nov 2026*
- Fixed: Learn made its own guess at the key instead of using the one the app shows, and could get it wrong: Baby Love (in G) was called C major, and moved to C it came out as a learn sheet "in F" with the wrong numbers. The learn sheet, the numbers, playing from memory, the circle, the quiz and **Chord patterns** now all use the song's key (Info → Written in, or the app's guess shown in the status bar), moved with the chords. Chord patterns also follows the key you've moved the song to with − and + (it used to show the written chords).
- **Circle:** turned so the song's home chord is at the top, ringed, with "Key of G" in the middle and the key's chords numbered round it (IV to the left, V to the right, ii vi iii inside). It used to have C at the top whatever the key, a circle with no start.
- Fixed: the status bar's key ignored the key set in Info → Written in and always showed the guess from the chords.

## v4.40.0 · Learn: the circle of fifths, Next chord? and trouble spots

*19 Nov 2026*

### Learn: understand it, test yourself, fix the hard bits
- **Circle:** the circle of fifths with the song's chords lit, the key's family shaded and arrows for how the song moves, with plain notes: which chords are outside the family, and each change with its numbers ("G7 → C (V7 → I), 4 times: one step anticlockwise and home").
- **Next chord?:** a quiz on the song's changes. The words either side and the chord you're on; pick the next from four (each one can be heard first). You hear the real change after you answer, and get a score at the end.
- **Trouble spots:** the chords you looked at playing from memory, the quiz answers you missed and the lines you mark with **⚑ Trouble here** (or T) in karaoke, kept in the song's learn folder. **Loop it** plays the line round and round, slower and then faster; **Got it ✓** ticks it off. Flagged lines show ⚑ in karaoke.
- The learn sheet has the circle and your trouble spots.
- The Learn tab's labels are shorter so it all fits: From memory, Next chord?, Trouble, Shapes, Numbers, Play it, Circle, Patterns.

## v4.39.0 · Learn: play from memory, the changes, numbers on the sheet, a learn sheet

*19 Nov 2026*

### Learn: get a song into your head and your fingers
A new **Learn** tab, from the research on how musicians memorise: recalling a song beats reading it again, and fingers, ears and understanding all help.
- **Play from memory:** karaoke with the chords fading, in three steps: the chords the first time each part comes and then `?`, the chords as numbers only, or none. Click a `?` to see a chord; when you close, it lists the ones you needed. The chord shapes and the strip don't give the chords away.
- **The changes…:** every change in the song, the hardest first (moving a finger to another string is harder than sliding it; a finger that stays put helps), with what each finger does, both shapes, and **Practise** or **One minute** to drill that change in Free Practice. **Drill the shapes** runs the shapes drill with the song's chords.
- **Numbers on the sheet:** the preview shows the chords as numbers in the key (I IV V7…).
- **Play in that key:** from memory in another key of the same kind (major or minor), chords as numbers, with "I = G · IV = C · V7 = D7" at the top.
- **Learn sheet:** a PDF and a web page in the song's new **learn** folder (beside exports): key, time, tempo, strum and first chord; the song's parts in order; a chord map with each part once, bar by bar, a row per line, chords and numbers; the chord shapes; the five changes to practise with finger tips; the patterns in it; how to learn it; and a box for trouble spots.
- The learn folder isn't copied with a song to another library (it's made again from the song), and "Learn" can't be a song's title.

## v4.38.0 · Minor updates: fixes and small changes

*26 Oct 2026*

### Chords in the words, with their timing
- **Words templates:** a line where every letter is a dot and the chords sit in brackets at their letter (`[Dm:2]······· [F:1][G:1]····`). Paste the words on the line underneath and Tidy fills them in, every chord on its syllable however long it's written.
- **Tidy chords above words** understands chords written with strum marks and lengths (`Dm↓:2`), and several run together (`F:1G:1`) go in at the same place, in order. Chords landing on the same spot used to come out in reverse order.
- Fixed: `[Dm↓↓:2]` (two strums over two beats) played only one; the strums were spread over the whole bar and the second was cut. Marked strums now spread over the chord's own length. Strum marks in bar lines (`| Dm↓↓:2 F↓ G↓ |`) are played too; they used to be ignored. `v` works as a down-strum everywhere `↓` does (`[Dmvv:2]`, `| Dmvv:2 Fv Gv |`), easier to type.

### Importing
- Fixed: importing a song with bar lines (`| E7 | E7 G A | E7 | G7 |`) offered to "tidy chords above words", and doing so merged the bars into the next line. Bar lines are left as they are.
- **Importing a song you already have:** saving it under a name that's taken now offers **Replace the words in "…"**, which puts the words into that song (its old words go to its history) instead of leaving you stuck on "There's already a song folder called…".

## v4.37.0 · Minor updates: fixes and small changes

*23 Oct 2026*

### Web player
- **No more hidden settings in the web player.** The row above the song used to scroll sideways, which a mouse can't do. Now the row holds the everyday ones (Key, Capo, Plays, Strum and Text) and **More** opens the rest: Time, Feel, Sheet, Shapes, Common, Look and the Stage options. On a phone the row is just Key and Capo, with More beside the song's title. More stays open or closed as you left it.

## v4.36.0 · Web player: strum, time and feel

*23 Oct 2026*

From feedback on Reddit.

### Fuller C and G
- **C, G, G7 and Em ring like Am, D and F now.** Two of the ukulele recordings (the open G string and B) die away about 12 dB sooner than the others, so every chord using them sounded thin and short. Those notes now use the A and C♯ recordings, retuned by two semitones. In the desktop app and the web player.

### Strum, time and feel in the web player
- **Strum:** shows the strum the song plays (its own, or the usual one when it has none) and lets you pick another from the strum library for its time. The chosen strum shows on the sheet in place of the song's own.
- **Time:** 2/4, 3/4, 4/4 or 6/8. Changing it picks a strum that fits; back to the song's own time, back to its own strum.
- **Feel:** straight, light swing, swing or shuffle (Auto follows the song).
- All three are kept per song on the device, like key and capo.

### Public Domain Songs
- **Amazing Grace** is a waltz: `{D>DD}`, a strong down on 1 and two lighter downs.
- **The Wild Rover** and **Scarborough Fair** lean on beat 1 (`{D>-DUDU}`).
- **House of the Rising Sun** is in 6/8 at 60, strong on 1 and 4 (`{D>DDD>DD}`), instead of the island strum.

### Documentation
- **ukemusic and ChordPro** (CHORDPRO.md): what comes in from a ChordPro file, what goes out, and ukemusic's additions to the format.
- **The website has pages** for the song guide, ChordPro and What's new, made from the .md files every time the site is built.
- **Release notes:** each release on GitHub gets its version's section of this changelog.
- ChordPro: `{swing}` and the other feel lines go out as `{comment: Feel: swing}` and come back; before, they came back as a heading called "Strum".

## v4.35.0 · Session screen: songs on a TV for the room

*23 Oct 2026*

### The Session screen, for playing together
- **Play → Session** (the Session screen) puts the song on one screen for a group to play from (a club night on the TV or projector): the whole song, as big as it will go, laid out for you so nobody scrolls.
  - Verses, choruses and the rest are arranged in one, two or three columns and never split across them; ukemusic picks the largest text that fits (at least 18px).
  - Chords sit above their words, and a long line wraps with its chords still over the right words. If a song still won't fit, the chords go into the words; if even that won't fit, it turns over in as few pages as it can.
  - The chord shapes run down the side (across the top on a tall screen), with the strum pattern at the top of the song. "Chorus once, then as before" (This song → Stage copies) is used here too.
- **A setlist as a Session:** the Session button on a setlist goes through it song by song. → Space, PageDown or a presentation clicker for the next page or song, ← to go back, or tap the right or left of the screen.
- **With a TV or projector plugged in,** the Session screen goes full screen on it, and the laptop keeps a small bar showing the song now and the next one, with ‹ › to turn and its arrow keys still working.
- On the Session screen: + and − change the smallest text size, M puts the chords above or in the words, D is dark, C hides the common chord shapes, Esc ends it.
- **Check songs fit one screen…** (the library button) lays out every song as the Session screen would on a 1920×1080 TV, and lists any that need a page turn or would only fit with the smallest text.
- **The web player has it too:** Session beside Karaoke, full screen, going through the songs as listed (so search first for tonight's songs). Works on a laptop plugged into a TV, or a tablet.

## v4.34.0 · Songbook marks in songs; import ChordPro files

*19 Nov 2026*

### Club songbooks
- **Songbook marks are part of the song format,** as the North Shore Ukulele Circle writes them, and show on the sheet as written:
  - `[C↓]` one strum, left to ring (`[Cv]` is the same); `[C↓↓]`, `[C↓↑]` those strums, spread over the bar;
  - `[x]`, `[mute↓]`, `[x↓↓]` muted strums: a "chk" on each beat;
  - `[.]`, `[…]`, `[G…]` keep the chord going; `[Bm7.Am7]` two chords sharing the bar;
  - `[|]`, `[/]` bar lines; `[x2]` at the end of a line plays it twice;
  - short names `Gs4`, `A7s4`, `Gs2`, `Dma7`.
  They play, change key and go through ChordPro unchanged. Write → How to write has a table.
- **Import ChordPro files…** (File → Library, and the library button): a whole folder of `.cho` files comes in at once, one song each, with tags, Spotify and YouTube links, and the file's other details on the ChordPro tab. Each subfolder becomes a setlist. Songs already in the library are left alone. Imported songs are marked "Copyrighted: for my own use", so they stay out of shared library packs.
- ChordPro import also reads: custom sections (`{start_of_x_intro: Intro}` and the like) as headings; strum boxes (arrows over counts) as strum patterns, a named one used again after headings of that name; `{tag}` as tags; `{define-baritone}` shapes for the baritone; `[Riff 1]` as a label.

### Harmony lines
- `{harmony}` … `{lead}`: the lines in between are a harmony part, in italics. ChordPro's `{x_voice: harmony}` comes in and goes out as this.

### ChordPro export loses nothing
- ukemusic's shorthand goes out as ChordPro notes other apps print above the words, and comes back exactly: `[C][*×3]`, `[Em][*2 beats]`, `[N.C.][*2 beats]`, `[*stop][C]`.
- Fixed: a `{stop}` line came back from ChordPro as a section heading; `[N.C.]` was dropped on import.

### Chord diagrams
- **Power chords** (C5, G5 …) have diagrams on every instrument, the shape lowest on the neck.
- **View → Hide common** leaves out the diagrams of the chords everyone knows (C, G, Am, F, D7 …), so the ones to look at stand out. The list is in Settings → All songs → Chord diagrams. Also in the web player (Common: shown / hidden).

## v4.33.1 · A public project: the website, the web version and public-domain songs

*22 Oct 2026*

### Ready for a public repository
- **No copyrighted words anywhere in the app, the guide or the tests.** Examples now use Oh! Susanna, Clementine and other public-domain songs, or words written for the test.
- **The Public Domain Songs library** (`public domain songs/`) is part of the project.
- **The web version builds itself:** `npm run build:web` (or GitHub Actions on every push) makes the page, the WAV samples and the public-domain songs file. It works on any web server as well as on claude.ai.
- Web: a panel that should have been hidden (Replace the songs) showed on the library page; the empty library no longer mentions a New song button the web version doesn't have.
- **The web version catches up with the desktop app (4.24–4.33):** Stage formats (Clear, Brackets, Compact, Heavy) and "Chorus: once, then as before" on the Stage look and the Stage download, set per song as on the desktop; karaoke shows the chord still playing as a faint "(C)", a line can be tapped to play from there, and there's a From the start button; the shorthand key at the foot of downloaded sheets; informal labels and headings with a stray space read as on the desktop. Downloads work in any browser, not just on claude.ai.
- **A website for the project** (`site/`): what ukemusic does, with screenshots, downloads for Windows, Mac and Linux, and the web version at `/app/`.
- **Free Practice** (was Practice) is an orange button, first on the songs screen before the heading, in the desktop app and the web player, so it isn't missed beside Settings.
- **Web player on iPhone and iPad: playing no longer sticks on the count-in "1".** Safari only lets sound start in the tap itself, and the player waited for the screen-awake request first; now every tap wakes the sound and playing doesn't wait. If the sound still can't start, a message says so instead of freezing (check the silent switch too).
- **The web player comes with songs:** on the public site it opens with the public-domain songs (the eight with words) ready to play, sing and practise, and says how to bring your own from the desktop app. Your own songs, once loaded with Update songs, take their place; "Bring back the public-domain songs" swaps back. On claude.ai nothing changes. The site calls it a player, since it plays songs rather than writing them.
- **Installers on every release:** GitHub Actions builds the Windows installer, Mac disk images and Linux AppImage and attaches them to the release.
- Public Domain Songs: the strums of Amazing Grace, Scarborough Fair and The Wild Rover now fit a bar of 3/4 (`{D-DUDU}`), and It's a Long Way to Tipperary's fits 4/4 (`{D-DUD-DU}`).
- `.gitignore` keeps your songs, exports, history and working files out of the repository; MIT `LICENSE` added.

## v4.33.0 · Minor updates: fixes and small changes

*19 Nov 2026*

### Clearer for a beginner (from the review: U1–U9)
- **One name per action**, the same in the menus, the ribbon and the hints:
  - Guess the key
  - Tidy chords above words (was Process Import / Convert Chord Lines)
  - Paste from website
  - Strum patterns
  - Edit style
  - Close song
- **Archive has a box icon**, not a bin.
- **The menu bar matches the ribbon:** File, Edit, View, **Write**, **Play**, Help.
- **The ribbon changes this song.** View → Layout, Diagrams, Strum patterns and Play → Feel now change only the song you're on; they used to change every song unless the song already had its own setting. A setting the song has its own value for is marked "· this song". The defaults for all songs are in Settings → All songs. (Left-handed is marked "all songs".)
- **Export ticks just the chord sheet PDF** (and its Stage copy). Web page, Markdown, ChordPro and the words-only files are under **More formats**, in plain words. "Make these my usual" still remembers your choice.
- **One "Exported" line a day** in a song's notes, instead of one per export.
- **Library rows have one ⋯ button**, with the actions in words: Add to a setlist, Copy or move to another library, Archive.
- **The Play tab fits on one row:** count in, follow the words, start at the cursor and the voice are under **Options ▾**.
- **Plainer labels:**
  - The editor tab is **Words & chords**.
  - Look is **Song sheet / Stage copy**.
  - Layout "Columns" is **Chords above, in columns**.
  - Feel "Auto" is **As written**.

## v4.32.0 · Exports know when they're out of date

*19 Nov 2026*

### Printed output (from the review: B8, P1–P5)
- **Exports know when they're out of date.** "Old" on the Exports tab now also means made by an earlier version of ukemusic, made before the look changed (style, Stage format, layout, section names, diagrams), or named after the song's old name, not just made before the song changed. Point at "old" to see why. After an update, Export every song brings everything up to date, including the Stage PDFs made by 4.28.
- **Renaming a song offers to tidy the old exports** still named after its old name.
- **Section names are landmarks on Stage copies:** full size and bold, in a light band with a bar at the left, so you can find "Chorus" at a glance.
- **A key to the shorthand at the foot of every sheet:** only what the song uses, e.g. "F:1 = 1 beat of F · C×2 = 2 bars of C · | = one more bar of the chord before".
- **Part names written as words** ("Bridge (x2): [F] [Em] …", "Solo (x2): | C | G |", "Ending last time:") are labels now, so their chords line up instead of floating over the words.
- **Settings → Stage copies → Chord diagrams:** as on the song's sheet, or none (more room for the words).
- **Fewer half-empty pages on Stage copies:** only short parts are kept whole on a page.

## v4.31.0 · Minor updates: fixes and small changes

*19 Nov 2026*

### Protecting your songs and settings (from the review, REVIEW.md B1–B9)
- **Undo works after a pause.** The editor rebuilt itself 0.3 seconds after every edit to reapply its colours, which threw the undo history away (Ctrl+Z after a pause did nothing). The colours now change without a rebuild. Opening another song starts a fresh undo history, so Undo can never bring back the song you had open before.
- **Earlier versions** (File → Earlier versions…): every save keeps the version before, the last 20, in the song's .history folder. Look at one and put it back (then Save, or Undo).
- **No empty saves by accident:** saving a song with no words or chords over one that has them asks first.
- **A failed save says so** (it used to fail silently): which file, why (in use by another program, folder moved, disk full), and Save as new when the song's folder has moved.
- **Safe writing:** songs, settings, notes, links, setlists, config.ini and style sets are written to a temporary file and then swapped in, so a crash or a full disk never leaves one cut short. config.ini's previous version is kept as config.ini.bak.
- **Settings that can't be read are never overwritten:** if config.ini can't be read at start-up, ukemusic runs on its defaults without saving over it, and tells you. A song whose song.ini can't be read (locked by OneDrive or antivirus) isn't opened, rather than being given blank settings.
- **Settings ukemusic doesn't know about are kept** in song.ini instead of being dropped on every save; words such as a source "0123" stay words.
- **Renaming, archiving and moving** retry when Windows briefly locks the folder, let go of the Exports-tab preview first, and say plainly what to close if it still fails.
- "Archived songs" can't be used as a song title. The log no longer fills up with the PDF preview's harmless messages.

## v4.30.0 · Minor updates: fixes and small changes

*19 Nov 2026*

### Stage copies: choruses
- **Every chorus is printed in full** unless you choose otherwise. 4.29 shortened repeats by default.
- **Settings → Stage copies → Repeated choruses** is the explicit choice: "Print every chorus in full" (the default) or "Don't repeat: print it once, then 'Chorus — as before'". A song can have its own (This song).
- **No guessing:** only parts the song itself marks with a heading ([[Chorus]], [[Refrain]]…) are ever shortened, and only when the words and chords are exactly the same. A song with no headings (Let Your Love Flow, Country Roads) is always printed in full. Write → Chord patterns → "Write the part names into the song" adds headings if you want them.
- **Stage copies have their own Settings section:** format, repeated choruses, shrink to fit, font and size, gig folder.

## v4.29.0 · Stage copies in four formats

*19 Nov 2026*

### Stage formats (Stage copies for a gig or practice at home)
- 4.28's squeezed Stage look is gone: printed, it was readable but not scannable. Your Stage style is put back as it was.
- **Settings → Stage: format** chooses how Stage copies look, and **Export → Stage** gives a song its own (Default follows Settings):
  - **Clear** (the default): chords above the words. Words in plain type, chords in bold above them, a clear gap between parts. The easiest to scan.
  - **Brackets**: as Clear, each chord in light brackets: [C].
  - **Compact**: chords in the words, in bold with light brackets, with no black blocks. The shortest.
  - **Heavy**: the 4.19 Stage look (all bold, white-on-black chords), in the song's own layout.
- **A part that comes back exactly the same is printed once**, then as a one-line cue: "Chorus — as before" (or "as before, twice"). A chorus that changes (a different line, or the chords in different places) is printed in full. On by default; Settings → Stage, or per song.
- **Shrink to fit** stays, but never below 16px, and only the size changes, never the spacing.
- View → Stage shows the Stage copy in its format.

### Karaoke
- Words that start before a line's first chord now show the chord still playing from the line before, faintly in brackets: (C). They were always timed with it; now you can see it.

## v4.28.0 · Minor updates: fixes and small changes

*By 22 Oct 2026*

### Stage copies on fewer pages
- **Chords in the words** on Stage copies use an ordinary bold font (Segoe UI or Arial) instead of the fixed-width one. Nothing has to line up in that layout, and the fixed-width font made almost every line wrap. Lines are closer (1.45 instead of 1.7) and the white-on-black chords are slimmer. Baby Love's Stage copy goes from two pages to one at full size. Chords above the words keep the fixed-width font, which they need.
- **Shrink to fit** (Settings → Stage: shrink to fit fewer pages, on by default): a Stage PDF that runs onto another page is printed again a little smaller, no smaller than 14px, and kept smaller only if that saves a page (Let It Be: 3 pages to 2).
- Your Stage style (styles/stage.css) is updated for this; if you edited those lines yourself, they're left alone.

## v4.27.0 · ChordPro: a song's details come and go

*19 Nov 2026*

### ChordPro tab: nothing from a ChordPro file is lost
- A new **ChordPro** tab beside Notes lists every ChordPro field the song has: {title}, {subtitle}, {artist}, {composer}, {lyricist}, {arranger}, {album}, {year}, {copyright}, {key}, {capo}, {tempo}, {time}, {duration}, {sorttitle}, plus any {meta: …} or {x_…} fields, and the file's other lines (# comments, {textfont}, {columns}, {new_page}…).
- Fields ukemusic also has are **linked** (↔ Info → Artist, This song → Tempo…; the song's capo is still exported as {capo}). The song's own values win, and changing one on this tab changes it there. When an imported value differed, the tab says what the file had.
- **Importing** a ChordPro file keeps everything in the song's chordpro.txt. {subtitle} becomes the artist when there's no {artist}; {tempo} now sets the song's tempo. {capo} is kept on the ChordPro tab rather than set as the song's capo (ChordPro files write capo shapes; ukemusic writes the sounding chords).
- **Exporting** to ChordPro writes the song's own values, then every kept field and line, so a song can go out and come back without losing anything. A saved key's export puts the key change in the subtitle only when the song has no subtitle of its own.
- **+ Add a field** for anything of your own (written as {meta: name value}).
- The ChordPro fields go with the song in library packs and when copying to another library.

## v4.26.0 · Minor updates: fixes and small changes

*19 Nov 2026*

- **Section names: Default.** Export → Section names now has **Default**, which follows Settings (it shows which: "Default (Show)"), plus Show, Small and Hide for this song only. The general setting is back in Settings → Section names, as the default for every song. Choosing Default takes the song's own choice away.
- Fixed: a heading line with a stray space after it ("[[Chorus]] ") wasn't treated as the start of a section, so Small and Hide missed it (the first Chorus in Mull of Kintyre).

## v4.25.0 · Libraries: more than one songs library, and packs to share

*19 Nov 2026*

### Libraries (as in Calibre)
- A **library** is a folder of songs with its own setlists and archive. Your songs folder is your first library. The **library button** at the top left of Your songs (and **File → Library**) lists your libraries with their song counts: click one to switch.
- **New library…**: a name, what it's about, who made it and its licence (kept in the folder's library.ini). It's made beside your current library (or choose where).
- **Add a library folder…**: use any folder of songs as a library (an old songs folder, a copy on a USB stick). **×** takes a library off the list; its folder isn't touched.
- **⇄** on each song: **Copy** or **Move** it to another library. A copy leaves its exports behind (export it again there); a song of the same name there asks first and can keep both ("Rainbow (2)"). Greyed out until you have a second library.
- **Share as a library pack…**: the library as one **.ukelib** file (a plain zip): the songs, their settings and links, the setlists and the library's details, with the notes only if you tick it. Songs not marked free to share are listed first, and you can leave them out.
- **Open a library pack…**: see what's in it, then open it as a **new library** or **add its songs** to the one you have open (songs it already has are left alone).
- **Info → Licence** on each song: Public domain, My own song, Shared with permission, or Copyrighted: for my own use. The starter songs are marked Public domain.
- Library options that can't be used are greyed out (Share with no songs in the library, Copy/Move with one library).

### Section names belong to the song
- **Export → Section names** (Show / Small / Hide) is now saved with the song. (4.26 adds Default, which follows Settings.)
- Fixed: a song's own section names and swing feel were lost when it was saved.

## v4.24.0 · The song, part by part, with part names written in

*19 Nov 2026*

### Chord patterns: with the words, and better part names
- Each part shows **how it goes**: the chords over the words, the first time it's sung, with the numbers beside each chord. A chord in brackets, like (G), is still sounding from the line before.
- **The song, part by part**: each step of the route shows its first words ("B Verse — I come from Alabama…"), and each part says where it **comes** — click one to go there in the song.
- **Write the part names into the song**: puts the guessed names in as [[Verse]], [[Chorus]]… headings before each part that has none. Your own headings are never changed; correct any guess and the analysis goes by your heading from then on. (Export → Section names still hides them on paper.)
- Better guesses:
  - a chorus is a part whose **words come back**, not just one with the same first words (Let Your Love Flow's two-half chorus);
  - when the verse and chorus share chords (Stand by Me), the blocks whose words come back are the chorus;
  - two different verses heard once between choruses are verses, not bridges (Mr Tambourine Man);
  - short bits before the first verse are the intro; a single line between parts is a "Link";
  - "Bridge (x2):", "Solo:", "Ending last time:" written as plain words count as headings;
  - a heading followed by a blank line names the part after it.
- **Add to notes** includes each part's words.

## v4.23.0 · Minor updates: fixes and small changes

*19 Nov 2026*

### Chord patterns that make sense of real songs
- The song is split into its parts at **blank lines** as well as [[headings]], so songs without headings (most pasted ones) come out as verses and choruses, not one long block.
- Parts with the same chords share a letter, even when one goes round once and another twice. Unlabelled parts are named from how they behave: the same opening words every time is the **chorus**, new words with the same chords is a **verse**, a part heard once is the **intro**, **ending** or **bridge**. Songs without words still split, by their chords.
- **The song** shows the route: A Intro → B Verse → C Chorus → B Verse → C Chorus → D Bridge → C Chorus ×2 → E Ending; and which part comes most ("learn that first").
- Each part shows its chords line by line as numbers and as chord names, a part played twice through shown once ("twice"), and "In short" when a progression goes round (I – vi – V – IV ×2 – I).
- A heading on a line of chords ("Intro:") no longer renames the verses that share them; it says "the Intro uses these chords too".
- A guessed key now prefers the chord the song starts and ends on (I Can See Clearly Now is in D, not G).

## v4.22.0 · Exports list: out-of-date exports, gig and setlist folders

*19 Nov 2026*

### Exports tab (Song, Info, Links, Exports, Notes)
- Every file exported for the song, by folder (Song, saved keys, Stage, Lyrics), with when it was made and **how**: the style set or Stage style, the key, paper size, section names.
- **Old** marks files made before the song last changed; a note at the top says how many.
- Click a file to **preview** it in the tab (PDFs and web pages as they look; ChordPro, Markdown and text as text); **Open** and **Show in folder**; double-click opens it.
- **Delete out-of-date** or **Delete all** (to the Recycle Bin, after asking); **Export now…** and **Folder**.
- The record is kept in exports/export-log.json; each export also adds one dated line to the song's notes ("Exported 5 files (Classic + Stage, A4)").

### Where exports go
- **Gig folder** (Settings → Export): one folder for gig sheets, say in OneDrive or iCloud Drive; every Stage PDF is also copied there when you export (can be turned off).
- **Setlist folder…** (Setlists, beside Songbook PDF…): one PDF per song, numbered in setlist order (01 …, 02 …), in the gig folder (or Setlists in your songs folder). Stage by default; making it again replaces the numbered PDFs.
- **Usual formats**: in the Export box, tick what you want and "Make these my usual"; next time those are ticked. Settings → Export shows them, with "Back to all".

### Playing
- **From the start** (Play tab, and ⏮ in Karaoke): from the top, whatever the cursor, and while playing it jumps back.
- **Click a line** in Karaoke to play from there; while playing, clicking a line in the preview jumps there too.

## v4.21.0 · Chord progressions explained; archived songs; export every song

*19 Nov 2026*

### Chord patterns (Write → Chord patterns, or Song → Chord Patterns…)
- The song's chords as numbers in its key (**I IV V**, **vi** for the minor six…), with what each one does (home, away, tension, the sad home).
- Each section's progression, line by line (a line played twice straight off shows as ×2), with the chord names under it.
- Familiar progressions named, with a way to remember each: four-chord pop (I–V–vi–IV), 50s/doo-wop (I–vi–IV–V), the three-chord trick, ii–V–I, home and away, Andalusian, 12-bar blues and more.
- Sections with the same progression share a letter (Verse 1 A · Chorus B · Verse 2 A), so you learn each letter once, then the order. **Add to notes** puts it all in the song's notes.

### Archive instead of delete
- The bin on a song's row (or File → **Archive**) puts the song away in **Archived songs** (a folder in your songs folder). It leaves the list (setlists show it as missing) and the toast has **Undo**.
- **Archived songs** below the list: **Bring back**, or **Delete for good…** (to the Recycle Bin, after asking).

### Export every song
- **Export every song…** (beside Open songs folder) exports every song again with the usual Export choices, each into its own exports folder: handy after changing a style.

### Strum boxes
- The strum box no longer says "light swing", "shuffle" and so on: the feel is for playback only.

## v4.20.0 · Minor updates: fixes and small changes

*19 Nov 2026*

### Your songs (the home page)
- Just **New song** beside the heading. Paste from a website and Import a file are on the song page (File tab); with no song open, **Paste from website** starts a new song. Songs for the web… has gone from here.
- **Practice** and **Settings** are at the top right. **Settings now opens from Your songs** (it was opening behind it).
- **Delete a song**: the bin at the end of its row (or File → Delete…). It asks first, and the song's folder (song, notes, links and exports) goes to the Recycle Bin, so you can get it back.

### Menu bar
- Menu items for a song (Save, Export, Print, Undo, Guess the Key, Play…) are greyed out when you're not on a song page; Open Exports Folder also needs the song saved. View → Settings works everywhere.

### Voice (Play and Karaoke)
- **Play → Voice ▾** (and Settings → Playback), each on or off: **Count in out loud** ("one, two, three, four"; in 6/8 "one, two"), **Say what's next** ("Chorus", "Verse 2", about a bar ahead), **Say the next chord** ("G seven", "F sharp minor", just before it changes; with a capo, the shapes you play). Uses your computer's own voice. Nothing talks over the count-in, and a chord that would come late is left out.

## v4.19.0 · Stage look: big, clear copies to play from

*19 Nov 2026*

### Stage is a style of its own
- Every **Stage** copy (exports, stage songbooks, View → Look: Stage) now uses the **Stage style** (styles/stage.css), whatever style set your song copies use. So you can make Songbook copies and still get the usual Stage copies, without switching back and forth.
- **View → Look: Song / Stage** shows either copy. **Edit style…** edits the one you're looking at: the style set, or the Stage style. The Stage font and size (Settings → Export) are kept in the Stage style.
- Fixes: chords in the words (the "Chords in the words" layout) are now white on black on Stage, so they never disappear into **bold** words; every layout is bold on Stage (the words in that layout weren't); a song's own font no longer changes its Stage copy; **bold** words show as a grey band on Stage (everything else is bold already).

### Export folders
- **exports/Original** is now **exports/Song**, and every Stage copy (all keys, and the Stage lyrics) goes in **exports/Stage**. A song's older folders are tidied the next time you export it.

### More varied style sets
- **Big and clear**: bigger again, bold chords, headings in black bars. **Ink saver**: black only and compact, to fit more on a page. New **Modern** (teal chord chips, indigo headings with a side bar, tinted diagrams) and **Night** (light on dark, for a screen or tablet). Each set with its own colours keeps them in the app's dark mode.
- Built-in sets you haven't edited now stay up to date with the app; ones you have edited are left alone. (Sets from before 4.19 are refreshed once; the old copy is kept as .before-4.19.)

### Links
- A **Links** tab (Song, Info, Links, Notes): add web pages for the song: the original on YouTube, a uke play-along, a lesson, the Wikipedia page. YouTube links show the video's picture; click to open in your browser. Kept in links.txt in the song's folder.

### Setlists
- The setlist's "Add songs" list has gone. Add from **Songs**: the **+** at the end of each song's row (and each saved key's row). The setlist you added to last is at the top, so adding several songs is one click each. File → Add to setlist… also puts it first.

### Play tab
- **Play along** is now **Karaoke**. **Practice** has left the Play tab: it's on the songs screen.
- ChordPro exports of 6/8 songs say 6/8 (they said 6/4).

## v4.18.0 · Swing and shuffle

*19 Nov 2026*

### Swing
- **Play → Feel**: Auto, Straight, Light swing, Swing, Shuffle (for this song, or all songs in Settings → Playback). Swung, the beats stay where they are and each in-between strum (the "&") comes a little late (58%, 62% or 67% of the way), so the strum goes long-short; the tempo and bar lengths don't change, and the strokes on the beat lean a little harder.
- **Auto** (the default) gives the Island strum a light swing and plays everything else straight.
- In the song: `{swing D-DU-UDU}`, `{light swing …}`, `{shuffle …}` or `{straight …}` set the feel from there on; `{swing}` on its own changes just the feel.
- Patterns in pairs of eighths or sixteenths swing; quarter-note, triplet and 6/8 patterns are left as they are. The strum box says "light swing", "swing" or "shuffle" when a pattern is played that way. Hear it in Write → Strums… and in Practice too.

### 6/8 tempo
- In 6/8 (and 9/8, 12/8) the tempo now counts **dotted quarters**, two a bar, as tempo lists give it. 6/8 at 60 used to play each eighth at 60 (three times too slow); now it's one "1… 4…" a second. The count-in clicks loud on 1 and 4, soft between, and the strum box shows the tempo as "♩. = 60". 4/4, 3/4 and 2/4 are unchanged.

### Screen
- Play: Sound and Feel sit one above the other, so the Play tools fit on one row.

## v4.17.0 · Minor updates: fixes and small changes

*19 Nov 2026*

### Section names: Show, Small or Hide (fewer pages)
- **Export → Section names** (also in Settings, and per song under This song's settings): **Show** as before, **Small**, or **Hide**. Hidden, "Verse 1", "Chorus" and so on are left out and the sections are just a line apart, so a song prints on fewer pages; a long test song went from 4 pages to 3.
- A heading with nothing under it, such as a lone "Chorus" telling you to play it again, is a cue: it **always stays** (smaller), so you still know what to play. "[[Chorus]] x2" on a line of its own shows as before.
- It applies to the preview, PDFs and web pages (Standard and Stage), songbooks and the lyrics pages. The rules are in the style sets (the "Section names" part), and your style sets get them the first time 4.17 starts.

## v4.16.2 · Minor updates: fixes and small changes

*19 Nov 2026*

- **Strum boxes are back to their 4.16.0 size.**
- **Plain strum patterns** (View → Strum patterns: Plain) are now bold, in the words' colour, and bigger than the words: 1.2 × by default. **View → Plain strums** (As the words, Bigger, Large, Extra large) changes this; it's kept in the style set as `--plain-strum-scale`. Your style sets are updated the first time 4.16.2 starts.

## v4.16.1 · Minor updates: fixes and small changes

*19 Nov 2026*

- **×** at the right of the tabs now **closes the song** (as File → Close). The **⌄** beside it hides the tools; press it again (it turns to ⌃), or click any tab, to show them.
- Strum boxes were made bigger here (View → Strum size); 4.16.2 puts them back and makes the plain strum patterns bigger instead.
- No more flash of the song screen at start: when ukemusic starts on **Your songs**, that's the first thing you see.
- View: the Tab look menu sits with the Sheet tools, so View fits on one row again.

## v4.16.0 · Style sets: choose and edit the look

*19 Nov 2026*

### Style sets
- **View → Style set** picks the look of every song: **Classic** (as before), **Big and clear** (large, dark text, big diagrams), **Songbook** (warm paper, serif headings, boxed chord diagrams) and **Ink saver** (black only, for black-and-white printing). The preview, exports and PDFs all follow it.
- Your own style.css becomes the set **My style**, and stays in use. (The old file is kept as style.css.moved-to-styles.)
- **Edit style…** (on View now, beside Style set and Look) edits the set in use. In the editor: **Save as new set** makes a copy of your own, **Put back as it came** restores a built-in set, **Delete this set** removes one of yours, **Open styles folder**.
- Every set is a file in the *styles* folder beside config.ini.

### Easier to read
- Strum pattern boxes are bigger: the letters (D, U) and the count (1 & 2 &) are now the size of the words or larger. Their size is `--strum-size` in the style set.
- Plain strum patterns are 14px, not 12px (and an older style.css still at 12px is lifted to 14px).
- Chord names under the diagrams are bigger and closer to the diagram.
- Every part of a chord diagram (lines, dots, open and muted strings, fingers, barre, fret number, name) can now be coloured from the style set: `--diagram-line`, `--diagram-dot`, `--diagram-finger`, `--diagram-name`.

### Screen
- The Preview header has its own colour.
- **×** at the right of the tabs (File, Write…) hides the tools for more room; click any tab to show them again.
- View: the tab options are under **Tab look ▾**, so the View tools fit on one row.

## v4.15.1 · Minor updates: fixes and small changes

*19 Nov 2026*

### Tempo, time and key: one place each
- **Tempo and time** are set on **This song** only. **Info** shows them as a fact ("80 bpm · 3/4") with a **Change on This song** button that takes you there.
- Info's **Key** is now **Written in** (the key the song is written in, used for the key name and capo hints). It is no longer repeated in the song settings box.

## v4.15.0 · Stage copies, and songs for the web version

*19 Nov 2026*

### More of the look lives in style.css
- **Stage** is now a section of **style.css**, used for the "(stage)" PDFs and web pages, stage songbooks and the lyrics' stage versions. Its font, size and colour are `--stage-font`, `--stage-size` and `--stage-color` at the top of style.css; Settings → Export changes the font and size there.
- **View → Look: Standard / Stage** shows the song in the preview as it will look on stage.
- The **tab** options (View → Tab) and the **title** at the top of exports are rules in style.css too: the options switch them on.
- Your style.css is brought up to date the first time 4.15 starts: the new sections are added at the end and your own settings are kept (the old file is kept as style.css.before-4.15).

### Songs for the web
- **Songs for the web…** (in the library, beside Open songs folder) saves every song in one file. Put it where your iPhone or iPad can reach it (iCloud Drive, OneDrive, or email it to yourself), then press **Update songs** in ukemusic on the phone. The desktop is the master copy.

### The web version is for playing and practising
- No editing on the web: no new song, paste, Edit, Info or Notes. Songs come from the desktop with Update songs.
- Key, capo, instrument and tempo changes are kept on each device. A Look: Standard / Stage choice is on the toolbar.

## v4.14.0 · Minor updates: fixes and small changes

*19 Nov 2026*

### Help → About
- **About** (Settings tab → Help, or the menu Help → About ukemusic) shows the version and thanks everything ukemusic uses, with its licence and a link: the FreePats ukulele recordings (CC0), the chord shapes from chords-db (MIT), the editor (CodeMirror, MIT), ini (ISC), Electron, and the public-domain starter songs and practice tunes. The web version has the same page, listing what it uses.
- THIRD_PARTY_NOTICES.md now has the licence texts for the editor and ini as well.
- Links open in your web browser.

## v4.13.0 · Export everything at once; bold and italic words; tab styles

*19 Nov 2026*

### Exporting
- **Export now** opens one more step, the export list, with **everything ticked**: the chord sheet as a PDF, a web page, Markdown and ChordPro, and the lyrics as a PDF, text and a web page. Untick what you don't need this time, then Export. (Choose… and the Print style list are gone.)
- PDFs and web pages are always made **twice**: Standard (your colours) and **Stage** (bold black, easy to read at a gig), as "… (stage).pdf" / "… (stage).html" alongside.

### Bold, italic and underline in the words
- Write `**bold**`, `*italic*` or `__underline__`, or select words and press **B**, **I** or **U** on the Write tab (Ctrl+B, Ctrl+I, Ctrl+U; press again to take it off). The editor shows the words that way, with the markers faint.
- It shows in the preview, PDFs, web pages and the lyrics, in every layout, and chords still line up (the markers take no room). It can run across chords. Text exports, ChordPro and karaoke show the plain words.
- A lone `*` with no partner on the line stays a `*`; `\*` and `\_` are always a real * and _.

### Tab styles
- **View → Tab**: the fret numbers (coloured and bold, bold, or plain), the size of tab compared with the words, a shaded **box** behind each tab block, and **faint lines** (fainter dashes and string names so the frets stand out). For all songs.
- **Export → Tab in PDFs**: untick to leave tab out of printed sheets.
- The Stage style makes tab frets extra bold.

### Library, new songs and the stylesheet
- The library's start cards are **one row of four**: New song, Paste a song from a website, Import a file, Practice. **Open songs folder** is a small button beside "All songs".
- A **new song** starts in **4/4 with the Island strum**, whatever the defaults are.
- **Stylesheet** (Write tab, or Ctrl+Alt+E) opens a simple text editor in the app: edit and **Save** (or Ctrl+S), and the preview changes straight away. **Open in another editor** still opens style.css in your computer's editor.

### Process Import
- **Chords into words** has moved to the File tab, beside Import text file and Paste from website, and is now called **Process Import**. The tooltip explains it: it moves chords that sit on their own line above the words into the words.

## v4.12.0 · Practice: 39 exercises in 7 categories

*19 Nov 2026*

### Practice is now its own section
- **Practice opens on a menu**: categories on the left (Warm-ups & finger work, Chords & changes, Strumming & rhythm, Fingerpicking, Scales & melody, Noodling & creativity, My routine), and a card for each exercise with a **difficulty badge** (Beginner, Improver, Intermediate), its aim, and when you last did it, at what tempo. A card opens the trainer, already set up; **← All exercises** (or Esc) goes back.
- **39 exercises**. Everything that was there before, plus:
  - **Warm-ups**: string hopping, finger stretching (start high, come down a fret a round), fretboard walking.
  - **Chords**: a **chord shapes drill** (form it in a silent bar, strum it on the next), **one-minute changes** (tap Space on every clean change; your scores are kept and graphed), **progressions** (I–V–vi–IV, 50s, three chords, ii–V–I and more, in any key), a barre-chord preset, arpeggios.
  - **Rhythm**: downstrokes, down-up, island, chucking, a **rhythm ladder** (quarters → eighths → triplets → sixteenths → syncopation), **soft/loud** dynamics, and a **metronome** with tap tempo, sub-clicks and an accent.
  - **Fingerpicking**: single string (i m), alternating fingers, four-string picking, picking patterns, flowing arpeggios. The fretboard shows the held chord, and the arrow says which right-hand finger: p i m a.
  - **Scales & melody**: C major in open position, the minor pentatonic, scales in other keys, sequences (1-2-3, 2-3-4…), simple tunes (Twinkle Twinkle, Ode to Joy, Frère Jacques, When the Saints, Mary Had a Little Lamb, Scarborough Fair), and **call and response** ear training (listen, play it back, then see the answer). Open strings show as hollow dots by the nut.
  - **Noodling**: the app plays a backing (a progression, the blues, or a drone) and the fretboard shows the notes that fit, with the chord's own notes in orange and the key note ringed. Start with three or four notes, then the pentatonic; **question and answer**; **rhythm ideas**; and **Save as a new song** for a tune you want to keep.
- **Progress**: a timer on each exercise; today's practice and your streak (days in a row) at the top; **✓ That was clean** logs a clean round and goes 5 bpm faster next time. Kept in **practice.json** in your songs folder.
- **My routine**: a 10-minute daily routine and a 5-minute "before playing" one, ready made. Each exercise runs for its minutes and moves on by itself (Next ▶ to skip). Edit them, or make your own.
- The help (? How this works) has a section for each kind of exercise.

## v4.11.0 · Minor updates: fixes and small changes

*19 Nov 2026*

### Tidier tabs and clearer names
- The song's tabs are **Song · Info · Notes** (Details is now Info). A song always opens on the **Song** tab; the "show notes when opening" setting is gone.
- **Info and This song are now separate jobs:**
  - **Info** is what the song *is*: who it's by, where it's from, tags, difficulty, and its original key, time and tempo.
  - **This song** is how *you* play it: the key you play in and saved keys, capo, instrument, tempo, time and strum.
  - Capo and instrument are only on This song now. Tempo and time are on both, because they're one setting.
- **This song is one row high** like the other tabs:
  - Save key, Remove version and Make this the song's key are in a small **Keys ▾** menu beside the key.
  - The Details button is gone (Info is beside the song).
  - "More for this song…" moved to the Settings tab as **This song's settings…**.
- **Export** has one main button, **Export now**, which makes the files listed beside it ("Makes: web page + PDF"). **Choose…** changes that list (PDF, web page, lyrics, ChordPro…), and the choice is remembered for Export now.
- **Write**:
  - **Convert chord lines** is now **Chords into words**, with a tooltip explaining it (for songs copied from websites with the chords on their own line).
  - **Guess the key** is now **Suggest key**. The key list says "Auto: from the chords"; Info's button is "Suggest key…".

## v4.10.0 · Play along in the editor: the chord, the strum and the next shapes

*19 Nov 2026*

### Play in the editor, closer to karaoke
- **Play** (in the editor) shows a band above the preview while it plays:
  - the chord now, big;
  - the strum strip, with the strokes lit as they're played (the count-in first);
  - the shapes: the chord now, and the next two different chords.
  
  Stop hides the band.
- The line being sung **fills in as it goes**, letter by letter, in the preview (using the same timing as karaoke), as well as being highlighted.
- The Play tab buttons are now **Play** (here, beside the editor: for checking a song while you write it) and **Play along** (the full-screen karaoke view, for playing along).

## v4.9.0 · Karaoke shows the chord shapes

*19 Nov 2026*

### Karaoke: chord shapes
- A column on the right of the karaoke view shows the chord diagrams: **now** (big), **next** and **then**. "Next" and "then" are the next two *different* chords, so a chord repeated over several bars doesn't fill the list. Before playing, the first chord is shown.
- Tab and N.C. bars are named rather than drawn. Left-handed diagrams follow the setting.
- **Shapes** in the karaoke bar hides or shows the column (remembered).
- The karaoke bar is a little more compact and wraps rather than running off a narrow window.

## v4.8.1 · Minor updates: fixes and small changes

*19 Nov 2026*

### Finger exercises: clearer picture
- **The next note is blue** (dashed), so it stands apart from the red note to play now. A key under the fretboard explains the colours: red = play now, blue = next, faint red = finger still down, arrow = the string to pluck.
- **A drawn fretting hand** above the neck, with knuckles numbered 1–4. The finger in use reaches down to its string, fingers still down stay down, and the others hover. The hand slides when the position moves up the neck.
- **The plucking hand**: an arrow on the right points at the string to pluck ("pluck G"), and moves string to string. The line under the picture says it too: "Index finger (1) · G string · fret 1 · pluck the G string".
- **? How this works** (and "How does this work?" under the picture): a pop-up explaining the picture, the colours, both hands, the tab, how to practise and the sound options, with short sections for the other trainers. It opens by itself the first time you open the finger exercises.

## v4.8.0 · Finger exercises: the spider walk, on an animated fretboard

*19 Nov 2026*

### Practice → Finger exercises (the spider walk)
- A fourth Practice mode for the fretting hand: one finger per fret, string by string. It's also called the spider crawl, finger walking, the chromatic walk, the 1-2-3-4 exercise or the moonwalker.
  - **1-2-3-4**: the basic walk.
  - **1-3-2-4**: finger independence.
  - **1-4-2-3**: coordination.
  - **4-3-2-1**: the reverse walk.
  - **Warm-up**: all four, one after another.
- Options: up the strings and back down (fingers reversed on the way back); start fret (1–5); move up a fret each time round (then back down the neck); one or two notes a beat; times round, or keep going.
- **Animated fretboard**: a box shows where the hand sits, with the fingers numbered 1–4 over their frets. It slides when the position moves up the neck.
  - The current note pulses, with its finger number; the next note is a dashed circle.
  - Fingers still down from earlier notes on the string show faintly.
  - The string flashes when its note sounds.
- Under the fretboard: "Index finger (1) · G string · fret 1", and the round's tab with the current note lit.
- **Show me**: one slow round (70 bpm at most) with the notes, to watch and hear first.
- **Sound**:
  - Hear it, then you: the first round with the notes, the next with just the click, and so on.
  - Notes on.
  - Click only: you play the notes.
  - No sound: just watch.
- Tips for each pattern (hand position, keeping fingers down, the thumb).

## v4.7.0 · Practice: strum trainer, 12-bar blues and chord changes

*19 Nov 2026*

### Practice
A **Practice** window, opened from the library or **Play → Practice…**. It works without a song open. Three trainers share one set of controls and one display.

- **Controls**: tempo (−/+ or type it; changes carry on from the current bar), volume, number of bars (or Keep going), metronome click, count-in, Start/Stop (Space), Esc to close.
- **Display**: the chord to play now, big, with its diagram; the next chord; the strum's strokes lit one by one with the count (1 & 2 &…); beat dots; where you are ("Bar 3 of 8").
- **Strum**: any strum from the library, or type your own, over easy chords (C Am F G by default; type others, or pick a set such as G C D or A D E7).
- **12-bar blues**: in C, G, A, D, F or E; 7th chords or plain; quick change (IV in bar 2); turnaround (V in bar 12). The 12 bars show as a grid that lights as you go.
  - **Shuffle**: on beats 2 and 4, one more finger goes down two frets above the chord's 5th, so the 5th becomes a 6th (C7 0001 → 2001). The second diagram shows the shape, with a note saying which string and fret; playback plays it.
- **Chord change**: the chord you're learning and the one you come from (with suggestions such as "from C"), changing every bar or every 2 beats. Tips say which finger can stay down, which strings ring open, and when there's a barre. Your changes are counted.

## v4.6.0 · Chords shorter than a bar, and N.C. pauses

*19 Nov 2026*

### Chords shorter than a bar, and pauses
- **`[Em:2]`**: Em for 2 beats, shown **Em:2**. Any number of beats works (`[C:1]`, `[C:3]`, `[C:6]`).
- **A plain chord after a short one fills the rest of the bar**: `[Em:2]gone for[Am]ever` is Em then Am, 2 beats each.
- **Every chord starts the strum pattern afresh**, so a 2-beat chord plays the first half of the pattern. With Island (`D-DU-UDU`) that's **D-DU**, starting with a down-strum on the change. This also applies to two chords sharing a bar in a bar line.
- **`[N.C.]`** (or `[NC]`): no chord. The strings are stopped and nothing plays for a bar; `[N.C.:2]` is 2 beats, `[N.C. x2]` two bars. It's left out of chord diagrams, key guessing and key changes.
- Bar lines take beats and N.C. too: `| C:3 G | N.C. |`.
- Karaoke and the strum strip follow short chords and pauses. Playback and karaoke now share one bar plan (`songSlots`), so they always agree.
- The How to write guide has new sections: Chords shorter than a bar, and Pauses: no chord.

## v4.5.0 · Shorthand: repeats, bar lines and named strums

*19 Nov 2026*

### Writing shorthand
- **`[C x3]`**: C for three bars, shown **C×3**. The same as `[C][][]`.
- **Lines of bars**: `| C | F | % | G7 C |` for intros, solos and instrumentals.
  - One chord a bar; two (or more) chords in a bar share it; `%` repeats the bar before.
  - A label can go first: `[[Intro]] | C | G |`.
  - Drawn as evenly spaced bars, played bar by bar, and lit bar by bar in karaoke.
- **`(x2)`** at the end of a line plays it twice, shown **×2**. Karaoke shows the line again.
- Key changes (the view and Make this the song's key) move all of these. The editor colours them.

### Strums
- **Named strums**: `{A: D-DU-UDU}` sets a strum and names it; `{A}` uses it again later.
  - The first one gets its full strum box, named; later ones a small tag with the arrows.
  - With two or more named strums, a key to them is printed at the top of the sheet.
  - A name used before it's defined, or never defined, is a warning.
- **Bars that take turns**: `{D-DU-UDU | D-DUDU}` plays the first pattern, then the second, and so on. The box shows both, "bar 1" and "bar 2".
- **`{stop}`**: the next chord is one strum, left to ring; then the strum carries on. On a line of its own it's a STOP box; in the words before a chord, the chord is shown "C stop".
- Chucks (`X`) now vary a little in level, pitch and timing, so a run of them doesn't sound mechanical.

### Layouts
- **View → Layout** (and Settings → How the chord sheet looks) has two more:
  - **Chords in the words**: I **[C]**come from Alabama. The most compact, good on a phone.
  - **Chords only**: each line's chords without the words, for whoever is accompanying.
- They work in the preview, PDFs, web pages and songbooks.

### How to write
- **Write → How to write** (or F1) opens a guide to everything you can type, with examples. The same guide is `WRITING.md` in the app folder.

## v4.4.0 · View and Export tabs; saved keys in setlists

*19 Nov 2026*

### Tabs: View and Export
- Tabs are now **File · Write · This song · View · Export · Play · Settings**.
- **File** keeps the song-file jobs: Close, Save, Save as new, **Rename…**, Import text file, Paste from website, Add to setlist.
- **View** (new) holds the common look settings:
  - chord diagrams: at the top, where first used, or none;
  - left-handed;
  - text size (A− / A+ / Usual);
  - strum pattern style;
  - layout.
  A change goes to the song's own setting if it has one, otherwise to every song.
- **Export** (new) makes the usual files in one click: **PDF**, **Web page**, **Lyrics PDF**, **ChordPro**, or **Choose…** for several at once.
  - Its options sit beside the buttons: Print style (Standard / Stage), Page size, and Every saved key.
  - **Exports folder** is here too.

### Keys
- **Make this the song's key…** (This song → Key): rewrites the chords (and tab) in the song itself into the key you're looking at.
  - Saved versions move so they still sound the same.
  - The old key becomes a saved version.
  - It asks first, and notes the change in the song's history.
- The Key list names the keys: "Original (in C)", "In F · C to F (+5)".
- **Library:** each saved key has its own row under the song, e.g. **"Rainbow (in F)"**; click it to open the song in that key. The song row says "Also in F, G".
- **Setlists** can hold a song in any of its keys, or in two keys (e.g. for two singers).
  - The Add songs list offers each key.
  - File → Add to setlist adds the key on screen.
  - The songbook prints each in its chosen key.
  - Setlist files mark the key as `Rainbow | +5`.
  - A song without a key in the setlist is printed in its original key.

### Rename
- **File → Rename…** renames the song's folder and song file, updates every setlist, and notes "Renamed from …" in the history. Exports already made keep their old names.

### Artist in listings
- The library has an **Artist** column (with the year), sortable.
- Setlists show the artist beside each song, and so do the Add songs list, the Open… list and songbook contents.

## v4.3.0 · Song details: artist, year, tags and more, searchable

*19 Nov 2026*

### Song details: fields, not notes
- A **Details** tab beside Song and Notes holds the song's facts as proper fields, kept in song.ini:
  - **About the song**: Artist, Year, Written by, Album, Source (website, book, teacher…), Tags, Difficulty (beginner / intermediate / advanced).
  - **Music**: Key (with **Guess the key…**), Capo, Tempo, Time, Instrument: the same settings as the This song tab.
- **This song → Details** opens it.
- New songs' notes no longer start with empty "Key: / Capo: / Source:" lines; the notes are for notes (and the history).
- The **library** shows "Artist, year" under the title and a difficulty chip. **Find** searches every field (title, artist, year, written by, album, source, tags, difficulty, key, instrument).
- **Exports and songbooks** show "Artist, year" under the title.
- **ChordPro**: `{artist}`, `{year}`, `{composer}`/`{lyricist}` (→ Written by) and `{album}` are read on import and written on export.
- **Starter songs** now come with artist, year and tags. Starters added by 4.0 get them filled in once.

## v4.2.0 · Strum patterns in boxes, with the count; time changes in a song

*19 Nov 2026*

### Strum info boxes
Strumming carries a ukulele song (it makes up for the small range of notes and gives the rhythm its bounce), so a `{strum pattern}` now gets an info box on the sheet instead of a small grey line:
- **The time signature**, large, on the left (with the tempo in the song's first box).
- **The pattern's name** when it's one from the strum library ("Island (calypso)", "Waltz").
- **Arrows, the letters and the count** (1 & 2 & … or 1 e & a), lined up so you can see where each stroke falls. Accented strokes (`>`) are bold and underlined; rests are faint dots; chucks are ✕.

**Style sets** (Settings → All songs → Look, or per song):
- **Info box: bold**: a black "comic caption" box (the default);
- **Info box: light**: a thin rounded box;
- **One line**: time, arrows, letters and name on one line (good for long songs on paper);
- **Plain**: the pattern as typed, as before (letters, or arrows).

More styles can be added in one place (`src/strum-box.js`).

**Readable and printable:**
- Every size follows the sheet's own font, and no text in a box is smaller than about 0.9 of it (12px at least), so the Stage print style makes the boxes bigger too.
- Nothing relies on colour: accents are underlined, and a change of time is written ("new time") and hatched, so black-and-white printing works.

### Time changes within a song
- Write the time in a pattern: `{3/4 D-DUDU}`. From there on the song is in 3/4 (playback, karaoke and the boxes) until another pattern changes it, e.g. `{4/4 D-DU-UDU}`. Without a time, the song's own time applies, as before.
- The strum library's **Add to song** writes the time for you when the strum is in a different time from the song.
- ChordPro keeps it: `{comment: Strum 3/4 D-DUDU}` reads back in.

### Strum library
- Each card shows the pattern in the chosen box style, so you see it as it'll look on the sheet.

### Tests
- 238 unit tests (new: strum boxes, counts, names, time changes in playback and karaoke); end-to-end checks for the styles and time changes.

## v4.1.0 · Low-G ukulele, setlists and songbooks, practice loops

*19 Nov 2026*

### Low-G ukulele
- New instrument **Ukulele (low G)** (This song → Instrument, or Settings for new songs): concert or tenor ukulele with the G string an octave lower.
- Same chord shapes, diagrams and tab as a high-G ukulele, so exports keep the `_uke` name. Playback and tab use the low G.
- Tab written for a high-G ukulele keeps its fingering when you switch: it's played on the low G.

### Setlists and songbooks
- The library has a **Setlists** tab. A setlist is the songs for a gig, a jam or a club night, in order.
  - **New setlist**, then click its name to rename it.
  - **+ Add** songs from the list on the right (find them by title, artist or tag); ↑ ↓ to reorder, ✕ to take one out, **Open** to open it.
  - **Songbook PDF…**: one PDF with a contents page (with clickable links), then every song, each on a new page, numbered. Each song is in its own key, capo, instrument and chord shapes. Standard or Stage print style, A4 or Letter.
- **File → Add to setlist…** ticks the current song into setlists, or starts a new one.
- Setlists are plain text files in the songs folder's `Setlists` folder (one title per line), and the PDFs go next to them.

### Practice: loop a section, slower
- On the **Play** tab:
  - **Loop the section I'm in**: plays only the `[[Verse]]`, `[[Chorus]]`… the cursor is in, over and over until Stop.
  - **Practice speed**: 50%–100% without changing the song's tempo.
  - **Speed up each time round**: 5% faster each loop, up to full speed.
- Works in karaoke too: the karaoke view shows just that section.

### Choose chord shapes
- **Click any chord diagram** in the preview (or Write → **Chord shapes…**) to pick another fingering. The picker shows the standard shape and the other correct shapes, easiest first, as diagrams; clicking one plays it so you can hear it.
- Or **type your own** (e.g. `2003`, `x32010`). It's checked against the chord: you get a warning if a note doesn't belong, but you can still use it.
- Chosen shapes are kept with the song and used for the diagrams, exports, songbooks and playback. Your own shapes are marked with a coloured box in the preview.
- They apply to the chords as shown, so a version in another key can have its own.
- **ChordPro**: `{define}` lines are read on import and written on export.

### Library: artist and tags
- Settings → This song → About this song: **Artist** and **Tags** (e.g. *folk, singalong*). ChordPro imports fill in the artist.
- The library shows the artist under the title and the tags as chips. Click a tag to show all songs with it.
- **Find** searches title, artist, tags, key and instrument.
- Click a column heading to sort (again to reverse): song, key, instrument, tags, last changed.
- Exports show the artist under the title.

### Fixes
- Tab playback: strings a tab note doesn't use could produce broken audio. They're now skipped, so tab plays cleanly with every sound.

### Tests
- 231 unit tests (new: low G, chord shapes, setlists, section playback, artist/tags); new end-to-end phase `v41`.

## v4.0.0 · A new look: a song library home screen and ribbon tabs

*19 Nov 2026*

A new layout, made for someone opening ukemusic for the first time.

### Library first
- ukemusic now opens on **Your songs**: every song in your songs folder with its key, instrument and when it last changed, and a Find box.
- Four big buttons: **New song**, **Paste a song from a website**, **Import a file**, **Open songs folder**.
- Click a song to open it. **File → Close** (or Ctrl+W) comes back here, as does File menu → Your Songs (Ctrl+L); **Back to song** or Esc returns to the song you were on.
- Prefer the old way? Settings → All songs → Songs folder → *When ukemusic starts* → *Go straight back to the last song*.

### Starter songs
- Three old songs, long out of copyright, are added to the songs folder once:
  - **Oh! Susanna** (Stephen Foster, 1848): 4/4, island strum.
  - **Amazing Grace** (John Newton, 1779): a 3/4 waltz.
  - **Clementine** (1884): 3/4, starting with the tune as tab.
- Their notes explain how they're written. Delete their folders whenever you like; they won't come back.
- A **new song** now starts from a short example you can type over, instead of an empty verse.

### Tabs of tools, like Office
- The two crowded toolbars are replaced by an **app bar** and four **tabs**:
  - Top bar: just the song's title, Saved / Unsaved, and the chord playing. Every button is on a tab.
  - **File**: Close (back to the library), Save (the only Save button; Ctrl+S still works), Save as new, Import text file, Paste from website, Export…, Exports folder. New and Open are on the library.
  - **Write**: Insert tab, Strums…, Guess the key, Convert chord lines, Undo, Redo, Stylesheet.
  - **This song**: Key (with versions), Capo and Suggest…, Instrument, Tempo, Time, **Strum** (new: this song's own default strum) and *More for this song…*.
  - **Play**: Play, Stop, Karaoke (the only place for Play and Stop, besides F5 / Shift+F5); **Tempo** with − / + (5 bpm steps) and **Tap tempo** (new: tap along to set it); Sound, Count in, Follow the words, Start at the cursor.
- **Change the tempo while playing** (Play tab, or − / + in the karaoke bar): playback carries on from the current line at the new speed, with no count-in. The tempo is saved with the song.
- **Settings** tab with one Settings button.
- Colours: the tab strip is **blue**; the tops of the song and preview panes are **dark green**.
- A **hint line** under the tabs says what the button under the mouse does.
- The tab you were on is remembered.

### The two sides match
- The preview **follows the editor** as you scroll: the line at the top of the song is at the top of the preview.
- The line the cursor is on is **lit up in the preview**.
- **Click a line in the preview** to put the cursor on it in the song.

### Real ukulele sound
- New playback sound **Real ukulele**: recordings of a real tenor ukulele (FreePats "Ukulele", public domain / CC0) instead of the sound the app makes itself. One recording every two semitones from C4 to C6; notes in between are played slightly faster or slower, and the recorded muted strum is used for chucks (X).
- It's now the default ukulele sound. Choose it, or go back to Plucked string or Hollow body, on the Play tab (Sound) or in Settings → All songs → Playback and karaoke. Guitar keeps its Steel / Nylon sounds.
- Baritone songs use it too, pitched down from the nearest recordings.
- The recordings are 2.4 MB, in `src/sounds/ukulele`.

### Karaoke
- **Instrumental lines** (chords with no words, such as `[[Instrumental]]: [G] [C] [D]`) now read along the line after the label, at the size of the words, each chord with its own progress line, instead of chords floating over an empty line.
- **`[]` shows as a bar line `|`**, as on the chord sheet. Words after a `[]` light up during that extra bar.

### Smaller things
- The status bar shows the key, instrument, tempo, time and capo.
- File menu: *Your Songs (Library)* (Ctrl+L) and *Close Song* (Ctrl+W). "Toggle Settings Panel" is now just *Settings*.
- New look: a calmer teal accent and icons on every button.

### Tests
- 217 unit tests (new: starter songs, the song list's key and instrument).
- New end-to-end phase for the library, starters, ribbon, hint line, tap tempo, song strum and matched panes. All earlier end-to-end checks pass on the new layout.

## v3.2.0 · Strum library: country, rock, blues and funk

*19 Nov 2026*

### Strum library: country, rock, blues and funk
- Five new patterns:
  - **Rock push (3-3-2)**
  - **Country boom-chick** (bass-strum on guitar)
  - **Country train beat**
  - **Slow blues (12/8 feel)**
  - **Funk sixteenths**
  That's 18 strums in all.
- Every strum has a **style**:
  - Everyday
  - Rock
  - Country
  - Blues / jazz
  - Reggae / ska
  - Funk
  - Waltz
  - Folk
  - March / polka
- Style buttons in the library narrow the list. The everyday ukulele strums still come first, and the defaults (Simple, Island) are unchanged.

### Tests
- 209 unit tests; end-to-end checks for the style filter and the new strums.

## v3.1.0 · Guess the key

*19 Nov 2026*

### Guess the key
- New **Song** menu → **Guess the Key…** (Ctrl+K). A pop-up names the song's most likely key and says how sure it is (very likely / fairly likely / a guess). It explains why:
  - which chords belong to the key, and which come from outside it;
  - whether the song starts and ends on the home chord;
  - that the relative major or minor uses the same chords.
  It also lists other possible keys, and shows the key you're viewing (after a key change) and the key of the shapes you play with a capo.
- **Use as the song's key** saves the guess as the song's key (used to spell chords correctly in other keys).
- How it works: `rankKeys` in `src/keys.js` scores all 12 keys:
  - +2 for each chord that belongs to the key (V7 included), +0.5 for the right root with an unusual chord type, −1 for a chord from outside;
  - extra weight for the first chord and more for the last chord being the home chord;
  - major or minor decided by the chord the song comes home to.
  `keyConfidence` judges certainty from the lead over the next key and how many chords fit. `detectKey` (used for "Auto" in Settings) now uses the same ranking, with the same results as before.

### Song menu
- The new Song menu also has **Suggest a Capo…**, **Strum Library…** and **Insert Tab Block**.

### Tests
- 208 unit tests. End-to-end: new key phase (pop-up opened from the real menu command); 194 checks in all.

## v3.0.0 · Baritone and guitar, as well as ukulele

*19 Nov 2026*

ukemusic is still a ukulele app first, but the same songs now work for the **baritone ukulele** and the **guitar**. Full description: **INSTRUMENTS.md**.

### Instruments
- One song file for every instrument. The song's **Instrument** (toolbar; Ukulele / Baritone uke / Guitar, in that order) decides the chord diagrams, how tab is shown, the playback sound, and the code in export names.
- New `src/instruments.js`: one profile per instrument (tuning, strings, tab names, chord library, file code). Every place that assumed a ukulele now asks the profile.
- **Guitar chord library**: 466 chords from chords-db, checked note by note like the ukulele ones, with the root in the bass preferred. Muted strings show as X. The ukulele libraries are unchanged.
- **6-string diagrams**: same width as ukulele diagrams; muted strings and barres drawn.

### File names
- Export names now end with the instrument's code: `Song_uke.pdf`, `Song (+5)_bar.html`, `Song (capo 3)_gtr.pdf`. The old style (`Song (baritone, +2).html`) is gone. Lyrics exports have no code (they're the same on every instrument).

### Capo
- **Capo** on the toolbar (none to 7), saved with the song. Chords and diagrams show the **shapes to play**; playback raises them so the song still sounds in its key. Exports say "Capo 3" under the title and include it in the name; ChordPro exports carry `{capo}`.
- **Suggest…** rates every capo position for the song's chords on your instrument and offers the three easiest, plus no capo, with the shapes for each.

### Tab across instruments
- Guitar, baritone and ukulele tab are all recognised (from the string names). Tab written for another instrument is **converted** when shown or played, keeping every note's pitch: each note goes on the string with the lowest fret, and notes out of range move by an octave (reported). Guitar tab is no longer just a warning.
- Insert tab gives the song's instrument's strings (6 lines for guitar).
- Paste chord sheet says which instrument pasted tab is for, and that it's shown converted.

### Left-handed
- Settings → Instrument and chord diagrams → **Left-handed** mirrors every chord diagram (screen, exports, PDFs).

### Sounds
- **Guitar sound**: Steel strings or Nylon strings. Playback sounds are now one table of settings (`SOUNDS` in `playback-audio.js`).

### Strum library
- **Strums…** (toolbar): 13 patterns, ukulele first, each with how it's played and what it's good for, for 4/4, 3/4, 6/8 and 2/4. **Hear** a strum on the song's instrument and tempo, **add it** to the song, or **make it the default** for songs with no pattern. New `src/strums.js`.
- The defaults are unchanged: Simple (first-beat emphasis) and Island. Every library strum is also offered in Settings → Playback.

### Fixes
- The chord library loader cut every shape to 4 strings.

### Tests
- 204 unit tests (new: `capo`, `strums`; guitar library, 6-string and left-handed diagrams, tab conversion, capo playback). End-to-end: new instruments phase; 183 checks in all.

## v2.18.0 · Minor updates: fixes and small changes

*19 Nov 2026*

### Karaoke: tab notes light up as they're played
- In the karaoke view, each note in a tab block lights up as it's picked, and notes already played turn blue. The strip at the top names the note (e.g. C5), or several notes if they're played together.
- Timing matches playback exactly: both use the same bar count and note times from `src/tab.js`.

### Documentation
- New **TABLATURE.md**: how tab works, covering writing, Insert tab and overtype, pasting from websites, the checks, display, key changes, playback and karaoke timing, the internal model and where it's used in the code, and current limits. Linked from the README.

### Tests
- 186 unit tests. End-to-end: tab notes light in order and the strip names them; 157 checks in all.

## v2.17.0 · Tablature

*19 Nov 2026*

### Tablature
Tab stays as readable text in the song (```tab blocks). The app now also reads it into a model of strings, frets and pitches, and uses that to check, display, transpose and play it. New `src/tab.js`.

- **Paste from a website:** Paste chord sheet now recognises tab lines (`E|--0--3--|`) and wraps them in a ```tab block, tidied:
  - string names in capitals;
  - all four strings, with the ones left out added as empty lines;
  - every line the same length, with its closing bar line.
  Chord names written just above the tab stay with it; symbol keys ("h = hammer on…") are removed. The report says what was done, and warns about guitar tab (6 strings). "Tuning: GCEA" is no longer mistaken for chords.
- **Checks:** a warning if string lines are different lengths, a string name isn't a ukulele string, there are too many strings, or there are symbols the app doesn't know. Tab that only writes out the strings it uses is fine. Baritone tab (E B G D) is recognised from its string names.
- **Display:** fret numbers bold in the chord colour, string names lighter; in Stage style all black. Long tab is split at bar lines to fit the page in PDFs.
- **Key changes and versions:** tab moves with the key. Each note keeps its string where it can; otherwise it moves to the string that plays the same note lowest; if no string can, it moves an octave (reported). Applies to the preview, exports, PDFs, Markdown and ChordPro.
- **Insert tab** (toolbar): adds an empty tab block for your instrument's strings below the cursor.
- **Overtype in tab blocks:** typing a fret number writes over the dash under the cursor instead of pushing the line along, and Backspace puts a dash back.
- **Playback and karaoke:** tab notes are picked in turn and take as many whole bars as they need. Tab has no rhythm, so timing comes from the spacing: the usual gap counts as half a beat, wider gaps longer. Karaoke shows the tab as written, with its progress line.

### Tests
- 185 unit tests (new `test/tab.test.js`). End-to-end: new tab phase; 155 checks in all.

## v2.16.0 · Settings in a full window, in plain English

*19 Nov 2026*

### Settings: full window, easier to follow
- Settings now fill the window. The **This song / All songs** tabs and Close stay at the top however far you scroll; a list of sections on the left jumps to each one (and shows where you are); **↑ Top** appears once you scroll down; **Esc** closes.
- Reorganised by what each setting affects: Songs folder · Instrument and chord diagrams · How the chord sheet looks · Fonts, colours and printing · Playback and karaoke · App appearance.
- Plain-English labels and options instead of internal names (e.g. "All together at the top of the song" instead of `song_start`), and a one-line explanation under the settings that need one.
- New: **Standard print colours** — words and chords colour pickers, and an **All black** button for black-and-white printers (no stylesheet editing needed).
- Removed four settings that did nothing: strum-pattern placement, align strum to chords, diagrams per row, default export format.

### Karaoke: strum strip
- The top bar is bigger and shows a **strum strip** for the whole song: the chord being played (large) and that bar's strokes (↓ ↑ ✕, · for a rest) with beat numbers (1 & 2 & …), the one being played lit. Accented strokes are bolder. During the count-in it shows 1 2 3 4. No extra sound — you hear the strum.

### Notes are never lost on closing
- Notes save themselves a moment after you stop typing. If you closed the app (or opened another song from the keyboard) within that moment, the last few words could be lost. Closing and switching songs now save pending notes first. Unsaved song text still asks Save / Discard / Cancel as before; Discard never throws away notes.

### Tests
- 164 unit tests. End-to-end: strum strip, settings layout/navigation/All black, notes saved on close; 143 checks in all.

## v2.15.0 · Karaoke

*19 Nov 2026*

### Karaoke view
- New **🎤 Karaoke** button next to Play. It plays the song with the words filling the window: several lines at once, so you can see what came before and what's next; the current line is lit and kept about a third of the way down.
- Chords sit above the words they go with. A line under each chord's words lengthens as that chord's bar plays; finished words turn blue.
- Timing is approximate by design: each chord lasts one bar (plus one for each []), and its bar is shared out over its words by length. Words before a line's first chord carry on from the chord already playing.
- Headings show as small labels and inline labels (`[[Intro:]] …`) in bold. The count-in shows as 1 2 3 4.
- A− / A+ change the text size (remembered). Space plays/stops, Esc closes. Uses the current key, tempo, sound and strum settings.
- New `src/karaoke.js` (pure, unit tested).

### ChordPro import: tempo is noted, not applied
- A `{tempo}` in a ChordPro file is now written into the song's notes ("Tempo: 136") and no longer sets the song's tempo. You set the tempo yourself with the toolbar. Key and time are still applied.

### Tests
- 163 unit tests (new `test/karaoke.test.js`). End-to-end: new karaoke phase; 131 checks in all.

## v2.14.0 · Default strum (Simple, Island or your own) and accents

*19 Nov 2026*

### Strum when the song has none
- New setting, Settings → All songs → Playback: **Strum when the song has no {pattern}**:
  - **Simple** (the new default): one heavy down-strum, then lighter down-strums on the other beats.
  - **Island strum**: D-DU-UDU (the previous fixed default).
  - **Custom**: a pattern you type.
- It can also be set for one song on the This song tab. A `{pattern}` in the song always wins.
- **Accents**: put `>` after a stroke to play it harder; the other strokes are then played clearly lighter, e.g. `{D>-DU-UDU}`. Without any `>`, the first strum of each bar leads a little, as before. `>` doesn't count as a step, so the "doesn't fit the bar" check is unaffected.

### Hollow-body sound
- Settings → Playback → **Sound**: **Standard** (as before) or **Hollow body**. Hollow body is warmer and closer to a ukulele: the strings go through a small wooden body (resonances at about 220 Hz, 480 Hz and 1.1 kHz, plus a very short body echo), the pluck is softer and loses its brightness sooner, like nylon, and strums are spread slightly more.

### Fixes
- The splitter between the song text and the preview could only be dragged one way: once the mouse went over the preview, the drag was lost. It now drags both ways and keeps its proportions when the window is resized. Double-click it to go back to half and half.
- Long lines in the song text now wrap to the width of the pane instead of running off the edge out of sight.

### Tests
- 157 unit tests (new: simple/island/custom default strum, accents). End-to-end: hollow-body render, default strum saved and offered per song.

## v2.13.0 · Settings for all songs, and for one song

*19 Nov 2026*

### Labels at the start of a line
- `[[Label]]` followed by anything on the same line prints the label **in bold** at the start of that line, e.g. `[[Intro:]] [Am] [F] [D]` or `[[Chorus]] [C]Lost and gone…`. Nothing is moved or guessed: a `[[Label]]` on a line of its own is still a section heading, and you make the line breaks yourself.
- Works in the preview, HTML, PDF, Markdown, lyrics export (label kept, chords-only lines dropped) and ChordPro (as `[*Label]`, read back the same way).
- A colon (or `.` `;` `,` `-`) written straight after the brackets is part of the label, so `[[Intro]]: [Am] [F] [D]` works the same as `[[Intro:]] [Am] [F] [D]`. Previously the colon counted as a lyric, which pushed the label down onto a line of its own beneath the chords.
- The chord-sheet converter turns lines like `Intro: Am F D` into `[[Intro:]] [Am] [F] [D]`.

### Settings: defaults for all songs, custom for one song
- Settings now has two tabs. **All songs** holds the defaults (stored in config.ini). **This song** shows each setting a song can change, with a **Use default (…)** tick box showing the current default. Untick it to set a custom value for this song only.
- song.ini now stores the song's own facts (key, tempo, time, versions, transpose) plus only the settings you have made custom. Change a default and every song still using it follows.
- **Fonts per song**: font, size and bold. The default shown is the stylesheet font for Standard and the stage font for Stage. A custom song font is used in both print styles (Stage still prints in black).
- Existing songs are upgraded the first time they are opened: values equal to the defaults are removed, anything different stays as custom for that song, and the song's history notes which.
- New songs no longer copy every setting at creation; they start on the defaults.

### Changes
- ChordPro import still numbers unlabelled verses (Verse 1, Verse 2…). Nothing else is numbered automatically.

### Fixes
- Table layout dropped strum-pattern lines that stood on their own (since v2.6).
- Settings showed both panes at once on some systems.

### Tests
- 154 unit tests. End-to-end: new settings phase (24 checks); 125 checks in all.

## v2.12.0 · Print styles: Standard and Stage

*19 Nov 2026*

### Print styles
- **Print style** in the Export dialog: **Standard** (your stylesheet) or **Stage** — for reading off a music stand at a gig, printed on a black-and-white printer. The choice is remembered as the default.
- Stage: everything black (lyrics, chords, strum patterns, headings, diagram lines, page header/footer), bold, in a sturdy monospace font — Consolas by default, 18px. Font and size are in Settings → Export. Applies to chord-sheet and lyrics PDFs and HTML.

### Long lines are split for printing
- New `src/line-wrap.js`. Lines too wide for the page (measured in the font actually used) are split at a space — preferably after a comma — nearest the middle, so the halves are balanced. Chords travel with their words; the continuation is indented slightly; chords-only lines are split into chunks.
- Applies to every PDF (both styles) and to stage-style HTML. Previously a long line made the PDF shrink the whole page to fit, so a bigger font made little difference.

### Export complete message
- A message pops up when an export finishes ("Export complete — 3 files saved") with an **Open folder** button; it disappears after a few seconds. Failures show in red with the reason.

### Tests
- New `test/line-wrap.test.js` (8). 139 unit tests; end-to-end 96 checks.

## v2.11.1 · Minor updates: fixes and small changes

*19 Nov 2026*

### Fixes
- Chords separated by single spaces ran together: `[C] [F] [C]` printed as `CFC` (in the preview, HTML, PDF and Markdown). The minimum gap between chords was only applied when a chord had been pushed right by a longer name; it now always applies. Present since v2.6; it affected every chords-only/instrumental line, including those made by the chord-sheet converter.
- PDFs no longer leave pages half empty: only short sections (up to 60% of a page) are kept on one page; longer sections can break between lines (a chord line always stays with its lyric line, and a heading stays with what follows). Baby Love: 3 pages → 2.

## v2.11.0 · ChordPro import and export; chords spelt for the key

*19 Nov 2026*

### ChordPro import and export
- **Import**: Paste chord sheet… and Import Text File recognise ChordPro automatically (and `.cho .chordpro .chopro .crd .pro` files). `{title}` becomes the suggested song name; `{key}`, `{tempo}` and `{time}` become the song's settings; artist, capo etc. are added to the notes; verse/chorus/bridge sections become `[[headings]]` (unlabelled verses are numbered); `{chorus}` repeats, tabs, grids, `[|]` bar lines and `{comment: Strum …}` patterns are converted; `[*annotations]`, `[N.C.]` and `{define}` are dropped (and listed).
- **Export**: new "ChordPro (.cho)" option in the Export dialog, for the current key or every version. Writes title, key (spelled for that version), tempo and time; sections as `{start_of_verse}` / `{start_of_chorus}` / `{start_of_bridge}` or `{comment}`; strum patterns as `{comment: Strum D-DU-UDU}` (ChordPro has no strum directive — other apps show it as a note, ukemusic reads it back); bar markers as `[|]`.
- Round trip ukemusic → ChordPro → ukemusic keeps chords, lyrics, bars, strums and sections.

### Key-aware chord spelling
- Transposed chords are spelled for the new key: E major up 2 gives F# C# D#m (not Gb Db Ebm); C up 8 gives Ab Eb Fm Db; A minor up 4 gives C#m F#m G#7. Borrowed chords come out sensibly (G with Bb, up 2 → A with C). Awkward spellings (E#, Cb, double accidentals) fall back to the usual names.
- The key is guessed from the chords; Settings → Song key lets you set it (♪, saved in song.ini) — the Auto option shows the current guess.
- The version dialog says "The song looks like it's in E major, so this version is in F# major"; exported sheets show the key under the title.
- Built in-house rather than by adding the Tonal library: chord-name recognition was already covered in 2.10, and this avoids a new dependency (no `npm install` needed).

### Tests
- New `test/keys.test.js` (11) and `test/chordpro.test.js` (7). 128 unit tests. End-to-end: 96 checks across all features.

## v2.10.0 · 540-chord libraries for ukulele and baritone

*19 Nov 2026*

### Chord library: 28 → 540 chords per instrument
- Soprano/concert/tenor and baritone libraries now cover 12 roots × 45 chord types: 6ths, 7ths, maj7, m7, m7b5, dim7, aug, sus2/4, add9, 9ths, 11ths, 13ths and altered chords (7b9, 7#9, alt…).
- Built by `tools/build-chord-library.js` (`npm run build:chords`) from chords-db (MIT; see THIRD_PARTY_NOTICES.md). The 28 hand-checked shapes stay as the main fingering for those chords.
- Baritone fingerings are ukulele shapes a 4th lower (the soprano C shape is the baritone G), so every baritone chord gets a proper 4-string fingering.
- Every fingering is checked note-by-note before it's used: only notes of the chord, and the notes that define it (root for simple chords, 3rd or sus note, 7th/6th, b5/#5/b9/#9/add9). Fingerings that fail are dropped rather than shown wrong.
- The easiest correct shape is chosen (closest to the nut, fewest fingers); the build also searches the first four frets itself and uses a much easier shape when the database's is awkward (e.g. Dsus2 2-2-0-0).

### Chord names
- New shared `src/chord-names.js`: one definition of a chord name for the song reader, editor highlighting and chord-sheet converter, plus the notes in each chord type.
- Recognised now: altered tones (Bm7b5, G7#9, C7b9b13), maj9/maj13, mmaj7, 6/9, alt, and the symbols ° ø + Δ.
- Other spellings find the same diagram: CM7/CΔ = Cmaj7, B° = Bdim, Bø = Bm7b5, C+ = Caug, Csus = Csus4, A#m7 = Bbm7.
- Playback voices any recognised chord type correctly even without a diagram.

### Tests
- Every fingering in both libraries (1,080) is verified in `test/chord-library.test.js`; new `test/chord-names.test.js`. 110 unit tests. End-to-end: a 21-chord song renders real diagrams for every chord on both instruments.

## v2.9.0 · Paste a chord sheet and convert it

*19 Nov 2026*

### Chord sheets (chords above the words)
- **Paste chord sheet…** (toolbar, Edit menu, Ctrl+Shift+V): paste a song laid out with chords on the line above the lyrics and see it converted to `[C]hord` format as you type. Insert at the cursor or replace the song (wrapped in START/END MUSIC).
- **Edit → Convert Chord Lines** converts chord lines already in the song. The status bar warns "Lines … look like chords above lyrics" and clicking the warning opens the converter.
- **Import Text File** offers the conversion when the file contains chord lines.
- Chords go in at their column when the spacing survived (websites). When it was lost (scans, some PDFs) they're spread from the first word to the last and the line is highlighted, and the status bar lists the lines to check.
- Copes with scan debris: lower-case chords ("c"), chords run together ("FC" → F C), stray punctuation in chord lines and at the start of lyric lines. Bar lines, repeat marks (x2) and N.C. are allowed in chord lines.
- Section labels ("Verse 1:", "[Chorus]", "CHORUS") become `[[Headings]]`; chord lines with no words under them become instrumental lines (`[G] [C] [G] [D]`).

### Warnings
- Lyrics exports leave out unconverted chord lines.
- Playback warns when a strum pattern doesn't divide evenly into the bar (e.g. `{D-DU-UD-U}` = 9 steps in 4/4).

### Fixes
- Importing a text file now records "Imported from <file>" in the song's notes (the line was never written in 2.8.0).
- Status messages after converting are no longer immediately replaced by "No parser warnings."

### Tests
- New `test/chord-sheet.test.js` (11), plus lyrics and playback additions: 100 unit tests. End-to-end: 71 checks.

## v2.8.0 · Versions in other keys, PDF export, strum playback

*19 Nov 2026*

### Transposed versions
- **Save key as version…**: pick any chord in the song and what it should become ("C becomes F"); the app works out the shift (+5) and shows every chord change before saving. No need to know the song's key.
- The key picker lists Original and saved versions; − / + try other keys ("Trying +2 (not saved)").
- Versions are rules in `song.ini` (`[versions] list = 5:C:F`), not copies — editing the song updates every version.
- Hints when choosing a key: harder chords (per instrument) are highlighted, and chords with no built-in diagram are marked.
- Chord names use the usual spelling whatever the direction: Bb not A#, C#m not Dbm, F# not Gb.
- Diagram lookup understands alternative names (A# = Bb) and uses the main shape for slash chords (Am/G → Am).
- Exports go into a subfolder per key: `exports/Original/`, `exports/C to F (+5)/`. Exporting a key that hasn't been saved saves it as a version first.

### Notes
- `notes.txt` in each song folder, shown in a **Notes** tab beside the song (and first when opening a song — can be turned off in Settings). Saved automatically.
- The app adds dated history lines: song created, versions created/removed, copied from, imported from.

### Lyrics-only export
- Section headings and lyric lines only — no chords, strums, tabs or diagrams. Text, HTML and PDF, in `exports/Lyrics/`.

### PDF export
- Chord sheets and lyrics as PDF, A4 (default) or US Letter, light theme, with the song title, key and instrument at the top, the title in the page header and "Page X of Y" in the footer. Sections are never split across pages.

### Export dialog
- One **Export…** button (Ctrl+E) with checkboxes for chord sheet (PDF, HTML, Markdown) and lyrics (PDF, text, HTML), the current key or the original plus every saved version, and paper size. Choices are remembered.

### Strum playback
- **▶ Play / ■ Stop** (F5 / Shift+F5) play a simple ukulele strum of the song in the current key, with the chord fingerings shown in the diagrams (soprano re-entrant GCEA or baritone DGBE).
- Plucked-string synthesis (Karplus–Strong, tuned to within 0.1 cent); follows the song's strum patterns (D, U, X chuck, - rest; arrows accepted).
- Timing: each chord is one bar; `[]` adds a bar; tempo (bpm) and 4/4 or 3/4 saved per song; optional count-in.
- The line being played is highlighted in the preview and scrolled into view; the current chord shows in the toolbar. Option to start from the cursor's line.

### Fixes
- Editor syntax highlighting crashed on lines with a chord before a `[]` bar marker (e.g. `[C]Lost and gone [] for[G]ever`) — present since v2.5. Highlights are now added in position order.

### Tests
- New: versions (12), lyrics renderer (3), playback schedule (10); song library +4; HTML renderer +1. 87 unit tests.
- End-to-end run of the real app (54 checks) covering versions, notes, all export formats incl. PDF page layout, and playback.

## v2.7.0 · Song library: a folder for each song

*19 Nov 2026*

### Song Library

- **Songs folder**: chosen once (asked on first run; Settings → Songs folder → Change…). Stored in config.ini as `library.songs_folder`.
- **One folder per song**: `<Songs>/<Title>/<Title>-song.txt`, plus `song.ini` (song settings) and `exports/`. The song file is found by its `-song.txt` suffix, so renaming the folder in Explorer is safe.
- **Titles required**: New Song / Save ask for a title, checked live. "Untitled…", characters Windows can't use, reserved names and titles whose folder already exists (case-insensitive) are refused.
- **Per-song settings** (`song.ini`): instrument, transpose, layout, strum notation, Markdown rhythm style, diagrams on/off and placement. Marked ♪ in Settings. A new song starts from the general defaults; general settings stay in config.ini.
- **Open Song** dialog lists songs in the songs folder with a filter. **Import Text File…** turns any .txt into a new song on save. **Save as New Song** copies the song and its settings under a new title.
- **Exports** go straight into the song's `exports/` folder (no Save dialog), named `Title.html`, `Title (baritone).html`, `Title (+2).md`, `Title (baritone, -3).html`. **Exports** button / File → Open Exports Folder.
- The last song is reopened on startup.

### Baritone Ukulele

- Instrument selector in the toolbar: Soprano (GCEA — soprano, concert, tenor) or Baritone (DGBE). Saved per song.
- New built-in `src/chords-baritone.json` (28 chords). User overrides: `chords-baritone.json` in the config folder.

### Export Theme

- New `export.theme` setting, default **light** (best for printing). The editor/preview keep the app theme.
- HTML exports now include a `<title>`.

### Fixes

- Soprano **B7** fingering was wrong (2-3-2-3 played a C instead of B); now 2-3-2-2.
- Chord diagrams now grow to 4–5 frets when needed; previously dots above fret 3 (E, Em, B, Bm, Db, C#m, G#m) were drawn below the grid. Soprano Ab now shown from fret 3.
- Toolbar wraps instead of overflowing at the minimum window width.

### Tests

- New `test/song-library.test.js` (12) and `test/chord-library.test.js` (3, checks every fingering in both libraries plays the right notes). 57 tests total.


### Error Logging

- New `src/logger.js` writes errors to `logs/ukemusic.log` in the project folder when run with `npm start` (packaged builds use the platform log folder). Rolls over to `ukemusic.old.log` above 1 MB.
- Logs: main-process uncaught exceptions and promise rejections; failed IPC handlers (with stack traces); window/preview console errors and warnings; uncaught window errors and rejections (with stack traces); preload failures; window crashes, load failures and freezes; render and startup errors previously shown only in the status bar.
- Help → Open Log File menu item.

### Fixes

- Closing the window threw `TypeError: Object has been destroyed` (the `closed` handler read `webContents.id` after the window was destroyed). The id is now captured when the window is created.
- Markdown export ignored the transpose setting and the arrows strum notation; it now matches the HTML export.

## v2.6.0 · Transpose; table layout

*19 Nov 2026*

### New Features

- **Transpose**: toolbar +/- buttons shift all chords up or down by semitones (range -11 to +11). Handles sharps, flats, slash chords, and complex suffixes. Transpose applies to preview and HTML export. Does not modify source text.
- **Strum notation conversion**: new `rhythm.notation` setting (`raw` or `arrows`). When set to `arrows`, the renderer converts D→↓, U→↑, X→✕ in rhythm patterns at render time. Dropdown added to Settings under Rhythm.
- **Table layout**: `export.layout` setting (`lines` or `table`). Table mode renders each chord+lyric pair in cells — no monospace alignment needed. Dropdown moved to General settings, labelled clearly as "Monospace" vs "Table".
- **Export Markdown button**: added to the toolbar alongside Export HTML.

### Font Architecture

- Split CSS into `--monospace-font` (chords, lyrics, tab, rhythm — alignment-critical) and `--font-family` (section headings, body text, table layout).
- Settings "Monospace font" input now writes to `--monospace-font`, affecting chords AND lyrics together.
- Font size slider updates both `--font-size` and `--chord-size` simultaneously.
- Table layout uses `--font-family` (proportional) since alignment is by cells, not character counting.

### Bug Fixes

- **Close error**: fixed crash when closing with unsaved changes. The Save/Discard/Cancel handler now wraps IPC in try/catch, uses `mainWindow.destroy()` for Discard, and adds safety checks to `saveWindowState`.
- **Splitter sticking**: fixed the draggable splitter getting stuck when dragging rightwards. Changed from `minmax()` to `1fr` for the right column. Added `preventDefault` on mousedown and `userSelect: none` during drag to prevent text selection interference.
- **Bar marker alignment**: bar markers (`[]`) now insert a matching space in the lyric line, keeping everything after a bar aligned in both HTML and Markdown output.
- **Chord/lyric font mismatch**: chords and lyrics now use the same `--monospace-font` and `--chord-size` matches `--font-size`. Previously `--chord-size` was 13px vs 14px, causing progressive drift.
- **Bar marker padding**: removed the `padding: 0 0.1em` on `.bar` elements that added sub-pixel misalignment.
- **Line height consistency**: added `line-height: var(--line-spacing)` to `.chords` and `.rhythm` (were missing it). Added `--verse-spacing` variable for blank line height.

### Dependency Updates

- Electron: ^35.1.5 → ^41.0.2 (v35 reached end-of-life; v41 is current stable)
- ini: ^5.0.0 → ^6.0.0

### Notes

- Markdown export is plain text — chords cannot carry colour. This is a format limitation, not a bug. Use HTML export for coloured chords.
- Delete your existing `style.css` from the config directory after upgrading so the app recreates it with the new CSS variables (`--monospace-font` etc.). Otherwise the old stylesheet will persist.

---

## v2.5.5 · Minor updates: fixes and small changes

*19 Nov 2026*

- Version bump, layout dropdown moved to General settings, font labels clarified.

## v2.5.0 · The first release

*19 Nov 2026*

- Initial release with parser, HTML/Markdown renderers, Electron UI, CodeMirror editor, live preview, fingering diagrams, tablature, INI config, editable stylesheet.
