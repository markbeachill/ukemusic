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
        const CE = window.ukemusic.chordEar;           // 5.1: which chord the microphone hears
        const PIC = window.ukemusic.practicePictures;  // 4.87: the drawings on cards and slides
        const pr = { view: 'home', cat: 'warmup', mode: 'strum', exId: null, schedule: null, from: 0, raf: null, stopping: false, shown: {}, changesBase: 0, barBase: 0, tick: null, progress: null, session: null, routine: null };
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
        // whose shapes they are: Free Practice drills shapes, so it's the ukulele's
        const prShapesOf = (id) => window.ukemusic.instrument?.(id)?.shapesFrom || id;
        function prInstrument() { return $p('prInstrument')?.value || prShapesOf(songInstrument(effectiveConfig()).id); }
        // 4.60: Free Practice is for your instrument: the open song's, else the default (Settings →
        // All songs). The menu in an exercise changes it until you close Free Practice; it isn't
        // kept with the exercise (it used to be, so Free Practice stayed on the first instrument).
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
          return window.ukemusic.diagramSvg({ ...definition, name }, { left_handed: $p('prLeftHanded')?.checked, show_fingers: true, hide_name: !named }); // 5.1: on the stage the name is big above it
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
            PP.write(songsFolder(), pr.progress);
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
            pr.progress = PP.logSession(pr.progress, pr.session.exId, { date: todayKey(), seconds: pr.session.seconds, tempo: pr.session.tempo ? prTempo() : null });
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
          if (!pr.exId || !pr.progress || pr.restoring || pr.routine) return;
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
        function prQuickLinks() {
          const buttons = (pr.progress.recent || []).map(prShortcut).filter(Boolean);
          $p('prRecent').hidden = !buttons.length;
          $p('prRecentCards').replaceChildren(...buttons);
        }
        // ── 4.87: the top of the home screen ──
        // Today's practice: three exercises chosen for today (src/practice-plan.js), run like a routine
        function prRenderToday() {
          const today = todayKey();
          const plan = PLN.suggest(pr.progress, today);
          const card = $p('prTodayCard');
          card.innerHTML = `<div class="pr-today-words"><span class="pr-kicker">Today’s practice · about ${plan.minutes} minutes</span>
              <ol class="pr-today-steps">${plan.steps.map((st) => `<li style="--pr-cat:${prColour(st.cat)}"><span class="pr-today-pic">${PIC.forExercise(prExerciseFor(PL.EXERCISES.find((x) => x.id === st.id)), prFamily())}</span><span class="pr-today-name">${escapeHtmlText(prExerciseFor(PL.EXERCISES.find((x) => x.id === st.id)).title)}</span><span class="pr-today-min">${st.today ? '✓ done today' : st.minutes + ' min'}</span></li>`).join('')}</ol>
              <p class="pr-today-why">${escapeHtmlText(plan.reason)}</p></div>
            <button type="button" id="prTodayStart" class="primary pr-today-start">▶ Start</button>`;
          card.querySelector('#prTodayStart').addEventListener('click', () => {
            pr.routine = { routine: { name: plan.name, steps: plan.steps.map((st) => ({ id: st.id, minutes: st.minutes })) }, step: 0 };
            prRoutineStep();
          });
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
          $p('prPathNote').textContent = doneCount === steps.length ? 'all done ✓' : `a suggested order · ${doneCount} of ${steps.length} done`;
          if (pr.pathFor !== doneCount) { $p('prPathSection').open = doneCount < steps.length; pr.pathFor = doneCount; }
          $p('prPath').replaceChildren(...steps.map((st) => {
            const li = document.createElement('li');
            const b = document.createElement('button');
            b.type = 'button'; b.className = `pr-path-step ${st.state}`; b.dataset.ex = st.id; b.style.setProperty('--pr-cat', prColour(st.cat));
            b.title = st.why;
            b.innerHTML = `<span class="pr-path-num">${st.state === 'done' ? '✓' : st.number}</span><span class="pr-path-words"><strong>${escapeHtmlText(st.name)}</strong><span>${escapeHtmlText(st.state === 'next' ? st.why : prExerciseFor(PL.EXERCISES.find((x) => x.id === st.id)).title)}</span></span>`;
            b.addEventListener('click', () => prOpen(st.id));
            li.appendChild(b);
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
          prQuickLinks();
          prRenderToday();
          prRenderWeek();
          prRenderPath();
          prRenderSongPlans();
          for (const holder of practiceEl.querySelectorAll('.pr-foot-pic[data-pic]')) if (!holder.firstChild) holder.innerHTML = PIC.named(holder.dataset.pic);
          prUpdateMobile();
          $p('prCats').replaceChildren(...PL.CATEGORIES.map((c) => {
            const b = document.createElement('button');
            b.type = 'button';
            b.className = `pr-cat${c.id === pr.cat ? ' active' : ''}`;
            b.dataset.cat = c.id;
            b.style.setProperty('--pr-cat', prColour(c.id));
            b.setAttribute('aria-pressed', String(c.id === pr.cat));
            const count = c.id === 'routine' ? (pr.progress.routines || []).length : PL.EXERCISES.filter((e) => e.cat === c.id).length;
            b.innerHTML = `<span class="pr-cat-dot" aria-hidden="true"></span><span>${escapeHtmlText(c.name)}</span><span class="pr-cat-count">${count}</span>`;
            b.addEventListener('click', () => { pr.cat = c.id; prRenderHome(); });
            return b;
          }));
          const cat = PL.CATEGORIES.find((c) => c.id === pr.cat) || PL.CATEGORIES[0];
          $p('prCatTitle').textContent = cat.name;
          $p('prCatAim').textContent = cat.aim;
          practiceEl.querySelector('.pr-home-main').style.setProperty('--pr-cat', prColour(cat.id));
          const routines = cat.id === 'routine';
          $p('prCards').hidden = routines;
          $p('prRoutines').hidden = !routines;
          if (routines) {
            prRenderRoutines();
            return;
          }
          $p('prCards').replaceChildren(...PL.EXERCISES.filter((x) => x.cat === cat.id).map((x) => prExerciseFor(x)).map((e) => {
            const card = document.createElement('button');
            card.type = 'button';
            card.className = 'pr-card';
            card.dataset.ex = e.id;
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
            card.classList.add(`pr-${state}`);
            card.innerHTML = `<span class="pr-card-pic">${PIC.forExercise(e, prFamily())}<span class="pr-state ${state}">${{ new: 'New', tried: 'Started', clean: '✓ Clean' }[state]}</span></span>
              <span class="pr-card-top"><strong>${escapeHtmlText(e.title)}</strong><span class="pr-badge ${e.level.toLowerCase()}">${e.level}</span></span>
              <span class="pr-card-aim">${escapeHtmlText(e.aim)}</span>
              <span class="pr-card-meta">${meta.length ? escapeHtmlText(meta.join(' · ')) : 'Not tried yet'}</span>`;
            card.addEventListener('click', () => prOpen(e.id));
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
          pr.view = 'home';
          pr.exId = null;
          $p('prHome').hidden = false;
          practiceEl.querySelector('.practice-body').hidden = true;
          $p('prBack').hidden = true;
          $p('prLevel').hidden = true;
          $p('prTimer').hidden = true;
          $p('prClean').hidden = true;
          $p('prTitle').textContent = 'Free Practice';
          practiceEl.dataset.view = 'home';
          practiceEl.style.removeProperty('--pr-cat');
          prRenderHome();
          $p('prHelpButton').focus();
          prIntro('tour');
        }

        // Open an exercise: its trainer, with its preset (and your last tempo)
        function prOpen(exId, { keepGoing = false, settings = null, reset = false } = {}) {
          if (!PL.EXERCISES.some((x) => x.id === exId)) return;
          pr.passage = null;   // 4.99.21: a song's passage is only for its plan step
          if (!reset) prSaveSettings();
          prEarTestStop();
          prCancelAttempt();
          prSessionEnd();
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
          $p('prTitle').textContent = e.title;
          $p('prLevel').textContent = e.level;
          $p('prLevel').className = `pr-level pr-badge ${e.level.toLowerCase()}`;
          $p('prLevel').hidden = false;
          $p('prTimer').hidden = false;
          $p('prTimer').textContent = '⏱ 0:00';
          pr.finishedSeconds = 0;
          $p('prClean').hidden = ['oneminute', 'metronome', 'noodle'].includes(e.mode);
          prShowMode(e.mode, { quiet: true });
          for (const row of practiceEl.querySelectorAll('.pr-memory-row')) row.hidden = !e.memory; // 4.61
          for (const row of practiceEl.querySelectorAll('.pr-strum-extra')) row.hidden = !['learn-strum', 'strum-switch', 'metronome-strum'].includes(e.id); // 4.99.5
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
          $p('prHelpButton').focus();
          prIntro(e.mode);
        }
        function prSettingsOpen(open) {
          practiceEl.classList.toggle('pr-settings-open', open);
          $p('prSettingsLabel').textContent = open ? ' Hide settings' : ' Settings';
          $p('prSettingsToggle').setAttribute('aria-expanded', String(open));
        }
        // The first time Free Practice opens, and the first time each kind of exercise does: its slides
        function prIntro(key) {
          if (!pr.progress || pr.restoring) return;
          if (pr.routine || pr.songPlanOpening) return;   // 4.99.20: not in the middle of a plan (a line above the exercise says ? explains it)
          pr.progress.seen = pr.progress.seen || {};
          if (pr.progress.seen[key]) return;
          pr.progress.seen[key] = true;
          prSaveProgress();
          prHelp();
        }

        // ── Routines ──
        function prSettingsDescription(id, settings) {
          const e = PL.EXERCISES.find((item) => item.id === id);
          if (!e || !settings || !Object.keys(settings).length) return 'Exercise defaults';
          const values = { ...e.set, ...settings };
          const parts = []; // (the instrument is yours, not the routine's: 4.60)
          if (['change','oneminute'].includes(e.mode)) parts.push((values.prFromRoot || 'C') + (values.prFromType || '') + ' → ' + (values.prToRoot || 'F') + (values.prToType || ''));
          if (e.mode === 'strum') parts.push(values.prChords || 'C', values.prStrum === 'own' ? values.prStrumOwn : values.prStrum);
          if (e.mode === 'spider') parts.push('start at fret ' + (values.prStartFret || 1));
          if (e.mode === 'drill') parts.push(values.prDrillSet);
          if (e.mode === 'blues') parts.push('key ' + values.prBluesKey);
          if (e.mode === 'noodle') parts.push('key ' + values.prNoodleKey, PL.NOODLE_SETS[values.prNoodleNotes]?.name);
          if (e.mode === 'notes') parts.push(values.prNotesKind === 'picking' ? values.prPickChords : 'key ' + values.prScaleRoot);
          if (e.mode !== 'oneminute') parts.push((values.prTempo || 80) + ' bpm');
          return parts.filter(Boolean).join(' · ');
        }
        function prRenderRoutines() {
          const holder = $p('prRoutines');
          holder.replaceChildren();
          const routines = pr.progress.routines || [];
          routines.forEach((r, index) => {
            const minutes = r.steps.reduce((a, s) => a + Number(s.minutes || 0), 0);
            const card = document.createElement('div');
            card.className = 'pr-routine';
            card.innerHTML = `<div class="pr-routine-head"><strong>${escapeHtmlText(r.name)}</strong><span class="muted">${minutes} min</span></div>
              <ol>${r.steps.map((s) => `<li>${escapeHtmlText(PL.EXERCISES.find((e) => e.id === s.id)?.title || s.id)} <span class="muted">· ${s.minutes} min</span></li>`).join('')}</ol>`;
            const row = document.createElement('div');
            row.className = 'pr-routine-actions';
            const start = Object.assign(document.createElement('button'), { type: 'button', className: 'primary', textContent: '▶ Start' });
            start.dataset.routine = String(index);
            start.addEventListener('click', () => prRoutineStart(index));
            const edit = Object.assign(document.createElement('button'), { type: 'button', textContent: 'Edit' });
            edit.addEventListener('click', () => prRoutineEdit(index));
            const del = Object.assign(document.createElement('button'), { type: 'button', textContent: 'Delete' });
            del.addEventListener('click', () => {
              pr.progress.routines.splice(index, 1);
              prSaveProgress();
              prRenderHome();
            });
            row.append(start, edit, del);
            card.appendChild(row);
            holder.appendChild(card);
          });
          const add = Object.assign(document.createElement('button'), { type: 'button', className: 'pr-routine-add', textContent: '+ New routine' });
          add.addEventListener('click', () => prRoutineEdit(-1));
          holder.appendChild(add);
        }
        function prRoutineEdit(index) {
          const holder = $p('prRoutines');
          const routine = index >= 0 ? JSON.parse(JSON.stringify(pr.progress.routines[index])) : { name: 'My routine', steps: [{ id: 'spider-1234', minutes: 2 }] };
          const form = document.createElement('div');
          form.className = 'pr-routine pr-routine-edit';
          const draw = () => {
            form.innerHTML = '';
            const name = Object.assign(document.createElement('input'), { type: 'text', value: routine.name, className: 'pr-routine-name' });
            name.addEventListener('input', () => { routine.name = name.value; });
            name.setAttribute('aria-label', 'Routine name');
            form.appendChild(name);
            routine.steps.forEach((step, k) => {
              const line = document.createElement('div');
              line.className = 'pr-step';
              const sel = document.createElement('select');
              for (const c of PL.CATEGORIES.filter((x) => x.id !== 'routine')) {
                const group = document.createElement('optgroup');
                group.label = c.name;
                for (const e of PL.EXERCISES.filter((x) => x.cat === c.id)) group.appendChild(new Option(e.title, e.id));
                sel.appendChild(group);
              }
              sel.setAttribute('aria-label', 'Exercise for step ' + (k + 1));
              sel.value = step.id;
              sel.addEventListener('change', () => { step.id = sel.value; delete step.settings; if (step.id === 'one-minute') step.minutes = 1; draw(); });
              const mins = Object.assign(document.createElement('input'), { type: 'number', min: 1, max: 30, value: step.minutes, className: 'pr-step-min' });
              mins.setAttribute('aria-label', 'Minutes for step ' + (k + 1));
              mins.disabled = step.id === 'one-minute';
              if (mins.disabled) mins.value = step.minutes = 1;
              mins.addEventListener('change', () => { step.minutes = Math.max(1, Math.min(30, Number(mins.value) || 1)); });
              const rm = Object.assign(document.createElement('button'), { type: 'button', textContent: '✕', title: 'Remove this step' });
              rm.addEventListener('click', () => { routine.steps.splice(k, 1); draw(); });
              const personalise = Object.assign(document.createElement('button'), { type: 'button', textContent: 'Use my saved settings' });
              personalise.addEventListener('click', () => { step.settings = JSON.parse(JSON.stringify(pr.progress.preferences?.[step.id] || {})); draw(); });
              const up = Object.assign(document.createElement('button'), { type: 'button', textContent: '↑', disabled: k === 0, title: 'Move step up' });
              const down = Object.assign(document.createElement('button'), { type: 'button', textContent: '↓', disabled: k === routine.steps.length - 1, title: 'Move step down' });
              up.addEventListener('click', () => { [routine.steps[k - 1], routine.steps[k]] = [routine.steps[k], routine.steps[k - 1]]; draw(); });
              down.addEventListener('click', () => { [routine.steps[k + 1], routine.steps[k]] = [routine.steps[k], routine.steps[k + 1]]; draw(); });
              const summary = document.createElement('span'); summary.className = 'pr-settings-summary';
              summary.textContent = step.settings ? prSettingsDescription(step.id, step.settings) : 'Exercise defaults (configure the exercise first, then use its saved settings).';
              line.append(sel, mins, Object.assign(document.createElement('span'), { textContent: 'min' }), up, down, rm, personalise, summary);
              form.appendChild(line);
            });
            const actions = document.createElement('div');
            actions.className = 'pr-routine-actions';
            const addStep = Object.assign(document.createElement('button'), { type: 'button', textContent: '+ Add an exercise' });
            addStep.addEventListener('click', () => { routine.steps.push({ id: 'chord-change', minutes: 2, settings: JSON.parse(JSON.stringify(pr.progress.preferences?.['chord-change'] || {})) }); draw(); });
            const save = Object.assign(document.createElement('button'), { type: 'button', className: 'primary', textContent: 'Save routine' });
            save.addEventListener('click', () => {
              if (!routine.steps.length) return;
              routine.name = routine.name.trim() || 'My routine';
              if (index >= 0) pr.progress.routines[index] = routine;
              else pr.progress.routines.push(routine);
              prSaveProgress();
              prRenderHome();
            });
            const cancel = Object.assign(document.createElement('button'), { type: 'button', textContent: 'Cancel' });
            cancel.addEventListener('click', () => prRenderHome());
            actions.append(addStep, save, cancel);
            form.appendChild(actions);
          };
          draw();
          holder.replaceChildren(form);
        }
        // ── 4.99.6: Practise a song (src/song-practice.js): a song's plan runs as a routine, and is kept ──
        // 4.99.20: first a preview (what it is, how long, start at any step, Edit plan), unless
        // { preview: false } (the Practice tab's own Practise this plan)
        function prSongPractice(plan, { preview = true, step = 0 } = {}) {
          if (!plan || !plan.steps || !plan.steps.length) return;
          pr.songPlanOpening = true;   // Free Practice's own first-time tour waits for another time
          try { openPractice(); } finally { pr.songPlanOpening = false; }
          if (!pr.progress) prLoadProgress();
          if (preview) { prPlanPreview(plan); return; }
          const others = (pr.progress.songPlans || []).filter((p) => p.title !== plan.title);
          pr.progress.songPlans = [{ title: plan.title, date: todayKey(), routine: plan }, ...others].slice(0, 6);
          prSaveProgress();
          pr.routine = { routine: plan, step: Math.max(0, Math.min(plan.steps.length - 1, step)) };
          prRoutineStep();
        }
        const prPlanMinutes = (plan) => plan.steps.reduce((n, st) => n + (Number(st.minutes) || 2), 0);
        function prPlanPreview(plan) {
          const d = $p('prPlanPreview');
          $p('prPlanPreviewTitle').textContent = plan.name || 'Practice plan';
          $p('prPlanPreviewWhat').textContent = `${plan.steps.length} step${plan.steps.length === 1 ? '' : 's'} · about ${prPlanMinutes(plan)} minutes${plan.own ? ' · this song\'s own plan' : ' · made from the song'}`;
          $p('prPlanPreviewIntro').hidden = !plan.intro;
          $p('prPlanPreviewIntro').textContent = plan.intro || '';
          const start = (i) => { d.close(); prSongPractice(plan, { preview: false, step: i }); };
          $p('prPlanPreviewSteps').replaceChildren(...plan.steps.map((st, i) => {
            const li = document.createElement('li');
            const b = document.createElement('button');
            b.type = 'button';
            b.title = `Begin at step ${i + 1}`;
            b.append(st.label || prExerciseFor(PL.EXERCISES.find((x) => x.id === st.id) || { title: st.id }).title, Object.assign(document.createElement('span'), { className: 'min', textContent: ` · ${st.minutes} min${st.settings?.prTempo ? ` at ${st.settings.prTempo}` : ''}` }));
            if (st.note) b.appendChild(Object.assign(document.createElement('span'), { className: 'note', textContent: st.note }));
            b.addEventListener('click', () => start(i));
            li.appendChild(b);
            return li;
          }));
          const canEdit = Boolean(plan.song && window.ukemusicEditSongPlan && (!window.ukemusicCanEditSongPlan || window.ukemusicCanEditSongPlan()));
          $p('prPlanPreviewEdit').hidden = !canEdit;
          $p('prPlanPreviewEdit').onclick = () => { d.close(); window.ukemusicEditSongPlan(plan.song); };
          $p('prPlanPreviewStart').onclick = () => start(0);
          $p('prPlanPreviewCancel').onclick = () => d.close();
          if (!d.open) d.showModal();
          $p('prPlanPreviewStart').focus();
        }
        function prRenderSongPlans() {
          const plans = (pr.progress && pr.progress.songPlans) || [];
          $p('prSongPlanCards').replaceChildren(...plans.map((p) => {
            const row = document.createElement('div');
            row.className = 'pr-song-plan';
            const go = document.createElement('button');
            go.type = 'button';
            go.className = 'pr-shortcut';
            go.title = (p.routine.steps || []).map((st, i) => `${i + 1}. ${st.label || st.id}`).join('\n');
            go.innerHTML = `<strong>${escapeHtmlText(p.title)}</strong><span>${p.routine.steps.length} steps · about ${p.routine.steps.reduce((n, st) => n + (st.minutes || 2), 0)} min${p.date ? ` · last ${p.date.slice(5).split('-').reverse().join('/')}` : ''}</span>`;
            go.addEventListener('click', () => prSongPractice({ ...p.routine }));   // its preview first (4.99.20)
            const remove = document.createElement('button');
            remove.type = 'button';
            remove.className = 'pr-song-plan-remove';
            remove.textContent = 'Remove';
            remove.title = `Take ${p.title} off this list`;
            remove.addEventListener('click', () => { pr.progress.songPlans = plans.filter((x) => x !== p); prSaveProgress(); prRenderSongPlans(); });
            row.append(go, remove);
            return row;
          }));
        }
        window.ukemusicPractiseSong = prSongPractice;
        // A routine runs its exercises one after another, each for its minutes (counted while playing)
        function prRoutineStart(index) {
          const routine = (pr.progress.routines || [])[index];
          if (!routine || !routine.steps.length) return;
          pr.routine = { routine, step: 0 };
          prRoutineStep();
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
          if (step.from && step.to) {
            prChordSelects($p('prFromRoot'), $p('prFromType'), step.from);
            prChordSelects($p('prToRoot'), $p('prToType'), step.to);
            for (const id of ['prFromRoot', 'prFromType', 'prToRoot', 'prToType']) $p(id).dispatchEvent(new Event('change'));
          }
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
            ? `Step ${r.step + 1} again${step.kind ? ` · ${step.kind}` : ''} · ${when}`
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
          prCancelAttempt();
          prSessionEnd();
          if (r.only) { prRoutineEnd(true); return; }   // 4.99.20: one step again, then back to the end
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
          pr.songPlanOpening = Boolean(r);   // 4.99.20: the end of a plan isn't the moment for Free Practice's tour
          try { prShowHome(); } finally { pr.songPlanOpening = false; }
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
              again.addEventListener('change', () => { if (again.value === '') return; done.remove(); pr.routine = { routine: r.routine, step: Number(again.value), only: true }; prRoutineStep(); });
              row.append(play, chords, again);
              done.append(row);
            }
            $p('prTodayCard').prepend(done); $p('prHome').scrollTop = 0;
          }
        }

        // ── Setup (once) ──
        function prSetup() {
          if (pr.ready) return;
          pr.ready = true;
          prStrumOptions($p('prStrum'), 'Island (calypso)', { extra: [['ladder', 'Rhythm ladder: quarters → eighths → triplets → sixteenths → syncopation'], ['own', 'Type your own…']] })
          prStrumOptionsB();;
          prStrumOptions($p('prBluesStrum'), 'Swing / shuffle');
          prStrumOptions($p('prChangeStrum'), 'Simple');
          prStrumOptions($p('prNoodleStrum'), 'Island (calypso)');
          $p('prProgression').replaceChildren(new Option('Your own chords', ''), ...PL.PROGRESSIONS.map((p) => new Option(p.name, p.id)));
          $p('prProgKey').replaceChildren(...PL.KEYS.map((k) => new Option(k, k)));
          $p('prNoodleBacking').replaceChildren(...PL.PROGRESSIONS.map((p) => new Option(p.name, p.id)), new Option('12-bar blues', 'blues'), new Option('One chord (a drone)', 'drone'));
          $p('prNoodleKey').replaceChildren(...PL.KEYS.map((k) => new Option(k, k)));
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
          $p('prEarTestButton').addEventListener('click', () => prEarTestShow($p('prEarTest').hidden));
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
          $p('prListenToggle').addEventListener('click', () => { if (pr.oneMinute?.running) return; $p('prListen').checked = !$p('prListen').checked; prListenSave(); prListenShow(); prChanged(); });
          $p('prListen').addEventListener('change', () => { prListenSave(); prListenShow(); });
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
          const result = PP.logClean(pr.progress, pr.exId, { date: todayKey(), tempo, context, settings: prCaptureSettings() });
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
          $p('prHelpTitle').textContent = id ? 'How it works' : 'How Free Practice works';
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
            frame.title = 'Print the Free Practice guide';
            frame.style.cssText = 'position:fixed;width:1px;height:1px;left:-10000px';
            frame.onload = () => { frame.contentWindow.addEventListener('afterprint', () => frame.remove(), { once: true }); frame.contentWindow.focus(); frame.contentWindow.print(); };
            frame.srcdoc = html;
            document.body.append(frame);
            return;
          }
          note.textContent = 'Making the PDF…';
          try {
            const file = await window.ukemusic.practiceChartPdf({ songsFolder: songsFolder(), fileName: 'Free Practice guide.pdf', html });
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
            const half = $p('prEvery').value === 'half';
            const pattern = $p('prChangeStrum').value;
            const barList = Array.from({ length: n }, (_, i) => ({ chords: half ? [from, to] : [i % 2 ? to : from], pattern }));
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
              $p('prNowDiagram').innerHTML = nowName ? '<div class="pr-memory-q" aria-label="Find this chord">?</div>' : '';
              $p('prNowNote').textContent = '';
            }
            if (pr.shown.next !== `?${nextName}`) {
              pr.shown.next = `?${nextName}`;
              $p('prNextName').textContent = numeral(nextName) || '–';
              $p('prNextDiagram').innerHTML = '';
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
              $p('prNowDiagram').innerHTML = now && now !== 'N.C.' ? prDiagram(now) : '';
              $p('prNowNote').textContent = ex.shapes && pr.mode === 'blues' && $p('prShuffle').checked ? 'No shuffle shape for this chord: play it as it is.' : '';
            }
          }
          if (pr.shown.next !== next) {
            pr.shown.next = next;
            $p('prNextName').textContent = next || '–';
            $p('prNextDiagram').innerHTML = next && next !== 'N.C.' ? prDiagram(next) : '';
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
          // 5.1: after the count-in the hand picture goes, and the space above the board with it
          const top = handAway ? fb.Y0 - 34 : 0;
          if (fb.top !== top) { fb.top = top; fb.svg.setAttribute('viewBox', `0 ${top} ${fb.width} ${fb.height - top}`); }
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
          }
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
          if (!navigator.mediaDevices?.getUserMedia) throw new Error('This browser can’t use the microphone.');
          const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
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
              ear.onStrum?.(ear.strums);
              const t = setTimeout(() => { ear.timers.delete(t); if (pr.ear === ear) ear.hear(now); }, 200);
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
          const ear = pr.ear;
          if (!ear) return;
          pr.ear = null;
          clearInterval(ear.timer);
          for (const t of ear.timers) clearTimeout(t);
          for (const track of ear.stream.getTracks()) track.stop();
          ear.ctx.close().catch(() => {});
        }
        // ── 5.1: Test the chord listener (the foot of the home screen) ──
        // Each strum, listed with the chord heard: to see whether the microphone hears your chords
        function prEarTestShow(open) {
          $p('prEarTest').hidden = !open;
          $p('prEarTestButton').setAttribute('aria-expanded', String(open));
          if (open) { $p('prEarTest').scrollIntoView?.({ block: 'nearest', behavior: 'smooth' }); $p('prEarTestStart').focus(); } else prEarTestStop();
        }
        async function prEarTestStart() {
          if (pr.oneMinute?.running) return;
          const shift = prSoundShift();
          const typed = $p('prEarTestChords').value.split(/[\s,]+/).filter((c) => CE.isKnownChord(c));
          const listenFor = typed.length ? typed.map((c) => CE.shiftChord(c, shift)) : CE.TEST_CHORDS;
          $p('prEarTestNote').textContent = 'Asking for the microphone…';
          let ear;
          try { ear = await prEarStart({ listenFor }); }
          catch (error) {
            $p('prEarTestNote').textContent = `The microphone isn’t available (${String(error.message || error.name || error).slice(0, 90)}).`;
            return;
          }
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
          if (!pr.earTest) return;
          if (pr.ear === pr.earTest) prEarStop();
          pr.earTest = null;
          $p('prEarTestStart').disabled = false;
          $p('prEarTestStop').disabled = true;
          $p('prEarTestChords').disabled = false;
          $p('prEarTestNote').textContent = 'Stopped. Press Start listening to listen again.';
        }
        function prListenSave() {
          if (!pr.progress) return;
          pr.progress.preferences = pr.progress.preferences || {};
          pr.progress.preferences.micListen = $p('prListen').checked;
          prSaveProgress();
        }
        function prListenShow() {
          const on = $p('prListen').checked;
          $p('prListenToggle').hidden = pr.mode !== 'oneminute';
          $p('prListenToggle').setAttribute('aria-pressed', String(on));
          $p('prListenText').textContent = `Count by listening: ${on ? 'on' : 'off'}`;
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
          $p('prListenToggle').disabled = true;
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
          $p('prListenToggle').disabled = false;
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
          pr.progress = PP.logScore(pr.progress, attempt.exId, { date: todayKey(), count, label: attempt.label });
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
          // 4.94.2: already open (an exercise opened from Free Practice's home, say): the page behind
          // stays as it is (taking it again would keep it inert after Close)
          const already = !practiceEl.hidden;
          if (!already) pr.returnFocus = document.activeElement;
          if (!already) pr.inertElements = [...document.body.children].filter((el) => el !== practiceEl && el !== $p('prHelpDialog') && el !== $p('prPlanPreview') && el.id !== 'askDialog' && !['SCRIPT','STYLE'].includes(el.tagName) && !el.contains(practiceEl)).map((el) => ({ el, inert: el.inert }));
          if (!already) for (const item of pr.inertElements) item.el.inert = true;
          practiceEl.hidden = false;
          practiceEl.focus();
          if (typeof exId === 'string' && PL.EXERCISES.some((e) => e.id === exId)) prOpen(exId);
          else prShowHome();
        }
        function closePractice() {
          prKeepAwake(false);
          prEarTestStop();
          prSaveSettings();
          pr.sessionInstrument = null; // next time: your instrument again
          prCancelAttempt();
          if (player && player.playing) prStop();
          prSessionEnd();
          pr.routine = null;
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
