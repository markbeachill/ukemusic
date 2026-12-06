const { contextBridge, ipcRenderer } = require('electron');
const parse = require('./parser');
const renderHtml = require('./renderer-html');
const renderMarkdown = require('./renderer-markdown');
const { transposeIR } = require('./transpose');
const songLibrary = require('./song-library');
const versions = require('./versions');
const lyrics = require('./renderer-lyrics');
const { buildSchedule } = require('./playback-schedule');
const karaoke = require('./karaoke');
const instruments = require('./instruments');
const capoTools = require('./capo');
const strumLibrary = require('./strums');
const tabTools = require('./tab');
const chordSheet = require('./chord-sheet');
const keys = require('./keys');
const chordpro = require('./chordpro');
const { getChordDefinition } = require('./chord-library');
const { createUkemusicEditor } = require('./codemirror-ukemusic');
const shapes = require('./shapes');
const rekey = require('./rekey');
const setlistTools = require('./setlists');
const strumBox = require('./strum-box');
const renderDiagramSvg = require('./diagram-svg');
const instrumentHelp = require('./instrument-help');   // 4.99.3
const songPractice = require('./song-practice');   // 4.99.6
const gigChecks = require('./gig-check');   // 4.99.12
const guide = require('./guide');
const about = require('./about');
const training = require('./training');
const fingerExercises = require('./finger-exercises');
const noteExercises = require('./note-exercises');
const practiceCatalog = require('./practice-catalog');
const practiceProgress = require('./practice-progress');



let editorInstance = null;

function dispatchEditorEvent(detail) {
  window.dispatchEvent(new CustomEvent('ukemusic:editor-update', { detail }));
}

function ensureEditorManager() {
  return {
    init(selector, options = {}) {
      const host = document.querySelector(selector);
      if (!host) {
        throw new Error(`Editor host not found for selector: ${selector}`);
      }

      const fallbackSelector = options.fallbackSelector || null;
      const fallbackTextarea = fallbackSelector ? document.querySelector(fallbackSelector) : null;

      if (editorInstance && typeof editorInstance.destroy === 'function') {
        editorInstance.destroy();
        editorInstance = null;
      }

      const instance = createUkemusicEditor({
        parent: host,
        value: options.value || '',
        theme: options.theme || 'auto',
        fallbackTextarea,
        onFallbackRequired: () => {
          if (fallbackTextarea) {
            fallbackTextarea.hidden = false;
            fallbackTextarea.style.display = '';
          }
        },
        onUpdate: (detail) => dispatchEditorEvent(detail)
      });

      if (!instance) {
        if (fallbackTextarea) {
          fallbackTextarea.hidden = false;
          fallbackTextarea.style.display = '';
          fallbackTextarea.value = options.value || '';
          fallbackTextarea.focus();
        }
        return { usingCodeMirror: false };
      }

      editorInstance = instance;
      return { usingCodeMirror: true };
    },
    isAvailable() {
      return Boolean(editorInstance);
    },
    getValue() {
      return editorInstance ? editorInstance.getValue() : null;
    },
    setValue(value) {
      if (editorInstance) {
        editorInstance.setValue(value);
      }
    },
    loadValue(value) {
      if (editorInstance) {
        if (editorInstance.loadValue) editorInstance.loadValue(value);
        else editorInstance.setValue(value);
      }
    },
    focus() {
      if (editorInstance) {
        editorInstance.focus();
      }
    },
    getCursor() {
      return editorInstance ? editorInstance.getCursor() : null;
    },
    contextPoint(x, y) {
      return editorInstance && editorInstance.contextPoint ? editorInstance.contextPoint(x, y) : null;
    },
    execCommand(command) {
      return editorInstance ? editorInstance.execCommand(command) : false;
    },
    goToLine(line) {
      if (editorInstance) editorInstance.goToLine(line);
    },
    insertText(text, back) {
      if (editorInstance && editorInstance.insertText) editorInstance.insertText(text, back);
    },
    topLine() {
      return editorInstance ? editorInstance.topLine() : 1;
    },
    setTheme(theme) {
      if (editorInstance && typeof editorInstance.setTheme === 'function') {
        editorInstance.setTheme(theme);
      }
    }
  };
}

contextBridge.exposeInMainWorld('ukemusic', {
  // 4.61: the web player (the same code, built for the browser) or the desktop app
  isWeb: typeof process !== 'undefined' && process.platform === 'web',
  // 4.61: Chords by key (My Practice): the page, and the desktop's PDF of it in "Practice sheets"
  keyCharts: {
    chartHtml: (options) => require('./key-charts').chartHtml(options),
    chartKeys: (instrumentId) => require('./key-charts').chartKeys(instrumentId),
    keyRow: (key) => require('./key-charts').keyRow(key),
    PROGRESSIONS: require('./key-charts').PROGRESSIONS,
    progressionIn: (id, key) => require('./key-charts').progressionIn(id, key),
    keyName: (id, key) => require('./key-charts').keyName(id, key),
    relativeMinor: (key) => require('./key-charts').relativeMinor(key)
  },
  practiceChartPdf: (payload) => ipcRenderer.invoke('practice:chartPdf', payload),
  logWrite: (entry) => ipcRenderer.send('log:write', entry),
  fileImport: () => ipcRenderer.invoke('file:import'),
  chooseSongsFolder: (currentFolder) => ipcRenderer.invoke('library:chooseFolder', currentFolder),
  songsFolderExists: (folder) => ipcRenderer.invoke('library:folderExists', folder),
  listSongs: (songsFolder) => ipcRenderer.invoke('songs:list', songsFolder),
  exportWebSongs: (songsFolder) => ipcRenderer.invoke('web:exportSongs', songsFolder),
  planWebImport: (songsFolder) => ipcRenderer.invoke('web:planImport', songsFolder),
  applyWebImport: (choice) => ipcRenderer.invoke('web:applyImport', choice),
  readWebSongs: (text) => require('./web-songs').readWebSongs(text),
  addStarterSongs: (songsFolder) => ipcRenderer.invoke('songs:addStarters', songsFolder),
  fillStarterInfo: (songsFolder) => ipcRenderer.invoke('songs:fillStarterInfo', songsFolder),
  setlists: {
    list: (songsFolder) => ipcRenderer.invoke('setlists:list', songsFolder),
    validateName: (payload) => ipcRenderer.invoke('setlists:validateName', payload),
    write: (payload) => ipcRenderer.invoke('setlists:write', payload),
    remove: (payload) => ipcRenderer.invoke('setlists:delete', payload),
    exportPdf: (payload) => ipcRenderer.invoke('setlists:exportPdf', payload)
  },
  validateSongTitle: (payload) => ipcRenderer.invoke('song:validateTitle', payload),
  createSong: (payload) => ipcRenderer.invoke('song:create', payload),
  openSong: (folder) => ipcRenderer.invoke('song:open', folder),
  renameSong: (payload) => ipcRenderer.invoke('song:rename', payload),
  rekey: {
    rewriteText: (text, semitones, options) => rekey.rewriteText(text, semitones, options),
    settings: (settings, semitones, options) => rekey.rekeySettings(settings, semitones, options)
  },
  setlistEntry: {
    parse: (line) => setlistTools.parseEntry(line),
    format: (entry) => setlistTools.formatEntry(entry)
  },
  saveSong: (payload) => ipcRenderer.invoke('song:save', payload),
  writeSongSettings: (payload) => ipcRenderer.invoke('song:writeSettings', payload),
  exportSong: (payload) => ipcRenderer.invoke('song:export', payload),
  migrateExports: (folder) => ipcRenderer.invoke('song:migrateExports', folder),
  writeNotes: (payload) => ipcRenderer.invoke('song:writeNotes', payload),
  writeLinks: (payload) => ipcRenderer.invoke('song:writeLinks', payload),
  readChordPro: (folder) => ipcRenderer.invoke('song:readChordPro', folder),
  ask: (payload) => ipcRenderer.invoke('dialog:ask', payload),
  songHistory: (folder) => ipcRenderer.invoke('song:history', folder),
  readHistory: (payload) => ipcRenderer.invoke('song:readHistory', payload),
  writeChordPro: (payload) => ipcRenderer.invoke('song:writeChordPro', payload),
  songHeader: (() => { const h = require('./song-header'); return { read: h.readSongHeader, set: h.setSongHeader, move: h.moveSettingsIntoText, timeLabel: h.timeLabel }; })(),   // 4.99.28
  chordProFields: (() => { const f = require('./chordpro-fields'); return { FIELDS: f.FIELDS, parse: f.parseFields, format: f.formatFields, beatsFromTime: f.beatsFromTime }; })(),
  trashSong: (payload) => ipcRenderer.invoke('song:trash', payload),
  archiveSong: (payload) => ipcRenderer.invoke('song:archive', payload),
  exportsList: (folder, current) => ipcRenderer.invoke('exports:list', folder, current),
  exportsRecord: (payload) => ipcRenderer.invoke('exports:record', payload),
  exportsDelete: (payload) => ipcRenderer.invoke('exports:delete', payload),
  exportsReadText: (filePath) => ipcRenderer.invoke('exports:readText', filePath),
  exportsOpen: (filePath) => ipcRenderer.invoke('exports:open', filePath),
  exportsShow: (filePath) => ipcRenderer.invoke('exports:show', filePath),
  exportsCopyTo: (payload) => ipcRenderer.invoke('exports:copyTo', payload),
  exportsMadeText: (made) => require('./exports-map').madeText(made),
  chooseFolder: (payload) => ipcRenderer.invoke('dialog:chooseFolder', payload),
  pathDirname: (p) => require('path').dirname(String(p || '')),
  pathBasename: (p) => require('path').basename(String(p || '')),
  libraryList: (() => { const l = require('./libraries'); return { parse: l.parseList, format: l.formatList }; })(),
  shorthandKeyHtml: (ir) => require('./print-notes').shorthandKeyHtml(ir),
  easyReadCss: () => require('./easy-read').css(), // 4.71: Easy to read text (Atkinson Hyperlegible)
  stageFormats: (() => { const f = require('./stage-formats'); return { FORMATS: f.FORMATS, CHOICES: f.CHOICES, nameOf: f.nameOf, formatOf: f.formatOf, css: f.formatsCss(), charsAcross: f.charsAcross, collapseRepeats: f.collapseRepeats, renderOptions: f.stageRenderOptions }; })(),
  libraries: {
    list: (paths) => ipcRenderer.invoke('libraries:list', paths),
    readInfo: (folder) => ipcRenderer.invoke('libraries:readInfo', folder),
    writeInfo: (payload) => ipcRenderer.invoke('libraries:writeInfo', payload),
    create: (payload) => ipcRenderer.invoke('libraries:create', payload),
    copySong: (payload) => ipcRenderer.invoke('libraries:copySong', payload),
    licenceCheck: (payload) => ipcRenderer.invoke('libraries:licenceCheck', payload),
    exportPack: (payload) => ipcRenderer.invoke('libraries:exportPack', payload),
    choosePack: () => ipcRenderer.invoke('libraries:choosePack'),
    importPack: (payload) => ipcRenderer.invoke('libraries:importPack', payload),
    importChordPro: (payload) => ipcRenderer.invoke('libraries:importChordPro', payload), // 4.34: a folder of .cho files
    LICENCES: { 'public-domain': 'Public domain', own: 'My own song', permission: 'Shared with permission', personal: 'Copyrighted: for my own use' }
  },
  chordProImportSettings: (meta, instrumentId) => require('./chordpro-import').importSettings(meta, instrumentId), // 4.34
  // 4.35: the Session screen (src/session-view.js, session.html)
  sessionHtml: (ir, options) => require('./session-view').sessionHtml(ir, options),
  sessionChords: (ir) => require('./session-view').sessionChords(ir),
  sessionCss: () => require('./session-view').SESSION_CSS,
  sessionSong: (shown, options) => require('./session-view').sessionSong(shown, options),
  sessionSongFromText: (text, options) => require('./session-view').sessionSongFromText(text, options), // 4.75
  chordEdit: { apply: (text, op, options) => require('./chord-edit').apply(text, op, options) }, // 4.77: chords edited on the sheet
  isCommonChord: (name, list) => require('./renderer-html').isCommonChord(name, list),
  session: {
    open: (payload) => ipcRenderer.invoke('session:open', payload),
    check: (payload) => ipcRenderer.invoke('session:check', payload),
    key: (key) => ipcRenderer.send('session:key', key),
    playing: (info) => ipcRenderer.send('session:playing', info), // 4.74: the song playing on the laptop
    onPlaying: (cb) => ipcRenderer.on('session:playing', (_e, info) => cb(info)),
    close: () => ipcRenderer.send('session:close'),
    sendState: (state) => ipcRenderer.send('session:state', state),
    sendChecked: (result) => ipcRenderer.send('session:checked', result),
    onData: (cb) => ipcRenderer.on('session:data', (_e, data) => cb(data)),
    onKey: (cb) => ipcRenderer.on('session:key', (_e, key) => cb(key)),
    onState: (cb) => ipcRenderer.on('session:state', (_e, state) => cb(state))
  },
  setlistFolderPdf: (payload) => ipcRenderer.invoke('setlists:folderPdf', payload),
  openFolder: (folder) => ipcRenderer.invoke('shell:openFolder', folder),
  listArchived: (songsFolder) => ipcRenderer.invoke('song:listArchived', songsFolder),
  restoreSong: (payload) => ipcRenderer.invoke('song:restore', payload),
  setMenuState: (payload) => ipcRenderer.send('menu:state', payload),
  progressions: (() => { const pr = require('./progressions'); return { analyse: pr.analyse, analysisText: pr.analysisText, addLabels: pr.addLabels, songKeyGuess: pr.songKeyGuess, partStarts: pr.partStarts, roleOf: pr.roleOf }; })(),
  voiceCues: (schedule, options) => require('./voice-cues').voiceCues(schedule, options),
  spokenChord: (name) => require('./voice-cues').spokenChord(name),
  links: (() => { const l = require('./links'); return { cleanUrl: l.cleanUrl, youtubeId: l.youtubeId, linkKind: l.linkKind, defaultTitle: l.defaultTitle }; })(),
  exportPdf: (payload) => ipcRenderer.invoke('song:exportPdf', payload),
  twoPagerResult: () => ipcRenderer.invoke('song:twoPagerResult'),
  learnSheet: (payload) => ipcRenderer.invoke('song:learnSheet', payload),
  learnRead: (payload) => ipcRenderer.invoke('song:learnRead', payload),
  learnWrite: (payload) => ipcRenderer.invoke('song:learnWrite', payload),
  learn: require('./learn'),
  picking: require('./picking'),
  melody: require('./melody'),
  songFiles: require('./song-files'),
  setlistText: require('./setlist-text'),   // 4.90: setlists as text (the web player keeps them too)
  cloudSync: require('./cloud-sync'),   // 4.47: songs in a cloud drive (the web player)   // 4.45: songs from files (the web player), and import plans
  webSongs: { build: (songs, o) => require('./web-songs').buildWebSongs(songs, o), read: (t) => require('./web-songs').readWebSongs(t), id: (t) => require('./web-songs').songId(t) },
  pickSheet: require('./pick-sheet'),
  pickSong: require('./pick-song'),
  // 4.42: the prompt for tidying a chord sheet with an AI chat (also on the website), and a copy
  aiPrompt: require('./ai-prompt').AI_PROMPT,
  aiPracticePrompt: (details) => require('./ai-prompt').practicePrompt(details),
  aiChatUrl: require('./ai-prompt').AI_CHAT_URL,
  // 4.99.24: the song for an AI chat: the prompt with the song and its song.ini, notes and practice plan
  aiBundle: require('./ai-bundle'),
  aiReview: require('./ai-review'),   // 4.99.25: bring back what the chat returned, checked
  aiHelper: require('./ai-helper'),   // 5.7: what a song lacks for the AI Helper (strum, tempo, time, chord lengths)
  saveAiZip: (payload) => ipcRenderer.invoke('song:aiZip', payload),
  copyText: (text) => {
    try { require('electron').clipboard.writeText(String(text)); return true; } catch (_e) { return false; }
  },
  renderLyricsText: (irNodes, options) => lyrics.renderLyricsText(irNodes, options),
  renderLyricsHtml: (irNodes, options) => lyrics.renderLyricsHtml(irNodes, options),
  lyricsCss: () => lyrics.LYRICS_CSS,
  buildSchedule: (irNodes, options) => buildSchedule(irNodes, options),
  defaultStrumPattern: (beats, style, custom) => require('./playback-schedule').defaultPattern(beats, style, custom),
  instruments: instruments.INSTRUMENTS,
  strums: strumLibrary.STRUMS,
  strumArrows: (pattern) => strumLibrary.arrows(pattern),
  rankCapos: (chordNames, library) => capoTools.rankCapos(chordNames, library),
  shapes: {
    find: (chordName, instrumentId, options) => shapes.findShapes(chordName, instrumentId, options),
    parseFrets: (text, strings) => shapes.parseFrets(text, strings),
    text: (frets) => shapes.fretsText(frets),
    problem: (frets, chordName, instrumentId) => shapes.shapeProblem(frets, chordName, instrumentId),
    definition: (frets) => shapes.definitionFromFrets(frets),
    parseSetting: (text, strings) => shapes.parseShapeSetting(text, strings),
    formatSetting: (map) => shapes.formatShapeSetting(map),
    withShapes: (library, map) => shapes.withShapes(library, map),
    formatDefine: (name, frets) => shapes.formatDefine(name, frets)
  },
  chordDefinition: (library, chordName) => getChordDefinition(library, chordName),
  renderStrum: (text, ctx) => strumBox.renderStrum(text, ctx),
  strumCss: () => strumBox.strumCss() + renderHtml.sheetCss(),
  writingGuide: () => guide.writingGuide(),
  foldSections: (html, options) => guide.foldSections(html, options), // 4.69: long pages as an accordion
  appVersion: require('../package.json').version,
  aboutHtml: (options) => about.aboutHtml(options),
  checkNewVersion: () => ipcRenderer.invoke('app:checkNewVersion'),   // 5.2: Help → Check for New Versions
  training: {
    EASY_CHORDS: training.EASY_CHORDS,
    BLUES_KEYS: training.BLUES_KEYS,
    ROOTS: training.ROOTS,
    TYPES: training.TYPES,
    barLines: (bars) => training.barLines(bars),
    bluesChart: (options) => training.bluesChart(options),
    shuffleShape: (name, library, instrument) => training.shuffleShape(name, library, instrument),
    definitionFromFrets: (frets, name, fingers) => training.definitionFromFrets(frets, name, fingers),
    applyShuffle: (schedule, shapes, instrument) => training.applyShuffle(schedule, shapes, instrument),
    addClicks: (schedule) => training.addClicks(schedule),
    dropDownbeatClicks: (schedule) => training.dropDownbeatClicks(schedule),   // 5.3
    expectedChange: (o) => training.expectedChange(o),
    strumTiming: (o) => training.strumTiming(o),   // 5.4: feedback the app can hear
    delayFromStrums: (e, o) => training.delayFromStrums(e, o),
    cleanStrum: (o) => training.cleanStrum(o),
    inRow: (c, clean, need) => training.inRow(c, clean, need),
    tempoStep: (t, m, o) => training.tempoStep(t, m, o),
    timingAdvice: (e) => training.timingAdvice(e),
    changeTips: (from, to, library, instrument) => training.changeTips(from, to, library, instrument),
    partnersFor: (target) => training.partnersFor(target)
  },
  notesLib: {
    SCALES: noteExercises.SCALES,
    PICK_PATTERNS: noteExercises.PICK_PATTERNS,
    pickPatternName: (id, tuning) => noteExercises.pickPatternName(id, tuning),
    FINGER_WORDS: noteExercises.FINGER_WORDS,
    MELODIES: noteExercises.MELODIES,
    scaleNotes: (o) => noteExercises.scaleNotes(o),
    pickingNotes: (o) => noteExercises.pickingNotes(o),
    singleStringNotes: (o) => noteExercises.singleStringNotes(o),
    alternatingNotes: (o) => noteExercises.alternatingNotes(o),
    melodyNotes: (o) => noteExercises.melodyNotes(o),
    callResponseNotes: (o) => noteExercises.callResponseNotes(o),
    placeNotes: (pitches, tuning, o) => noteExercises.placeNotes(pitches, tuning, o)
  },
  practiceLib: {
    CATEGORIES: practiceCatalog.CATEGORIES,
    EXERCISES: practiceCatalog.EXERCISES,
    PROGRESSIONS: practiceCatalog.PROGRESSIONS,
    KEYS: Object.keys(practiceCatalog.KEY_NOTES),
    LADDER: practiceCatalog.LADDER,
    NOODLE_SETS: practiceCatalog.NOODLE_SETS,
    RHYTHM_IDEAS: practiceCatalog.RHYTHM_IDEAS,
    progressionChords: (id, key) => practiceCatalog.progressionChords(id, key),
    instrumentFamily: (id) => practiceCatalog.instrumentFamily(id),
    exerciseFor: (ex, instrumentId) => practiceCatalog.exerciseFor(ex, instrumentId),
    planText: (bars) => practiceCatalog.planText(bars),
    strumStepBars: (pattern, chords) => practiceCatalog.strumStepBars(pattern, chords),   // 4.99.5
    switchBars: (a, b, chords, n) => practiceCatalog.switchBars(a, b, chords, n),
    applyDynamics: (schedule, levels) => practiceCatalog.applyDynamics(schedule, levels),
    metronomeSchedule: (o) => practiceCatalog.metronomeSchedule(o),
    tapTempo: (times) => practiceCatalog.tapTempo(times),
    drillChords: (set, count, order) => practiceCatalog.drillChords(set, count, Math.random, { order }),
    chordTones: (name) => practiceCatalog.chordTones(name),
    safeNotes: (o) => practiceCatalog.safeNotes(o),
    qaPhrase: (o) => practiceCatalog.qaPhrase(o),
    melodySongText: (o) => practiceCatalog.melodySongText(o)
  },
  practiceProgress: {
    normalise: (data) => practiceProgress.normalise(data),
    markStarted: (data, id) => practiceProgress.markStarted(data, id),
    read: (folder) => practiceProgress.readProgress(folder),
    write: (folder, data) => practiceProgress.writeProgress(folder, data),
    merge: (mine, theirs) => practiceProgress.mergeProgress(mine, theirs),   // 5.4: practice through Dropbox
    logSession: (data, id, o) => { practiceProgress.logSession(data, id, o); return data; },
    logClean: (data, id, o) => { const next = practiceProgress.logClean(data, id, o); return { data, next }; },
    logScore: (data, id, o) => { practiceProgress.logScore(data, id, o); return data; },
    bestScore: (data, id, label) => practiceProgress.bestScore(data, id, label),
    streak: (data, today) => practiceProgress.streak(data, today),
    todaySeconds: (data, today) => practiceProgress.todaySeconds(data, today),
    formatMinutes: (s) => practiceProgress.formatMinutes(s),
    defaults: () => practiceProgress.emptyProgress().routines,
    logEntry: (data, entry) => practiceProgress.logEntry(data, entry),   // 5.3: My Practice
    markDone: (data, key, o) => practiceProgress.markDone(data, key, o),
    doneToday: (data, date) => practiceProgress.doneToday(data, date)
  },
  practiceHelp: require('./practice-help'),
  // 4.87: the home screen's path, today's session and week; the drawings on cards and slides
  practicePlan: require('./practice-plan'),
  // 5.1: which chord the microphone hears (One-minute changes, Test the chord listener)
  // 5.5: every stroke of a strum pattern (src/strum-ear.js)
  strumEar: {
    WORKLET_SOURCE: require('./strum-ear').WORKLET_SOURCE,
    onsetTracker: (o) => require('./strum-ear').onsetTracker(o),
    expectedStrokes: (schedule) => require('./strum-ear').expectedStrokes(schedule),
    gradeRhythm: (o) => require('./strum-ear').gradeRhythm(o),
    rhythmAdvice: (strokes, o) => require('./strum-ear').rhythmAdvice(strokes, o),
    slotName: (slot, slots, names) => require('./strum-ear').slotName(slot, slots, names),
    isChuck: (stroke) => require('./strum-ear').isChuck(stroke)
  },
  chordEar: {
    TEST_CHORDS: require('./chord-ear').TEST_CHORDS,
    onsetBack: (samples, rate, floor) => require('./chord-ear').onsetBack(samples, rate, floor),   // 5.4
    fromDecibels: (db) => require('./chord-ear').fromDecibels(db),
    chromaOf: (mags, rate, o) => require('./chord-ear').chromaOf(mags, rate, o),
    identify: (chroma, names, o) => require('./chord-ear').identify(chroma, names, o),
    notesHeard: (chroma, n) => require('./chord-ear').notesHeard(chroma, n),
    shiftChord: (name, n) => require('./chord-ear').shiftChord(name, n),
    countChanges: (heard, from, to) => require('./chord-ear').countChanges(heard, from, to),
    heardSummary: (heard) => require('./chord-ear').heardSummary(heard),
    isKnownChord: (name) => require('./chord-ear').isKnownChord(name),
    shapeNotes: (frets, strings, shift) => require('./chord-ear').shapeNotes(frets, strings, shift),
    stringNames: (strings, shift) => require('./chord-ear').stringNames(strings, shift),
    checkStrum: (mags, rate, notes, chord, chroma) => require('./chord-ear').checkStrum(mags, rate, notes, chord, chroma),
    advice: (checks, shapes, names) => require('./chord-ear').advice(checks, shapes, names)
  },
  practicePictures: { forExercise: (e, family) => require('./practice-pictures').forExercise(e, family), forCategory: (id) => require('./practice-pictures').forCategory(id), named: (name, ...args) => require('./practice-pictures').named(name, ...args) },
  fingers: {
    PATTERNS: fingerExercises.PATTERNS,
    FINGER_NAMES: fingerExercises.FINGER_NAMES,
    spiderNotes: (options) => fingerExercises.spiderNotes(options),
    hopNotes: (options) => fingerExercises.hopNotes(options),
    spiderTab: (notes, names) => fingerExercises.spiderTab(notes, names),
    spiderSchedule: (notes, options) => fingerExercises.spiderSchedule(notes, options),
    describeNote: (note, names) => fingerExercises.describeNote(note, names),
    stringNames: (tuning) => fingerExercises.stringNames(tuning)
  },
  diagramSvg: (definition, options) => renderDiagramSvg(definition, options),
  instrumentHelpHtml: (options) => instrumentHelp.helpHtml(options),   // 4.99.3: playing a song on another instrument
  songPracticePlan: (options) => songPractice.songPlan(options),   // 4.99.6: Practise a song
  songPlanAutoText: songPractice.AUTO_TEXT,
  songPlanParse: (text) => songPractice.parsePlan(text),   // 4.99.22: the Practice tab's rows
  songPlanStepChoices: (options) => songPractice.stepChoices(options),   // 4.99.18: + Add step, from the song   // 4.99.17: the plan ukemusic makes, as text (the Practice tab)
  gigCheck: (options) => gigChecks.gigCheck(options),   // 4.99.12: Setlists → Gig check
  instrument: (id) => instruments.instrument(id),
  blankTab: (instrument, bars, width) => tabTools.blankTab(instrument, bars, width),
  buildKaraoke: (irNodes, schedule, options) => karaoke.buildKaraoke(irNodes, schedule, options),
  pieceProgress: (piece, t) => karaoke.pieceProgress(piece, t),
  convertChordSheet: (text) => chordSheet.convertChordSheet(text),
  looksLikeChordPro: (text) => chordpro.looksLikeChordPro(text),
  chordProToUkemusic: (text) => chordpro.chordProToUkemusic(text),
  ukemusicToChordPro: (irNodes, info) => chordpro.ukemusicToChordPro(irNodes, info),
  findChordLines: (text, options) => chordSheet.findChordLines(text, options),
  appendNote: (payload) => ipcRenderer.invoke('song:appendNote', payload),
  addImportNotes: (payload) => ipcRenderer.invoke('song:addImportNotes', payload), // 4.67
  versions: {
    parse: (value) => versions.parseVersions(value),
    format: (list) => versions.formatVersions(list),
    folder: (semitones, list) => versions.versionFolder(semitones, list),
    songChords: (irNodes) => versions.songChords(irNodes),
    make: (from, to) => versions.makeVersion(from, to),
    add: (list, version) => versions.addVersion(list, version),
    remove: (list, semitones) => versions.removeVersion(list, semitones),
    fromShift: (semitones, chords, key) => versions.versionFromShift(semitones, chords, key),
    transposeName: (chord, semitones, key) => versions.transposeName(chord, semitones, key),
    targetOptions: (from, chords, instrument, library, key) => versions.targetOptions(
      from, chords, instrument, (name) => Boolean(getChordDefinition(library, name)), key
    )
  },
  keys: {
    detect: (chordNames) => keys.detectKey(chordNames),
    rank: (chordNames, opts) => keys.rankKeys(chordNames, opts),
    confidence: (ranked) => keys.keyConfidence(ranked),
    parse: (name) => keys.parseKey(name),
    transpose: (key, semitones) => keys.transposeKey(key, semitones),
    describe: (key) => keys.describeKey(key),
    choices: () => [...keys.KEY_CHOICES]
  },
  openExportsFolder: (folder) => ipcRenderer.invoke('song:openExports', folder),
  exportFileName: (title, settings, extension) => songLibrary.exportFileName(title, settings, extension),
  songSettingPaths: () => [...songLibrary.SONG_SETTING_PATHS],
  pickSongSettings: (config) => songLibrary.pickSongSettings(config),
  configRead: () => ipcRenderer.invoke('config:read'),
  configWrite: (payload) => ipcRenderer.invoke('config:write', payload),
  stylesheetRead: () => ipcRenderer.invoke('stylesheet:read'),
  stylesheetWrite: (payload) => ipcRenderer.invoke('stylesheet:write', payload),
  stylesList: () => ipcRenderer.invoke('styles:list'),
  stylesCopy: (payload) => ipcRenderer.invoke('styles:copy', payload),
  stylesRestore: (id) => ipcRenderer.invoke('styles:restore', id),
  stylesDelete: (id) => ipcRenderer.invoke('styles:delete', id),
  stylesFolder: () => ipcRenderer.invoke('styles:folder'),
  stageStyleRead: () => ipcRenderer.invoke('styles:readStage'),
  stageStyleWrite: (payload) => ipcRenderer.invoke('styles:writeStage', payload),
  stageStyleRestore: () => ipcRenderer.invoke('styles:restoreStage'),
  getConfigPath: () => ipcRenderer.invoke('config:path'),
  // 4.76: the club logo (a data: URL, '' for none), and when a song file last changed
  logo: { read: () => ipcRenderer.invoke('logo:read'), choose: () => ipcRenderer.invoke('logo:choose'), clear: () => ipcRenderer.invoke('logo:clear') },
  songModified: (file) => { try { return require('fs').statSync(file).mtimeMs; } catch (_e) { return 0; } },
  loadChordLibrary: (instrument) => ipcRenderer.invoke('chords:read', instrument),
  openUserGuide: () => ipcRenderer.invoke('help:userGuide'),
  openExternal: (targetPath) => ipcRenderer.invoke('shell:openExternal', targetPath),
  confirmUnsavedAction: () => ipcRenderer.invoke('dialog:confirmUnsaved'),
  parseSong: (input, options) => parse(input, options),
  transposeIR: (nodes, semitones, opts) => transposeIR(nodes, semitones, opts),
  renderHTML: (irNodes, options) => renderHtml(irNodes, options),
  renderMarkdown: (irNodes, config) => renderMarkdown(irNodes, config),
  setDirtyState: (dirty) => ipcRenderer.send('editor:setDirty', Boolean(dirty)),
  setNotesPending: (pending) => ipcRenderer.send('editor:setNotesPending', Boolean(pending)),
  editorInit: (selector, options) => ensureEditorManager().init(selector, options),
  editorAvailable: () => ensureEditorManager().isAvailable(),
  editorGetValue: () => ensureEditorManager().getValue(),
  editorSetValue: (value) => ensureEditorManager().setValue(value),
  editorLoadValue: (value) => ensureEditorManager().loadValue(value),
  editorFocus: () => ensureEditorManager().focus(),
  editorGetCursor: () => ensureEditorManager().getCursor(),
  editorContextPoint: (x, y) => ensureEditorManager().contextPoint(x, y),
  editorExecCommand: (command) => ensureEditorManager().execCommand(command),
  editorGoToLine: (line) => ensureEditorManager().goToLine(line),
  editorInsert: (text, back) => ensureEditorManager().insertText(text, back),
  editorTopLine: () => ensureEditorManager().topLine(),
  editorSetTheme: (theme) => ensureEditorManager().setTheme(theme),
  onEditorUpdate: (handler) => {
    const wrapped = (event) => handler(event.detail);
    window.addEventListener('ukemusic:editor-update', wrapped);
    return () => window.removeEventListener('ukemusic:editor-update', wrapped);
  },
  onMenuAction: (handler) => {
    const wrapped = (_event, action) => handler(action);
    ipcRenderer.on('menu:action', wrapped);
    return () => ipcRenderer.removeListener('menu:action', wrapped);
  }
});
