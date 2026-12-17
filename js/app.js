let currentLang = localStorage.getItem('gc_lang') || 'es';
let userName = localStorage.getItem('gc_username') || 'Gooner';
let activeCompanionIdx = 0, currentJourneyStep = 1, activeAssistantTab = 'new';

let mainMessages = JSON.parse(localStorage.getItem('gc_messages')) || defaultMainMessagesByLang[currentLang];
let mainMsgSpeed = parseInt(localStorage.getItem('gc_msg_speed')) || 5;
let mainMsgIndex = 0, mainMsgInterval = null, mainOverlayEnabled = false;

let carouselMessages = JSON.parse(localStorage.getItem('gc_carousel_messages')) || defaultCarouselMessagesByLang[currentLang];
let carouselMsgSpeed = parseInt(localStorage.getItem('gc_carousel_msg_speed')) || 5;
let carouselMsgIndex = 0, carouselMsgInterval = null, carouselOverlayEnabled = false;
let editingMsgTarget = 'main';

let targetMinutes = 30, elapsedSeconds = 0, sessionRunning = false, sessionPaused = false;
let edgeLogs = [], climaxLogs = [], targetReachedNotified = false;

let bodypicMode = 'none', carouselPhotos = [], carouselIndex = 0, carouselPlaying = true;
let carouselSlideSec = 5, carouselSlideTimer = null, cachedBoutinelaUrls = [];
let presetBodypicMode = 'none', presetLocalPhotos = [];

let autoFocusTimer = null, bpmActive = false, uiHidden = false, panicActive = false, draggedCard = null;
const grid = document.getElementById('grid');
const urlInput = document.getElementById('urlInput');
const emptyMsg = document.getElementById('emptyMsg');

function t(key) { return (I18N[currentLang] && I18N[currentLang][key]) || I18N.es[key] || key; }

function selectCompanion(idx) {
  activeCompanionIdx = idx;
  const char = COMPANIONS[idx];
  const img = document.getElementById('companionAvatarImg');
  img.style.opacity = 0.2; img.style.transform = 'translateY(6px)';
  setTimeout(() => { img.src = char.url; img.style.opacity = 1; img.style.transform = 'translateY(0)'; }, 140);
  document.getElementById('companionNameLabel').innerText = char.name;
}

function updateCompanionSpeech() {
  const bubble = document.getElementById('companionSpeechText');
  const stepTag = document.getElementById('companionStepTag');
  const dict = COMPANION_DIALOGUES[currentLang] || COMPANION_DIALOGUES.es;
  if (activeAssistantTab === 'saved') { stepTag.innerText = 'PRESETS'; bubble.innerText = dict.saved(userName); }
  else if (activeAssistantTab === 'history') { stepTag.innerText = 'STATS'; bubble.innerText = dict.history(userName); }
  else { stepTag.innerText = currentLang === 'en' ? `STEP ${currentJourneyStep}/4` : `PASO ${currentJourneyStep}/4`; bubble.innerText = dict['step' + currentJourneyStep](userName); }
}

function goToJourneyStep(step) {
  currentJourneyStep = Math.max(1, Math.min(4, step));
  selectCompanion((currentJourneyStep - 1) % COMPANIONS.length);
  for (let i = 1; i <= 4; i++) {
    document.getElementById('journeyStep' + i).classList.toggle('active', i === currentJourneyStep);
    const pill = document.getElementById('jPill' + i);
    pill.classList.toggle('active', i === currentJourneyStep);
    pill.classList.toggle('completed', i < currentJourneyStep);
  }
  document.getElementById('prevStepBtn').style.visibility = currentJourneyStep > 1 ? 'visible' : 'hidden';
  document.getElementById('nextStepBtn').style.display = currentJourneyStep < 4 ? 'inline-flex' : 'none';
  document.getElementById('launchSessionBtn').style.display = currentJourneyStep === 4 ? 'inline-flex' : 'none';
  if (currentJourneyStep === 4) updateSummaryTicket();
  updateCompanionSpeech();
}
function nextJourneyStep() { if (currentJourneyStep < 4) goToJourneyStep(currentJourneyStep + 1); }
function prevJourneyStep() { if (currentJourneyStep > 1) goToJourneyStep(currentJourneyStep - 1); }

function updateSummaryTicket() {
  document.getElementById('sumDurationVal').innerText = targetMinutes === 0 ? t('freeLabel') : `${targetMinutes} min`;
  document.getElementById('sumBodypicsVal').innerText = presetBodypicMode === 'boutinela' ? `Boutinelas (${cachedBoutinelaUrls.length})` : presetBodypicMode === 'local' ? `PC (${presetLocalPhotos.length} fotos)` : (currentLang === 'en' ? 'Disabled' : 'Desactivado');
  const count = document.getElementById('assistantLinksInput').value.split('\n').map(l => l.trim()).filter(Boolean).length;
  document.getElementById('sumVideosVal').innerText = `${count} video${count === 1 ? '' : 's'}`;
}

function toggleBpmFromWizard() {
  toggleBpmPulse();
  const btn = document.getElementById('wizardBpmBtn');
  btn.innerText = `${bpmActive ? 'On' : 'Off'} (${document.getElementById('bpmInput').value || 110} BPM)`;
  btn.classList.toggle('btn-active', bpmActive);
}

function setLanguage(lang, updateDefaults = true) {
  currentLang = lang; localStorage.setItem('gc_lang', lang); document.documentElement.lang = lang;
  ['hdrLangEs', 'modLangEs'].forEach(id => document.getElementById(id)?.classList.toggle('active', lang === 'es'));
  ['hdrLangEn', 'modLangEn'].forEach(id => document.getElementById(id)?.classList.toggle('active', lang === 'en'));
  document.querySelectorAll('[data-t]').forEach(el => { const val = t(el.getAttribute('data-t')); if (typeof val === 'string') el.innerText = val; });
  urlInput.placeholder = t('urlPlaceholder');
  document.getElementById('assistantLinksInput').placeholder = t('linksTextareaPlaceholder');
  document.getElementById('searchSessionInput').placeholder = t('searchPlaceholder');
  document.getElementById('presetSaveName').placeholder = t('presetNamePlaceholder');
  if (updateDefaults) {
    if (!localStorage.getItem('gc_messages')) { mainMessages = defaultMainMessagesByLang[lang]; mainMsgIndex = 0; startMainMessageLoop(); }
    if (!localStorage.getItem('gc_carousel_messages')) { carouselMessages = defaultCarouselMessagesByLang[lang]; carouselMsgIndex = 0; startCarouselMessageLoop(); }
  }
  applyUserNameUI(); updateBoutinelaCacheUI(); updatePresetBodypicUI(); updateSlotMeter();
  updateSessionBadgesUI(); updateCompanionSpeech(); renderSavedSessions(); renderHistory();
  if (targetMinutes === 0) {
    document.getElementById('selectedDurationLabel').innerText = t('freeLabel');
    document.getElementById('targetDisplay').innerText = t('freeShort');
  }
}

function applyUserNameUI() {
  document.getElementById('assistantUserName').innerText = userName;
  document.getElementById('headerUserGreeting').innerText = `${t('greetingPrefix')} ${userName}`;
}
function openProfileModal() {
  document.getElementById('profileUserInput').value = userName;
  document.getElementById('profileBrandInput').value = document.getElementById('brandTitle').innerText;
  document.getElementById('profileModal').classList.add('open');
}
function saveProfileSettings() {
  const newUser = document.getElementById('profileUserInput').value.trim();
  const newBrand = document.getElementById('profileBrandInput').value.trim();
  if (newUser) { userName = newUser; localStorage.setItem('gc_username', userName); applyUserNameUI(); updateCompanionSpeech(); }
  if (newBrand) { document.getElementById('brandTitle').innerText = newBrand; document.getElementById('pageTitle').innerText = newBrand + " // Session Experience"; localStorage.setItem('gc_title', newBrand); }
  closeModal('profileModal'); showToast(currentLang === 'en' ? 'Profile updated' : 'Perfil actualizado');
}

function showToast(msg) {
  const el = document.createElement('div'); el.className = 'toast'; el.innerText = msg;
  document.getElementById('toastContainer').appendChild(el);
  setTimeout(() => { el.style.opacity = '0'; el.style.transform = 'translateY(8px)'; el.style.transition = 'all 0.2s'; setTimeout(() => el.remove(), 220); }, 2900);
}
function toggleBrowserFullscreen() {
  if (!document.fullscreenElement) document.documentElement.requestFullscreen().catch(() => showToast(currentLang === 'en' ? 'Press F11 for fullscreen' : 'Presiona F11 para pantalla completa'));
  else document.exitFullscreen().catch(() => {});
}

function openAssistantModal(tab = 'new') {
  refreshAssistantBadges(); renderSavedSessions(); renderHistory(); switchAssistantTab(tab);
  if (tab === 'new') goToJourneyStep(1);
  document.getElementById('assistantModal').classList.add('open');
}
function switchAssistantTab(tab) {
  activeAssistantTab = tab;
  document.getElementById('tabNew').style.display = tab === 'new' ? 'flex' : 'none';
  document.getElementById('tabSaved').style.display = tab === 'saved' ? 'flex' : 'none';
  document.getElementById('tabHistory').style.display = tab === 'history' ? 'flex' : 'none';
  document.getElementById('assistantFooterNew').style.display = tab === 'new' ? 'flex' : 'none';
  document.getElementById('journeyStepper').style.display = tab === 'new' ? 'grid' : 'none';
  document.getElementById('tabBtnNew').classList.toggle('active', tab === 'new');
  document.getElementById('tabBtnSaved').classList.toggle('active', tab === 'saved');
  document.getElementById('tabBtnHistory').classList.toggle('active', tab === 'history');
  updateCompanionSpeech();
}
function selectDuration(mins) {
  targetMinutes = mins; document.getElementById('customMinutesInput').value = '';
  document.querySelectorAll('.dur-card').forEach(p => p.classList.toggle('active', parseInt(p.dataset.min) === mins));
  document.getElementById('selectedDurationLabel').innerText = mins === 0 ? t('freeLabel') : `${mins} min`;
  updateSummaryTicket();
}
function selectCustomDuration(val) {
  const n = parseInt(val);
  if (n && n > 0) {
    targetMinutes = n;
    document.querySelectorAll('.dur-card').forEach(p => p.classList.remove('active'));
    document.getElementById('selectedDurationLabel').innerText = `${n} min`;
    updateSummaryTicket();
  }
}
async function selectPresetBoutinela() {
  const urls = await loadBoutinelaUrlsFromDB();
  if (!urls.length) { openBodypicsModal(); showToast(currentLang === 'en' ? 'Import the Boutinelas .xlsx first (1-time setup)' : 'Primero importa el .xlsx de Boutinelas (1 sola vez)'); return; }
  presetBodypicMode = 'boutinela'; presetLocalPhotos = []; updatePresetBodypicUI();
}
function clearPresetBodypic() { presetBodypicMode = 'none'; presetLocalPhotos = []; updatePresetBodypicUI(); }
function updatePresetBodypicUI() {
  const status = document.getElementById('presetBodypicStatus');
  document.getElementById('bpCardNone')?.classList.toggle('active', presetBodypicMode === 'none');
  document.getElementById('bpCardBoutinela')?.classList.toggle('active', presetBodypicMode === 'boutinela');
  document.getElementById('bpCardLocal')?.classList.toggle('active', presetBodypicMode === 'local');
  if (presetBodypicMode === 'boutinela') { status.innerText = t('bpActiveSheet')(cachedBoutinelaUrls.length); status.style.color = '#ff85c2'; }
  else if (presetBodypicMode === 'local') { status.innerText = t('bpActiveLocal')(presetLocalPhotos.length); status.style.color = '#6ee7b7'; }
  else { status.innerText = t('bpDisabled'); status.style.color = 'var(--text-secondary)'; }
  updateSummaryTicket();
}
function updateSlotMeter() {
  const count = document.getElementById('assistantLinksInput').value.split('\n').map(l => l.trim()).filter(Boolean).length;
  document.getElementById('detectedLinksCount').innerText = t('linksDetected')(count);
  document.querySelectorAll('.slot-cell').forEach(cell => cell.classList.toggle('filled', count >= parseInt(cell.dataset.slot)));
  document.getElementById('ms4').classList.toggle('reached', count >= 4);
  document.getElementById('ms6').classList.toggle('reached', count >= 6);
  document.getElementById('ms9').classList.toggle('reached', count >= 9);
  updateSummaryTicket();
}
async function launchNewSession() {
  const convertedUrls = document.getElementById('assistantLinksInput').value.split('\n').map(l => l.trim()).filter(Boolean).map(smartConvertUrl);
  const presetName = document.getElementById('presetSaveName').value.trim();
  if (presetName && (convertedUrls.length || presetBodypicMode !== 'none')) {
    const sessions = JSON.parse(localStorage.getItem('gc_sessions') || '{}');
    sessions[presetName] = { urls: convertedUrls, duration: targetMinutes, bodypicMode: presetBodypicMode === 'boutinela' ? 'boutinela' : 'none', updatedAt: new Date().toLocaleDateString() };
    localStorage.setItem('gc_sessions', JSON.stringify(sessions));
    document.getElementById('presetSaveName').value = '';
    showToast(currentLang === 'en' ? `Preset "${presetName}" saved` : `Preset "${presetName}" guardado`);
  }
  if (convertedUrls.length) { clearAll(false); convertedUrls.forEach(u => createVideoCard(u, false)); autoSaveUrls(); }
  resetSessionTracking(targetMinutes); closeModal('assistantModal');
  if (presetBodypicMode === 'boutinela') await triggerBoutinelasRandom();
  else if (presetBodypicMode === 'local' && presetLocalPhotos.length) {
    bodypicMode = 'local'; carouselPhotos = presetLocalPhotos; carouselIndex = 0;
    openBodypicSidebar(); renderCurrentCarouselPhoto(); startCarouselTimer();
  }
}
function resumeLastAutosave() {
  const last = JSON.parse(localStorage.getItem('gc_autosave') || '[]');
  if (!last.length) return;
  clearAll(false); last.forEach(u => createVideoCard(u, false)); resetSessionTracking(targetMinutes); closeModal('assistantModal');
}

function toggleBpmPulse() {
  bpmActive = !bpmActive;
  const btn = document.getElementById('bpmBtn');
  btn.innerText = bpmActive ? 'On' : 'Off'; btn.classList.toggle('btn-active', bpmActive);
  document.body.classList.toggle('bpm-active', bpmActive); updateBpmRate();
}
function updateBpmRate() {
  const bpm = Math.max(40, Math.min(200, parseInt(document.getElementById('bpmInput').value) || 110));
  document.documentElement.style.setProperty('--bpm-duration', (60 / bpm).toFixed(3) + 's');
}

function startMainMessageLoop() {
  if (mainMsgInterval) clearInterval(mainMsgInterval);
  showMainMessage();
  mainMsgInterval = setInterval(() => { mainMsgIndex = (mainMsgIndex + 1) % mainMessages.length; showMainMessage(); }, mainMsgSpeed * 1000);
}
function showMainMessage() {
  if (!mainMessages.length) return;
  const text = mainMessages[mainMsgIndex];
  const ticker = document.getElementById('rotatingMessage');
  const overlayText = document.getElementById('centerOverlayText');
  ticker.style.opacity = 0; setTimeout(() => { ticker.innerText = text; ticker.style.opacity = 1; }, 240);
  if (mainOverlayEnabled) {
    overlayText.style.opacity = 0; overlayText.style.transform = 'scale(0.95)';
    setTimeout(() => { overlayText.innerText = text; overlayText.style.opacity = 0.9; overlayText.style.transform = 'scale(1)'; }, 260);
  }
}
function toggleMainOverlay() {
  mainOverlayEnabled = !mainOverlayEnabled;
  document.getElementById('centerOverlay').style.display = mainOverlayEnabled ? 'flex' : 'none';
  document.getElementById('mainOverlayBtn').classList.toggle('btn-active', mainOverlayEnabled);
  document.getElementById('mainOverlayLabel').innerText = mainOverlayEnabled ? 'Overlay: On' : 'Overlay: Off';
  if (mainOverlayEnabled) showMainMessage();
}
function startCarouselMessageLoop() {
  if (carouselMsgInterval) clearInterval(carouselMsgInterval);
  showCarouselMessage();
  carouselMsgInterval = setInterval(() => { carouselMsgIndex = (carouselMsgIndex + 1) % carouselMessages.length; showCarouselMessage(); }, carouselMsgSpeed * 1000);
}
function showCarouselMessage() {
  if (!carouselMessages.length) return;
  const text = carouselMessages[carouselMsgIndex];
  const el = document.getElementById('carouselOverlayText');
  if (!carouselOverlayEnabled) { el.innerText = text; return; }
  el.style.opacity = 0; el.style.transform = 'translateY(4px)';
  setTimeout(() => { el.innerText = text; el.style.opacity = 0.95; el.style.transform = 'translateY(0)'; }, 220);
}
function toggleCarouselOverlay() {
  carouselOverlayEnabled = !carouselOverlayEnabled;
  document.getElementById('carouselOverlayBox').classList.toggle('active', carouselOverlayEnabled);
  const btn = document.getElementById('carouselOverlayBtn');
  btn.classList.toggle('active', carouselOverlayEnabled);
  btn.innerText = carouselOverlayEnabled ? 'Txt: On' : 'Txt: Off';
  if (carouselOverlayEnabled) showCarouselMessage();
}
function openMsgModal(target = 'main') {
  editingMsgTarget = target;
  if (target === 'carousel') {
    document.getElementById('msgModalTitle').innerText = currentLang === 'en' ? 'Bodypics Carousel Phrases' : 'Frases del Carrusel de Bodypics';
    document.getElementById('messagesInput').value = carouselMessages.join('\n');
    document.getElementById('msgSpeedInput').value = carouselMsgSpeed;
  } else {
    document.getElementById('msgModalTitle').innerText = currentLang === 'en' ? 'Main Ticker & Overlay Phrases' : 'Frases Principales & Overlay';
    document.getElementById('messagesInput').value = mainMessages.join('\n');
    document.getElementById('msgSpeedInput').value = mainMsgSpeed;
  }
  document.getElementById('msgModal').classList.add('open');
}
function saveMessages() {
  const list = document.getElementById('messagesInput').value.split('\n').map(m => m.trim()).filter(Boolean);
  const speed = Math.max(1, Math.min(60, parseInt(document.getElementById('msgSpeedInput').value) || 5));
  if (list.length) {
    if (editingMsgTarget === 'carousel') {
      carouselMessages = list; carouselMsgSpeed = speed;
      localStorage.setItem('gc_carousel_messages', JSON.stringify(list)); localStorage.setItem('gc_carousel_msg_speed', speed);
      carouselMsgIndex = 0; startCarouselMessageLoop();
    } else {
      mainMessages = list; mainMsgSpeed = speed;
      localStorage.setItem('gc_messages', JSON.stringify(list)); localStorage.setItem('gc_msg_speed', speed);
      mainMsgIndex = 0; startMainMessageLoop();
    }
    showToast(currentLang === 'en' ? 'Phrases updated' : 'Frases actualizadas');
  }
  closeModal('msgModal');
}

function closeModal(id) { document.getElementById(id).classList.remove('open'); }
function toggleFullUI() {
  uiHidden = !uiHidden;
  document.getElementById('topHeader').style.display = uiHidden ? 'none' : 'flex';
  document.getElementById('topToolbar').style.display = uiHidden ? 'none' : 'flex';
  document.getElementById('sessionBar').style.display = uiHidden ? 'none' : 'flex';
  document.getElementById('unhidePullTab').style.display = uiHidden ? 'flex' : 'none';
  if (uiHidden) document.getElementById('fxFloatingPanel').classList.remove('open');
}
function togglePanic() {
  panicActive = !panicActive;
  const panicScreen = document.getElementById('panicScreen');
  const favicon = document.getElementById('dynamicFavicon');
  if (panicActive) {
    document.querySelectorAll('video').forEach(v => { v.pause(); v.muted = true; });
    document.querySelectorAll('iframe').forEach(ifr => { if (ifr.src && ifr.src !== 'about:blank') ifr.src = 'about:blank'; });
    if (audioCtx && fxMasterGain) fxMasterGain.gain.setValueAtTime(0, audioCtx.currentTime);
    document.getElementById('fxFloatingPanel').classList.remove('open');
    panicScreen.classList.add('active');
    document.title = currentLang === 'en' ? "Q4 Executive Report - Google Docs" : "Informe Ejecutivo Q4 - Documentos de Google";
    favicon.href = "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'><rect width='32' height='32' rx='4' fill='%231a73e8'/><path d='M8 10h16v2H8zm0 5h16v2H8zm0 5h10v2H8z' fill='white'/></svg>";
  } else {
    panicScreen.classList.remove('active');
    document.title = (localStorage.getItem('gc_title') || 'GOONCAVE') + " // Session Experience";
    favicon.href = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 220 140'%3E%3Cg stroke='%230b0b10' stroke-width='5' stroke-linecap='round' stroke-linejoin='round'%3E%3Cellipse cx='64' cy='76' rx='46' ry='52' transform='rotate(-8 64 76)' fill='%23ffffff'/%3E%3Cellipse cx='154' cy='76' rx='45' ry='50' transform='rotate(8 154 76)' fill='%23ffffff'/%3E%3Cpath d='M36 68 A24 24 0 0 0 84 68 Z' fill='%231877d2'/%3E%3Ccircle cx='60' cy='68' r='10' fill='%23081226' stroke='none'/%3E%3Ccircle cx='53' cy='73' r='4.5' fill='%23ffffff' stroke='none'/%3E%3Cpath d='M128 68 A24 24 0 0 0 176 68 Z' fill='%231877d2'/%3E%3Ccircle cx='152' cy='68' r='10' fill='%23081226' stroke='none'/%3E%3Ccircle cx='145' cy='73' r='4.5' fill='%23ffffff' stroke='none'/%3E%3Cpath d='M22 86 L36 81 L40 90 L50 85' fill='none' stroke='%23e11d48' stroke-width='3.5'/%3E%3Cpath d='M84 118 L82 104 L91 98 L87 88' fill='none' stroke='%23e11d48' stroke-width='3.5'/%3E%3Cpath d='M132 116 L136 102 L127 96 L133 86' fill='none' stroke='%23e11d48' stroke-width='3.5'/%3E%3Cpath d='M194 86 L180 82 L177 92 L166 87' fill='none' stroke='%23e11d48' stroke-width='3.5'/%3E%3Cpath d='M20 66 Q64 62 109 68 C104 34 82 22 60 24 C36 26 22 44 20 66 Z' fill='%23f4b592'/%3E%3Cpath d='M110 68 Q154 62 198 66 C196 44 182 26 158 24 C136 22 115 34 110 68 Z' fill='%23f4b592'/%3E%3Cpath d='M8 54 Q52 46 86 16 L102 26 Q62 56 8 54 Z' fill='%230b0b10' stroke='none'/%3E%3Cpath d='M210 54 Q166 46 132 18 L116 28 Q156 56 210 54 Z' fill='%230b0b10' stroke='none'/%3E%3C/g%3E%3C/svg%3E";
    document.querySelectorAll('.video-card').forEach(c => {
      const ifr = c.querySelector('iframe'); if (ifr) ifr.src = c.dataset.url;
      const v = c.querySelector('video'); if (v) v.muted = false;
    });
    if (audioCtx && fxMasterGain && currentFxMode !== 'off') fxMasterGain.gain.setTargetAtTime(fxVolume, audioCtx.currentTime, 0.2);
  }
}

urlInput.addEventListener('keypress', (e) => { if (e.key === 'Enter') addFromInput(); });
grid.addEventListener('dragover', (e) => { if (e.dataTransfer.types.includes('Files')) { e.preventDefault(); grid.classList.add('drag-file-active'); } });
grid.addEventListener('dragleave', (e) => { if (e.relatedTarget === null) grid.classList.remove('drag-file-active'); });
grid.addEventListener('drop', (e) => {
  if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
    e.preventDefault(); grid.classList.remove('drag-file-active');
    Array.from(e.dataTransfer.files).forEach(file => { if (file.type.startsWith('video/')) createVideoCard(URL.createObjectURL(file), false); });
    if (!sessionRunning) sessionRunning = true;
  }
});

document.addEventListener('paste', (e) => {
  if (['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) return;
  if (document.querySelectorAll('.modal-backdrop.open').length > 0) return;
  const text = (e.clipboardData || window.clipboardData).getData('text');
  if (!text) return;
  const urls = parseRawVideoInputs(text).filter(u => u.startsWith('http'));
  if (urls.length > 0) {
    urls.forEach(u => createVideoCard(u, false));
    autoSaveUrls(); if (!sessionRunning) sessionRunning = true; showToast(t('toastPasteAdded'));
  }
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    const openModals = document.querySelectorAll('.modal-backdrop.open');
    if (openModals.length > 0 && !panicActive) { openModals.forEach(m => m.classList.remove('open')); return; }
    togglePanic(); return;
  }
  if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName)) return;
  const key = e.key.toLowerCase();
  if (key === 'h') toggleFullUI();
  else if (key === 'e') registerEdge();
  else if (key === 'arrowright') nextCarouselPhoto();
  else if (key === 'arrowleft') prevCarouselPhoto();
  else if (key === 'f') { const fs = document.querySelector('.video-card.fullscreen-card'); if (fs) fs.classList.remove('fullscreen-card'); }
});

window.addEventListener('DOMContentLoaded', async () => {
  const savedTitle = localStorage.getItem('gc_title');
  if (savedTitle) {
    document.getElementById('brandTitle').innerText = savedTitle;
    document.getElementById('pageTitle').innerText = savedTitle + " // Session Experience";
  }
  await loadBoutinelaUrlsFromDB();
  setLanguage(currentLang, false);
  goToJourneyStep(1);
  startMainMessageLoop();
  startCarouselMessageLoop();
  startSessionClock();
  if (JSON.parse(localStorage.getItem('gc_autosave') || '[]').length > 0) {
    document.getElementById('resumeLastBtn').style.display = 'inline-flex';
  }
  refreshAssistantBadges();
  document.addEventListener('fullscreenchange', () => document.getElementById('fullscreenBtn').classList.toggle('btn-active', !!document.fullscreenElement));
});
