        // ── Practice: a menu of exercises, and one player for them all ──────────────
        // src/practice-catalog.js lists the exercises; each opens one of the trainers
        // (pr.mode) with its preset. Chord trainers (strum, blues, change, drill, noodle) play
        // song text through the usual playback; note trainers (spider, notes) play a note list
        // (src/finger-exercises.js, src/note-exercises.js) on the animated fretboard; the
        // metronome and one-minute changes have their own little engines. Progress (time, tempos,
        // clean rounds, scores, routines) is kept in practice.json in the songs folder.
        const practiceEl = document.getElementById('practice');
        const T = window.ukemusic.training;
        const F = window.ukemusic.fingers;
        const NL = window.ukemusic.notesLib;
        const PL = window.ukemusic.practiceLib;
        const PP = window.ukemusic.practiceProgress;
        const PLN = window.ukemusic.practicePlan;      // 4.87: the path, today's session, your week
        const CE = window.ukemusic.chordEar;
        const SE = window.ukemusic.strumEar;           // 5.5: every stroke of a strum pattern           // 5.1: which chord the microphone hears
        const PIC = window.ukemusic.practicePictures;  // 4.87: the drawings on cards and slides
        const pr = { view: 'home', cat: null, mode: 'strum', exId: null, schedule: null, from: 0, raf: null, stopping: false, shown: {}, changesBase: 0, barBase: 0, tick: null, progress: null, session: null, routine: null };
        const $p = (id) => document.getElementById(id);
        const NOTE_NAMES = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'];
        const todayKey = () => {
          const d = new Date();
          return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
        };
        const fmtClock = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

        function escapeHtmlText(text) {
          return String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
        }
        function prStrumOptions(select, preferred, { extra = [] } = {}) {
          const strums = window.ukemusic.strums;
          // 4.99.4: and My strums (the strum builder), after the library
          const mine = (window.ukeMyStrums ? window.ukeMyStrums() : []).filter((m) => !strums.some((x) => x.pattern === m.pattern));
          const mineGroup = mine.length ? [Object.assign(document.createElement('optgroup'), { label: 'My strums' })] : [];
          if (mineGroup.length) mineGroup[0].append(...mine.map((m) => new Option(`${m.name} · ${m.pattern}${m.beats !== 4 ? ` (${m.beats === 6 ? '6/8' : `${m.beats}/4`})` : ''}`, m.pattern)));
          select.replaceChildren(...strums.map((s) => new Option(`${s.name} · ${s.pattern}${s.beats !== 4 ? ` (${s.beats === 6 ? '6/8' : `${s.beats}/4`})` : ''}`, s.pattern)), ...mineGroup, ...extra.map(([v, l]) => new Option(l, v)));
          const pick = strums.find((s) => s.name === preferred || s.pattern === preferred);
          if (pick) select.value = pick.pattern;
        }
        function prChordSelects(rootSel, typeSel, chord) {
          if (!rootSel.options.length) {
            rootSel.replaceChildren(...T.ROOTS.map((r) => new Option(r, r)));
            typeSel.replaceChildren(...T.TYPES.map((t) => new Option(t.label, t.suffix)));
          }
          const m = String(chord).match(/^([A-G][#b]?)(.*)$/);
          if (m) {
            rootSel.value = T.ROOTS.includes(m[1]) ? m[1] : ({ Db: 'C#', 'D#': 'Eb', Gb: 'F#', 'G#': 'Ab', 'A#': 'Bb' }[m[1]] || 'C');
            typeSel.value = T.TYPES.some((t) => t.suffix === m[2]) ? m[2] : '';
          }
        }
        const prChordOf = (rootSel, typeSel) => `${rootSel.value}${typeSel.value}`;
        // 4.99.5: the second strum for Strum switch: none, or any strum (keeps its choice)
        function prStrumOptionsB() {
          const sel = $p('prStrumB');
          if (!sel) return;
          const was = sel.value;
          prStrumOptions(sel, '', {});
          sel.prepend(new Option('None: just the one', ''));
          sel.value = [...sel.options].some((o) => o.value === was) ? was : '';
        }
        // 4.99.2: the shapes you know on another instrument (Bari, uke shapes) practise as the instrument
        // whose shapes they are: My Practice drills shapes, so it's the ukulele's
        const prShapesOf = (id) => window.ukemusic.instrument?.(id)?.shapesFrom || id;
        function prInstrument() { return $p('prInstrument')?.value || prShapesOf(songInstrument(effectiveConfig()).id); }
        // 4.60: My Practice is for your instrument: the open song's, else the default (Settings →
        // All songs). The menu in an exercise changes it until you close My Practice; it isn't
        // kept with the exercise (it used to be, so My Practice stayed on the first instrument).
        function prSyncInstrument() {
          const id = pr.sessionInstrument || prShapesOf(songInstrument(effectiveConfig()).id);
          if ($p('prInstrument') && $p('prInstrument').value !== id) $p('prInstrument').value = id;
          prPickNames();
        }
        function prPickNames() {
          const options = [...($p('prPickPattern')?.options || [])];
          if (!options.length) return;
          const tuning = prTuning();
          for (const o of options) o.textContent = NL.pickPatternName(o.value, tuning) || o.textContent;
        }
        const prFamily = () => PL.instrumentFamily(prInstrument());
        // Your own changes to an exercise, kept for each instrument family (ukulele as before); saved
        // under the instrument the exercise was opened for (pr.prefFamily), even if it's since changed
        const prPrefKey = (id, family = pr.prefFamily || prFamily()) => (family === 'uke' ? id : `${id}@${family}`);
        const prExerciseFor = (e) => PL.exerciseFor(e, prInstrument());
        function prLibrary() { return chordLibraryFor(prInstrument()); }
        function prTuning() { return window.ukemusic.instrument(prInstrument()).strings; }
        function prDiagram(name, frets = null, fingers = null, { named = false } = {}) {
          const library = prLibrary();
          const definition = frets ? T.definitionFromFrets(frets, name, fingers) : window.ukemusic.chordDefinition(library, name);
          if (!definition) return `<div class="pr-note">No diagram for ${escapeHtmlText(name)} on this instrument.</div>`;
          return window.ukemusic.diagramSvg({ ...definition, name }, { left_handed: $p('prLeftHanded')?.checked, show_fingers: true, hide_name: !named, min_rows: 4 }); // 5.1: on the stage the name is big above it; 5.10.1: every chord four frets high, so the stage doesn't jump
        }
        // 5.10.1: no chord to show (none next, N.C.): an empty diagram's room, kept, so nothing moves
        function prBlankDiagram() {
          const strings = (window.ukemusic.instrument(prInstrument()).strings || [0, 0, 0, 0]).length;
          return window.ukemusic.diagramSvg({ name: '', frets: Array(strings).fill(0) }, { show_fingers: false, hide_name: true, min_rows: 4 }).replace('<div class="chord-diagram', '<div aria-hidden="true" class="pr-diagram-blank chord-diagram');
        }
        const chordList = (text) => String(text || '').split(/[\s,|]+/).filter((c) => c && window.ukemusic.parseSong(`[${c}]`, { useDelimiters: false }).some((n) => n.type === 'chord'));
        const strumBeats = (pattern) => (window.ukemusic.strums.find((s) => s.pattern === pattern)?.beats) || 4;

        // ── Progress (practice.json in the songs folder) ──
        function prLoadProgress() {
          try {
            pr.progress = PP.read(songsFolder());
          } catch (_err) {
            pr.progress = { version: 1, exercises: {}, days: {}, routines: PP.defaults() };
          }
          return pr.progress;
        }
        function prSaveProgress() {
          try {
            const saved = PP.write(songsFolder(), pr.progress);
            // 5.4: what another device saved meanwhile is merged in: keep the same object, with it
            if (saved && typeof saved === 'object' && saved !== pr.progress) {
              for (const k of Object.keys(pr.progress)) delete pr.progress[k];
              Object.assign(pr.progress, saved);
            }
            return true;
          } catch (error) {
            window.ukemusicLogError('Could not save practice progress', error);
            $p('prSaveStatus').textContent = 'Practice could not be saved. Export a backup before closing.';
            return false;
          }
        }
        function prRefreshToday() {
          if (!pr.progress) return;
          const today = todayKey();
          const secs = PP.todaySeconds(pr.progress, today) + prSessionSeconds();
          const streak = PP.streak(pr.progress, today);
          $p('prToday').textContent = `Today ${PP.formatMinutes(secs)}${streak > 1 ? ` · ${streak} days in a row` : ''}`;
        }
        // Time on an exercise counts while it plays; it's logged when it stops
        function prSessionStart() {
          if (!pr.exId) return;
          pr.finishedSeconds = 0;
          pr.session = pr.session && pr.session.exId === pr.exId ? pr.session : { exId: pr.exId, seconds: 0, since: null };
          pr.session.since = performance.now();
          pr.session.tempo = pr.mode === 'oneminute' ? null : prTempo();
        }
        function prSessionPause() {
          if (pr.session && pr.session.since) {
            pr.session.seconds += (performance.now() - pr.session.since) / 1000;
            pr.session.since = null;
          }
        }
        function prSessionSeconds() {
          if (!pr.session) return 0;
          return pr.session.seconds + (pr.session.since ? (performance.now() - pr.session.since) / 1000 : 0);
        }
        function prSessionEnd() {
          prSessionPause();
          if (pr.session && pr.session.seconds >= 5 && pr.progress) {
            const step = pr.routine?.routine.steps[pr.routine.step];
            const song = step?.songTitle || pr.routine?.songTitle || '';   // 5.3: the history says which song a step was for
            pr.progress = PP.logSession(pr.progress, pr.session.exId, { date: todayKey(), time: prNowTime(), seconds: pr.session.seconds, tempo: pr.session.tempo ? prTempo() : null, song });
            prSaveProgress();
          }
          pr.session = null;
          prRefreshToday();
        }
        setInterval(() => {
          if (practiceEl.hidden || pr.view !== 'player') return;
          const s = pr.session ? prSessionSeconds() : (pr.finishedSeconds || 0);
          prUpdateMobile();
          if (!pr.demoPlaying && pr.schedule && player?.playing && player.position() >= pr.cleanAfter) { pr.cleanReady = true; $p('prClean').disabled = false; }
          $p('prTimer').textContent = `⏱ ${fmtClock(s)}`;
          if (pr.session && pr.session.since) prRefreshToday();
          prRoutineTick();
        }, 500);

        function prCaptureSettings({ withInstrument = false } = {}) {
          return Object.fromEntries([...practiceEl.querySelectorAll('.practice-controls select, .practice-controls input')]
            .filter((el) => el.id && el.id !== 'prVolume' && (withInstrument || el.id !== 'prInstrument'))
            .map((el) => [el.id, el.type === 'checkbox' ? el.checked : el.value]));
        }
        function prApplySettings(settings) {
          for (const [id, value] of Object.entries(settings || {})) {
            const el = $p(id);
            if (!el || id === 'prInstrument' || !el.closest('.practice-controls') || !['INPUT', 'SELECT'].includes(el.tagName)) continue;
            if (el.type === 'checkbox') el.checked = Boolean(value);
            else if (el.tagName !== 'SELECT' || [...el.options].some((o) => o.value === String(value))) el.value = String(value);
          }
        }
        function prSaveSettings() {
          if (!pr.exId || !pr.progress || pr.restoring || pr.routine || pr.editItem) return;   // 5.3: an item's settings are its own (Save to my routine)
          pr.progress.preferences = pr.progress.preferences || {};
          pr.progress.preferences[prPrefKey(pr.exId)] = prCaptureSettings();
          prSaveProgress();
        }
        function prContext() {
          const settings = prCaptureSettings({ withInstrument: true }); // best tempos: for each instrument, as before
          for (const id of Object.keys(settings)) {
            const el = $p(id);
            let parent = el;
            let hidden = false;
            while (parent && parent.id !== 'prControls') { if (parent.hidden) hidden = true; parent = parent.parentElement; }
            if (hidden || ['prTempo', 'prBars', 'prCountIn', 'prClick', 'prAutoFaster', 'prSound'].includes(id)) delete settings[id];
          }
          return JSON.stringify(settings);
        }
        function prCancelAttempt() {
          prBeatEarStop();
          prRhythmStop({ done: false });
          clearTimeout(pr.tick);
          pr.tick = null;
          pr.pendingScore = null;
          $p('prScoreEntry').hidden = true;
          if (pr.oneMinute?.running) prOneMinuteStop(false);
          if (player?.playing) prStop();
          cancelAnimationFrame(pr.raf);
          pr.cleanReady = false;
          $p('prClean').disabled = true;
        }
        const prColour = (cat) => PLN.COLOURS[cat] || 'var(--accent)';
        function prShortcut(id) {
          const e = PL.EXERCISES.find((x) => x.id === id);
          if (!e) return null;
          const b = document.createElement('button');
          b.type = 'button'; b.className = 'pr-chip'; b.style.setProperty('--pr-cat', prColour(e.cat));
          b.textContent = prExerciseFor(e).title;
          b.addEventListener('click', () => prOpen(id));
          return b;
        }
        // ── 5.3: My Practice: your routine (one list you tick), the songs you're working on, your history ──
        const prNowTime = () => { const d = new Date(); return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };
        const prDayLabel = (key) => { const d = new Date(`${key}T12:00:00`); return key === todayKey() ? 'Today' : d.toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' }); };
        const prExTitle = (id) => { const e = PL.EXERCISES.find((x) => x.id === id); return e ? prExerciseFor(e).title : id; };
        function prMyItems() {
          if (!Array.isArray(pr.progress.myRoutine)) {   // the first time: from what Today's practice would have been, and your old routines (unticked)
            pr.progress.myRoutine = PLN.startingRoutine(pr.progress, todayKey());
            prSaveProgress();
          }
          return pr.progress.myRoutine;
        }
        const prSongEntry = (title) => (pr.progress.songPlans || []).find((p) => p.title === title) || null;
        function prItemTitle(item) { return item.song ? item.song : prExTitle(item.id); }
        function prItemWhat(item) {
          if (item.song) {
            const plan = PLN.songPlanOf(pr.progress, item.song);
            return plan ? `A song: its plan, ${plan.steps.length} steps` : 'A song: practise it from the song first (Learn → Practise this song)';
          }
          return prSettingsDescription(item.id, item.settings);
        }
        function prItemColour(item) {
          if (item.song) return PLN.COLOURS.melody;
          return prColour(PL.EXERCISES.find((x) => x.id === item.id)?.cat);
        }
        function prRenderMine() {
          prMyItems();
          prRenderRoutine();
          prRenderSuggestions();
          prRenderSongPlans();
          prRenderHistory();
          prMineTab(pr.mineTab || 'routine');
        }
        // 5.6: four tabs on every screen (Today, Exercises, Songs, History): one part at a time
        function prMineTab(tab) {
          pr.mineTab = tab;
          $p('prMine').dataset.tab = tab;
          for (const b of $p('prMine').querySelectorAll('[role="tab"]')) {
            b.setAttribute('aria-selected', String(b.dataset.tab === tab));
            b.tabIndex = b.dataset.tab === tab ? 0 : -1;
          }
          const home = $p('prHome');
          if (home && home.scrollTop > $p('prMine').offsetTop) home.scrollTop = $p('prMine').offsetTop;   // the tab's top, not halfway down the last one
        }
        function prRenderRoutine() {
          const items = prMyItems();
          const today = todayKey();
          const done = PP.doneToday(pr.progress, today);
          const list = $p('prRoutineList');
          list.replaceChildren(...items.map((item, k) => {
            const li = document.createElement('li');
            li.className = `pr-item${item.on ? '' : ' off'}${done[item.key] ? ' done' : ''}`;
            li.dataset.key = item.key;
            li.style.setProperty('--pr-cat', prItemColour(item));
            const title = prItemTitle(item);
            const tick = Object.assign(document.createElement('input'), { type: 'checkbox', checked: item.on, className: 'pr-item-tick' });
            tick.setAttribute('aria-label', `Play ${title} in my routine`);
            tick.addEventListener('change', () => { item.on = tick.checked; prSaveProgress(); prRenderRoutine(); prRenderSuggestions(); });
            const open = document.createElement('button');
            open.type = 'button';
            open.className = 'pr-item-open';
            open.title = item.song ? `${title}: its plan, in Songs` : `Open ${title} with these settings (to play it, or change them)`;
            open.innerHTML = `<strong>${item.song ? '<span class="pr-item-kind">Song:</span> ' : ''}${escapeHtmlText(title)}</strong><span class="pr-item-what">${escapeHtmlText(prItemWhat(item))}</span>`;
            open.addEventListener('click', () => prOpenItem(item));
            const right = document.createElement('span');
            right.className = 'pr-item-right';
            if (done[item.key]) right.appendChild(Object.assign(document.createElement('span'), { className: 'pr-item-done', textContent: `✓ done ${done[item.key] === '✓' ? 'today' : done[item.key]}` }));
            if (item.song || item.id === 'one-minute') {
              right.appendChild(Object.assign(document.createElement('span'), { className: 'pr-item-min', textContent: `${PLN.itemMinutes(pr.progress, item)} min` }));
            } else {
              const mins = document.createElement('select');
              mins.className = 'pr-item-min';
              mins.setAttribute('aria-label', `Minutes for ${title}`);
              mins.append(...[1, 2, 3, 4, 5, 6, 8, 10, 15, 20, 30].map((m) => new Option(`${m} min`, String(m))));
              if (![...mins.options].some((o) => o.value === String(item.minutes))) mins.appendChild(new Option(`${item.minutes} min`, String(item.minutes)));
              mins.value = String(item.minutes);
              mins.addEventListener('change', () => { item.minutes = Number(mins.value); prSaveProgress(); prRenderRoutine(); });
              right.appendChild(mins);
            }
            const move = (to) => { const [x] = items.splice(k, 1); items.splice(to, 0, x); prSaveProgress(); prRenderRoutine(); list.querySelector(`[data-key="${CSS.escape(item.key)}"] .pr-item-${to < k ? 'up' : 'down'}`)?.focus(); };
            const up = Object.assign(document.createElement('button'), { type: 'button', className: 'pr-item-up', textContent: '↑', disabled: k === 0, title: 'Move up' });
            up.setAttribute('aria-label', `Move ${title} up`);
            up.addEventListener('click', () => move(k - 1));
            const down = Object.assign(document.createElement('button'), { type: 'button', className: 'pr-item-down', textContent: '↓', disabled: k === items.length - 1, title: 'Move down' });
            down.setAttribute('aria-label', `Move ${title} down`);
            down.addEventListener('click', () => move(k + 1));
            const remove = Object.assign(document.createElement('button'), { type: 'button', className: 'pr-item-remove', textContent: '✕', title: 'Take it out of my routine' });
            remove.setAttribute('aria-label', `Take ${title} out of my routine`);
            remove.addEventListener('click', () => { items.splice(k, 1); prSaveProgress(); prRenderRoutine(); prRenderSuggestions(); prRenderSongPlans(); prRenderAddCounts(); });
            const tools = document.createElement('span');
            tools.className = 'pr-item-tools';
            tools.append(up, down, remove);
            right.appendChild(tools);
            li.append(tick, open, right);
            return li;
          }));
          if (!items.length) list.appendChild(Object.assign(document.createElement('li'), { className: 'pr-item-empty muted', textContent: 'Nothing here yet. Add an exercise or a song (the Exercises and Songs tabs), or take a suggestion below.' }));
          // the button: what's left today, or all of it again
          const left = PLN.runSteps(pr.progress, items, { today, skipDone: true });
          const all = PLN.runSteps(pr.progress, items, { today });
          const play = $p('prPlayRoutine');
          play.disabled = !all.steps.length;
          const someDone = items.some((it) => it.on && done[it.key]);
          play.textContent = !all.steps.length ? 'Tick something to play'
            : !left.steps.length ? `▶ Play it again · ${all.minutes} min`
              : someDone ? `▶ Carry on · ${left.minutes} min` : `▶ Play my routine · ${left.minutes} min`;
        }
        function prPlayMine() {
          const items = prMyItems();
          const today = todayKey();
          let run = PLN.runSteps(pr.progress, items, { today, skipDone: true });
          if (!run.steps.length) run = PLN.runSteps(pr.progress, items, { today });
          if (!run.steps.length) return;
          $p('prRunDone').hidden = true;
          pr.routine = { routine: { name: 'My routine', steps: run.steps }, step: 0, mine: true };
          prRoutineStep();
        }
        // an item: open it with its settings (Save to my routine keeps a change); a song: its plan
        function prOpenItem(item) {
          if (item.song) { prShowSong(item.song); return; }   // 5.8: its page
          prOpen(item.id, { settings: item.settings || {}, item: item.key });
        }
        // in an exercise, outside a run: save its settings to the routine item, or add it (trying it out)
        function prShowMineNote() {
          const box = $p('prPlanNote');
          if (pr.view !== 'player' || pr.routine || !pr.progress) return;
          const items = prMyItems();
          const item = pr.editItem ? items.find((it) => it.key === pr.editItem) : null;
          const row = document.createElement('div');
          row.className = 'pr-mine-note';
          const say = Object.assign(document.createElement('span'), { className: 'pr-mine-say', role: 'status' });
          const b = Object.assign(document.createElement('button'), { type: 'button' });
          if (item) {
            say.textContent = 'In your routine.';
            b.textContent = 'Save these settings to my routine';
            b.addEventListener('click', () => {
              item.settings = prCaptureSettings();
              prSaveProgress();
              say.textContent = 'Saved: your routine plays it like this.';
            });
          } else {
            say.textContent = 'Trying it out: your routine isn’t changed.';
            b.textContent = '+ Add to my routine';
            b.title = 'Add this exercise to My routine, with the settings it has now (ticked)';
            b.addEventListener('click', () => {
              const id = pr.exId;
              const key = PLN.newKey(id);
              items.push({ key, id, minutes: id === 'one-minute' ? 1 : 3, settings: prCaptureSettings(), on: true });
              prSaveProgress();
              pr.editItem = key;
              b.remove();
              say.textContent = 'Added to your routine.';   // 5.10: one line, so the note keeps its size
              prShowMineNote();
            });
          }
          row.append(say, b);
          box.replaceChildren(row);
          box.hidden = false;
        }
        // 5.6: + Add, in Exercises: an exercise into My routine, as often as you like (One-minute
        // changes for Am → F and again for C → G7, say): each copy keeps its own settings
        function prAddItem(id, minutes = 3) {
          const items = prMyItems();
          const saved = pr.progress.preferences?.[prPrefKey(id, prFamily())];
          const item = { key: PLN.newKey(id), id, minutes: id === 'one-minute' ? 1 : minutes, on: true, ...(saved ? { settings: JSON.parse(JSON.stringify(saved)) } : {}) };
          items.push(item);
          prSaveProgress();
          prRenderRoutine();
          prRenderSuggestions();
          return item;
        }
        const prCountInRoutine = (id) => (pr.progress ? prMyItems().filter((it) => it.id === id).length : 0);
        const prInRoutineText = (n) => (n ? `✓ In my routine${n > 1 ? ` ×${n}` : ''}` : '');
        function prRenderAddCounts() {
          for (const c of practiceEl.querySelectorAll('.pr-card-count[data-ex]')) c.textContent = prInRoutineText(prCountInRoutine(c.dataset.ex));
        }
        function prAddFoot(id, title) {
          const foot = document.createElement('div');
          foot.className = 'pr-card-foot';
          const count = Object.assign(document.createElement('span'), { className: 'pr-card-count', role: 'status' });
          count.dataset.ex = id;
          const add = Object.assign(document.createElement('button'), { type: 'button', className: 'pr-card-add', textContent: '+ Add' });
          add.title = `Add ${title} to My routine. Add it again for another copy with other settings (other chords, say)`;
          add.setAttribute('aria-label', `Add ${title} to my routine`);
          const plain = () => { count.textContent = prInRoutineText(prCountInRoutine(id)); foot.replaceChildren(count, add); };
          add.addEventListener('click', () => {
            const form = document.createElement('div');
            form.className = 'pr-add-form';
            const parts = [];
            let mins = null;
            if (id !== 'one-minute') {
              mins = document.createElement('select');
              mins.setAttribute('aria-label', `Minutes for ${title}`);
              mins.append(...[1, 2, 3, 4, 5, 6, 8, 10, 15, 20].map((m) => new Option(`${m} min`, String(m))));
              mins.value = '3';
              parts.push(mins);
            }
            const yes = Object.assign(document.createElement('button'), { type: 'button', className: 'primary', textContent: 'Add' });
            yes.title = 'Into My routine, ticked, with your own settings for it if you’ve changed any';
            yes.addEventListener('click', () => { prAddItem(id, Number(mins?.value || 3)); plain(); count.textContent = `${prInRoutineText(prCountInRoutine(id))} · added`; add.focus(); });
            const setUp = Object.assign(document.createElement('button'), { type: 'button', textContent: 'Add and set it up…' });
            setUp.title = 'Add it, then open it: choose its chords, tempo and the rest, and press Save these settings to my routine';
            setUp.addEventListener('click', () => { const item = prAddItem(id, Number(mins?.value || 3)); prOpen(id, { settings: item.settings || {}, item: item.key }); });
            const no = Object.assign(document.createElement('button'), { type: 'button', textContent: 'Cancel' });
            no.addEventListener('click', () => { plain(); add.focus(); });
            form.append(...parts, yes, setUp, no);
            foot.replaceChildren(form);
            yes.focus();
          });
          plain();
          return foot;
        }
        // the app suggests; you choose (Not now: not for a week)
        function prRenderSuggestions() {
          const box = $p('prSuggestions');
          const list = PLN.suggestions(pr.progress, todayKey());
          box.replaceChildren(...list.map((sg) => {
            const card = document.createElement('div');
            card.className = 'pr-suggestion';
            const text = Object.assign(document.createElement('p'), { textContent: sg.text });
            text.prepend(Object.assign(document.createElement('b'), { textContent: 'Suggestion: ' }));
            const yes = Object.assign(document.createElement('button'), { type: 'button', className: 'primary', textContent: sg.add ? 'Add' : 'Tick it' });
            yes.addEventListener('click', () => {
              const items = prMyItems();
              if (sg.add) items.push({ key: sg.add.song ? `song:${sg.add.song}` : PLN.newKey(sg.add.id), ...sg.add });
              else { const it = items.find((x) => x.key === sg.tick); if (it) it.on = true; }
              prSaveProgress();
              prRenderHome();
            });
            const no = Object.assign(document.createElement('button'), { type: 'button', textContent: 'Not now' });
            no.title = 'Hide this suggestion for a week';
            no.addEventListener('click', () => { pr.progress.dismissed = { ...(pr.progress.dismissed || {}), [sg.key]: todayKey() }; prSaveProgress(); prRenderSuggestions(); });
            const row = document.createElement('span');
            row.className = 'pr-suggestion-actions';
            row.append(yes, no);
            card.append(text, row);
            return card;
          }));
        }
        // ── History: your week, a trend, and every day (from the log of sessions, 5.3) ──
        function prRenderHistory() {
          prRenderWeek();
          prRenderTrend();
          if (!$p('prHistoryDays').hidden) prRenderHistoryDays();
        }
        function prTrendPick() {
          // the one-minute pair you played last, else the exercise you've played most with a tempo
          const log = pr.progress.log || [];
          const lastScore = [...log].reverse().find((e) => e.id === 'one-minute' && typeof e.score === 'number');
          if (lastScore) return { id: 'one-minute', label: lastScore.label || '', name: `One-minute changes ${String(lastScore.label || '').replace('>', ' → ')}`, unit: 'changes in a minute' };
          const counts = new Map();
          for (const e of log) if (e.tempo || e.clean) counts.set(e.id, (counts.get(e.id) || 0) + 1);
          const top = [...counts].sort((a, b) => b[1] - a[1])[0];
          return top ? { id: top[0], label: null, name: prExTitle(top[0]), unit: 'bpm' } : null;
        }
        function prRenderTrend() {
          const box = $p('prTrend');
          const pick = prTrendPick();
          const points = pick ? PLN.trend(pr.progress, pick.id, { label: pick.label }) : [];
          if (!pick || points.length < 2) {
            box.innerHTML = `<p class="muted pr-trend-empty">${pick ? `${escapeHtmlText(pick.name)}: play it on another day to see a trend.` : 'Your results show here as a line once you’ve played on a few days: one-minute scores, or the tempo you played cleanly.'}</p>`;
            return;
          }
          const values = points.map((x) => x.value);
          const lo = Math.min(...values); const hi = Math.max(...values);
          const span = hi - lo || 1;
          const w = 300; const h = 56;
          const xy = points.map((pt, i) => [Math.round((i / (points.length - 1)) * (w - 8)) + 4, Math.round(h - 6 - ((pt.value - lo) / span) * (h - 14))]);
          box.innerHTML = `<div class="pr-trend-head"><span>${escapeHtmlText(pick.name)}</span><b>${values[0]} → ${values[values.length - 1]}</b></div>
            <svg class="pr-trend-line" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" role="img" aria-label="${escapeHtmlText(`${pick.name}: ${values.join(', ')} ${pick.unit}`)}"><polyline points="${xy.map((p) => p.join(',')).join(' ')}" /><circle cx="${xy[xy.length - 1][0]}" cy="${xy[xy.length - 1][1]}" r="3.5" /></svg>
            <span class="muted pr-trend-note">Best each day, ${points.length} days · ${escapeHtmlText(pick.unit)}</span>`;
        }
        function prRenderHistoryDays() {
          const box = $p('prHistoryDays');
          const days = PLN.historyDays(pr.progress, { days: 60 });
          if (!days.length) { box.innerHTML = '<p class="muted">Nothing yet. Each exercise you play is kept here, day by day.</p>'; return; }
          box.innerHTML = days.map((d) => `<div class="pr-day-block"><h3>${escapeHtmlText(prDayLabel(d.date))}<span class="muted"> · ${PP.formatMinutes(d.seconds)}</span></h3><ul>${d.lines.map((l) => {
            const bits = [];
            if (typeof l.score === 'number' && l.score !== null) bits.push(`${l.score} changes`);
            if (l.clean) bits.push(`✓ clean ${l.clean > 1 ? `${l.clean} times ` : ''}at ${l.tempo}`);
            else if (l.tempo) bits.push(`${l.tempo} bpm`);
            if (l.seconds) bits.push(PP.formatMinutes(l.seconds));
            const name = `${prExTitle(l.id)}${l.label ? ` ${l.label.replace('>', ' → ')}` : ''}`;
            return `<li><span>${l.song ? `<span class="muted">${escapeHtmlText(l.song)}:</span> ` : ''}${escapeHtmlText(name)}</span><span class="muted">${escapeHtmlText(bits.join(' · '))}</span></li>`;
          }).join('')}</ul></div>`).join('');
        }
        function prRenderWeek() {
          const today = todayKey();
          const days = PLN.week(pr.progress, today);
          const streak = PP.streak(pr.progress, today);
          const secs = PP.todaySeconds(pr.progress, today);
          const tried = PLN.tried(pr.progress);
          $p('prWeek').innerHTML = `<span class="pr-kicker">Your week</span>
            <div class="pr-week-days">${days.map((d) => `<span class="pr-day${d.seconds ? ' on' : ''}${d.today ? ' today' : ''}" title="${d.seconds ? PP.formatMinutes(d.seconds) : 'No practice'}"><i>${d.seconds ? '✓' : ''}</i><b>${d.letter}</b></span>`).join('')}</div>
            <p class="pr-week-line"><strong>${secs ? PP.formatMinutes(secs) + ' today' : 'Nothing yet today'}</strong>${streak > 1 ? ` · ${streak} days in a row` : ''}</p>
            <p class="pr-week-line muted">${tried} of ${PL.EXERCISES.length} exercises tried</p>`;
        }
        // Getting started: a suggested order for a beginner (nothing is locked). The next step stands out; done steps are ticked.
        function prRenderPath() {
          const steps = PLN.pathState(pr.progress);
          const doneCount = steps.filter((x) => x.state === 'done').length;
          $p('prPathNote').textContent = doneCount === steps.length ? 'All done ✓' : `${doneCount} of ${steps.length} done.`;
          pr.pathDone = doneCount === steps.length;
          $p('prPath').replaceChildren(...steps.map((st) => {
            const li = document.createElement('li');
            const b = document.createElement('button');
            b.type = 'button'; b.className = `pr-path-step ${st.state}`; b.dataset.ex = st.id; b.style.setProperty('--pr-cat', prColour(st.cat));
            b.title = st.why;
            b.innerHTML = `<span class="pr-path-num">${st.number}</span>${st.state === 'done' ? '<span class="pr-path-tick" aria-label="done">✓</span>' : ''}<span class="pr-path-words"><strong>${escapeHtmlText(st.name)}</strong><span>${escapeHtmlText(st.state === 'next' ? st.why : prExerciseFor(PL.EXERCISES.find((x) => x.id === st.id)).title)}</span></span>`;
            b.addEventListener('click', () => prOpen(st.id));
            li.append(b, prAddFoot(st.id, st.name));   // 5.6
            return li;
          }));
        }
        function prUpdateMobile() {
          const visible = pr.view === 'player';
          $p('prSettingsToggle').hidden = !visible;
          $p('prReset').hidden = !visible;
          $p('prMobileGo').hidden = !visible;
          $p('prMobileTempo').textContent = pr.mode === 'oneminute' ? '60 seconds' : prTempo() + ' bpm';
          $p('prMobileStart').disabled = $p('prStart').disabled;
          $p('prMobileStop').disabled = $p('prStop').disabled;
          $p('prMobileSlower').hidden = $p('prMobileFaster').hidden = pr.mode === 'oneminute';
        }
        // ── The menu ──
        function prRenderHome() {
          prLoadProgress();
          prRefreshToday();
          prRenderMine();   // 5.3: My Practice (it was Today's practice, Carry on with and Practise a song)
          prRenderPath();
          for (const holder of practiceEl.querySelectorAll('.pr-foot-pic[data-pic]')) if (!holder.firstChild) holder.innerHTML = PIC.named(holder.dataset.pic);
          prUpdateMobile();
          if (pr.cat === 'routine') pr.cat = 'warmup';   // 5.3: routines are My routine now
          if (!pr.cat) pr.cat = pr.pathDone ? 'warmup' : 'start';   // 5.6: Getting started first, until it's done
          const START = { id: 'start', name: 'Getting started', aim: '', colour: 'var(--accent)' };
          $p('prCats').replaceChildren(...[START, ...PL.CATEGORIES.filter((c) => c.id !== 'routine')].map((c) => {
            const b = document.createElement('button');
            b.type = 'button';
            b.className = `pr-cat${c.id === pr.cat ? ' active' : ''}`;
            b.dataset.cat = c.id;
            b.style.setProperty('--pr-cat', c.colour || prColour(c.id));
            b.setAttribute('aria-pressed', String(c.id === pr.cat));
            const count = c.id === 'start' ? $p('prPath').children.length : PL.EXERCISES.filter((e) => e.cat === c.id).length;
            b.innerHTML = `<span class="pr-cat-dot" aria-hidden="true"></span><span>${escapeHtmlText(c.name)}</span><span class="pr-cat-count">${count}</span>`;
            b.addEventListener('click', () => { pr.cat = c.id; prRenderHome(); });
            return b;
          }));
          const cat = pr.cat === 'start' ? START : (PL.CATEGORIES.find((c) => c.id === pr.cat) || PL.CATEGORIES[0]);
          $p('prCatTitle').textContent = cat.name;
          $p('prCatAim').textContent = cat.aim;
          $p('prPathSection').hidden = cat.id !== 'start';
          practiceEl.querySelector('.pr-home-main').style.setProperty('--pr-cat', cat.colour || prColour(cat.id));
          // 5.6: a card opens the exercise; its + Add puts it in My routine (again and again, if you like)
          $p('prCards').replaceChildren(...PL.EXERCISES.filter((x) => x.cat === cat.id).map((x) => prExerciseFor(x)).map((e) => {
            const card = document.createElement('article');
            card.className = 'pr-card';
            card.dataset.ex = e.id;
            const open = document.createElement('button');
            open.type = 'button';
            open.className = 'pr-card-open';
            const p = pr.progress.exercises[e.id];
            const meta = [];
            if (p && p.last_date) meta.push(`last ${p.last_date.slice(5).split('-').reverse().join('/')}`);
            if (p && p.last_tempo) meta.push(`${p.last_tempo} bpm`);
            const best = p?.contexts?.[p.last_context]?.best_tempo;
            if (best) meta.push(`best ${best} bpm for last setup`);
            else if (p?.best_tempo) meta.push(`earlier best ${p.best_tempo} bpm`);
            if (e.mode === 'oneminute') {
              const pair = p?.scores?.[p.scores.length - 1]?.label;
              const best = PP.bestScore(pr.progress, e.id, pair || null);
              if (best !== null) meta.push(`best ${best} changes${pair ? ' (' + pair.replace('>', ' → ') + ')' : ''}`);
            }
            if (p && p.seconds) meta.push(PP.formatMinutes(p.seconds));
            const state = PLN.cardState(pr.progress, e.id);
            card.classList.add(`pr-card-${state}`);   // 5.8.1: was pr-clean, the That was clean button's class: a clean card became a green circle
            open.innerHTML = `<span class="pr-card-pic">${PIC.forExercise(e, prFamily())}<span class="pr-state ${state}">${{ new: 'New', tried: 'Started', clean: '✓ Clean' }[state]}</span></span>
              <span class="pr-card-top"><strong>${escapeHtmlText(e.title)}</strong><span class="pr-badge ${e.level.toLowerCase()}">${e.level}</span></span>
              <span class="pr-card-aim">${escapeHtmlText(e.aim)}</span>
              <span class="pr-card-meta">${meta.length ? escapeHtmlText(meta.join(' · ')) : 'Not tried yet'}</span>`;
            open.addEventListener('click', () => prOpen(e.id));
            card.append(open, prAddFoot(e.id, e.title));
            return card;
          }));
          if (cat.id === 'chords') $p('prCards').appendChild(prChartCard());
        }
        // ── 4.61: Chords by key, to print: two pages for your instrument (src/key-charts.js) ──
        function prChartCard() {
          const card = document.createElement('button');
          card.type = 'button';
          card.className = 'pr-card pr-card-print';
          card.id = 'prChartPrint';
          const name = window.ukemusic.instrument(prInstrument()).name;
          card.innerHTML = `<span class="pr-card-pic">${PIC.named('numerals')}<span class="pr-state new">To print</span></span><span class="pr-card-top"><strong>Chords by key, to print</strong><span class="pr-badge beginner">Sheet</span></span>
              <span class="pr-card-aim">Two pages for ${escapeHtmlText(name)}: the chords that belong together in each key, and the common progressions written out in every key, major and minor.</span>
              <span class="pr-card-meta">${window.ukemusic.isWeb ? 'Opens your browser\'s Print (save as PDF there)' : 'A PDF in your songs folder, in Practice sheets'}</span>`;
          card.addEventListener('click', prPrintChart);
          return card;
        }
        async function prPrintChart() {
          const inst = window.ukemusic.instrument(prInstrument());
          const html = window.ukemusic.keyCharts.chartHtml({ instrumentId: inst.id, instrumentName: inst.name, diagram: (name) => prDiagram(name, null, null, { named: true }) });
          if (window.ukemusic.isWeb) {
            const frame = document.createElement('iframe');
            frame.title = 'Print chords by key';
            frame.style.cssText = 'position:fixed;width:1px;height:1px;left:-10000px';
            frame.onload = () => { frame.contentWindow.addEventListener('afterprint', () => frame.remove(), { once: true }); frame.contentWindow.focus(); frame.contentWindow.print(); };
            frame.srcdoc = html;
            document.body.append(frame);
            return;
          }
          const meta = $p('prChartPrint')?.querySelector('.pr-card-meta');
          if (meta) meta.textContent = 'Making the PDF…';
          try {
            const file = await window.ukemusic.practiceChartPdf({ songsFolder: songsFolder(), fileName: `Chords by key (${inst.name}).pdf`, html });
            if (meta) meta.textContent = file ? `Saved: ${file}` : 'Not saved';
          } catch (error) {
            if (meta) meta.textContent = `Couldn't make the PDF: ${String(error.message || error).replace(/^Error invoking remote method '[^']+': (Error: )?/, '')}`;
          }
        }
        // 4.88: the screen stays on in an exercise (an iPad or a phone dims while your hands are on the strings)
        async function prKeepAwake(on) {
          pr.wantAwake = on;
          try {
            if (on && !pr.wake && navigator.wakeLock && document.visibilityState === 'visible') {
              const wake = await navigator.wakeLock.request('screen');
              if (!pr.wantAwake) { wake.release(); return; }
              pr.wake = wake;
              wake.addEventListener('release', () => { if (pr.wake === wake) pr.wake = null; });
            } else if (!on && pr.wake) {
              const wake = pr.wake;
              pr.wake = null;
              await wake.release();
            }
          } catch (_error) { /* the screen may dim: nothing else to do */ }
        }
        document.addEventListener?.('visibilitychange', () => { if (document.visibilityState === 'visible' && pr.wantAwake) prKeepAwake(true); });
        function prShowHome() {
          prKeepAwake(false);
          prSaveSettings();
          prCancelAttempt();
          prSessionEnd();
          prDelayShow(false);   // 5.4
          pr.view = 'home';
          pr.exId = null;
          pr.editItem = null;
          if (!pr.routine) $p('prPlanNote').hidden = true;   // 5.3: My Practice's note goes with the exercise
          $p('prHome').hidden = false;
          practiceEl.querySelector('.practice-body').hidden = true;
          $p('prBack').hidden = true;
          $p('prLevel').hidden = true;
          $p('prTimer').hidden = true;
          $p('prClean').hidden = true;
          $p('prTitle').textContent = 'My Practice';
          practiceEl.dataset.view = 'home';
          practiceEl.style.removeProperty('--pr-cat');
          prRenderHome();
          $p('prHelpButton').focus();
          prIntro('tour');
        }

        // 5.8.1: ← says where it goes: the song's page, Today, or the tab you opened the exercise from
        function prBackLabel() {
          const r = pr.routine;
          const tabs = { routine: 'Today', exercises: 'Exercises', songs: 'Songs', history: 'History' };
          const to = r && r.songTitle && !r.mine ? r.songTitle : (r && r.mine ? 'Today' : tabs[pr.mineTab] || 'My Practice');
          const btn = $p('prBack');
          const label = btn.querySelector?.('.pr-wide-label');
          if (label) label.textContent = ` ${to}`;
          btn.title = r ? `Stop here and go back to ${r.songTitle && !r.mine ? `${to}'s page` : 'Today'} (Esc)` : `Back to ${to} (Esc)`;
          btn.setAttribute?.('aria-label', `Back to ${to}`);
        }
        // Open an exercise: its trainer, with its preset (and your last tempo)
        function prOpen(exId, { keepGoing = false, settings = null, reset = false, item = null } = {}) {
          if (!PL.EXERCISES.some((x) => x.id === exId)) return;
          pr.passage = null;   // 4.99.21: a song's passage is only for its plan step
          if (!reset) prSaveSettings();
          prEarTestShow(false);
          prCancelAttempt();
          prSessionEnd();
          pr.editItem = pr.routine ? null : item;   // 5.3: opened from My routine (its settings), or trying it out
          prSetup();
          prSyncInstrument();
          const e = prExerciseFor(PL.EXERCISES.find((x) => x.id === exId)); // its chords and keys for your instrument (4.60)
          pr.restoring = true;
          prApplySettings(pr.defaults);
          pr.view = 'player';
          pr.exId = e.id;
          pr.exDef = e;
          prKeepAwake(true);
          practiceEl.dataset.view = 'player';
          practiceEl.style.setProperty('--pr-cat', prColour(e.cat));
          $p('prHome').hidden = true;
          practiceEl.querySelector('.practice-body').hidden = false;
          $p('prBack').hidden = false;
          prBackLabel();
          $p('prTitle').textContent = e.title;
          $p('prLevel').textContent = e.level;
          $p('prLevel').className = `pr-level pr-badge ${e.level.toLowerCase()}`;
          $p('prLevel').hidden = false;
          $p('prTimer').hidden = false;
          $p('prTimer').textContent = '⏱ 0:00';
          pr.finishedSeconds = 0;
          $p('prClean').hidden = ['oneminute', 'metronome', 'noodle'].includes(e.mode);
          pr.cleanHeard = e.id === 'change-beat';   // 5.4: heard there, when the microphone and the timing are on (prShowClean)
          prShowMode(e.mode, { quiet: true });
          for (const row of practiceEl.querySelectorAll('.pr-memory-row')) row.hidden = !e.memory; // 4.61
          for (const row of practiceEl.querySelectorAll('.pr-strum-extra')) row.hidden = !['learn-strum', 'strum-switch', 'metronome-strum'].includes(e.id); // 4.99.5
          // 5.3: Changes on the beat: the click on 1 (off by default), and listening, as in One-minute changes
          for (const row of practiceEl.querySelectorAll('.pr-beat-extra')) row.hidden = e.id !== 'change-beat';
          const listenRow = practiceEl.querySelector('.pr-listen-row');
          if (listenRow) listenRow.hidden = !(e.mode === 'oneminute' || e.id === 'change-beat' || e.mode === 'strum');   // 5.5: strumming too
          for (const row of practiceEl.querySelectorAll('.pr-rhythm-extra')) row.hidden = e.mode !== 'strum';
          if ($p('prBeatHeard')) $p('prBeatHeard').hidden = true;
          if ($p('prRhythm')) $p('prRhythm').hidden = true;   // 5.10: the last strum exercise's result doesn't stay on another one
          prDelayShow(false);   // 5.10: nor its timing check (in a routine, one step opens the next)
          for (const [id, value] of Object.entries(e.set || {})) {
            const el = $p(id);
            if (!el) continue;
            if (el.type === 'checkbox') el.checked = Boolean(value);
            else if (el.tagName === 'SELECT' && ![...el.options].some((o) => o.value === String(value))) {
              if (id === 'prStrum') {
                el.value = 'own';
                $p('prStrumOwn').value = String(value);
              } else {
                el.appendChild(new Option(String(value), String(value)));
                el.value = String(value);
              }
            } else el.value = String(value);
          }
          if (e.set && e.set.prProgression !== undefined) prApplyProgression();
          pr.prefFamily = prFamily();
          const saved = pr.progress?.preferences?.[prPrefKey(e.id)];
          if (!reset) prApplySettings(settings || saved);
          // 5.1: counting by listening is one choice for every exercise and instrument, kept when you change it
          const listen = pr.progress?.preferences?.micListen;
          if (typeof listen === 'boolean') $p('prListen').checked = listen;
          if (!reset && !saved && !settings) {
            const last = pr.progress?.exercises?.[e.id]?.last_tempo;
            if (last && e.mode !== 'oneminute') $p('prTempo').value = String(last);
          }
          pr.restoring = false;
          if (keepGoing && $p('prBars').querySelector('option[value="0"]')) $p('prBars').value = '0';
          $p('prNoodleSave').hidden = !e.create;
          pr.shown = {};
          pr.fret = null;
          prKindRows();
          prPreview();
          pr.earCache = null;
          pr.earRepeat = false;
          pr.cleanReady = false;
          $p('prClean').disabled = true;
          $p('prGoal').textContent = window.ukemusic.practiceHelp.forExercise(e.id).goal;
          $p('prSaveStatus').textContent = '';
          // 4.87: the settings stay open beside the exercise where there's room, and out of the way where there isn't
          prSettingsOpen(Boolean(window.matchMedia?.('(min-width: 1100px)').matches));
          prUpdateMobile();
          prShowMineNote();   // 5.3: Save to my routine, or + Add to my routine
          prShowClean();   // 5.4
          $p('prHelpButton').focus();
          prIntro(e.mode);
        }
        function prSettingsOpen(open) {
          practiceEl.classList.toggle('pr-settings-open', open);
          $p('prSettingsLabel').textContent = open ? ' Hide settings' : ' Settings';
          $p('prSettingsToggle').setAttribute('aria-expanded', String(open));
        }
        // The first time My Practice opens, and the first time each kind of exercise does: its slides
        function prIntro(key) {
          if (!pr.progress || pr.restoring) return;
          if (pr.routine || pr.songPlanOpening) return;   // 4.99.20: not in the middle of a plan (a line above the exercise says ? explains it)
          pr.progress.seen = pr.progress.seen || {};
          if (pr.progress.seen[key]) return;
          pr.progress.seen[key] = true;
          prSaveProgress();
          prHelp();
        }

        // ── Routines: what an item's settings are, in a few words ──
        function prSettingsDescription(id, settings) {
          const e = PL.EXERCISES.find((item) => item.id === id);
          if (!e) return '';
          const values = { ...prExerciseFor(e).set, ...(settings || {}) };   // 5.3: an item without settings of its own: the exercise's
          const parts = []; // (the instrument is yours, not the routine's: 4.60)
          if (['change','oneminute'].includes(e.mode)) parts.push((values.prFromRoot || 'C') + (values.prFromType || '') + ' → ' + (values.prToRoot || 'F') + (values.prToType || ''));
          if (e.mode === 'strum') parts.push(values.prChords || 'C', values.prStrum === 'own' ? values.prStrumOwn : values.prStrum);
          if (e.mode === 'spider') parts.push('start at fret ' + (values.prStartFret || 1));
          if (e.mode === 'drill') parts.push(values.prDrillSet);
          if (e.mode === 'blues') parts.push(values.prBluesKey && 'key ' + values.prBluesKey);
          if (e.mode === 'noodle') parts.push(values.prNoodleKey && 'key ' + values.prNoodleKey, PL.NOODLE_SETS[values.prNoodleNotes]?.name);
          if (e.mode === 'notes') parts.push(values.prNotesKind === 'picking' ? values.prPickChords : values.prScaleRoot && 'key ' + values.prScaleRoot);
          if (e.id === 'change-beat') parts.push({ bar: 'every bar', half: 'every 2 beats', beat: 'every beat' }[values.prEvery] || 'every bar');
          if (e.mode !== 'oneminute' && values.prTempo) parts.push(values.prTempo + ' bpm');
          return parts.filter(Boolean).join(' · ') || e.aim;
        }
        // ── 4.99.6: Practise a song (src/song-practice.js): a song's plan runs as a routine, and is kept ──
        // 5.8: a song's Practise opens My Practice on that song's own page (Songs → the song): its
        // steps, each with a switch (off = skipped) and ▶ (just that one), Practise all, and Edit (the
        // app's plan editor, in place). { preview: false } starts it at once.
        function prSongPractice(plan, { preview = true, step = 0 } = {}) {
          if (!plan || !plan.steps || !plan.steps.length) return;
          pr.songPlanOpening = true;   // the first-time tour waits for another time
          try { openPractice(); } finally { pr.songPlanOpening = false; }
          if (!pr.progress) prLoadProgress();
          prKeepSongPlan(plan);
          pr.fromSong = plan.title;   // Back to the song
          if (preview) {
            prShowSong(plan.title);
            return;
          }
          prRunSongPlan(plan.title, step);
        }
        // into Songs I'm working on (the newest first), keeping the steps you've switched off
        function prKeepSongPlan(plan) {
          const was = prSongEntry(plan.title);
          const others = (pr.progress.songPlans || []).filter((p) => p.title !== plan.title);
          pr.progress.songPlans = [{ title: plan.title, date: todayKey(), routine: plan, ...(was?.off?.length ? { off: was.off } : {}) }, ...others].slice(0, PP.SONG_PLANS || 12);
          prSaveProgress();
        }
        function prRunSongPlan(title, step = 0) {
          const plan = PLN.songPlanOf(pr.progress, title);
          if (!plan || !plan.steps.length) return;
          const entry = prSongEntry(title);
          if (entry) { entry.date = todayKey(); prSaveProgress(); }
          $p('prRunDone').hidden = true;
          pr.routine = { routine: plan, step: Math.max(0, Math.min(plan.steps.length - 1, step)), songTitle: title };
          prRoutineStep();
        }
        // 5.8: ▶ on a step: just that step (switched off or not), then back to the song's page
        function prRunSongStep(title, i) {
          const plan = PLN.songPlanOf(pr.progress, title, { all: true });
          if (!plan || !plan.steps[i]) return;
          $p('prRunDone').hidden = true;
          pr.routine = { routine: plan, step: i, only: true, back: true, songTitle: title };
          prRoutineStep();
        }
        // 5.8: the song's page, on the Songs tab (null: the list of songs)
        function prShowSong(title) {
          if (pr.planEditing && pr.planEditing !== title) prSongEditDone();
          if (pr.openSong !== title) $p('prSongDrills').open = false;
          pr.openSong = title && prSongEntry(title) ? title : null;
          prMineTab('songs');
          prRenderSongPlans();
          if (pr.openSong) $p('prSongPlayAll').focus();
          else if (title) prFocusSong(title);
          const home = $p('prHome');
          if (home && home.scrollTop > $p('prMine').offsetTop) home.scrollTop = $p('prMine').offsetTop;
        }
        function prFocusSong(title) {
          const row = [...$p('prSongPlanCards').querySelectorAll('.pr-song-row')].find((c) => c.dataset.title === title);
          if (!row) return;
          row.scrollIntoView?.({ block: 'nearest' });
          row.focus();
        }
        const prShortDate = (key) => key.slice(5).split('-').reverse().join('/');
        const prSongMeta = (p) => {
          const ticked = PLN.songPlanOf(pr.progress, p.title);
          const n = p.routine.steps.length;
          return `${ticked.steps.length === n ? `${n} steps` : `${ticked.steps.length} of ${n} steps`} · about ${PLN.planMinutes(ticked)} min`;
        };
        function prRenderSongPlans() {
          const plans = (pr.progress && pr.progress.songPlans) || [];
          const items = prMyItems();
          if (pr.openSong && !prSongEntry(pr.openSong)) pr.openSong = null;
          $p('prSongPlansNote').hidden = plans.length > 0;
          // 5.8.1: just Songs (it said Songs 7)
          $p('prSongList').hidden = Boolean(pr.openSong);
          $p('prSongPage').hidden = !pr.openSong;
          // the list: a row for each song; tap it for its page
          $p('prSongPlanCards').replaceChildren(...plans.map((p) => {
            const li = document.createElement('li');
            const row = document.createElement('button');
            row.type = 'button';
            row.className = 'pr-song-row';
            row.dataset.title = p.title;
            const inRoutine = items.find((it) => it.song === p.title);
            row.innerHTML = `<span class="pr-song-row-text"><strong>${escapeHtmlText(p.title)}</strong><span class="muted">${prSongMeta(p)}${p.date ? ` · last ${prShortDate(p.date)}` : ''}${inRoutine?.on ? ' · in my routine' : ''}</span></span><span class="pr-song-chev" aria-hidden="true">›</span>`;
            row.addEventListener('click', () => prShowSong(p.title));
            li.appendChild(row);
            return li;
          }));
          if (pr.openSong) prRenderSongPage(prSongEntry(pr.openSong), items);
        }
        function prRenderSongPage(p, items) {
          const editing = pr.planEditing === p.title;
          const off = p.off || [];
          const ticked = PLN.songPlanOf(pr.progress, p.title);
          const inRoutine = items.find((it) => it.song === p.title);
          $p('prSongTitle').textContent = p.title;
          $p('prSongMeta').textContent = prSongMeta(p);
          $p('prSongBackSong').hidden = !(p.routine.song && window.ukemusicOpenSong);
          // 5.8.3: Back to the song when you came here from it; Open the song when you came from the list
          $p('prSongBackSong').textContent = pr.fromSong === p.title ? 'Back to the song' : 'Open the song';
          $p('prSongPlayAll').textContent = `▶ Practise all · ${PLN.planMinutes(ticked)} min`;
          $p('prSongPlayAll').disabled = !ticked.steps.length;
          $p('prSongPlayAll').hidden = editing;
          $p('prSongEdit').hidden = editing;
          // 5.10: Edit becomes Done in the same place, and the line under it says what to do, so the page doesn't jump
          $p('prSongEditDone').hidden = !editing;
          $p('prSongEditTitle').hidden = !editing;
          $p('prSongHint').textContent = editing ? 'Change the steps below, then press Done.' : 'Switch a step off to skip it. ▶ plays just that one.';
          $p('prSongSteps').hidden = editing;
          prRenderSongDrills(p.routine.drills, editing);
          $p('prSongFoot').hidden = editing;
          $p('prSongEditBox').hidden = !editing;
          const add = $p('prSongRoutine');
          add.textContent = inRoutine ? (inRoutine.on ? '✓ In my routine' : 'Tick it in my routine') : '+ Add to my routine';
          add.disabled = Boolean(inRoutine?.on);
          // its steps: a switch (off: skipped by Practise all, and next time) and ▶ (just this one)
          $p('prSongSteps').replaceChildren(...p.routine.steps.map((st, i) => {
            const key = PLN.stepKey(st, i);
            const on = !off.includes(key);
            const name = st.label || prExTitle(st.id);
            const li = document.createElement('li');
            li.className = `pr-song-step${on ? '' : ' off'}`;
            const sw = Object.assign(document.createElement('input'), { type: 'checkbox', checked: on, className: 'pr-switch' });
            sw.setAttribute('role', 'switch');
            sw.setAttribute('aria-label', `Play ${name} in Practise all`);
            sw.addEventListener('change', () => {
              const now = new Set(p.off || []);
              if (sw.checked) now.delete(key); else now.add(key);
              p.off = [...now];
              if (!p.off.length) delete p.off;
              prSaveProgress();
              prRenderSongPlans();
              prRenderRoutine();
              $p('prSongSteps').children[i]?.querySelector('.pr-switch')?.focus();
            });
            const text = document.createElement('span');
            text.className = 'pr-song-step-text';
            const tempo = st.settings?.prTempo;
            text.innerHTML = `<strong>${escapeHtmlText(name)}</strong><span class="muted">${st.minutes || 2} min${tempo ? ` · ${escapeHtmlText(String(tempo))} bpm` : ''}${on ? '' : ' · skipped'}${st.note ? ` · ${escapeHtmlText(st.note)}` : ''}</span>`;
            const play = Object.assign(document.createElement('button'), { type: 'button', className: 'pr-icon-square', textContent: '▶', title: `Play just this step: ${name}` });
            play.setAttribute('aria-label', `Play just ${name}`);
            play.addEventListener('click', () => prRunSongStep(p.title, i));
            li.append(sw, text, play);
            return li;
          }));
          // Edit: the app's own plan editor, in place (simple view: no plan editing, Remove only)
          const canEdit = Boolean(p.routine.song && window.ukemusicEditSongPlan && (!window.ukemusicCanEditSongPlan || window.ukemusicCanEditSongPlan()));
          $p('prSongEditSimple').hidden = canEdit;
          $p('prSongEditTitle').textContent = 'Editing its steps';
        }
        function prRenderSongDrills(drills, editing) {
          const chords = Array.isArray(drills?.chords) ? drills.chords : [];
          const shapes = $p('prSongShapes');
          $p('prSongDrills').hidden = editing || !chords.length;
          shapes.onclick = () => prOpen('shape-drill', { settings: { prDrillSet: chords.join(' '), prDrillOrder: 'mix' } });
          const changes = Array.isArray(drills?.changes) ? drills.changes : [];
          $p('prSongChanges').replaceChildren(...changes.map((change) => {
            const row = document.createElement('li');
            const title = document.createElement('strong');
            const tip = document.createElement('p');
            title.textContent = `${change.from} → ${change.to} · ${change.count === 1 ? 'once' : `${change.count} times`} in the song`;
            tip.textContent = change.missing ? 'A chord shape is missing for this instrument.' : change.tip;
            const diagrams = document.createElement('div');
            diagrams.className = 'pr-song-change-shapes';
            for (const name of [change.from, change.to]) {
              const shape = drills?.shapes?.[name];
              if (Array.isArray(shape?.frets)) diagrams.insertAdjacentHTML('beforeend', prDiagram(name, shape.frets, shape.fingers, { named: true }));
            }
            const detail = document.createElement('div');
            const actions = document.createElement('div');
            actions.className = 'pr-song-change-actions';
            detail.append(tip, actions);
            row.append(title, diagrams, detail);
            for (const [exercise, label] of [['one-minute', 'One-minute changes'], ['change-beat', 'To a beat']]) {
              const button = Object.assign(document.createElement('button'), { type: 'button', textContent: label, disabled: Boolean(change.missing) });
              button.setAttribute('aria-label', `${label}: ${change.from} to ${change.to}`);
              button.addEventListener('click', () => {
                prOpen(exercise);
                prSetExerciseChange(change.from, change.to);
                prPreview();
              });
              actions.append(button);
            }
            return row;
          }));
        }

        // 5.8: Edit, on the song's page: the app puts its plan editor (with the song loaded) in prPlanHost
        async function prSongEdit() {
          const p = prSongEntry(pr.openSong);
          if (!p) return;
          const canEdit = Boolean(p.routine.song && window.ukemusicEditSongPlan && (!window.ukemusicCanEditSongPlan || window.ukemusicCanEditSongPlan()));
          let ok = false;
          if (canEdit) { try { ok = await window.ukemusicEditSongPlan(p.routine.song, $p('prPlanHost')); } catch (_e) { ok = false; } }
          if (!ok) $p('prPlanHost').replaceChildren();
          pr.planEditing = p.title;
          pr.planEditor = ok;
          prRenderSongPlans();
          $p('prSongEditDone').focus();
        }
        // Done: the app saves, takes its editor back and gives the fresh plan
        async function prSongEditDone() {
          if (!pr.planEditing) return;
          const title = pr.planEditing;
          const editor = pr.planEditor;
          pr.planEditing = null;
          pr.planEditor = false;
          let plan = null;
          if (editor) { try { plan = window.ukemusicSongPlanDone ? await window.ukemusicSongPlanDone() : null; } catch (_e) { plan = null; } }
          if (plan && plan.steps && plan.steps.length) prKeepSongPlan(plan);
          if (practiceEl.hidden) return;
          if (pr.openSong === title || !pr.openSong) pr.openSong = plan?.title || title;
          prRenderSongPlans();
          prRenderRoutine();
          if (!$p('prSongPage').hidden) $p('prSongEdit').focus();
        }
        function prSongRemove() {
          const title = pr.openSong;
          if (!title) return;
          if (pr.planEditing) prSongEditDone();
          pr.progress.songPlans = (pr.progress.songPlans || []).filter((x) => x.title !== title);
          pr.progress.myRoutine = prMyItems().filter((it) => it.song !== title);
          prSaveProgress();
          pr.openSong = null;
          prRenderHome();
          $p('prTabSongs').focus();
        }
        // 5.8: Back to the song: My Practice closes on that song, in its key
        function prSongBack() {
          const p = prSongEntry(pr.openSong);
          if (!p || !window.ukemusicOpenSong) { closePractice(); return; }
          const song = p.routine.song;
          closePractice();
          window.ukemusicOpenSong(song);
        }
        // 5.6: Go to my songs (no songs yet): the song list, to press Practise beside one
        function prGoSongs() {
          closePractice();
          if (window.ukemusicShowSongs) window.ukemusicShowSongs();
        }
        window.ukemusicPractiseSong = prSongPractice;
        // A run: the steps one after another, each for its minutes (counted while playing). 5.3: an
        // item of My routine is done today when its last step has been played for a while.
        function prStepDone(r, step) {
          if (!r || !step) return;
          const date = todayKey();
          let key = null;
          if (r.mine && step.item && step.last) key = step.item;
          else if (r.songTitle && r.step === r.routine.steps.length - 1) key = prMyItems().find((it) => it.song === r.songTitle)?.key;
          if (key) { PP.markDone(pr.progress, key, { date, time: prNowTime() }); prSaveProgress(); }
        }
        function prSetExerciseChange(from, to) {
          prChordSelects($p('prFromRoot'), $p('prFromType'), from);
          prChordSelects($p('prToRoot'), $p('prToType'), to);
          for (const id of ['prFromRoot', 'prFromType', 'prToRoot', 'prToType']) $p(id).dispatchEvent(new Event('change'));
        }

        function prRoutineStep() {
          const r = pr.routine;
          if (!r) return;
          const step = r.routine.steps[r.step];
          if (!step) {
            prRoutineEnd(true);
            return;
          }
          if (!PL.EXERCISES.some((e) => e.id === step.id)) { r.step += 1; prRoutineStep(); return; }
          prOpen(step.id, { keepGoing: true, settings: step.settings || {} });
          if (step.label) $p('prTitle').textContent = step.heading || step.label;   // 4.99.20: the step (G7 → C), not the exercise's name
          pr.passage = step.passage || null;   // 4.99.21: a passage of the song
          if (step.passage) { prPreview(); $p('prGoal').textContent = 'Play it as the song does, with its words. Go round until it\'s clean.'; }
          if (step.label) prSettingsOpen(false);   // 4.99.20: a song's step: the exercise's settings out of the way (Settings shows them)
          prShowPlanNote(r, step);   // 4.99.17
          // 4.99.6: Practise a song: a step can bring its change (from, to) and the song's strum
          if (step.from && step.to) prSetExerciseChange(step.from, step.to);
          if (step.strum) {
            const sel = $p('prStrum');
            if ([...sel.options].some((o) => o.value === step.strum)) sel.value = step.strum;
            else { sel.value = 'own'; $p('prStrumOwn').value = step.strum; }
            sel.dispatchEvent(new Event('change'));
          }
          if (step.from || step.strum) prPreview();
          r.started = false;
          r.finishRound = false;
          // 4.88: a few seconds to read the new exercise and move your hand before it starts
          if (r.step > 0) $p('prWhere').textContent = `Next: ${step.label || prExerciseFor(PL.EXERCISES.find((x) => x.id === step.id)).title}. It starts in a moment.`;
          $p('prRoutineBar').hidden = false;
          $p('prRoutineBack').disabled = r.step === 0;   // 4.99.9
          // 5.8: one step on its own (▶ on a song's step, or Do one step again): Done, and back
          $p('prRoutineBack').hidden = Boolean(r.only);
          $p('prRoutineEnd').hidden = Boolean(r.only);
          $p('prRoutineSkip').textContent = r.only ? 'Done' : 'Next step ▶';
          prRoutineTick();
          const stepIndex = r.step;
          const go = () => {
            if (!(pr.routine === r && r.step === stepIndex && pr.view === 'player')) return;
            if ($p('prHelpDialog').open) { $p('prHelpDialog').addEventListener('close', () => setTimeout(go, 400), { once: true }); return; } // first time: read the slides first
            r.started = true;
            if (pr.mode === 'oneminute') prOneMinuteStart();
            else prStart();
          };
          setTimeout(go, r.step > 0 ? 3000 : 600);
        }
        // 4.99.17: a song plan's words, shown above the exercise: the plan's opening words (with its
        // first step), the step's note, and a chord the song no longer has
        function prShowPlanNote(r, step) {
          const box = $p('prPlanNote');
          const lines = [];
          if (r && r.step === 0 && r.routine.intro) lines.push([r.routine.intro, '']);
          if (step && step.note) lines.push([step.note, '']);
          if (step && step.warning) lines.push([`Note: ${step.warning}.`, 'warn']);
          // 4.99.20: help isn't opened in the middle of a plan: a line says where it is instead
          if (r && step && !step.passage && pr.mode && pr.progress && !(pr.progress.seen || {})[pr.mode]) lines.push(['New to this exercise? The ? button explains it.', 'pr-plan-hint']);
          box.replaceChildren(...lines.map(([text, cls]) => Object.assign(document.createElement('p'), { textContent: text, className: cls })));
          box.hidden = true;   // 5.3: as before 5.3 (only a passage shows it); My Practice's note shows it outside a run
          // 4.99.21: a passage goes round until it's clean: Again, Slower, That was clean
          if (step && step.passage) {
            const row = document.createElement('div'); row.className = 'pr-passage-actions';
            const button = (text, title, fn, cls = '') => { const b = Object.assign(document.createElement('button'), { type: 'button', textContent: text, title, className: cls }); b.addEventListener('click', fn); return b; };
            row.append(
              button('↺ Again', 'From the top of the passage', () => { pr.userStopped = true; if (player?.playing) { pr.stopping = true; player.stop(); } prStart({ fromBar: 0 }); }),
              button('Slower', '5 bpm slower', () => $p('prSlower').click()),
              button('✓ That was clean', 'It went cleanly: mark it, then go on (Next step) or a little faster', () => {
                if (!pr.cleanReady) { say.textContent = 'Play it right through once, then mark it clean.'; return; }
                prMarkClean();
                say.textContent = 'Clean! Go on with Next step, or try it a little faster (+).';
              }, 'primary'));
            const say = Object.assign(document.createElement('span'), { className: 'pr-passage-say', role: 'status' });
            row.appendChild(say);
            if (!lines.length) box.replaceChildren();
            box.appendChild(row);
            box.hidden = false;
          }
        }
        function prRoutineTick() {
          const r = pr.routine;
          if (!r) {
            $p('prRoutineBar').hidden = true;
            return;
          }
          const step = r.routine.steps[r.step];
          if (!step) return;
          const over = step.minutes * 60 - prSessionSeconds(); // below 0: time's up, finishing the round
          const left = Math.max(0, over);
          // 4.99.20: its own line: the plan, the step (its name is the heading), the time left
          const when = r.finishRound ? 'last round' : `${fmtClock(left)} left`;
          $p('prRoutineText').textContent = r.only
            ? `${r.back ? `${r.songTitle}, just step ${r.step + 1}` : `Step ${r.step + 1} again`}${step.kind ? ` · ${step.kind}` : ''} · ${when}`
            : r.mine   // 5.3: My routine: where you are in it, and the song a step belongs to
              ? `My routine · ${r.step + 1} of ${r.routine.steps.length}: ${step.songTitle ? `${step.songTitle}, ${step.heading || step.label || prExTitle(step.id)}` : prExTitle(step.id)} · ${when}`
            : step.label
              ? `Step ${r.step + 1} of ${r.routine.steps.length}${step.kind ? ` · ${step.kind}` : ''} · ${when}`
              : `${r.routine.name} · ${r.step + 1} of ${r.routine.steps.length}: ${prExerciseFor(PL.EXERCISES.find((x) => x.id === step.id)).title} · ${when}`;
          // 4.88: time's up: finish the round you're in (up to half a minute more), then go on
          if (step.untilClean && left <= 0) {   // 4.99.21: a passage: the time is a guide; you say when it's clean
            $p('prRoutineText').textContent = `Step ${r.step + 1} of ${r.routine.steps.length} · time's up: Next step when it's clean`;
            return;
          }
          if (r.started && left <= 0 && pr.mode !== 'oneminute') {
            if (player?.playing && pr.schedule && over > -30 && !r.finishRound) r.finishRound = true;
            else if (!player?.playing || over <= -30) prRoutineNext();
          }
        }
        function prRoutineNext() {
          const r = pr.routine;
          if (!r) return;
          if (prSessionSeconds() >= 20) prStepDone(r, r.routine.steps[r.step]);   // 5.3: played, not just passed by
          prCancelAttempt();
          prSessionEnd();
          if (r.only) { prRoutineEnd(!r.back); return; }   // 4.99.20: one step again, then back to the end (5.8: ▶ on a step: back to its page)
          r.step += 1;
          prRoutineStep();
        }
        // 4.99.9: back a step, to go through it again
        function prRoutineBack() {
          const r = pr.routine;
          if (!r) return;
          prCancelAttempt();
          prSessionEnd();
          r.step = Math.max(0, r.step - 1);
          prRoutineStep();
        }
        function prRoutineEnd(finished = false) {
          const r = pr.routine;
          pr.routine = null;
          prShowPlanNote(null, null);
          $p('prRoutineBar').hidden = true;
          if (player && player.playing) prStop();
          pr.songPlanOpening = Boolean(r);   // 4.99.20: the end of a plan isn't the moment for My Practice's tour
          try { prShowHome(); } finally { pr.songPlanOpening = false; }
          if (r && r.songTitle && !r.mine && prSongEntry(r.songTitle)) prShowSong(r.songTitle);   // 5.8: a song's run ends on its page
          if (finished && r) {
            const done = document.createElement('div'); done.className = 'pr-well-done'; done.setAttribute('role', 'status');
            const say = document.createElement('p');
            say.textContent = r.routine.after ? `Finished: ${r.routine.name}. ${r.routine.after}` : `Finished: ${r.routine.name}. Well done!`;
            done.append(say);
            // 4.99.9: a song's plan ends at the song: play it from memory, or go through a step again
            if (r.routine.song && window.ukemusicPlayFromMemory) {
              const row = document.createElement('div'); row.className = 'pr-well-done-actions';
              const play = Object.assign(document.createElement('button'), { type: 'button', className: 'primary', textContent: `Play ${r.routine.title || 'the song'} from memory` });
              play.title = 'Back to the song, in the key you practised it in: karaoke with the chords shown the first time each part comes, then ?';
              play.addEventListener('click', () => window.ukemusicPlayFromMemory(r.routine.song));
              // 4.99.20: and with the chords, for when it isn't in your memory yet
              const chords = Object.assign(document.createElement('button'), { type: 'button', textContent: 'Play it with the chords' });
              chords.title = 'Back to the song: karaoke with all the chords shown';
              chords.addEventListener('click', () => window.ukemusicPlayFromMemory(r.routine.song, { chords: true }));
              const again = document.createElement('select'); again.setAttribute('aria-label', 'Do one step again');
              again.append(new Option('Do one step again…', ''), ...r.routine.steps.map((st, i) => new Option(`${i + 1}. ${st.label || st.id}`, String(i))));
              again.addEventListener('change', () => { if (again.value === '') return; done.remove(); pr.routine = { routine: r.routine, step: Number(again.value), only: true, songTitle: r.songTitle }; prRoutineStep(); });
              row.append(play, chords, again);
              done.append(row);
            }
            // 5.3: back to the song it came from (My Practice closes; the song is where you left it)
            if (r.songTitle && (pr.fromSong === r.songTitle || (r.routine.song && window.ukemusicOpenSong))) {
              const back = Object.assign(document.createElement('button'), { type: 'button', textContent: 'Back to the song' });   // 5.8: one filled button (Play from memory)
              back.addEventListener('click', () => { const song = r.routine.song; closePractice(); if (song && window.ukemusicOpenSong) window.ukemusicOpenSong(song); });
              const row = done.querySelector('.pr-well-done-actions') || Object.assign(document.createElement('div'), { className: 'pr-well-done-actions' });
              row.prepend(back);
              done.append(row);
            }
            $p('prRunDone').replaceChildren(done); $p('prRunDone').hidden = false; $p('prHome').scrollTop = 0;
            done.querySelector('button')?.focus();
          }
        }

        // ── Setup (once) ──
        function prSetup() {
          if (pr.ready) return;
          pr.ready = true;
          prStrumOptions($p('prStrum'), 'Island (calypso)', { extra: [['ladder', 'Rhythm ladder (5 steps)'], ['own', 'Type your own…']] })
          prStrumOptionsB();;
          prStrumOptions($p('prBluesStrum'), 'Swing / shuffle');
          prStrumOptions($p('prChangeStrum'), 'Simple');
          prStrumOptions($p('prNoodleStrum'), 'Island (calypso)');
          $p('prProgression').replaceChildren(new Option('Your own chords', ''), ...PL.PROGRESSIONS.map((p) => new Option(p.name, p.id)));
          $p('prProgKey').replaceChildren(...PL.KEYS.map((k) => new Option(`in ${k}`, k)));   // 5.10: "in C": it can sit on a line of its own
          $p('prNoodleBacking').replaceChildren(...PL.PROGRESSIONS.map((p) => new Option(p.name, p.id)), new Option('12-bar blues', 'blues'), new Option('One chord (a drone)', 'drone'));
          $p('prNoodleKey').replaceChildren(...PL.KEYS.map((k) => new Option(`in ${k}`, k)));
          $p('prNoodleNotes').replaceChildren(...Object.entries(PL.NOODLE_SETS).map(([id, s]) => new Option(s.name, id)));
          $p('prSpider').replaceChildren(...F.PATTERNS.map((p) => new Option(p.name, p.id)));
          $p('prScaleRoot').replaceChildren(...PL.KEYS.map((k) => new Option(k, k)));
          $p('prScale').replaceChildren(...Object.entries(NL.SCALES).map(([id, s]) => new Option(s.name, id)));
          $p('prPickPattern').replaceChildren(...NL.PICK_PATTERNS.map((p) => new Option(p.name, p.id)));
          $p('prMelody').replaceChildren(...NL.MELODIES.map((m) => new Option(m.name, m.id)));
          $p('prBluesKey').replaceChildren(...Object.keys(T.BLUES_KEYS).map((k) => new Option(`${k}  (${T.BLUES_KEYS[k].join(', ')})`, k)));
          prChordSelects($p('prToRoot'), $p('prToType'), 'F');
          prChordSelects($p('prFromRoot'), $p('prFromType'), 'C');
          const chips = (holder, input, sets) => holder.replaceChildren(...sets.map((set) => {
            const b = document.createElement('button');
            b.type = 'button';
            b.textContent = set;
            b.addEventListener('click', () => { $p(input).value = set; if (input === 'prChords') $p('prProgression').value = ''; prChanged(); });
            return b;
          }));
          chips($p('prChordSets'), 'prChords', ['C Am F G', 'G C D', 'C F G7', 'A D E7', 'C G Am F', 'Am Dm E7']);
          chips($p('prDrillSets'), 'prDrillSet', ['C Am F G', 'G D Em C', 'C F G7', 'A D E7', 'Dm Bb C F', 'G7 C7 D7 A7']);
          $p('prInstrument').replaceChildren(...window.ukemusic.instruments.filter((i) => !i.shapesFrom).map((i) => new Option(i.label, i.id)));
          $p('prInstrument').value = prShapesOf(songInstrument(effectiveConfig()).id);
          // another instrument for this session: the exercise starts again for it (its chords, your changes for it)
          $p('prInstrument').addEventListener('change', () => { pr.sessionInstrument = $p('prInstrument').value; prPickNames(); if (pr.exId && pr.view === 'player') prOpen(pr.exId); });
          $p('prLeftHanded').checked = Boolean(effectiveConfig()?.diagrams?.left_handed);
          $p('prSettingsToggle').addEventListener('click', () => prSettingsOpen(!practiceEl.classList.contains('pr-settings-open')));
          $p('prSlideBack').addEventListener('click', () => prSlide(pr.slide - 1));
          $p('prSlideNext').addEventListener('click', () => { if (pr.slide >= pr.slides.length - 1) $p('prHelpDialog').close(); else prSlide(pr.slide + 1); });
          $p('prHelpDialog').addEventListener('keydown', (event) => {
            if (event.key === 'ArrowRight') { event.preventDefault(); prSlide(pr.slide + 1); }
            else if (event.key === 'ArrowLeft') { event.preventDefault(); prSlide(pr.slide - 1); }
          });
          $p('prTourButton').addEventListener('click', () => prHelp());
          for (const id of ['prSetupMic', 'prEarTestButton']) {
            $p(id).addEventListener('click', () => prEarTestShow($p('prEarTest').hidden));
          }
          $p('prSetupTiming').addEventListener('click', () => {
            prEarTestStop();
            prDelayShow($p('prDelayCheck').hidden);
            if (!$p('prDelayCheck').hidden) $p('prDelayStart').focus();
          });
          $p('prEarTestStart').addEventListener('click', () => prEarTestStart());
          $p('prEarTestStop').addEventListener('click', () => prEarTestStop());
          $p('prEarTestClear').addEventListener('click', () => { $p('prEarTestList').replaceChildren(); pr.earTestCount = 0; });
          $p('prGuidePrint').addEventListener('click', prPrintGuide);
          $p('prReset').addEventListener('click', () => { const id = pr.exId; delete pr.progress.preferences?.[id]; prOpen(id, { reset: true }); prSaveSettings(); });
          for (const [mobile, original] of [['prMobileStart','prStart'],['prMobileStop','prStop'],['prMobileSlower','prSlower'],['prMobileFaster','prFaster']]) $p(mobile).addEventListener('click', () => { $p(original).click(); prUpdateMobile(); });
          $p('prHelpDialog').addEventListener('close', () => { $p('prHelpButton').focus(); });
          $p('prEarRepeat').addEventListener('click', () => { pr.earRepeat = true; prStart(); });
          $p('prEarNew').addEventListener('click', () => { pr.earRepeat = false; pr.earCache = null; prStart(); });
          $p('prScoreSave').addEventListener('click', prSaveEnteredScore);
          $p('prExport').addEventListener('click', () => {
            const data = JSON.stringify({ format: 'ukemusic-practice', data: pr.progress }, null, 2);
            const a = document.createElement('a'); const url = URL.createObjectURL(new Blob([data], { type: 'application/json' }));
            a.href = url; a.download = 'ukemusic-practice.json'; a.click(); setTimeout(() => URL.revokeObjectURL(url), 30000);
            $p('prStorageStatus').textContent = 'Practice backup download requested.';
          });
          $p('prImport').addEventListener('change', async (event) => {
            const file = event.target.files[0]; if (!file) return;
            try {
              const backup = JSON.parse(await file.text());
              if (backup.format !== 'ukemusic-practice') throw new Error('Choose a ukemusic practice backup.');
              const restored = PP.normalise(backup.data);
              const question = 'Replace practice progress, recent exercises and routines on this device with this backup?\n\nSongs are kept.';
              if (!(await window.ukemusicAskConfirm(question, { ok: 'Replace', danger: true }))) return; // the app's own question (4.87)
              pr.progress = restored;
              if (!prSaveProgress()) throw new Error('The backup could not be saved on this device.');
              prRenderHome();
              $p('prStorageStatus').textContent = 'Practice backup restored.';
            } catch (error) { $p('prStorageStatus').textContent = 'Could not restore: ' + error.message; }
            finally { event.target.value = ''; }
          });
          $p('prStorageNote').textContent = location.protocol === 'file:' ? 'Progress and routines are saved in practice.json in your songs folder. Export a backup to move your personal practice history.' : 'Progress, recent exercises and routines are saved in this browser on this device. They are separate from songs and Dropbox sync. Export a practice backup before clearing browser data or changing devices.';
          pr.defaults = prCaptureSettings();
          $p('prShowMe').addEventListener('click', () => prStart({ demo: true }));
          $p('prProgression').addEventListener('change', prApplyProgression);
          $p('prProgKey').addEventListener('change', prApplyProgression);
          $p('prNotesKind').addEventListener('change', prKindRows);
          for (const el of practiceEl.querySelectorAll('.practice-controls select, .practice-controls input')) {
            if (el.id === 'prVolume') continue;
            el.addEventListener('change', prChanged);
          }
          $p('prVolume').addEventListener('input', () => {
            $p('prVolumeText').textContent = `${$p('prVolume').value}%`;
            if (player) player.setVolume(Number($p('prVolume').value) / 100);
          });
          $p('prSlower').addEventListener('click', () => { $p('prTempo').value = String(prTempo() - 5); prChanged(); });
          $p('prFaster').addEventListener('click', () => { $p('prTempo').value = String(prTempo() + 5); prChanged(); });
          $p('prStart').addEventListener('click', () => (pr.mode === 'oneminute' ? prOneMinuteStart() : prStart()));
          $p('prStop').addEventListener('click', () => (pr.mode === 'oneminute' ? prOneMinuteStop(false) : prStop()));
          $p('prCount').addEventListener('click', () => prOneMinuteCount());
          $p('prListen').addEventListener('change', () => { prListenSave(); prListenShow(); prShowClean(); prChanged(); });
          // 5.4: the timing check: offered at Start, and again from the settings or the listening box
          $p('prDelayStart').addEventListener('click', () => prDelayStart());
          $p('prDelaySkip').addEventListener('click', () => {
            prDelayShow(false);
            if (pr.view === 'home') { $p('prSetupTiming').focus(); return; }
            pr.delaySkipped = true;
            if (prNeedsTiming()) prStart();
          });
          $p('prDelayRedo').addEventListener('click', () => { if (player?.playing) prStop(); prDelayShow(true); });
          $p('prBeatHeard').addEventListener('click', (event) => { if (!event.target.closest?.('[data-delay-check]')) return; if (player?.playing) prStop(); prDelayShow(true); });
          $p('prBack').addEventListener('click', () => { if (pr.routine) prRoutineEnd(); else prShowHome(); });
          $p('practiceClose').addEventListener('click', closePractice);
          $p('prHelpButton').addEventListener('click', () => prHelp());
          $p('prHelpButton2').addEventListener('click', () => prHelp());
          $p('prClean').addEventListener('click', prMarkClean);
          // 5.1: the phone's bar (and a PC's with the settings hidden) has its own That was clean, kept
          // the same as the one under the settings; and the stage knows when an exercise is playing
          $p('prMobileClean').addEventListener('click', prMarkClean);
          const prMirror = () => {
            $p('prMobileClean').hidden = $p('prClean').hidden;
            $p('prMobileClean').disabled = $p('prClean').disabled;
            practiceEl.classList.toggle('pr-running', $p('prStop').disabled === false);
          };
          new MutationObserver(prMirror).observe($p('prClean'), { attributes: true, attributeFilter: ['hidden', 'disabled'] });
          new MutationObserver(prMirror).observe($p('prStop'), { attributes: true, attributeFilter: ['disabled'] });
          prMirror();
          $p('prRoutineSkip').addEventListener('click', prRoutineNext);
          // 5.3: My Practice
          $p('prPlayRoutine').addEventListener('click', prPlayMine);
          // 5.6: + Add an exercise / + Add a song: the tabs they're added from
          $p('prAddExercise').addEventListener('click', () => { prMineTab('exercises'); $p('prTabExercises').focus(); });
          $p('prAddSong').addEventListener('click', () => { prMineTab('songs'); $p('prTabSongs').focus(); });
          $p('prGoSongs').addEventListener('click', prGoSongs);
          // 5.8: a song's page: back to the list or the song, Practise all, Edit (in place), Done, Remove
          $p('prSongBackSong').addEventListener('click', prSongBack);
          $p('prSongPlayAll').addEventListener('click', () => { if (pr.openSong) prRunSongPlan(pr.openSong); });
          $p('prSongEdit').addEventListener('click', prSongEdit);
          $p('prSongEditDone').addEventListener('click', prSongEditDone);
          $p('prSongRemove').addEventListener('click', prSongRemove);
          $p('prSongRoutine').addEventListener('click', () => {
            const title = pr.openSong;
            if (!title) return;
            const items = prMyItems();
            const there = items.find((it) => it.song === title);
            if (there) there.on = true;
            else items.push({ key: `song:${title}`, song: title, on: true });
            prSaveProgress();
            prRenderRoutine();
            prRenderSongPlans();
          });
          const tabs = [...$p('prMine').querySelectorAll('[role="tab"]')];
          for (const b of tabs) {
            b.addEventListener('click', () => { if (b.dataset.tab === 'songs' && pr.mineTab === 'songs' && pr.openSong) { prShowSong(null); return; } prMineTab(b.dataset.tab); });   // 5.8: Songs again: the list
            b.addEventListener('keydown', (event) => {   // the arrow keys move along the tabs
              const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
              if (!step) return;
              event.preventDefault();
              event.stopPropagation();
              const next = tabs[(tabs.indexOf(b) + step + tabs.length) % tabs.length];
              prMineTab(next.dataset.tab);
              next.focus();
            });
          }
          $p('prHistoryAll').addEventListener('click', () => {
            const box = $p('prHistoryDays');
            box.hidden = !box.hidden;
            $p('prHistoryAll').setAttribute('aria-expanded', String(!box.hidden));
            $p('prHistoryAll').textContent = box.hidden ? 'All history' : 'Hide history';
            if (!box.hidden) prRenderHistoryDays();
          });
          $p('prRoutineBack').addEventListener('click', prRoutineBack);   // 4.99.9
          $p('prRoutineEnd').addEventListener('click', () => prRoutineEnd());
          $p('prNoodleSave').addEventListener('click', prNoodleSave);
          const taps = [];
          $p('prTap').addEventListener('click', () => {
            const now = performance.now();
            if (taps.length && now - taps[taps.length - 1] > 2500) taps.length = 0;
            taps.push(now);
            const bpm = PL.tapTempo(taps);
            if (bpm) {
              $p('prTempo').value = String(bpm);
              prChanged();
            }
          });
        }
        const prTempo = () => Math.max(40, Math.min(220, Number($p('prTempo').value) || 80));
        function prApplyProgression() {
          const id = $p('prProgression').value;
          if (!id) return;
          $p('prChords').value = PL.progressionChords(id, $p('prProgKey').value).join(' ');
          prChanged();
        }
        // Rows of the Notes section that belong to one kind (scale, picking…)
        function prKindRows() {
          const kind = $p('prNotesKind').value;
          for (const row of practiceEl.querySelectorAll('[data-kind]')) row.hidden = pr.mode !== 'notes' || !row.dataset.kind.split(' ').includes(kind);
          for (const row of practiceEl.querySelectorAll('[data-not-kind]')) row.hidden = pr.mode === 'notes' && row.dataset.notKind.split(' ').includes(kind);
        }

        // "That was clean": log it, and go 5 bpm faster
        function prMarkClean() {
          if (!pr.exId || !pr.progress || !pr.cleanReady) return;
          const tempo = pr.playedTempo || prTempo();
          const context = pr.playedContext || prContext();
          const result = PP.logClean(pr.progress, pr.exId, { date: todayKey(), time: prNowTime(), tempo, context, settings: prCaptureSettings() });
          pr.progress = result.data;
          if ($p('prAutoFaster').checked) $p('prTempo').value = String(result.next);
          pr.cleanReady = false; $p('prClean').disabled = true;
          prSaveSettings();
          $p('prSaveStatus').textContent = 'Clean round recorded at ' + tempo + ' bpm for this setup. ' + ($p('prAutoFaster').checked ? 'Next: ' + result.next + ' bpm.' : 'Repeat at this speed, or increase it when several rounds feel easy.');
          prChanged();
        }

        // ── Help ──
        function prHelp() {
          const id = pr.view === 'player' ? pr.exId : null;
          pr.slides = window.ukemusic.practiceHelp.slides(id, prInstrument());
          $p('prHelpTitle').textContent = id ? 'How it works' : 'How My Practice works';
          $p('prHelpDialog').style.setProperty('--pr-cat', id ? prColour(pr.exDef.cat) : 'var(--accent)');
          const dialog = $p('prHelpDialog');
          if (!dialog.open) dialog.showModal();
          prSlide(0);
        }
        function prSlide(index) {
          if (!pr.slides || index < 0 || index >= pr.slides.length) return;
          pr.slide = index;
          const slide = pr.slides[index];
          const last = index === pr.slides.length - 1;
          $p('prHelpContent').innerHTML = `<div class="pr-slide-pic">${slide.picture}</div><p class="pr-slide-count">${index + 1} of ${pr.slides.length}</p><h3>${escapeHtmlText(slide.title)}</h3><p>${escapeHtmlText(slide.text)}</p>`;
          $p('prSlideDots').innerHTML = pr.slides.map((_, i) => `<i class="${i === index ? 'on' : ''}"></i>`).join('');
          $p('prSlideBack').disabled = index === 0;
          $p('prSlideNext').textContent = last ? (pr.view === 'player' ? 'Got it' : 'Let’s go') : 'Next →';
          $p('prSlideNext').focus();
        }
        // The guide to print: the same pictures and words, and every exercise (src/practice-help.js)
        async function prPrintGuide() {
          const html = window.ukemusic.practiceHelp.guideHtml({ made: `ukemusic ${window.ukemusic.appVersion || ''}`.trim() });
          const note = $p('prGuideNote');
          if (window.ukemusic.isWeb) {
            const frame = document.createElement('iframe');
            frame.title = 'Print the My Practice guide';
            frame.style.cssText = 'position:fixed;width:1px;height:1px;left:-10000px';
            frame.onload = () => { frame.contentWindow.addEventListener('afterprint', () => frame.remove(), { once: true }); frame.contentWindow.focus(); frame.contentWindow.print(); };
            frame.srcdoc = html;
            document.body.append(frame);
            return;
          }
          note.textContent = 'Making the PDF…';
          try {
            const file = await window.ukemusic.practiceChartPdf({ songsFolder: songsFolder(), fileName: 'My Practice guide.pdf', html });
            note.textContent = file ? `Saved: ${file}` : 'Not saved';
          } catch (error) {
            note.textContent = `Couldn't make the PDF: ${String(error.message || error).replace(/^Error invoking remote method '[^']+': (Error: )?/, '')}`;
          }
        }

        const STAGE = {
          strum: ['shapes', 'steps', 'beats'], blues: ['shapes', 'steps', 'beats', 'grid'], change: ['shapes', 'steps', 'beats'],
          drill: ['shapes', 'steps', 'beats'], spider: ['fret', 'legend', 'finger', 'tab', 'beats'], notes: ['fret', 'legend', 'finger', 'tab', 'beats'],
          noodle: ['fret', 'legend', 'finger', 'steps', 'beats'], metronome: ['big', 'beats'], oneminute: ['shapes', 'big']
        };
        function prShowMode(mode, { quiet = false } = {}) {
          if (mode !== pr.mode && player && player.playing) prStop();
          pr.mode = mode;
          practiceEl.dataset.mode = mode;   // 5.1: One-minute changes has its own layout
          for (const sec of practiceEl.querySelectorAll('.pr-section[data-for]')) sec.hidden = !sec.dataset.for.split(' ').includes(mode);
          for (const row of practiceEl.querySelectorAll('[data-not]')) row.hidden = row.dataset.not.split(' ').includes(mode);
          const rounds = ['blues', 'spider', 'notes'].includes(mode);
          $p('prBarsLabel').textContent = mode === 'blues' ? 'Times round the 12 bars' : (rounds ? 'Times round' : 'Bars');
          const bars = $p('prBars');
          const keep = bars.value;
          bars.replaceChildren(...(rounds
            ? [['1', '1'], ['2', '2'], ['3', '3'], ['4', '4'], ...(mode !== 'blues' ? [['8', '8']] : []), ['0', 'Keep going']]
            : [['4', '4'], ['8', '8'], ['12', '12'], ['16', '16'], ['32', '32'], ['0', 'Keep going']]).map(([v, l]) => new Option(l, v)));
          bars.value = [...bars.options].some((o) => o.value === keep) ? keep : (rounds ? '2' : '8');
          const parts = STAGE[mode] || [];
          practiceEl.querySelector('.pr-shapes').hidden = !parts.includes('shapes');
          $p('prSteps').hidden = !parts.includes('steps');
          $p('prBeats').hidden = !parts.includes('beats');
          $p('prFret').hidden = !parts.includes('fret');
          $p('prFingerNow').hidden = !parts.includes('finger');
          $p('prTab').hidden = !parts.includes('tab');
          $p('prLegend').hidden = !parts.includes('legend');
          $p('prGrid').hidden = !parts.includes('grid');
          $p('prBig').hidden = !parts.includes('big');
          $p('prCount').hidden = mode !== 'oneminute';
          prListenShow();
          for (const span of practiceEl.querySelectorAll('[data-legend]')) span.hidden = span.dataset.legend !== (mode === 'noodle' ? 'noodle' : 'notes');
          $p('prNowCaption').textContent = mode === 'oneminute' ? 'From' : 'Now';
          $p('prNextCaption').textContent = mode === 'oneminute' ? 'To' : 'Next';
          pr.fret = null;
          prUpdateMobile();
          if (!quiet) prPreview();
        }

        // ── Exercises: what the controls describe ──
        // Chord trainers: { kind: 'chords', barList: [{ chords, pattern, label?, level? }], beats, … }
        // Note trainers:  { kind: 'notes', notes, names, tuning, beats: 4, key, tip }
        // 4.99.21: a song's passage (a song plan's step: Play the Chorus, Play the chords in order):
        // the song's own lines, played as the song plays them (its bars, strum and timing)
        function prPassageSchedule(P, { countIn = false } = {}) {
          let ir = window.ukemusic.parseSong(P.text, (P.parse && P.parse.options) || {});
          if (P.shift) ir = window.ukemusic.transposeIR(ir, P.shift, (P.parse && P.parse.transpose) || {});
          const schedule = window.ukemusic.buildSchedule(ir, { library: prLibrary(), instrument: prInstrument(), tempo: prTempo(), countIn, startLine: P.from, endLine: P.to, swing: state.config?.playback?.swing || 'auto' });
          return { ir, schedule };
        }
        function prPassageExercise() {
          const P = pr.passage;
          const { schedule } = prPassageSchedule(P);
          const beats = schedule.beatsPerBar || schedule.bars[0]?.beats || 4;
          const barLen = (60 / schedule.tempo) * beats;
          const n = Math.max(1, Math.round((schedule.duration - schedule.countInDuration) / barLen));
          const barList = [];
          for (let k = 0; k < n; k += 1) {
            const at = schedule.countInDuration + k * barLen + 1e-6;
            let slot = schedule.bars[0];
            for (const b of schedule.bars) if (b.time <= at) slot = b;
            barList.push({ chords: [slot ? slot.chord : ''], pattern: slot ? slot.pattern : 'D', line: slot ? slot.line : 0 });
          }
          const words = {};
          String(P.text).split(/\r?\n/).forEach((l, i) => { words[i + 1] = l.replace(/\[[^\]]*\]/g, '').replace(/\{[^}]*\}/g, '').replace(/\s+/g, ' ').trim(); });
          return { kind: 'chords', pattern: barList[0].pattern, beats, barList, passage: { ...P, words }, endless: false };
        }
        function prExercise() {
          if (pr.passage && pr.mode === 'strum') return prPassageExercise();
          const count = Number($p('prBars').value);
          const endless = count === 0;
          const mode = pr.mode;
          if (mode === 'spider') return { ...prSpiderExercise(endless ? 16 : count), endless };
          if (mode === 'notes') return { ...prNotesExercise(endless ? 16 : count), endless };
          if (mode === 'metronome') return { kind: 'metro', beats: Number($p('prMetroBeats').value) || 4, endless: true };
          if (mode === 'oneminute') return { kind: 'oneminute', from: prChordOf($p('prFromRoot'), $p('prFromType')), to: prChordOf($p('prToRoot'), $p('prToType')), beats: 4 };
          if (mode === 'blues') {
            const chart = T.bluesChart({ key: $p('prBluesKey').value, sevenths: $p('prSevenths').checked, quickChange: $p('prQuick').checked, turnaround: $p('prTurn').checked });
            const rounds = endless ? 4 : count;
            const pattern = $p('prBluesStrum').value;
            const barList = [];
            for (let r = 0; r < rounds; r += 1) for (const c of chart) barList.push({ chords: [c], pattern });
            const shapes = {};
            if ($p('prShuffle').checked) {
              for (const c of new Set(chart)) {
                const shape = T.shuffleShape(c, prLibrary(), prInstrument());
                if (shape) shapes[c] = shape;
              }
            }
            return { kind: 'chords', pattern, beats: strumBeats(pattern), barList, chart, shapes, endless };
          }
          if (mode === 'change') {
            const to = prChordOf($p('prToRoot'), $p('prToType'));
            const from = prChordOf($p('prFromRoot'), $p('prFromType'));
            const n = endless ? 32 : Math.max(2, count);
            const every = $p('prEvery').value;   // 5.3: every bar, every 2 beats or every beat
            const pattern = $p('prChangeStrum').value;
            const barList = Array.from({ length: n }, (_, i) => ({ chords: every === 'beat' ? [from, to, from, to] : every === 'half' ? [from, to] : [i % 2 ? to : from], pattern }));
            return { kind: 'chords', pattern, beats: strumBeats(pattern), barList, from, to, endless };
          }
          if (mode === 'drill') {
            const set = chordList($p('prDrillSet').value);
            const n = Math.max(1, Math.round((endless ? 32 : count) / 2));
            const order = set.length ? $p('prDrillOrder').value : 'mix';
            // in turn: whole rounds of the chords as typed
            const picks = PL.drillChords(set.length ? set : T.EASY_CHORDS, order === 'order' && !endless ? Math.ceil(n / set.length) * set.length : n, order);
            const barList = [];
            for (const c of picks) {
              barList.push({ chords: ['N.C.'], pattern: 'D', label: 'form', target: c });
              barList.push({ chords: [c], pattern: 'D', label: 'strum', target: c });
            }
            return { kind: 'chords', pattern: 'D', beats: 4, barList, endless, drill: true };
          }
          if (mode === 'noodle') return prNoodleExercise(endless ? 32 : count, endless);
          // strum (and the rhythm ladder)
          let pattern = $p('prStrum').value;
          $p('prStrumOwnRow').hidden = pattern !== 'own';
          if (pattern === 'own') pattern = $p('prStrumOwn').value.trim() || 'D-DU-UDU';
          const list = chordList($p('prChords').value);
          const chords = list.length ? list : T.EASY_CHORDS;
          const dynamics = $p('prDynamics').checked;
          const barList = [];
          const patternB = $p('prStrumB').value;   // 4.99.5: Strum switch
          if ($p('prStrumSteps').checked && pattern !== 'ladder') {
            // 4.99.5: Learn a strum: listen, muted, one chord, the changes; round again if it keeps going
            const rounds = endless ? 1 : Math.max(1, Math.round(count / 18));
            for (let r = 0; r < rounds; r += 1) barList.push(...PL.strumStepBars(pattern, chords));
            return { kind: 'chords', pattern, beats: strumBeats(pattern), barList, endless, steps: true };
          }
          if (patternB && pattern !== 'ladder' && strumBeats(patternB) === strumBeats(pattern)) {
            const n = endless ? 32 : Math.max(4, Math.ceil(count / 4) * 4);
            barList.push(...PL.switchBars(pattern, patternB, chords, n));
            if (dynamics) barList.forEach((b, i) => { b.level = Math.floor(i / 2) % 2 ? 'loud' : 'soft'; });
            return { kind: 'chords', pattern, beats: strumBeats(pattern), barList, endless };
          }
          if (pattern === 'ladder') {
            const rounds = endless ? 4 : Math.max(1, Math.ceil(count / (PL.LADDER.length * 2)));
            for (let r = 0; r < rounds; r += 1) {
              for (const step of PL.LADDER) for (let b = 0; b < 2; b += 1) barList.push({ chords: [chords[barList.length % chords.length]], pattern: step.pattern, label: step.name });
            }
          } else {
            const n = endless ? 32 : count;
            for (let i = 0; i < n; i += 1) barList.push({ chords: [chords[i % chords.length]], pattern });
          }
          if (dynamics) barList.forEach((b, i) => { b.level = Math.floor(i / 2) % 2 ? 'loud' : 'soft'; });
          return { kind: 'chords', pattern: barList[0].pattern, beats: strumBeats(barList[0].pattern), barList, endless };
        }

        function prSpiderExercise(rounds) {
          const tuning = prTuning();
          const names = F.stringNames(tuning);
          const id = $p('prSpider').value || '1234';
          const opts = { patternId: id, strings: tuning.length, startFret: Number($p('prStartFret').value), rounds, upAndBack: $p('prUpBack').checked, moveUp: $p('prMoveUp').checked, moveDown: $p('prStretch').checked, hop: $p('prHop').checked };
          const notes = F.spiderNotes(opts);
          let tip = F.PATTERNS.find((p) => p.id === id)?.tip || '';
          if (opts.hop) tip = 'String hopping: the picking hand jumps over a string with every note. Look at the arrow on the right, and keep the fretting fingers close to the strings.';
          if (opts.moveDown) tip = 'Stretching: up the neck the frets are close together; each round comes a fret lower, so the stretch grows a little at a time. Never force it: if it hurts, stop at that fret.';
          return { kind: 'notes', notes, names, tuning, beats: 4, key: JSON.stringify(opts) + tuning.join(','), tip };
        }
        function prNotesExercise(rounds) {
          const tuning = prTuning();
          const names = F.stringNames(tuning);
          const kind = $p('prNotesKind').value;
          let notes = [];
          let tip = '';
          if (kind === 'scale') {
            notes = NL.scaleNotes({ root: $p('prScaleRoot').value, scale: $p('prScale').value, tuning, position: Number($p('prScalePos').value), rounds, upAndBack: $p('prScaleBack').checked, seq: Number($p('prSeq').value) });
            tip = 'One finger per fret in the box: say the note names as you play them. Keep the notes clear and even.';
          } else if (kind === 'picking') {
            const chords = chordList($p('prPickChords').value).map((name) => {
              const def = window.ukemusic.chordDefinition(prLibrary(), name);
              if (!def) return null;
              const base = Math.max(1, Number(def.base_fret) || 1);
              return { name, frets: def.frets.map((f) => (typeof f === 'number' && f > 0 ? f + base - 1 : f)), fingers: def.fingers || [] };
            }).filter(Boolean);
            notes = chords.length ? NL.pickingNotes({ chords, patternId: $p('prPickPattern').value, rounds, strings: tuning.length }) : [];
            tip = 'Hold the whole chord down with the left hand; the right hand picks one string at a time. Thumb (p) for the G string, index (i) C, middle (m) E, ring (a) A.';
          } else if (kind === 'single') {
            notes = NL.singleStringNotes({ strings: tuning.length, rounds });
            tip = 'Index and middle take turns (i m i m), plucking up into the palm. Keep the other fingers resting lightly.';
          } else if (kind === 'alternate') {
            notes = NL.alternatingNotes({ strings: tuning.length, rounds });
            tip = 'Index on one string, middle on the next: walk across the strings and back without looking.';
          } else if (kind === 'melody') {
            notes = NL.melodyNotes({ id: $p('prMelody').value, tuning, rounds });
            tip = 'One finger per fret: index on fret 1, middle on 2, ring on 3. Hum along: it helps your ear and your timing.';
          } else if (kind === 'ear') {
            const earKey = [$p('prScaleRoot').value, $p('prEarLength').value, tuning.join(',')].join('|');
            if (!pr.earCache || pr.earCache.key !== earKey) pr.earCache = { key: earKey, notes: NL.callResponseNotes({ root: $p('prScaleRoot').value, scale: 'majorPent', tuning, phrases: 1, length: Number($p('prEarLength').value) }) };
            notes = pr.earCache.notes;
            tip = 'Listen to the phrase (the fretboard hides it), play it back in the gap, then see and hear the answer. It always starts on the key note.';
          }
          const key = [kind, $p('prScaleRoot').value, $p('prScale').value, $p('prScalePos').value, $p('prSeq').value, $p('prPickPattern').value, $p('prPickChords').value, $p('prMelody').value, rounds, tuning.join(',')].join('|');
          return { kind: 'notes', notes, names, tuning, beats: 4, key, tip, ear: kind === 'ear', noLeftHand: kind === 'single' || kind === 'alternate' };
        }

        // Noodling: a backing (chord loop) with the notes that fit shown on the fretboard
        function prNoodleExercise(count, endless) {
          const key = $p('prNoodleKey').value;
          const backing = $p('prNoodleBacking').value;
          let chords;
          if (backing === 'blues') chords = T.bluesChart({ key: T.BLUES_KEYS[key] ? key : 'C', sevenths: true });
          else if (backing === 'drone') chords = [key];
          else chords = PL.progressionChords(backing, key);
          const pattern = $p('prNoodleStrum').value;
          const n = endless ? 32 : Math.max(count, chords.length);
          const qa = $p('prNoodleQA').checked;
          const rhythm = $p('prNoodleRhythm').checked;
          const barList = Array.from({ length: n }, (_, i) => ({
            chords: [chords[i % chords.length]],
            pattern,
            label: qa ? (Math.floor(i / 2) % 2 ? 'answer' : 'question') : null,
            idea: rhythm ? PL.RHYTHM_IDEAS[Math.floor(i / 2) % PL.RHYTHM_IDEAS.length] : null
          }));
          return { kind: 'chords', noodle: true, pattern, beats: strumBeats(pattern), barList, endless, key, set: $p('prNoodleNotes').value, qa, chords, backing };
        }

        // ── Before starting: show the first chords / the first note and the tips ──
        function prPreview() {
          if (player && player.playing && pr.schedule) return;
          if (pr.mode === 'oneminute' && pr.oneMinute && pr.oneMinute.running) return;
          const ex = prExercise();
          pr.ex = ex;
          pr.shown = {};
          pr.memo = pr.exDef?.memory ? prMemoryInfo() : null; // 4.61: before Start, just the numbers
          pr.memoryHide = true;
          if (ex.kind === 'notes') {
            pr.lastNote = null;
            pr.tabRound = null;
            if (ex.notes.length) prDrawSpider(ex, -1);
            prDrawBeats(4, -1);
            $p('prWhere').textContent = ex.notes.length ? 'Press Start, or Show me to watch and hear one slow round first.' : 'Nothing to play: check the chords.';
            prTips(ex);
            return;
          }
          if (ex.kind === 'metro') {
            prDrawBeats(ex.beats, -1);
            $p('prBigMain').textContent = `${prTempo()}`;
            $p('prBigSub').textContent = 'beats per minute · press Start';
            $p('prScores').replaceChildren();
            $p('prWhere').textContent = '';
            prTips(ex);
            return;
          }
          if (ex.kind === 'oneminute') {
            prShowChords(ex, ex.from, ex.to);
            $p('prHeard').hidden = true; $p('prAdvice').hidden = true;
            $p('prBigMain').textContent = '1:00';
            $p('prBigSub').textContent = $p('prListen').checked
              ? `${ex.from} → ${ex.to}: press Start, then strum each chord. The app hears which chord it is and counts the changes.`
              : `${ex.from} → ${ex.to}: press Start, then strum once on each chord and count the changes in your head.`;
            $p('prCount').disabled = true;
            prListenShow();
            prDrawScores(ex);
            $p('prWhere').textContent = '';
            prTips(ex);
            return;
          }
          const first = ex.barList[0];
          if (ex.noodle) {
            prDrawNoodle(ex, first.chords[0], null);
            $p('prFingerNow').textContent = `Backing: ${ex.chords.join(' ')} · play any of the dots`;
          } else {
            prShowChords(ex, ex.drill ? first.target : first.chords[0], ex.drill ? '' : (first.chords[1] || ex.barList[1]?.chords[0] || ''));
          }
          pr.stepsKey = null;
          prDrawSteps(first.pattern, ex.beats, 1, -1);
          prDrawBeats(ex.beats, -1);
          $p('prWhere').textContent = 'Press Start.';
          prGrid(ex, -1);
          prTips(ex);
        }

        function prTips(ex) {
          const tips = [];
          const mode = pr.mode;
          if (mode === 'change' || mode === 'oneminute') {
            for (const t of T.changeTips(ex.from, ex.to, prLibrary(), prInstrument())) tips.push(t);
            const partners = T.partnersFor(ex.to).filter((c) => window.ukemusic.chordDefinition(prLibrary(), c));
            $p('prPartners').replaceChildren(...partners.map((c) => {
              const b = document.createElement('button');
              b.type = 'button';
              b.textContent = `from ${c}`;
              b.addEventListener('click', () => { prChordSelects($p('prFromRoot'), $p('prFromType'), c); prChanged(); });
              return b;
            }));
            if (!window.ukemusic.chordDefinition(prLibrary(), ex.to)) tips.unshift(`There's no ${ex.to} shape for this instrument: choose another chord.`);
            if (mode === 'oneminute') tips.push('Clean means every string rings: check before you count it. Try the same pair every day and watch the score climb.');
          }
          if (mode === 'blues' && $p('prShuffle').checked) tips.push('Shuffle: on beats 2 and 4, add the finger shown on the second diagram (two frets above the note it replaces), then lift it again.');
          if (ex.kind === 'notes') {
            if (ex.tip) tips.push(ex.tip);
            if (!ex.ear && $p('prSound').value === 'demo') tips.push('Sound: the notes play on the first round so you can hear it; on the next you play them yourself to the click, and so on.');
          }
          if (mode === 'strum') {
            tips.push('Keep your hand moving down and up all the time, like the arrows: only touch the strings on the strokes shown. A dot is a miss.');
            if ($p('prStrum').value === 'ladder') tips.push('The ladder: the hand moves faster each step but stays relaxed. Count out loud.');
            if ($p('prDynamics').checked) tips.push('Soft bars: brush the strings lightly near the neck. Loud bars: more arm, not a tighter grip.');
          }
          if (mode === 'drill') tips.push('In the silent bar, put the shape down; strum once on the next bar and listen: every string should ring. Lift off completely before the next one.');
          if (mode === 'metronome') tips.push('Play anything: a strum, a scale, a song. Aim to land exactly on the click, so it seems to disappear.');
          if (ex.noodle) {
            tips.push('Any dot fits the backing. The big orange dots are the chord\'s own notes: landing on one when the chord changes sounds strong. The key note has a ring.');
            if (ex.qa) tips.push('Question and answer: two bars the app plays a short phrase (lit on the fretboard); the next two bars are yours. Answer with something similar but different.');
            if ($p('prNoodleRhythm').checked) tips.push('Rhythm ideas: ta is one beat, ti-ti two half beats, ta-a two beats. Keep to a few notes and play with the rhythm.');
            if (pr.exDef && pr.exDef.create) tips.push('Found something you like? Save as a new song, then write it in the tab block, so you won\'t forget it.');
          }
          $p('prTips').innerHTML = tips.map((t) => `<p>${escapeHtmlText(t)}</p>`).join('');
        }

        // ── Chord display ──
        // ── 4.61: Progressions from memory: the key and the numbers; the chords show later ──
        function prMemoryInfo() {
          const id = $p('prProgression').value;
          const prog = PL.PROGRESSIONS.find((p) => p.id === id);
          if (!prog) return null;
          const key = $p('prProgKey').value;
          const chords = PL.progressionChords(id, key);
          const numerals = prog.name.split(' ')[0].split('–');
          const names = {};
          chords.forEach((c, i) => { names[c] = numerals[i] || '?'; });
          const reveal = Number($p('prMemoryReveal').value);
          const keyLabel = prog.minor ? `${window.ukemusic.keyCharts.relativeMinor(key).replace(/m$/, '')} minor` : `${key} major`;
          return { names, numerals, keyLabel, hideBars: reveal ? reveal * chords.length : Infinity };
        }
        // Each Start: a progression and a key you haven't just had, for your instrument
        function prMemoryPick() {
          if (!$p('prMemoryNew').checked) return;
          const progs = PL.PROGRESSIONS.filter((p) => $p('prMemoryMinor').checked || !p.minor);
          const keys = window.ukemusic.keyCharts.chartKeys(prInstrument());
          const last = `${$p('prProgression').value}|${$p('prProgKey').value}`;
          let pick;
          for (let tries = 0; tries < 20; tries += 1) {
            pick = [progs[Math.floor(Math.random() * progs.length)].id, keys[Math.floor(Math.random() * keys.length)]];
            if (pick.join('|') !== last) break;
          }
          $p('prProgression').value = pick[0];
          if (![...$p('prProgKey').options].some((o) => o.value === pick[1])) $p('prProgKey').appendChild(new Option(pick[1], pick[1]));
          $p('prProgKey').value = pick[1];
          $p('prChords').value = PL.progressionChords(pick[0], pick[1]).join(' ');
        }
        function prShowChords(ex, nowName, nextName, { caption = null } = {}) {
          const memo = pr.exDef?.memory && pr.memoryHide !== false ? pr.memo : null;
          if (memo) {
            const numeral = (name) => (name ? memo.names[name] || '?' : '');
            const cap = `In ${memo.keyLabel}: ${memo.numerals.join(' – ')}`;
            if (pr.shown.now !== `?${nowName}`) {
              pr.shown.now = `?${nowName}`;
              $p('prNowCaption').textContent = cap;
              $p('prNowName').textContent = numeral(nowName) || '–';
              $p('prNowDiagram').innerHTML = nowName ? `${prBlankDiagram()}<div class="pr-memory-q" aria-label="Find this chord">?</div>` : prBlankDiagram();   // 5.10.1: in a diagram's room
              $p('prNowNote').textContent = '';
            }
            if (pr.shown.next !== `?${nextName}`) {
              pr.shown.next = `?${nextName}`;
              $p('prNextName').textContent = numeral(nextName) || '–';
              $p('prNextDiagram').innerHTML = prBlankDiagram();
            }
            return;
          }
          if (pr.exDef?.memory && pr.shown.now?.startsWith('?')) $p('prNowCaption').textContent = 'Now';
          const now = nowName || '';
          const next = nextName || '';
          if (caption !== null) $p('prNowCaption').textContent = caption;
          if (pr.shown.now !== now) {
            pr.shown.now = now;
            $p('prNowName').textContent = now || '–';
            const shape = ex.shapes && ex.shapes[now];
            if (shape) {
              $p('prNowDiagram').innerHTML = `<div>${prDiagram(now)}</div><div class="pr-shuffle">${prDiagram(`${now} +`, shape.frets, shape.fingers, { named: true })}</div>`;
              const names = (window.ukemusic.instrument(prInstrument()).strings || []).map((m) => NOTE_NAMES[m % 12]);
              const fingerName = { 1: 'first', 2: 'second', 3: 'third', 4: 'little' }[shape.finger] || 'another';
              $p('prNowNote').textContent = `Beats 2 and 4: add your ${fingerName} finger on the ${names[shape.string] || ''} string, fret ${shape.to} (finger ${shape.finger} on the second diagram).`;
            } else {
              $p('prNowDiagram').innerHTML = now && now !== 'N.C.' ? prDiagram(now) : prBlankDiagram();
              $p('prNowNote').textContent = ex.shapes && pr.mode === 'blues' && $p('prShuffle').checked ? 'No shuffle shape for this chord: play it as it is.' : '';
            }
          }
          if (pr.shown.next !== next) {
            pr.shown.next = next;
            $p('prNextName').textContent = next || '–';
            $p('prNextDiagram').innerHTML = next && next !== 'N.C.' ? prDiagram(next) : prBlankDiagram();
          }
        }
        function prDrawSteps(pattern, beats, share, lit) {
          const steps = stripSteps(pattern, beats);
          const shown = steps.slice(0, Math.max(1, Math.round(steps.length * share)));
          const key = `${pattern}|${shown.length}`;
          if (pr.stepsKey !== key) {
            pr.stepsKey = key;
            $p('prSteps').replaceChildren(...shown.map((s) => {
              const cell = document.createElement('span');
              cell.className = `k-step${s.accent ? ' accent' : ''}${s.stroke === '-' ? ' rest' : ''}`;
              cell.innerHTML = `<span class="sym">${window.UkeStrumSymbols ? window.UkeStrumSymbols.symbol(s.stroke) : s.stroke}</span><span class="num">${s.num || ''}</span>`;   // 4.99.16: ⇣ for palm-muted too
              return cell;
            }));
          }
          [...$p('prSteps').children].forEach((c, i) => c.classList.toggle('on', i === lit));
        }
        function prDrawBeats(beats, lit) {
          if ($p('prBeats').children.length !== beats) {
            $p('prBeats').replaceChildren(...Array.from({ length: beats }, (_, i) => {
              const dot = document.createElement('span');
              if (i === 0) dot.className = 'one';
              return dot;
            }));
          }
          [...$p('prBeats').children].forEach((d, i) => d.classList.toggle('on', i === lit));
        }
        function prGrid(ex, lit) {
          const grid = $p('prGrid');
          grid.hidden = pr.mode !== 'blues';
          if (grid.hidden) return;
          if (grid.dataset.key !== ex.chart.join(' ')) {
            grid.dataset.key = ex.chart.join(' ');
            grid.replaceChildren(...ex.chart.map((c) => { const s = document.createElement('span'); s.textContent = c; return s; }));
          }
          [...grid.children].forEach((c, i) => c.classList.toggle('on', i === lit));
        }

        // ── The fretboard (note trainers and noodling) ──
        const SVGNS = 'http://www.w3.org/2000/svg';
        const svgEl = (tag, attrs = {}, parent = null) => {
          const el = document.createElementNS(SVGNS, tag);
          for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
          if (parent) parent.appendChild(el);
          return el;
        };
        // Drawn once per exercise; the hand box, the finger dots and the arrow move on it
        function prFretboard(ex) {
          const strings = ex.tuning.length;
          const maxFret = ex.notes && ex.notes.length ? Math.max(...ex.notes.map((n) => n.fret)) : 7;
          const frets = Math.max(8, maxFret + 1);
          const left = $p('prLeftHanded').checked;
          const key = `${strings}:${frets}:${ex.names.join('')}:${ex.noodle ? 'n' : 'x'}:${left}`;
          if (pr.fret && pr.fret.key === key) return pr.fret;
          const W = 70;
          const X0 = 84;
          const Y0 = 132;   // room above the board for the hand
          const H = 34;
          const width = X0 + frets * W + 130;   // room on the right for the plucking hand
          const height = Y0 + (strings - 1) * H + 40;
          const svg = svgEl('svg', { viewBox: `0 0 ${width} ${height}`, role: 'img', 'aria-label': 'Fretboard' });
          svgEl('rect', { class: 'board', x: X0, y: Y0 - 14, width: frets * W, height: (strings - 1) * H + 28, rx: 4 }, svg);
          const yOf = (string) => Y0 + (strings - 1 - string) * H;   // highest string on top, as in tab
          const xOf = (fret) => (fret === 0 ? X0 - 22 : X0 + (fret - 0.5) * W);   // open strings just left of the nut
          for (const f of [3, 5, 7, 10, 12]) if (f <= frets) svgEl('circle', { class: 'inlay', cx: xOf(f), cy: Y0 + ((strings - 1) * H) / 2, r: 8 }, svg);
          for (let f = 1; f <= frets; f += 1) {
            svgEl('line', { class: 'fretwire', x1: X0 + f * W, y1: Y0 - 14, x2: X0 + f * W, y2: yOf(0) + 14 }, svg);
            const num = svgEl('text', { class: 'fretnum', x: xOf(f), y: height - 6 }, svg);
            num.textContent = f;
          }
          svgEl('line', { class: 'nut', x1: X0, y1: Y0 - 14, x2: X0, y2: yOf(0) + 14 }, svg);
          const plucks = [];
          for (let s = 0; s < strings; s += 1) {
            svgEl('line', { class: 'string', x1: X0 - 36, y1: yOf(s), x2: X0 + frets * W, y2: yOf(s), 'stroke-width': 1.4 + s * 0.15 }, svg);
            plucks.push(svgEl('line', { class: 'pluck', x1: X0 - 36, y1: yOf(s), x2: X0 + frets * W, y2: yOf(s) }, svg));
            const name = svgEl('text', { class: 'strname', x: X0 - 44, y: yOf(s) }, svg);
            name.textContent = ex.names[s];
          }
          const safe = svgEl('g', { class: 'safe-layer' }, svg);
          // The fretting hand, seen from the front as in tab: the fingers come over the edge of
          // the neck from above. The whole hand slides when the position moves up the neck;
          // each finger reaches down to its string when it's in use, and hovers when it isn't.
          const hand = svgEl('g', { class: 'hand' }, svg);
          svgEl('rect', { class: 'box', x: X0 + 3, y: Y0 - 18, width: 4 * W - 6, height: (strings - 1) * H + 34, rx: 10 }, hand);
          const knuckleY = Y0 - 62;
          svgEl('path', { class: 'palm', d: `M ${X0 + 4} ${knuckleY - 6} Q ${X0 + 2 * W} ${knuckleY - 40} ${X0 + 4 * W - 4} ${knuckleY - 6} L ${X0 + 4 * W - 4} ${knuckleY - 40} Q ${X0 + 2 * W} ${knuckleY - 76} ${X0 + 4} ${knuckleY - 40} Z` }, hand);
          const fingerEls = [];
          for (let f = 1; f <= 4; f += 1) {
            const x = X0 + (f - 0.5) * W;
            const finger = svgEl('path', { class: 'finger' }, hand);
            finger.style.d = `path("M ${x} ${knuckleY} L ${x} ${Y0 - 24}")`;
            svgEl('circle', { class: 'knuckle', cx: x, cy: knuckleY, r: 12 }, hand);
            const t = svgEl('text', { class: 'knuckle-num', x, y: knuckleY + 1 }, hand);
            t.textContent = `${f}`;
            fingerEls.push({ el: finger, x });
          }
          // The plucking hand, on the right: points at the string to pluck
          const pluckX = X0 + frets * W + 14;
          const picker = svgEl('g', { class: 'picker' }, svg);
          svgEl('path', { class: 'pick-arrow', d: `M ${pluckX} 0 l 16 -10 l 0 6 l 26 0 l 0 8 l -26 0 l 0 6 z` }, picker);
          const pickText = svgEl('text', { class: 'pick-text', x: pluckX + 48, y: 1 }, picker);
          pickText.textContent = 'pluck';
          const makeDot = (cls) => {
            const outer = svgEl('g', {}, svg);
            const inner = svgEl('g', { class: `dot ${cls}` }, outer);
            svgEl('circle', { cx: 0, cy: 0, r: 14 }, inner);
            const t = svgEl('text', { x: 0, y: 1 }, inner);
            return { outer, inner, text: t };
          };
          const held = Array.from({ length: Math.max(6, strings) }, () => makeDot('held'));
          const next = makeDot('next');
          const now = makeDot('now');
          if (left) {
            const drawing = svgEl('g', { transform: `translate(${width} 0) scale(-1 1)` }, svg);
            for (const child of [...svg.children]) if (child !== drawing) drawing.appendChild(child);
            for (const text of drawing.querySelectorAll('text')) {
              const x = Number(text.getAttribute('x')) || 0;
              text.setAttribute('transform', `translate(${2 * x} 0) scale(-1 1)`);
            }
          }
          $p('prFret').replaceChildren(svg);
          pr.noodleKey = null;
          pr.fret = { svg, width, height, key, left, xOf, yOf, W, X0, Y0, hand, held, next, now, plucks, fingerEls, knuckleY, picker, pickText, safe };
          return pr.fret;
        }
        function prPlace(dot, note, fb, label = null) {
          if (!note) {
            dot.outer.setAttribute('visibility', 'hidden');
            return;
          }
          dot.outer.setAttribute('visibility', 'visible');
          dot.outer.setAttribute('transform', `translate(${fb.xOf(note.fret)} ${fb.yOf(note.string)})`);
          dot.text.textContent = label !== null ? label : (note.fret === 0 ? '0' : (note.finger || ''));
          dot.inner.classList.toggle('open', note.fret === 0);
        }
        function prFlash(fb, string) {
          const line = fb.plucks[string];
          if (!line) return;
          line.classList.remove('on');
          void line.getBBox();
          line.classList.add('on');
        }
        /** Show note i (and the next one); i = -1: before the start */
        function prDrawSpider(ex, i, { sounding = false, handAway = false } = {}) {
          const fb = prFretboard(ex);
          const note = ex.notes[Math.max(0, i)];
          const next = ex.notes[i + 1];
          if (!note) return;
          const withShape = Boolean(note.shape);
          const hidden = Boolean(note.hidden);
          fb.hand.style.display = withShape || ex.noLeftHand || handAway ? 'none' : '';
          // 5.1: after the count-in the hand picture goes; 5.10: its room above the board stays, so the board doesn't move
          fb.hand.style.transform = `translateX(${(Math.max(1, note.position) - 1) * fb.W}px)`;
          // what's held down: the chord shape (picking), or fingers still down on this string
          let held = [];
          if (withShape) {
            note.shape.forEach((fret, string) => {
              if (typeof fret === 'number' && fret > 0) held.push({ string, fret, finger: (note.shapeFingers && note.shapeFingers[string]) || '' });
            });
            held = held.filter((h) => !(i >= 0 && h.string === note.string));
          } else if (i >= 0 && !hidden) {
            for (let k = i - 1; k >= 0 && held.length < 3; k -= 1) {
              const n = ex.notes[k];
              if (n.string !== note.string || n.round !== note.round || n.back !== note.back) break;
              if (n.fret > 0 && n.fret < note.fret) held.push(n);
            }
          }
          fb.held.forEach((dot, k) => prPlace(dot, held[k], fb, held[k] ? String(held[k].finger || '') : null));
          if (!withShape) {
            const down = new Map();
            if (i >= 0 && !hidden && note.fret > 0) down.set(note.finger, note.string);
            for (const n of held) down.set(n.finger, n.string);
            fb.fingerEls.forEach(({ el, x }, k) => {
              const string = down.get(k + 1);
              const tip = string === undefined ? fb.Y0 - 24 : fb.yOf(string);
              el.style.d = `path("M ${x} ${fb.knuckleY} L ${x} ${tip}")`;
              el.classList.toggle('pressing', k + 1 === note.finger && i >= 0 && note.fret > 0);
            });
          }
          // the right hand points at the string to pluck
          const target = i >= 0 ? note : ex.notes[0];
          fb.picker.style.transform = `translateY(${fb.yOf(target.string)}px)`;
          fb.pickText.textContent = hidden ? 'listen' : `${target.rh ? `${target.rh} · ` : 'pluck '}${ex.names[target.string]}`;
          fb.picker.classList.toggle('waiting', i < 0);
          fb.picker.style.display = hidden ? 'none' : '';
          prPlace(fb.next, hidden || (next && next.hidden) ? null : (i >= 0 ? next : ex.notes[0]), fb);
          prPlace(fb.now, i >= 0 && !hidden ? note : null, fb);
          if (i >= 0 && pr.lastNote !== i) {
            pr.lastNote = i;
            fb.now.inner.classList.remove('now');
            void fb.now.inner.getBBox();
            fb.now.inner.classList.add('now');
            if (sounding && !hidden) prFlash(fb, note.string);
          }
          const first = ex.notes[0];
          const describe = (n) => {
            if (n.hidden) return n.phase === 'you' ? 'Your turn: play it back' : 'Listen…';
            const parts = [F.describeNote(n, ex.names)];
            if (n.chord) parts.unshift(`${n.chord} chord`);
            parts.push(`pluck the ${ex.names[n.string]} string${n.rh ? ` with your ${NL.FINGER_WORDS[n.rh]}` : ''}`);
            return parts.join(' · ');
          };
          $p('prFingerNow').textContent = i >= 0 ? describe(note) : `Start: ${describe(first)}`;
          // the tab: this round, the current note lit
          const round = note.round;
          if (pr.tabRound !== `${ex.key}:${round}`) {
            pr.tabRound = `${ex.key}:${round}`;
            const firstIndex = ex.notes.findIndex((n) => n.round === round);
            const roundNotes = ex.notes.filter((n) => n.round === round && !n.together);
            const tab = F.spiderTab(roundNotes, ex.names);
            pr.tabFirst = firstIndex;
            pr.tabMap = [];
            let k = -1;
            ex.notes.forEach((n, idx) => {
              if (n.round !== round) return;
              if (!n.together) k += 1;
              pr.tabMap[idx - firstIndex] = k;
            });
            const pre = $p('prTab');
            pre.textContent = '';
            const rows = tab.text.split('\n');
            const byRow = rows.map(() => []);
            tab.cells.forEach((c, n) => byRow[c.row].push({ ...c, n }));
            pr.tabCells = [];
            rows.forEach((rowText, r) => {
              if (r) pre.appendChild(document.createTextNode('\n'));
              let at = 0;
              for (const c of byRow[r]) {
                pre.appendChild(document.createTextNode(rowText.slice(at, c.col)));
                const span = document.createElement('span');
                span.className = 'cell';
                span.textContent = rowText.slice(c.col, c.col + c.len);
                pre.appendChild(span);
                pr.tabCells[c.n] = span;
                at = c.col + c.len;
              }
              pre.appendChild(document.createTextNode(rowText.slice(at)));
            });
          }
          const local = i >= 0 ? pr.tabMap[i - pr.tabFirst] : -1;
          (pr.tabCells || []).forEach((span, k) => {
            span.classList.toggle('on', k === local);
            span.classList.toggle('done', i >= 0 && k < local);
          });
          const on = pr.tabCells && pr.tabCells[local];
          if (on) {
            const pre = $p('prTab');
            const left = on.offsetLeft - pre.clientWidth / 2;
            if (Math.abs(pre.scrollLeft - left) > pre.clientWidth / 3) pre.scrollLeft = Math.max(0, left);
          }
        }

        // Noodling: the notes that fit, the chord's own notes bigger, the key note ringed
        function prDrawNoodle(ex, chord, playing) {
          const tuning = prTuning();
          const fb = prFretboard({ ...ex, tuning, names: F.stringNames(tuning), notes: [] });
          fb.hand.style.display = 'none';
          if (fb.top !== fb.Y0 - 34) { fb.top = fb.Y0 - 34; fb.svg.setAttribute('viewBox', `0 ${fb.top} ${fb.width} ${fb.height - fb.top}`); } // 5.1: no hand here, so no room for one
          fb.picker.style.display = playing ? '' : 'none';
          const key = `${ex.key}|${ex.set}|${chord}`;
          if (pr.noodleKey !== key) {
            pr.noodleKey = key;
            const dots = PL.safeNotes({ key: ex.key, set: ex.set, tuning, frets: 7, chord });
            const tones = PL.chordTones(chord);
            fb.safe.replaceChildren();
            for (const d of dots) {
              const tone = tones.includes(d.pc);
              const g = svgEl('g', { class: `safe${tone ? ' tone' : ''}${d.root ? ' root' : ''}`, transform: `translate(${fb.xOf(d.fret)} ${fb.yOf(d.string)})` }, fb.safe);
              svgEl('circle', { cx: 0, cy: 0, r: tone ? 13 : 9 }, g);
              const t = svgEl('text', { x: 0, y: 1 }, g);
              if (fb.left) t.setAttribute('transform', 'scale(-1 1)');
              t.textContent = NOTE_NAMES[d.pc];
            }
          }
          fb.held.forEach((dot) => prPlace(dot, null, fb));
          prPlace(fb.next, null, fb);
          prPlace(fb.now, playing, fb, playing ? NOTE_NAMES[(tuning[playing.string] + playing.fret) % 12] : null);
          if (playing) {
            fb.picker.style.transform = `translateY(${fb.yOf(playing.string)}px)`;
            fb.pickText.textContent = `listen · ${F.stringNames(tuning)[playing.string]}`;
          }
        }
        function prNoodleSave() {
          const ex = prExercise();
          const tuning = prTuning();
          const text = PL.melodySongText({ chords: ex.chords, pattern: ex.pattern, names: F.stringNames(tuning) });
          closePractice();
          confirmLoseChanges().then((okay) => {
            if (!okay) return;
            useScratchDocument(text, { suggestedTitle: `My melody in ${ex.key}`, markSaved: false });
            setStatusMessage('A new song with the backing chords and an empty tab block: write your melody in it, then Save.');
          });
        }

        // ── Playing ──
        function prSound() {
          const instrument = prInstrument();
          player.setSound(soundFor(instrument));
          player.setVolume(Number($p('prVolume').value) / 100);
        }
        async function prStart({ fromBar = 0, fromNote = 0, demo = false, countIn = $p('prCountIn').checked } = {}) {
          if (!player) return;
          if (pr.mode === 'oneminute') return;
          // 5.4: Changes on the beat with the microphone: the timing check comes first, once a device
          if (!demo && prNeedsTiming() && $p('prListen').checked && !prDelay() && !pr.delaySkipped) { prDelayShow(true); return; }
          if (pr.mode === 'notes' && $p('prNotesKind').value === 'ear' && !pr.earRepeat) pr.earCache = null;
          prSaveSettings();
          if (player.playing) {
            pr.stopping = true;
            player.stop();
          }
          state.userStopped = true;
          if (pr.exDef?.memory && fromBar === 0 && !demo) { prMemoryPick(); prSaveSettings(); }
          pr.memo = pr.exDef?.memory ? prMemoryInfo() : null;
          pr.memoryHide = Boolean(pr.memo && !demo);
          let ex = prExercise();
          if (demo && ex.kind === 'notes') {
            const firstRound = ex.notes[0] ? ex.notes[0].round : 0;
            const notes = ex.notes.filter((n) => n.round === firstRound).map((n) => ({ ...n, audible: true, hidden: false }));
            ex = { ...ex, notes, demo: true };
          }
          if (pr.mode === 'change' && !window.ukemusic.chordDefinition(prLibrary(), ex.to)) {
            prTips(ex);
            return;
          }
          if (ex.kind === 'notes' && !ex.notes.length) return;
          pr.ex = ex;
          const instrument = prInstrument();
          let schedule;
          if (ex.kind === 'metro') {
            pr.from = 0;
            schedule = PL.metronomeSchedule({ tempo: prTempo(), beats: ex.beats, bars: 64, sub: Number($p('prMetroSub').value) || 1, accent: $p('prMetroAccent').checked });
          } else if (ex.kind === 'notes') {
            pr.from = Math.min(fromNote, ex.notes.length - 1);
            pr.lastNote = null;
            schedule = F.spiderSchedule(ex.notes.slice(pr.from), {
              tuning: ex.tuning,
              tempo: demo ? Math.min(prTempo(), 70) : prTempo(),
              notesPerBeat: demo ? 1 : Number($p('prPerBeat').value),
              sound: demo ? 'notes' : (ex.ear ? 'notes' : $p('prSound').value),
              click: $p('prClick').checked,
              countIn
            });
          } else if (ex.passage) {
            pr.from = 0;   // a passage plays from its top
            schedule = prPassageSchedule(ex.passage, { countIn }).schedule;
            if ($p('prClick').checked) schedule = { ...schedule, events: T.addClicks(schedule) };
          } else {
            pr.from = fromBar;
            const text = PL.planText(ex.barList.slice(fromBar));
            const ir = window.ukemusic.parseSong(text, { useDelimiters: false });
            schedule = window.ukemusic.buildSchedule(ir, { library: prLibrary(), instrument, tempo: prTempo(), beatsPerBar: ex.beats, countIn, swing: state.config?.playback?.swing || 'auto' });
            if (Object.keys(ex.shapes || {}).length) schedule = { ...schedule, events: T.applyShuffle(schedule, ex.shapes, instrument) };
            const levels = ex.barList.slice(fromBar).map((b) => b.level || null);
            if (levels.some(Boolean)) schedule = { ...schedule, events: PL.applyDynamics(schedule, levels) };
            if (ex.noodle && ex.qa) schedule = prAddQuestions(schedule, ex, fromBar);
            if ($p('prClick').checked) schedule = { ...schedule, events: T.addClicks(schedule) };
            if (pr.exId === 'change-beat' && $p('prClick').checked && !$p('prClickOne').checked) schedule = { ...schedule, events: T.dropDownbeatClicks(schedule) };   // 5.3
          }
          // 5.5: listening to your strum: the app plays the click (and the Listen bars of Learn a strum), not the strum
          pr.rhythmOn = !demo && prHearsRhythm();
          if (pr.rhythmOn) schedule = prRhythmSchedule(schedule, ex, fromBar);
          pr.schedule = schedule;
          pr.stopping = false;
          prSound();
          $p('prStart').disabled = true;
          $p('prStop').disabled = false;
          prTips(ex);
          if (!demo) {
            prSessionPause(); prSessionStart();
            pr.progress = PP.markStarted(pr.progress, pr.exId); prSaveProgress();
            pr.playedTempo = prTempo(); pr.playedContext = prContext();
            pr.cleanReady = false; $p('prClean').disabled = true;
            const steps = ex.kind === 'notes' ? ex.notes.filter((n) => n.round === ex.notes[0]?.round).length : 16;
            pr.cleanAfter = schedule.countInDuration + (ex.kind === 'notes' ? steps * schedule.step : 16 * 60 / prTempo());
            if (ex.passage) pr.cleanAfter = Math.max(0, schedule.duration - (60 / schedule.tempo) * (ex.beats || 4));   // the whole passage, once (into its last bar)
          }
          pr.demoPlaying = demo;
          if (!demo && pr.exId === 'change-beat') { prShowClean(); prBeatListen(ex, fromBar); }   // 5.3
          if (pr.rhythmOn) prRhythmListen(); else prRhythmStop();   // 5.5
          prUpdateMobile();
          cancelAnimationFrame(pr.raf);
          pr.raf = requestAnimationFrame(prTick);
          await player.play(schedule, {
            onEnd: () => {
              if (pr.stopping) return;            // restarting at a new tempo
              cancelAnimationFrame(pr.raf);
              if (pr.routine?.finishRound && !pr.userStopped && !demo) { prRoutineNext(); return; }
              const through = Boolean(ex.passage && !pr.userStopped && !demo);   // 4.99.21: once right through
              if ((ex.endless || pr.routine) && !pr.userStopped && !demo) {
                if (ex.kind === 'chords') pr.barBase += ex.barList.length - fromBar;
                prStart({ fromBar: 0, countIn: false });
                if (through) { pr.cleanReady = true; $p('prClean').disabled = false; }   // (after Start, which clears it)
                return;
              }
              if (through) { pr.cleanReady = true; $p('prClean').disabled = false; }
              prEnded();
            }
          });
        }
        // Question and answer: in the question bars the app plays a phrase (single notes, louder
        // than the backing, which drops back)
        function prAddQuestions(schedule, ex, fromBar) {
          const tuning = prTuning();
          const beat = 60 / schedule.tempo;
          const events = schedule.events.map((e) => (e.kind === 'strum' && !e.tabNote ? { ...e, velocity: e.velocity * 0.55 } : e));
          pr.qaNotes = [];
          schedule.bars.forEach((bar, k) => {
            const b = ex.barList[fromBar + k];
            if (!b || b.label !== 'question' || ((fromBar + k) % 2)) return;
            const phrase = PL.qaPhrase({ key: ex.key, set: ex.set, tuning, length: 4 });
            const placed = NL.placeNotes(phrase, tuning, { position: 0 });
            placed.forEach((n, j) => {
              const notes = new Array(tuning.length);
              notes[n.string] = tuning[n.string] + n.fret;
              const time = bar.time + j * beat * (j < 3 ? 1 : 1);
              events.push({ time, kind: 'strum', direction: 'down', notes, velocity: 0.95, barIndex: k, tabNote: true, qa: true });
              pr.qaNotes.push({ time, string: n.string, fret: n.fret, until: time + beat * (j === placed.length - 1 ? 3 : 1) });
            });
          });
          events.sort((a, b) => a.time - b.time);
          return { ...schedule, events };
        }
        function prEnded() {
          prBeatEarStop();
          prRhythmStop();
          if (!pr.userStopped && !pr.ex?.demo && pr.schedule && pr.schedule.duration >= pr.cleanAfter) {
            pr.cleanReady = true;
            $p('prClean').disabled = false;
          }
          prSessionPause();
          if (!pr.routine) {
            pr.finishedSeconds = prSessionSeconds();
            prSessionEnd();
          }
          $p('prStart').disabled = false;
          $p('prStop').disabled = true;
          prDrawBeats(pr.ex && pr.ex.beats ? pr.ex.beats : 4, -1);
          [...$p('prSteps').children].forEach((c) => c.classList.remove('on'));
          if (!pr.userStopped) {
            $p('prWhere').textContent = pr.ex && pr.ex.demo
              ? 'That was the demo. Now you: press Start and play along.'
              : `Done: ${pr.lastWhere || ''}. Press Start to go again${pr.mode !== 'noodle' && pr.mode !== 'metronome' ? ', or "✓ That was clean" if it was' : ''}.`;
          }
          pr.userStopped = false;
          pr.barBase = 0;
          pr.changesBase = 0;
          pr.schedule = null;
          prUpdateMobile();
          prRefreshToday();
        }
        function prStop() {
          pr.userStopped = true;
          if (player && player.playing) player.stop();
          else prEnded();
          $p('prWhere').textContent = 'Stopped. Press Start to go again.';
        }
        // A setting changed: carry on from where it is if playing, otherwise show it
        function prChanged() {
          prSaveSettings();
          pr.cleanReady = false; $p('prClean').disabled = true;
          prUpdateMobile();
          if (pr.mode === 'oneminute') {
            if (!(pr.oneMinute && pr.oneMinute.running)) prPreview();
            return;
          }
          if (player && player.playing && pr.schedule && pr.ex) {
            if (pr.ex.demo) return;
            const t = player.position();
            clearTimeout(pr.tick);
            if (pr.ex.kind === 'notes') {
              const local = Math.max(0, Math.floor((t - pr.schedule.countInDuration) / pr.schedule.step));
              const at = pr.from + local;
              pr.tick = setTimeout(() => prStart({ fromNote: at, countIn: false }), 150);
              return;
            }
            if (pr.ex.kind === 'metro') {
              pr.tick = setTimeout(() => prStart({ countIn: false }), 150);
              return;
            }
            const beat = 60 / pr.schedule.tempo;
            const bar = Math.max(0, Math.floor((t - pr.schedule.countInDuration) / (beat * pr.ex.beats)));
            pr.changesBase += pr.changesNow || 0;
            pr.barBase += bar;
            pr.tick = setTimeout(() => prStart({ fromBar: Math.min(pr.from + bar, pr.ex.barList.length - 1), countIn: false }), 150);
            return;
          }
          pr.shown = {};
          prPreview();
        }

        function prTick() {
          const schedule = pr.schedule;
          if (!schedule) return;
          if (!player.playing) {
            // still starting (the sounds may be loading): look again next frame
            pr.raf = requestAnimationFrame(prTick);
            return;
          }
          const ex = pr.ex;
          const t = player.position();
          const beat = 60 / schedule.tempo;
          const barLen = beat * (ex.beats || 4);
          if (ex.kind === 'metro') {
            const n = Math.floor(t / beat + 1e-6);
            const inBar = n % ex.beats;
            prDrawBeats(ex.beats, inBar);
            $p('prBigMain').textContent = String(inBar + 1);
            $p('prBigMain').classList.toggle('one', inBar === 0);
            $p('prBigSub').textContent = `${schedule.tempo} bpm · bar ${Math.floor(n / ex.beats) + 1}`;
            pr.raf = requestAnimationFrame(prTick);
            return;
          }
          if (ex.kind === 'notes') {
            if (t < schedule.countInDuration) {
              prDrawBeats(4, Math.floor(t / beat));
              $p('prWhere').textContent = `Count-in… ${Math.floor(t / beat) + 1}`;
              prDrawSpider(ex, pr.from - 1);
            } else {
              const local = Math.min(schedule.noteCount - 1, Math.floor((t - schedule.countInDuration) / schedule.step + 1e-6));
              const i = pr.from + local;
              const note = ex.notes[i];
              const sound = ex.demo ? 'notes' : $p('prSound').value;
              const audible = typeof note.audible === 'boolean' ? note.audible : (sound === 'notes' || (sound === 'demo' && note.round % 2 === 0));
              prDrawSpider(ex, i, { sounding: audible, handAway: true });
              prDrawBeats(4, Math.floor(((t - schedule.countInDuration) % barLen) / beat));
              const rounds = ex.notes[ex.notes.length - 1].round + 1;
              let where;
              if (ex.ear) {
                where = `Phrase ${note.phrase + 1} · ${{ listen: 'listen', you: 'your turn: play it back', answer: 'the answer' }[note.phase]}`;
              } else {
                where = ex.demo ? 'Demo: watch and listen' : `Round ${note.round + 1}${ex.endless ? '' : ` of ${rounds}`}`;
                if (!ex.demo && sound === 'demo') where += note.round % 2 === 0 ? ' · listen and play along' : ' · your turn: you play the notes';
                if (!ex.demo && sound === 'click') where += ' · you play the notes';
                if (note.back) where += ' · coming back';
              }
              pr.lastWhere = where.split(' · ')[0];
              $p('prWhere').textContent = where;
            }
            pr.raf = requestAnimationFrame(prTick);
            return;
          }
          if (t < schedule.countInDuration) {
            prDrawBeats(ex.beats, Math.floor(t / beat));
            $p('prWhere').textContent = `Count-in… ${Math.floor(t / beat) + 1}`;
            const b = ex.barList[pr.from];
            if (ex.noodle) prDrawNoodle(ex, b.chords[0], null);
            else prShowChords(ex, ex.drill ? b.target : b.chords[0], ex.drill ? '' : (b.chords[1] || ex.barList[pr.from + 1]?.chords[0] || ''), ex.drill ? { caption: 'Get ready' } : {});
          } else {
            const music = t - schedule.countInDuration;
            const barNo = Math.floor(music / barLen);
            const beatNo = Math.floor((music % barLen) / beat);
            prDrawBeats(ex.beats, beatNo);
            let index = -1;
            schedule.bars.forEach((b, i) => { if (b.time <= t) index = i; });
            const slot = schedule.bars[index];
            const planBar = ex.barList[pr.from + barNo] || {};
            if (slot) {
              const next = schedule.bars[index + 1];
              if (ex.noodle) {
                const playing = (pr.qaNotes || []).find((q) => q.time <= t && t < q.until) || null;
                prDrawNoodle(ex, slot.chord, playing);
                const parts = [`${slot.chord}${next && next.chord !== slot.chord ? ` → ${next.chord}` : ''}`];
                if (planBar.label === 'question') parts.push('Question: listen');
                if (planBar.label === 'answer') parts.push('Your answer');
                if (planBar.idea) parts.push(`Rhythm: ${planBar.idea}`);
                $p('prFingerNow').textContent = parts.join(' · ');
              } else if (ex.drill) {
                const forming = planBar.label === 'form';
                prShowChords(ex, planBar.target, forming ? '' : (ex.barList[pr.from + barNo + 1]?.target || ''), { caption: forming ? 'Form it now' : 'Strum it' });
              } else {
                if (pr.memo) pr.memoryHide = pr.from + barNo < pr.memo.hideBars;
                prShowChords(ex, slot.chord, next ? next.chord : '');
              }
              const stepLen = barLen / stripSteps(slot.pattern, ex.beats).length;
              prDrawSteps(slot.pattern, ex.beats, slot.share || 1, Math.floor((t - slot.time) / stepLen));
              let changes = 0;
              for (let i = 1; i <= index; i += 1) if (schedule.bars[i].chord !== schedule.bars[i - 1].chord) changes += 1;
              pr.changesNow = changes;
              const absolute = pr.barBase + barNo;
              const total = ex.endless ? '' : ` of ${ex.barList.length}`;
              let where;
              if (pr.mode === 'blues') {
                const n = pr.from + barNo;
                where = `Round ${Math.floor(n / 12) + 1}${ex.endless ? '' : ` of ${ex.barList.length / 12}`} · bar ${(n % 12) + 1} of 12`;
                prGrid(ex, n % 12);
              } else {
                where = `Bar ${absolute + 1}${total}`;
              }
              if (pr.mode === 'change') where += ` · changes: ${pr.changesBase + changes}`;
              if (planBar.label && pr.mode === 'strum') where += ` · ${planBar.label}`;
              if (ex.passage) {   // 4.99.21: the words, the bar, and which time round
                const n = ex.barList.length;
                const round = Math.floor(absolute / n) + 1;
                where = `${slot.line && ex.passage.words[slot.line] ? `${ex.passage.words[slot.line]} · ` : ''}bar ${(absolute % n) + 1} of ${n}${round > 1 ? ` · time ${round}` : ''}`;
              }
              if (planBar.level && !planBar.step) where += ` · ${planBar.level === 'loud' ? 'LOUD' : 'soft'}`;
              pr.lastWhere = where;
              $p('prWhere').textContent = where;
            }
          }
          pr.raf = requestAnimationFrame(prTick);
        }

        // ── One-minute changes ──
        // 4.88: your hands are on the instrument for the whole minute, so nothing needs pressing in it.
        // Three beeps to get the first chord ready, a higher one for go, one at ten seconds to go and
        // three at the end; and, if you like, the microphone counts the changes (5.1: by the chord it hears).
        function prCue(beeps) {
          if (!player) return;
          const events = beeps.map(([time, accent, level = 1.6]) => ({ time, kind: 'click', accent, level }));
          player.play({ events, bars: [], duration: Math.max(...beeps.map((b) => b[0])) + 0.15 }).catch(() => {});
          const ear = pr.ear;
          if (ear) ear.quietUntil = performance.now() + Math.max(...beeps.map((b) => b[0])) * 1000 + 350; // not its own beeps
        }
        // Count strums: a sudden rise in loudness, at most one every 0.28 s, well above the room's hum.
        // 5.1: and hear which chord each one is: a moment after the strum, once the strings ring, the
        // notes in the sound are matched with the chords in `listenFor` (src/chord-ear.js). onChord gets
        // { name (null if not sure), guess, score, next, notes, at }.
        async function prEarStart({ listenFor = null } = {}) {
          prEarStop();
          const request = pr.earRequest;
          if (!navigator.mediaDevices?.getUserMedia) throw new Error('This browser can’t use the microphone.');
          const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
          if (request !== pr.earRequest) {
            for (const track of stream.getTracks()) track.stop();
            throw new Error('Microphone setup cancelled.');
          }
          const Ctx = window.AudioContext || window.webkitAudioContext;
          const ctx = new Ctx();
          const analyser = ctx.createAnalyser();
          analyser.fftSize = 1024;
          const spectrum = ctx.createAnalyser(); // the notes: a long look (about 0.17 s), so close notes are told apart
          spectrum.fftSize = ctx.sampleRate > 60000 ? 16384 : 8192;
          spectrum.smoothingTimeConstant = 0;
          const source = ctx.createMediaStreamSource(stream);
          source.connect(analyser);
          source.connect(spectrum);
          // 5.4: when the strum began, to a millisecond or two: the last 85 ms of sound, looked back through
          const onset = ctx.createAnalyser();
          onset.fftSize = 4096;
          source.connect(onset);
          const recent = new Float32Array(onset.fftSize);
          const data = new Float32Array(analyser.fftSize);
          const db = new Float32Array(spectrum.frequencyBinCount);
          const ear = { stream, ctx, strums: 0, floor: 0.004, prev: 0, last: 0, quietUntil: 0, onStrum: null, onChord: null, listenFor, heard: [], timers: new Set() };
          ear.hear = (at) => {
            spectrum.getFloatFrequencyData(db);
            const mags = CE.fromDecibels(db);
            const chroma = CE.chromaOf(mags, ctx.sampleRate);
            const result = CE.identify(chroma, ear.listenFor || CE.TEST_CHORDS);
            ear.onChord?.({ ...result, notes: CE.notesHeard(chroma), at, mags, chroma, rate: ctx.sampleRate });
          };
          ear.timer = setInterval(() => {
            analyser.getFloatTimeDomainData(data);
            let sum = 0;
            for (let i = 0; i < data.length; i += 1) sum += data[i] * data[i];
            const level = Math.sqrt(sum / data.length);
            const now = performance.now();
            if (now >= ear.quietUntil && level > Math.max(0.02, ear.floor * 5) && level > ear.prev * 1.8 && now - ear.last > 280) {
              ear.last = now;
              ear.strums += 1;
              onset.getFloatTimeDomainData(recent);
              const at = now - CE.onsetBack(recent, ctx.sampleRate, ear.floor) * 1000;   // 5.4: the strum's start
              ear.onStrum?.(ear.strums, at);
              const t = setTimeout(() => { ear.timers.delete(t); if (pr.ear === ear) ear.hear(at); }, 200);
              ear.timers.add(t);
            }
            if (level < ear.floor * 3) ear.floor = ear.floor * 0.97 + level * 0.03; // the room, between strums
            ear.prev = level;
          }, 20);
          pr.ear = ear;
          return ear;
        }
        // 5.1: a chord's shape on this instrument, and the note each string plays (as it sounds), to say
        // which string went wrong; null when there's no shape
        function prShapeNotes(name, shift = prSoundShift()) {
          const def = window.ukemusic.chordDefinition(prLibrary(), name);
          return def?.frets ? { frets: def.frets, notes: CE.shapeNotes(def.frets, prTuning(), shift) } : null;
        }
        // 5.1: your ukulele shapes on a baritone sound a fourth lower (Settings → instrument "Baritone,
        // ukulele shapes"), so a C shape is heard as a G: listen for the chord as it sounds
        function prSoundShift() {
          const inst = songInstrument(effectiveConfig());
          return inst.shapesFrom && inst.shapesFrom === prInstrument() ? (Number(inst.soundShift) || 0) : 0;
        }
        function prEarStop() {
          pr.earRequest = (pr.earRequest || 0) + 1;
          const ear = pr.ear;
          if (!ear) return;
          pr.ear = null;
          clearInterval(ear.timer);
          for (const t of ear.timers) clearTimeout(t);
          for (const track of ear.stream.getTracks()) track.stop();
          ear.ctx.close().catch(() => {});
        }
        // ── 5.3: Changes on the beat, listening: each strum's chord, and whether it's the chord due then ──
        // 5.4: and its timing (early, on time, late), clean heard rather than pressed, and clean in a row
        // moving the tempo up and partly back. The timing needs this device's delay (prDelayCheck).
        async function prBeatListen(ex, fromBar) {
          if (!$p('prListen').checked) { $p('prBeatHeard').hidden = true; return; }
          const every = $p('prEvery').value;
          const beats = every === 'beat' ? 1 : every === 'half' ? 2 : (ex.beats || 4);
          const offset = every === 'bar' ? fromBar : 0;
          const b = pr.beatEar;
          if (b && b.from === ex.from && b.to === ex.to) { b.beats = beats; b.offset = offset; prDrawBeatHeard(b); return; }   // still listening (it goes round again)
          prBeatEarStop();
          const shift = prSoundShift();
          const state = { from: ex.from, to: ex.to, beats, offset, list: [], errors: [], row: 0, moves: 0, note: '', ear: null };
          pr.beatEar = state;
          prDrawBeatHeard(state);
          let ear;
          try { ear = await prEarStart({ listenFor: [CE.shiftChord(ex.from, shift), CE.shiftChord(ex.to, shift)] }); }
          catch (error) {
            if (pr.beatEar === state) pr.beatEar = null;
            $p('prBeatHeard').hidden = false;
            $p('prBeatHeard').textContent = `The microphone isn’t available (${String(error.message || error.name || error).slice(0, 90)}). Mark a clean round yourself.`;
            return;
          }
          if (pr.beatEar !== state || !player?.playing) { if (pr.ear === ear) prEarStop(); return; }
          state.ear = ear;
          const names = { [ear.listenFor[0]]: ex.from, [ear.listenFor[1]]: ex.to };
          const shapes = { [ex.from]: prShapeNotes(ex.from, shift), [ex.to]: prShapeNotes(ex.to, shift) };
          ear.onChord = (heard) => {
            if (pr.beatEar !== state || !player?.playing || !pr.schedule) return;
            const position = prSongTimeAt(heard.at);   // when the strum began, on the music's clock
            const countIn = pr.schedule.countInDuration || 0;
            const tempo = pr.schedule.tempo || prTempo();
            const name = heard.name ? names[heard.name] : null;
            const delay = prDelay();
            if (!delay) {   // no timing yet: the chord only (5.3)
              const due = T.expectedChange({ position, countIn, tempo, beats: state.beats, from: state.from, to: state.to, offset: state.offset });
              if (!due) return;   // the count-in
              state.list.push({ name, due: due.chord, right: name === due.chord });
              prDrawBeatHeard(state);
              return;
            }
            const timing = T.strumTiming({ position, countIn, tempo, beats: state.beats, offset: state.offset, delay: delay.ms / 1000, band: (Number($p('prBand').value) || 60) / 1000 });
            if (!timing || timing.verdict === 'stray') return;   // the count-in, or not a strum on a change (the click, most often)
            const due = timing.slot % 2 ? state.to : state.from;
            let strings = [];
            if (name === due && shapes[due]) {
              const check = CE.checkStrum(heard.mags, heard.rate, shapes[due].notes, heard.name, heard.chroma);
              strings = [...check.quiet.map((i) => `${CE.stringNames(prTuning(), shift)[i] || i + 1} string quiet`), ...check.extra.map((n) => `${n} extra`)];
            }
            const clean = T.cleanStrum({ chord: name, due, verdict: timing.verdict, strings });
            state.errors.push(timing.error);
            const need = Number($p('prInRow').value);
            const row = T.inRow(state.row, clean, need || 5);
            state.row = row.count;
            state.list.push({ name, due, right: name === due, error: timing.error, verdict: timing.verdict, clean, strings });
            if (row.done) prBeatInRow(state, need);
            prDrawBeatHeard(state);
          };
        }
        /** 5.4: clean in a row: recorded as a clean round, and the tempo up and partly back (60, 64, 62, 66…) */
        function prBeatInRow(state, need) {
          const tempo = prTempo();
          if (pr.progress) {
            const result = PP.logClean(pr.progress, pr.exId, { date: todayKey(), time: prNowTime(), tempo, context: prContext(), settings: prCaptureSettings() });
            pr.progress = result.data;
            prSaveProgress();
          }
          if (!need) { state.note = `${5} clean in a row at ${tempo} bpm: recorded.`; return; }
          state.moves += 1;
          const next = T.tempoStep(tempo, state.moves);
          state.note = `${need} clean in a row at ${tempo} bpm. ${next > tempo ? 'Up' : 'Back a little'} to ${next}.`;
          $p('prTempo').value = String(next);
          setTimeout(() => { if (pr.beatEar === state) prChanged(); }, 0);
        }
        function prBeatEarStop() {
          const b = pr.beatEar;
          if (!b) return;
          pr.beatEar = null;
          if (b.ear && pr.ear === b.ear) prEarStop();
          if (b.list.length) prDrawBeatHeard(b, { done: true });
        }
        const prMs = (s) => `${Math.round(Math.abs(s) * 1000)} ms`;
        function prDrawBeatHeard(state, { done = false } = {}) {
          const box = $p('prBeatHeard');
          box.hidden = false;
          const n = state.list.length;
          const right = state.list.filter((x) => x.right).length;
          const unsure = state.list.filter((x) => x.name === null).length;
          const timed = state.list.filter((x) => x.verdict);
          const clean = timed.filter((x) => x.clean).length;
          const title = !n
            ? 'Listening: strum once on each change'
            : timed.length
              ? `${done ? 'Heard' : 'Hearing'}: ${clean} of ${timed.length} clean${unsure ? ` · not sure ${unsure}` : ''}`
              : `${done ? 'Heard' : 'Hearing'}: ${right} of ${n} strum${n === 1 ? '' : 's'} the chord due${unsure ? ` · not sure ${unsure}` : ''}`;
          const list = done ? state.list.slice(-48) : state.list.slice(-16);
          let html = `<span class="pr-heard-title">${escapeHtmlText(title)}</span>${list.map((h) => `<i class="${h.name === null ? 'unsure' : (h.name === state.from ? 'from' : 'to')}${h.name !== null && !h.right ? ' wrong' : ''}" title="${h.name === null ? 'Not sure which chord' : h.right ? `${escapeHtmlText(h.name)}, as due` : `${escapeHtmlText(h.name)}: ${escapeHtmlText(h.due)} was due`}">${escapeHtmlText(h.name ?? '?')}</i>`).join('')}`;
          if (prDelay()) {
            const band = (Number($p('prBand').value) || 60) / 1000;
            const place = (e) => 50 + Math.max(-1, Math.min(1, e / 0.25)) * 46;
            const last = timed[timed.length - 1];
            html += `<div class="pr-lane" role="img" aria-label="Your last strums: left of the middle is early, right is late"><span class="pr-lane-band" style="left:${place(-band)}%;right:${100 - place(band)}%"></span><span class="pr-lane-mid"></span>${timed.slice(-8).map((x, i, arr) => `<i class="${x.clean === true ? 'clean' : x.clean === null ? 'unsure' : 'miss'}${i === arr.length - 1 ? ' last' : ''}" style="left:${place(x.error)}%"></i>`).join('')}<b class="early">early</b><b class="late">late</b></div>`;
            if (last) {
              const when = last.verdict === 'on' ? `on time (${prMs(last.error)} ${last.error < 0 ? 'early' : 'late'})` : `${prMs(last.error)} ${last.verdict}`;
              const what = last.name === null ? 'not sure which chord' : last.name !== last.due ? `${last.name}: ${last.due} was due` : last.strings.length ? last.strings.join(', ') : last.name;
              html += `<p class="pr-lane-last">Last strum: ${escapeHtmlText(when)} · ${escapeHtmlText(what)}</p>`;
            }
            const need = Number($p('prInRow').value) || 5;
            html += `<p class="pr-inrow" aria-label="${state.row} of ${need} clean in a row">Clean in a row: <span>${'●'.repeat(state.row)}${'○'.repeat(Math.max(0, need - state.row))}</span> at ${prTempo()} bpm</p>`;
            const tip = state.note || T.timingAdvice(state.errors);
            if (tip) html += `<p class="pr-lane-tip">${escapeHtmlText(tip)}</p>`;
          } else {
            html += `<p class="pr-lane-tip">To hear whether you're in time, the app needs this device's delay: <button type="button" class="link-button" data-delay-check>Check the timing (20 seconds)</button></p>`;
          }
          box.innerHTML = html;
        }

        // ── 5.5: hearing your strum (steps 4 and 5 of docs/explanation/my-practice-plan.md) ──
        // Every stroke, down to about 70 ms apart (src/strum-ear.js, in an AudioWorklet), against the
        // strokes the exercise asks for: played, missed or added, early or late, accents and chucks.
        const prNeedsTiming = () => pr.exId === 'change-beat' || pr.mode === 'strum';
        function prHearsRhythm() {
          return pr.mode === 'strum' && $p('prListen').checked && Boolean(prDelay()) && Boolean(SE);
        }
        function prRhythmSchedule(schedule, ex, fromBar) {
          const listenBar = (i) => ex.barList?.[fromBar + i]?.step === 'listen';   // Learn a strum: hear it first
          let events = schedule.events;
          if (!$p('prStrumToo').checked) events = events.filter((e) => !((e.kind === 'strum' || e.kind === 'chuck') && e.barIndex >= 0 && !listenBar(e.barIndex)));
          let out = { ...schedule, events };
          if (!events.some((e) => e.kind === 'click' && e.time >= (schedule.countInDuration || 0))) out = { ...out, events: [...events, ...T.addClicks(schedule).filter((e) => e.kind === 'click' && e.time >= (schedule.countInDuration || 0))].sort((a, b) => a.time - b.time) };
          pr.rhythmExpected = SE.expectedStrokes(schedule).filter((s) => !listenBar(s.barIndex));
          pr.rhythmClicks = out.events.filter((e) => e.kind === 'click').map((e) => e.time);
          return out;
        }
        /** The microphone, every stroke: an AudioWorklet where there is one */
        async function prStrokeEar() {
          if (!navigator.mediaDevices?.getUserMedia) throw new Error('This browser can’t use the microphone.');
          const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
          const Ctx = window.AudioContext || window.webkitAudioContext;
          const ctx = new Ctx();
          const source = ctx.createMediaStreamSource(stream);
          const sink = ctx.createGain();
          sink.gain.value = 0;
          sink.connect(ctx.destination);
          const ear = { stream, ctx, onStroke: null, node: null };
          const deliver = (stroke) => {
            // the context's clock to the page's (as the chord ear does), then the music's
            const perf = performance.now() - (ctx.currentTime - stroke.time) * 1000;
            ear.onStroke?.({ ...stroke, perf });
          };
          if (ctx.audioWorklet && window.AudioWorkletNode) {
            const url = URL.createObjectURL(new Blob([SE.WORKLET_SOURCE], { type: 'application/javascript' }));
            try { await ctx.audioWorklet.addModule(url); } finally { URL.revokeObjectURL(url); }
            ear.node = new AudioWorkletNode(ctx, 'uke-strokes');
            ear.node.port.onmessage = (event) => deliver(event.data);
          } else {
            const tracker = SE.onsetTracker({ sampleRate: ctx.sampleRate });
            ear.node = ctx.createScriptProcessor(1024, 1, 1);
            ear.node.onaudioprocess = (event) => {
              const data = event.inputBuffer.getChannelData(0);
              for (const s of tracker.push(data, ctx.currentTime - data.length / ctx.sampleRate)) deliver(s);
            };
          }
          source.connect(ear.node);
          ear.node.connect(sink);
          return ear;
        }
        async function prRhythmListen() {
          const keep = pr.rhythm;
          const state = { expected: pr.rhythmExpected || [], clicks: pr.rhythmClicks || [], heard: [], graded: [], past: keep ? [...keep.past, ...(keep.graded || [])].slice(-200) : [], clickLevel: keep ? keep.clickLevel : 0, countIn: pr.schedule.countInDuration || 0, ear: keep?.ear || null, timer: null, cleanRow: keep ? keep.cleanRow : 0 };
          if (keep) { clearInterval(keep.timer); keep.ear = null; }
          pr.rhythm = state;
          prDrawRhythm(state);
          if (!state.ear) {
            try { state.ear = await prStrokeEar(); }
            catch (error) {
              if (pr.rhythm === state) pr.rhythm = null;
              $p('prRhythm').hidden = false;
              $p('prRhythm').textContent = `The microphone isn’t available (${String(error.message || error.name || error).slice(0, 90)}).`;
              return;
            }
            if (pr.rhythm !== state) { prStrokeEarStop(state.ear); return; }
          }
          const delay = (prDelay()?.ms || 0) / 1000;
          state.ear.onStroke = (stroke) => {
            if (pr.rhythm !== state || !player?.playing) return;
            const time = prSongTimeAt(stroke.perf) - delay;
            // the count-in: the app's own click, as the microphone hears it (so it isn't taken for a stroke)
            if (time < state.countIn - 0.1) { if (state.clicks.some((c) => Math.abs(c - time) < 0.05)) state.clickLevel = Math.max(state.clickLevel, stroke.peak); return; }
            if (state.clickLevel && stroke.peak < state.clickLevel * 1.5 && state.clicks.some((c) => Math.abs(c - time) < 0.04)) return;
            state.heard.push({ ...stroke, time });
          };
          state.timer = setInterval(() => prRhythmGrade(state), 250);
        }
        function prRhythmGrade(state, { done = false } = {}) {
          if (!player?.playing && !done) return;
          const now = done ? Infinity : prSongTimeAt(performance.now()) - 0.15;
          const due = state.expected.filter((s) => s.time < now);
          const result = SE.gradeRhythm({ expected: due, heard: state.heard.filter((h) => h.time < now + 0.1), window: Math.min(0.07, 60 / (pr.schedule?.tempo || 80) / 4) });
          state.graded = result.strokes;
          state.extra = result.extra;
          state.result = result;
          prDrawRhythm(state, { done });
        }
        function prStrokeEarStop(ear) {
          if (!ear) return;
          try { ear.node?.disconnect(); } catch (_e) { /* gone */ }
          for (const track of ear.stream.getTracks()) track.stop();
          ear.ctx.close().catch(() => {});
        }
        function prRhythmStop({ done = true } = {}) {
          const state = pr.rhythm;
          if (!state) return;
          clearInterval(state.timer);
          if (done) prRhythmGrade(state, { done: true });
          pr.rhythm = null;
          prStrokeEarStop(state.ear);
          if (!done) $p('prRhythm').hidden = true;
        }
        /** The last two bars as a grid of eighths: played, missed, added; then a line and a tip */
        function prDrawRhythm(state, { done = false } = {}) {
          const box = $p('prRhythm');
          box.hidden = false;
          const graded = state.graded || [];
          if (!graded.length) { box.innerHTML = `<span class="pr-heard-title">${state.clickLevel ? 'Listening (it heard the click, and leaves it out)' : 'Listening: play along after the count-in'}</span>`; return; }
          const bars = [...new Set(state.expected.map((s) => s.bar))].filter((b) => graded.some((s) => s.bar === b)).slice(-2);
          const symbol = (s) => window.UkeStrumSymbols?.symbol(s) || s;
          const rows = bars.map((b) => {
            const asked = state.expected.filter((s) => s.bar === b);
            const slots = asked[0]?.slots || 8;
            const barTime = asked[0]?.barTime ?? 0;
            const slotLen = (60 / (pr.schedule?.tempo || 80)) * (pr.ex?.beats || 4) / slots;
            const cells = [];
            for (let k = 0; k < slots; k += 1) {
              const g = graded.find((s) => s.bar === b && s.slot === k);
              const a = asked.find((s) => s.slot === k);
              const added = (state.extra || []).some((h) => Math.round((h.time - barTime) / slotLen) === k && h.time >= barTime && h.time < barTime + slots * slotLen);
              const cls = !a ? (added ? 'extra' : 'rest') : !g ? 'pending' : g.result;
              const tips = [];
              if (g?.result === 'hit') tips.push(Math.abs(g.error) < 0.025 ? 'on time' : `${Math.round(Math.abs(g.error) * 1000)} ms ${g.error < 0 ? 'early' : 'late'}`);
              if (g?.result === 'missed') tips.push('missed');
              if (g?.result === 'unheard') tips.push('couldn’t hear it');
              if (g?.accentOk === false) tips.push('accent not heard');
              if (g?.chuckOk === false) tips.push('rang (not a chuck)');
              if (added) tips.push('an extra stroke');
              cells.push(`<i class="${cls}${a?.accent ? ' accent' : ''}${g?.accentOk === false || g?.chuckOk === false ? ' weak' : ''}${added && a ? ' plus' : ''}" title="${escapeHtmlText(SE.slotName(k, slots))}${tips.length ? `: ${escapeHtmlText(tips.join(', '))}` : ''}">${a ? escapeHtmlText(symbol(a.stroke)) : (added ? '+' : '·')}</i>`);
            }
            return `<div class="pr-rhythm-bar">${cells.join('')}</div>`;
          });
          // the line: the last bar played right through
          const whole = bars.filter((b) => graded.filter((s) => s.bar === b).length === state.expected.filter((s) => s.bar === b).length);
          const last = whole[whole.length - 1];
          const info = last === undefined ? null : state.result?.bars?.[last];
          const extraIn = (b) => (state.extra || []).filter((h) => { const a = state.expected.find((s) => s.bar === b); return a && h.time >= a.barTime && h.time < a.barTime + (60 / (pr.schedule?.tempo || 80)) * (pr.ex?.beats || 4); }).length;
          let line = '';
          if (info) {
            const missed = graded.filter((s) => s.bar === last && s.result === 'missed').length;
            const extras = extraIn(last);
            line = `Bar ${last + 1}: ${info.hits} of ${info.asked} strokes${missed ? ` · ${missed} missed` : ''}${extras ? ` · ${extras} extra` : ''}${info.drift !== null ? ` · ${Math.abs(info.drift) < 0.02 ? 'in time' : `${Math.round(Math.abs(info.drift) * 1000)} ms ${info.drift < 0 ? 'early' : 'late'} on average`}` : ''}`;
          }
          const all = [...state.past, ...graded];
          const heardAll = graded.filter((s) => s.result === 'hit').length;
          const title = done ? `Heard ${heardAll} of ${graded.length} strokes` : (state.result?.quiet ? 'It’s quiet here: move nearer the microphone' : 'Hearing your strum');
          const tip = SE.rhythmAdvice(all);
          box.innerHTML = `<span class="pr-heard-title">${escapeHtmlText(title)}</span>${rows.join('')}${line ? `<p class="pr-lane-last">${escapeHtmlText(line)}</p>` : ''}${tip ? `<p class="pr-lane-tip">${escapeHtmlText(tip)}</p>` : ''}`;
          if (done) state.past = all.slice(-200);
        }

        // ── 5.4: the strum-along check: how late this device hears, kept on this device only ──
        // (speakers or headphones, Bluetooth, the microphone: a PC tens of ms, Bluetooth 200 or more)
        const DELAY_KEY = 'ukemusic.micDelay';
        function prDelay() {
          try { const d = JSON.parse(localStorage.getItem(DELAY_KEY) || 'null'); return d && Number.isFinite(d.ms) ? d : null; } catch (_e) { return null; }
        }
        function prDelaySave(d) { try { localStorage.setItem(DELAY_KEY, JSON.stringify(d)); } catch (_e) { /* asked again next time */ } }
        /** A moment (performance.now) as a time in the music, as it was heard: the output's own clock where there is one */
        function prSongTimeAt(perfMs) {
          try {
            const ts = player?.ctx?.getOutputTimestamp?.();
            if (ts && ts.performanceTime > 0 && ts.contextTime > 0) return ts.contextTime + (perfMs - ts.performanceTime) / 1000 - player.startTime;
          } catch (_e) { /* below */ }
          return player.position() - (performance.now() - perfMs) / 1000;
        }
        function prDelayShow(open) {
          clearTimeout(pr.delayResume);
          if (!open) prDelayCancel();
          const inSetup = pr.view === 'home';
          const panel = $p('prDelayCheck');
          const home = $p('prDelayHome');
          if (open && inSetup) home.append(panel);
          else if (panel.parentElement === home) $p('prDelayExercise').append(panel);
          panel.hidden = !open;
          $p('prSetupTiming').setAttribute('aria-expanded', String(open && inSetup));
          $p('prDelaySkip').textContent = inSetup ? 'Close timing check' : 'Not now';
          if (open) {
            $p('prDelayStatus').textContent = prDelay() ? `Now: ${prDelay().ms} ms late, measured ${prDelay().date || 'before'}.` : '';
            $p('prDelayStart').disabled = false;
            $p('prDelayStart').textContent = '▶ Start the check';
            $p('prDelayCheck').scrollIntoView?.({ block: 'nearest', behavior: 'smooth' });
          }
        }
        function prDelayCancel() {
          const c = pr.delayCheck;
          if (!c) return;
          c.cancelled = true;
          pr.delayCheck = null;
          player?.stop();
          prEarStop();
        }
        async function prDelayStart() {
          if (!player || pr.delayCheck) return;
          if (player.playing) { pr.userStopped = true; player.stop(); }
          prBeatEarStop();
          const tempo = 96, beats = 4, bars = 8;   // two bars to get ready, then six chucks: 20 seconds
          const barLen = beats * 60 / tempo;
          const schedule = PL.metronomeSchedule({ tempo, beats, bars, accent: true });
          schedule.events = schedule.events.filter((e) => !(e.accent && e.barIndex >= 2));   // beat 1 is yours after two bars
          const check = { errors: [], bars: new Set(), cancelled: false };
          pr.delayCheck = check;
          $p('prDelayStart').disabled = true;
          $p('prDelayStatus').textContent = 'Asking for the microphone…';
          let ear;
          try { ear = await prEarStart({ listenFor: CE.TEST_CHORDS }); }
          catch (error) {
            if (pr.delayCheck !== check) return;
            pr.delayCheck = null;
            $p('prDelayStart').disabled = false;
            $p('prDelayStatus').textContent = `The microphone isn’t available (${String(error.message || error.name || error).slice(0, 90)}).`;
            return;
          }
          if (check.cancelled) { if (pr.ear === ear) prEarStop(); return; }
          $p('prDelayStatus').textContent = 'Get ready: two bars of clicks, then chuck on each silent beat 1.';
          ear.onStrum = (_n, at) => {
            if (pr.delayCheck !== check || !player?.playing) return;
            const pos = prSongTimeAt(at);
            const bar = Math.round(pos / barLen);
            const error = pos - bar * barLen;
            if (bar < 2 || bar >= bars || check.bars.has(bar) || error < -0.25 || error > 0.5) return;   // the clicks, or a second strum
            check.bars.add(bar);
            check.errors.push(error);
            $p('prDelayStatus').textContent = `Heard ${check.errors.length} of 6.`;
          };
          prSound();
          await player.play(schedule, { onEnd: () => prDelayDone(check) });
        }
        function prDelayDone(check) {
          if (check.cancelled || pr.delayCheck !== check) return;
          pr.delayCheck = null;
          prEarStop();
          const result = T.delayFromStrums(check.errors);
          $p('prDelayStart').disabled = false;
          if (!result) {
            $p('prDelayStart').textContent = '▶ Try again';
            $p('prDelayStatus').textContent = check.errors.length < 5
              ? `Heard ${check.errors.length} of 6 chucks: not enough. Chuck a little louder, nearer the microphone, and try again.`
              : 'The chucks were too far apart to agree. Try again, chucking with the beat you feel from the clicks.';
            return;
          }
          const ms = Math.round(result.delay * 1000);
          prDelaySave({ ms, spread: Math.round(result.spread * 1000), date: todayKey() });
          $p('prDelayStatus').textContent = `This device hears ${ms} ms late. Timing saved on this device.`;
          if (pr.view === 'player') pr.delayResume = setTimeout(() => { prDelayShow(false); if (pr.view === 'player' && prNeedsTiming()) prStart(); }, 1500);
        }
        // ── 5.1: Test the chord listener (the foot of the home screen) ──
        // Each strum, listed with the chord heard: to see whether the microphone hears your chords
        function prEarTestShow(open) {
          $p('prEarTest').hidden = !open;
          for (const id of ['prSetupMic', 'prEarTestButton']) $p(id).setAttribute('aria-expanded', String(open));
          if (!open && $p('prDelayCheck').parentElement === $p('prDelayHome')) prDelayShow(false);
          if (open) { $p('prEarTest').scrollIntoView?.({ block: 'nearest', behavior: 'smooth' }); $p('prEarTestStart').focus(); } else prEarTestStop();
        }
        async function prEarTestStart() {
          if (pr.oneMinute?.running || pr.earTestRequest) return;
          if ($p('prDelayCheck').parentElement === $p('prDelayHome')) prDelayShow(false);
          const shift = prSoundShift();
          const typed = $p('prEarTestChords').value.split(/[\s,]+/).filter((c) => CE.isKnownChord(c));
          const listenFor = typed.length ? typed.map((c) => CE.shiftChord(c, shift)) : CE.TEST_CHORDS;
          $p('prEarTestNote').textContent = 'Asking for the microphone…';
          const request = {};
          pr.earTestRequest = request;
          $p('prEarTestStart').disabled = true;
          let ear;
          try { ear = await prEarStart({ listenFor }); }
          catch (error) {
            if (pr.earTestRequest !== request) return;
            pr.earTestRequest = null;
            $p('prEarTestStart').disabled = false;
            $p('prEarTestNote').textContent = `The microphone isn’t available (${String(error.message || error.name || error).slice(0, 90)}).`;
            return;
          }
          if (pr.earTestRequest !== request) { if (pr.ear === ear) prEarStop(); return; }
          pr.earTestRequest = null;
          pr.earTest = ear;
          pr.earTestCount = pr.earTestCount || 0;
          $p('prEarTestStart').disabled = true;
          $p('prEarTestStop').disabled = false;
          $p('prEarTestChords').disabled = true;
          $p('prEarTestNote').textContent = `Listening for ${typed.length ? typed.join(', ') : 'any major, minor or 7th chord'}${shift ? ' (your ukulele shapes, as they sound on a baritone)' : ''}. Strum.`;
          ear.onChord = (heard) => {
            if (pr.earTest !== ear) return;
            const shown = (name) => (name ? CE.shiftChord(name, -shift) : null);
            const name = shown(heard.name);
            pr.earTestCount += 1;
            const pct = `${Math.round(heard.score * 100)}%`;
            practiceEl.querySelector('.pr-ear-chord').textContent = name || '?';
            $p('prEarTestNote').textContent = name ? `match ${pct}` : `not sure: maybe ${shown(heard.guess) || '?'}`;
            const li = document.createElement('li');
            li.value = pr.earTestCount;
            li.className = name ? 'sure' : 'unsure';
            // which strings rang, against the shape of the chord heard (or nearly heard) on your instrument
            const meant = name || shown(heard.guess);
            const shape = meant ? prShapeNotes(meant, shift) : null;
            const check = shape ? CE.checkStrum(heard.mags, heard.rate, shape.notes, heard.name || heard.guess, heard.chroma) : null;
            const strings = CE.stringNames(prTuning(), shift);
            const problems = check ? [...check.quiet.map((i) => `${strings[i]} string quiet`), ...check.extra.map((n) => `extra ${n}`)] : [];
            li.innerHTML = `<b>${escapeHtmlText(meant || '?')}</b> ${name ? `match ${pct}` : `not sure (${pct})`}${heard.next ? ` · next best ${escapeHtmlText(shown(heard.next))}` : ''} · notes heard: ${escapeHtmlText(heard.notes.join(' ') || 'none')}${check ? ` · ${problems.length ? escapeHtmlText(problems.join(', ')) : 'every string rang'}` : ''}`;
            const list = $p('prEarTestList');
            list.prepend(li);
            while (list.children.length > 60) list.lastChild.remove();
          };
        }
        function prEarTestStop() {
          if (!pr.earTest && !pr.earTestRequest) return;
          if (pr.earTestRequest || pr.ear === pr.earTest) prEarStop();
          pr.earTestRequest = null;
          pr.earTest = null;
          $p('prEarTestStart').disabled = false;
          $p('prEarTestStop').disabled = true;
          $p('prEarTestChords').disabled = false;
          $p('prEarTestNote').textContent = 'Stopped. Press Start listening to listen again.';
        }
        /** 5.4: Changes on the beat hears clean itself (the microphone on, this device's delay known): no button then */
        function prShowClean() {
          if (!pr.cleanHeard) return;
          $p('prClean').hidden = $p('prListen').checked && Boolean(prDelay());
          prUpdateMobile();
        }
        function prListenSave() {
          if (!pr.progress) return;
          pr.progress.preferences = pr.progress.preferences || {};
          pr.progress.preferences.micListen = $p('prListen').checked;
          prSaveProgress();
        }
        function prListenShow() {
          const on = $p('prListen').checked;
          $p('prCount').hidden = pr.mode !== 'oneminute' || on;
        }
        // 5.1: a change is counted when the chord heard is the other one of the pair (strumming C, C, C counts none)
        const prHeardChanges = (om) => CE.countChanges(om.heard, om.from, om.to);
        const prOneMinuteText = (om) => {
          if (!om.ear) return `${om.count} change${om.count === 1 ? '' : 's'}${om.count ? '' : ' (count in your head)'}`;
          const n = om.heard.length;
          const changes = prHeardChanges(om);
          const last = n ? ` · heard ${om.heard[n - 1] ?? '?'}` : '';
          return `${changes} change${changes === 1 ? '' : 's'} (${n} strum${n === 1 ? '' : 's'})${last}`;
        };
        async function prOneMinuteStart() {
          const ex = prExercise();
          prCancelAttempt();
          $p('prHeard').hidden = true; $p('prAdvice').hidden = true;
          if (!window.ukemusic.chordDefinition(prLibrary(), ex.to)) {
            prTips(ex);
            return;
          }
          pr.ex = ex;
          prSaveSettings(); pr.progress = PP.markStarted(pr.progress, pr.exId); prSaveProgress();
          const token = {};
          pr.oneMinuteToken = token;
          let ear = null;
          if ($p('prListen').checked) {
            $p('prBigSub').textContent = 'Asking for the microphone…';
            const shift = prSoundShift();
            try { ear = await prEarStart({ listenFor: [CE.shiftChord(ex.from, shift), CE.shiftChord(ex.to, shift)] }); }
            catch (error) {
              $p('prWhere').textContent = `The microphone isn’t available (${String(error.message || error.name || error).slice(0, 90)}): count in your head instead.`;
            }
            if (pr.oneMinuteToken !== token || pr.view !== 'player') { prEarStop(); return; }
          }
          const lead = pr.leadMs ?? 3000; // the beeps before go
          pr.oneMinute = { exId: pr.exId, from: ex.from, to: ex.to, routine: pr.routine, step: pr.routine?.step, running: true, count: 0, ear, heard: [], checks: [], starts: performance.now() + lead, ends: performance.now() + lead + (pr.minuteMs || 60000), warned: false, label: `${ex.from}>${ex.to}${prFamily() === 'uke' ? '' : ` (${prFamily()})`}` };
          prSessionStart();
          $p('prStart').disabled = true;
          $p('prStop').disabled = false;
          $p('prCount').disabled = false;
          $p('prListen').disabled = true;
          $p('prStop').focus();
          if (ear) {
            // the chord each strum sounds like, by the names on the screen (your shapes, not how they sound)
            const names = { [ear.listenFor[0]]: ex.from, [ear.listenFor[1]]: ex.to };
            const shapes = Object.fromEntries([ex.from, ex.to].map((c) => [c, prShapeNotes(c)]).filter(([, v]) => v));
            pr.oneMinute.shapes = shapes;
            ear.onChord = (heard) => {
              const om = pr.oneMinute;
              if (!om?.running || om.ear !== ear || heard.at < om.starts) return;
              om.heard.push(heard.name ? names[heard.name] : null);
              // which strings rang, against the chord it was (or nearly was): for the advice at the end
              const meant = names[heard.name || heard.guess];
              if (meant && shapes[meant]) om.checks.push({ chord: meant, ...CE.checkStrum(heard.mags, heard.rate, shapes[meant].notes, heard.name || heard.guess, heard.chroma) });
              $p('prBigSub').textContent = prOneMinuteText(om);
              prDrawHeard(om);
            };
            prDrawHeard(pr.oneMinute);
          }
          if (lead > 0) prCue([[0, false], [lead / 3000, false], [2 * lead / 3000, false], [lead / 1000, true, 2.4]]);
          const tick = () => {
            const om = pr.oneMinute;
            if (!om || !om.running) return;
            const now = performance.now();
            if (now < om.starts) {
              $p('prBigMain').textContent = String(Math.ceil((om.starts - now) / 1000));
              $p('prBigSub').textContent = `Get your hand on ${om.from}…`;
              om.raf = requestAnimationFrame(tick);
              return;
            }
            const left = Math.max(0, om.ends - now);
            if (!om.warned && left <= 10000 && (pr.minuteMs || 60000) > 20000) { om.warned = true; prCue([[0, true, 1.4]]); }
            $p('prBigMain').textContent = fmtClock(Math.ceil(left / 1000));
            $p('prBigSub').textContent = prOneMinuteText(om);
            if (left <= 0) {
              prCue([[0, true, 2.4], [0.25, true, 2.4], [0.5, true, 2.4]]);
              prOneMinuteStop(true);
              return;
            }
            om.raf = requestAnimationFrame(tick);
          };
          tick();
        }
        // 5.1: the chords heard, as they come, beside the count (the last 24; all of them at the end)
        function prDrawHeard(om, { done = false } = {}) {
          const box = $p('prHeard');
          box.hidden = !om?.ear;
          if (box.hidden) return;
          const list = done ? om.heard : om.heard.slice(-24);
          const title = om.heard.length ? `Heard: ${CE.heardSummary(om.heard)}` : (done ? 'It didn’t hear any strums: is the microphone near the instrument?' : 'Chords heard come here as you strum');
          box.innerHTML = `<span class="pr-heard-title">${escapeHtmlText(title)}</span>${list.map((h) => `<i class="${h === null ? 'unsure' : (h === om.from ? 'from' : 'to')}" title="${h === null ? 'Not sure which chord' : escapeHtmlText(h)}">${escapeHtmlText(h ?? '?')}</i>`).join('')}`;
        }
        // 5.1: after the minute: a string that was often quiet, or a note that shouldn't be there
        function prDrawAdvice(om) {
          const box = $p('prAdvice');
          const shapes = om.shapes || {};
          const tips = Object.keys(shapes).length ? CE.advice(om.checks, shapes, CE.stringNames(prTuning(), prSoundShift())) : [];
          const unsure = om.heard.filter((h) => h === null).length;
          const items = [];
          if (unsure >= 2) items.push(`${unsure} strum${unsure === 1 ? '' : 's'} didn’t sound clearly like ${om.from} or ${om.to}: often a muted or buzzing string, or a strum before the fingers landed.`);
          items.push(...tips);
          if (!items.length && om.checks.length >= 6) items.push('Every string rang on both chords. Well done!');
          box.hidden = !items.length;
          box.innerHTML = items.map((t, i) => `<li${!tips.length && !unsure && i === 0 ? ' class="good"' : ''}>${escapeHtmlText(t)}</li>`).join('');
        }
        function prOneMinuteCount() {
          const om = pr.oneMinute;
          if (!om || !om.running || performance.now() < om.starts) return;
          om.count += 1;
          $p('prBigSub').textContent = prOneMinuteText(om);
          const b = $p('prCount');
          b.classList.remove('bump');
          void b.offsetWidth;
          b.classList.add('bump');
        }
        function prOneMinuteStop(finished) {
          pr.oneMinuteToken = null;
          const om = pr.oneMinute;
          if (!om || !om.running) { prEarStop(); return; }
          om.running = false;
          cancelAnimationFrame(om.raf);
          const heard = om.ear ? prHeardChanges(om) : null;
          prEarStop();
          $p('prListen').disabled = false;
          if (!finished && player?.playing) player.stop(); // the beeps
          prSessionPause();
          if (!pr.routine) {
            pr.finishedSeconds = prSessionSeconds();
            prSessionEnd();
          }
          $p('prStart').disabled = false;
          $p('prStop').disabled = true;
          $p('prCount').disabled = true;
          if (finished) {
            pr.pendingScore = { exId: om.exId, label: om.label, from: om.from, to: om.to, routine: om.routine, step: om.step };
            $p('prBigMain').textContent = 'Done';
            $p('prBigSub').textContent = heard !== null
              ? `Heard ${heard} change${heard === 1 ? '' : 's'}. Take off any that weren’t clean, then save.`
              : 'How many clean changes? Enter them below and save.';
            // 5.1: what it heard, strum by strum, and what went wrong most often
            if (om.ear) { prDrawHeard(om, { done: true }); prDrawAdvice(om); }
            $p('prScoreTotal').value = String(heard !== null ? heard + om.count : om.count);
            $p('prScoreEntry').hidden = false;
            $p('prScoreTotal').focus();
          } else {
            $p('prBigSub').textContent = 'Stopped: not counted. Press Start for a full minute.';
          }
          prUpdateMobile();
        }
        function prSaveEnteredScore() {
          const attempt = pr.pendingScore;
          const raw = $p('prScoreTotal').value;
          const count = Number(raw);
          if (!attempt || raw === '' || !Number.isInteger(count) || count < 0 || count > 999) { $p('prSaveStatus').textContent = 'Enter a whole number from 0 to 999.'; return; }
          const best = PP.bestScore(pr.progress, attempt.exId, attempt.label);
          pr.progress = PP.logScore(pr.progress, attempt.exId, { date: todayKey(), time: prNowTime(), count, label: attempt.label });
          prSaveProgress(); pr.pendingScore = null; $p('prScoreEntry').hidden = true;
          $p('prBigMain').textContent = String(count);
          $p('prBigSub').textContent = best === null ? 'Your first score for this pair' : 'Clean changes (earlier best ' + best + ')';
          prDrawScores(attempt);
          if (attempt.routine && pr.routine === attempt.routine && pr.routine.step === attempt.step) prRoutineNext();
        }
        function prDrawScores(ex) {
          const label = `${ex.from}>${ex.to}`;
          const scores = ((pr.progress?.exercises?.[pr.exId || 'one-minute']?.scores) || []).filter((s) => s.label === label).slice(-12);
          const holder = $p('prScores');
          if (!scores.length) {
            holder.replaceChildren();
            return;
          }
          const max = Math.max(...scores.map((s) => s.count), 1);
          holder.innerHTML = `<div class="pr-scores-title">Your scores, ${escapeHtmlText(ex.from)} → ${escapeHtmlText(ex.to)}</div><div class="pr-bars">${scores.map((s) => `<span title="${escapeHtmlText(s.date)}: ${s.count}" style="height:${Math.max(6, Math.round((s.count / max) * 60))}px"><b>${s.count}</b></span>`).join('')}</div>`;
        }

        function openPractice(exId = null) {
          if (player && player.playing) stopPlayback();
          prSetup();
          // 4.99.4: My strums may have changed since (the strum builder): list them again, keeping the choice
          { const sel = $p('prStrum'); const was = sel.value; prStrumOptions(sel, was, { extra: [...sel.options].filter((o) => !o.parentElement || o.parentElement === sel).filter((o) => !window.ukemusic.strums.some((x) => x.pattern === o.value) && !(window.ukeMyStrums ? window.ukeMyStrums() : []).some((m) => m.pattern === o.value)).map((o) => [o.value, o.textContent]) }); if ([...sel.options].some((o) => o.value === was)) sel.value = was; }
          prStrumOptionsB();
          if (!pr.progress) prLoadProgress(); // opened straight into an exercise (from a song): Start needs it (4.60)
          prSyncInstrument();
          const tempo = Number(effectiveConfig()?.song?.tempo);
          if (!pr.opened && tempo) $p('prTempo').value = String(Math.max(50, Math.min(120, tempo)));
          pr.opened = true;
          // 4.94.2: already open (an exercise opened from My Practice's home, say): the page behind
          // stays as it is (taking it again would keep it inert after Close)
          const already = !practiceEl.hidden;
          if (!already) pr.returnFocus = document.activeElement;
          // 5.8.2: never a dialog (About, Settings, Learn, How it works…): one opened from here, or from
          // the menu, would show over My Practice but take no clicks or keys, and the app would look stuck
          if (!already) pr.inertElements = [...document.body.children].filter((el) => el !== practiceEl && el.tagName !== 'DIALOG' && !['SCRIPT','STYLE'].includes(el.tagName) && !el.contains(practiceEl)).map((el) => ({ el, inert: el.inert }));
          if (!already) for (const item of pr.inertElements) item.el.inert = true;
          practiceEl.hidden = false;
          practiceEl.focus();
          if (typeof exId === 'string' && PL.EXERCISES.some((e) => e.id === exId)) prOpen(exId);
          else prShowHome();
        }
        function closePractice() {
          prKeepAwake(false);
          prEarTestShow(false);
          prDelayShow(false);
          prSaveSettings();
          pr.sessionInstrument = null; // next time: your instrument again
          prCancelAttempt();
          if (player && player.playing) prStop();
          prSessionEnd();
          if (pr.planEditing) prSongEditDone();   // 5.8: an edit in progress is saved
          pr.routine = null;
          pr.fromSong = null;   // 5.3
          pr.openSong = null;
          $p('prRoutineBar').hidden = true;
          practiceEl.hidden = true;
          for (const item of pr.inertElements || []) item.el.inert = item.inert;
          if (pr.returnFocus?.isConnected) pr.returnFocus.focus();
        }
        window.ukemusicPractice = openPractice;
        window.ukemusicPracticeState = pr;   // for the tests
        pr.save = () => prSaveProgress();    // for the tests and the UI review
        document.getElementById('practiceButton')?.addEventListener('click', () => openPractice()); // 4.19: Practice is on the songs screen
        document.getElementById('libPractice').addEventListener('click', () => openPractice());
        // 5.4: practice from another device came in through Dropbox: show it, if the home is showing
        window.addEventListener('ukemusic-practice-synced', () => { if (!practiceEl.hidden && pr.view === 'home') prRenderHome(); });
        // 4.88: a page-turner pedal (it sends one of these keys) works like Space: Start and Stop, or +1 change
        const PEDAL_KEYS = ['PageDown', 'PageUp', 'ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp'];
        window.addEventListener('keydown', (event) => {
          if (practiceEl.hidden || document.querySelector('dialog[open]')) return;
          if (event.key === 'Tab') {
            const focusable = [...practiceEl.querySelectorAll('button, input, select, summary, [tabindex]')].filter((el) => !el.disabled && el.getClientRects().length);
            const first = focusable[0], last = focusable[focusable.length - 1];
            if (event.shiftKey && (document.activeElement === first || document.activeElement === practiceEl)) { event.preventDefault(); last?.focus(); }
            else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
          } else if (event.key === 'Escape') {
            event.preventDefault();
            if (pr.view === 'player') {
              if (pr.routine) prRoutineEnd();
              else prShowHome();
            } else {
              closePractice();
            }
          } else if ((event.key === ' ' || event.code === 'Space' || (PEDAL_KEYS.includes(event.key) && !event.target.closest?.('#prControls'))) && pr.view === 'player' && !/INPUT|SELECT|TEXTAREA/.test(event.target.tagName)) {
            event.preventDefault();
            if (pr.mode === 'oneminute') {
              if (pr.oneMinute && pr.oneMinute.running) prOneMinuteCount();
              else prOneMinuteStart();
              return;
            }
            if (player && player.playing) prStop();
            else prStart();
          }
        });
