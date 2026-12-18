const STORAGE_PROFILE_KEY = 'gooncave_profile_v2';
const STORAGE_LANG_KEY = 'gooncave_lang_v2';
const STORAGE_CAPTIONS_KEY = 'gooncave_captions_v2';

let currentLang = 'es';
let panicActive = false;
let uiHidden = false;
let activeCompanionIdx = 0;
let globalAudioMuted = false;

let isAppInitializing = true;
let isLaunchingSession = false;
let autosaveTimer = null;
let companionSwapTimer = null;

let userProfile = {
  name: 'Gooner',
  brand: 'GOONCAVE'
};

// Estado del Asistente (5 pasos)
let currentAssistantTab = 'new';
let currentJourneyStep = 1;
let wizardDurationMin = 30;
let wizardGridPreset = 1;
let wizardBpmActive = false;
let wizardAutoFocusActive = false;
let wizardLocalVideos = []; // [{ url, name }]

// Estado live de captions (3 zonas independientes)
let captionsState = createDefaultCaptionsState('es');
// Borrador usado dentro del paso 4 del asistente
let wizCaptionsDraft = cloneCaptionsState(captionsState);

// Timers de rotación y fade por zona
const captionTimers = { main: null, left: null, right: null };
const captionFadeTimers = { mainTicker: null, mainOverlay: null, left: null, right: null };
const captionIndices = { main: 0, left: 0, right: 0 };

// Target actual del modal rápido de frases
let msgModalTarget = 'main';

// Videos pausados al activar modo pánico
let pausedByPanicVideos = [];

// --- AUTOGUARDADO EN VIVO ---
function buildCurrentConfigSnapshot() {
  const presetNum = (typeof activeGridPreset !== 'undefined' && activeGridPreset)
    ? activeGridPreset
    : wizardGridPreset;
  const p = typeof getGridPreset === 'function'
    ? getGridPreset(presetNum)
    : { num: presetNum, value: `preset-${presetNum}`, hasLeft: false, hasRight: false };

  const layoutVal = typeof currentLayoutValue !== 'undefined' ? currentLayoutValue : p.value;
  const baseVal = typeof baseGridValue !== 'undefined' ? baseGridValue : p.value;
  const bpmVal = Math.max(40, Math.min(200, parseInt(document.getElementById('bpmInput')?.value || 110, 10) || 110));
  const afSec = Math.max(4, Math.min(120, parseInt(document.getElementById('autoFocusSec')?.value || 15, 10) || 15));
  const afOn = typeof isAutoFocusActive === 'function' ? isAutoFocusActive() : false;

  const readBp = (side, hasSide) => {
    if (typeof getLiveBodypicPresetConfig === 'function') return getLiveBodypicPresetConfig(side, hasSide);
    if (typeof getWizardBodypicPresetConfig === 'function') return getWizardBodypicPresetConfig(side, hasSide);
    return { active: !!hasSide, mode: 'none', category: 'ALL' };
  };

  return {
    durationMin: wizardDurationMin,
    betaPrejac: document.getElementById('wizardSprint').checked,
    gridPreset: p.num,
    layout: layoutVal,
    baseGrid: baseVal,
    autoFocus: afOn,
    autoFocusSec: afSec,
    bpmActive: document.body.classList.contains('bpm-active'),
    bpmValue: bpmVal,
    ...beatSettings(),
    urls: typeof getSerializableVideoUrls === 'function' ? getSerializableVideoUrls() : [],
    bodypics: {
      left: readBp('left', p.hasLeft),
      right: readBp('right', p.hasRight)
    },
    captions: getCurrentCaptionsState()
  };
}

function commitAutosaveSnapshot(snapshot) {
  if (typeof saveAutosaveSnapshot === 'function') {
    saveAutosaveSnapshot(snapshot || buildCurrentConfigSnapshot());
    if (typeof refreshResumeLastButton === 'function') refreshResumeLastButton();
  }
}

function scheduleAutosave(delay = 450) {
  if (!document.body.classList.contains('session-ready') || isAppInitializing || isLaunchingSession || panicActive) return;
  if (typeof saveAutosaveSnapshot !== 'function') return;
  clearTimeout(autosaveTimer);
  autosaveTimer = setTimeout(() => {
    autosaveTimer = null;
    commitAutosaveSnapshot();
  }, delay);
}

function flushAutosaveIfPending() {
  if (!autosaveTimer) return;
  clearTimeout(autosaveTimer);
  autosaveTimer = null;
  if (!isAppInitializing && !isLaunchingSession) {
    commitAutosaveSnapshot();
  }
}

// --- SILENCIO GLOBAL UNIFICADO ---
function setGlobalMute(muted) {
  globalAudioMuted = !!muted;
  syncBeatOutput();
  if (typeof setFxMuted === 'function') setFxMuted(globalAudioMuted);
  if (typeof setAllVideosMuted === 'function') setAllVideosMuted(globalAudioMuted);

  const btn = document.getElementById('globalMuteBtn');
  if (btn) {
    btn.classList.toggle('btn-active', globalAudioMuted);
    btn.setAttribute('aria-pressed', globalAudioMuted ? 'true' : 'false');
    btn.title = currentLang === 'en'
      ? (globalAudioMuted ? 'Unmute audio (M)' : 'Mute audio (M)')
      : (globalAudioMuted ? 'Activar audio (M)' : 'Silenciar audio (M)');
  }
}

function toggleGlobalMute() {
  setGlobalMute(!globalAudioMuted);
  showToast(
    globalAudioMuted
      ? (currentLang === 'en' ? 'Audio muted (synth & local videos)' : 'Audio silenciado (synth y videos locales)')
      : (currentLang === 'en' ? 'Audio restored' : 'Audio restaurado')
  );
  return globalAudioMuted;
}

// --- UTILIDADES BASE ---
function getDefaultsForZone(zone, lang = currentLang) {
  const safeLang = lang === 'en' ? 'en' : 'es';
  if (zone === 'left') {
    return typeof defaultLeftMessagesByLang !== 'undefined' && Array.isArray(defaultLeftMessagesByLang[safeLang])
      ? [...defaultLeftMessagesByLang[safeLang]]
      : [];
  }
  if (zone === 'right') {
    return typeof defaultRightMessagesByLang !== 'undefined' && Array.isArray(defaultRightMessagesByLang[safeLang])
      ? [...defaultRightMessagesByLang[safeLang]]
      : [];
  }
  return typeof defaultMainMessagesByLang !== 'undefined' && Array.isArray(defaultMainMessagesByLang[safeLang])
    ? [...defaultMainMessagesByLang[safeLang]]
    : [];
}

function createDefaultCaptionsState(lang = 'es') {
  return {
    main: {
      overlay: false,
      speedSec: 5,
      isDefault: true,
      messages: getDefaultsForZone('main', lang)
    },
    left: {
      overlay: true,
      speedSec: 5,
      isDefault: true,
      messages: getDefaultsForZone('left', lang)
    },
    right: {
      overlay: true,
      speedSec: 5,
      isDefault: true,
      messages: getDefaultsForZone('right', lang)
    }
  };
}

function cloneCaptionsState(src) {
  return {
    main: {
      overlay: !!src.main.overlay,
      speedSec: Math.max(1, Math.min(60, parseInt(src.main.speedSec, 10) || 5)),
      isDefault: src.main.isDefault !== false,
      messages: Array.isArray(src.main.messages) ? [...src.main.messages] : getDefaultsForZone('main')
    },
    left: {
      overlay: !!src.left.overlay,
      speedSec: Math.max(1, Math.min(60, parseInt(src.left.speedSec, 10) || 5)),
      isDefault: src.left.isDefault !== false,
      messages: Array.isArray(src.left.messages) ? [...src.left.messages] : getDefaultsForZone('left')
    },
    right: {
      overlay: !!src.right.overlay,
      speedSec: Math.max(1, Math.min(60, parseInt(src.right.speedSec, 10) || 5)),
      isDefault: src.right.isDefault !== false,
      messages: Array.isArray(src.right.messages) ? [...src.right.messages] : getDefaultsForZone('right')
    }
  };
}

function getCurrentCaptionsState() {
  return cloneCaptionsState(captionsState);
}

function applyCaptionsState(newState) {
  if (!newState || typeof newState !== 'object') return;
  const fallback = createDefaultCaptionsState(currentLang);
  ['main', 'left', 'right'].forEach(zone => {
    const incoming = newState[zone];
    if (!incoming || typeof incoming !== 'object') return;
    const msgs = Array.isArray(incoming.messages)
      ? incoming.messages.map(m => String(m || '').trim()).filter(Boolean)
      : fallback[zone].messages;
    captionsState[zone] = {
      overlay: incoming.overlay !== undefined ? !!incoming.overlay : fallback[zone].overlay,
      speedSec: Math.max(1, Math.min(60, parseInt(incoming.speedSec, 10) || 5)),
      isDefault: incoming.isDefault !== undefined ? !!incoming.isDefault : false,
      messages: msgs.length > 0 ? msgs : getDefaultsForZone(zone)
    };
  });
  saveCaptionsToStorage();
  updateOverlayButtonsUI();
  startAllCaptionRotators();
  scheduleAutosave();
}

function saveCaptionsToStorage() {
  try {
    localStorage.setItem(STORAGE_CAPTIONS_KEY, JSON.stringify(captionsState));
  } catch (e) {}
}

function loadCaptionsFromStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_CAPTIONS_KEY);
    if (!raw) {
      captionsState = createDefaultCaptionsState(currentLang);
      return;
    }
    const parsed = JSON.parse(raw);
    const merged = createDefaultCaptionsState(currentLang);
    ['main', 'left', 'right'].forEach(zone => {
      if (parsed && parsed[zone] && typeof parsed[zone] === 'object') {
        const z = parsed[zone];
        const msgs = Array.isArray(z.messages)
          ? z.messages.map(m => String(m || '').trim()).filter(Boolean)
          : [];
        const useDef = z.isDefault !== false || msgs.length === 0;
        merged[zone] = {
          overlay: z.overlay !== undefined ? !!z.overlay : merged[zone].overlay,
          speedSec: Math.max(1, Math.min(60, parseInt(z.speedSec, 10) || 5)),
          isDefault: useDef,
          messages: useDef ? getDefaultsForZone(zone, currentLang) : msgs
        };
      }
    });
    captionsState = merged;
  } catch (e) {
    captionsState = createDefaultCaptionsState(currentLang);
  }
}

function appT(key, ...args) {
  const dict = (typeof I18N !== 'undefined' && I18N[currentLang]) ? I18N[currentLang] : {};
  const val = dict[key];
  return typeof val === 'function' ? val(...args) : (val !== undefined ? val : key);
}

function showToast(message) {
  const container = document.getElementById('toastContainer');
  if (!container) return;
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = message;
  container.appendChild(el);
  setTimeout(() => {
    el.style.transition = 'opacity 0.25s ease, transform 0.25s ease';
    el.style.opacity = '0';
    el.style.transform = 'translateY(8px)';
    setTimeout(() => el.remove(), 260);
  }, 3000);
}

function closeModal(id) {
  if (id === 'assistantModal') stopPreview();
  const el = document.getElementById(id);
  if (el) el.classList.remove('open');
}

// --- PERFIL E IDIOMA ---
function loadProfile() {
  try {
    const raw = localStorage.getItem(STORAGE_PROFILE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed.name) userProfile.name = String(parsed.name).trim() || 'Gooner';
      if (parsed.brand) userProfile.brand = String(parsed.brand).trim() || 'GOONCAVE';
    }
  } catch (e) {}
  applyProfileUI();
}

function applyProfileUI() {
  const greet = currentLang === 'en' ? `Hey, ${userProfile.name}` : `Hola, ${userProfile.name}`;
  const headerGreeting = document.getElementById('headerUserGreeting');
  if (headerGreeting) headerGreeting.innerText = greet;

  const brandEl = document.getElementById('brandTitle');
  if (brandEl) brandEl.innerText = userProfile.brand;

  const assistantName = document.getElementById('assistantUserName');
  if (assistantName) assistantName.innerText = userProfile.name;

  const pageTitle = document.getElementById('pageTitle');
  if (pageTitle) pageTitle.innerText = `${userProfile.brand} // Session Experience`;
}

function openProfileModal() {
  const userIn = document.getElementById('profileUserInput');
  const brandIn = document.getElementById('profileBrandInput');
  if (userIn) userIn.value = userProfile.name;
  if (brandIn) brandIn.value = userProfile.brand;
  document.getElementById('profileModal')?.classList.add('open');
}

function saveProfileSettings() {
  const userIn = document.getElementById('profileUserInput');
  const brandIn = document.getElementById('profileBrandInput');
  userProfile.name = (userIn?.value || '').trim() || 'Gooner';
  userProfile.brand = (brandIn?.value || '').trim() || 'GOONCAVE';
  try {
    localStorage.setItem(STORAGE_PROFILE_KEY, JSON.stringify(userProfile));
  } catch (e) {}
  applyProfileUI();
  updateCompanionUI();
  closeModal('profileModal');
  showToast(currentLang === 'en' ? 'Profile updated' : 'Perfil actualizado');
}

function loadLanguage() {
  try {
    const saved = localStorage.getItem(STORAGE_LANG_KEY);
    if (saved === 'en' || saved === 'es') currentLang = saved;
  } catch (e) {}
}

function setLanguage(lang) {
  if (currentJourneyStep === 4 && document.getElementById('assistantModal')?.classList.contains('open')) {
    captureStep4Draft();
  }

  currentLang = lang === 'en' ? 'en' : 'es';
  try {
    localStorage.setItem(STORAGE_LANG_KEY, currentLang);
  } catch (e) {}

  // Actualizar captions por defecto si no fueron personalizadas
  ['main', 'left', 'right'].forEach(zone => {
    if (captionsState[zone].isDefault) {
      captionsState[zone].messages = getDefaultsForZone(zone, currentLang);
    }
    if (wizCaptionsDraft[zone].isDefault) {
      wizCaptionsDraft[zone].messages = getDefaultsForZone(zone, currentLang);
    }
  });
  saveCaptionsToStorage();

  applyLanguage();
  startAllCaptionRotators();
}

function applyLanguage() {
  document.documentElement.lang = currentLang;

  // Botones de idioma
  document.getElementById('hdrLangEs')?.classList.toggle('active', currentLang === 'es');
  document.getElementById('hdrLangEn')?.classList.toggle('active', currentLang === 'en');
  document.getElementById('modLangEs')?.classList.toggle('active', currentLang === 'es');
  document.getElementById('modLangEn')?.classList.toggle('active', currentLang === 'en');

  // Todos los nodos con data-t
  document.querySelectorAll('[data-t]').forEach(el => {
    const key = el.getAttribute('data-t');
    const txt = appT(key);
    if (typeof txt === 'string') el.textContent = txt;
  });

  // Placeholders y labels dinámicos
  const setAttr = (id, attr, val) => {
    const el = document.getElementById(id);
    if (el) el.setAttribute(attr, val);
  };
  setAttr('urlInput', 'placeholder', appT('urlPlaceholder'));
  setAttr('assistantLinksInput', 'placeholder', appT('linksTextareaPlaceholder'));
  setAttr('presetSaveName', 'placeholder', appT('presetNamePlaceholder'));
  setAttr('searchSessionInput', 'placeholder', appT('searchPlaceholder'));

  const greetPrefix = document.getElementById('greetingPrefix');
  if (greetPrefix) greetPrefix.textContent = appT('greetingPrefix');

  applyProfileUI();
  setSessionGrid(activeGridPreset);
  syncBeatOutput();
  updateOverlayButtonsUI();
  updateWizardBpmButton();
  updateWizardAutoFocusButton();
  renderWireframeGridList();
  updateSelectedGridLabel();
  updateLaptopPreview(wizardGridPreset);
  syncStep3ForSelectedGrid();
  syncStep4UI();
  updateSummaryTicket();
  updateCompanionUI();
  if (typeof updateSessionBarUI === 'function') updateSessionBarUI();
  if (typeof applyBodypicsModalLanguage === 'function') applyBodypicsModalLanguage();
  if (typeof renderSavedSessions === 'function') renderSavedSessions();
  if (typeof renderHistory === 'function') renderHistory();
  if (typeof refreshScreenCount === 'function') refreshScreenCount();
  Studio.translate();
  window.Community?.translate();
}

// --- CONTROL DEL ASISTENTE Y ACOMPAÑANTE ---
function openAssistantModal(tab = 'new') {
  window.Community?.hide();
  if (document.body.classList.contains('session-ready')) {
    document.getElementById('wizardRate').value = document.getElementById('bpmInput').value;
  }
  if (tab === 'new') {
    wizCaptionsDraft = cloneCaptionsState(captionsState);
    syncStep4UI();
    updateSummaryTicket();
    if (typeof refreshResumeLastButton === 'function') refreshResumeLastButton();
  }
  switchAssistantTab(tab);
  document.getElementById('assistantModal')?.classList.add('open');
  if (tab === 'new') Community.start();
  document.getElementById('assistantHome').focus({preventScroll:true});
  Studio.closeMenus();
}

function switchAssistantTab(tab) {
  window.Community?.hide();
  currentAssistantTab = ['new', 'saved', 'history'].includes(tab) ? tab : 'new';

  document.getElementById('tabBtnNew')?.classList.toggle('active', currentAssistantTab === 'new');
  document.getElementById('tabBtnSaved')?.classList.toggle('active', currentAssistantTab === 'saved');
  document.getElementById('tabBtnHistory')?.classList.toggle('active', currentAssistantTab === 'history');

  const tabNew = document.getElementById('tabNew');
  const tabSaved = document.getElementById('tabSaved');
  const tabHistory = document.getElementById('tabHistory');
  const stepper = document.getElementById('journeyStepper');
  const footer = document.getElementById('assistantFooterNew');

  if (tabNew) tabNew.style.display = currentAssistantTab === 'new' ? 'flex' : 'none';
  if (tabSaved) tabSaved.style.display = currentAssistantTab === 'saved' ? 'flex' : 'none';
  if (tabHistory) tabHistory.style.display = currentAssistantTab === 'history' ? 'flex' : 'none';
  if (stepper) stepper.style.display = currentAssistantTab === 'new' ? 'grid' : 'none';
  if (footer) footer.style.display = currentAssistantTab === 'new' ? 'flex' : 'none';

  if (currentAssistantTab === 'saved' && typeof renderSavedSessions === 'function') renderSavedSessions();
  if (currentAssistantTab === 'history' && typeof renderHistory === 'function') renderHistory();

  updateCompanionUI();
}

function updateCompanionUI() {
  const userName = userProfile.name || 'Gooner';
  const dialogues = (typeof COMPANION_DIALOGUES !== 'undefined' && COMPANION_DIALOGUES[currentLang])
    ? COMPANION_DIALOGUES[currentLang]
    : null;
  const hasCompanions = typeof COMPANIONS !== 'undefined' && Array.isArray(COMPANIONS) && COMPANIONS.length > 0;

  let text = '';
  let stepTag = '';

  if (currentAssistantTab === 'saved') {
    stepTag = currentLang === 'en' ? 'SAVED' : 'GUARDADAS';
    text = dialogues?.saved ? dialogues.saved(userName) : '';
    activeCompanionIdx = hasCompanions ? (1 % COMPANIONS.length) : 0;
  } else if (currentAssistantTab === 'history') {
    stepTag = 'STATS';
    text = dialogues?.history ? dialogues.history(userName) : '';
    activeCompanionIdx = hasCompanions ? (2 % COMPANIONS.length) : 0;
  } else {
    stepTag = currentLang === 'en' ? `STEP ${currentJourneyStep}/5` : `PASO ${currentJourneyStep}/5`;
    const key = `step${currentJourneyStep}`;
    text = (dialogues && typeof dialogues[key] === 'function') ? dialogues[key](userName) : '';
    activeCompanionIdx = hasCompanions ? ((currentJourneyStep - 1) % COMPANIONS.length) : 0;
  }

  const comp = hasCompanions ? COMPANIONS[activeCompanionIdx] : null;
  if (comp) {
    const imgEl = document.getElementById('companionAvatarImg');
    const nameEl = document.getElementById('companionNameLabel');
    if (nameEl) nameEl.innerText = comp.name;
    if (imgEl && imgEl.getAttribute('src') !== comp.url) {
      clearTimeout(companionSwapTimer);
      imgEl.style.opacity = '0';
      const targetUrl = comp.url;
      companionSwapTimer = setTimeout(() => {
        companionSwapTimer = null;
        imgEl.src = targetUrl;
        imgEl.style.opacity = '1';
      }, 120);
    }
  }

  const tagEl = document.getElementById('companionStepTag');
  if (tagEl) tagEl.innerText = stepTag;
  const speechEl = document.getElementById('companionSpeechText');
  if (speechEl) speechEl.innerText = text;
}

function goToJourneyStep(step) {
  // Antes de salir del paso 4, guardar ediciones de las textareas en el borrador
  if (currentJourneyStep === 4) captureStep4Draft();

  const target = Math.max(1, Math.min(5, parseInt(step, 10) || 1));
  currentJourneyStep = target;
  document.querySelector('#assistantModal .assistant-split').scrollTop = 0;
  document.querySelector('#assistantModal .assistant-body').scrollTop = 0;

  for (let i = 1; i <= 5; i++) {
    const pill = document.getElementById(`jPill${i}`);
    const pane = document.getElementById(`journeyStep${i}`);
    if (pill) {
      pill.classList.toggle('active', i === target);
      pill.classList.toggle('completed', i < target);
    }
    if (pane) pane.classList.toggle('active', i === target);
  }

  const prevBtn = document.getElementById('prevStepBtn');
  const nextBtn = document.getElementById('nextStepBtn');
  const launchBtn = document.getElementById('launchSessionBtn');

  if (prevBtn) prevBtn.style.visibility = target > 1 ? 'visible' : 'hidden';
  if (nextBtn) nextBtn.style.display = target < 5 ? 'inline-flex' : 'none';
  if (launchBtn) launchBtn.style.display = target === 5 ? 'inline-flex' : 'none';

  if (target === 2) {
    renderWireframeGridList();
    updateLaptopPreview(wizardGridPreset);
  } else if (target === 3) {
    syncStep3ForSelectedGrid();
  } else if (target === 4) {
    syncStep4UI();
  } else if (target === 5) {
    updateSummaryTicket();
  }

  updateCompanionUI();
}

function prevJourneyStep() {
  if (currentJourneyStep > 1) goToJourneyStep(currentJourneyStep - 1);
}

function nextJourneyStep() {
  if (currentJourneyStep < 5) goToJourneyStep(currentJourneyStep + 1);
}

// --- PASO 1: DURACIÓN & BPM ---
function selectDuration(minutes) {
  const m = parseInt(minutes, 10);
  wizardDurationMin = Number.isNaN(m) ? 30 : Math.max(0, m);

  document.querySelectorAll('.dur-card').forEach(card => {
    const cm = parseInt(card.getAttribute('data-min'), 10);
    card.classList.toggle('active', cm === wizardDurationMin);
    card.setAttribute('aria-pressed', String(cm === wizardDurationMin));
  });

  const customInput = document.getElementById('customMinutesInput');
  if (customInput && [0, 15, 30, 45, 60, 90].includes(wizardDurationMin)) {
    customInput.value = '';
  }

  const lbl = document.getElementById('selectedDurationLabel');
  if (lbl) lbl.innerText = wizardDurationMin > 0 ? `${wizardDurationMin} min` : appT('freeLabel');
  updateSummaryTicket();
}

function selectCustomDuration(val) {
  const parsed = parseInt(val, 10);
  if (Number.isNaN(parsed) || parsed < 1) return;
  wizardDurationMin = Math.min(600, parsed);
  document.querySelectorAll('.dur-card').forEach(card => {
    const cm = parseInt(card.getAttribute('data-min'), 10);
    card.classList.toggle('active', cm === wizardDurationMin);
    card.setAttribute('aria-pressed', String(cm === wizardDurationMin));
  });
  const lbl = document.getElementById('selectedDurationLabel');
  if (lbl) lbl.innerText = `${wizardDurationMin} min`;
  updateSummaryTicket();
}

function updateWizardBpmButton() {
  const btn = document.getElementById('wizardBpmBtn');
  if (!btn) return;
  btn.innerText = wizardBpmActive ? 'On' : 'Off';
  btn.classList.toggle('btn-active', wizardBpmActive);
}

function toggleBpmFromWizard() {
  wizardBpmActive = !wizardBpmActive;
  updateWizardBpmButton();
}

function updateWizardAutoFocusButton() {
  const btn = document.getElementById('wizardAutoFocusBtn');
  if (!btn) return;
  btn.innerText = wizardAutoFocusActive ? 'On' : 'Off';
  btn.classList.toggle('btn-active', wizardAutoFocusActive);
}

function toggleAutoFocusFromWizard() {
  wizardAutoFocusActive = !wizardAutoFocusActive;
  updateWizardAutoFocusButton();
}

// --- PASO 2: WIREFRAMES (ROSADO/VERDE FOSFORESCENTE) + MOCKUP LAPTOP ---
function renderWireframeGridList() {
  const container = document.getElementById('wireframeGridList');
  if (!container || typeof GRID_PRESETS === 'undefined') return;
  container.innerHTML = '';

  const isEn = currentLang === 'en';

  GRID_PRESETS.forEach(preset => {
    const card = document.createElement('button');
    card.type = 'button';
    card.setAttribute('aria-pressed', String(wizardGridPreset === preset.num));
    card.className = 'wf-card' + (wizardGridPreset === preset.num ? ' active' : '');
    card.dataset.preset = String(preset.num);

    const frame = document.createElement('div');
    frame.className = 'wf-mini-frame';

    if (preset.hasLeft) {
      const bpLeft = document.createElement('div');
      bpLeft.className = 'wf-bp';
      frame.appendChild(bpLeft);
    }

    const vidsWrap = document.createElement('div');
    vidsWrap.className = 'wf-vids-wrap';
    vidsWrap.style.gridTemplateColumns = `repeat(${preset.cols}, 1fr)`;
    vidsWrap.style.gridTemplateRows = `repeat(${preset.rows}, 1fr)`;

    for (let i = 0; i < preset.videoCount; i++) {
      const v = document.createElement('div');
      v.className = 'wf-vid';
      vidsWrap.appendChild(v);
    }
    frame.appendChild(vidsWrap);

    if (preset.hasRight) {
      const bpRight = document.createElement('div');
      bpRight.className = 'wf-bp';
      frame.appendChild(bpRight);
    }

    const head = document.createElement('div');
    head.className = 'wf-card-head';

    const numEl = document.createElement('span');
    numEl.className = 'wf-card-num';
    numEl.textContent = isEn ? preset.labelEn : preset.labelEs;

    const subEl = document.createElement('span');
    subEl.className = 'wf-card-sub';
    subEl.textContent = isEn ? preset.shortEn : preset.shortEs;

    head.append(numEl, subEl);
    card.append(frame, head);

    card.addEventListener('mouseenter', () => {
      updateLaptopPreview(preset.num);
    });
    card.addEventListener('click', () => {
      selectWizardGrid(preset.num);
    });

    container.appendChild(card);
  });

  // Al salir del listado, volver la preview al preset seleccionado
  if (!container.dataset.leaveBound) {
    container.dataset.leaveBound = '1';
    container.addEventListener('mouseleave', () => {
      updateLaptopPreview(wizardGridPreset);
    });
  }
}

function selectWizardGrid(presetNum) {
  wizardGridPreset = Math.max(1, Math.min(9, parseInt(presetNum, 10) || 1));
  const preset = getGridPreset(wizardGridPreset);
  if (preset.hasLeft || preset.hasRight) fetchBodypicsFromSheet(false);
  document.querySelectorAll('#wireframeGridList .wf-card').forEach(el => {
    el.classList.toggle('active', Number(el.dataset.preset) === wizardGridPreset);
    el.setAttribute('aria-pressed', String(Number(el.dataset.preset) === wizardGridPreset));
  });
  updateSelectedGridLabel();
  updateLaptopPreview(wizardGridPreset);
  syncStep3ForSelectedGrid();
  syncStep4UI();
  updateSummaryTicket();
}

function updateSelectedGridLabel() {
  const lbl = document.getElementById('selectedGridLabel');
  if (!lbl || typeof getGridPreset !== 'function') return;
  const p = getGridPreset(wizardGridPreset);
  const isEn = currentLang === 'en';
  lbl.innerText = `${isEn ? p.labelEn : p.labelEs} • ${isEn ? p.metaEn : p.metaEs}`;
}

function updateLaptopPreview(presetNum) {
  if (typeof getGridPreset !== 'function') return;
  const p = getGridPreset(presetNum);
  const isEn = currentLang === 'en';

  const titleEl = document.getElementById('laptopPreviewTitle');
  const metaEl = document.getElementById('laptopPreviewMeta');
  const imgEl = document.getElementById('laptopPreviewImg');
  const fallbackEl = document.getElementById('laptopPreviewFallback');

  if (titleEl) titleEl.innerText = (isEn ? p.labelEn : p.labelEs).toUpperCase();
  if (metaEl) metaEl.innerText = isEn ? p.metaEn : p.metaEs;

  if (imgEl) {
    if (fallbackEl) fallbackEl.style.display = 'none';
    imgEl.style.display = 'block';
    imgEl.onerror = () => {
      imgEl.style.display = 'none';
      if (fallbackEl) {
        fallbackEl.style.display = 'block';
        fallbackEl.textContent = isEn
          ? `Preview not found: ${decodeURIComponent(p.img)}`
          : `Vista previa no encontrada: ${decodeURIComponent(p.img)}`;
      }
    };
    imgEl.onload = () => {
      imgEl.style.display = 'block';
      if (fallbackEl) fallbackEl.style.display = 'none';
    };
    if (imgEl.getAttribute('src') !== p.img) {
      imgEl.src = p.img;
    }
  }
}

// --- PASO 3: VIDEOS & BODYPICS DINÁMICOS ---
function syncStep3ForSelectedGrid() {
  if (typeof getGridPreset !== 'function') return;
  const p = getGridPreset(wizardGridPreset);
  const isEn = currentLang === 'en';

  const badge = document.getElementById('step3GridBadge');
  if (badge) badge.innerText = `${isEn ? p.labelEn : p.labelEs} • ${isEn ? p.metaEn : p.metaEs}`;

  const vidTitle = document.getElementById('wizardVideosTitle');
  if (vidTitle) vidTitle.innerText = appT('wizVidHeader', p.videoCount);

  const noBp = document.getElementById('wizardNoBpNotice');
  const bpLeft = document.getElementById('wizardBpCardLeft');
  const bpRight = document.getElementById('wizardBpCardRight');

  if (noBp) noBp.style.display = (!p.hasLeft && !p.hasRight) ? 'flex' : 'none';
  if (bpLeft) bpLeft.style.display = p.hasLeft ? 'flex' : 'none';
  if (bpRight) bpRight.style.display = p.hasRight ? 'flex' : 'none';

  if (p.hasLeft || p.hasRight) {
    // Reuse the categories requested when selecting the grid.
    if (typeof renderWizardCategoryChips === 'function') {
      if (p.hasLeft) renderWizardCategoryChips('left');
      if (p.hasRight) renderWizardCategoryChips('right');
    }
    if (typeof updateWizardBodypicUI === 'function') {
      if (p.hasLeft) updateWizardBodypicUI('left');
      if (p.hasRight) updateWizardBodypicUI('right');
    }
  }

  renderWizardLocalVideoChips();
  updateSlotMeter();
}

function getWizardUrlList() {
  const txt = document.getElementById('assistantLinksInput')?.value || '';
  return typeof extractUrlsFromText === 'function' ? extractUrlsFromText(txt) : [];
}

function updateSlotMeter() {
  if (typeof getGridPreset !== 'function') return;
  const p = getGridPreset(wizardGridPreset);
  const urlCount = getWizardUrlList().length;
  const total = urlCount + wizardLocalVideos.length;

  const countEl = document.getElementById('detectedLinksCount');
  if (countEl) {
    countEl.innerText = `${total} / ${p.videoCount}`;
    countEl.style.color = total >= p.videoCount ? '#6ee7b7' : '#fff';
  }

  const container = document.getElementById('slotCellsContainer');
  if (!container) return;
  container.innerHTML = '';

  const slots = Math.max(p.videoCount, 1);
  for (let i = 1; i <= slots; i++) {
    const cell = document.createElement('div');
    cell.className = 'slot-cell' + (i <= total ? ' filled' : '');
    cell.textContent = String(i);
    container.appendChild(cell);
  }
  updateSummaryTicket();
}

function handleWizardLocalVideos(event) {
  const filterFn = typeof isVideoFile === 'function'
    ? isVideoFile
    : (f => f && f.type && f.type.startsWith('video/'));
  const files = Array.from(event.target.files || []).filter(filterFn);
  event.target.value = '';
  addWizardLocalVideoFiles(files);
}

function addWizardLocalVideoFiles(files) {
  if (!files || files.length === 0) return;
  files.forEach(file => {
    wizardLocalVideos.push({
      url: URL.createObjectURL(file),
      name: file.name
    });
  });
  renderWizardLocalVideoChips();
  updateSlotMeter();
  showToast(currentLang === 'en'
    ? `+${files.length} local video(s) added`
    : `+${files.length} video(s) local(es) añadido(s)`);
}

function removeWizardLocalVideo(idx) {
  const removed = wizardLocalVideos.splice(idx, 1)[0];
  if (removed && removed.url && removed.url.startsWith('blob:')) {
    const stillUsed = typeof isBlobUrlStillInUse === 'function'
      ? isBlobUrlStillInUse(removed.url)
      : false;
    if (!stillUsed) {
      try { URL.revokeObjectURL(removed.url); } catch (e) {}
    }
  }
  renderWizardLocalVideoChips();
  updateSlotMeter();
}

function renderWizardLocalVideoChips() {
  const badge = document.getElementById('wizardLocalVideosBadge');
  if (badge) badge.innerText = appT('wizVidLocalCount', wizardLocalVideos.length);

  const listEl = document.getElementById('wizardLocalVideosList');
  if (!listEl) return;
  listEl.innerHTML = '';

  wizardLocalVideos.forEach((item, idx) => {
    const chip = document.createElement('span');
    chip.className = 'wiz-file-chip';

    const nameSpan = document.createElement('span');
    nameSpan.textContent = item.name.length > 26 ? item.name.slice(0, 23) + '...' : item.name;
    nameSpan.title = item.name;

    const del = document.createElement('button');
    del.className = 'wiz-chip-del';
    del.type = 'button';
    del.textContent = '✕';
    del.addEventListener('click', (e) => {
      e.stopPropagation();
      removeWizardLocalVideo(idx);
    });

    chip.append(nameSpan, del);
    listEl.appendChild(chip);
  });
}

function setupWizardVideoDropzone() {
  const dz = document.getElementById('wizardVideoDropzone');
  if (!dz || dz.dataset.vidBound) return;
  dz.dataset.vidBound = '1';

  ['dragenter', 'dragover'].forEach(evt => {
    dz.addEventListener(evt, (e) => {
      e.preventDefault();
      e.stopPropagation();
      dz.classList.add('dragover');
    });
  });
  ['dragleave', 'drop'].forEach(evt => {
    dz.addEventListener(evt, (e) => {
      e.preventDefault();
      e.stopPropagation();
      dz.classList.remove('dragover');
    });
  });
  dz.addEventListener('drop', (e) => {
    const filterFn = typeof isVideoFile === 'function'
      ? isVideoFile
      : (f => f && f.type && f.type.startsWith('video/'));
    const files = Array.from(e.dataTransfer?.files || []).filter(filterFn);
    if (files.length > 0) addWizardLocalVideoFiles(files);
    else showToast(currentLang === 'en' ? 'Drop video files only (.mp4, .webm, .mov)' : 'Arrastra solo archivos de video (.mp4, .webm, .mov)');
  });
}

// --- PASO 4: CAPTIONS POR ZONA (MAIN / LEFT / RIGHT) ---
function syncStep4UI() {
  const p = typeof getGridPreset === 'function' ? getGridPreset(wizardGridPreset) : { hasLeft: false, hasRight: false };

  const cardLeft = document.getElementById('wizCaptionCardLeft');
  const cardRight = document.getElementById('wizCaptionCardRight');
  if (cardLeft) cardLeft.style.display = p.hasLeft ? 'flex' : 'none';
  if (cardRight) cardRight.style.display = p.hasRight ? 'flex' : 'none';

  const setZone = (zone, inputId, speedId, btnId, prefix) => {
    const st = wizCaptionsDraft[zone];
    const inp = document.getElementById(inputId);
    const spd = document.getElementById(speedId);
    const btn = document.getElementById(btnId);
    if (inp) inp.value = (st.messages || []).join('\n');
    if (spd) spd.value = st.speedSec || 5;
    if (btn) {
      btn.innerText = `${prefix}: ${st.overlay ? 'On' : 'Off'}`;
      btn.classList.toggle('active', !!st.overlay);
    }
  };

  setZone('main', 'wizMainMsgInput', 'wizMainMsgSpeed', 'wizMainOverlayToggle', 'Overlay');
  setZone('left', 'wizLeftMsgInput', 'wizLeftMsgSpeed', 'wizLeftOverlayToggle', 'Txt');
  setZone('right', 'wizRightMsgInput', 'wizRightMsgSpeed', 'wizRightOverlayToggle', 'Txt');
}

function captureStep4Draft() {
  const captureOne = (zone, inputId, speedId) => {
    const inp = document.getElementById(inputId);
    const spd = document.getElementById(speedId);
    if (!inp) return;

    const lines = inp.value.split(/\r?\n/).map(s => s.trim()).filter(Boolean);
    const defaults = getDefaultsForZone(zone, currentLang);
    const matchesDefault = lines.length === defaults.length && lines.every((l, i) => l === defaults[i]);

    wizCaptionsDraft[zone].messages = lines.length > 0 ? lines : defaults;
    wizCaptionsDraft[zone].isDefault = matchesDefault || lines.length === 0;
    if (spd) {
      wizCaptionsDraft[zone].speedSec = Math.max(1, Math.min(60, parseInt(spd.value, 10) || 5));
    }
  };

  captureOne('main', 'wizMainMsgInput', 'wizMainMsgSpeed');
  captureOne('left', 'wizLeftMsgInput', 'wizLeftMsgSpeed');
  captureOne('right', 'wizRightMsgInput', 'wizRightMsgSpeed');
}

function toggleWizCaptionOverlay(zone) {
  if (!wizCaptionsDraft[zone]) return;
  wizCaptionsDraft[zone].overlay = !wizCaptionsDraft[zone].overlay;
  const btnMap = {
    main: { id: 'wizMainOverlayToggle', prefix: 'Overlay' },
    left: { id: 'wizLeftOverlayToggle', prefix: 'Txt' },
    right: { id: 'wizRightOverlayToggle', prefix: 'Txt' }
  };
  const cfg = btnMap[zone];
  const btn = document.getElementById(cfg.id);
  if (btn) {
    btn.innerText = `${cfg.prefix}: ${wizCaptionsDraft[zone].overlay ? 'On' : 'Off'}`;
    btn.classList.toggle('active', wizCaptionsDraft[zone].overlay);
  }
}

function useDefaultCaptions(zone) {
  if (!wizCaptionsDraft[zone]) return;
  const defaults = getDefaultsForZone(zone, currentLang);
  wizCaptionsDraft[zone].messages = defaults;
  wizCaptionsDraft[zone].isDefault = true;
  const inputMap = {
    main: 'wizMainMsgInput',
    left: 'wizLeftMsgInput',
    right: 'wizRightMsgInput'
  };
  const inp = document.getElementById(inputMap[zone]);
  if (inp) inp.value = defaults.join('\n');
}

// --- PASO 5: RESUMEN & DESPEGUE ---
function updateSummaryTicket() {
  if (typeof getGridPreset !== 'function') return;
  const isEn = currentLang === 'en';
  const p = getGridPreset(wizardGridPreset);

  const durEl = document.getElementById('sumDurationVal');
  if (durEl) durEl.innerText = (wizardDurationMin > 0 ? `${wizardDurationMin} min` : appT('freeLabel')) + (document.getElementById('wizardSprint').checked ? ' · Beta Prejac' : '');

  const gridEl = document.getElementById('sumGridVal');
  if (gridEl) gridEl.innerText = isEn ? p.labelEn : p.labelEs;

  const urlCount = getWizardUrlList().length;
  const localCount = wizardLocalVideos.length;
  const totalVids = urlCount + localCount;
  const vidEl = document.getElementById('sumVideosVal');
  if (vidEl) vidEl.innerText = `${totalVids} / ${p.videoCount}`;

  const bpEl = document.getElementById('sumBodypicsVal');
  if (bpEl) {
    if (!p.hasLeft && !p.hasRight) {
      bpEl.innerText = appT('bpDisabled');
    } else {
      // Compatibilidad mientras se corrige el nombre en bodypics.js
      const getBpLabel = typeof getWizardBodypicSummaryLabel === 'function'
        ? getWizardBodypicSummaryLabel
        : (typeof getWizardBpSummaryLabel === 'function' ? getWizardBpSummaryLabel : null);

      const parts = [];
      if (p.hasLeft && getBpLabel) parts.push(`${isEn ? 'L' : 'Izq'}: ${getBpLabel('left')}`);
      if (p.hasRight && getBpLabel) parts.push(`${isEn ? 'R' : 'Der'}: ${getBpLabel('right')}`);
      bpEl.innerText = parts.length > 0 ? parts.join(' | ') : '—';
    }
  }

  const capEl = document.getElementById('sumCaptionsVal');
  if (capEl) {
    const activeZones = [isEn ? 'Main' : 'General'];
    if (p.hasLeft) activeZones.push(isEn ? 'Left BP' : 'BP Izq');
    if (p.hasRight) activeZones.push(isEn ? 'Right BP' : 'BP Der');
    capEl.innerText = isEn
      ? `Captions ready: ${activeZones.join(' • ')}`
      : `Captions configurados: ${activeZones.join(' • ')}`;
  }
}

function setLaunchBusy(busy) {
  isLaunchingSession = busy;
  const modal = document.getElementById('assistantModal');
  modal.inert = busy;
  modal.setAttribute('aria-busy', String(busy));
}

function revealSession() {
  document.body.classList.add('session-ready');
  closeModal('assistantModal');
  refreshScreenCount();
  applyCurrentLayout();
  restartBeat();
  if (document.getElementById('wizardSprint').checked) SessionClock.begin();
}

async function launchNewSession() {
  if (isLaunchingSession) return;
  setLaunchBusy(true);
  // Evitar que un autoguardado pendiente reemplace la nueva sesión.
  clearTimeout(autosaveTimer);
  autosaveTimer = null;

  try {
    if (wizardBpmActive) prepareBeatAudio();
    captureStep4Draft();
    const p = getGridPreset(wizardGridPreset);
    const urlList = getWizardUrlList();

    // 1. Limpiar escenario y cargar videos (links + locales)
    if (typeof clearAll === 'function') clearAll();
    if (typeof addScreen === 'function') {
      urlList.forEach(u => addScreen(u));
    }

    const localSnapshot = [...wizardLocalVideos];
    wizardLocalVideos = [];
    if (typeof addScreen === 'function') {
      localSnapshot.forEach(item => {
        addScreen(item.url, 'video', { isLocal: true, label: item.name, raw: item.url });
      });
    }
    renderWizardLocalVideoChips();

    // 2. Mantener el asistente visible mientras se configura el escenario.
    setSessionGrid(p.num);

    // 3. Aplicar layout base del preset
    if (typeof applyLayoutByValue === 'function') {
      applyLayoutByValue(p.value, false);
    }

    // 4. Cargar galerías laterales (izq / der) sin bloquear el lanzamiento si Sheets falla
    if (typeof applyWizardBodypicsToLive === 'function') {
      try {
        await applyWizardBodypicsToLive(p.hasLeft, p.hasRight);
      } catch (err) {
        console.error('Error al cargar bodypics:', err);
        showToast(currentLang === 'en' ? 'Could not load side galleries' : 'No se pudieron cargar las galerías laterales');
      }
    }

    // 5. Aplicar captions independientes del paso 4
    applyCaptionsState(wizCaptionsDraft);

    // 6. BPM y Auto-Focus
    const bpmVal = normalizeBpm(document.getElementById('wizardRate').value);
    setBeatTone(document.getElementById('wizardTone').value);
    setBpmState(wizardBpmActive, bpmVal);

    const afSec = Math.max(4, Math.min(120, parseInt(document.getElementById('autoFocusSec')?.value || 15, 10) || 15));
    if (wizardAutoFocusActive && typeof enableAutoFocus === 'function') enableAutoFocus(afSec);
    else if (typeof disableAutoFocus === 'function') disableAutoFocus();

    // 7. Construir datos para guardar preset / autosave
    const configSnapshot = {
      durationMin: wizardDurationMin,
      betaPrejac: document.getElementById('wizardSprint').checked,
      gridPreset: p.num,
      layout: wizardAutoFocusActive ? 'grid-focus' : p.value,
      baseGrid: p.value,
      autoFocus: wizardAutoFocusActive,
      autoFocusSec: afSec,
      bpmActive: wizardBpmActive,
      bpmValue: bpmVal,
      ...beatSettings(),
      urls: urlList,
      bodypics: {
        left: typeof getWizardBodypicPresetConfig === 'function'
          ? getWizardBodypicPresetConfig('left', p.hasLeft)
          : { active: p.hasLeft, mode: 'none', category: 'ALL' },
        right: typeof getWizardBodypicPresetConfig === 'function'
          ? getWizardBodypicPresetConfig('right', p.hasRight)
          : { active: p.hasRight, mode: 'none', category: 'ALL' }
      },
      captions: getCurrentCaptionsState()
    };

    commitAutosaveSnapshot(configSnapshot);

    const nameInput = document.getElementById('presetSaveName');
    const presetName = (nameInput?.value || '').trim();
    if (presetName && typeof saveSessionPreset === 'function') {
      saveSessionPreset(presetName, configSnapshot);
      if (nameInput) nameInput.value = '';
      showToast(currentLang === 'en' ? `Preset saved: ${presetName}` : `Sesión guardada: ${presetName}`);
    }

    // 8. Arrancar reloj de sesión
    if (typeof startSessionTimer === 'function') startSessionTimer(wizardDurationMin);
    updateSlotMeter();
    revealSession();
  } finally {
    setLaunchBusy(false);
  }
}

// --- OVERLAYS & ROTACIÓN INDEPENDIENTE DE CAPTIONS ---
function updateOverlayButtonsUI() {
  const mainOn = !!captionsState.main.overlay;
  const mainBtn = document.getElementById('mainOverlayBtn');
  const mainLbl = document.getElementById('mainOverlayLabel');
  const mainBox = document.getElementById('centerOverlay');
  if (mainLbl) mainLbl.innerText = `Overlay: ${mainOn ? 'On' : 'Off'}`;
  if (mainBtn) mainBtn.classList.toggle('btn-active', mainOn);
  if (mainBox) mainBox.style.display = mainOn ? 'flex' : 'none';

  const applySide = (side, cap) => {
    const on = !!captionsState[side].overlay;
    const btn = document.getElementById(`carouselOverlayBtn${cap}`);
    const box = document.getElementById(`carouselOverlayBox${cap}`);
    if (btn) {
      btn.innerText = `Txt: ${on ? 'On' : 'Off'}`;
      btn.classList.toggle('active', on);
    }
    if (box) box.classList.toggle('active', on);
  };
  applySide('left', 'Left');
  applySide('right', 'Right');
}

function toggleMainOverlay() {
  captionsState.main.overlay = !captionsState.main.overlay;
  saveCaptionsToStorage();
  updateOverlayButtonsUI();
  renderCaptionStep('main');
  scheduleAutosave();
}

function toggleCarouselOverlay(side) {
  const s = side === 'right' ? 'right' : 'left';
  captionsState[s].overlay = !captionsState[s].overlay;
  saveCaptionsToStorage();
  updateOverlayButtonsUI();
  renderCaptionStep(s);
  scheduleAutosave();
}

function renderCaptionStep(zone) {
  const st = captionsState[zone];
  if (!st || !Array.isArray(st.messages) || st.messages.length === 0) return;

  const idx = captionIndices[zone] % st.messages.length;
  const phrase = st.messages[idx];
  captionIndices[zone] = (idx + 1) % st.messages.length;

  if (zone === 'main') {
    const tickerEl = document.getElementById('rotatingMessage');
    if (tickerEl) {
      clearTimeout(captionFadeTimers.mainTicker);
      tickerEl.style.opacity = '0';
      captionFadeTimers.mainTicker = setTimeout(() => {
        captionFadeTimers.mainTicker = null;
        tickerEl.textContent = phrase;
        tickerEl.style.opacity = '1';
      }, 180);
    }
    const overlayEl = document.getElementById('centerOverlayText');
    if (overlayEl) {
      clearTimeout(captionFadeTimers.mainOverlay);
      overlayEl.style.opacity = '0';
      overlayEl.style.transform = 'scale(0.95)';
      captionFadeTimers.mainOverlay = setTimeout(() => {
        captionFadeTimers.mainOverlay = null;
        overlayEl.textContent = phrase;
        if (captionsState.main.overlay) {
          overlayEl.style.opacity = '0.94';
          overlayEl.style.transform = 'scale(1)';
        }
      }, 220);
    }
  } else {
    const cap = zone === 'right' ? 'Right' : 'Left';
    const textEl = document.getElementById(`carouselOverlayText${cap}`);
    if (textEl) {
      clearTimeout(captionFadeTimers[zone]);
      textEl.style.opacity = '0';
      textEl.style.transform = 'translateY(5px)';
      captionFadeTimers[zone] = setTimeout(() => {
        captionFadeTimers[zone] = null;
        textEl.textContent = phrase;
        textEl.style.opacity = '0.96';
        textEl.style.transform = 'translateY(0)';
      }, 180);
    }
  }
}

function startCaptionRotator(zone) {
  clearInterval(captionTimers[zone]);
  captionTimers[zone] = null;
  captionIndices[zone] = 0;
  renderCaptionStep(zone);

  const ms = Math.max(1, Math.min(60, parseInt(captionsState[zone].speedSec, 10) || 5)) * 1000;
  captionTimers[zone] = setInterval(() => {
    if (!panicActive && !document.hidden && document.body.classList.contains("session-ready")) renderCaptionStep(zone);
  }, ms);
}

function startAllCaptionRotators() {
  startCaptionRotator('main');
  startCaptionRotator('left');
  startCaptionRotator('right');
}

// --- MODAL RÁPIDO DE FRASES (MAIN / LEFT / RIGHT) ---
function openMsgModal(target = 'main') {
  msgModalTarget = ['main', 'left', 'right'].includes(target) ? target : 'main';
  const st = captionsState[msgModalTarget];
  const isEn = currentLang === 'en';

  const titles = {
    main: isEn ? 'Main Stage Captions & Ticker' : 'Frases Pantalla General (Ticker & Overlay)',
    left: isEn ? 'Left Gallery Captions' : 'Captions Galería Izquierda',
    right: isEn ? 'Right Gallery Captions' : 'Captions Galería Derecha'
  };

  const titleEl = document.getElementById('msgModalTitle');
  if (titleEl) titleEl.innerText = titles[msgModalTarget];

  const inp = document.getElementById('messagesInput');
  const spd = document.getElementById('msgSpeedInput');
  if (inp) inp.value = (st.messages || []).join('\n');
  if (spd) spd.value = st.speedSec || 5;

  document.getElementById('msgModal')?.classList.add('open');
}

function fillMsgModalDefaults() {
  const inp = document.getElementById('messagesInput');
  if (inp) inp.value = getDefaultsForZone(msgModalTarget, currentLang).join('\n');
}

function saveMessages() {
  const inp = document.getElementById('messagesInput');
  const spd = document.getElementById('msgSpeedInput');
  if (!inp) return;

  const lines = inp.value.split(/\r?\n/).map(s => s.trim()).filter(Boolean);
  const defaults = getDefaultsForZone(msgModalTarget, currentLang);
  const matchesDefault = lines.length === defaults.length && lines.every((l, i) => l === defaults[i]);

  captionsState[msgModalTarget].messages = lines.length > 0 ? lines : defaults;
  captionsState[msgModalTarget].isDefault = matchesDefault || lines.length === 0;
  captionsState[msgModalTarget].speedSec = Math.max(1, Math.min(60, parseInt(spd?.value || 5, 10) || 5));

  saveCaptionsToStorage();
  startCaptionRotator(msgModalTarget);
  scheduleAutosave();
  closeModal('msgModal');
  showToast(currentLang === 'en' ? 'Captions updated' : 'Frases actualizadas');
}

// --- METRÓNOMO Y PULSO VISUAL ---
function normalizeBpm(value) {
  const n = parseInt(value, 10);
  return Number.isFinite(n) ? Math.max(40, Math.min(200, n)) : 110;
}

function setBpmState(active, bpmVal) {
  const input = document.getElementById('bpmInput');
  const bpm = normalizeBpm(bpmVal ?? input.value);
  document.getElementById('wizardRate').value = bpm;
  if (isLaunchingSession) stopBeat();
  if (input) input.value = bpm;

  document.documentElement.style.setProperty('--bpm-duration', `${60 / bpm}s`);
  document.body.classList.toggle('bpm-active', !!active);
  wizardBpmActive = !!active;

  const btn = document.getElementById('bpmBtn');
  if (btn) {
    btn.innerText = active ? 'On' : 'Off';
    btn.classList.toggle('btn-active', !!active);
  }
  updateWizardBpmButton();
  if (!isLaunchingSession) restartBeat();
  scheduleAutosave();
}

function toggleBpmPulse() {
  const currentlyActive = document.body.classList.contains('bpm-active');
  setBpmState(!currentlyActive);
}

function updateBpmRate() {
  setBpmState(document.body.classList.contains('bpm-active'));
}

// --- UI HIDE / FULLSCREEN / PANIC ---
function toggleFullUI() {
  uiHidden = !uiHidden;
  const header = document.getElementById('topHeader');
  const toolbar = document.getElementById('topToolbar');
  const bar = document.getElementById('sessionBar');
  const tab = document.getElementById('unhidePullTab');
  const fxPanel = document.getElementById('fxFloatingPanel');

  if (header) header.style.display = uiHidden ? 'none' : 'flex';
  if (toolbar) toolbar.style.display = uiHidden ? 'none' : 'flex';
  if (bar) bar.style.display = uiHidden ? 'none' : 'flex';
  if (tab) tab.style.display = uiHidden ? 'flex' : 'none';
  if (uiHidden && fxPanel) fxPanel.classList.remove('open');

  if (typeof currentLayoutValue !== 'undefined' && currentLayoutValue === 'grid-focus' && typeof applyDynamicFocusLayout === 'function') {
    setTimeout(applyDynamicFocusLayout, 20);
  }
}

function toggleBrowserFullscreen() {
  if (!document.fullscreenElement) {
    document.documentElement.requestFullscreen?.().catch(() => {});
  } else {
    document.exitFullscreen?.().catch(() => {});
  }
}

function togglePanic() {
  panicActive = !panicActive;
  SessionClock.sync();
  Studio.closeMenus();
  if (panicActive) stopBeat();
  else if (!isLaunchingSession) restartBeat();
  const screen = document.getElementById('panicScreen');
  if (screen) screen.classList.toggle('active', panicActive);

  if (panicActive) {
    // 1. Silenciar synth ambiental
    if (typeof audioCtx !== 'undefined' && audioCtx && typeof fxMasterGain !== 'undefined' && fxMasterGain) {
      const now = audioCtx.currentTime;
      fxMasterGain.gain.cancelScheduledValues(now);
      fxMasterGain.gain.setTargetAtTime(0, now, 0.03);
    }
    // 2. Pausar videos locales / directos
    pausedByPanicVideos = [];
    document.querySelectorAll('#grid video').forEach(v => {
      if (!v.paused) {
        v.pause();
        pausedByPanicVideos.push(v);
      }
    });
    // 3. Vaciar temporalmente iframes para cortar cualquier audio al instante
    document.querySelectorAll('#grid iframe').forEach(f => {
      if (!f.dataset.panicSrc && f.src && f.src !== 'about:blank') {
        f.dataset.panicSrc = f.src;
        f.src = 'about:blank';
      }
    });
  } else {
    // 1. Restaurar volumen real del synth respetando global mute
    if (typeof syncFxGain === 'function') {
      syncFxGain(0.08);
    } else if (
      typeof audioCtx !== 'undefined' && audioCtx &&
      typeof fxMasterGain !== 'undefined' && fxMasterGain &&
      typeof currentFxMode !== 'undefined' && currentFxMode !== 'off' &&
      typeof getTargetMasterGain === 'function'
    ) {
      if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
      fxMasterGain.gain.setTargetAtTime(getTargetMasterGain(), audioCtx.currentTime, 0.08);
    }
    // 2. Reanudar videos que estaban sonando
    pausedByPanicVideos.forEach(v => {
      if (v && v.isConnected) v.play().catch(() => {});
    });
    pausedByPanicVideos = [];
    // 3. Restaurar src de iframes
    document.querySelectorAll('#grid iframe').forEach(f => {
      if (f.dataset.panicSrc) {
        f.src = f.dataset.panicSrc;
        delete f.dataset.panicSrc;
      }
    });
  }
}

// --- ATAJOS DE TECLADO Y EVENTOS GLOBALES ---
function isTypingElement(el) {
  if (!el) return false;
  const tag = (el.tagName || '').toLowerCase();
  return tag === 'input' || tag === 'textarea' || tag === 'select' || el.isContentEditable;
}

function setupGlobalEvents() {
  // Enter en barra rápida de URLs
  const urlInput = document.getElementById('urlInput');
  if (urlInput) {
    urlInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        if (typeof addFromInput === 'function') addFromInput();
      }
    });
  }

  // Cerrar modales al hacer clic en el fondo oscuro
  document.querySelectorAll('.modal-backdrop').forEach(backdrop => {
    backdrop.addEventListener('click', (e) => {
      if (backdrop.id === 'assistantModal' && (!document.body.classList.contains('session-ready') || isLaunchingSession)) return;
      if (e.target !== backdrop) return;
      if (backdrop.id === 'sessionCompleteModal') dismissSummary();
      else backdrop.classList.remove('open');
    });
  });

  document.querySelectorAll('.dur-card').forEach(card => {
    card.tabIndex = 0;
    card.setAttribute('role', 'button');
    card.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); card.click(); }
    });
  });

  // Atajos de teclado
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      togglePanic();
      return;
    }
    if (!document.body.classList.contains('session-ready') || panicActive || isTypingElement(document.activeElement)) return;
    if (document.querySelector('.modal-backdrop.open')) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;

    if (e.key === 'h' || e.key === 'H') {
      e.preventDefault();
      toggleFullUI();
    } else if (e.key.toLowerCase() === 'c') {
      e.preventDefault();
      if (!e.repeat) registerClimax();
    } else if (e.key === 'e' || e.key === 'E') {
      e.preventDefault();
      if (typeof registerEdge === 'function') registerEdge();
    } else if (e.key === 'm' || e.key === 'M') {
      e.preventDefault();
      toggleGlobalMute();
    }
  });

  // Pegar link en cualquier parte cuando no hay un input ni modal abierto
  document.addEventListener('paste', (e) => {
    if (!document.body.classList.contains('session-ready') || panicActive || isTypingElement(document.activeElement)) return;
    if (document.querySelector('.modal-backdrop.open')) return;
    if (typeof addScreen !== 'function') return;
    const text = e.clipboardData?.getData('text') || '';
    if (!text) return;
    const urls = typeof extractUrlsFromText === 'function' ? extractUrlsFromText(text) : [];
    if (urls.length > 0) {
      let added = 0;
      urls.forEach(u => {
        if (addScreen(u)) added++;
      });
      if (added > 0) showToast(appT('toastPasteAdded'));
    }
  });

  // Guardar cambios pendientes antes de cerrar o recargar
  window.addEventListener('beforeunload', flushAutosaveIfPending);
}

// --- INICIALIZACIÓN ---
document.addEventListener('DOMContentLoaded', () => {
  loadLanguage();
  loadProfile();
  loadCaptionsFromStorage();
  wizCaptionsDraft = cloneCaptionsState(captionsState);

  setupGlobalEvents();
  setupWizardVideoDropzone();
  if (typeof setupWizardBodypicDropzones === 'function') setupWizardBodypicDropzones();
  if (typeof setupStageVideoDropzone === 'function') setupStageVideoDropzone();

  selectDuration(30);
  renderWireframeGridList();
  selectWizardGrid(1);
  applyLanguage();
  startAllCaptionRotators();

  if (typeof refreshResumeLastButton === 'function') refreshResumeLastButton();
  if (typeof updateSessionTabCounts === 'function') updateSessionTabCounts();
  if (typeof renderSavedSessions === 'function') renderSavedSessions();
  if (typeof renderHistory === 'function') renderHistory();
  if (typeof updateSessionBarUI === 'function') updateSessionBarUI();

  updateCompanionUI();
  isAppInitializing = false;
});
