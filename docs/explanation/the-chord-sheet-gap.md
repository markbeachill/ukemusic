# The chord sheet gap

*A note on the problem ukemusic solves, and how to present it. Product and marketing thinking, not a feature plan.*

Mark Beachill · ukemusic 5.2.1 · 3 December 2026

See also: [Fixing a chord sheet](fixing-a-chord-sheet.md) (the problems one by one, tested on real sheets, and the three AI prompts compared).

## Summary

Most chord sheets say **which** chords to play and roughly **where** they change. They usually leave out **how**: the strum, the tempo, the time signature and, most of all, how many bars each chord lasts. They leave it out because they are written for people who already have the song in their ear. That works for playing a song you know. It doesn't work for learning one, because practice needs an exact target, and a sheet without bars or strum doesn't give one.

ukemusic's selling point is that it turns a chord sheet into something you can perform, practise and learn from. That only works once the missing timing is filled in. The AI features (the "ready to practise" prompt and Bring back) exist to fill it in for sheets people already have. So the story to tell is the gap first, then the app, with the AI as the bridge between them.

## 1. What's missing

| Information | Typical web chord sheet | Why it matters for practice |
|---|---|---|
| Chords | Yes, but often wrong (see below) | |
| Where a chord changes | Roughly, by its position over a word | A change placed over the wrong syllable moves it by a beat or more |
| **Bars per chord** | Rarely | Without it you can't tell a correct run-through from one with an extra bar |
| **Strum pattern** | Sometimes, as a single pattern for the whole song | On a uke the strum is most of what you play (section 4) |
| **Tempo** | Rarely | You can't slow it down and build it back up without a starting number |
| **Time signature** | Rarely; 4/4 is assumed | A waltz played in four is a different song |
| Intro, instrumentals, endings | Often "Intro: C G" with no length | The parts with no words are where the count is easiest to lose |

**This isn't only an impression.** People learning from sheets keep asking the same question on teaching forums:

- "Chord charts with lyrics" (JustinGuitar community): the original poster asks how to use sheets "particularly when the printed chart doesn't give the strum pattern, measures, or beats per minute". A reply says other sources "only show when the chord changes, not the bars between", and that strum patterns are "only occasionally given". Of Ultimate Guitar: "Often it won't tell you how many bars/measures a chord is played for", and where changes are placed is often "out". [1]
- "Making sense of basic chord sheets": a beginner asks how many bars each chord lasts and whether changes fall mid-bar, because the sheets "only show when the chord changes with the lyrics". Another member: "the VAST majority of those are written up in song sheet formatting with lyrics and chords only". [2]
- "How to tell the measures when reading chord & lyric charts in the Beginner Songbook" and "I'm so confused! What's the bar? How do I fit the strum into it?": both ask the same thing about specific songs. A regular helper answers that "Many printed sources do not get this correct", and another that most online sources are "only approximately right". [3] [4]
- "Question about playing the songs": "other sources ... just show when the chord changes with no indication of how many bars". [5]
- A guitar teacher's post titled "How chord charts work (and why I hate them)" says the way chords are presented on sites like Ultimate Guitar is confusing for beginners, and rewrites a song in bars to show the difference. [6]

**The chords themselves are unreliable too.** A study of 24,746 online tabs for 180 Beatles songs found the average tab got 61.8% of its chords right and 50% of its structure. Rhythm wasn't measured at all, because the tabs mostly don't contain it. [7] So a sheet from the web is not just incomplete; its timing, where it has any, is a guess.

## 2. Why sheets are written like this

A chord-over-lyrics sheet is a **reminder**, not a **score**. It assumes three things the writer had and the reader may not:

1. **The recording in your ear.** The sheet hangs chords on the words, and the recording supplies the rest.
2. **A convention for filling gaps.** Experienced players fill bars with the "feel" of the song, and repeat the last chord until the next word with a chord over it arrives.
3. **Playing, not learning.** The sheet is for strumming along at a campfire or song circle, where an extra bar of filler costs nothing.

The forum advice confirms this. The answers are almost always "listen to the song five times", "tap the beat", "count along", or "use the lessons, which do give the strum and bars". [1] [3] [4] In other words: get the timing from somewhere other than the sheet.

ChordPro, the common file format, reflects the same assumption. Its core is chords in brackets inside lyrics. It has `{tempo}`, `{time}` and `{duration}` directives, but they are song-level details, not a bar structure the layout follows. The only place it writes bars and strums explicitly is a separate **grid** section (`{start_of_grid}`), chords in cells with no lyrics, and strums as a special kind of grid line. [8] So even the format that sheets are exchanged in keeps timing out of the main text.

## 3. Why "the player should feel it" doesn't help practice

**The argument for looseness.** Standard notation is exact; a chord sheet deliberately isn't. It leaves the player to feel how many bars to play, which is part of playing by ear, and it's a skill worth having.

**Why it falls short for learners.**

- **Feeling the bars is hard**, and the usual result is playing extra bars of filler, or dropping one, without noticing. The song still sort of works, so nothing tells you.
- **Exactness is what makes practice measurable.** *Learn Faster, Perform Better* (Molly Gebrian, Oxford University Press) treats practising as problem solving: find the specific thing that goes wrong and work on it, rather than playing through. [9] Several of its methods need an exact target:
  - "Repeat it five times without a mistake" needs a definition of a mistake. A missing bar isn't one if no-one says how many bars there are.
  - Bringing a passage up to speed a few clicks at a time ("interleaved clicking up") needs a tempo to start from and to aim at.
  - Interleaving and short spaced sessions work on chunks (this change, that strum, the bridge), and a chunk needs a start, an end and a length.
- **A loose sheet gives no feedback.** You can't count what you got right, slow it down by a known amount, or notice a drift. That is fine for performing a song you know and poor for improving.

Put shortly: **looseness is fine for playing, and costly for learning.** The sheet's missing timing is exactly the part a learner can't supply yet.

## 4. Why play-alongs come too late

The obvious answer to "the sheet has no timing" is "play along with the recording or a video". Two problems:

1. **A play-along doesn't wait.** It runs at full speed through the awkward change and the tricky strum. It works once you are nearly there, but it gives no help with the slow middle stage: one change, one strum, one section, slower, then faster.
2. **Keeping time is the hard part.** Holding a strum steady through a difficult change is exactly what beginners can't do yet. Dropping into a play-along before that means losing the count, stopping and restarting, which practises getting lost.

So playing along with the **recording** is the last step of learning a song, not the first. Playing **the song** can start on day one: with its timing filled in, at a speed the learner chooses, and in pieces. That's the gap between the bare sheet and the recording.

### The objection: "but where's the fun?"

*Playing the song is practice, and it's the fun kind. Why break it up?*

**It's right about motivation.** Playing the whole song is why people pick up a uke. Practice has to be something people keep doing, and drills on their own make people quit. Playing all the way through has learning value too: flow, getting back in after a mistake, the shape of the whole song.

**It misses why people stall.** Playing along is only fun once you can more or less keep up. Before that you fall behind, fudge the hard change and fill the gaps with extra bars. It feels like playing, but each run-through repeats the same mistakes. That is the "fun but stuck" place many self-taught players live in.

**Often the song becomes the only practice.** Courses and video lessons say the drills are essential (chord changes against the clock, the strum on one chord, the awkward line slowly) but give little real help doing them: a drill is mentioned in passing, isn't spelled out, and isn't tied to the song being learned. So learners pass over the drills and go to the sing-along. The play-along stops being the reward for practice and becomes the whole of it.

**The answer is both, with the drills made easy.**
- **Play the song from day one,** at a tempo you can manage and a section at a time, with the timing filled in. That is playing, not a drill: it's the recording made reachable. Save the recording for when you can keep up.
- **Spell the drills out and take them from the song.** The changes to practise are this song's hardest changes; the strum is this song's strum; the line to loop is the line you stumbled on. Learn ranks the changes, Free Practice drills any pair or strum, and **Practise this song** (4.99.6) turns the song into a short plan of steps with a preview.
- **Make them easy to start, and short,** so they don't get skipped: one button, a minute or two, then back to the song.

So the fun moves earlier rather than being pushed back, and the drills stop being the part people skip. This is also a presentation point (section 8): "play the song today, at your speed" is a stronger promise than "practise properly first".

## 5. Ukulele vs guitar

The gap is wider on the ukulele.

- **On a uke the strum is most of the accompaniment.** Four short-sustain nylon strings give a thin sound that dies quickly; the rhythm the strumming hand makes is what carries the song. A uke course for U3A groups puts it as "the chord hand gives musicality, the strumming hand gives life, energy and lyricism". [10] Fender's beginner guide makes the strum the "fundamental building block" of uke practice. [11]
- **Guitar is more forgiving.** Six steel strings ring on; a vague rhythm, a few downstrokes per bar, or picking can still sound like the song.
- **Uke groups play together.** In a song circle, an extra bar from one player is everyone's problem. That's why uke club songbooks often add what web sheets leave out (section 6).

So a uke sheet without a strum leaves out about half of what the player actually does.

## 6. How people add the missing timing: the formats

Musicians have built many partial fixes. Each adds bars or strum, and each gives something up.

| Format | How timing is shown | What it gives up | Source |
|---|---|---|---|
| **Chords over lyrics** (the common web sheet) | Position over the word only | Bars, strum, tempo, time | [1]–[5] |
| **Chord chart with bar lines and slashes** | `\| G / / / \| C / / / \|`: one slash per beat, bars between lines; a chord with no slashes after it fills the bar | The lyrics, or they go underneath | [12] [13] |
| **Lead sheet** | Melody on a staff with chord symbols above, so bars and beats are exact | Needs notation reading; no strum | (general knowledge) |
| **Nashville number chart** | Each number is one bar by default; lines of four bars; split bars, a diamond for a held chord, marks for pushes | Lyrics; it assumes session players who supply the strum | [14] |
| **French / jazz grille, ChordPro grid** | A grid of bars, one cell per bar or beat; `%` repeats the bar | Lyrics, in a separate block | [8] [12] |
| **ChordPro directives** | `{tempo: 120}`, `{time: 3/4}` as song details; strums only inside a grid | Bar structure in the lyric text | [8] |
| **Ultimate Guitar strum panel** | One strum pattern with a BPM, shown under the chord diagrams; on some sheets only ("we are gradually adding them") | Per-section strums, bars | [15] |
| **Uke club songbooks** | A strum line per song (`D D U U D`), intros with a length ("2 measures of each"), beat fillers `/ / /`, `C///` for four strokes, "8 strums per chord, then 4" drills | Varies by club; no common standard | [10] [16] |
| **Teacher's own chart** | JustinGuitar's lesson: drop the lyrics, four bars a line, slashes to show a change mid-bar; students "found it a lot easier to play" | The lyrics (sing-along students prefer lyric sheets) | [13] |
| **Editing apps** | Songbook Pro imports Ultimate Guitar sheets so you can fix chords and words; others edit in Word or print to PDF | Timing still isn't added, only corrected | [1] |

**What the JustinGuitar thread shows about editing.** [1] The learners in it don't settle on any notation for strums or bars. Their fixes are: use the ear, compare several versions of a sheet, look up the BPM separately, find the strum on YouTube, and correct the sheet in an app (Songbook Pro "enables me to easily amend any errors be they lyrics or chords") or in Word. Nobody mentions slash notation, ChordPro or a bar convention. So people who already edit their sheets are fixing the chords and words, not adding the timing, because there's no common way to write it next to the lyrics.

**The pattern across all of these.** Every format that makes timing exact either drops the lyrics (chord charts, Nashville, grids) or needs notation (lead sheets). Formats that keep the lyrics keep the timing loose, or put it in a separate panel (Ultimate Guitar) or a separate line (uke songbooks). Uke clubs come closest, by convention rather than a standard.

**Where ukemusic's format sits.** It keeps chords in the lyrics, and adds timing inside the same text: `[C][]` for two bars, `[C x3]`, lines of bars `| C | G C | % |` for intros and instrumentals, a strum line `{D-DU-UDU}` that can change by section, and `{tempo}` and `{time}` lines (see [WRITING.md](../../WRITING.md)). It's the "one chord = one bar unless told otherwise" idea from Nashville and slash charts, written into a lyric sheet. That is unusual, and it's what makes playback, karaoke, Learn and Free Practice possible.

**What this means for people who edit sheets.** Learners don't expect a lyric sheet to hold timing. They read where a chord sits over the words as its timing, which JustinGuitar advises against [4]. When asked "how many bars?", the answer is to switch format: a chart with bars and slashes and no lyrics [13]. The Beginner Songbook states its rule in a sentence ("strum four times each time a chord is shown") rather than on the sheet [3]. Timing stays in the player's head, not on the page.

## 6a. Findings: what ukemusic does with a sheet's timing marks

Checked on 3 December 2026 (5.2.1) by passing sample lines through the paste conversion (`convertChordSheet` in `src/chord-sheet.js`).

**1. It drops or ignores the informal marks people already use.**

| Pasted | Becomes | What's lost |
|---|---|---|
| `Am / / / \| F / / / \|` | `[Am] [F]` | The slashes and bar lines; it happens to stay one bar each |
| `\| G / C / \| D \|` | kept as typed, but not read as bars | The whole line: slashes aren't part of ukemusic's bar lines (`\| G C \| D \|` is), so it isn't played as bars |
| `C  G  x2` (chords above words) | `[C]…[G]…` | The `x2`, without a warning |
| `C///  G///` | left as text | Not recognised as chords at all |
| `Intro: C G (2 bars each)` | left as text | The intro's bars |
| `D DU UDU` above the song | left as text | The strum: it doesn't become a `{D-DU-UDU}` line |

Lines of bars written properly (`| C | G7 C | % |`, with `(x2)`) and songbook marks in brackets (`[C↓]`, `Dm:2`) do come through. The loss is in the looser marks that web and club sheets use most.

**2. It doesn't distinguish "no timing given" from "one bar".** Every chord without a length is played for one bar. That is the same unwritten rule as the Beginner Songbook's, applied silently. A pasted sheet looks right and plays wrong wherever the rule doesn't fit (a chord held for two bars, two chords in a bar). Nothing records that the timing was assumed rather than given, so playback, karaoke, Learn and Free Practice all treat a guess as if it were the song. This is the chord sheet gap inside the app: the missing information becomes invisible at the moment it's brought in.

## 7. Has anyone named the gap?

**The complaint, yes; the gap, not really.**

- Learners name the **symptom** often: "how many bars?", "where's the strum?" (section 1).
- Teachers name the **difference** between a lyric sheet and a chord chart. JustinGuitar's chord chart lesson says the chart adds "how many times each chord should be played", which a lyric sheet lacks. [13] A teacher's post says chord charts confuse beginners and rewrites them in bars. [6]
- Sites have started **partial fixes**: Ultimate Guitar's strum panel and BPM [15]; lesson apps that give their own strum, bars and tempo (the JustinGuitar replies point learners there). [1] JustinGuitar's app is criticised in turn for strums so simplified they don't fit the song. [17]
- Research on online tabs measures chord and structure accuracy, but not rhythm. [7]

I didn't find anyone stating it as a **learning** problem: that a sheet without timing can't be practised in the deliberate-practice sense, and that this sits between reading a sheet and playing along. That framing is ukemusic's to use.

*Where the search stopped:* forum threads, teaching pages, format documentation and one research paper, found with web search in December 2026. Books on teaching ukulele and music-education research weren't searched.

## 8. Presentation and marketing

The selling point is clear; the problem is that people don't know they have the gap until it is shown to them. So the presentation should start with the gap, not the features.

**The core message.** *A chord sheet tells you which chords to play. It doesn't tell you how long, how fast, or how to strum, and that's what you need to practise.* ukemusic adds the missing timing, so you can practise in short steps with feedback before you're ready to play along with the recording.

**Points for any page, store listing or first-run screen:**

1. **Lead with the problem people recognise.** Everyone who has learned from a web sheet has wondered how many bars to play. The forum threads are proof that the question is common, and the wording people use ("how many bars?", "what's the strum?") is the wording to use.
2. **Show a before and after.** The same song as a bare web sheet, then in ukemusic with bars, strum, tempo and count-in. One picture explains it better than a feature list. (Use a public-domain song: AGENTS.md rule 1.)
3. **The AI is the bridge, not the headline.** "Bring the chord sheets you already have, and the AI fills in the strum, tempo and bars, and tells you what it guessed" is about what the player gets. "AI-powered" on its own says nothing. Be honest that the AI guesses and that its list of **what it changed or guessed** says where.
4. **Make practice the payoff.** Once a sheet has timing, it becomes practice material: the one-minute chord changes, strum training, Learn, karaoke at a slower speed. Without timing, a sheet is only something to read.
5. **Name who it's for.** Players who don't yet know the song well enough to fill the gaps: most learners, self-taught players and song-circle members. Experienced players who play by ear are not the audience, and the message doesn't need to convince them.
6. **Self-taught players lose most.** A teacher fills in exactly what sheets leave out: counting, the strum, where the change goes. A self-taught player has only the sheet and the recording. ukemusic can stand in for that part of a teacher.
7. **Lean on the ukulele.** On a uke the strum is most of the song, so "the strum is missing" is a stronger message to uke players than to guitarists.
8. **Don't attack chord sheets.** They're good at what they were made for: reminding someone who knows the song. The message is "great for playing, not enough for learning", not "chord sheets are bad".

**Claims to keep checked.** The website only makes claims checked against the code (`docs/discoverability-audit.md`). Anything from this note that goes on the site, such as what the AI fills in, should be checked the same way.

## 9. Open questions

- Where is the gap explained to new users first: the home page, the web player's first run, or the store listing?
- Is the before-and-after better as one picture, or as a short animation of a sheet gaining its timing?
- Is "the chord sheet gap" a name worth using publicly, or just a working name?

## Sources

1. JustinGuitar Community, "Chord charts with lyrics". https://community.justinguitar.com/t/chord-charts-with-lyrics/148232
2. JustinGuitar Community, "Making sense of basic chord sheets". https://community.justinguitar.com/t/making-sense-of-basic-chord-sheets/145486
3. JustinGuitar Community, "How to tell the measures when reading chord & lyric charts in the Beginner Songbook". https://community.justinguitar.com/t/how-to-tell-the-measures-when-reading-chord-lyric-charts-in-the-beginner-songbook/240278
4. JustinGuitar Community, "I'm so confused! What's the bar? How do I fit the strum into it?". https://community.justinguitar.com/t/im-so-confused-whats-the-bar-how-do-i-fit-the-strum-into-it/265575
5. JustinGuitar Community, "Question about playing the songs". https://community.justinguitar.com/t/question-about-playing-the-songs/202476
6. Jack Gration, "Beginner questions: how chord charts work (and why I hate them)", Fingerstyle Tab Club (Skool). https://www.skool.com/fingerstyle-tab-club-8917/beginner-questions-how-chord-charts-work-and-why-i-hate-them (only the opening of the post was readable)
7. R. Macrae and S. Dixon, "Guitar Tab Mining, Analysis and Ranking", ISMIR 2011, Queen Mary University of London. https://archives.ismir.net/ismir2011/paper/000082.pdf
8. ChordPro documentation: grids https://chordpro.org/beta/directives-env_grid/ ; tempo, time and duration directives https://www.chordpro.org/beta/allpages/
9. Molly Gebrian, *Learn Faster, Perform Better: A Musician's Guide to the Neuroscience of Practicing*, Oxford University Press. Summary: Bruce Robinson, "How neuroscience helps musicians 'Learn Faster, Perform Better'", Interlude, July 2026. https://interlude.hk/how-neuroscience-helps-musicians-learn-faster-perform-better/
10. King's Lynn U3A, Ukulele Stage 2 course. https://kingslynn.u3asite.uk/wp-content/uploads/2024/08/stage2coursev1.pdf
11. Fender, "How to strum a ukulele". https://www.fender.com/articles/techniques/how-to-strum-a-ukulele
12. Wikipedia, "Chord chart" (slash notation, plain-text bars, French chord grids). https://en.wikipedia.org/wiki/Chord_chart
13. JustinGuitar, "Basic chord chart writing" (TR-302). https://justinguitar.com/guitar-lessons/basic-chord-chart-writing-tr-302
14. Wikipedia, "Nashville Number System" (Neal Matthews Jr. and Charlie McCoy, late 1950s; Chas Williams, *The Nashville Number System*). https://en.wikipedia.org/wiki/Nashville_Number_System
15. Ultimate Guitar Help, "Strumming patterns: how to read & play". https://help.ultimate-guitar.com/en/articles/6735563-website-how-to-read-strumming-patterns
16. Ukulele Basics Songbook 17 (strum lines, "Intro: 2 measures of each", `/ / /`). https://spencer-gay-n6ts.squarespace.com/s/Ukulele-Basics-Songbook-17.pdf
17. JustinGuitar Community, "Strumming patterns in song library" (July 2023). https://community.justinguitar.com/t/strumming-patterns-in-song-library/230955
