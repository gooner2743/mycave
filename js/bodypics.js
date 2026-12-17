function openBoutinelaDB() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open('GooncaveMediaDB', 1);
    req.onupgradeneeded = (e) => {
      const db = e.target.result;
      if (!db.objectStoreNames.contains('boutinela_blobs')) {
        db.createObjectStore('boutinela_blobs', { keyPath: 'id', autoIncrement: true });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function saveBoutinelaBlobsToDB(blobs) {
  const db = await openBoutinelaDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction('boutinela_blobs', 'readwrite');
    const store = tx.objectStore('boutinela_blobs');
    store.clear();
    blobs.forEach(blob => store.add({ blob }));
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

async function loadBoutinelaUrlsFromDB() {
  if (cachedBoutinelaUrls.length > 0) return cachedBoutinelaUrls;
  try {
    const db = await openBoutinelaDB();
    return new Promise((resolve) => {
      const tx = db.transaction('boutinela_blobs', 'readonly');
      const store = tx.objectStore('boutinela_blobs');
      const req = store.getAll();
      req.onsuccess = () => {
        const records = req.result || [];
        cachedBoutinelaUrls = records.map(r => URL.createObjectURL(r.blob));
        updateBoutinelaCacheUI();
        resolve(cachedBoutinelaUrls);
      };
      req.onerror = () => resolve([]);
    });
  } catch { return []; }
}

function updateBoutinelaCacheUI() {
  const count = cachedBoutinelaUrls.length;
  const badge = document.getElementById('boutinelaCacheBadge');
  const status = document.getElementById('boutinelaCacheStatus');
  if (badge) badge.innerText = count > 0 ? t('cacheBadgeReady')(count) : t('cacheBadgeEmpty');
  if (status) status.innerHTML = count > 0 ? t('cacheStatusReady')(count) : t('cacheStatusEmpty');
}

function shuffleArray(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

async function handleBoutinelaXlsxUpload(event) {
  const file = event.target.files[0];
  event.target.value = '';
  if (!file) return;
  showToast(currentLang === 'en' ? 'Extracting photos from All Models...' : 'Extrayendo fotos de All Models...');
  try {
    const arrayBuffer = await file.arrayBuffer();
    const zip = await JSZip.loadAsync(arrayBuffer);
    const parser = new DOMParser();
    const mediaPaths = Object.keys(zip.files)
      .filter(name => /^xl\/media\/.+\.(png|jpe?g|gif|webp)$/i.test(name))
      .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));

    let targetMediaList = [];
    try {
      const wbXml = await zip.file('xl/workbook.xml')?.async('text');
      const wbRelsXml = await zip.file('xl/_rels/workbook.xml.rels')?.async('text');
      if (wbXml && wbRelsXml) {
        const wbDoc = parser.parseFromString(wbXml, 'application/xml');
        const relsDoc = parser.parseFromString(wbRelsXml, 'application/xml');
        const sheets = Array.from(wbDoc.querySelectorAll('sheet'));
        const targetSheet = sheets.find(s => /all\s*models/i.test(s.getAttribute('name') || '')) || sheets[1];
        if (targetSheet) {
          const rId = targetSheet.getAttribute('r:id');
          const relNode = Array.from(relsDoc.querySelectorAll('Relationship')).find(r => r.getAttribute('Id') === rId);
          const sheetTarget = relNode?.getAttribute('Target')?.replace(/^\/?xl\//, '');
          const sheetPath = sheetTarget ? `xl/${sheetTarget}` : 'xl/worksheets/sheet2.xml';
          const sheetXml = await zip.file(sheetPath)?.async('text');
          const rdrichXml = await zip.file('xl/richData/rdrichvalue.xml')?.async('text');
          const richRelXml = await zip.file('xl/richData/richValueRel.xml')?.async('text');
          const richRelRelsXml = await zip.file('xl/richData/_rels/richValueRel.xml.rels')?.async('text');
          if (sheetXml && rdrichXml && richRelXml && richRelRelsXml) {
            const sDoc = parser.parseFromString(sheetXml, 'application/xml');
            const rvDoc = parser.parseFromString(rdrichXml, 'application/xml');
            const rRelDoc = parser.parseFromString(richRelXml, 'application/xml');
            const rRelsDoc = parser.parseFromString(richRelRelsXml, 'application/xml');
            const rIdToMedia = {};
            Array.from(rRelsDoc.querySelectorAll('Relationship')).forEach(r => {
              rIdToMedia[r.getAttribute('Id')] = 'xl/' + (r.getAttribute('Target') || '').replace(/^\.\.\//, '');
            });
            const relList = Array.from(rRelDoc.querySelectorAll('rel')).map(el => el.getAttribute('r:id'));
            const rvList = Array.from(rvDoc.querySelectorAll('rv')).map(rv => {
              const v = rv.querySelector('v');
              return v ? parseInt(v.textContent, 10) : -1;
            });
            Array.from(sDoc.querySelectorAll('c[vm]')).forEach(c => {
              const mediaFile = rIdToMedia[relList[rvList[parseInt(c.getAttribute('vm'), 10) - 1]]];
              if (mediaFile && zip.file(mediaFile)) targetMediaList.push(mediaFile);
            });
          }
        }
      }
    } catch (e) { console.warn('Fallback to xl/media/', e); }

    const finalPaths = targetMediaList.length > 0 ? [...new Set(targetMediaList)] : mediaPaths;
    if (finalPaths.length === 0) {
      showToast(currentLang === 'en' ? 'No photos found in file' : 'No se encontraron fotos dentro del archivo');
      return;
    }
    const blobs = [];
    for (const p of finalPaths) blobs.push(await zip.file(p).async('blob'));
    cachedBoutinelaUrls.forEach(u => URL.revokeObjectURL(u));
    await saveBoutinelaBlobsToDB(blobs);
    cachedBoutinelaUrls = blobs.map(b => URL.createObjectURL(b));
    updateBoutinelaCacheUI();
    showToast(currentLang === 'en' ? `✔ ${blobs.length} Boutinela photos cached` : `✔ ${blobs.length} fotos de Boutinela guardadas`);
    closeModal('bodypicsModal');
    if (document.getElementById('assistantModal').classList.contains('open')) {
      presetBodypicMode = 'boutinela';
      updatePresetBodypicUI();
    } else launchBoutinelaCarouselNow();
  } catch (err) {
    console.error(err);
    showToast(currentLang === 'en' ? 'Error reading .xlsx file' : 'Error leyendo el archivo .xlsx');
  }
}

function launchBoutinelaCarouselNow() {
  if (cachedBoutinelaUrls.length === 0) return;
  bodypicMode = 'boutinela';
  carouselPhotos = shuffleArray(cachedBoutinelaUrls);
  carouselIndex = 0;
  openBodypicSidebar();
  renderCurrentCarouselPhoto();
  startCarouselTimer();
}

async function triggerBoutinelasRandom() {
  const urls = await loadBoutinelaUrlsFromDB();
  if (urls.length > 0) {
    closeModal('bodypicsModal');
    launchBoutinelaCarouselNow();
    showToast(currentLang === 'en' ? `Random Boutinelas active (${urls.length} photos)` : `Boutinelas Random activado (${urls.length} fotos)`);
  } else {
    showToast(currentLang === 'en' ? 'Download .xlsx (step 1) & load it here (step 2)' : 'Descarga el .xlsx (paso 1) y cárgalo aquí (paso 2)');
  }
}

function handleLocalPhotos(event) {
  const files = Array.from(event.target.files).filter(f => f.type.startsWith('image/'));
  event.target.value = '';
  if (files.length === 0) return;
  const blobUrls = shuffleArray(files.map(f => URL.createObjectURL(f)));
  if (document.getElementById('assistantModal').classList.contains('open')) {
    presetBodypicMode = 'local';
    presetLocalPhotos = blobUrls;
    updatePresetBodypicUI();
    return;
  }
  bodypicMode = 'local';
  carouselPhotos = blobUrls;
  carouselIndex = 0;
  openBodypicSidebar();
  renderCurrentCarouselPhoto();
  startCarouselTimer();
  showToast(currentLang === 'en' ? `${blobUrls.length} local bodypics loaded` : `${blobUrls.length} bodypics locales cargadas`);
}

function openBodypicSidebar() {
  const sb = document.getElementById('bodypicSidebar');
  sb.classList.add('active'); sb.classList.remove('minimized');
  document.getElementById('toolbarBodypicsBtn').classList.add('btn-active');
}
function toggleMinimizeSidebar() { document.getElementById('bodypicSidebar').classList.toggle('minimized'); }
function closeBodypicSidebar() {
  document.getElementById('bodypicSidebar').classList.remove('active', 'minimized');
  bodypicMode = 'none'; carouselPhotos = []; clearInterval(carouselSlideTimer);
  document.getElementById('toolbarBodypicsBtn').classList.remove('btn-active');
}
function renderCurrentCarouselPhoto() {
  if (carouselPhotos.length === 0) return;
  const url = carouselPhotos[carouselIndex];
  const mainImg = document.getElementById('carouselMainImg');
  mainImg.style.opacity = 0.25;
  mainImg.src = url;
  document.getElementById('carouselBgBlur').src = url;
  requestAnimationFrame(() => { mainImg.style.opacity = 1; });
  document.getElementById('carouselCounterBadge').innerText = `${carouselIndex + 1}/${carouselPhotos.length} • ${bodypicMode === 'boutinela' ? 'BOUTINELA' : 'PC'}`;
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
  if (carouselPlaying) startCarouselTimer(); else clearInterval(carouselSlideTimer);
}
function cycleCarouselSpeed() {
  const speeds = [3, 5, 8, 12];
  carouselSlideSec = speeds[(speeds.indexOf(carouselSlideSec) + 1) % speeds.length];
  document.getElementById('carouselSpeedBtn').innerText = carouselSlideSec + 's';
  if (carouselPlaying) startCarouselTimer();
}
function openBodypicsModal() {
  updateBoutinelaCacheUI();
  document.getElementById('bodypicsModal').classList.add('open');
}
