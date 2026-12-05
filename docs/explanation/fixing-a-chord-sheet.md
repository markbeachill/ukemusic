# Fixing a chord sheet

*What has to be fixed in a chord sheet from the web before ukemusic can play it, practise it and teach it, tested on real sheets; and how the three AI prompts deal with it. A working reference, to come back to.*

Mark Beachill · ukemusic 5.2.1 · 3 December 2026

See also: [The chord sheet gap](the-chord-sheet-gap.md) (why sheets are like this, and how to present it).

## Summary

A sheet pasted from the web usually **looks** right in ukemusic and **plays** wrong. Paste moves the chords into the words and finds the parts, but the sheet hasn't said how long each chord lasts, the time, the tempo or the strum, so the app fills those with its defaults: **one bar per chord, 4/4, 100 beats a minute, a plain down-strum**. Nothing on screen says they were assumed.

Tested on a traditional waltz from a chord site (below), the pasted sheet plays its first verse and chorus in **17 bars of 4/4**; the song, as commonly sung, is a waltz with about **16 bars of 3/4 in the verse alone**, and a later `[Chorus]` that means "play the chorus again" plays nothing.

Of the three AI prompts, only **ready to practise** (and the in-app version of it) sets out to fix this. **Tidy a sheet** deliberately keeps the one-bar assumption. **SongFix2**, the owner's local review system that the in-app version connects to, goes furthest: it checks timing against written references and counts bars with the app's own rules (section 4a).

## 1. The problems, spelled out

Each row is something a web sheet often leaves out or gets wrong, what ukemusic does with it now, and what fixing it means.

| # | Problem | What the sheet usually has | What ukemusic does with it | The fix |
|---|---|---|---|---|
| 1 | **Time signature** | Nothing; 4/4 is assumed | 4/4, unless the first strum says otherwise | A `{time: 3/4}` line |
| 2 | **Tempo** | Nothing | 100 beats a minute | A `{tempo: N}` line (an estimate, to check) |
| 3 | **Strum** | Nothing, or one pattern for the song | A plain down-strum pattern | A `{D-DU-UDU}` line; named strums where sections differ |
| 4 | **Bars per chord** | Only where each chord changes | Every chord is one bar | `[C x2]`, `[C][]`, `[Em:2]` so each line adds up |
| 5 | **Chord placement** | Over roughly the right word; often a word or a beat out [1] | Kept where it is | Move the chord to the syllable on the beat |
| 6 | **Pickups** | Words before the first chord, not marked | The first bar starts on whatever word the first chord sits over | Check the first chord lands on the first strong beat |
| 7 | **Repeats by name** | `[Chorus]` on its own after later verses | An empty section: **nothing plays** | Write the chorus out each time it's sung |
| 8 | **Repeat marks** | `x2`, `(2x)`, "repeat" | `x2` after chords dropped; `(x2)` at a line's end kept | `(x2)` at the end of the line, or write it out |
| 9 | **Informal timing marks** | Slashes `G / / /`, `C///`, dots for claps or rests, "2 bars each" | Dropped, or kept as words (see [findings](the-chord-sheet-gap.md#6a-findings-what-ukemusic-does-with-a-sheets-timing-marks)) | Turn them into lengths, bar lines or `[N.C.]` |
| 10 | **Intros, instrumentals, endings** | "Intro: C G" with no length, or nothing | Text, or one bar each | A line of bars: `[[Intro]] \| C \| C \| G \| G \|` |
| 11 | **Instructions in prose** | "Clap at the appropriate times", "let ring" | Words on the sheet | `[N.C.]` bars, `{stop}`, `[C↓]`, or a note |
| 12 | **Wrong or simplified chords** | Common: tabs average about 62% of chords right [2] | Kept | List what changed or was guessed, and why |
| 13 | **Chord summaries, second endings** | A list of chords at the end | Played as part of the song | Take them out of the song, into the notes |
| 14 | **Alignment lost in copying** | Chord line spacing broken by the website's markup | Chords spread over the words as best it can | Re-place them; a PDF or a clean copy |
| 15 | **Typos in the words** | "spend" for "spent" | Kept | Leave them unless the owner fixes them: the prompts never change the words |

Rows 1 to 4 and 7 are the ones that make a song play wrong; 5, 6, 9 and 10 make it play **slightly** wrong, which is worse for practice because it isn't obvious.

## 2. Worked example: The Wild Rover

**Source:** "Wild Rover Chords", Guitartabs.cc, misc Irish, version 1, no rating, read 3 December 2026 [3]. A traditional song, so its words are public domain. The chord spacing survives a copy and paste, which makes it a fair test of what the app does with a good-quality sheet.

What the sheet gives, first verse and chorus (as on the page, spelling included):

```
     G                             C
I've been a wild rover, for many a year
         G            D7                   G
And I've spend all my money on whiskey and beer
                                         C
But now I'm returning with gold in great store
      G          D7                     G
And I never will play the wild rover no more

[Chorus]

         D7                 G                          C
And it's no, ney, never, . . . . . . no, nay, never no more
       G             C         G     D7  G
I will play the wild rover, no never no  more
[End Chorus]
```

Its only timing note is in prose: *"be sure to find someone to clap at the appropriate times"*. After the second and third verses the page has just `[Chorus]`.

**What Paste from a website makes of it** (5.2.1, `convertChordSheet`):

```
I've [G]been a wild rover, for many a [C]year
And I've [G]spend all my [D7]money on whiskey and [G]beer
But now I'm returning with gold in great [C]store
And I [G]never will [D7]play the wild rover no [G]more

[[Chorus]]

And it's [D7]no, ney, never, . .[G] . . . . no, nay, never no [C]more
I will [G]play the wild [C]rover, no [G]never [D7]no  [G]more
[End Chorus]
```

**What it plays.** Counted with the app's own scheduler (`songSlots`): the verse is **9 bars** and the chorus **8 bars**, all in 4/4 with the default down-strum, at 100. A later verse followed by `[Chorus]` plays the verse and then nothing.

**What needs fixing, by the table above:**

| # | In this sheet |
|---|---|
| 1 | It's a waltz, in 3/4; the sheet doesn't say |
| 2, 3 | No tempo or strum; a waltz strum (`{3/4 D-DUDU}` or `{3/4 D-D-D-}`) is needed for it to sound like the song |
| 4 | Each line is a four-bar phrase in 3/4, by our count 16 bars a verse; the app plays 9. The chords need lengths (for example the C on "year" held into the next line) |
| 5, 6 | "I've been a" is a pickup: the first G belongs on "**wild**", not "been" |
| 7 | `[Chorus]` after verses 2 and 3, and the doubled `[Chorus]` at the end, need the chorus written out |
| 9, 11 | The dots `. . . . . .` are the claps: six beats, two bars of 3/4 with no chord. Paste keeps them as words and puts the G among them. They should become two `[N.C.]` bars (or bars of D7 or G, as the player prefers), and the dots and the "clap" note go |
| 11 | `[End Chorus]` stays on the sheet as a line of words |
| 15 | "spend", "ney" are the page's spelling; the prompts keep them |

The bar counts and the clap bars are from the song as commonly sung, not from a recording: they're what an AI chat or a player would need to check by ear.

## 3. A second example: Oh Susannah

**Source:** "Oh Susannah" uke chords by HighD, Ukulele-tabs.com, 6 March 2017 [4]. Stephen Foster, 1848: public domain.

The page lists the key (C, Am) and shows chord diagrams. It gives no strum, tempo, time or bars, and writes the chorus out each time. The new problem is **row 14: alignment**. In our copy of the page, a small picture drawn in front of each chord name came through as extra characters, shifting the chords to the right, so the chord lines no longer line up with the words. Paste then puts the chords over the wrong words throughout, and the result looks plausible.

This is the case the **tidy a sheet** prompt was written for: the AI can place the chords from the song rather than from the spacing.

## 4. The three AI prompts

| | **Tidy a sheet** | **Ready to practise** | **Ready to practise, with the song's files** (the in-app system) |
|---|---|---|---|
| File | `src/ai-prompts/ai-convert.txt` (31 lines) | `src/ai-prompts/ai-practice.txt` (125 lines) | `ai-practice.txt` plus `src/ai-bundle.js`; checked by `src/ai-review.js` |
| Where | Website (Adding songs); desktop: Paste from a website → Copy AI prompt; web player: Edit → Help from an AI chat | Website; desktop: Copy AI prompt: ready to practise; web player: same place | Desktop: the song's AI Helper tab (Copy the prompt with the song / Save the song as a zip, then Bring back the answer); web player: Copy song for an AI chat / Download (zip), Bring back from an AI chat |
| Input | A sheet | A sheet or a song from ukemusic, filled in by the app, with a few lines about the player | The song, its song.ini, notes and practice plan, as text or a zip |
| Starts with | Converting | A menu: 1 Format, 2 Timing, 3 Parts, 4 Chords, 5 Strums, 6 What it changed or guessed, 7 Practice notes, A all | The same menu |
| Output | The song between `--START MUSIC--` lines, then what it wasn't sure of | The song, then a list of details (key, time, tempo, capo, first note, strum), what it changed or guessed, practice notes | The same, or the changed files as a zip; **Bring back** checks words, chords, key, bars per part, settings, notes and plan before anything is used |

### How well each fills the gap (rows 1–15)

**Tidy a sheet** doesn't try to, by design. It says *"A chord lasts one bar unless the sheet says otherwise"* and *"If no strum is given, leave it out"*, so it writes the app's silent defaults into the song. It handles rows 5, 8, 10 and 14 (placement, `(x2)`, lines of bars for intros, lost alignment), and lists what it's unsure of. It doesn't ask for the time or tempo. On The Wild Rover it is told to keep one bar per chord and no strum, so it would play much as Paste does, with the chords perhaps better placed.

**Ready to practise** is the one that fixes the gap. Option 2 asks for *"every chord its length in bars or beats, so each line adds up to whole bars"*, intros and endings as lines of bars, and takes chord summaries out (rows 4, 10, 13). Option 5 gives strums (row 3), the details list gives time and tempo (rows 1, 2), option 4 checks chords (row 12), and option 6 (what it changed or guessed) says what was guessed. It's careful in the right way: it keeps the sheet's timing unless confident, and won't claim a tempo is "as on the recording" unless it's sure.

What it doesn't cover, judged against The Wild Rover:
- **Repeats by name (row 7).** Option 3 asks for the same name and the same text for a repeated chorus, but doesn't say a bare `[Chorus]` means "write the chorus out here". The likely result is right, but it isn't asked for.
- **Timing marks in the words (rows 9, 11).** *"Keep my words … exactly"* and the dots that mean claps pull against each other: a careful AI keeps `. . . . . .` as words. Nothing says that dots, slashes or "clap here" are timing to turn into bars.
- **Pickups (row 6).** Not mentioned, though ukemusic handles them (a short first bar in the tune, and the chord on the first strong beat).
- **Where the details go.** The time and tempo come back as a list to type into the Info tab, while since 4.99.28 they live in the song as `{tempo: N}` and `{time: 3/4}` lines ([decision](../../WRITING.md#the-songs-tempo-time-and-strum)). The prompt's format section shows `{3/4 D-DUDU}` but not those two lines, so the song comes back without them unless typed in.

**With the song's files** (the in-app system) is the ready-to-practise prompt with more context and a safety check. The extra text tells the AI that tempo, time and strum are the `{tempo}`, `{time}` and first strum lines of the sheet, which fixes the last point above when the song already has them. **Bring back** is what the other two lack: it shows, before anything changes, whether the words changed, whether the key moved, and **the bars each part plays before and after**. That bar count is the most direct check there is on rows 4 and 7.

**How they differ, in one line each:**
- Tidy a sheet: *get it in.* Fixes layout, not timing.
- Ready to practise: *make it playable.* Fills the timing from what the AI knows of the song, and says what it guessed.
- With the song's files: *the same, round-trip,* with the song's own settings going out and a check of bars and words coming back.

## 4a. SongFix2: the full review the in-app system connects to

SongFix2 is the owner's own review system, kept in a local `SongFix2` folder beside the app and deliberately **not** in Git: a long prompt (`SONGFIX.md`), a Python script (`songfix2.py`) and a casebook of lessons (`lessons/`). The in-app system is its front door: the AI chat zip (**Save the song as a zip** on the AI Helper tab) is one of SongFix2's inputs, and **Bring back the answer** reads what SongFix2 returns (`REVIEW.md`, an edit list `EDITS.txt`). Described here from its README and `SONGFIX.md` as of 3 December 2026.

**What it does differently from the two prompts.** It reviews a chart that is already in ukemusic, against **written references** (a score of the original, one or more ukulele arrangements, audio only when asked), and changes nothing without approval:

- **A 13-point checklist**, each finding its own lettered row, every row with an evidence label: VERIFIED (against a named source), USER-CONFIRMED, INFERRED, PROPOSED or UNRESOLVED. *"The chart itself is not evidence that a chord, cue or length is right."*
- **Bars counted by the app's own rules.** `tools/bars.js` runs ukemusic's playback code from `../src` and gives beats and bars for the song, each section and each line; every timing change shows the **old and new counts**. Without the folder (uploaded files), the count is done by hand and labelled provisional.
- **The timing problems by name:** chord cues word by word, with pickups and chord attacks that lead the word; holds at every section change; the same correction wherever the same phrase recurs; recaps and alternate endings that would be played; a tempo row on every run; time and strum proposed when missing; slash-notation sources translated into ukemusic lengths.
- **Approval, then verification:** one table, "Approve A, C and D", then `check` (words, chords, key, bars, settings, notes unchanged except as approved) and a private HTML comparison.

**Against the 15 problems (section 1)** it covers every row except the raw-sheet ones (14, alignment lost in copying, and 9 as pasted text), because it starts after Paste. It is the only one of the four that checks timing against evidence rather than the AI's memory of the song.

**What its casebook shows about the gap.** In five of the seven songs reviewed so far (in SongFix and SongFix2), a chart that already played turned out to play the wrong number of bars (Forget You and Amazing Grace kept theirs):

| Song (owner's chart) | Bars before → after | What was wrong |
|---|---|---|
| Mull of Kintyre (SongFix, v005) | each verse 9 → 16 | A 3/4 waltz written one chord a bar: every line two bars short, the same fault as The Wild Rover in section 2 |
| Folsom Prison (in G) | 62 → 50 | A chord recap after the ending was being played |
| Baby Love | 101 → 85 | Phrases a bar too long against the arrangement |
| How Long | 97 → 89 | Two chords that share a bar, written as two bars, eight times |
| Heh Mr Tamborine Man | 123 → 118 → 120 | Intro and recap, then holds before the chorus |
| Amazing Grace | 80 → 80 | Checked: pickups left room; 3/4 written in, timing unchanged |

That is the chord sheet gap measured: the errors are in bars, not chords, and they are invisible until counted.

**It also found the ready-to-practise prompt's weak spots**, and several fixes went back into `ai-practice.txt` (keep notation that already works, take nothing out without saying so, the chart isn't evidence). From a chat answer for Amazing Grace (22 November 2026): the AI rewrote `[Cx3]` as `[C x3]` (churn), dropped comment lines without returning them, and called each plain chord "one complete bar", which is true only on the beat.

**Brought up to date, 3 December 2026.** SONGFIX.md said *"Ukemusic plays the tempo in song.ini"* and put approved tempo and `beats_per_bar` there. Since 4.99.28 a song's tempo, time and strum are lines in the song's text (`{tempo: N}`, `{time: 3/4}`, its first strum), and the app moves them out of an older song.ini when it reads the song. SONGFIX.md and `songfix2.py` now read and write them in the chart (an older song.ini's values are read as the current ones, and `check` warns if a review puts them back in song.ini). The earlier versions are in SongFix2's `archive/` (`*-before-tempo-in-chart`).

**In the app, 4 December 2026 (5.7).** SONGFIX.md's "uploaded files" mode was merged into the app's ready-to-practise prompt (`src/ai-prompts/ai-practice.txt`): the menu gained **F. Fill in what's missing** (what the AI Helper tab picks) and **A. All of them**, now the full review with SongFix's lettered approval table and evidence labels, its extra checks (holds, the same fix elsewhere, cues, tempo, details, typos) and its edit-list answer. The folder mode, `songfix2.py` and the casebook stay in the local SongFix2 folder, out of Git.

**Its first version, SongFix**, is still beside it (read only; `songfix2.py migrate` copies from it). It worked per song with an `AUDIT.md`, optional `suggestions.txt` ("do not silently apply") and a review JSON per version, and could call an AI API that returned proposals as JSON. Its lessons (section A of its LESSONS.md) became SongFix2's standing rules: count what the app plays, find the sung cue for each chord, keep the user's arrangement, match the claim to the evidence. Its Mull of Kintyre review is the clearest single case of the gap: a review that started from the chords (A/D key changes, seventh chords) found that the real fault was the bars.

## 5. A short checklist for a sheet from the web

1. **Time:** 3/4, 4/4 or 6/8? Count along to the recording.
2. **Tempo:** a number to start from, even if it's a guess.
3. **Strum:** one pattern that sounds like the song; a second only if a section really differs.
4. **Bars:** does each line add up? Watch held chords at the ends of lines.
5. **First chord of each line:** on the first strong beat, after any pickup words?
6. **Repeats:** every `[Chorus]`, "repeat" or `x2` written out or marked `(x2)`.
7. **Wordless bits:** intro, claps, instrumental, ending as lines of bars.
8. **Prose and marks:** dots, slashes, "clap", "let ring" turned into bars, `[N.C.]` or `{stop}`.
9. **Play it with the recording** and listen for the extra or missing bar.

## Sources

1. JustinGuitar Community, "Chord charts with lyrics" (chord changes on Ultimate Guitar sheets often "out"). https://community.justinguitar.com/t/chord-charts-with-lyrics/148232
2. R. Macrae and S. Dixon, "Guitar Tab Mining, Analysis and Ranking", ISMIR 2011. https://archives.ismir.net/ismir2011/paper/000082.pdf
3. "Wild Rover Chords", Guitartabs.cc. https://www.guitartabs.cc/tabs/m/misc_irish/wild_rover_crd.html
4. "Oh Susannah" uke tab by HighD, Ukulele-tabs.com, 2017. https://www.ukulele-tabs.com/uke-songs/stephen-foster/oh-susannah-uke-tab-51495.html

*The tests in this note were run on 5.2.1 with `src/chord-sheet.js` (`convertChordSheet`) and `src/playback-schedule.js` (`songSlots`).*
