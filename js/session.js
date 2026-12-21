const STORAGE_SAVED_KEY = 'gooncave_saved_sessions_v2';
const STORAGE_HISTORY_KEY = 'gooncave_history_v2';
const STORAGE_AUTOSAVE_KEY = 'gooncave_autosave_v2';

let sessionTimerInterval = null;
let sessionRunning = false;
let sessionPaused = false;
let sessionElapsedSec = 0;
let sessionTargetMin = 30;
let sessionEdges = 0;
let sessionClimax = 0;
let sessionGoalNotified = false;

function sessLang() {
  return typeof currentLang !== 'undefined' && currentLang === 'en' ? 'en' : 'es';
}

function sessI18n(key, ...args) {
  if (typeof I18N !== 'undefined' && I18N[sessLang()] && I18N[sessLang()][key] !== undefined) {
    const val = I18N[sessLang()][key];
    return typeof val === 'function' ? val(...args) : val;
  }
  return key;
}

function sessEscapeHtml(str) {
  return String(str || '').replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[ch]));
}

function formatSessionTime(totalSec) {
  const sec = Math.max(0, Math.floor(totalSec || 0));
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function getSafeJsonStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed !== null && parsed !== undefined ? parsed : fallback;
  } catch (e) {
    return fallback;
  }
}

function setSafeJsonStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.warn('No se pudo guardar en localStorage:', e);
  }
}

// --- CRONÓMETRO Y BARRA INFERIOR ---
function startSessionTimer(durationMin = 30) {
  const parsedMin = parseInt(durationMin, 10);
  sessionTargetMin = Number.isNaN(parsedMin) ? 30 : Math.max(0, parsedMin);
  if (typeof wizardDurationMin !== 'undefined') {
    wizardDurationMin = sessionTargetMin;
  }
  sessionElapsedSec = 0;
  sessionEdges = 0;
  sessionClimax = 0;
  sessionGoalNotified = false;
  sessionRunning = true;
  sessionPaused = false;

  clearInterval(sessionTimerInterval);
  sessionTimerInterval = setInterval(tickSessionTimer, 200);

  SessionClock.reset();
  updateSessionBarUI();
}

function tickSessionTimer() {
  if (!sessionRunning || sessionPaused) return;
  if (typeof panicActive !== 'undefined' && panicActive) return;

  const seconds = Math.floor(SessionClock.elapsed() / 1000);
  if (seconds === sessionElapsedSec) return;
  sessionElapsedSec = seconds;

  if (sessionTargetMin > 0 && !sessionGoalNotified && sessionElapsedSec >= sessionTargetMin * 60) {
    sessionGoalNotified = true;
    if (typeof showToast === 'function') {
      showToast(sessI18n('toastGoalReached', sessionTargetMin));
    }
  }

  updateSessionBarUI();
}

function toggleSessionPause() {
  if (!sessionRunning) {
    startSessionTimer(sessionTargetMin);
    return;
  }
  sessionPaused = !sessionPaused;
  restartBeat();
  SessionClock.sync();
}

function extendSession(addMin) {
  const delta = Math.max(1, parseInt(addMin, 10) || 5);
  if (sessionTargetMin === 0) {
    sessionTargetMin = Math.ceil(sessionElapsedSec / 60) + delta;
  } else {
    sessionTargetMin += delta;
  }
  if (typeof wizardDurationMin !== 'undefined') {
    wizardDurationMin = sessionTargetMin;
  }
  sessionGoalNotified = false;

  if (!sessionRunning) startSessionTimer(sessionTargetMin);

  updateSessionBarUI();
  if (typeof scheduleAutosave === 'function') scheduleAutosave();
  if (typeof showToast === 'function') {
    showToast(sessI18n('toastExtended', delta, sessionTargetMin));
  }
}

function updateSessionBarUI() {
  SessionClock.render();
}

function bumpEdgeBadge() {
  const badge = document.getElementById('edgeCountDisplay');
  if (!badge) return;
  badge.classList.remove('bump');
  void badge.offsetWidth;
  badge.classList.add('bump');
  setTimeout(() => badge.classList.remove('bump'), 220);
}

function registerEdge() {
  if (!sessionRunning) startSessionTimer(sessionTargetMin);
  sessionEdges++;
  updateSessionBarUI();
  bumpEdgeBadge();
  if (typeof showToast === 'function') {
    showToast(sessI18n('toastEdge', sessionEdges, formatSessionTime(sessionElapsedSec)));
  }
}

function registerClimax() {
  const log = SessionClock.record();
  if (!log) return;
  if (!sessionRunning) startSessionTimer(sessionTargetMin);
  sessionClimax++;
  updateSessionBarUI();
  if (log === 'normal' && typeof showToast === 'function') {
    showToast(sessI18n('toastClimax', sessionClimax, formatSessionTime(sessionElapsedSec)));
  }
}

function showCurrentStatsToast() {
  const isEn = sessLang() === 'en';
  const presetNum = typeof activeGridPreset !== 'undefined' ? (activeGridPreset || 1) : 1;
  const gridLabel = typeof getGridPreset === 'function'
    ? (isEn ? getGridPreset(presetNum).labelEn : getGridPreset(presetNum).labelEs)
    : `Grilla ${presetNum}`;
  const msg = isEn
    ? `Time: ${formatSessionTime(sessionElapsedSec)} • Edges: ${sessionEdges} • Cum: ${sessionClimax} • ${gridLabel}`
    : `Tiempo: ${formatSessionTime(sessionElapsedSec)} • Edges: ${sessionEdges} • Cum: ${sessionClimax} • ${gridLabel}`;
  if (typeof showToast === 'function') showToast(msg);
}

// --- FINALIZAR Y GUARDAR EN HISTORIAL ---
// Commit the last live configuration before clearing any media. Removing the
// ready state first prevents teardown from overwriting the resumable preset.
let summaryTimer = null;
function dismissSummary(history = false) {
  clearTimeout(summaryTimer);
  summaryTimer = null;
  document.getElementById('sessionCompleteModal').classList.remove('open');
  document.getElementById('welcomeScreen').inert = false;
  if (history) enterAppFromWelcome('history');
  else document.getElementById('welcomeStartBtn').focus({preventScroll:true});
}

function endPlayback() {
  flushAutosaveIfPending();
  document.body.classList.remove('session-ready');
  Studio.closeMenus();
  clearInterval(sessionTimerInterval);
  sessionTimerInterval = null;
  sessionRunning = false;
  sessionPaused = false;
  setBpmState(false);
  changeFxSound('off');
  document.getElementById('fxPresetSelect').value = 'off';
  document.getElementById('fxFloatingPanel').classList.remove('open');
  disableAutoFocus();
  clearAll();
  for (const side of ['left','right']) {
    closeBodypicSidebar(side);
    clearWizardBodypic(side);
  }
  document.getElementById('assistantLinksInput').value = '';
  document.getElementById('urlInput').value = '';
  document.getElementById('wizardSprint').checked = false;
  goToJourneyStep(1);
  sessionElapsedSec = sessionEdges = sessionClimax = 0;
  sessionGoalNotified = false;
  SessionClock.reset();
  updateSessionBarUI();
  if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  returnToWelcomeHome();
}

function finishAndSaveSession() {
  if (!sessionRunning || isLaunchingSession) return;
  tickSessionTimer();

  const isEn = sessLang() === 'en';
  const now = new Date();
  const screensCount = typeof getVideoCards === 'function' ? getVideoCards().length : 0;
  const presetNum = typeof activeGridPreset !== 'undefined' ? (activeGridPreset || 1) : 1;
  const presetObj = typeof getGridPreset === 'function' ? getGridPreset(presetNum) : null;
  const gridLabel = presetObj ? (isEn ? presetObj.labelEn : presetObj.labelEs) : `Grilla ${presetNum}`;

  const entry = {
    id: `hist_${Date.now()}`,
    timestamp: now.getTime(),
    dateLabel: now.toLocaleString(isEn ? 'en-US' : 'es-CL', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }),
    elapsedSec: sessionElapsedSec,
    targetMin: sessionTargetMin,
    edges: sessionEdges,
    climax: sessionClimax,
    ...SessionClock.stats(),
    gridPreset: presetNum,
    gridLabel,
    screensCount
  };

  const history = getSessionHistory();
  history.unshift(entry);
  saveSessionHistory(history);

  renderHistory();
  updateSessionTabCounts();
  const shareData = {
    seconds:entry.elapsedSec, screens:screensCount,
    mode:document.getElementById('wizardSprint').checked ? 'beta' : 'classic',
    bpm:document.body.classList.contains('bpm-active') ? normalizeBpm(document.getElementById('bpmInput').value) : null
  };
  endPlayback();
  Community.offer(shareData);
  openCelebrationModal(entry);
}

function openCelebrationModal(entry) {
  const isEn = sessLang() === 'en';
  const userName = (typeof userProfile !== 'undefined' && userProfile.name) ? userProfile.name : 'Gooner';
  const compList = (typeof COMPANIONS !== 'undefined' && Array.isArray(COMPANIONS) && COMPANIONS.length > 0) ? COMPANIONS : [];
  const rawIdx = typeof activeCompanionIdx !== 'undefined' ? activeCompanionIdx : 0;
  const comp = compList.length > 0
    ? compList[((rawIdx % compList.length) + compList.length) % compList.length]
    : null;

  if (comp) {
    const imgEl = document.getElementById('celebCharImg');
    const nameEl = document.getElementById('celebCharName');
    if (imgEl) imgEl.src = comp.url;
    if (nameEl) nameEl.innerText = comp.name;
  }

  const speechEl = document.getElementById('celebSpeechText');
  if (speechEl) {
    const timeTxt = formatSessionTime(entry.elapsedSec);
    speechEl.innerText = isEn
      ? `Session saved, ${userName}. Your time was ${timeTxt}.`
      : `Sesión guardada, ${userName}. Tu tiempo fue de ${timeTxt}.`;
  }

  const detailsEl = document.getElementById('celebReceiptDetails');
  if (detailsEl) {
    const targetTxt = entry.targetMin > 0 ? `${entry.targetMin} min` : sessI18n('freeLabel');
    detailsEl.innerHTML = isEn
      ? `<div>• Duration: <b>${formatSessionTime(entry.elapsedSec)}</b> / ${sessEscapeHtml(targetTxt)}</div>
         <div>• Layout: <b>${sessEscapeHtml(entry.gridLabel)}</b> (${entry.screensCount} CAM)</div>
         <div>• Edges: <b>${entry.edges}</b> • Cum: <b>${entry.climax}</b></div>`
      : `<div>• Duración: <b>${formatSessionTime(entry.elapsedSec)}</b> / ${sessEscapeHtml(targetTxt)}</div>
         <div>• Grilla: <b>${sessEscapeHtml(entry.gridLabel)}</b> (${entry.screensCount} CAM)</div>
         <div>• Edges: <b>${entry.edges}</b> • Cum: <b>${entry.climax}</b></div>`;
  }

  if (detailsEl && SessionClock.summary(entry)) {
    const record = document.createElement('strong');
    record.textContent = SessionClock.summary(entry);
    detailsEl.append(record);
  }
  document.getElementById('welcomeScreen').inert = true;
  document.getElementById('sessionCompleteModal').classList.add('open');
  document.getElementById('summaryHome').focus({preventScroll:true});
  summaryTimer = setTimeout(() => dismissSummary(), 12000);
}

// --- PRESETS Y SESIONES GUARDADAS ---
function getSavedSessions() {
  const list = getSafeJsonStorage(STORAGE_SAVED_KEY, []);
  return Array.isArray(list) ? list : [];
}

function saveSavedSessions(list) {
  setSafeJsonStorage(STORAGE_SAVED_KEY, Array.isArray(list) ? list : []);
  updateSessionTabCounts();
}

function getSessionHistory() {
  const list = getSafeJsonStorage(STORAGE_HISTORY_KEY, []);
  return Array.isArray(list) ? list : [];
}

function saveSessionHistory(list) {
  setSafeJsonStorage(STORAGE_HISTORY_KEY, Array.isArray(list) ? list : []);
  updateSessionTabCounts();
}

function updateSessionTabCounts() {
  const savedCount = document.getElementById('savedCountTab');
  if (savedCount) savedCount.innerText = String(getSavedSessions().length);
  const histCount = document.getElementById('historyCountTab');
  if (histCount) histCount.innerText = String(getSessionHistory().length);
}

function buildLiveSnapshot(override = {}) {
  const urls = typeof getSerializableVideoUrls === 'function' ? getSerializableVideoUrls() : [];
  const autoFocusSecEl = document.getElementById('autoFocusSec');
  const bpmInputEl = document.getElementById('bpmInput');
  const presetFallback = typeof activeGridPreset !== 'undefined' ? (activeGridPreset || 1) : 1;
  const layoutFallback = typeof currentLayoutValue !== 'undefined' ? (currentLayoutValue || 'preset-1') : 'preset-1';
  const baseFallback = typeof baseGridValue !== 'undefined' ? (baseGridValue || 'preset-1') : 'preset-1';

  return {
    savedAt: Date.now(),
    betaPrejac: override.betaPrejac === true,
    durationMin: override.durationMin !== undefined ? override.durationMin : sessionTargetMin,
    gridPreset: override.gridPreset || presetFallback,
    layout: override.layout || layoutFallback,
    baseGrid: override.baseGrid || baseFallback,
    autoFocus: override.autoFocus !== undefined
      ? !!override.autoFocus
      : (typeof isAutoFocusActive === 'function' ? isAutoFocusActive() : false),
    autoFocusSec: override.autoFocusSec !== undefined
      ? override.autoFocusSec
      : Math.max(4, Math.min(120, parseInt(autoFocusSecEl ? autoFocusSecEl.value : 15, 10) || 15)),
    ...beatSettings(),
    bpmActive: override.bpmActive !== undefined
      ? !!override.bpmActive
      : document.body.classList.contains('bpm-active'),
    bpmValue: override.bpmValue !== undefined
      ? override.bpmValue
      : Math.max(40, Math.min(200, parseInt(bpmInputEl ? bpmInputEl.value : 110, 10) || 110)),
    urls: Array.isArray(override.urls) ? override.urls : urls,
    bodypics: override.bodypics || {
      left: typeof getLiveBodypicPresetConfig === 'function'
        ? getLiveBodypicPresetConfig('left')
        : { active: false, mode: 'none', category: 'ALL' },
      right: typeof getLiveBodypicPresetConfig === 'function'
        ? getLiveBodypicPresetConfig('right')
        : { active: false, mode: 'none', category: 'ALL' }
    },
    captions: override.captions || (typeof getCurrentCaptionsState === 'function' ? getCurrentCaptionsState() : null)
  };
}

function saveSessionPreset(name, configData) {
  const cleanName = String(name || '').trim();
  if (!cleanName) return null;

  const snap = buildLiveSnapshot(configData || {});
  const preset = {
    id: `sess_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    name: cleanName,
    createdAt: Date.now(),
    ...snap
  };

  const list = getSavedSessions();
  list.unshift(preset);
  saveSavedSessions(list);
  renderSavedSessions();
  return preset;
}

function saveAutosaveSnapshot(configData) {
  const snap = buildLiveSnapshot(configData || {});
  setSafeJsonStorage(STORAGE_AUTOSAVE_KEY, snap);
  refreshResumeLastButton();
}

function getAutosaveSnapshot() {
  const data = getSafeJsonStorage(STORAGE_AUTOSAVE_KEY, null);
  return data && typeof data === 'object' ? data : null;
}

function refreshResumeLastButton() {
  const btn = document.getElementById('resumeLastBtn');
  if (!btn) return;
  btn.style.display = getAutosaveSnapshot() ? 'inline-flex' : 'none';
}

async function applyPresetBodypicSide(side, cfg) {
  closeBodypicSidebar(side);
  if (!cfg?.active) return;
  if (cfg.mode === 'sheet' && typeof fetchBodypicsFromSheet === 'function' && typeof triggerSheetCategoryOnSide === 'function') {
    let ok = false;
    try {
      await fetchBodypicsFromSheet(false);
      ok = !!triggerSheetCategoryOnSide(side, cfg.category || 'ALL', true);
    } catch (err) {
      console.error(`Error cargando bodypics (${side}):`, err);
    }
    if (!ok && typeof openBodypicSidebar === 'function') {
      openBodypicSidebar(side);
      if (typeof resetCarouselDisplay === 'function') resetCarouselDisplay(side);
    }
  } else if (typeof openBodypicSidebar === 'function') {
    openBodypicSidebar(side);
    if (typeof resetCarouselDisplay === 'function') resetCarouselDisplay(side);
  }
}

async function applySessionPresetData(data) {
  if (!data || isLaunchingSession) return;
  setLaunchBusy(true);
  if (typeof autosaveTimer !== 'undefined' && autosaveTimer) {
    clearTimeout(autosaveTimer);
    autosaveTimer = null;
  }

  try {
    // Desbloquear audio durante el gesto antes de las operaciones asíncronas.
    if (data.bpmActive) prepareBeatAudio();

    // 2. Cargar videos
    if (typeof clearAll === 'function') clearAll();
    const urls = Array.isArray(data.urls) ? data.urls : [];
    urls.forEach(u => {
      if (typeof addScreen === 'function') addScreen(u);
    });

    // 3. Layout y preset base
    const presetNum = parseInt(data.gridPreset, 10)
      || (typeof getPresetNumFromLayout === 'function' ? getPresetNumFromLayout(data.baseGrid || data.layout) : 1)
      || 1;
    if (typeof activeGridPreset !== 'undefined') activeGridPreset = presetNum;
    const targetBase = getGridPreset(presetNum).value;
    setSessionGrid(presetNum);
    if (typeof applyLayoutByValue === 'function') {
      applyLayoutByValue(targetBase, false);
    }

    // 4. Galerías laterales de Bodypics (izq y der)
    const presetMeta = typeof getGridPreset === 'function' ? getGridPreset(presetNum) : { hasLeft: false, hasRight: false };
    const bpLeft = (data.bodypics && data.bodypics.left) || { active: presetMeta.hasLeft, mode: 'none', category: 'ALL' };
    const bpRight = (data.bodypics && data.bodypics.right) || { active: presetMeta.hasRight, mode: 'none', category: 'ALL' };
    await applyPresetBodypicSide('left', bpLeft);
    await applyPresetBodypicSide('right', bpRight);

    // 5. Captions independientes
    if (data.captions && typeof applyCaptionsState === 'function') {
      applyCaptionsState(data.captions);
    }

    // 6. BPM y Auto-Focus / Focus manual
    setBeatTone(data.beatTone);
    beatMuted = data.beatMuted === true;
    setBeatVolume(Number.isFinite(data.beatVolume) ? data.beatVolume : 35);
    const bpmInputEl = document.getElementById('bpmInput');
    if (bpmInputEl && data.bpmValue) bpmInputEl.value = data.bpmValue;
    if (typeof setBpmState === 'function') {
      setBpmState(!!data.bpmActive, data.bpmValue || 110);
    }

    const afSecEl = document.getElementById('autoFocusSec');
    if (afSecEl && data.autoFocusSec) afSecEl.value = data.autoFocusSec;
    if (data.autoFocus && typeof enableAutoFocus === 'function') {
      enableAutoFocus(data.autoFocusSec || 15);
    } else {
      if (typeof disableAutoFocus === 'function') disableAutoFocus();
      if (data.layout === 'grid-focus' && typeof applyLayoutByValue === 'function') {
        applyLayoutByValue('grid-focus', false);
      }
    }

    // 7. Reloj de sesión + snapshot consolidado
    startSessionTimer(data.durationMin !== undefined ? data.durationMin : 30);
    document.getElementById('wizardSprint').checked = data.betaPrejac === true;
    saveAutosaveSnapshot(data);
    revealSession();
  } finally {
    setLaunchBusy(false);
  }
}

async function loadSavedSession(id) {
  const target = getSavedSessions().find(s => s.id === id);
  if (!target) return;
  await applySessionPresetData(target);
  if (typeof showToast === 'function') {
    showToast(sessLang() === 'en' ? `Loaded: ${target.name}` : `Sesión cargada: ${target.name}`);
  }
}

async function resumeLastAutosave() {
  const snap = getAutosaveSnapshot();
  if (!snap) return;
  await applySessionPresetData(snap);
  if (typeof showToast === 'function') {
    showToast(sessLang() === 'en' ? 'Last session restored' : 'Última sesión restaurada');
  }
}

function deleteSavedSession(id) {
  const filtered = getSavedSessions().filter(s => s.id !== id);
  saveSavedSessions(filtered);
  renderSavedSessions();
}

function renderSavedSessions() {
  const container = document.getElementById('savedSessionsContainer');
  if (!container) return;

  const isEn = sessLang() === 'en';
  const query = (document.getElementById('searchSessionInput')?.value || '').trim().toLowerCase();
  const list = getSavedSessions().filter(s => !query || (s.name || '').toLowerCase().includes(query));

  container.innerHTML = '';
  updateSessionTabCounts();

  if (list.length === 0) {
    const empty = document.createElement('div');
    empty.style.cssText = 'text-align:center; padding:24px 12px; color:var(--text-secondary); font-size:12.5px;';
    empty.innerText = sessI18n('noSavedSessions');
    container.appendChild(empty);
    return;
  }

  list.forEach(item => {
    const row = document.createElement('div');
    row.className = 'session-row';

    const info = document.createElement('div');
    info.style.cssText = 'min-width:0; flex:1;';

    const title = document.createElement('div');
    title.className = 'session-title';
    title.textContent = item.name || (isEn ? 'Untitled preset' : 'Sesión sin nombre');

    const presetObj = typeof getGridPreset === 'function' ? getGridPreset(item.gridPreset || 1) : null;
    const gridTxt = presetObj ? (isEn ? presetObj.labelEn : presetObj.labelEs) : `Grilla ${item.gridPreset || 1}`;
    const durTxt = item.durationMin > 0 ? `${item.durationMin}m` : sessI18n('freeShort');
    const urlCount = Array.isArray(item.urls) ? item.urls.length : 0;

    const bpParts = [];
    if (item.bodypics?.left?.active) {
      const catL = item.bodypics.left.mode === 'sheet' ? item.bodypics.left.category : (isEn ? 'Empty' : 'Vacía');
      bpParts.push(`${isEn ? 'L' : 'Izq'}:${catL}`);
    }
    if (item.bodypics?.right?.active) {
      const catR = item.bodypics.right.mode === 'sheet' ? item.bodypics.right.category : (isEn ? 'Empty' : 'Vacía');
      bpParts.push(`${isEn ? 'R' : 'Der'}:${catR}`);
    }
    const bpTxt = bpParts.length > 0 ? ` • BP(${bpParts.join(' | ')})` : '';
    const afTxt = item.autoFocus ? ' • Auto-Focus' : '';

    const sub = document.createElement('div');
    sub.className = 'session-sub';
    sub.textContent = (item.betaPrejac ? 'Beta Prejac · ' : '') + `${gridTxt} • ${durTxt} • ${urlCount} link${urlCount === 1 ? '' : 's'}${bpTxt}${afTxt}`;

    info.append(title, sub);

    const actions = document.createElement('div');
    actions.style.cssText = 'display:flex; gap:6px; align-items:center; flex-shrink:0;';

    const loadBtn = document.createElement('button');
    loadBtn.className = 'btn btn-accent';
    loadBtn.style.cssText = 'height:28px; font-size:11.5px;';
    loadBtn.textContent = sessI18n('btnLoadStart');
    loadBtn.addEventListener('click', () => loadSavedSession(item.id));

    const delBtn = document.createElement('button');
    delBtn.className = 'btn btn-danger btn-icon-only';
    delBtn.style.cssText = 'height:28px; width:28px;';
    delBtn.title = isEn ? 'Delete preset' : 'Eliminar sesión';
    delBtn.textContent = '✕';
    delBtn.addEventListener('click', () => deleteSavedSession(item.id));

    const share = document.createElement('button');
    share.className = 'btn share-preset';
    share.textContent = isEn ? 'Share' : 'Compartir';
    share.onclick = () => Community.share(item);
    actions.style.flexWrap = 'wrap';
    actions.style.maxWidth = '100%';
    actions.append(loadBtn, share, delBtn);
    row.append(info, actions);
    container.appendChild(row);
  });
}

// --- HISTORIAL Y KPIs ---
function renderHistory() {
  const container = document.getElementById('historyContainer');
  const history = getSessionHistory();
  const isEn = sessLang() === 'en';

  const totalSessions = history.length;
  const totalEdges = history.reduce((acc, h) => acc + (parseInt(h.edges, 10) || 0), 0);
  const totalSec = history.reduce((acc, h) => acc + (parseInt(h.elapsedSec, 10) || 0), 0);
  const totalMin = Math.round(totalSec / 60);

  const kpiS = document.getElementById('kpiTotalSessions');
  const kpiE = document.getElementById('kpiTotalEdges');
  const kpiM = document.getElementById('kpiTotalMinutes');
  if (kpiS) kpiS.innerText = String(totalSessions);
  if (kpiE) kpiE.innerText = String(totalEdges);
  if (kpiM) kpiM.innerText = `${totalMin}m`;

  updateSessionTabCounts();
  if (!container) return;

  container.innerHTML = '';
  if (history.length === 0) {
    const empty = document.createElement('div');
    empty.style.cssText = 'text-align:center; padding:24px 12px; color:var(--text-secondary); font-size:12.5px;';
    empty.innerText = sessI18n('noHistory');
    container.appendChild(empty);
    return;
  }

  history.forEach(entry => {
    const row = document.createElement('div');
    row.className = 'session-row';

    const info = document.createElement('div');
    info.style.cssText = 'min-width:0; flex:1;';

    const title = document.createElement('div');
    title.className = 'session-title';
    title.textContent = `${entry.gridLabel || `Grilla ${entry.gridPreset || 1}`} • ${formatSessionTime(entry.elapsedSec)}`;

    const sub = document.createElement('div');
    sub.className = 'session-sub';
    sub.textContent = `${entry.dateLabel || ''} • ${entry.screensCount || 0} CAM • Edges: ${entry.edges || 0} • Cum: ${entry.climax || 0}`;

    info.append(title, sub);
    if (SessionClock.summary(entry)) {
      const record = document.createElement('div');
      record.className = 'session-sub sprint-history';
      record.textContent = SessionClock.summary(entry);
      info.append(record);
    }
    row.appendChild(info);
    container.appendChild(row);
  });
}

function clearHistory() {
  const isEn = sessLang() === 'en';
  const ok = window.confirm(isEn
    ? 'Clear all session history and stats?'
    : '¿Borrar todo el historial y las estadísticas?');
  if (!ok) return;
  saveSessionHistory([]);
  renderHistory();
  if (typeof showToast === 'function') {
    showToast(isEn ? 'History cleared' : 'Historial limpiado');
  }
}

// --- EXPORTAR / IMPORTAR BACKUP .JSON ---
function exportBackupJson() {
  const payload = {
    version: 2,
    exportedAt: new Date().toISOString(),
    savedSessions: getSavedSessions(),
    history: getSessionHistory()
  };

  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `gooncave-backup-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 500);

  if (typeof showToast === 'function') {
    showToast(sessLang() === 'en' ? 'Backup exported (.JSON)' : 'Respaldo exportado (.JSON)');
  }
}

function importBackupJson(event) {
  const file = event.target.files?.[0];
  event.target.value = '';
  if (!file) return;

  const isEn = sessLang() === 'en';
  const reader = new FileReader();

  reader.onerror = () => {
    if (typeof showToast === 'function') {
      showToast(isEn ? 'Could not read backup file' : 'No se pudo leer el archivo de respaldo');
    }
  };

  reader.onload = () => {
    try {
      const parsed = JSON.parse(String(reader.result || '{}'));
      let importedSaved = [];
      let importedHistory = [];

      if (Array.isArray(parsed)) {
        importedSaved = parsed;
      } else if (parsed && typeof parsed === 'object') {
        if (Array.isArray(parsed.savedSessions)) importedSaved = parsed.savedSessions;
        if (Array.isArray(parsed.history)) importedHistory = parsed.history;
      }

      let addedSavedCount = 0;
      if (importedSaved.length > 0) {
        const current = getSavedSessions();
        const existingById = new Map(current.map(s => [s.id, s]));
        const toAdd = [];

        importedSaved.forEach(item => {
          if (!item || typeof item !== 'object') return;
          const existing = item.id ? existingById.get(item.id) : null;
          if (existing && existing.name === item.name && existing.createdAt === item.createdAt) {
            return; // omitir duplicado exacto
          }
          const clone = { ...item };
          if (!clone.id || existingById.has(clone.id)) {
            clone.id = `sess_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
          }
          existingById.set(clone.id, clone);
          toAdd.push(clone);
          addedSavedCount++;
        });

        if (toAdd.length > 0) {
          saveSavedSessions([...toAdd, ...current]);
        }
      }

      let addedHistoryCount = 0;
      if (importedHistory.length > 0) {
        const currentH = getSessionHistory();
        const existingHIds = new Set(currentH.map(h => h.id));

        importedHistory.forEach(item => {
          if (!item || typeof item !== 'object') return;
          if (item.id && existingHIds.has(item.id)) return; // evitar duplicar estadísticas
          const clone = { ...item };
          if (!clone.id) {
            clone.id = `hist_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
          }
          existingHIds.add(clone.id);
          currentH.push(clone);
          addedHistoryCount++;
        });

        if (addedHistoryCount > 0) {
          currentH.sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));
          saveSessionHistory(currentH);
        }
      }

      renderSavedSessions();
      renderHistory();
      if (typeof showToast === 'function') {
        showToast(isEn
          ? `Imported ${addedSavedCount} presets & ${addedHistoryCount} logs`
          : `Importados ${addedSavedCount} presets y ${addedHistoryCount} registros`);
      }
    } catch (e) {
      console.error('Error importando JSON:', e);
      if (typeof showToast === 'function') {
        showToast(isEn ? 'Invalid .JSON backup file' : 'Archivo .JSON no válido');
      }
    }
  };
  reader.readAsText(file);
}
