# ukemusic and ChordPro

[ChordPro](https://www.chordpro.org) is the most widely used format for chord sheets, and most chord apps can read and write it. ukemusic's own song format looks very like it: chords go in square brackets in the words, `[C]Hello`. The differences are in the rest: sections, strums, song details and chord shapes.

This page says what ukemusic does with a ChordPro file when it brings one in, what it writes when it saves one, and what it adds to ChordPro that other apps don't know about. For ukemusic's own format, see [How to write songs](WRITING.md).

---

## Bringing ChordPro in

- **One file:** File → Import text file (`.cho`, `.chordpro`, `.chopro`, `.crd`, `.pro` or `.txt`). ukemusic spots that it's ChordPro and converts it.
- **A whole folder:** File → Library → Import ChordPro files… (or the library button). Every ChordPro file in the folder becomes a song, and each subfolder becomes a setlist of its songs. Songs already in the library are left alone. Songs brought in this way are marked "Copyrighted: for my own use", so they stay out of shared library packs.
- **Pasted:** File → Paste from website recognises ChordPro too.

Nothing in the file is thrown away. Whatever ukemusic doesn't turn into part of the song is kept on the song's **ChordPro** tab, and goes back out when the song is saved as ChordPro.

### The song's details

| ChordPro | In ukemusic |
|---|---|
| `{title}` / `{t}` | The song's name |
| `{artist}`, or `{subtitle}` / `{st}` when there's no artist | Artist |
| `{composer}`, `{lyricist}` | Written by |
| `{key}` | Key (a second `{key}` later in the song is a key change, kept where it is as `{key: A}`, and saved out the same way) |
| `{time: 3/4}` | Time (2/4, 3/4, 4/4 or 6/8): a `{time: 3/4}` line at the top of the song |
| `{tempo}` | Tempo, if it's between 40 and 240: a `{tempo: 96}` line at the top of the song |
| `{album}`, `{year}` | Album, year |
| `{tag: folk}` | Tags |
| `{meta: spotify https://…}`, `{meta: youtube https://…}` | Links (Spotify, YouTube) |
| `{capo}` | Kept on the ChordPro tab, not made the song's capo (see below) |
| `{copyright}`, `{duration}`, `{sorttitle}`, `{arranger}`, other `{meta}` | Kept on the ChordPro tab |

**Why the capo isn't used:** a ChordPro file with `{capo: 2}` writes the shapes you play with the capo on. ukemusic writes the chords as they sound and works out the shapes from the capo. Bringing the capo in would move every chord.

### Sections

| ChordPro | In ukemusic |
|---|---|
| `{start_of_verse}` … `{end_of_verse}` (`{sov}` `{eov}`) | `[[Verse 1]]`, `[[Verse 2]]` … (numbered when the file doesn't name them) |
| `{start_of_verse: Verse 2}` | `[[Verse 2]]` |
| `{start_of_chorus}` / `{soc}`, and `{chorus}` | `[[Chorus]]` |
| `{start_of_bridge}` / `{sob}` | `[[Bridge]]` |
| `{start_of_x_intro: Intro}`, `{start_of_x_solo}`, any other `{start_of_…}` | A heading: `[[Intro]]`, `[[Solo]]` |
| `{start_of_tab}` … `{end_of_tab}` | A tab block (` ```tab ` … ` ``` `), which plays |
| `{start_of_grid}` … `{end_of_grid}` | Bar lines, a cell a beat: `\| C . . . \| G . D . \| % \|` becomes `\| C \| G D \| % \|`, and `\| D . . A \|` becomes `\| D:3 A:1 \|`. `/` and `.` keep the chord going, `%%` repeats two bars, text before the first bar line is the line's label, and `x2` after the last is a repeat |
| `{comment: Anything}` / `{c}` / `{ci}` / `{highlight}` | `[[Anything]]`, a heading |
| `[*Riff 1]` at the start of a line | `[[Riff 1]]`, a label on that line |

### Strums

ChordPro has no way to write a strum pattern, so songbooks write it in a comment or draw it. ukemusic reads all of these:

| In the file | In ukemusic |
|---|---|
| `{comment: Strum D-DU-UDU}` (or `Strumming:`) | `{D-DU-UDU}` |
| `{comment: Strum Verse: D-DU-UDU}` | A named strum, `{Verse: D-DU-UDU}` |
| `{comment: Strum Verse}`, after one of those | That named strum again, `{Verse}` |
| `{comment: Stop: one strum, let it ring}` | `{stop}` |
| `{comment: Feel: swing}` (straight, light swing, swing, shuffle) | `{swing}` |
| A strum box (below) | A strum pattern |

**Strum boxes** are arrows over counts, between `{start_of_strum}` and `{end_of_strum}`. One character per count: `↓` down, `↑` up, `×` or `x` a muted chuck, a space for no strum, and `|` between bars:

```
{start_of_strum: Verse}
↓   ↓ ↑   ↑ ↓ ↑
1 & 2 & 3 & 4 &
{end_of_strum}
```

becomes `{Verse: D-DU-UDU}`. A named box is used again after each heading of that name, so `[[Verse 2]]` gets the Verse strum too. Bars that differ take turns: `D-DU | D-UU`.

### Chords

Chords in the words are the same in both formats. ukemusic also reads chord names written short (`Gs4` is Gsus4, `Dma7` is Dmaj7), and the marks many club songbooks put in the brackets. They stay as written, because they're part of ukemusic's own format:

| Written | Means |
|---|---|
| `[C↓]` or `[Cv]` | One strum, left to ring |
| `[C↓↓]`, `[C↓↑]` | Those strums, spread over the bar |
| `[x]`, `[mute↓]`, `[x↓↓]` | Muted strums: a "chk" |
| `[.]`, `[…]`, `[G…]` | Keep the chord going |
| `[Bm7.Am7]` | Two chords sharing the bar |
| `[\|]`, `[/]` | A bar line |
| `[x2]` at the end of a line | Play the line twice |
| `[C][*↓]`, `[*x]`, `[Bm7][*+][Am7]`, `[*\|]` | The same marks, as ukemusic writes them in ChordPro (below): `[C↓]`, `[x]`, `[Bm7.Am7]`, `[]` |

**Bold, italic and underline:** ChordPro markup in the words, `<b>…</b>`, `<i>…</i>` and `<u>…</u>` (and `<strong>`, `<em>`), becomes `**…**`, `*…*` and `__…__`. Other tags, such as `<span …>`, are taken out.

### Chord shapes

| ChordPro | In ukemusic |
|---|---|
| `{define: Am base-fret 1 frets 2 0 0 0}` (also `{chord: …}`) | The song's own shape for Am, on the song's instrument |
| `{define-baritone: …}` | The same, for baritone ukulele |
| `{define-guitar: …}` | The same, for guitar |

A shape with the wrong number of strings for its instrument is left out.

### Harmony

| ChordPro | In ukemusic |
|---|---|
| `{x_voice: harmony}` … `{x_voice: lead}` | `{harmony}` … `{lead}`: the lines between are a harmony part, in italics |

### Everything else

Any other directive, and comment lines starting with `#`, are kept on the song's ChordPro tab and written back out on export.

---

## Saving as ChordPro

Export → ChordPro (or the download menu in the web player) writes the song in the key and capo shown.

| ukemusic | ChordPro written |
|---|---|
| Song details | `{title}`, `{subtitle}`, `{artist}`, `{key}`, `{time}`, `{tempo}`, `{capo}` …, then anything kept on the ChordPro tab |
| `[[Verse 1]]`, `[[Chorus]]`, `[[Bridge]]` (and Pre-chorus, Refrain, Hook) | `{start_of_verse: Verse 1}` … `{end_of_verse}` and so on |
| Any other heading: `[[Intro]]` | `{comment: Intro}` |
| A label at the start of a line: `[[Riff 1]] [C]…` | `[*Riff 1] [C]…` |
| `{D-DU-UDU}`, `{Verse: D-DU-UDU}`, `{Verse}` | `{comment: Strum D-DU-UDU}`, `{comment: Strum Verse: D-DU-UDU}`, `{comment: Strum Verse}` |
| `{stop}` on its own line | `{comment: Stop: one strum, let it ring}` |
| `{swing}`, `{straight}` … | `{comment: Feel: swing}` … |
| `{stop}[C]` in a line | `[*stop][C]` |
| `[C x3]` (three bars) | `[C][*×3]` |
| `[G:2]` (two beats) | `[G][*2 beats]` |
| `[C↓]`, `[x]`, `[mute↓↓]` | `[C][*↓]`, `[*x]`, `[*mute↓↓]` |
| `[Bm7.Am7]` (two chords sharing a bar) | `[Bm7][*+][Am7]` |
| `[]` (a bar line) | `[*\|]` |
| `\| C \| G D \| % \|` | A grid section, a cell a beat: `\| C . . . \| G . D . \| % \|` |
| `**bold**`, `*italic*`, `__underline__`, when you tick "with bold, italic and underline" | `<b>bold</b>`, `<i>italic</i>`, `<u>underline</u>` |
| `(x2)` at the end of a line | `(x2)` |
| ` ```tab ` blocks \| `{start_of_tab}` … `{end_of_tab}` |
| ` ```tab 4/4 ` (timed by its bars) \| `{x_ukemusic_tab_time: 4/4}`, then the tab section |
| The tune (`{melody}` lines), when you tick "with the tune as notation" | Also `{start_of_abc}` … `{end_of_abc}`, one block per section |
| `{pick: up and back}`, `{pick V: g C E A}`, `{pick V}` | `{x_ukemusic_pick: up and back}`, `{x_ukemusic_pick: V: g C E A}`, `{x_ukemusic_pick: V:}` |
| `{melody: E E F G …}`, `{melody abc: …}` | `{x_ukemusic_melody: E E F G …}`, `{x_ukemusic_melody_abc: …}` |
| The song's own chord shapes | `{define: …}` |
| `{harmony}` … `{lead}` | `{x_voice: harmony}` … `{x_voice: lead}` |

**What doesn't go out:** versions, notes and practice settings. Bold, italic and underline go out only when you tick **with bold, italic and underline (ChordPro markup)** in Export (in the web player: the tick under ChordPro in Download); otherwise the plain words go out. See the last section for everything ukemusic converts.

---

## ukemusic's additions to ChordPro

Everything ukemusic writes is valid ChordPro, so other apps open the files. A few things are ukemusic's own. Other apps show them in a readable way, and ukemusic reads them back exactly as they were:

| ukemusic writes | What other apps show | What ukemusic reads it as |
|---|---|---|
| `{comment: Strum D-DU-UDU}` | A comment: "Strum D-DU-UDU" | The strum pattern |
| `{comment: Stop: one strum, let it ring}` | A comment | `{stop}` |
| `{comment: Feel: swing}` | A comment | Swing from here on |
| `[*×3]` after a chord | "×3" above the words | The chord lasts three bars |
| `[*2 beats]` after a chord | "2 beats" above the words | The chord lasts two beats |
| `[*stop]` before a chord | "stop" above the words | One strum, left to ring |
| `[C][*↓]`, `[*x]`, `[Bm7][*+][Am7]`, `[*\|]` | The chord, with "↓", "x", "+" or "\|" above the words | Songbook marks: `[C↓]`, `[x]`, `[Bm7.Am7]`, `[]` |
| `# ukemusic: bars` before a grid | Nothing | The grid is the song's bar lines (no "Instrumental" heading) |
| `{x_voice: harmony}` / `{x_voice: lead}` | Nothing (`x_` directives are for apps that know them) | A harmony part |
| `{define-baritone: …}`, `{define-guitar: …}` | Usually nothing | Shapes for those instruments |
| `{x_ukemusic_pick: …}` | Nothing | The picking pattern from there on |
| `{x_ukemusic_melody: …}`, `{x_ukemusic_melody_abc: …}` | Nothing | The tune of the next line |
| `{x_ukemusic_tab_time: 4/4}` | Nothing | The next tab is timed by its bars |
| `# ukemusic: …` lines at the top | Nothing (`#` lines are comments ChordPro never shows) | Nothing: it writes them again each time |

**The note at the top.** When a song uses any of ukemusic's own `x_` directives, the file starts with a few `# ukemusic:` comment lines saying what each one means, so anyone opening the file (or the makers of another app) can see what they are. ChordPro never shows `#` lines, and ukemusic leaves them out when it reads the file back (it writes them fresh on the next export).

**The tune as notation (ABC).** ChordPro 6 can carry music notation in `{start_of_abc}` … `{end_of_abc}` sections, in ABC (the text format for folk tunes); ChordPro apps that support it draw it as a stave. ukemusic uses these both ways:

- **Saving:** tick **Export → ChordPro → with the tune as notation (ABC)** and a song with its tune written in (`{melody}` lines) also gets an ABC block at the start of each section with a tune of its own (a verse sung to verse 1's tune doesn't repeat it). It's off unless you tick it, because apps that don't draw ABC may show it as text. The ABC is in the key of the export, with the key signature; the `{x_ukemusic_melody}` lines go too, and they're what ukemusic reads back.
- **Bringing in:** an ABC tune in someone else's ChordPro file is shared out over the lines of chords after it, bar for bar (the tune's pickup with the first line). If the bars come out even, it becomes `{melody}` lines above those lines, and later verses with the same chords are sung to it. If they don't, the ABC is kept on the song's ChordPro tab and the import says so, so you can write it in by hand. Key signatures, accidentals, lengths, dotted pairs (`>` `<`), triplets and ties are read; a note tied across a bar line comes in as two notes.

**Why `x_`:** ChordPro sets aside directives starting `x_` for an app's own additions; other apps ignore the ones they don't know, so the song still opens and shows its chords and words everywhere. ChordPro has no way to write a picking pattern (it shows picking only as tab, in `{start_of_tab}` sections), so a picked song opened in another app shows as plain chords; one written out as tab (Pick → Write out) shows its tab.

And it reads two things from other songbooks that standard ChordPro doesn't have: **strum boxes** (`{start_of_strum}` … `{end_of_strum}`) and **custom sections** (`{start_of_x_intro}` and the like).

A song saved as ChordPro and brought back in comes back the same, apart from bold, italic and underline.

---

## ukemusic's own notation in a ChordPro file: what converts, and what can't

ChordPro and ukemusic write chords in the words the same way, `[C]Hello`. The rest of ukemusic's notation is turned into the nearest thing ChordPro has, so other apps show something sensible, and ukemusic can read it back exactly. Some of it can't be expressed in ChordPro at all.

### Converted exactly (other ChordPro apps understand it)

| ukemusic | ChordPro |
|---|---|
| Song details: title, artist, key, time, tempo, capo, album, year, writers | `{title}`, `{artist}`, `{key}`, `{time}`, `{tempo}`, `{capo}`, `{album}`, `{year}`, `{composer}` |
| `[[Verse 1]]`, `[[Chorus]]`, `[[Bridge]]` | `{start_of_verse: Verse 1}`, `{start_of_chorus}`, `{start_of_bridge}` |
| A key change in the song | `{key: A}` where it happens |
| Bar lines `\| C \| G D \| % \|`, with chord lengths `\| D:3 A:1 \|` | A grid section, a cell a beat: `\| C . . . \| G . D . \| % \|`, `\| D . . A \|` |
| Tab blocks | `{start_of_tab}` … `{end_of_tab}` |
| The song's own chord shapes | `{define: …}` (and `{define-baritone}`, `{define-guitar}`, for apps that support per-instrument directives) |
| Bold, italic, underline (when ticked) | `<b>`, `<i>`, `<u>` |
| The tune (`{melody}` lines), when ticked | Music notation: `{start_of_abc}` … `{end_of_abc}` |

### Converted as text other apps show (ukemusic reads them back exactly)

ChordPro has no way to say these, so they go out as an annotation above the words (`[*…]`) or a comment line. Other apps show the instruction; they don't play it or lay it out by length.

| ukemusic | ChordPro | Other apps show |
|---|---|---|
| `[C x3]` (three bars) | `[C][*×3]` | C, with "×3" above |
| `[G:2]` (two beats) | `[G][*2 beats]` | G, with "2 beats" above |
| `[C↓]` (one strum, let it ring), `[C↓↑]` | `[C][*↓]`, `[C][*↓↑]` | C, with the arrows above |
| `[x]`, `[mute↓↓]` (muted strums) | `[*x]`, `[*mute↓↓]` | "x" above the words |
| `[Bm7.Am7]` (two chords sharing a bar) | `[Bm7][*+][Am7]` | Bm7 + Am7 |
| `[]` (a bar line in the words) | `[*\|]` | "\|" above the words |
| `{stop}` before a chord | `[*stop]` | "stop" above the words |
| `{D-DU-UDU}`, `{Verse: D-DU-UDU}`, `{Verse}` | `{comment: Strum D-DU-UDU}` … | The comment |
| `{stop}` on its own line | `{comment: Stop: one strum, let it ring}` | The comment |
| `{swing}`, `{shuffle}`, `{straight}` | `{comment: Feel: swing}` … | The comment |
| `[[Intro]]` and other headings | `{comment: Intro}` | The comment |
| `[[Riff 1]]` at the start of a line | `[*Riff 1]` (in a grid: the line's label) | The label |
| `(x2)` at the end of a line | `(x2)` | The text |

ChordPro's own documentation has a draft section for strum patterns, but its syntax isn't decided yet. When it is, ukemusic can write strums that way.

### Can't be converted (other apps ignore them; ukemusic reads them back)

These go out as ChordPro's custom directives (`x_…`), which other apps skip, so the song still opens everywhere:

| ukemusic | ChordPro |
|---|---|
| A harmony part (`{harmony}` … `{lead}`) | `{x_voice: harmony}` … `{x_voice: lead}` (with markup ticked, its words are also in italics) |
| Picking patterns (`{pick: …}`) | `{x_ukemusic_pick: …}` |
| The tune as note names (`{melody}` lines) | `{x_ukemusic_melody: …}` (as music notation too, if ticked) |
| A tab block timed by its bars (` ```tab 4/4 `) \| `{x_ukemusic_tab_time: 4/4}` before the tab |

### Not written at all

- **The song's versions, notes and practice settings** stay in ukemusic.
- **Bold, italic and underline**, unless you tick the option (some older apps print the tags as text).
- **Italics inside a harmony part** (the whole part is in italics already).
- **Chord lengths that aren't whole beats in a grid**: three chords sharing a 4/4 bar are written as 1 + 1 + 2 beats. A bar in a grid has one cell per beat.
- **Songbook marks in a bar line** (`| C↓ |`): the grid has the chord, without the mark.
- **Coming in: chords sharing one beat in a grid** (`F~G`): ukemusic counts in whole beats, so that bar's chords share it evenly.

