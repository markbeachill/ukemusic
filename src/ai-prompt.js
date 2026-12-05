// The prompts for an AI chat (Claude, ChatGPT, Gemini…), one copy each, used by the desktop app
// (Paste from website), the web player (Edit) and the website's "Bring your songs" page:
//   AI_PROMPT           turns a difficult chord sheet into ukemusic's format, nothing more
//   AI_PRACTICE_PROMPT  (4.56) gets a song ready to practise, play along with and learn: the
//                       timing, the parts, strums, what to check by ear (docs/song-prep-prompt.md);
//                       4.64: it starts with a menu, so you choose which of those the AI does
//                       5.7: SongFix's full review merged in (A: a table to approve first), and
//                       F, fill in what's missing; choice fills in "What I've chosen" (AI Helper)
//   AI_CHAT_URL         where "Open an AI chat" goes
// 4.64: the prompts themselves are plain text files in src/ai-prompts/ (one copy each, easy to
// edit); the web player gets them from web/entry.js, which puts them in its small file system
const fs = require('fs');
const path = require('path');
const read = (name) => String(fs.readFileSync(path.join(__dirname, 'ai-prompts', name), 'utf8')).replace(/\r\n?/g, '\n').replace(/\n+$/, '');
const AI_PROMPT = read('ai-convert.txt');
const AI_PRACTICE_PROMPT = read('ai-practice.txt');

const AI_CHAT_URL = 'https://claude.ai/new';

/**
 * 5.7: "What I've chosen", from the AI Helper: 'F' (fill in what's missing), 'A' (the full review)
 * or the numbers ([2, 5]: 1 and 6 always come with them; none: just those two); missing: what the song lacks, in words (['a strum', 'a tempo'])
 */
function choiceLine(choice, missing = []) {
  if (!choice) return '';
  // 5.13: the numbers always with 1 (the rest need it) and 6 (what it changed or guessed, to check)
  const nums = Array.isArray(choice) ? [...new Set([1, 6, ...choice.map(Number).filter((n) => n >= 1 && n <= 7)])].sort((a, b) => a - b) : null;
  let line = nums ? nums.join(' ') : String(choice).toUpperCase();
  if (line === 'F') line += missing.length ? `. This song has no ${listWords(missing)} yet.` : '. The song looks complete: check what it has and fill any gap you find.';
  else if (line === 'A') line += '. The full review, with the table first.';
  return line;
}
function listWords(items) {
  return items.length < 2 ? items.join('') : `${items.slice(0, -1).join(', ')} or ${items[items.length - 1]}`;
}

/** The practice prompt with what's known filled in: { title, artist, instrument, text, choice, missing } */
function practicePrompt({ title = '', artist = '', instrument = '', text = '', choice = null, missing = [] } = {}) {
  let out = AI_PRACTICE_PROMPT;
  const chosen = choiceLine(choice, missing);
  if (chosen) out = out.replace("What I've chosen:", () => `What I've chosen: ${chosen}`);
  const who = [title, artist].filter(Boolean).join(', ');
  if (who) out = out.replace('- Song and artist:', () => `- Song and artist: ${who}`);
  if (instrument) out = out.replace(/- Instrument: ukulele \(GCEA\)[^\n]*/, () => `- Instrument: ${instrument}`);
  if (String(text).trim()) out = out.replace('[paste the chord sheet, or the song from ukemusic, here]', () => String(text).trim());
  return out;
}

module.exports = { AI_PROMPT, AI_PRACTICE_PROMPT, AI_CHAT_URL, practicePrompt, choiceLine };
