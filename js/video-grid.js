const GRID_PRESETS = [
  {
    num: 1,
    value: 'preset-1',
    gridClass: 'grid-2x2',
    videoCount: 4,
    cols: 2,
    rows: 2,
    hasLeft: false,
    hasRight: false,
    img: 'imagenes/Grilla%201.png',
    labelEs: 'Grilla 1',
    labelEn: 'Grid 1',
    metaEs: '4 videos (2×2)',
    metaEn: '4 videos (2×2)',
    shortEs: '4 videos',
    shortEn: '4 videos'
  },
  {
    num: 2,
    value: 'preset-2',
    gridClass: 'grid-2x2',
    videoCount: 4,
    cols: 2,
    rows: 2,
    hasLeft: true,
    hasRight: false,
    img: 'imagenes/Grilla%202.png',
    labelEs: 'Grilla 2',
    labelEn: 'Grid 2',
    metaEs: 'Izq + 4 videos (2×2)',
    metaEn: 'Left + 4 videos (2×2)',
    shortEs: 'Izq + 4 vid',
    shortEn: 'L + 4 vid'
  },
  {
    num: 3,
    value: 'preset-3',
    gridClass: 'grid-2x2',
    videoCount: 4,
    cols: 2,
    rows: 2,
    hasLeft: true,
    hasRight: true,
    img: 'imagenes/Grilla%203.png',
    labelEs: 'Grilla 3',
    labelEn: 'Grid 3',
    metaEs: 'Izq + 4 (2×2) + Der',
    metaEn: 'Left + 4 (2×2) + Right',
    shortEs: 'Dual + 4 vid',
    shortEn: 'Dual + 4 vid'
  },
  {
    num: 4,
    value: 'preset-4',
    gridClass: 'grid-3x2',
    videoCount: 6,
    cols: 3,
    rows: 2,
    hasLeft: false,
    hasRight: false,
    img: 'imagenes/Grilla%204.png',
    labelEs: 'Grilla 4',
    labelEn: 'Grid 4',
    metaEs: '6 videos (3×2)',
    metaEn: '6 videos (3×2)',
    shortEs: '6 videos',
    shortEn: '6 videos'
  },
  {
    num: 5,
    value: 'preset-5',
    gridClass: 'grid-3x2',
    videoCount: 6,
    cols: 3,
    rows: 2,
    hasLeft: true,
    hasRight: false,
    img: 'imagenes/Grilla%205.png',
    labelEs: 'Grilla 5',
    labelEn: 'Grid 5',
    metaEs: 'Izq + 6 videos (3×2)',
    metaEn: 'Left + 6 videos (3×2)',
    shortEs: 'Izq + 6 vid',
    shortEn: 'L + 6 vid'
  },
  {
    num: 6,
    value: 'preset-6',
    gridClass: 'grid-2x3',
    videoCount: 6,
    cols: 2,
    rows: 3,
    hasLeft: true,
    hasRight: true,
    img: 'imagenes/Grilla%206.png',
    labelEs: 'Grilla 6',
    labelEn: 'Grid 6',
    metaEs: 'Izq + 6 (2×3) + Der',
    metaEn: 'Left + 6 (2×3) + Right',
    shortEs: 'Dual + 6 vid',
    shortEn: 'Dual + 6 vid'
  },
  {
    num: 7,
    value: 'preset-7',
    gridClass: 'grid-3x3',
    videoCount: 9,
    cols: 3,
    rows: 3,
    hasLeft: false,
    hasRight: false,
    img: 'imagenes/Grilla%207.png',
    labelEs: 'Grilla 7',
    labelEn: 'Grid 7',
    metaEs: '9 videos (3×3)',
    metaEn: '9 videos (3×3)',
    shortEs: '9 videos',
    shortEn: '9 videos'
  },
  {
    num: 8,
    value: 'preset-8',
    gridClass: 'grid-3x3',
    videoCount: 9,
    cols: 3,
    rows: 3,
    hasLeft: true,
    hasRight: false,
    img: 'imagenes/Grilla%208.png',
    labelEs: 'Grilla 8',
    labelEn: 'Grid 8',
    metaEs: 'Izq + 9 videos (3×3)',
    metaEn: 'Left + 9 videos (3×3)',
    shortEs: 'Izq + 9 vid',
    shortEn: 'L + 9 vid'
  },
  {
    num: 9,
    value: 'preset-9',
    gridClass: 'grid-3x3',
    videoCount: 9,
    cols: 3,
    rows: 3,
    hasLeft: true,
    hasRight: true,
    img: 'imagenes/Grilla%209.png',
    labelEs: 'Grilla 9',
    labelEn: 'Grid 9',
    metaEs: 'Izq + 9 (3×3) + Der',
    metaEn: 'Left + 9 (3×3) + Right',
    shortEs: 'Dual + 9 vid',
    shortEn: 'Dual + 9 vid'
  }
];

let cardUidCounter = 1;
let currentLayoutValue = 'preset-1';
let baseGridValue = 'preset-1'; // layout al que se vuelve al desactivar Focus
let activeGridPreset = 1;

// focusSlotOrder guarda los card.dataset.uid en el orden de sus slots.
// Slot 0 SIEMPRE es la ventana grande de Focus (anclada arriba-izquierda).
let focusSlotOrder = [];
let autoFocusActive = false;
let autoFocusTimer = null;
let autoFocusCursor = 0; // Qué video original toca enfocar en el siguiente ciclo
let draggedCardUid = null;
let globalVideosMuted = false;

function vgIsEn() {
  return typeof currentLang !== 'undefined' && currentLang === 'en';
}

function isVideoFile(file) {
  if (!file) return false;
  if (file.type && file.type.startsWith('video/')) return true;
  return /\.(mp4|webm|ogg|mov|m4v|mkv)$/i.test(file.name || '');
}

function getGridPreset(num) {
  return GRID_PRESETS.find(p => p.num === Number(num)) || GRID_PRESETS[0];
}

function getPresetNumFromLayout(val) {
  if (!val || typeof val !== 'string') return null;
  const m = val.match(/^preset-([1-9])$/);
  return m ? Number(m[1]) : null;
}

function getVideoCards() {
  const grid = document.getElementById('grid');
  if (!grid) return [];
  return Array.from(grid.querySelectorAll('.video-card'));
}

function getCardByUid(uid) {
  return document.querySelector(`.video-card[data-uid="${uid}"]`);
}

function syncFocusSlotOrder() {
  const cards = getVideoCards();
  const validUids = new Set(cards.map(c => c.dataset.uid));
  focusSlotOrder = focusSlotOrder.filter(uid => validUids.has(uid));
  cards.forEach(c => {
    if (!focusSlotOrder.includes(c.dataset.uid)) {
      focusSlotOrder.push(c.dataset.uid);
    }
  });
}

function isBlobUrlStillInUse(url, excludeUid = null) {
  if (!url || !url.startsWith('blob:')) return false;

  const cards = getVideoCards();
  for (const c of cards) {
    if (excludeUid && c.dataset.uid === excludeUid) continue;
    const vid = c.querySelector('video');
    if (c.dataset.rawUrl === url || (vid && vid.src === url)) {
      return true;
    }
  }

  if (typeof wizardLocalVideos !== 'undefined' && Array.isArray(wizardLocalVideos)) {
    if (wizardLocalVideos.some(item => item && item.url === url)) return true;
  }

  return false;
}

function disposeVideoCardMedia(card, excludeUid = null) {
  const hasHls = !!card._hlsInstance;
  if (card._hlsInstance) {
    try { card._hlsInstance.destroy(); } catch (e) {}
    card._hlsInstance = null;
  }

  const vid = card.querySelector('video');
  const rawBlob = (!hasHls && card.dataset.isLocal === '1')
    ? (card.dataset.rawUrl || (vid ? vid.src : ''))
    : '';

  if (vid) {
    try { vid.pause(); } catch (e) {}
    try { vid.removeAttribute('src'); } catch (e) {}
    try { vid.load(); } catch (e) {}
  }

  const iframe = card.querySelector('iframe');
  if (iframe) {
    try { iframe.src = 'about:blank'; } catch (e) {}
  }

  if (rawBlob && rawBlob.startsWith('blob:') && !isBlobUrlStillInUse(rawBlob, excludeUid)) {
    try { URL.revokeObjectURL(rawBlob); } catch (e) {}
  }
}

// --- PARSER DE URLS, EMBEDS E IFRAMES ---
function normalizeUrlToEmbed(rawInput) {
  if (!rawInput) return null;
  let str = String(rawInput).trim();
  if (!str) return null;

  // Extraer src si el usuario pegó un <iframe ...>
  if (/<iframe/i.test(str)) {
    const m = str.match(/src\s*=\s*(?:["']([^"']+)["']|([^\s>]+))/i);
    const extracted = m ? (m[1] || m[2] || '').trim() : '';
    if (extracted) str = extracted.replace(/&amp;/gi, '&');
  }

  // Asegurar protocolo si empieza con www. o //
  if (str.startsWith('//')) str = 'https:' + str;
  else if (/^www\./i.test(str)) str = 'https://' + str;

  if (!/^https?:\/\//i.test(str) && !str.startsWith('blob:')) return null;

  // Video directo (.mp4, .webm, .ogg, .mov, .m4v, .m3u8) o blob local
  if (str.startsWith('blob:') || /\.(mp4|webm|ogg|mov|m4v|m3u8)(\?.*|#.*)?$/i.test(str)) {
    return { type: 'video', src: str, raw: str };
  }

  // Eporner
  let m = str.match(/eporner\.com\/(?:video-|hd-porn\/)([A-Za-z0-9]+)/i);
  if (m) return { type: 'iframe', src: `https://www.eporner.com/embed/${m[1]}/`, raw: str };

  // SpankBang
  m = str.match(/spankbang\.com\/([A-Za-z0-9]+)(?:-[A-Za-z0-9]+)?\/(?:video|playlist|embed)\b/i);
  if (m) return { type: 'iframe', src: `https://spankbang.com/${m[1]}/embed/`, raw: str };

  // PornHub
  m = str.match(/pornhub\.com\/view_video\.php\?[^#]*viewkey=([A-Za-z0-9]+)/i);
  if (m) return { type: 'iframe', src: `https://www.pornhub.com/embed/${m[1]}`, raw: str };

  // XVideos
  m = str.match(/xvideos\.com\/video\.?([A-Za-z0-9]+)/i);
  if (m) return { type: 'iframe', src: `https://www.xvideos.com/embedframe/${m[1]}`, raw: str };

  // RedTube
  m = str.match(/redtube\.com\/(\d+)/i);
  if (m) return { type: 'iframe', src: `https://embed.redtube.com/?id=${m[1]}`, raw: str };

  // XHamster
  m = str.match(/xhamster\.com\/videos\/[^/?#]*-([A-Za-z0-9]+)(?:$|[/?#])/i);
  if (m) return { type: 'iframe', src: `https://xhamster.com/xembed.php?video=${m[1]}`, raw: str };

  return { type: 'iframe', src: str, raw: str };
}

function extractUrlsFromText(text) {
  if (!text) return [];
  const rawStr = String(text);
  const result = [];

  // Capturar etiquetas <iframe ...> completas aunque sean multilínea o varias juntas
  const iframeMatches = rawStr.match(/<iframe\b[\s\S]*?>/gi);
  let remaining = rawStr;
  if (iframeMatches && iframeMatches.length > 0) {
    iframeMatches.forEach(tag => result.push(tag));
    remaining = rawStr.replace(/<iframe\b[\s\S]*?<\/iframe>/gi, '\n').replace(/<iframe\b[\s\S]*?>/gi, '\n');
  }

  remaining.split(/\r?\n/).forEach(line => {
    const trimmed = line.trim();
    if (!trimmed) return;
    const matches = trimmed.match(/https?:\/\/[^\s"'<>]+/gi);
    if (matches && matches.length > 0) {
      matches.forEach(u => result.push(u));
    } else if (/^www\.[^\s]+/i.test(trimmed)) {
      result.push('https://' + trimmed);
    }
  });

  return result;
}

// --- SILENCIO GLOBAL PARA <video> ---
function setAllVideosMuted(muted) {
  globalVideosMuted = !!muted;
  document.querySelectorAll('#grid video').forEach(vid => {
    if (globalVideosMuted) {
      if (vid.dataset.preGlobalMute === undefined) {
        vid.dataset.preGlobalMute = vid.muted ? '1' : '0';
      }
      vid.muted = true;
    } else if (vid.dataset.preGlobalMute !== undefined) {
      vid.muted = vid.dataset.preGlobalMute === '1';
      delete vid.dataset.preGlobalMute;
    }
  });
}

function isAllVideosMuted() {
  return globalVideosMuted;
}

function toggleAllVideosMute() {
  setAllVideosMuted(!globalVideosMuted);
  return globalVideosMuted;
}

// --- CREACIÓN Y GESTIÓN DE TARJETAS DE VIDEO ---
function createVideoCardElement(src, type, meta = {}) {
  const uid = `vid-${cardUidCounter++}`;
  const card = document.createElement('div');
  card.className = 'video-card';
  card.dataset.uid = uid;
  card.dataset.mediaType = type;
  card.dataset.rawUrl = meta.raw || src;
  card.dataset.isLocal = meta.isLocal ? '1' : '0';
  card.dataset.label = meta.label || '';
  card.draggable = true;

  // Media element
  if (type === 'video') {
    const video = document.createElement('video');
    video.controls = true;
    video.autoplay = true;
    video.loop = true;
    video.playsInline = true;
    video.muted = true; // asegura autoplay en todos los navegadores
    if (globalVideosMuted) {
      video.dataset.preGlobalMute = '1';
    }

    if (/\.m3u8(\?.*|#.*)?$/i.test(src) && typeof Hls !== 'undefined' && Hls.isSupported()) {
      const hls = new Hls();
      hls.loadSource(src);
      hls.attachMedia(video);
      card._hlsInstance = hls;
    } else {
      video.src = src;
    }
    video.play().catch(() => {});
    card.appendChild(video);
  } else {
    const iframe = document.createElement('iframe');
    iframe.src = src;
    iframe.allow = 'autoplay; fullscreen; picture-in-picture; encrypted-media';
    iframe.allowFullscreen = true;
    iframe.setAttribute('loading', 'eager');
    iframe.setAttribute('referrerpolicy', 'no-referrer-when-downgrade');
    card.appendChild(iframe);
  }

  // Status pill
  const pill = document.createElement('div');
  pill.className = 'card-status-pill';
  pill.textContent = meta.isLocal ? 'LOCAL' : 'CAM';
  card.appendChild(pill);

  // Top HUD
  const hud = document.createElement('div');
  hud.className = 'card-hud-top';

  const leftCluster = document.createElement('div');
  leftCluster.className = 'hud-cluster';

  const dragBtn = document.createElement('button');
  dragBtn.className = 'hud-btn hud-drag-handle';
  dragBtn.type = 'button';
  dragBtn.title = vgIsEn() ? 'Drag to swap position' : 'Arrastra para intercambiar lugar';
  dragBtn.textContent = '⠿';
  leftCluster.appendChild(dragBtn);

  const focusBtn = document.createElement('button');
  focusBtn.className = 'hud-btn focus-toggle-btn';
  focusBtn.type = 'button';
  focusBtn.title = vgIsEn() ? 'Focus here (gapless)' : 'Enfocar aquí (sin vacíos)';
  focusBtn.textContent = '★';
  focusBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    focusSpecificCard(uid);
  });
  leftCluster.appendChild(focusBtn);

  const mirrorBtn = document.createElement('button');
  mirrorBtn.className = 'hud-btn';
  mirrorBtn.type = 'button';
  mirrorBtn.title = vgIsEn() ? 'Mirror' : 'Espejo';
  mirrorBtn.textContent = '⇄';
  mirrorBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    const media = card.querySelector('video, iframe');
    if (media) media.classList.toggle('mirrored');
    mirrorBtn.classList.toggle('active');
  });
  leftCluster.appendChild(mirrorBtn);

  const rightCluster = document.createElement('div');
  rightCluster.className = 'hud-cluster';

  const fsBtn = document.createElement('button');
  fsBtn.className = 'hud-btn';
  fsBtn.type = 'button';
  fsBtn.title = vgIsEn() ? 'Fullscreen' : 'Pantalla completa';
  fsBtn.textContent = '⛶';
  fsBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    card.classList.toggle('fullscreen-card');
    fsBtn.classList.toggle('active', card.classList.contains('fullscreen-card'));
  });
  rightCluster.appendChild(fsBtn);

  const closeBtn = document.createElement('button');
  closeBtn.className = 'hud-btn';
  closeBtn.type = 'button';
  closeBtn.title = vgIsEn() ? 'Remove screen' : 'Cerrar pantalla';
  closeBtn.textContent = '✕';
  closeBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    removeVideoCard(uid);
  });
  rightCluster.appendChild(closeBtn);

  hud.append(leftCluster, rightCluster);
  card.appendChild(hud);

  // Drag & Drop sin recargar iframes (intercambio por slots / CSS order)
  card.addEventListener('dragstart', (e) => {
    if (e.target && e.target.closest && e.target.closest('button:not(.hud-drag-handle)')) {
      e.preventDefault();
      return;
    }
    draggedCardUid = uid;
    e.dataTransfer.effectAllowed = 'move';
    try { e.dataTransfer.setData('text/plain', uid); } catch (err) {}
    card.style.opacity = '0.55';
  });
  card.addEventListener('dragend', () => {
    card.style.opacity = '1';
    draggedCardUid = null;
    getVideoCards().forEach(c => c.classList.remove('drag-over-card'));
  });
  card.addEventListener('dragover', (e) => {
    if (!draggedCardUid || draggedCardUid === uid) return;
    e.preventDefault();
    card.classList.add('drag-over-card');
  });
  card.addEventListener('dragleave', () => {
    card.classList.remove('drag-over-card');
  });
  card.addEventListener('drop', (e) => {
    if (!draggedCardUid || draggedCardUid === uid) return;
    e.preventDefault();
    e.stopPropagation();
    const fromUid = draggedCardUid;
    draggedCardUid = null;
    getVideoCards().forEach(c => {
      c.style.opacity = '1';
      c.classList.remove('drag-over-card');
    });
    swapCardSlots(fromUid, uid);
  });

  return card;
}

function addScreen(rawInput, forcedType = null, meta = {}) {
  const grid = document.getElementById('grid');
  if (!grid) return null;

  let parsed;
  if (forcedType === 'video' || forcedType === 'iframe') {
    parsed = { type: forcedType, src: rawInput, raw: meta.raw || rawInput };
  } else {
    parsed = normalizeUrlToEmbed(rawInput);
  }
  if (!parsed) return null;

  const card = createVideoCardElement(parsed.src, parsed.type, {
    raw: parsed.raw,
    isLocal: !!meta.isLocal,
    label: meta.label || ''
  });

  grid.appendChild(card);
  focusSlotOrder.push(card.dataset.uid);
  refreshScreenCount();
  applyCurrentLayout();
  if (typeof scheduleAutosave === 'function') scheduleAutosave();
  return card;
}

function addFromInput() {
  const input = document.getElementById('urlInput');
  if (!input) return;
  const raw = input.value.trim();
  if (!raw) return;

  const urls = extractUrlsFromText(raw);
  let added = 0;
  if (urls.length > 0) {
    urls.forEach(u => {
      if (addScreen(u)) added++;
    });
  } else if (addScreen(raw)) {
    added++;
  }

  if (added > 0) {
    input.value = '';
    if (typeof showToast === 'function') {
      showToast(added === 1 ? (vgIsEn() ? 'Screen added' : 'Pantalla añadida') : (vgIsEn() ? `${added} screens added` : `${added} pantallas añadidas`));
    }
  } else if (typeof showToast === 'function') {
    showToast(vgIsEn() ? 'Invalid video link or embed' : 'Enlace o iframe no válido');
  }
}

function handleLocalVideos(event) {
  const files = Array.from(event.target.files || []).filter(isVideoFile);
  event.target.value = '';
  addLocalVideoFiles(files);
}

function addLocalVideoFiles(files) {
  if (!files || files.length === 0) return 0;
  let added = 0;
  files.forEach(file => {
    const url = URL.createObjectURL(file);
    if (!addScreen(url, 'video', { isLocal: true, label: file.name, raw: url })) {
      try { URL.revokeObjectURL(url); } catch (e) {}
    } else {
      added++;
    }
  });
  if (added > 0 && typeof showToast === 'function') {
    showToast(vgIsEn() ? `${added} local video(s) loaded` : `${added} video(s) local(es) cargado(s)`);
  }
  return added;
}

function removeVideoCard(uid) {
  const card = getCardByUid(uid);
  if (!card) return;
  disposeVideoCardMedia(card, uid);
  card.remove();
  focusSlotOrder = focusSlotOrder.filter(id => id !== uid);
  refreshScreenCount();
  applyCurrentLayout();
  if (typeof scheduleAutosave === 'function') scheduleAutosave();
}

function clearAll() {
  const cards = getVideoCards();
  cards.forEach(card => {
    disposeVideoCardMedia(card, card.dataset.uid);
    card.remove();
  });
  focusSlotOrder = [];
  autoFocusCursor = 0;
  draggedCardUid = null;
  refreshScreenCount();
  applyCurrentLayout();
  if (typeof scheduleAutosave === 'function') scheduleAutosave();
}

function refreshScreenCount() {
  syncFocusSlotOrder();
  const cards = getVideoCards();
  const count = cards.length;
  if (count === 0) autoFocusCursor = 0;

  const emptyMsg = document.getElementById('emptyMsg');
  if (emptyMsg) emptyMsg.style.display = count === 0 ? 'flex' : 'none';

  const badge = document.getElementById('screenCountBadge');
  if (badge) badge.innerText = `${count} CAM`;

  // Numerar pills respetando el orden visual de slots
  focusSlotOrder.forEach((uid, slotIdx) => {
    const card = getCardByUid(uid);
    if (!card) return;
    const pill = card.querySelector('.card-status-pill');
    if (!pill) return;
    const prefix = card.dataset.isLocal === '1' ? 'LOCAL' : 'CAM';
    pill.textContent = `${prefix} ${slotIdx + 1}`;
  });
}

function getSerializableVideoUrls() {
  syncFocusSlotOrder();
  const urls = [];
  focusSlotOrder.forEach(uid => {
    const card = getCardByUid(uid);
    if (!card) return;
    if (card.dataset.isLocal === '1') return; // blob URLs no persisten tras recargar
    if (card.dataset.rawUrl && /^https?:\/\//i.test(card.dataset.rawUrl)) {
      urls.push(card.dataset.rawUrl);
    }
  });
  return urls;
}

// --- SWAP DE SLOTS (SIN RECARGAR IFRAMES) ---
function swapCardSlots(uidA, uidB) {
  syncFocusSlotOrder();
  const idxA = focusSlotOrder.indexOf(uidA);
  const idxB = focusSlotOrder.indexOf(uidB);
  if (idxA === -1 || idxB === -1 || idxA === idxB) return;

  [focusSlotOrder[idxA], focusSlotOrder[idxB]] = [focusSlotOrder[idxB], focusSlotOrder[idxA]];
  refreshScreenCount();
  applyCurrentLayout();
  if (typeof scheduleAutosave === 'function') scheduleAutosave();
}

// --- SISTEMA DE LAYOUTS, 9 PRESETS Y FOCUS SIN VACÍOS ---
function clearInlineGridStyles() {
  const grid = document.getElementById('grid');
  if (grid) {
    grid.style.gridTemplateColumns = '';
    grid.style.gridTemplateRows = '';
    grid.style.gridAutoRows = '';
  }
  getVideoCards().forEach(card => {
    card.style.gridColumn = '';
    card.style.gridRow = '';
    card.style.order = '';
    card.classList.remove('focused');
    const fBtn = card.querySelector('.focus-toggle-btn');
    if (fBtn) fBtn.classList.remove('active');
  });
}

function removeGridClasses(grid) {
  grid.classList.remove(
    'cols-1', 'cols-2', 'cols-3', 'cols-4',
    'grid-2x2', 'grid-3x2', 'grid-2x3', 'grid-3x3',
    'grid-focus'
  );
}

function getAutoGridClass(count) {
  if (count <= 1) return 'cols-1';
  if (count === 2) return 'cols-2';
  if (count === 3) return 'cols-3';
  if (count === 4) return 'grid-2x2';
  if (count <= 6) return 'grid-3x2';
  if (count <= 9) return 'grid-3x3';
  return 'cols-4';
}

function setSessionGrid(num) {
  const preset = getGridPreset(num);
  const option = document.getElementById('layoutSelect').options[0];
  option.value = preset.value;
  option.textContent = currentLang === 'en' ? preset.labelEn : preset.labelEs;
}

function changeLayout() {
  const sel = document.getElementById('layoutSelect');
  if (!sel) return;
  if (sel.value !== 'grid-focus' && isAutoFocusActive()) disableAutoFocus();
  applyLayoutByValue(sel.value, false);
}

function applyLayoutByValue(val, syncSidebarsForPreset = false) {
  currentLayoutValue = val || 'auto';
  const sel = document.getElementById('layoutSelect');
  if (sel && sel.value !== currentLayoutValue) sel.value = currentLayoutValue;

  if (currentLayoutValue !== 'grid-focus') {
    baseGridValue = currentLayoutValue;
  }

  const presetNum = getPresetNumFromLayout(currentLayoutValue);
  if (presetNum) {
    activeGridPreset = presetNum;
    if (syncSidebarsForPreset && typeof openBodypicSidebar === 'function' && typeof closeBodypicSidebar === 'function') {
      const p = getGridPreset(presetNum);
      if (p.hasLeft) openBodypicSidebar('left');
      else closeBodypicSidebar('left');
      if (p.hasRight) openBodypicSidebar('right');
      else closeBodypicSidebar('right');
    }
  }

  applyCurrentLayout();
  if (typeof scheduleAutosave === 'function') scheduleAutosave();
}

function applyCurrentLayout() {
  const grid = document.getElementById('grid');
  if (!grid) return;

  syncFocusSlotOrder();
  const count = focusSlotOrder.length;
  removeGridClasses(grid);
  clearInlineGridStyles();

  if (currentLayoutValue === 'grid-focus') {
    applyDynamicFocusLayout();
    return;
  }

  const presetNum = getPresetNumFromLayout(currentLayoutValue);
  if (presetNum) {
    const preset = getGridPreset(presetNum);
    grid.classList.add(preset.gridClass);
  } else if (currentLayoutValue === 'auto') {
    grid.classList.add(getAutoGridClass(count));
  } else if (/^cols-[1-4]$/.test(currentLayoutValue)) {
    grid.classList.add(currentLayoutValue);
  } else {
    grid.classList.add(getAutoGridClass(count));
  }

  // Aplicar orden visual usando CSS `order` para no recargar iframes al reordenar
  focusSlotOrder.forEach((uid, idx) => {
    const card = getCardByUid(uid);
    if (card) card.style.order = String(idx + 1);
  });
}

// --- MOTOR DE FOCUS DINÁMICO (ZERO GAPS / ANCLA FIJA) ---
// Fórmula geométrica L-frame: para N >= 6, C + R = N y Main ocupa (C-1) × (R-1).
// Quedan exactamente C + R - 1 = N - 1 celdas secundarias IDÉNTICAS y 0 vacíos.
function computeGaplessFocusPlan(n, stageRatio) {
  if (n <= 1) {
    return {
      templateCols: '1fr',
      templateRows: '1fr',
      slots: [{ col: '1 / 2', row: '1 / 2' }]
    };
  }

  const wide = stageRatio >= 1.25;

  if (n === 2) {
    if (wide) {
      return {
        templateCols: '2.15fr 1fr',
        templateRows: '1fr',
        slots: [
          { col: '1 / 2', row: '1 / 2' },
          { col: '2 / 3', row: '1 / 2' }
        ]
      };
    }
    return {
      templateCols: '1fr',
      templateRows: '2.15fr 1fr',
      slots: [
        { col: '1 / 2', row: '1 / 2' },
        { col: '1 / 2', row: '2 / 3' }
      ]
    };
  }

  if (n === 3) {
    if (wide) {
      return {
        templateCols: '2.15fr 1fr',
        templateRows: 'repeat(2, minmax(0, 1fr))',
        slots: [
          { col: '1 / 2', row: '1 / 3' },
          { col: '2 / 3', row: '1 / 2' },
          { col: '2 / 3', row: '2 / 3' }
        ]
      };
    }
    return {
      templateCols: 'repeat(2, minmax(0, 1fr))',
      templateRows: '2.15fr 1fr',
      slots: [
        { col: '1 / 3', row: '1 / 2' },
        { col: '1 / 2', row: '2 / 3' },
        { col: '2 / 3', row: '2 / 3' }
      ]
    };
  }

  if (n === 4) {
    if (wide) {
      return {
        templateCols: '2.15fr 1fr',
        templateRows: 'repeat(3, minmax(0, 1fr))',
        slots: [
          { col: '1 / 2', row: '1 / 4' },
          { col: '2 / 3', row: '1 / 2' },
          { col: '2 / 3', row: '2 / 3' },
          { col: '2 / 3', row: '3 / 4' }
        ]
      };
    }
    return {
      templateCols: 'repeat(3, minmax(0, 1fr))',
      templateRows: '2.15fr 1fr',
      slots: [
        { col: '1 / 4', row: '1 / 2' },
        { col: '1 / 2', row: '2 / 3' },
        { col: '2 / 3', row: '2 / 3' },
        { col: '3 / 4', row: '2 / 3' }
      ]
    };
  }

  if (n === 5) {
    if (stageRatio >= 1.48) {
      // Main grande a la izquierda (56% ancho × 100% alto) + 4 secundarias iguales (2×2) a la derecha
      return {
        templateCols: '2.55fr 1fr 1fr',
        templateRows: 'repeat(2, minmax(0, 1fr))',
        slots: [
          { col: '1 / 2', row: '1 / 3' },
          { col: '2 / 3', row: '1 / 2' },
          { col: '3 / 4', row: '1 / 2' },
          { col: '2 / 3', row: '2 / 3' },
          { col: '3 / 4', row: '2 / 3' }
        ]
      };
    }
    // Pantalla más angosta (ej. dual bodypics): Main grande arriba + 4 secundarias iguales abajo
    return {
      templateCols: 'repeat(4, minmax(0, 1fr))',
      templateRows: '1.95fr 1fr',
      slots: [
        { col: '1 / 5', row: '1 / 2' },
        { col: '1 / 2', row: '2 / 3' },
        { col: '2 / 3', row: '2 / 3' },
        { col: '3 / 4', row: '2 / 3' },
        { col: '4 / 5', row: '2 / 3' }
      ]
    };
  }

  // N >= 6: L-frame exacto (Main = (C-1)×(R-1) arriba-izquierda, C+R-1 = N-1 celdas iguales en borde derecho e inferior)
  let cols, rows;
  if (n === 6) { cols = 3; rows = 3; }        // Main 2×2 (44%), 3 der + 2 abajo = 5 iguales
  else if (n === 7) { cols = 4; rows = 3; }   // Main 3×2 (50%), 3 der + 3 abajo = 6 iguales
  else if (n === 8) { cols = 4; rows = 4; }   // Main 3×3 (56%), 4 der + 3 abajo = 7 iguales
  else if (n === 9) { cols = 5; rows = 4; }   // Main 4×3 (60%), 4 der + 4 abajo = 8 iguales
  else {
    cols = Math.ceil(n / 2);
    rows = n - cols;
  }

  // En pantalla muy angosta/vertical, invertir cols y rows si cols > rows
  if (stageRatio < 1.0 && cols > rows) {
    [cols, rows] = [rows, cols];
  }

  const slots = [
    { col: `1 / ${cols}`, row: `1 / ${rows}` } // Slot 0 fijo (Focus principal)
  ];

  // Borde derecho (arriba a abajo)
  for (let r = 1; r <= rows; r++) {
    slots.push({ col: `${cols} / ${cols + 1}`, row: `${r} / ${r + 1}` });
  }
  // Borde inferior (izquierda a derecha, sin repetir esquina)
  for (let c = 1; c < cols; c++) {
    slots.push({ col: `${c} / ${c + 1}`, row: `${rows} / ${rows + 1}` });
  }

  return {
    templateCols: `repeat(${cols}, minmax(0, 1fr))`,
    templateRows: `repeat(${rows}, minmax(0, 1fr))`,
    slots
  };
}

function applyDynamicFocusLayout() {
  const grid = document.getElementById('grid');
  if (!grid) return;

  syncFocusSlotOrder();
  const count = focusSlotOrder.length;
  removeGridClasses(grid);
  grid.classList.add('grid-focus');

  if (count === 0) return;

  const w = grid.clientWidth || window.innerWidth;
  const h = grid.clientHeight || window.innerHeight;
  const stageRatio = h > 0 ? w / h : 1.78;
  const plan = computeGaplessFocusPlan(count, stageRatio);

  grid.style.gridTemplateColumns = plan.templateCols;
  grid.style.gridTemplateRows = plan.templateRows;
  grid.style.gridAutoRows = 'minmax(0, 1fr)';

  focusSlotOrder.forEach((uid, slotIdx) => {
    const card = getCardByUid(uid);
    const slot = plan.slots[slotIdx];
    if (!card || !slot) return;

    card.style.gridColumn = slot.col;
    card.style.gridRow = slot.row;
    card.style.order = '';

    const isFocused = slotIdx === 0 && count > 1;
    card.classList.toggle('focused', isFocused);
    const fBtn = card.querySelector('.focus-toggle-btn');
    if (fBtn) fBtn.classList.toggle('active', isFocused);
  });
}

function focusSpecificCard(uid) {
  syncFocusSlotOrder();
  const idx = focusSlotOrder.indexOf(uid);
  if (idx === -1) return;

  // Si ya está en el slot principal y está en Focus manual (sin Auto-Focus), vuelve a la grilla normal
  if (currentLayoutValue === 'grid-focus' && idx === 0 && !autoFocusActive) {
    applyLayoutByValue(baseGridValue || `preset-${activeGridPreset || 1}`, false);
    return;
  }

  // Intercambiar directamente con Slot 0 para que la ventana de Focus NUNCA cambie de lugar
  if (idx > 0) {
    [focusSlotOrder[0], focusSlotOrder[idx]] = [focusSlotOrder[idx], focusSlotOrder[0]];
  }

  currentLayoutValue = 'grid-focus';
  const sel = document.getElementById('layoutSelect');
  if (sel) sel.value = 'grid-focus';

  refreshScreenCount();
  applyDynamicFocusLayout();
  if (typeof scheduleAutosave === 'function') scheduleAutosave();
}

// --- AUTO-FOCUS ROTATIVO (INTERCAMBIA EN LA MISMA VENTANA) ---
function stepAutoFocus() {
  if (typeof panicActive !== 'undefined' && panicActive) return;
  syncFocusSlotOrder();
  const cards = getVideoCards();
  if (cards.length < 2) return;

  // Garantizamos que estamos en modo grid-focus
  if (currentLayoutValue !== 'grid-focus') {
    currentLayoutValue = 'grid-focus';
    const sel = document.getElementById('layoutSelect');
    if (sel) sel.value = 'grid-focus';
  }

  // Avanzar sobre la lista DOM estable evitando saltar un ciclo si ya está en Slot 0
  autoFocusCursor = (autoFocusCursor + 1) % cards.length;
  let targetUid = cards[autoFocusCursor].dataset.uid;
  if (targetUid === focusSlotOrder[0]) {
    autoFocusCursor = (autoFocusCursor + 1) % cards.length;
    targetUid = cards[autoFocusCursor].dataset.uid;
  }

  const currentIdx = focusSlotOrder.indexOf(targetUid);
  if (currentIdx > 0) {
    [focusSlotOrder[0], focusSlotOrder[currentIdx]] = [focusSlotOrder[currentIdx], focusSlotOrder[0]];
  }

  refreshScreenCount();
  applyDynamicFocusLayout();
}

function enableAutoFocus(sec) {
  const secInput = document.getElementById('autoFocusSec');
  const rawSec = (sec !== undefined && sec !== null && sec !== '')
    ? sec
    : (secInput ? secInput.value : 15);
  const intervalSec = Math.max(4, Math.min(120, parseInt(rawSec, 10) || 15));
  if (secInput) secInput.value = intervalSec;

  autoFocusActive = true;
  clearInterval(autoFocusTimer);

  const btn = document.getElementById('autoFocusBtn');
  if (btn) {
    btn.innerText = 'On';
    btn.classList.add('btn-active');
  }

  if (currentLayoutValue !== 'grid-focus') {
    currentLayoutValue = 'grid-focus';
    const sel = document.getElementById('layoutSelect');
    if (sel) sel.value = 'grid-focus';
    applyDynamicFocusLayout();
  }

  autoFocusTimer = setInterval(stepAutoFocus, intervalSec * 1000);
  if (typeof scheduleAutosave === 'function') scheduleAutosave();
}

function disableAutoFocus() {
  autoFocusActive = false;
  clearInterval(autoFocusTimer);
  autoFocusTimer = null;

  const btn = document.getElementById('autoFocusBtn');
  if (btn) {
    btn.innerText = 'Off';
    btn.classList.remove('btn-active');
  }

  if (currentLayoutValue === 'grid-focus') {
    applyLayoutByValue(baseGridValue || `preset-${activeGridPreset || 1}`, false);
  } else if (typeof scheduleAutosave === 'function') {
    scheduleAutosave();
  }
}

function toggleAutoFocus() {
  if (autoFocusActive) disableAutoFocus();
  else enableAutoFocus();
}

function restartAutoFocusIfActive() {
  if (autoFocusActive) enableAutoFocus();
}

function isAutoFocusActive() {
  return autoFocusActive;
}

// --- DRAG & DROP DE ARCHIVOS DE VIDEO DIRECTO SOBRE EL ESCENARIO ---
function setupStageVideoDropzone() {
  const grid = document.getElementById('grid');
  if (!grid || grid.dataset.dropBound) return;
  grid.dataset.dropBound = '1';

  ['dragenter', 'dragover'].forEach(evt => {
    grid.addEventListener(evt, (e) => {
      if (draggedCardUid) return; // drag interno de tarjetas
      if (!e.dataTransfer || !Array.from(e.dataTransfer.types || []).includes('Files')) return;
      e.preventDefault();
      grid.classList.add('drag-file-active');
    });
  });

  ['dragleave', 'drop'].forEach(evt => {
    grid.addEventListener(evt, (e) => {
      if (draggedCardUid) return;
      grid.classList.remove('drag-file-active');
      if (evt === 'drop') {
        const files = Array.from(e.dataTransfer?.files || []);
        const videoFiles = files.filter(isVideoFile);
        if (videoFiles.length > 0) {
          e.preventDefault();
          addLocalVideoFiles(videoFiles);
        }
      }
    });
  });
}

// Recalcular layout Focus al cambiar tamaño de ventana
window.addEventListener('resize', () => {
  if (currentLayoutValue === 'grid-focus') {
    applyDynamicFocusLayout();
  }
});
