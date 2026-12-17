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

// Parser CSV compatible con comillas y saltos de línea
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

async function fetchBodypicsFromSheet(forceRefresh = false) {
  const statusEl = document.getElementById('sheetDbStatus');
  if (!forceRefresh && Object.keys(sheetCategories).length > 0) return sheetCategories;

  if (statusEl) statusEl.innerText = currentLang === 'en' ? 'Syncing database...' : 'Sincronizando base de datos...';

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

    if (statusEl) {
      statusEl.innerHTML = `<span style="color:#6ee7b7; font-weight:700;">✔ ${totalCount} fotos en ${Object.keys(categories).length} categorías listas</span>`;
    }
    return categories;
  } catch (err) {
    console.error('Error cargando Sheet CSV:', err);
    if (statusEl) {
      statusEl.innerHTML = `<span style="color:#fca5a5;">Error al conectar con Google Sheets. Verifica que siga publicado como web.</span>`;
    }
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
  let html = `<button class="bp-cat-chip ${activeSheetCategory === 'ALL' ? 'active' : ''}" onclick="selectSheetCategory('ALL')">Todas (${total})</button>`;
  catNames.forEach(name => {
    const safeName = name.replace(/'/g, "\\'");
    html += `<button class="bp-cat-chip ${activeSheetCategory === name ? 'active' : ''}" onclick="selectSheetCategory('${safeName}')">${name} (${sheetCategories[name].length})</button>`;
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
    showToast(`Cargadas ${urls.length} fotos (${catName === 'ALL' ? 'Todas' : catName})`);
  }
}

function updateBoutinelaCacheUI() {
  const count = cachedBoutinelaUrls.length;
  const badge = document.getElementById('boutinelaCacheBadge');
  if (badge) badge.innerText = count > 0 ? `${count} fotos` : 'Online';
}

async function loadBoutinelaUrlsFromDB() {
  await fetchBodypicsFromSheet(false);
  return cachedBoutinelaUrls;
}

async function triggerBoutinelasRandom() {
  await fetchBodypicsFromSheet(true);
  if (cachedBoutinelaUrls.length === 0) {
    showToast('No se encontraron URLs de imágenes en tu Google Sheet');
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
    if (progressText) progressText.innerText = `Cargando ${loaded} / ${files.length} (${pct}%)`;
  });

  renderLocalThumbnails();
  const launchBtn = document.getElementById('launchLocalPhotosBtn');
  if (launchBtn) {
    launchBtn.style.display = 'inline-flex';
    launchBtn.innerText = `▶ Usar estas ${localPreviewFiles.length} fotos en el carrusel`;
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
      <button class="bp-thumb-del" onclick="removeLocalThumb(${idx})" title="Quitar">✕</button>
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
    else launchBtn.innerText = `▶ Usar estas ${localPreviewFiles.length} fotos en el carrusel`;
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
  showToast(`${blobUrls.length} bodypics locales cargadas`);
}

function setupBodypicDropzone() {
  const zone = document.getElementById('bpDropzone');
  if (!zone || zone.dataset.bound) return;
  zone.dataset.bound = '1';

  ['dragenter', 'dragover'].forEach(evt => {
    zone.addEventListener(evt, (e) => {
      e.preventDefault();
      e.stopPropagation();
      zone.classList.add('dragover');
    });
  });
  ['dragleave', 'drop'].forEach(evt => {
    zone.addEventListener(evt, (e) => {
      e.preventDefault();
      e.stopPropagation();
      zone.classList.remove('dragover');
    });
  });
  zone.addEventListener('drop', (e) => {
    const files = Array.from(e.dataTransfer.files || []).filter(f => f.type.startsWith('image/'));
    if (files.length > 0) processLocalPhotoFiles(files);
    else showToast('Arrastra solo archivos de imagen (.jpg, .png, .webp, .gif)');
  });
}

// --- CARRUSEL ---
function openBodypicSidebar() {
  const sb = document.getElementById('bodypicSidebar');
  sb.classList.add('active');
  sb.classList.remove('minimized');
  document.getElementById('toolbarBodypicsBtn').classList.add('btn-active');
}
function toggleMinimizeSidebar() {
  document.getElementById('bodypicSidebar').classList.toggle('minimized');
}
function closeBodypicSidebar() {
  document.getElementById('bodypicSidebar').classList.remove('active', 'minimized');
  bodypicMode = 'none';
  carouselPhotos = [];
  clearInterval(carouselSlideTimer);
  document.getElementById('toolbarBodypicsBtn').classList.remove('btn-active');
}
function renderCurrentCarouselPhoto() {
  if (carouselPhotos.length === 0) return;
  const url = carouselPhotos[carouselIndex];
  const mainImg = document.getElementById('carouselMainImg');
  mainImg.onerror = () => {
    // Si una URL bloquea hotlinking (ej: lookaside.instagram), salta a la siguiente
    if (carouselPhotos.length > 1) {
      carouselIndex = (carouselIndex + 1) % carouselPhotos.length;
      renderCurrentCarouselPhoto();
    }
  };
  mainImg.style.opacity = 0.25;
  mainImg.src = url;
  document.getElementById('carouselBgBlur').src = url;
  requestAnimationFrame(() => { mainImg.style.opacity = 1; });
  const label = bodypicMode === 'boutinela'
    ? (activeSheetCategory === 'ALL' ? 'SHEET' : activeSheetCategory.toUpperCase())
    : 'PC';
  document.getElementById('carouselCounterBadge').innerText = `${carouselIndex + 1}/${carouselPhotos.length} • ${label}`;
}
function nextCarouselPhoto() {
  if (!carouselPhotos.length) return;
  carouselIndex = (carouselIndex + 1) % carouselPhotos.length;
  renderCurrentCarouselPhoto();
  if (carouselPlaying) startCarouselTimer();
}
function prevCarouselPhoto() {
  if (!carouselPhotos.length) return;
  carouselIndex = (carouselIndex - 1 + carouselPhotos.length) % carouselPhotos.length;
  renderCurrentCarouselPhoto();
  if (carouselPlaying) startCarouselTimer();
}
function startCarouselTimer() {
  clearInterval(carouselSlideTimer);
  if (!carouselPlaying || carouselPhotos.length < 2) return;
  carouselSlideTimer = setInterval(() => {
    if (!panicActive) {
      carouselIndex = (carouselIndex + 1) % carouselPhotos.length;
      renderCurrentCarouselPhoto();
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
  setupBodypicDropzone();
  fetchBodypicsFromSheet(false);
}
