# A prompt for getting a song into shape

For a chord sheet from a website (or a song already in ukemusic) that you want to practise, play along to and learn from, not just read. Copy it into an AI chat (Claude, ChatGPT, Gemini…), fill in the first few lines, paste your sheet at the end, and choose from the menu what you want done.

It's in the apps too: **Copy AI prompt: ready to practise** in the desktop app's File → Paste from website (it fills in the song that's open, or the sheet pasted there), and **Edit → Help from an AI chat** in the web player. The text is kept in `src/ai-prompts/ai-practice.txt` (below).

**With the song's other files:** the desktop app's **AI Helper** tab (**Copy the prompt with the song**) and the web player's Edit → Help from an AI chat give the same prompt with the song and its settings (song.ini), notes and practice plan under their own headings, so the AI sees the tempo, key, credits and what you've noted. **Save the song as a zip** / **Download for an AI chat (zip)** makes a zip of the song's folder, for a chat that takes attachments, with **Copy the prompt for the zip** to paste with it. **Bring back the answer** (web player: **Bring back from an AI chat**) takes what the chat returns, as files, a zip, an edit list, or its answer pasted in, and shows what would change, with anything to look at (changed words, a change of key, a different number of bars, notes that would be lost, a plan ukemusic can't run), before you use it.

It goes further than **Copy AI prompt** in File → Paste from website, which only changes the sheet into ukemusic's format. This one also sorts out the timing so playback is right, gives parts consistent names so Learn and the Stage copy work well, suggests strums, and lists what it changed or guessed, so you can check it by playing along.

## How to use it

1. Copy the prompt (the apps fill in the song for you) and fill in the **About me and the song** lines.
2. Paste the chord sheet at the end:
   - from a website, paste it as it is, with chords above the words or in them;
   - for a song already in ukemusic, paste its text (the editor, Ctrl+A, Ctrl+C) and, if you have them, its key, tempo and time from the Info tab.
3. The AI shows its menu: answer `F` to fill in only what's missing, `A` for the full review, or the numbers you want (`2 5`; 1 and 6 always come with them). (The AI Helper tab answers it for you.)
4. Read the AI's answer:
   - **The song:** for a new song, paste it into **File → Paste from website**. For a song you already have, select all in the editor and paste over it; the old version is kept in the song's history.
   - **The details:** type these into the **Info** tab (key, time, tempo, first note) and **This song** (capo, strum).
   - **What it changed or guessed, and the practice notes (6 and 7):** paste the whole reply into **Bring back the answer** and tick **Notes** to keep the practice notes with the song. You can also paste the review comments into **Notes** yourself.
5. Press **Play** and listen with the recording. Fix anything from **what it changed or guessed** that sounds wrong.

## The prompt

The prompt is kept in one place, **`src/ai-prompts/ai-practice.txt`**, a plain text file: open it to read it or change it (see `src/ai-prompts/README.md`). The apps and the website's Bring your songs page all use that file, so a change there reaches everything.

**It starts with a menu.** The AI shows it and waits; you answer with the numbers you want (1 and 6 always come with them), or **A** for all of them. You don't have to do everything at once: tidy the format and the timing first, say, then come back for strums and practice notes.

| | What the AI does |
|---|---|
| 1. Format | The song in ukemusic's format, your words and line breaks kept exactly (always done: the rest need it) |
| 2. Timing | Every chord's length, so playback follows the recording; intros and endings as lines of bars; it keeps the sheet's timing unless it's sure, and takes out a chord summary or second ending that would be played |
| 3. Parts | The same name for the same part each time, and a repeated chorus written the same way |
| 4. Chords | Checked against the song as it knows it; any change named and explained |
| 5. Strums | Patterns for your level, named when they switch |
| 6. What it changed or guessed | Always done (5.13). What it changed, guessed or wasn't sure of, with where, how sure and what it rests on (the sheet, what it knows of the song, or a guess) |
| 7. Practice notes | The hardest changes, easier shapes, a tempo to start at, which part first |
| F. Fill in what's missing | Only the strum, tempo, time and chord lengths the song doesn't have; the rest left as it is (5.7; the AI Helper tab's usual choice) |
| A. All of them | The full review (5.7, from the owner's SongFix): everything above, plus the holds between parts, the same fix in every verse, each chord's cue, the tempo, the details and typos. It gives a lettered table of changes first, each marked VERIFIED, INFERRED, PROPOSED or UNRESOLVED, and makes only the ones you say yes to |

## Why each part is there

| Asked for | So that in ukemusic… |
|---|---|
| Every chord's length (`[C x2]`, `[Em:2]`), whole bars | **Play** and **Karaoke** stay with the recording; the Learn sheet's chord map is right |
| Intros and solos as lines of bars | They're played, and light up bar by bar in karaoke |
| The same name and the same text for a repeated chorus | **Chorus once** on Stage copies and the Session screen, **Loop the section**, Learn's chord map (one pattern to learn, not several) |
| Named strums (`{Verse}`, `{Chorus}`) | The sheet shows a strum key; playback changes pattern where you do |
| `{key: A}` | Learn counts the new key as the same pattern moved up |
| Key, time, tempo, first note (the details) | Playback at the right speed and in the right time; the first note sounds with the count-in |
| What it changed or guessed (6) | Website sheets are often wrong or simplified. One sheet for Higher Ground had the wrong chords throughout, and the timing was only right once each chord had its beats (`[Dm:2] [F:1] [G:1]`) |
| Practice notes (7) | On the Notes tab, beside the song; **Learn → Changes…** and **Trouble** then help with the hard changes |

## Good to know

- **The words stay yours.** The prompt asks for no words to be added or recalled, which keeps the AI to tidying what you gave it, and keeps copyrighted words you haven't got out of the song.
- **The AI can't hear the recording.** It works from the sheet and what it knows of the song, so it says what each change rests on, and a tempo it estimates is marked as one. Your ears, and its list of **what it changed or guessed**, have the last word.
- **One song at a time** works best, with the recording to hand to check against.
- **To change one thing later** (a new strum from your teacher, say), paste the song and ask for that change alone, with the same rules.
- **A tune**, for **Pick → Play the tune**: ask only for a song you know well, and check every note by ear. The format is in How to write songs (The tune).
