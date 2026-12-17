function parseRawVideoInputs(rawText) {
  const text = rawText.trim();
  if (!text) return [];
  const iframeSrcs = [...text.matchAll(/<iframe[^>]+src=["']([^"']+)["'][^>]*>/gi)].map(m => m[1]);
  if (iframeSrcs.length > 0) return iframeSrcs.map(smartConvertUrl);
  return text.split(/\s+/).map(s => s.trim()).filter(Boolean).map(smartConvertUrl);
}

function smartConvertUrl(raw) {
  let url = raw.trim();
  const iframeMatch = url.match(/src=["']([^"']+)["']/i);
  if (iframeMatch && iframeMatch[1]) url = iframeMatch[1];
  const epMatch = url.match(/eporner\.com\/(?:video-|hd-porn\/)([a-zA-Z0-9]+)/i);
  if (epMatch) return `https://www.eporner.com/embed/${epMatch[1]}/`;
  const sbMatch = url.match(/spankbang\.com\/([a-zA-Z0-9]+)\/(?:video|play|embed)/i);
  if (sbMatch) return `https://spankbang.com/${sbMatch[1]}/embed/`;
  const phMatch = url.match(/pornhub\.com\/view_video\.php\?viewkey=([a-zA-Z0-9]+)/i);
  if (phMatch) return `https://www.pornhub.com/embed/${phMatch[1]}`;
  const xvMatch = url.match(/xvideos\.com\/video\.?([a-zA-Z0-9]+)/i);
  if (xvMatch) return `https://www.xvideos.com/embedframe/${xvMatch[1]}`;
  const rgMatch = url.match(/redgifs\.com\/watch\/([a-zA-Z0-9]+)/i);
  if (rgMatch) return `https://www.redgifs.com/ifr/${rgMatch[1]}`;
  const xhMatch = url.match(/xhamster\.com\/videos\/[^/?#]+-([a-zA-Z0-9]+)(?:[?#]|$)/i);
  if (xhMatch) return `https://xhamster.com/embed/${xhMatch[1]}`;
  if (url.includes('youtube.com/watch') || url.includes('youtu.be/')) {
    const ytId = url.includes('v=') ? url.split('v=')[1].split('&')[0] : url.split('youtu.be/')[1].split('?')[0];
    return `https://www.youtube.com/embed/${ytId}?autoplay=1&mute=1&loop=1&playlist=${ytId}`;
  }
  return url;
}

function getHostname(url) {
  try { return url.startsWith('blob:') ? 'PC LOCAL' : new URL(url).hostname.replace(/^www\./, '').toUpperCase(); }
  catch { return 'WEB'; }
}

function addFromInput() {
  const urls = parseRawVideoInputs(urlInput.value);
  if (!urls.length) return;
  urls.forEach(u => createVideoCard(u, false));
  autoSaveUrls();
  urlInput.value = '';
  if (!sessionRunning) sessionRunning = true;
}

function handleLocalVideos(event) {
  const files = Array.from(event.target.files);
  files.forEach(file => { if (file.type.startsWith('video/')) createVideoCard(URL.createObjectURL(file), false); });
  if (files.length > 0 && !sessionRunning) sessionRunning = true;
  event.target.value = '';
}

function updateScreenCounter() {
  const cards = grid.querySelectorAll('.video-card');
  document.getElementById('screenCountBadge').innerText = `${cards.length} CAM`;
  cards.forEach((c, i) => {
    const pill = c.querySelector('.card-status-pill');
    if (pill) pill.innerText = `#${i + 1} • ${getHostname(c.dataset.url)}`;
  });
}

function createVideoCard(url, saveToStorage = true) {
  emptyMsg.style.display = 'none';
  const isDirectVideo = url.includes('.m3u8') || url.startsWith('blob:') || /\.(mp4|webm|ogg|mov)(\?.*)?$/i.test(url);
  const card = document.createElement('div');
  card.className = 'video-card';
  card.dataset.url = url;
  card.draggable = true;

  card.addEventListener('dragstart', (e) => { draggedCard = card; e.dataTransfer.effectAllowed = 'move'; });
  card.addEventListener('dragover', (e) => { if (draggedCard && draggedCard !== card) { e.preventDefault(); card.classList.add('drag-over-card'); } });
  card.addEventListener('dragleave', () => card.classList.remove('drag-over-card'));
  card.addEventListener('drop', (e) => {
    card.classList.remove('drag-over-card');
    if (draggedCard && draggedCard !== card) {
      e.preventDefault(); e.stopPropagation();
      const allCards = Array.from(grid.querySelectorAll('.video-card'));
      if (allCards.indexOf(draggedCard) < allCards.indexOf(card)) card.after(draggedCard);
      else card.before(draggedCard);
      updateScreenCounter(); autoSaveUrls();
    }
    draggedCard = null;
  });

  const statusPill = document.createElement('div');
  statusPill.className = 'card-status-pill'; statusPill.innerText = getHostname(url);
  card.appendChild(statusPill);

  const hudTop = document.createElement('div'); hudTop.className = 'card-hud-top';
  const topLeft = document.createElement('div'); topLeft.className = 'hud-cluster';
  const dragBtn = document.createElement('div'); dragBtn.className = 'hud-btn hud-drag-handle';
  dragBtn.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><circle cx="9" cy="5" r="1"/><circle cx="9" cy="12" r="1"/><circle cx="9" cy="19" r="1"/><circle cx="15" cy="5" r="1"/><circle cx="15" cy="12" r="1"/><circle cx="15" cy="19" r="1"/></svg>`;
  const focusBtn = document.createElement('button'); focusBtn.className = 'hud-btn';
  focusBtn.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg> Focus`;
  focusBtn.onclick = () => toggleFocusCard(card);
  topLeft.append(dragBtn, focusBtn);

  const topRight = document.createElement('div'); topRight.className = 'hud-cluster';
  const mirrorBtn = document.createElement('button'); mirrorBtn.className = 'hud-btn';
  mirrorBtn.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/></svg>`;
  mirrorBtn.onclick = () => { const m = card.querySelector('video, iframe'); if (m) m.classList.toggle('mirrored'); mirrorBtn.classList.toggle('active'); };
  const maxBtn = document.createElement('button'); maxBtn.className = 'hud-btn';
  maxBtn.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/></svg>`;
  maxBtn.onclick = () => card.classList.toggle('fullscreen-card');
  const reloadBtn = document.createElement('button'); reloadBtn.className = 'hud-btn';
  reloadBtn.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>`;
  reloadBtn.onclick = () => { const m = card.querySelector('video, iframe'); if (m) m.src = m.src; };
  const closeBtn = document.createElement('button'); closeBtn.className = 'hud-btn'; closeBtn.innerText = '✕';
  closeBtn.onclick = () => {
    card.remove(); updateAutoGrid(); updateScreenCounter(); autoSaveUrls();
    if (grid.querySelectorAll('.video-card').length === 0) emptyMsg.style.display = 'flex';
  };
  topRight.append(mirrorBtn, maxBtn, reloadBtn, closeBtn);
  hudTop.append(topLeft, topRight);
  card.appendChild(hudTop);

  if (isDirectVideo) {
    const video = document.createElement('video');
    video.controls = true; video.autoplay = true; video.loop = true;
    if (url.includes('.m3u8') && typeof Hls !== 'undefined' && Hls.isSupported()) {
      const hls = new Hls(); hls.loadSource(url); hls.attachMedia(video);
    } else video.src = url;
    card.appendChild(video);
  } else {
    const iframe = document.createElement('iframe');
    iframe.src = url; iframe.allow = "autoplay; fullscreen; encrypted-media"; iframe.setAttribute('allowfullscreen', 'true');
    card.appendChild(iframe);
  }

  grid.appendChild(card);
  updateAutoGrid(); updateScreenCounter();
  if (saveToStorage) autoSaveUrls();
}

function toggleFocusCard(card) {
  const wasFocused = card.classList.contains('focused');
  document.querySelectorAll('.video-card').forEach(c => c.classList.remove('focused'));
  if (!wasFocused) {
    card.classList.add('focused');
    const cur = document.getElementById('layoutSelect').value;
    if (cur !== 'grid-focus' && cur !== 'grid-cinema') {
      document.getElementById('layoutSelect').value = 'grid-focus';
      grid.className = 'stage-container grid-focus';
    }
  } else {
    document.getElementById('layoutSelect').value = 'auto';
    updateAutoGrid();
  }
}

function updateAutoGrid() {
  if (document.getElementById('layoutSelect').value !== 'auto') return;
  const count = grid.querySelectorAll('.video-card').length;
  grid.className = 'stage-container ' + (count <= 1 ? 'grid-1' : count <= 4 ? 'grid-2' : count <= 9 ? 'grid-3' : 'grid-4');
}

function changeLayout() {
  const layout = document.getElementById('layoutSelect').value;
  if (layout === 'auto') updateAutoGrid();
  else {
    grid.className = 'stage-container ' + layout;
    if ((layout === 'grid-focus' || layout === 'grid-cinema') && !grid.querySelector('.focused')) {
      const first = grid.querySelector('.video-card');
      if (first) first.classList.add('focused');
    }
  }
}

function clearAll(removeStorage = true) {
  grid.querySelectorAll('.video-card').forEach(c => c.remove());
  emptyMsg.style.display = 'flex';
  updateScreenCounter();
  if (removeStorage) localStorage.removeItem('gc_autosave');
}

function getActiveRemoteUrls() {
  return Array.from(grid.querySelectorAll('.video-card')).map(c => c.dataset.url).filter(u => u && !u.startsWith('blob:'));
}
function autoSaveUrls() { localStorage.setItem('gc_autosave', JSON.stringify(getActiveRemoteUrls())); }

function toggleAutoFocus() {
  const btn = document.getElementById('autoFocusBtn');
  if (autoFocusTimer) {
    clearInterval(autoFocusTimer); autoFocusTimer = null;
    btn.innerText = 'Off'; btn.classList.remove('btn-active');
  } else {
    const sec = Math.max(4, parseInt(document.getElementById('autoFocusSec').value) || 15);
    btn.innerText = 'On'; btn.classList.add('btn-active');
    let idx = 0;
    autoFocusTimer = setInterval(() => {
      const cards = Array.from(grid.querySelectorAll('.video-card'));
      if (cards.length < 2) return;
      idx = (idx + 1) % cards.length;
      cards.forEach(c => c.classList.remove('focused'));
      cards[idx].classList.add('focused');
      if (document.getElementById('layoutSelect').value === 'auto') {
        document.getElementById('layoutSelect').value = 'grid-focus';
        grid.className = 'stage-container grid-focus';
      }
    }, sec * 1000);
  }
}
