# The ukemusic user guide

**The guides:** this user guide · [for phones and tablets](user-guide-phone.md) · [How to write songs](../WRITING.md) (everything you can type in a song) · [ukemusic and ChordPro](../CHORDPRO.md)

**On a phone or tablet?** See [the guide for phones and tablets](user-guide-phone.md): the web player, step by step, with pictures from a phone.

How to use ukemusic, step by step. It covers the desktop app (Windows, Mac and Linux) and the web player (any browser, on a phone, tablet or computer); where they differ, it says so. [Writing a song: the basics](#writing-a-song-the-basics) shows what to type; everything else is in [How to write songs](../WRITING.md).

## Getting started

- **In a browser:** open the [web player](https://markbeachill.github.io/ukemusic/app/). Nothing to install, no account. On a phone or tablet, add it to your Home Screen (see [On a phone or tablet](#on-a-phone-or-tablet)).
- **On your computer:** download the desktop app from the [website](https://markbeachill.github.io/ukemusic/#get) and install it.

The first time, ukemusic asks what you play: ukulele (high or low G), baritone ukulele or guitar. Chord shapes, tab, playback and My Practice follow your answer. You can change it later in Settings.

Playing a song on another instrument, or moving between a ukulele and a baritone? See [Switching instruments](#switching-instruments).

ukemusic comes with songs that are out of copyright, ready to play. Open one and press **Play** to hear it.

## The home screen: Songs and My Practice

The two tabs at the top are the two places in ukemusic:

- **Songs:** your songs and setlists.
- **My Practice:** exercises with no song needed (see [My Practice](#free-practice)). **Songs** takes you back.

![The home screen: the Songs tab, with the songs as tiles and New song at the top](../site/img/library.webp)

On the desktop:

- **Tiles** or **List** (above the songs) shows the songs as tiles, or as a list with the artist, key, instrument, tags and when each was last changed. Tiles have a menu to sort them; in the list, click a column's heading.
- **Find** searches titles, artists, tags and keys. Click a tag on a song to see every song with it.
- **⋯** on a song: add it to a setlist, copy or move it to another library, or archive it (put it away; **Archived songs**, at the end of the list, brings it back).
- **Songs** and **Setlists** under the library's name switch between the songs and your setlists.
- **Library** (beside Settings, at the top) shows this library's folder, with **Open library folder**. With all features on, it also lists your other libraries to switch to, and has New library, library packs, Import ChordPro files and **Export every song**.

## Adding a song

Use **Guide** beside **Library** to open this guide in your browser.

Press **New song**. It asks how:

![New song: paste from a website, write your own, or import a file](../site/img/guide/desktop-L4.jpg)

- **Paste from a website:** copy a chord sheet from any website (from the title to the last chord), then paste it in. ukemusic moves the chords into the words and finds the parts.
- **Write your own:** give it a title, then type the words with the chords in square brackets.
- **Import a file:** a text or ChordPro (`.cho`) file from your computer. (Web player: **Add songs from files**, which also takes a zipped songs folder or a backup.) A club's ChordPro songbook can come in a whole folder at once: see [ukemusic and ChordPro](../CHORDPRO.md).

![Paste from a website: the sheet as copied on the left, as ukemusic will have it on the right](../site/img/guide/desktop-L6.jpg)

After pasting, check the result: the chords should sit in the words, and the parts should have headings. Press **Play** and listen. Most sheets don't say how many bars each chord lasts, or the strum and tempo: [Adding songs](https://markbeachill.github.io/ukemusic/songs.html#ai) has an AI prompt that fills them in.

A new, pasted or imported song opens ready to edit. Press **Save** to keep it.

## Writing a song: the basics

Bringing work back from an AI chat? Open **Write → AI Helper**, then **Bring back the answer**. Review the suggested changes to the song, settings and notes before choosing what to keep. [Adding songs and using AI Helper](https://markbeachill.github.io/ukemusic/songs.html#ai).


A song is plain text: the words, with each chord in square brackets just before the word where it changes. A few more marks give the parts and the strum:

```
{tempo: 112}
{time: 4/4}
{D-DU-UDU}
[[Verse 1]]
I [C]come from Alabama
with my [G7]banjo on my [C]knee
```

- `[C]word`: the chord changes on that word.
- `[[Verse 1]]`, `[[Chorus]]` on a line of their own: a part of the song, by name.
- `{D-DU-UDU}` on a line of its own: the strum, D for down and U for up, - for a gap. It holds until the next one.
- `{tempo: 112}` and `{time: 4/4}` at the top: the song's tempo and time. With the first strum, they're the song's own settings, kept in the song itself (see [Tempo, time and strum: in the song](#tempo-time-and-strum-in-the-song)).
- On the desktop, the **Write** tab has buttons that put these in for you; **How to write** (F1) opens the full guide.

Paste a chord sheet from a website and ukemusic writes most of this for you. Everything else you can type (bars, repeats, tab, the tune, picking patterns, key changes) is in [How to write songs](../WRITING.md), with examples; songs from other apps in ChordPro are covered in [ukemusic and ChordPro](../CHORDPRO.md).

## A song: reading and editing

A song opens as the sheet to play from. Down the left edge is a strip of the song's tabs: **Details** (artist, year, key, tempo, time, tags), **Links**, **Exports**, **Notes** and **ChordPro** fields. Click one and it opens in a column beside the sheet; it opens on the notes, if the song has any (a dot on **Notes** says so), or on the tab you last looked at.

- Click the open tab again, or **Hide** at the bottom of the strip, and the sheet has the whole width. Any tab (or **Show**) brings the column back.
- ukemusic keeps it the way you left it, from song to song.

![A song open as the sheet, with its notes beside it and the tools above it](../site/img/guide/desktop-S1.jpg)

Along the top:

- **‹ Songs** and **×** close the song and go back to your songs.
- **Saved** (or **Not saved**) says whether there's anything to save.
- **✎ Edit words & chords** (or F2) shows the words and chords beside the sheet, to change them. It turns into **Done**, which puts them away again.
- **Play**, **Stop** and **Play from section**.

Under that, the tabs hold the tools: **File**, **Song**, **Display**, **Export**, **Play**, **Learn** and **Picking**. The line under the tabs says what the button under your mouse does. The arrow at the right of the tabs hides the tools for more room; they stay hidden, next time too, until you click a tab or the arrow again.

### Editing

Press **✎ Edit words & chords**. The words and chords are on the left, the sheet on the right, kept in step: scroll one and the other follows, and click a line of the sheet to go to it in the words.

![Editing: the words and chords on the left, the sheet on the right, and the Write tab's tools](../site/img/editor.webp)

- Type the words with the chords in square brackets (see [Writing a song: the basics](#writing-a-song-the-basics)); [How to write songs](../WRITING.md) has everything else you can type.
- The **Write** tab has buttons for what's harder to type (a chord, a heading, a strum, a bar line, tab), Undo and Redo, and **How to write** (F1), which opens [How to write songs](../WRITING.md) in the app.
- **Words & chords** joins the top of the strip while you edit, and the column is always open; **Done** goes back to the tab you were reading (or to the sheet alone, if the column was hidden).

**Edit chords on the sheet** lets you move chords with the mouse instead: turn it on with **Write → On the sheet**, the **Edit chords** box over the sheet, or a right-click on the sheet. Then drag a chord to the word where it's played, click a chord to change it or take it out, or click in the words to put one there.

![Edit chords on the sheet: a chord's menu, with the song's other chords to choose from](../site/img/chord-edit.webp)

## Saving, and taking changes back

Anything you change waits for **Save**, whether you're editing or not: the words and chords, and the song's settings (its key, tempo, picking pattern, instrument and the rest).

- When something has changed, **Save** and **Discard** appear at the top, beside **Not saved**.
- **Discard** asks first, then takes the song back to how it was last saved.
- **Done** doesn't save: your changes stay until you Save or Discard them.
- If you close a song with changes, ukemusic asks whether to save them.
- Every save keeps the one before. **File → Earlier versions** shows them, and puts one back.

Two things are never saved with the song: **Practice speed** (Play tab) and trying the song **higher or lower** (Song tab), until you keep that key.

## Key, capo, instrument and tempo

The **Song** tab has the song's own settings:

![The Song tab: the key to play in, capo, instrument, tempo and time, and the strum](../site/img/guide/desktop-S10.jpg)

- **Key to play in:** **−** and **+** move the song a semitone at a time, to try it higher or lower. **Save this key as a version** keeps it as a second key ("Song (in F)" in your songs); **Make this the song's key** rewrites the song in it.
- **Capo:** play with a capo; the sheet shows the shapes to finger. **Suggest** offers capo positions with easier shapes.
- **Instrument:** this song for another instrument. **Default** means it follows yours.
- **Tempo and time,** and **The song's strum**: they change the lines at the top of the song (see below).

### Tempo, time and strum: in the song

A song's tempo, time and strum are kept in the song itself, as the lines at its top: `{tempo: 84}`, `{time: 3/4}` and its first strum, like `{D>DD}`. So what the sheet shows, what plays and what the buttons say always agree, and the song takes them with it when you share it or open it in another ChordPro app.

- **Tempo**, **Time** and **The song's strum** (Song tab), and the tempo and time on the **Details** tab, change those lines for you. Type a line yourself and the buttons follow it. Either way, it's the same song.
- **The song's strum** writes or changes the song's first strum line; **None written** takes it out, and then the song plays the strum in **Settings → All songs** until it comes to one of its own.
- A song from before 4.99.28 kept these in its settings file. The first time you open it, they move into the song's text. The song as it was is kept in **File → Earlier versions**.

**The strum under every section.** Put `{x_display: strum-plus}` at the top of a song and each section shows the strum it's played with, as a small reminder under its heading. It shows only where strums are shown at all, and not where a section has a strum of its own. More in [How to write songs](../WRITING.md#the-songs-tempo-time-and-strum).

### Switching instruments

A song is written once, as chord names. The instrument decides the shapes drawn for them, the tab and the sound. So switching keeps the song's chords and key and changes the shapes: C is drawn 0003 on a ukulele, 2010 on a baritone and x32010 on a guitar. Nothing in the song itself changes, and switching back puts everything back.

- **One song:** **Song → Instrument** (the web player: the song's **Settings**). It's kept with the song when you **Save**; **Default (…)** at the top makes it follow yours again.
- **Every song:** **Settings → Your instrument** (the web player: **Your instrument**, under your songs).

Here is C–D7–F–C on each:

| Instrument | The sheet shows | It sounds in |
|---|---|---|
| Ukulele | C D7 F C, ukulele shapes | C |
| Baritone uke, or Guitar | C D7 F C, baritone or guitar shapes | C |
| **Bari, uke shapes** | C D7 F C, your ukulele shapes | G, a fourth lower |
| Guitar, with the key moved down 5 | G A7 C G, guitar shapes | G |

**Keeping the shapes you know, by hand.** A baritone, and a guitar's top four strings, are tuned five semitones (a fourth) below a ukulele, so the same shape is a different chord on each. To keep the shapes your fingers know, choose the instrument, then move the key with **Key to play in → −** or **+** (the web player: **Key −** and **+**):

| You know | Now playing | Press | What you get |
|---|---|---|---|
| Ukulele | Baritone | **−** five times | C D7 F becomes G A7 C: your C, D7 and F shapes |
| Ukulele | Guitar | **−** five times | the same shapes on the top four strings; the other two add bass |
| Baritone or guitar | Ukulele | **+** five times | G C D7 becomes C F G7: your G, C and D7 shapes |
| Baritone | Guitar, or back | nothing | the same shapes on the top four strings |
| Ukulele, high G | Low G, or back | nothing | the same shapes |

The song then sounds five semitones lower (or higher) than written, which is usually fine to sing. A moved key is for trying out; **Keys ▾ → Save this key as a version** keeps it (the web player keeps it for that song on that device). **Your shapes?**, under the Instrument menu (the web player: **?** beside it), shows this table in the app.

**Or let ukemusic keep the names you know** (with all features). The **Instrument** menu has **Bari, uke shapes** (your ukulele shapes on a baritone; it sounds a fourth lower) and **Uke, bari shapes** (your baritone or guitar shapes on a ukulele; it sounds a fourth higher). The sheet keeps the chord names you know, each diagram says what it sounds as (**C**, *sounds G*), and the line under the song gives the key it sounds in ("Key C · sounds in G"). More in [Instruments](../INSTRUMENTS.md#the-shapes-you-know-on-the-other-instrument-499).

![Bari, uke shapes: the ukulele's chords and shapes, each saying what it sounds as on the baritone](../site/img/shapes-sounds.webp)

A shape can be a slightly different chord on the other instrument: the ukulele's F shape (2010) on a baritone is C with its E at the bottom, and its D7 shape (2020) is an A7 with no A. For strumming along, that's fine.

**Moving the key for other reasons:** to sing it higher or lower, or for easier shapes on the instrument you've chosen (or try **Capo → Suggest**).

### Strums: the library and the builder

A song's strum is written in it as a line like `{D-DU-UDU}` (see [Writing a song: the basics](#writing-a-song-the-basics)). **The song's strum** (on the Song tab) writes or changes the first one, at the top of the song. Where a song has none, the strum in **Settings → All songs** plays.

- **The strum library** (**Write → Strums**, or **Help → Strum Patterns**) has 27 strums by time and style, each with how to play it and what it suits: hear one, add it to the song, or make it the default. Some are for a guitar or baritone: they play the chord's bass note on its own (**B**, and **b** for the other bass note), as in **Alternating bass (boom-chick)**.
- **The strum builder** (**Song → Build a strum**, **Help → Strum Builder**, or **Build your own…** in the library) builds your own. Choose the time (4/4, 3/4, 6/8 or 2/4) and how many slots a beat has (eighths for most strums), pick a stroke (down, up, chuck, muted, bass, other bass, rest, or an accent) and tap the slots to place it. The count (1 & 2 & …) is under the slots, and notes under the bar say how to play it: down on the numbers, up on the "&"s. **Hear it** plays a few bars on the song's instrument.
- **My strums:** give it a name and **Save to My strums**. They're kept in your settings and show wherever you choose a strum: **The song's strum**, and My Practice. **Use for this song** makes it the song's strum, the `{…}` line at the top of the song; **Add to the words** puts it in the song as a `{…}` line above the cursor. Either way the song keeps the pattern itself, so it plays the same on another computer.

![The strum builder: Alternating bass (B-D-b-D-) built a slot at a time, with the count and how to play it](../site/img/strum-builder.webp)

## How the sheet looks

The **Display** tab changes how the song looks on screen and when printed: chord diagrams (which, where and how big), text size, how strums look, and the layout (chords above the words, in the words, or in columns).

![The Display tab: chord diagrams, text size, strum style and layout](../site/img/guide/desktop-S6.jpg)

- Click a chord diagram on the sheet to choose another shape for that chord; it's kept with the song.
- **Settings → All songs** sets these for every song; Display changes them for this one. Under **Chord diagrams**, set whether to show or hide the common diagrams for this song, or follow the default.

## Playing along

Press **Play** (top right, or on the **Play** tab, or F5). ukemusic plays the song on a real ukulele (or guitar) the way it's written, and the sheet follows: the line lights up, with the chord now, the strum and the next shapes above it.

![The Wild Rover playing: the line, the chord and the strum lit, the next shapes ready](../site/img/playing.webp)

- **Play from section** starts at a verse or chorus. With **Start at the cursor** ticked (Play tab), it starts at the line you last clicked.
- **Tempo:** **−** and **+**, or **Tap tempo**. This is the song's tempo: the `{tempo}` line at the top of the song, saved with it.
- **Practice speed** (Play tab): play slower without changing the song's tempo. **Loop current section** repeats the part you're on, and **Speed up each loop** adds a little each time round. **Original key / full speed** puts it all back.
- **Sound** and **Feel** (Play tab): the instrument's sound, and swing or shuffle.

![The Play tab's practice choices: loop a section, a slower speed, speed up each loop](../site/img/guide/desktop-P5.jpg)

**Karaoke** (Play tab) plays the song full screen, with big words that light up as you sing, the chord above each word and the shapes down the side. Tap a line to start from there; **Esc** closes it.

![Karaoke: the words lit as they're sung, with the chord shapes for now, next and then](../site/img/karaoke.webp)

On the **Song** tab, **Written key** sets the key used for chord numbers and spelling. Leave it on **Auto** to use the guess, choose a key yourself, or press **Suggest** to see why ukemusic picked it. **Key to play in** changes the pitch you hear.

## Learning a song by heart

The **Learn** tab helps you play a song without the sheet. Its buttons, from left to right:

- **Play with fewer chords** (From memory): karaoke with the chords fading. Each part shows its chords the first time it comes, then a **?**; next time try the numbers only, then nothing. The ones you peek at become your trouble spots.
- **Next chord?** A quiz on each change: you're playing C, what comes next? Hear each answer before you choose.
- **Practise trouble spots:** the places you peeked at or got wrong, looped slowly.
- **Chord numbers** show each chord by its place in the key. C–F–G and G–C–D are both I–IV–V. **Play in new key** offers the other keys of the same kind (major or minor) and starts karaoke in the one you choose, with chord numbers and a guide. Your saved key stays the same.
- **Learn sheet:** one page to print, with the chords and how each feels, the parts, the patterns, the hardest changes and the circle of fifths.
- **Circle of fifths** and **Patterns:** how the song is put together.

![Play from memory: the first verse with its chords, the rest to come as question marks](../site/img/learn-memory.webp)

![Next chord?: four chords to choose from, each with a button to hear it](../site/img/learn-quiz.webp)

### Practise this song

Choose **Practise this song** beside Learn. My Practice makes a plan from the song's chord shapes, hardest changes, strum and chords in order. If you have marked trouble spots, their changes come first. You can run the whole plan or choose a step.

Open **Practise shapes and chord changes** to drill just the song's shapes or pick any change. The list shows the hardest first and explains what each finger does. Use **One-minute changes** to count clean changes or **To a beat** to practise in time with the click.

![Practise this song: the plan running in My Practice, on its first step, the song's chord shapes](../site/img/song-practice.webp)

![Changes: the hardest first, with the two shapes and finger tips for each](../site/img/changes.webp)

### A song's own practice plan

With all features, a song's page in My Practice (**Songs** → the song) has **Edit**: the plan **Practise this song** runs, step by step, and the plan as text to change, on the same page; **Done** saves it. (The song's **Practice** tab, beside Notes, opens My Practice on that song.) Until you change it, ukemusic makes it from the song each time. Change any line and it's yours, saved as you type: kept in the song's folder (learn/practice-plan.txt), so it goes wherever the song goes, and never rewritten unless you press **Start again with automatic choices** (at the top of the plan). A club leader can write one for the group; an advanced player can make it harder. It goes with the song: through Dropbox to and from the web player, in library packs (so a club's songs come with the leader's plans), in the web player's backups and Songs for the web, and when you copy a song to another library.

![Edit on a song's page: the song's plan as steps, with a note on one, and the plan as text below](../site/img/guide/desktop-R14.jpg)

**Steps** and **Text**, at the top, switch between two ways of changing it. In **Steps**, each step is a row: change its minutes, its **Speed** (60 for 60 bpm, or 70% of the song's; empty for the step's usual) and its note, move it up or down, or remove it. On a change step, a speed makes it changes to a beat (see below). **+ Add step** puts in another, at the end, and lights it for a moment. It offers the song's own steps: a change the plan already practises isn't offered again, a second **Hard changes** is the next two hardest, and sections with the same chords are one choice. **Text** shows the whole plan as text, with how to write it above, for writing or pasting one in: a club leader's way in.

One line per step: the minutes, what to do, **at** a tempo (60, or 70% of the song's), and **;** a note shown in My Practice while you do that step. Words before the first step show when the plan starts; **Then:** is what it says at the end. **#** starts a line ukemusic ignores.

```
Count three in every bar, and sing as you play.
2 min  Shapes
1 min  Trouble spots
2 min  Change G7 to C at 60     ; the one we always rush
3 min  Strum at 70%
3 min  Section Chorus at 85%
3 min  Exercise: Chucking
3 min  Chords in order at 85%
Then: the song from memory
```

| Step | What it practises |
|---|---|
| **Shapes** | the song's chord shapes; **Shapes C F G7**: those |
| **Trouble spots** | the changes into your trouble spots, if you have any |
| **Hard changes 2** | the song's two hardest changes (any number up to 6) |
| **Change G7 to C** | that change |
| **… to a beat** | after a change step (**Hard changes 2 to a beat**): back and forth in time with the click, for the minutes written, in place of One-minute changes |
| **Strum** | the song's strum, in steps; **Strum D-DU-UDU**: that one |
| **Chords in order** | the song itself from its first chord (about 16 changes), as it plays: its bars, strum and timing |
| **Section Chorus** | that section, as the song plays it, with its words |
| **Exercise:** *name* | any My Practice exercise, by its name (**+ Add step** lists them) |

**Trouble spots**, **Hard changes** and **Change** steps are **One-minute changes**: a minute of changes for each pair, counted by listening, with tips after the minute and your score kept. Add **to a beat**, or a tempo (**at 60**), and the step is **Changes on the beat** instead: one strum on beat 1, change, one strum of the next chord on the next beat 1, in time with the click, for the minutes written.

**How Hard changes picks its pairs.** It scores every change in the song by how your fingers move (a finger going to a new string counts most, then a slide, a new finger, a lift and a barre; a finger that stays put helps) and takes the highest, the one played more often on a tie. Each pair is its own step of a minute, so the row shows them all: **Hard change: Am → F · Hard change: Am → D**. To practise a pair of your own choosing, use **Change Am to F**. More: [Which changes are hardest](explanation/learning-a-song.md#7-which-changes-are-hardest).

**Shapes**, **Hard changes**, **Strum** and **Chords in order** on their own follow the song: change its chords and they change too. Chords you write stay as written, in the song's own key; play the song in another key or with a capo and they move with it. A chord the song no longer has, or a line ukemusic can't read, is marked under the text. **+ Add step** puts in a ready-made line, filled from the song: its own chords, each of its hardest changes, its strum and its sections, as well as every My Practice exercise.

The **learn sheet** prints your plan, with its notes and how long it takes, in place of the usual steps for learning a song: a handout for the group.

**Playing a passage.** **Section** and **Chords in order** steps play that part of the song as the song does (a chord held for two bars stays held; two changes in a bar stay two), with its words, round and round. **↺ Again** starts it from the top, **Slower** takes 5 bpm off, and **✓ That was clean** marks a clean time round. The step's minutes are a guide: when they're up it doesn't move on by itself; press **Next step** when it's clean.

**Running a plan.** **Practise this song** (beside Learn, or **Practise** beside the song in your song list) first shows the song's page in My Practice: how many steps, about how long, and each step with a switch (switch one off to leave it out) and **▶** to play just that step, then **▶ Practise all** and **Edit**. **Songs** at the top goes back to the list of songs, and the button beside the song's title closes My Practice on the song: **Back to the song** when you came from it, **Open the song** when you came from the list. While it runs, the step is the heading (**Hard change: Am → G7**), and the line under it says the step, its time left and **Step back**, **Next step** and **End plan**. The help slides don't open in the middle of a plan; **?** has them. At the end: **Play it from memory**, **Play it with the chords**, or **Do one step again**, which comes back to the end afterwards.

How Learn works things out, and how far to trust it: [How Learn works](explanation/how-learn-works.md).

## Fingerpicking

The **Picking** tab plays a strummed song picked instead. (It's in the simple view for a song that has picking or tab.)

1. Under **Start with**, choose **None: strummed** or a picking pattern. To start strummed and pick only the chorus, put the cursor at the chorus and choose a pattern under **Change picking here**. At the next verse use **Strum from here**.
2. Press **Play**: the strip above the sheet shows each string as it's picked.
3. **Pick sheet** makes a page to print: the pattern counted out, the chord boxes, and the song as tab with the words under it.
4. **Play the tune** plays the song's tune quietly over the picking (when the tune is written in: see [How to write songs](../WRITING.md)).

![Brahms' Lullaby picked, with its tune drawn as notes on a staff](../site/img/tune.webp)

A song with tab? **Tab in steps** teaches it in four steps: the chords strummed, the picking on open strings, both slowly, then both in time.

![Tab in steps: four steps to play, and the tab read as chord shapes](../site/img/picking.webp)

## My Practice

**My Practice** (the tab on the home screen, or in the web player) has 43 exercises, no song needed: warm-ups, chord changes, strumming, fingerpicking, scales and making up tunes.

![My Practice: the tabs Today, Exercises, Songs and History, on Exercises: the chord exercises, each with + Add](../site/img/practice.webp)

**Setup mic** at the top opens the chord listener. Press **Start listening** and strum a chord to see what the app hears. Use **Check timing** to measure this device’s delay before an exercise that checks when you strum.

Four tabs, the same on a computer and a phone: **Today**, **Exercises**, **Songs** and **History**.

- **My routine** is your own list of exercises and songs. Tick what to play today and press **Play my routine**: the ticked ones play one after another, top to bottom. An item finished today shows **✓ done** with the time, and the button then says **Carry on**. Click an item to open it with its settings; **Save these settings to my routine** keeps a change. **+ Add an exercise** and **+ Add a song** go to the Exercises and Songs tabs, and ↑ ↓ ✕ move or remove an item.
- **Suggestions** under the list (your slowest change, the next Getting started step, a song not in your routine): **Add** it, or **Not now** for a week. The app suggests; you choose.
- **Exercises**: every exercise, by kind, with a picture and a line on what it's for. **+ Add** puts it in your routine; add it again for a second copy with other settings (One-minute changes for Am → F and again for C → G7, say). **Add and set it up…** adds it and opens it, to choose its chords and tempo and **Save these settings to my routine**. Each card says how many copies are in your routine.
- **Songs** (Songs I'm working on): each song you've practised. Tap one for its page: its steps, each with a switch (off: **Practise all** skips it, and it stays skipped) and **▶** (just that step, then back to the page). **▶ Practise all** plays the steps that are on; **Edit** changes the plan itself, in place, with **Remove this song** at its foot. **Songs** at the top goes back to the list. Songs come here from where songs are: **Practise** beside a song in your song list, a song's **Practise this song**, or its **Practice** tab. The button by the song's title (**Back to the song**, or **Open the song** from the list) takes you to it.
- **History**: your week, how a score or tempo has gone, and **All history**, day by day. **Keep your practice safe** is here too.
- Opening an exercise from **Exercises** is trying it out: your routine isn't changed unless you press **+ Add to my routine**.
- **Getting started** (the first kind in Exercises, until it's done) is a suggested order for a beginner, one new thing at a time. Nothing is locked.
- Open any exercise, then **Start** and **Stop** (or Space). The notes or chords show on a fretboard in time with the metronome. The speed is at the bottom; the settings are behind the ⚙.
- **How it works** shows, in pictures, what the exercise does and which finger is which.
- **That was clean** (beside Start and Stop) records a clean round at that speed; ukemusic remembers your best.
- **Changes on the beat** (Chords) is the step after One-minute changes: one strum on beat 1, change during the bar, one strum of the next chord on the next beat 1. Then every 2 beats, then every beat. The click is off on beat 1, so your strum is the only sound there (**Click on beat 1 too** puts it back). With **🎤 Use the microphone** ticked it hears each strum: the chord, crossed out when it wasn't the chord due, and a dot on a lane for early, on time or late. A strum is clean when it's the chord due, in time (within 60 ms to start; 40 or 25 in the settings) and every string sounds. Five clean in a row and the tempo goes up 4, then back 2 the next time (60, 64, 62, 66…), each recorded as a clean round; **Clean in a row to move the tempo** changes the five, or keeps the tempo where it is. The first time on each device, Start offers a 20-second timing check: rest your hand on the strings and chuck on each silent beat 1, so the app knows how late this device hears (Bluetooth most of all). It's kept on the device; **Check the microphone's timing again** in the settings does it again.

  ![Changes on the beat: the last strum on time, four clean in a row](../site/img/beat-heard.webp)

![One-minute changes from C to F, with Use the microphone ticked](../site/img/one-minute.webp)

**One-minute changes:** how many clean changes between two chords in a minute? Three beeps to get ready, a beep at ten seconds to go, three to stop. **🎤 Use the microphone** (the tick box above the chords) is ticked unless you untick it: the microphone hears which of the two chords you strum and counts each change (strumming the same chord again doesn't count); or count in your head. The chords it hears line up beside the count, and after the minute it says what most often wasn't quite right, such as a string that was often quiet or an extra note. The choice is kept. To see whether it hears your chords, use **Test the chord listener** at the foot of My Practice's Exercises tab: strum, and it lists the chord it heard for each strum.

The **Songs** tab lists the songs you've practised with **Practise this song** or **Practise** in the song list (see [Learning a song by heart](#learning-a-song-by-heart)): press **▶ Practise** to go through its plan again.

**Learn a strum** (in Strumming & rhythm) takes any strum, from the library or **My strums** (see [Strums: the library and the builder](#strums-the-library-and-the-builder)), in four steps: **Listen** (2 bars), **Muted** (4 bars: rest your fretting hand lightly across the strings and copy the movement), **On one chord** (4), then **With the changes** (8). The bar shows each step as it comes. Tick **Add 5 bpm after a clean round** and each **That was clean** makes the next round faster. **Strum switch** plays two strums in turn, two bars each.

![The island strum heard: one up-stroke missed in a bar, a tip to keep the hand moving](../site/img/strum-heard.webp)

**Hearing your strum** (every Strumming & rhythm exercise): with **🎤 Use the microphone** ticked, the app plays only the click (and Learn a strum's Listen bars) and hears every stroke you play, down to about 70 ms apart. Under the strum, the last two bars are drawn as eighths: green is a stroke played (hover for how early or late), a red dashed box one missed, orange one you added, and a grey dashed box one it couldn't hear (a light up-stroke on a quiet uke, far from the microphone). Under that: how many of the bar's strokes you played and whether you're ahead or behind, and a tip when something keeps happening, such as the same up-stroke missed, dragging or rushing, accents that don't stand out, or chucks that still ring. Accents (`>`) should be clearly louder than the strokes around them; a chuck (`X`) should die away at once. It can't tell a down from an up by ear: it hears which strokes you play, when, and how. With headphones, tick **Play the strum too while it listens** to hear the app's strum as well. The first time on a device it asks for the 20-second timing check.

![Learn a strum: the second step, the strum as chucks on muted strings](../site/img/learn-strum.webp)

More: the [My Practice guide](https://markbeachill.github.io/ukemusic/practice-guide.html), and the [list of exercises](https://markbeachill.github.io/ukemusic/practice/).

## Setlists

A setlist is the songs for a gig, a jam or a club night, in order, in the keys you play them.

- **Desktop:** the library's **Setlists** tab: **New setlist**, then add songs from the list beside it (or **⋯ → Add to a setlist** on a song, or **File → Add to setlist** in a song).
- **Web player:** **Setlists** in your songs, or **+ Setlist** on a song.

![A setlist called Club night, with the Session screen, Music stand and Songbook PDF buttons](../site/img/setlist.webp)

From a setlist: **Music stand** to read it yourself, **Session screen** for the room, and (desktop) **Songbook PDF** for one PDF of the whole set. Setlists are text files in the songs folder's Setlists folder; with Dropbox, the web player shares them.

Before a gig, **Gig check** (desktop) lists the set in order with each song's key and capo, and marks what to look at: a song no longer in the songs folder, one in the set twice, one written for another instrument, one that needs a page turn on the Session screen. Capo changes between songs are noted too. **Next to look at** goes through them; **Open** opens a song in the setlist's key.

![Gig check: each song's key and capo in order, with what to look at marked](../site/img/guide/desktop-X4.jpg)

## Reading at a gig: Music stand and Session screen

Which to use:

- **The Music stand:** you, reading on an iPad or laptop on your own stand. One steady text size; a long song turns a page.
- **The Session screen:** the whole room, on a TV or projector. Each song as big as it will go, on one screen.
- **A Stage copy:** paper (see [Printing and exporting](#printing-and-exporting)).

### The Music stand

Open it from a song (**Play → Music stand**) or a setlist (**Music stand**). The first time, it shows how:

![The Music stand's first-time guide: the top for the menu, the left half to go back, the right half for the next page](../site/img/music-stand-guide.webp)

- Tap (or click) the **right half** for the next page, and then the next song; the **left half** to go back.
- Tap the **top**, or **☰ Menu** in the corner, for the menu: **Close**, the songs to jump to, a verse or chorus to go to, the text size (**A−** and **A+**), and **?** for the instructions.
- A Bluetooth page-turner pedal and the arrow keys turn the pages too. **Esc** closes it.

![The Music stand on an iPad on its side: two columns, with the chord shapes across the top](../site/img/music-stand.webp)

### The Session screen

Open it from a song (**Play → Session screen**, with all features) or a setlist (**Session screen**). With a TV or projector plugged in, the song goes full screen there, and the laptop shows what's next. The arrow keys, a presentation clicker or a tap move to the next song.

![The Session screen: song 2 of 5 in a setlist, in two columns](../site/img/session-setlist.webp)

## Printing and exporting

**Export → Export now** (or Ctrl+E) makes files from the song, into its exports folder:

![Export: the kinds of file to make, the key, and the paper size](../site/img/guide/desktop-X1.jpg)

- **Chord sheet PDF:** the song to print, in your style.
- **Stage PDF:** big and bold, for playing from. Where its chords go (Auto, above, in the words, Heavy) is on the Export tab.
- **Stage PDF, 2 pages:** as big as fits on two pages (or one), so there's no page to turn.
- **Stage PDF, 1 page:** always one page. It closes the gaps, goes to two columns, prints a repeated chorus once, puts the chords in the words, makes the chord diagrams smaller and puts the part names in the margin. If that isn't enough it makes the text smaller, and says so. Settings for both: **Export → Stage on 1 or 2 pages**.
- **More formats:** a web page, words only, Markdown, ChordPro, and learn and pick sheets.
- Tick **Make these my usual** to have the same ones ticked next time.

**Write → AI Helper** opens the song’s **AI Helper** tab, beside Notes and Practice. It’s where an AI chat (Claude, ChatGPT, Gemini…) helps with the song. It shows what the song is missing for playing along: a strum, a tempo, the time, or chord lengths (when every chord plays one bar). Choose **Fill in what's missing**, a **Full review** (the chat first lists its changes in a table for you to say yes or no to), or **Choose the jobs** (timing, parts, chords, strums, practice notes). Every answer ends with a list of what the AI changed or guessed, so you can play along and check those spots yourself. **Copy the prompt with the song** copies the prompt with the song and its other files (its settings, notes and practice plan) to paste into the chat; for a chat that takes files, **Save the song as a zip** puts the song's files in its exports folder and **Copy the prompt for the zip** copies the prompt to paste with it. In the web player it's all under **Edit → Help from an AI chat**, and its **Add songs from files** opens the zip.

When the chat gives you something back (a zip, the song's files, an edit list, `EDITS.txt`, or just its answer: paste it in), **Bring back the answer** (web player: **Bring back from an AI chat**) checks it against the song before anything changes. Paste the whole reply, including any **Notes** or **Practice notes** section. Tick **Notes** in the check to keep it with the song. A song pasted from the chat keeps your song's lines above `--START MUSIC--`. It says whether the words change, whether the chords change or move to another key, how many bars each part plays before and after, which settings change, whether any of your notes would be lost (they're kept), and whether ukemusic can run the practice plan. Each file has a tick: anything to look at starts unticked. **Use the ticked files** puts them in the song; Save keeps the song and its settings, and the version before stays in its history. With an edit list, tick the rows you agreed with in the chat.

A **songbook** is one PDF of a setlist, with a cover and contents: **Songbook PDF** on the setlist.

![Songbook PDF: the cover, contents and paper size](../site/img/guide/desktop-X3.jpg)

![A Stage copy of The Wild Rover: plain words with the chords in them](../site/img/stage.webp)

The web player saves sheets from **Download** (⤓ on a song). See real files in the [gallery](https://markbeachill.github.io/ukemusic/gallery.html).

## Settings and the simple view

**Settings** on the home screen is for all your songs. In a song, the ⚙ **Settings** at the right of the tabs also has **This song**: a setting there is kept with that song (untick **Use default** to give it its own value).

![Settings, all songs: the list of sections on the left](../site/img/guide/desktop-G2.jpg)

The first three are the ones to look at first:

- **Your instrument:** what you play. New songs, chord shapes, tab and playback follow it.
- **Features: the simple view.** At first ukemusic shows what someone new needs. Tick **Show all features** here (or press **More features** on the tabs) to see everything. **What the simple view shows**, at the end of Settings, chooses one feature at a time. Hidden isn't off: a song that uses a hidden feature plays and prints as before.
- **Opening a song:** tick it to have every song open with the words and chords showing.

Then **Songs folder**, **Chord diagrams** (including **Left-handed**), **How the chord sheet looks**, **Fonts, colours and printing**, **Stage copies**, **Playback and karaoke** and **App appearance**.

## On a phone or tablet

The [guide for phones and tablets](user-guide-phone.md) covers this step by step. In short: the web player is ukemusic in the browser. It has the songs, playing along, karaoke, Learn, Picking, the Music stand, the Session screen, setlists and My Practice.

![The web player on a phone: your songs, with Songs and My Practice at the top](../site/img/phone-library.webp)

- **Put it on your Home Screen:** in Safari on an iPad or iPhone, **Share → Add to Home Screen**; in Chrome on Android, **⋮ → Install app**. Then open it from its icon: it works without a connection.
- **A song:** **Key**, **Capo** and **Instrument** under the title; **Play**, **Karaoke**, **Music stand** and **Learn** in the player bar. These choices are kept on the device.
- **✎ Edit** (✎ Edit words & chords on a bigger screen) changes a song; changes save on the device as you type.

![A song in the web player on a phone](../site/img/phone-song.webp)

On an iPad or iPhone, the Home Screen app keeps its own songs, separate from Safari's. More: [Phone and tablet](https://markbeachill.github.io/ukemusic/phone.html).

## Keeping your songs safe, and moving them

- **Desktop:** your songs are folders in your songs folder (Settings → Songs folder): one folder per song, with the song as a text file. Back up that folder as you would any other.
- **Web player:** songs are kept in the browser on that device. **More → Back up all songs** saves them all in one file; keep it somewhere safe. Deleting the Home Screen icon or clearing the browser's data deletes them.
- **Desktop to tablet and back:** the library's **Phone and tablet…** saves your songs in one file for the web player (**Add songs from files** there), and brings back the songs you wrote or changed on the tablet.

![Phone and tablet: songs to the web player, and back from it](../site/img/guide/desktop-D2.jpg)

- **One set of songs everywhere:** keep the desktop app's songs folder in Dropbox, and connect the web player to it with **More → Dropbox…**. My Practice (`practice.json`, in the songs folder) comes along: practice from every device is merged, sessions from all of them and the routine as you last changed it. See [Sharing songs through Dropbox](https://markbeachill.github.io/ukemusic/dropbox.html), which also covers sharing with a club or band.

## Where next

- [How to write songs](../WRITING.md): everything you can type in a song.
- [ukemusic and ChordPro](../CHORDPRO.md): what it reads from ChordPro files and writes back.
- [Adding songs](https://markbeachill.github.io/ukemusic/songs.html), with AI prompts that fill in the timing a sheet leaves out.
- [What's new](../CHANGELOG.md) in each version.
- Questions and ideas: [ukemusic on GitHub](https://github.com/markbeachill/ukemusic).
