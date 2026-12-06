// My Practice screens, the same markup in the desktop app and the web player.
// shot(id, caption) takes a picture; p is the page; log prints.
module.exports = async function practiceShots(p, shot, log, { phone = false } = {}) {
  // a step: if it goes wrong, go back to the practice menu and try once more, then report it ("!!")
  const safe = async (label, fn) => {
    for (let attempt = 1; attempt <= 2; attempt += 1) {
      try { await fn(); return; } catch (e) {
        log(`${attempt === 1 ? 'retrying' : '!!'} practice ${label}: ${e.message.split('\n')[0]}`);
        await p.evaluate(() => { document.getElementById('prHelpDialog')?.close(); for (const id of ['prStop', 'prMobileStop', 'prBack']) { const b = document.getElementById(id); if (b && !b.disabled) b.click(); } }).catch(() => {});
        await p.waitForTimeout(800);
      }
    }
  };
  const pick = (sel, text) => ({ click: () => p.evaluate(([sel, text]) => { const e = [...document.querySelectorAll(sel)].find((x) => x.textContent.includes(text)); if (!e) throw new Error('no ' + text); e.scrollIntoView({ block: 'center' }); e.click(); }, [sel, text]) });
  const card = (title) => pick('#prCards .pr-card-open, #prRecentCards button', title);   // 5.6: the card's open button (+ Add is beside it)
  const cat = (name) => pick('#prCats .pr-cat', name);
  const jsClick = (id) => p.evaluate((id) => { const e = document.getElementById(id); if (e && !e.disabled) e.click(); }, id);
  const back = async () => {
    await jsClick('prStop'); await jsClick('prMobileStop');
    await p.waitForTimeout(300);
    await jsClick('prBack');
    await p.waitForTimeout(500);
  };
  const start = async () => {
    if (phone && await p.isVisible('#prMobileStart').catch(() => false)) await p.click('#prMobileStart');
    else await jsClick('prStart');
  };
  const exercise = async (catName, title, id, caption, { play = 3500, extra } = {}) => {
    await safe(id, async () => {
      await cat(catName).click(); await p.waitForTimeout(400);
      await card(title).click(); await p.waitForTimeout(900);
      if (extra) await extra();
      if (play) { await start(); await p.waitForTimeout(play); }
      await shot(id, caption);
      await back();
    });
  };
  // 4.87: the first visit shows the tour; an exercise's slides show the first time each kind opens
  await safe('tour', async () => {
    // it opens by itself only on the very first visit: an earlier step (Learn's drill, R12) may have
    // been it, so if it isn't open, open the same slides with the home screen's ? button
    if (!await p.evaluate(() => document.getElementById('prHelpDialog').open)) {
      await jsClick('prHelpButton');
      await p.waitForSelector('#prHelpDialog[open]', { timeout: 5000 });
      await p.waitForTimeout(500);
    }
    await shot('F18', 'First visit: how My Practice works, in six slides');
    await p.evaluate(() => document.getElementById('prHelpDialog').close());
    await p.evaluate(() => { const s = window.ukemusicPracticeState; s.progress.seen = Object.fromEntries(['tour', 'spider', 'change', 'oneminute', 'drill', 'strum', 'blues', 'notes', 'noodle', 'metronome'].map((k) => [k, true])); s.save(); });
    await p.waitForTimeout(300);
  });
  await safe('home', async () => { await jsClick('prTabRoutine'); await p.waitForTimeout(300); await shot('F1', 'My Practice: the tabs Today, Exercises, Songs and History; Today is your routine'); });
  await safe('F19', async () => {
    await p.click('#prSetupMic');
    await p.click('#prSetupTiming');
    await p.locator('#prDelayHome #prDelayCheck').scrollIntoViewIfNeeded();
    await shot('F19', 'Setup mic: test what the microphone hears and check its timing');
    await p.click('#prSetupMic');
  });
  await safe('start', async () => {
    await jsClick('prTabExercises'); await p.waitForTimeout(400);   // 5.6: the exercises have a tab of their own
    await shot('F2', 'Exercises: Getting started first, then a colour and a picture for each kind, each with + Add');
  });
  await safe('cat', async () => { await cat('Strumming').click(); await p.waitForTimeout(500); await shot('F3', 'A category: Strumming & rhythm'); });
  await exercise('Warm-ups', 'Spider walk (1-2-3-4)', 'F4', 'Spider walk, playing: the fretboard, the finger and the tab');
  await exercise('Chords', 'Chord switching', 'F5', 'Chord switching, playing: now and next chord');
  await exercise('Chords', 'One-minute changes', 'F6', 'One-minute changes, before starting', { play: 0 });
  await exercise('Chords', '12-bar blues', 'F7', '12-bar blues, playing: the grid of bars');
  await exercise('Strumming', 'The island strum', 'F8', 'The island strum, playing: the strum boxes lit');
  await exercise('Strumming', 'Metronome', 'F9', 'Metronome');
  await exercise('Fingerpicking', 'Picking patterns', 'F10', 'Picking patterns, playing');
  await exercise('Scales', 'C major scale', 'F11', 'C major scale, playing');
  await exercise('Scales', 'Ear training', 'F12', 'Ear training: call and response', { play: 2500 });
  await exercise('Noodling', 'Free noodling', 'F13', 'Free noodling over a backing, playing');
  await safe('help', async () => {
    await cat('Warm-ups').click(); await p.waitForTimeout(400);
    await card('Spider walk (1-2-3-4)').click(); await p.waitForTimeout(800);
    await jsClick('prHelpButton'); await p.waitForTimeout(700);
    await shot('F14', 'How it works: slides for one exercise (Spider walk)');
    await p.evaluate(() => document.getElementById('prHelpDialog')?.close());
    await p.waitForTimeout(300);
    await p.evaluate(() => { if (!document.getElementById('practice').classList.contains('pr-settings-open')) document.getElementById('prSettingsToggle').click(); }); await p.waitForTimeout(600);
    await shot('F15', phone ? 'An exercise\'s settings (on a phone they take the screen)' : 'An exercise\'s settings (a panel beside the exercise)');
    await back();
  });
  await safe('routine', async () => { await jsClick('prTabSongs'); await p.waitForTimeout(500); await p.evaluate(() => document.querySelector('#prSongPlanCards .pr-song-row')?.click()); await p.waitForTimeout(500); await shot('F16', 'A song\'s page in Songs: its steps, each with a switch and ▶, Practise all and Edit'); });   // 5.6, 5.8
  await safe('safe', async () => {
    await jsClick('prTabHistory'); await p.waitForTimeout(300);   // 5.6: Keep your practice safe is in History
    const s = p.locator('#prHome summary', { hasText: 'Keep your practice safe' }).first();
    await s.click(); await p.waitForTimeout(400);
    await s.scrollIntoViewIfNeeded();
    await shot('F17', 'Keep your practice safe: practice backup');
    await s.click();
  });
};
