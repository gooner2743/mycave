const BODYPICS_SHEET_CSV_URL =
  'https://docs.google.com/spreadsheets/d/e/2PACX-1vShTtTtDpMYbnYYQqieVlkaxa9dQzMT2s0ipyfHvc4R-7ZLQxdYU6dKhMmn-W2PKogMDG2P4W9tVciG/pub?output=csv';

const BODYPICS_CACHE_KEY = 'gooncave_bp_sheet_cache_v1';
const BODYPICS_CACHE_TTL_MS = 10 * 60 * 1000; // 10 minutos

let sheetCategories = {}; // { "Categoria": ["url1", "url2", ...] }
let cachedBoutinelaUrls = []; // Lista plana de todas las URLs online

// Estado en vivo independiente para cada galería lateral
const galleryState = {
  left: {
    mode: 'none', // 'none' | 'sheet' | 'local'
    category: 'ALL',
    photos: [],
    index: 0,
    playing: true,
    speedSec: 5,
    timer: null
  },
  right: {
    mode: 'none',
    category: 'ALL',
    photos: [],
    index: 0,
    playing: true,
    speedSec: 5,
    timer: null
  }
};

// Estado de configuración en el Asistente (Paso 3)
const wizardBpState = {
  left: {
    mode: 'none', // 'none' | 'sheet' | 'local'
    category: 'ALL',
    localFiles: [] // [{ url, name }]
  },
  right: {
    mode: 'none',
    category: 'ALL',
    localFiles: []
  }
};

// Estado del modal de Bodypics
let modalTargetSide = 'left';
let modalSheetCategory = 'ALL';
let modalLocalFiles = []; // [{ url, name }]

function bpSideCap(side) {
  return side === 'right' ? 'Right' : 'Left';
}

function bpIsEn() {
  return typeof currentLang !== 'undefined' && currentLang === 'en';
}

function shuffleArray(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function parseCSV(text) {
  const rows = [];
  let row = [];
  let cell = '';
  let inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const next = text[i + 1];
    if (ch === '"') {
      if (inQuotes && next === '"') { cell += '"'; i++; }
      else inQuotes = !inQuotes;
    } else if (ch === ',' && !inQuotes) {
      row.push(cell.trim());
      cell = '';
    } else if ((ch === '\n' || ch === '\r') && !inQuotes) {
      if (ch === '\r' && next === '\n') i++;
      row.push(cell.trim());
      if (row.some(c => c !== '')) rows.push(row);
      row = [];
      cell = '';
    } else {
      cell += ch;
    }
  }
  row.push(cell.trim());
  if (row.some(c => c !== '')) rows.push(row);
  return rows;
}

function bpText(key, ...args) {
  const es = {
    syncing: 'Sincronizando base de datos...',
    ready: (t, c) => `<span style="color:#6ee7b7; font-weight:700;">✔ ${t} fotos en ${c} categorías listas</span>`,
    readyCached: (t, c) => `<span style="color:#6ee7b7; font-weight:700;">✔ ${t} fotos en ${c} categorías (caché)</span>`,
    err: `<span style="color:#fca5a5;">Error al conectar con Google Sheets. Verifica que siga publicado.</span>`,
    errFallback: (t, c) => `<span style="color:#fcd34d; font-weight:700;">⚠ Sin conexión con Sheets; usando caché (${t} fotos en ${c} categorías)</span>`,
    allCat: 'TODAS',
    photosCount: (n) => `${n} foto${n === 1 ? '' : 's'}`,
    loadedToast: (n, name, side) => `${side === 'right' ? 'BP Der' : 'BP Izq'}: ${n} fotos (${name})`,
    noUrls: 'No se encontraron URLs de imágenes en tu Google Sheet',
    loadingProg: (l, t, p) => `Cargando ${l} / ${t} (${p}%)`,
    useLocalBtn: (n, side) => `▶ Usar estas ${n} fotos en ${side === 'right' ? 'BP Der' : 'BP Izq'}`,
    onlyImg: 'Arrastra solo archivos de imagen (.jpg, .png, .webp, .gif)',
    localLoaded: (n, side) => `${side === 'right' ? 'BP Der' : 'BP Izq'}: ${n} fotos locales cargadas`,
    localWizAdded: (n, side) => `${side === 'right' ? 'BP Der' : 'BP Izq'}: +${n} foto${n === 1 ? '' : 's'} local${n === 1 ? '' : 'es'}`,
    removeTitle: 'Quitar',
    online: 'Online',
    modalLeft: 'Carrusel de Bodypics • Izquierda',
    modalRight: 'Carrusel de Bodypics • Derecha',
    sideLeftShort: 'IZQ',
    sideRightShort: 'DER',
    wizNone: 'Sin configurar (usa una categoría o sube fotos de tu PC)',
    wizSheet: (cat, n) => `Categoría online: ${cat} (${n} fotos)`,
    wizLocal: (n) => `Fotos locales de tu PC (${n} cargadas)`
  };
  const en = {
    syncing: 'Syncing database...',
    ready: (t, c) => `<span style="color:#6ee7b7; font-weight:700;">✔ ${t} photos across ${c} categories ready</span>`,
    readyCached: (t, c) => `<span style="color:#6ee7b7; font-weight:700;">✔ ${t} photos across ${c} categories (cached)</span>`,
    err: `<span style="color:#fca5a5;">Error connecting to Google Sheets. Check publish settings.</span>`,
    errFallback: (t, c) => `<span style="color:#fcd34d; font-weight:700;">⚠ Sheets unreachable; using cache (${t} photos in ${c} categories)</span>`,
    allCat: 'ALL',
    photosCount: (n) => `${n} photo${n === 1 ? '' : 's'}`,
    loadedToast: (n, name, side) => `${side === 'right' ? 'BP Right' : 'BP Left'}: ${n} photos (${name})`,
    noUrls: 'No image URLs found in your Google Sheet',
    loadingProg: (l, t, p) => `Loading ${l} / ${t} (${p}%)`,
    useLocalBtn: (n, side) => `▶ Use these ${n} photos on ${side === 'right' ? 'BP Right' : 'BP Left'}`,
    onlyImg: 'Drop image files only (.jpg, .png, .webp, .gif)',
    localLoaded: (n, side) => `${side === 'right' ? 'BP Right' : 'BP Left'}: ${n} local photos loaded`,
    localWizAdded: (n, side) => `${side === 'right' ? 'BP Right' : 'BP Left'}: +${n} local photo${n === 1 ? '' : 's'}`,
    removeTitle: 'Remove',
    online: 'Online',
    modalLeft: 'Bodypics Carousel • Left',
    modalRight: 'Bodypics Carousel • Right',
    sideLeftShort: 'LEFT',
    sideRightShort: 'RIGHT',
    wizNone: 'Not configured (pick a category or drop PC photos)',
    wizSheet: (cat, n) => `Online category: ${cat} (${n} photos)`,
    wizLocal: (n) => `Local PC photos (${n} loaded)`
  };
  const dict = bpIsEn() ? en : es;
  const val = dict[key];
  return typeof val === 'function' ? val(...args) : (val !== undefined ? val : key);
}

// --- CACHÉ LOCAL DE GOOGLE SHEETS ---
function readBodypicsCache() {
  try {
    const raw = localStorage.getItem(BODYPICS_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || typeof parsed.savedAt !== 'number') return null;
    if (!parsed.categories || typeof parsed.categories !== 'object') return null;

    const cleanCategories = {};
    let totalCount = 0;
    Object.entries(parsed.categories).forEach(([name, list]) => {
      if (!Array.isArray(list)) return;
      const validUrls = list.filter(u => typeof u === 'string' && /^https?:\/\//i.test(u));
      if (validUrls.length > 0) {
        cleanCategories[name] = validUrls;
        totalCount += validUrls.length;
      }
    });

    if (totalCount === 0) return null;
    return { savedAt: parsed.savedAt, categories: cleanCategories, totalCount };
  } catch (e) {
    return null;
  }
}

function saveBodypicsCache(categories) {
  try {
    localStorage.setItem(BODYPICS_CACHE_KEY, JSON.stringify({
      savedAt: Date.now(),
      categories
    }));
  } catch (e) {
    // Si localStorage está lleno o bloqueado, continúa sin caché
  }
}

function applyLoadedCategories(categories) {
  sheetCategories = categories;
  cachedBoutinelaUrls = Object.values(categories).flat();
  renderAllCategoryPickers();
  updateBoutinelaCacheUI();
  updateWizardBodypicUI('left');
  updateWizardBodypicUI('right');
}

function getSheetUrlsForCategory(catName) {
  if (!catName || catName === 'ALL') return Object.values(sheetCategories).flat();
  return Array.isArray(sheetCategories[catName]) ? sheetCategories[catName] : [];
}

function isUrlInUse(url) {
  if (galleryState.left.photos.includes(url)) return true;
  if (galleryState.right.photos.includes(url)) return true;
  if (wizardBpState.left.localFiles.some(f => f.url === url)) return true;
  if (wizardBpState.right.localFiles.some(f => f.url === url)) return true;
  if (modalLocalFiles.some(f => f.url === url)) return true;
  return false;
}

function safeRevokeObjectUrl(url) {
  if (url && url.startsWith('blob:') && !isUrlInUse(url)) {
    try { URL.revokeObjectURL(url); } catch (e) {}
  }
}

// --- IDIOMA Y UI DEL MODAL ---
function applyBodypicsModalLanguage() {
  const isEn = bpIsEn();
  const setText = (id, text) => {
    const el = document.getElementById(id);
    if (el) el.innerText = text;
  };
  setText('bpOnlineTitle', isEn ? '🔥 Online Database (Google Sheet)' : '🔥 Base de Datos Online (Google Sheet)');
  setText('bpRefreshBtn', isEn ? '↻ Refresh' : '↻ Actualizar');
  setText('bpLocalTitle', isEn ? '📁 Photos from my Computer' : '📁 Fotos desde mi Computador');
  setText('bpDropTitle', isEn ? 'Drag & drop photos here or click to browse' : 'Arrastra tus fotos aquí o haz clic para buscar');
  setText('bpDropSub', isEn ? 'Supports JPG, PNG, WEBP, GIF (multiple files)' : 'Soporta JPG, PNG, WEBP, GIF (múltiples archivos)');
  setText('bpTargetLeftBtn', bpText('sideLeftShort'));
  setText('bpTargetRightBtn', bpText('sideRightShort'));
  setText('bpModalTitleText', modalTargetSide === 'right' ? bpText('modalRight') : bpText('modalLeft'));

  const launchBtn = document.getElementById('launchLocalPhotosBtn');
  if (launchBtn && modalLocalFiles.length > 0) {
    launchBtn.innerText = bpText('useLocalBtn', modalLocalFiles.length, modalTargetSide);
  }
  updateBoutinelaCacheUI();
  updateWizardBodypicUI('left');
  updateWizardBodypicUI('right');
}

function updateBoutinelaCacheUI() {
  const count = cachedBoutinelaUrls.length;
  const badge = document.getElementById('boutinelaCacheBadge');
  if (badge) badge.innerText = count > 0 ? bpText('photosCount', count) : bpText('online');
}

// --- CARGA DESDE GOOGLE SHEETS ---
let sheetPending;
function fetchBodypicsFromSheet(forceRefresh = false) {
  if (!sheetPending) sheetPending = readSheet(forceRefresh).finally(() => { sheetPending = null; });
  return sheetPending;
}

async function readSheet(forceRefresh) {
  applyBodypicsModalLanguage();
  const statusEl = document.getElementById('sheetDbStatus');

  if (!forceRefresh && Object.keys(sheetCategories).length > 0) {
    renderAllCategoryPickers();
    return sheetCategories;
  }

  if (!forceRefresh) {
    const cached = readBodypicsCache();
    if (cached && Date.now() - cached.savedAt < BODYPICS_CACHE_TTL_MS) {
      applyLoadedCategories(cached.categories);
      if (statusEl) {
        statusEl.innerHTML = bpText('readyCached', cached.totalCount, Object.keys(cached.categories).length);
      }
      return sheetCategories;
    }
  }

  if (statusEl) statusEl.innerText = bpText('syncing');

  try {
    const sep = BODYPICS_SHEET_CSV_URL.includes('?') ? '&' : '?';
    const url = BODYPICS_SHEET_CSV_URL + sep + 't=' + Date.now();
    // No bloquear el asistente indefinidamente si la hoja no responde.
    const res = await fetch(url, { signal: AbortSignal.timeout(10000) });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const csvText = await res.text();
    const rows = parseCSV(csvText);
    if (rows.length < 2) throw new Error('Sheet vacío');

    const headers = rows[0];
    const categories = {};
    let totalCount = 0;

    headers.forEach((h, colIdx) => {
      const catName = (h || `Col ${colIdx + 1}`).trim();
      const urls = [];
      for (let r = 1; r < rows.length; r++) {
        const val = (rows[r][colIdx] || '').trim();
        if (val && /^https?:\/\//i.test(val)) {
          urls.push(val);
          totalCount++;
        }
      }
      if (urls.length > 0) categories[catName] = urls;
    });

    if (totalCount === 0) throw new Error('Sin URLs válidas en Sheet');

    saveBodypicsCache(categories);
    applyLoadedCategories(categories);

    if (statusEl) statusEl.innerHTML = bpText('ready', totalCount, Object.keys(categories).length);
    return categories;
  } catch (err) {
    console.error('Error cargando Sheet CSV:', err);
    const fallback = Object.keys(sheetCategories).length > 0
      ? { categories: sheetCategories, totalCount: cachedBoutinelaUrls.length }
      : readBodypicsCache();

    if (fallback && fallback.totalCount > 0) {
      if (Object.keys(sheetCategories).length === 0) {
        applyLoadedCategories(fallback.categories);
      }
      if (statusEl) {
        statusEl.innerHTML = bpText('errFallback', fallback.totalCount, Object.keys(fallback.categories).length);
      }
      return sheetCategories;
    }

    if (statusEl) statusEl.innerHTML = bpText('err');
    return {};
  }
}

async function loadBoutinelaUrlsFromDB() {
  await fetchBodypicsFromSheet(false);
  return cachedBoutinelaUrls;
}

// Renderizado seguro (sin problemas con comillas en nombres de categoría)
function renderCategoryCards(container, activeCat, onSelect) {
  if (!container) return;
  container.innerHTML = '';
  const catNames = Object.keys(sheetCategories);
  if (catNames.length === 0) return;

  const makeCard = (catKey, label, count, thumbUrl) => {
    const card = document.createElement('div');
    card.className = 'bp-cat-card' + (activeCat === catKey ? ' active' : '');
    card.addEventListener('click', () => onSelect(catKey));

    const img = document.createElement('img');
    img.src = thumbUrl || '';
    img.alt = label;
    img.loading = 'lazy';
    img.onerror = () => { img.style.opacity = '0.15'; };

    const overlay = document.createElement('div');
    overlay.className = 'bp-cat-card-overlay';

    const nameEl = document.createElement('div');
    nameEl.className = 'bp-cat-card-name';
    nameEl.textContent = label;

    const countEl = document.createElement('div');
    countEl.className = 'bp-cat-card-count';
    countEl.textContent = bpText('photosCount', count);

    overlay.append(nameEl, countEl);
    card.append(img, overlay);
    return card;
  };

  container.appendChild(
    makeCard('ALL', bpText('allCat'), cachedBoutinelaUrls.length, cachedBoutinelaUrls[0] || '')
  );

  catNames.forEach(name => {
    const urls = sheetCategories[name];
    container.appendChild(makeCard(name, name, urls.length, urls[0] || ''));
  });
}

function renderSheetCategoryChips() {
  const container = document.getElementById('sheetCategoryChips');
  renderCategoryCards(container, modalSheetCategory, (catKey) => {
    modalSheetCategory = catKey;
    renderSheetCategoryChips();
    triggerSheetCategoryOnSide(modalTargetSide, catKey, false);
  });
}

function renderWizardCategoryChips(side) {
  const container = document.getElementById(`wizBpCats${bpSideCap(side)}`);
  const st = wizardBpState[side];
  const activeKey = st.mode === 'sheet' ? st.category : '__NONE__';
  renderCategoryCards(container, activeKey, (catKey) => {
    selectWizardBpCategory(side, catKey);
  });
}

function renderAllCategoryPickers() {
  renderSheetCategoryChips();
  renderWizardCategoryChips('left');
  renderWizardCategoryChips('right');
}

// --- CONTROL DEL ASISTENTE (PASO 3: IZQ Y DER) ---
function selectWizardBpCategory(side, catName) {
  const st = wizardBpState[side];
  st.mode = 'sheet';
  st.category = catName;
  renderWizardCategoryChips(side);
  updateWizardBodypicUI(side);
  if (typeof updateSummaryTicket === 'function') updateSummaryTicket();
}

function clearWizardBodypic(side) {
  const st = wizardBpState[side];
  const oldFiles = st.localFiles.splice(0, st.localFiles.length);
  st.mode = 'none';
  st.category = 'ALL';
  oldFiles.forEach(f => safeRevokeObjectUrl(f.url));
  renderWizardLocalThumbs(side);
  renderWizardCategoryChips(side);
  updateWizardBodypicUI(side);
  if (typeof updateSummaryTicket === 'function') updateSummaryTicket();
}

function handleSideLocalPhotos(event, side) {
  const files = Array.from(event.target.files || []).filter(f => f.type.startsWith('image/'));
  event.target.value = '';
  processWizardLocalPhotos(side, files);
}

function processWizardLocalPhotos(side, files) {
  if (!files || files.length === 0) return;
  const st = wizardBpState[side];
  files.forEach(file => {
    st.localFiles.push({ url: URL.createObjectURL(file), name: file.name });
  });
  st.mode = 'local';
  renderWizardLocalThumbs(side);
  renderWizardCategoryChips(side);
  updateWizardBodypicUI(side);
  if (typeof updateSummaryTicket === 'function') updateSummaryTicket();
  if (typeof showToast === 'function') showToast(bpText('localWizAdded', files.length, side));
}

function renderWizardLocalThumbs(side) {
  const gridEl = document.getElementById(`wizBpThumbs${bpSideCap(side)}`);
  if (!gridEl) return;
  gridEl.innerHTML = '';
  wizardBpState[side].localFiles.forEach((item, idx) => {
    const wrap = document.createElement('div');
    wrap.className = 'bp-thumb-item';

    const img = document.createElement('img');
    img.src = item.url;
    img.alt = item.name;
    img.title = item.name;

    const del = document.createElement('button');
    del.className = 'bp-thumb-del';
    del.type = 'button';
    del.title = bpText('removeTitle');
    del.textContent = '✕';
    del.addEventListener('click', (e) => {
      e.stopPropagation();
      removeWizardLocalThumb(side, idx);
    });

    wrap.append(img, del);
    gridEl.appendChild(wrap);
  });
}

function removeWizardLocalThumb(side, idx) {
  const st = wizardBpState[side];
  const removed = st.localFiles.splice(idx, 1)[0];
  if (removed) safeRevokeObjectUrl(removed.url);
  if (st.localFiles.length === 0 && st.mode === 'local') st.mode = 'none';
  renderWizardLocalThumbs(side);
  updateWizardBodypicUI(side);
  if (typeof updateSummaryTicket === 'function') updateSummaryTicket();
}

function updateWizardBodypicUI(side) {
  const statusEl = document.getElementById(`wizBpStatus${bpSideCap(side)}`);
  if (!statusEl) return;
  const st = wizardBpState[side];
  if (st.mode === 'sheet') {
    const catLabel = st.category === 'ALL' ? bpText('allCat') : st.category;
    const count = getSheetUrlsForCategory(st.category).length;
    statusEl.innerText = bpText('wizSheet', catLabel, count);
    statusEl.style.color = '#9eff8d';
  } else if (st.mode === 'local' && st.localFiles.length > 0) {
    statusEl.innerText = bpText('wizLocal', st.localFiles.length);
    statusEl.style.color = '#6ee7b7';
  } else {
    statusEl.innerText = bpText('wizNone');
    statusEl.style.color = 'var(--text-secondary)';
  }
}

function getWizardBodypicSummaryLabel(side) {
  const st = wizardBpState[side];
  if (st.mode === 'sheet') return st.category === 'ALL' ? bpText('allCat') : st.category;
  if (st.mode === 'local' && st.localFiles.length > 0) return `PC (${st.localFiles.length})`;
  return bpIsEn() ? 'Empty' : 'Vacía';
}

function bindImageDropzone(el, onFiles) {
  if (!el || el.dataset.bpBound) return;
  el.dataset.bpBound = '1';

  ['dragenter', 'dragover'].forEach(evt => {
    el.addEventListener(evt, (e) => {
      e.preventDefault();
      e.stopPropagation();
      el.classList.add('dragover');
    });
  });
  ['dragleave', 'drop'].forEach(evt => {
    el.addEventListener(evt, (e) => {
      e.preventDefault();
      e.stopPropagation();
      el.classList.remove('dragover');
    });
  });
  el.addEventListener('drop', (e) => {
    const files = Array.from(e.dataTransfer.files || []).filter(f => f.type.startsWith('image/'));
    if (files.length > 0) onFiles(files);
    else if (typeof showToast === 'function') showToast(bpText('onlyImg'));
  });
}

function setupWizardBodypicDropzones() {
  bindImageDropzone(document.getElementById('wizBpDropLeft'), (files) => processWizardLocalPhotos('left', files));
  bindImageDropzone(document.getElementById('wizBpDropRight'), (files) => processWizardLocalPhotos('right', files));
}

function setupBodypicDropzone() {
  bindImageDropzone(document.getElementById('bpDropzone'), (files) => processModalLocalPhotos(files));
}

// --- MODAL DE BODYPICS (IZQ / DER) ---
function openBodypicsModal(side = 'left') {
  modalTargetSide = side === 'right' ? 'right' : 'left';
  const modal = document.getElementById('bodypicsModal');
  if (modal) modal.classList.add('open');
  switchBodypicsModalSide(modalTargetSide);
  setupBodypicDropzone();
  fetchBodypicsFromSheet(false);
}

function switchBodypicsModalSide(side) {
  modalTargetSide = side === 'right' ? 'right' : 'left';
  document.getElementById('bpTargetLeftBtn')?.classList.toggle('active', modalTargetSide === 'left');
  document.getElementById('bpTargetRightBtn')?.classList.toggle('active', modalTargetSide === 'right');

  const titleEl = document.getElementById('bpModalTitleText');
  if (titleEl) titleEl.innerText = modalTargetSide === 'right' ? bpText('modalRight') : bpText('modalLeft');

  modalSheetCategory = galleryState[modalTargetSide].mode === 'sheet'
    ? galleryState[modalTargetSide].category
    : 'ALL';

  const launchBtn = document.getElementById('launchLocalPhotosBtn');
  if (launchBtn && modalLocalFiles.length > 0) {
    launchBtn.innerText = bpText('useLocalBtn', modalLocalFiles.length, modalTargetSide);
  }
  renderSheetCategoryChips();
}

function handleModalLocalPhotos(event) {
  const files = Array.from(event.target.files || []).filter(f => f.type.startsWith('image/'));
  event.target.value = '';
  processModalLocalPhotos(files);
}

function processModalLocalPhotos(files) {
  if (!files || files.length === 0) return;
  const progressWrap = document.getElementById('localUploadProgress');
  const progressFill = document.getElementById('localUploadFill');
  const progressText = document.getElementById('localUploadText');

  if (progressWrap) progressWrap.style.display = 'block';
  let loaded = 0;

  files.forEach(file => {
    const url = URL.createObjectURL(file);
    modalLocalFiles.push({ url, name: file.name });
    loaded++;
    const pct = Math.round((loaded / files.length) * 100);
    if (progressFill) progressFill.style.width = pct + '%';
    if (progressText) progressText.innerText = bpText('loadingProg', loaded, files.length, pct);
  });

  renderModalLocalThumbnails();
  const launchBtn = document.getElementById('launchLocalPhotosBtn');
  if (launchBtn) {
    launchBtn.style.display = 'inline-flex';
    launchBtn.innerText = bpText('useLocalBtn', modalLocalFiles.length, modalTargetSide);
  }
}

function renderModalLocalThumbnails() {
  const gridEl = document.getElementById('localThumbsGrid');
  if (!gridEl) return;
  gridEl.innerHTML = '';
  modalLocalFiles.forEach((item, idx) => {
    const wrap = document.createElement('div');
    wrap.className = 'bp-thumb-item';

    const img = document.createElement('img');
    img.src = item.url;
    img.alt = item.name;
    img.title = item.name;

    const del = document.createElement('button');
    del.className = 'bp-thumb-del';
    del.type = 'button';
    del.title = bpText('removeTitle');
    del.textContent = '✕';
    del.addEventListener('click', () => removeModalLocalThumb(idx));

    wrap.append(img, del);
    gridEl.appendChild(wrap);
  });
}

function removeModalLocalThumb(idx) {
  const removed = modalLocalFiles.splice(idx, 1)[0];
  if (removed) safeRevokeObjectUrl(removed.url);
  renderModalLocalThumbnails();
  const launchBtn = document.getElementById('launchLocalPhotosBtn');
  if (launchBtn) {
    if (modalLocalFiles.length === 0) launchBtn.style.display = 'none';
    else launchBtn.innerText = bpText('useLocalBtn', modalLocalFiles.length, modalTargetSide);
  }
}

function launchLocalPreviewPhotosForModalSide() {
  if (modalLocalFiles.length === 0) return;
  const blobUrls = shuffleArray(modalLocalFiles.map(f => f.url));
  applyGallerySide(modalTargetSide, {
    mode: 'local',
    category: 'PC',
    photos: blobUrls
  });
  if (typeof closeModal === 'function') closeModal('bodypicsModal');
  if (typeof showToast === 'function') showToast(bpText('localLoaded', blobUrls.length, modalTargetSide));
}

async function triggerSheetForModalSide() {
  await fetchBodypicsFromSheet(true);
  if (cachedBoutinelaUrls.length === 0) {
    if (typeof showToast === 'function') showToast(bpText('noUrls'));
    return;
  }
  triggerSheetCategoryOnSide(modalTargetSide, modalSheetCategory, false);
  if (typeof closeModal === 'function') closeModal('bodypicsModal');
}

function triggerSheetCategoryOnSide(side, catName = 'ALL', silent = false) {
  const urls = getSheetUrlsForCategory(catName);
  if (urls.length === 0) {
    if (!silent && typeof showToast === 'function') showToast(bpText('noUrls'));
    return false;
  }
  applyGallerySide(side, {
    mode: 'sheet',
    category: catName,
    photos: shuffleArray(urls)
  });
  if (!silent && typeof showToast === 'function') {
    const label = catName === 'ALL' ? bpText('allCat') : catName;
    showToast(bpText('loadedToast', urls.length, label, side));
  }
  return true;
}

// --- APLICAR CONFIGURACIÓN AL INICIAR SESIÓN ---
async function applyWizardBodypicsToLive(hasLeft, hasRight) {
  const applyOne = async (side, needed) => {
    if (!needed) {
      closeBodypicSidebar(side);
      return;
    }
    closeBodypicSidebar(side);
    const w = wizardBpState[side];
    if (w.mode === 'sheet') {
      if (Object.keys(sheetCategories).length === 0) await fetchBodypicsFromSheet(false);
      const ok = triggerSheetCategoryOnSide(side, w.category, true);
      if (!ok) openBodypicSidebar(side);
    } else if (w.mode === 'local' && w.localFiles.length > 0) {
      applyGallerySide(side, {
        mode: 'local',
        category: 'PC',
        photos: shuffleArray(w.localFiles.map(f => f.url))
      });
    } else {
      // Mantiene el panel visible en la grilla elegida para añadir fotos con "+ Fotos"
      openBodypicSidebar(side);
      resetCarouselDisplay(side);
    }
  };

  await applyOne('left', hasLeft);
  await applyOne('right', hasRight);
}

// --- SIDEBARS Y CARRUSELES INDEPENDIENTES ---
function applyGallerySide(side, { mode, category, photos }) {
  const st = galleryState[side];
  const oldPhotos = st.photos.slice();
  st.mode = mode;
  st.category = category || 'ALL';
  st.photos = photos || [];
  st.index = 0;
  oldPhotos.forEach(u => safeRevokeObjectUrl(u));
  openBodypicSidebar(side);
  renderCurrentCarouselPhoto(side, 1);
  startCarouselTimer(side);
  if (typeof scheduleAutosave === 'function') scheduleAutosave();
}

function isSidebarActive(side) {
  const sb = document.getElementById(`bodypicSidebar${bpSideCap(side)}`);
  return !!(sb && sb.classList.contains('active'));
}

function syncDualSidebarLayout() {
  const leftActive = isSidebarActive('left');
  const rightActive = isSidebarActive('right');
  const ws = document.getElementById('workspaceRow');
  if (ws) ws.classList.toggle('dual-bp', leftActive && rightActive);

  document.getElementById('toolbarBodypicsLeftBtn')?.classList.toggle('btn-bp-active', leftActive);
  document.getElementById('toolbarBodypicsRightBtn')?.classList.toggle('btn-bp-active', rightActive);
}

function openBodypicSidebar(side) {
  const sb = document.getElementById(`bodypicSidebar${bpSideCap(side)}`);
  if (!sb) return;
  sb.classList.add('active');
  sb.classList.remove('minimized');
  syncDualSidebarLayout();
}

function toggleMinimizeSidebar(side) {
  const sb = document.getElementById(`bodypicSidebar${bpSideCap(side)}`);
  if (sb) sb.classList.toggle('minimized');
  startCarouselTimer(side);
}

function closeBodypicSidebar(side) {
  const sb = document.getElementById(`bodypicSidebar${bpSideCap(side)}`);
  if (sb) sb.classList.remove('active', 'minimized');
  const st = galleryState[side];
  const oldPhotos = st.photos.slice();
  clearInterval(st.timer);
  st.timer = null;
  st.mode = 'none';
  st.photos = [];
  st.index = 0;
  oldPhotos.forEach(u => safeRevokeObjectUrl(u));
  resetCarouselDisplay(side);
  syncDualSidebarLayout();
  if (typeof scheduleAutosave === 'function') scheduleAutosave();
}

function resetCarouselDisplay(side) {
  galleryState[side].pendingImage = null;
  const cap = bpSideCap(side);
  const mainImg = document.getElementById(`carouselMainImg${cap}`);
  const bgImg = document.getElementById(`carouselBgBlur${cap}`);
  const badge = document.getElementById(`carouselCounterBadge${cap}`);
  if (mainImg) { mainImg.removeAttribute('src'); mainImg.style.opacity = '0'; }
  if (bgImg) { bgImg.removeAttribute('src'); bgImg.style.opacity = '0'; }
  if (badge) badge.innerText = '0 / 0';
}

function renderCurrentCarouselPhoto(side, direction = 1) {
  const st = galleryState[side];
  const cap = bpSideCap(side);
  if (!st || st.photos.length === 0) {
    resetCarouselDisplay(side);
    return;
  }

  st.index = (st.index + st.photos.length) % st.photos.length;
  const url = st.photos[st.index];
  const mainImg = document.getElementById(`carouselMainImg${cap}`);
  const bgImg = document.getElementById(`carouselBgBlur${cap}`);
  const badge = document.getElementById(`carouselCounterBadge${cap}`);

  const preloader = new Image();
  preloader.decoding = 'async';
  st.pendingImage = preloader;
  preloader.onload = () => {
    if (st.pendingImage !== preloader || st.photos[st.index] !== url) return;
    st.pendingImage = null;
    if (mainImg) { mainImg.src = url; mainImg.style.opacity = '1'; }
    if (bgImg) { bgImg.src = url; bgImg.style.opacity = '1'; }
    const label = st.mode === 'sheet'
      ? (st.category === 'ALL' ? 'SHEET' : st.category.toUpperCase())
      : 'PC';
    if (badge) badge.innerText = `${st.index + 1}/${st.photos.length} • ${label}`;
  };
  preloader.onerror = () => {
    if (st.pendingImage !== preloader) return;
    st.pendingImage = null;
    const badIdx = st.photos.indexOf(url);
    if (badIdx === -1) return;
    st.photos.splice(badIdx, 1);
    if (st.photos.length < 2) startCarouselTimer(side);
    safeRevokeObjectUrl(url);
    if (st.photos.length === 0) {
      resetCarouselDisplay(side);
      return;
    }
    if (direction === -1) {
      st.index = (st.index - 1 + st.photos.length) % st.photos.length;
    } else if (st.index >= st.photos.length) {
      st.index = 0;
    }
    renderCurrentCarouselPhoto(side, direction);
  };
  preloader.src = url;
}

function nextCarouselPhoto(side) {
  if (!side) {
    if (isSidebarActive('left')) nextCarouselPhoto('left');
    if (isSidebarActive('right')) nextCarouselPhoto('right');
    return;
  }
  const st = galleryState[side];
  if (!st || !st.photos.length) return;
  st.index = (st.index + 1) % st.photos.length;
  renderCurrentCarouselPhoto(side, 1);
  if (st.playing) startCarouselTimer(side);
}

function prevCarouselPhoto(side) {
  if (!side) {
    if (isSidebarActive('left')) prevCarouselPhoto('left');
    if (isSidebarActive('right')) prevCarouselPhoto('right');
    return;
  }
  const st = galleryState[side];
  if (!st || !st.photos.length) return;
  st.index = (st.index - 1 + st.photos.length) % st.photos.length;
  renderCurrentCarouselPhoto(side, -1);
  if (st.playing) startCarouselTimer(side);
}

function startCarouselTimer(side) {
  const st = galleryState[side];
  clearInterval(st.timer);
  st.timer = null;
  if (!st.playing || st.photos.length < 2 || document.hidden ||
      document.getElementById('bodypicSidebar'+bpSideCap(side))?.classList.contains('minimized')) return;
  st.timer = setInterval(() => {
    if (!panicActive && !isLaunchingSession) {
      st.index = (st.index + 1) % st.photos.length;
      renderCurrentCarouselPhoto(side, 1);
    }
  }, st.speedSec * 1000);
}

function toggleCarouselPlay(side) {
  const st = galleryState[side];
  st.playing = !st.playing;
  const btn = document.getElementById(`carouselPlayBtn${bpSideCap(side)}`);
  if (btn) {
    btn.innerText = st.playing ? '⏸' : '▶';
    btn.classList.toggle('active', st.playing);
  }
  if (st.playing) startCarouselTimer(side);
  else {
    clearInterval(st.timer);
    st.timer = null;
  }
}

function cycleCarouselSpeed(side) {
  const st = galleryState[side];
  const speeds = [3, 5, 8, 12];
  st.speedSec = speeds[(speeds.indexOf(st.speedSec) + 1) % speeds.length];
  const btn = document.getElementById(`carouselSpeedBtn${bpSideCap(side)}`);
  if (btn) btn.innerText = st.speedSec + 's';
  if (st.playing) startCarouselTimer(side);
}

// --- EXPORTACIÓN DE ESTADO PARA GUARDAR PRESETS ---
function getLiveBodypicPresetConfig(side) {
  const st = galleryState[side];
  if (!isSidebarActive(side)) return { active: false, mode: 'none', category: 'ALL' };
  return {
    active: true,
    mode: st.mode === 'sheet' ? 'sheet' : 'none',
    category: st.category || 'ALL'
  };
}

function getWizardBodypicPresetConfig(side, gridIncludesSide) {
  if (!gridIncludesSide) return { active: false, mode: 'none', category: 'ALL' };
  const w = wizardBpState[side];
  return {
    active: true,
    mode: w.mode === 'sheet' ? 'sheet' : 'none',
    category: w.category || 'ALL'
  };
}

document.addEventListener('visibilitychange', () => {
  for (const side of ['left', 'right']) startCarouselTimer(side);
});
