const BODYPICS_SHEET_CSV_URL =
  'https://docs.google.com/spreadsheets/d/e/2PACX-1vShTtTtDpMYbnYYQqieVlkaxa9dQzMT2s0ipyfHvc4R-7ZLQxdYU6dKhMmn-W2PKogMDG2P4W9tVciG/pub?output=csv';

let sheetCategories = {}; // { "Categoria": ["url1", "url2", ...] }
let activeSheetCategory = 'ALL';
let localPreviewFiles = []; // [{ url, name }]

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

// Textos bilingües exclusivos del modal de Bodypics
function bpText(key, a, b) {
  const es = {
    syncing: 'Sincronizando base de datos...',
    ready: (t, c) => `<span style="color:#6ee7b7; font-weight:700;">✔ ${t} fotos en ${c} categorías listas</span>`,
    err: `<span style="color:#fca5a5;">Error al conectar con Google Sheets. Verifica que siga publicado.</span>`,
    allCat: 'TODAS',
    photosCount: (n) => `${n} foto${n === 1 ? '' : 's'}`,
    loadedToast: (n, name) => `Cargadas ${n} fotos (${name})`,
    noUrls: 'No se encontraron URLs de imágenes en tu Google Sheet',
    loadingProg: (l, t, p) => `Cargando ${l} / ${t} (${p}%)`,
    useLocalBtn: (n) => `▶ Usar estas ${n} fotos en el carrusel`,
    onlyImg: 'Arrastra solo archivos de imagen (.jpg, .png, .webp, .gif)',
    localLoaded: (n) => `${n} bodypics locales cargadas`,
    removeTitle: 'Quitar',
    online: 'Online'
  };
  const en = {
    syncing: 'Syncing database...',
    ready: (t, c) => `<span style="color:#6ee7b7; font-weight:700;">✔ ${t} photos across ${c} categories ready</span>`,
    err: `<span style="color:#fca5a5;">Error connecting to Google Sheets. Check publish settings.</span>`,
    allCat: 'ALL',
    photosCount: (n) => `${n} photo${n === 1 ? '' : 's'}`,
    loadedToast: (n, name) => `Loaded ${n} photos (${name})`,
    noUrls: 'No image URLs found in your Google Sheet',
    loadingProg: (l, t, p) => `Loading ${l} / ${t} (${p}%)`,
    useLocalBtn: (n) => `▶ Use these ${n} photos in carousel`,
    onlyImg: 'Drop image files only (.jpg, .png, .webp, .gif)',
    localLoaded: (n) => `${n} local bodypics loaded`,
    removeTitle: 'Remove',
    online: 'Online'
  };
  const dict = currentLang === 'en' ? en : es;
  const val = dict[key];
  return typeof val === 'function' ? val(a, b) : (val || key);
}

function applyBodypicsModalLanguage() {
  const isEn = currentLang === 'en';
  const setText = (id, text) => { const el = document.getElementById(id); if (el) el.innerText = text; };
  setText('bpOnlineTitle', isEn ? '🔥 Online Database (Google Sheet)' : '🔥 Base de Datos Online (Google Sheet)');
  setText('bpRefreshBtn', isEn ? '↻ Refresh' : '↻ Actualizar');
  setText('bpLocalTitle', isEn ? '📁 Photos from my Computer' : '📁 Fotos desde mi Computador');
  setText('bpDropTitle', isEn ? 'Drag & drop photos here or click to browse' : 'Arrastra tus fotos aquí o haz clic para buscar');
  setText('bpDropSub', isEn ? 'Supports JPG, PNG, WEBP, GIF (multiple files)' : 'Soporta JPG, PNG, WEBP, GIF (múltiples archivos)');
  const launchBtn = document.getElementById('launchLocalPhotosBtn');
  if (launchBtn && localPreviewFiles.length > 0) {
    launchBtn.innerText = bpText('useLocalBtn', localPreviewFiles.length);
  }
}

async function fetchBodypicsFromSheet(forceRefresh = false) {
  applyBodypicsModalLanguage();
  const statusEl = document.getElementById('sheetDbStatus');
  if (!forceRefresh && Object.keys(sheetCategories).length > 0) {
    renderSheetCategoryChips();
    return sheetCategories;
  }

  if (statusEl) statusEl.innerText = bpText('syncing');

  try {
    const url = BODYPICS_SHEET_CSV_URL + '&t=' + Date.now();
    const res = await fetch(url);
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

    sheetCategories = categories;
    cachedBoutinelaUrls = Object.values(categories).flat();
    renderSheetCategoryChips();
    updateBoutinelaCacheUI();

    if (statusEl) statusEl.innerHTML = bpText('ready', totalCount, Object.keys(categories).length);
    return categories;
  } catch (err) {
    console.error('Error cargando Sheet CSV:', err);
    if (statusEl) statusEl.innerHTML = bpText('err');
    return {};
  }
}

function renderSheetCategoryChips() {
  const container = document.getElementById('sheetCategoryChips');
  if (!container) return;
  const catNames = Object.keys(sheetCategories);
  if (catNames.length === 0) {
    container.innerHTML = '';
    return;
  }

  const total = cachedBoutinelaUrls.length;
  const allThumb = cachedBoutinelaUrls[0] || '';

  let html = `
    <div class="bp-cat-card ${activeSheetCategory === 'ALL' ? 'active' : ''}" onclick="selectSheetCategory('ALL')">
      <img src="${allThumb}" alt="ALL" loading="lazy" onerror="this.style.opacity=0.15">
      <div class="bp-cat-card-overlay">
        <div class="bp-cat-card-name">${bpText('allCat')}</div>
        <div class="bp-cat-card-count">${bpText('photosCount', total)}</div>
      </div>
    </div>
  `;

  catNames.forEach(name => {
    const urls = sheetCategories[name];
    const thumb = urls[0] || '';
    const safeName = name.replace(/'/g, "\\'");
    html += `
      <div class="bp-cat-card ${activeSheetCategory === name ? 'active' : ''}" onclick="selectSheetCategory('${safeName}')">
        <img src="${thumb}" alt="${name}" loading="lazy" onerror="this.style.opacity=0.15">
        <div class="bp-cat-card-overlay">
          <div class="bp-cat-card-name">${name}</div>
          <div class="bp-cat-card-count">${bpText('photosCount', urls.length)}</div>
        </div>
      </div>
    `;
  });

  container.innerHTML = html;
}

function selectSheetCategory(catName) {
  activeSheetCategory = catName;
  renderSheetCategoryChips();
  const urls = catName === 'ALL' ? Object.values(sheetCategories).flat() : (sheetCategories[catName] || []);
  if (urls.length > 0) {
    bodypicMode = 'boutinela';
    carouselPhotos = shuffleArray(urls);
    carouselIndex = 0;
    openBodypicSidebar();
    renderCurrentCarouselPhoto();
    startCarouselTimer();
    const label = catName === 'ALL' ? bpText('allCat') : catName;
    showToast(bpText('loadedToast', urls.length, label));
  }
}

function updateBoutinelaCacheUI() {
  const count = cachedBoutinelaUrls.length;
  const badge = document.getElementById('boutinelaCacheBadge');
  if (badge) badge.innerText = count > 0 ? bpText('photosCount', count) : bpText('online');
}

async function loadBoutinelaUrlsFromDB() {
  await fetchBodypicsFromSheet(false);
  return cachedBoutinelaUrls;
}

async function triggerBoutinelasRandom() {
  await fetchBodypicsFromSheet(true);
  if (cachedBoutinelaUrls.length === 0) {
    showToast(bpText('noUrls'));
    return;
  }
  selectSheetCategory(activeSheetCategory);
  closeModal('bodypicsModal');
}

// --- DRAG & DROP + MINIATURAS LOCALES ---
function handleLocalPhotos(event) {
  const files = Array.from(event.target.files || []).filter(f => f.type.startsWith('image/'));
  event.target.value = '';
  processLocalPhotoFiles(files);
}

function processLocalPhotoFiles(files) {
  if (!files || files.length === 0) return;
  const progressWrap = document.getElementById('localUploadProgress');
  const progressFill = document.getElementById('localUploadFill');
  const progressText = document.getElementById('localUploadText');

  if (progressWrap) progressWrap.style.display = 'block';
  let loaded = 0;

  files.forEach(file => {
    const url = URL.createObjectURL(file);
    localPreviewFiles.push({ url, name: file.name });
    loaded++;
    const pct = Math.round((loaded / files.length) * 100);
    if (progressFill) progressFill.style.width = pct + '%';
    if (progressText) progressText.innerText = bpText('loadingProg', loaded, files.length, pct);
  });

  renderLocalThumbnails();
  const launchBtn = document.getElementById('launchLocalPhotosBtn');
  if (launchBtn) {
    launchBtn.style.display = 'inline-flex';
    launchBtn.innerText = bpText('useLocalBtn', localPreviewFiles.length);
  }
}

function renderLocalThumbnails() {
  const grid = document.getElementById('localThumbsGrid');
  if (!grid) return;
  grid.innerHTML = '';
  localPreviewFiles.forEach((item, idx) => {
    const wrap = document.createElement('div');
    wrap.className = 'bp-thumb-item';
    wrap.innerHTML = `
      <img src="${item.url}" alt="${item.name}" title="${item.name}">
      <button class="bp-thumb-del" onclick="removeLocalThumb(${idx})" title="${bpText('removeTitle')}">✕</button>
    `;
    grid.appendChild(wrap);
  });
}

function removeLocalThumb(idx) {
  const removed = localPreviewFiles.splice(idx, 1)[0];
  if (removed) URL.revokeObjectURL(removed.url);
  renderLocalThumbnails();
  const launchBtn = document.getElementById('launchLocalPhotosBtn');
  if (launchBtn) {
    if (localPreviewFiles.length === 0) launchBtn.style.display = 'none';
    else launchBtn.innerText = bpText('useLocalBtn', localPreviewFiles.length);
  }
}

function launchLocalPreviewPhotos() {
  if (localPreviewFiles.length === 0) return;
  const blobUrls = shuffleArray(localPreviewFiles.map(f => f.url));
  if (document.getElementById('assistantModal').classList.contains('open')) {
    presetBodypicMode = 'local';
    presetLocalPhotos = blobUrls;
    updatePresetBodypicUI();
    closeModal('bodypicsModal');
    return;
  }
  bodypicMode = 'local';
  carouselPhotos = blobUrls;
  carouselIndex = 0;
  openBodypicSidebar();
  renderCurrentCarouselPhoto();
  startCarouselTimer();
  closeModal('bodypicsModal');
  showToast(bpText('localLoaded', blobUrls.length));
}

function setupBodypicDropzone() {
  const zone = document.getElementById('bpDropzone');
  if (!zone || zone.dataset.bound) return;
  zone.dataset.bound = '1';

  ['dragenter', 'dragover'].forEach(evt => {
    zone.addEventListener(evt, (e) => {
      e.preventDefault(); e.stopPropagation(); zone.classList.add('dragover');
    });
  });
  ['dragleave', 'drop'].forEach(evt => {
    zone.addEventListener(evt, (e) => {
      e.preventDefault(); e.stopPropagation(); zone.classList.remove('dragover');
    });
  });
  zone.addEventListener('drop', (e) => {
    const files = Array.from(e.dataTransfer.files || []).filter(f => f.type.startsWith('image/'));
    if (files.length > 0) processLocalPhotoFiles(files);
    else showToast(bpText('onlyImg'));
  });
}

// --- CARRUSEL CON PRECARGA Y LIMPIEZA DE FOTOS ROTAS ---
function openBodypicSidebar() {
  const sb = document.getElementById('bodypicSidebar');
  sb.classList.add('active'); sb.classList.remove('minimized');
  document.getElementById('toolbarBodypicsBtn').classList.add('btn-active');
}
function toggleMinimizeSidebar() {
  document.getElementById('bodypicSidebar').classList.toggle('minimized');
}
function closeBodypicSidebar() {
  document.getElementById('bodypicSidebar').classList.remove('active', 'minimized');
  bodypicMode = 'none'; carouselPhotos = []; clearInterval(carouselSlideTimer);
  document.getElementById('toolbarBodypicsBtn').classList.remove('btn-active');
}

function renderCurrentCarouselPhoto(direction = 1) {
  if (carouselPhotos.length === 0) return;
  carouselIndex = (carouselIndex + carouselPhotos.length) % carouselPhotos.length;
  const url = carouselPhotos[carouselIndex];

  const mainImg = document.getElementById('carouselMainImg');
  const bgImg = document.getElementById('carouselBgBlur');

  // Precargamos en segundo plano para evitar pantallazos negros
  const preloader = new Image();
  preloader.onload = () => {
    // Si la foto ya cambió mientras cargaba, ignorar
    if (carouselPhotos[carouselIndex] !== url) return;
    mainImg.src = url;
    bgImg.src = url;
    mainImg.style.opacity = 1;
    const label = bodypicMode === 'boutinela'
      ? (activeSheetCategory === 'ALL' ? 'SHEET' : activeSheetCategory.toUpperCase())
      : 'PC';
    document.getElementById('carouselCounterBadge').innerText = `${carouselIndex + 1}/${carouselPhotos.length} • ${label}`;
  };
  preloader.onerror = () => {
    // Eliminamos la URL rota del carrusel para que nunca bloquee el botón de retroceder
    const badIdx = carouselPhotos.indexOf(url);
    if (badIdx !== -1) carouselPhotos.splice(badIdx, 1);
    if (carouselPhotos.length === 0) return;
    if (direction === -1) {
      carouselIndex = (carouselIndex - 1 + carouselPhotos.length) % carouselPhotos.length;
    } else if (carouselIndex >= carouselPhotos.length) {
      carouselIndex = 0;
    }
    renderCurrentCarouselPhoto(direction);
  };
  preloader.src = url;
}

function nextCarouselPhoto() {
  if (!carouselPhotos.length) return;
  carouselIndex = (carouselIndex + 1) % carouselPhotos.length;
  renderCurrentCarouselPhoto(1);
  if (carouselPlaying) startCarouselTimer();
}
function prevCarouselPhoto() {
  if (!carouselPhotos.length) return;
  carouselIndex = (carouselIndex - 1 + carouselPhotos.length) % carouselPhotos.length;
  renderCurrentCarouselPhoto(-1);
  if (carouselPlaying) startCarouselTimer();
}
function startCarouselTimer() {
  clearInterval(carouselSlideTimer);
  if (!carouselPlaying || carouselPhotos.length < 2) return;
  carouselSlideTimer = setInterval(() => {
    if (!panicActive) {
      carouselIndex = (carouselIndex + 1) % carouselPhotos.length;
      renderCurrentCarouselPhoto(1);
    }
  }, carouselSlideSec * 1000);
}
function toggleCarouselPlay() {
  carouselPlaying = !carouselPlaying;
  const btn = document.getElementById('carouselPlayBtn');
  btn.innerText = carouselPlaying ? '⏸' : '▶';
  btn.classList.toggle('active', carouselPlaying);
  if (carouselPlaying) startCarouselTimer();
  else clearInterval(carouselSlideTimer);
}
function cycleCarouselSpeed() {
  const speeds = [3, 5, 8, 12];
  carouselSlideSec = speeds[(speeds.indexOf(carouselSlideSec) + 1) % speeds.length];
  document.getElementById('carouselSpeedBtn').innerText = carouselSlideSec + 's';
  if (carouselPlaying) startCarouselTimer();
}
function openBodypicsModal() {
  document.getElementById('bodypicsModal').classList.add('open');
  applyBodypicsModalLanguage();
  setupBodypicDropzone();
  fetchBodypicsFromSheet(false);
}
