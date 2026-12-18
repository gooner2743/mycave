/* =========================================================
   GOONCAVE — BIENVENIDA POR PESTAÑA (sessionStorage)
   Reemplaza WELCOME_LOGO_URL y WELCOME_WALLPAPER_URLS
   cuando tengas la URL del logo y el Excel con imágenes.
   ========================================================= */

const WELCOME_STORAGE_KEY = 'gooncave_welcome_seen_tab_v1';

// 1) Pega aquí la URL directa del logo grande
const WELCOME_LOGO_URL = '';

// 2) Pega aquí las URLs del Excel (una cadena por imagen).
//    Mientras esté vacío, el fondo muestra tarjetas oscuras en cascada.
const WELCOME_WALLPAPER_URLS = [
  // 'https://ejemplo.com/imagen-1.jpg',
  // 'https://ejemplo.com/imagen-2.webp'
];

// Límite de imágenes únicas simultáneas para mantener carga rápida
const WELCOME_MAX_UNIQUE_IMAGES = 60;

const WELCOME_COPY = {
  es: {
    subtitle: 'Bienvenido a tu estación multi-pantalla personalizable. Combina videos en grilla, galerías laterales de bodypics, frases rotativas y audio ambiental en un solo lugar, todo directo desde tu navegador.',
    btnStart: 'INICIAR GOONING SESSION',
    btnAbout: 'DE QUE SE TRATA',
    ageNotice: 'Acceso exclusivo para mayores de 18 años.',
    privacyNotice: 'Tus links, archivos locales, historial y respaldos viven solo en tu navegador.',
    btnBack: '← Inicio',
    slideSkip: 'INICIAR GOONING SESSION',
    btnPrev: '← Anterior',
    btnNext: 'Siguiente →',
    slides: [
      {
        badge: '01 • GRILLAS Y PANTALLAS',
        title: 'Arma tu grilla multi-pantalla a medida',
        desc: 'Elige entre 9 diseños con 4, 6 o 9 videos en simultáneo y hasta 2 galerías laterales. Pega enlaces embebidos o arrastra videos desde tu computador.',
        tags: ['9 presets visuales', 'Links + PC Drag & Drop', 'Preview en laptop'],
        visual: 'grid',
        imageUrl: 'imagenes/Grilla%201.png'
      },
      {
        badge: '02 • GALERÍAS Y CAPTIONS',
        title: 'Bodypics y frases independientes por zona',
        desc: 'Carga galerías laterales desde tu base online en Google Sheet o desde tu PC. Cada panel admite sus propias frases rotativas y velocidad.',
        tags: ['Google Sheet en vivo', 'Fotos locales', 'Captions independientes'],
        visual: 'bodypics',
        imageUrl: ''
      },
      {
        badge: '03 • INMERSIÓN Y CONTROL',
        title: 'Auto-Focus, pulso BPM y atajos al instante',
        desc: 'Activa Auto-Focus sin huecos vacíos, pulso visual BPM y synth ambiental FX. Controla silencio, interfaz y modo pánico con una sola tecla.',
        tags: ['Auto-Focus dinámico', 'FX Synth', 'M / H / ESC'],
        visual: 'controls',
        imageUrl: ''
      },
      {
        badge: '04 • SESIONES Y RESPALDOS',
        title: 'Guarda presets, tiempos y estadísticas',
        desc: 'Controla tu reloj extensible, registra edges y clímax, guarda tus sesiones favoritas y expórtalas en un archivo .JSON cuando quieras.',
        tags: ['Cronómetro +5/+10/+15m', 'Historial local', 'Backup .JSON'],
        visual: 'sessions',
        imageUrl: ''
      }
    ]
  },
  en: {
    subtitle: 'Welcome to your customizable multi-screen station. Combine video grids, side bodypics galleries, rotating captions, and ambient synth audio in one place, running straight inside your browser.',
    btnStart: 'START GOONING SESSION',
    btnAbout: 'WHAT IS THIS ABOUT',
    ageNotice: '18+ adults only.',
    privacyNotice: 'Your links, local files, history, and backups stay strictly in your browser.',
    btnBack: '← Home',
    slideSkip: 'START GOONING SESSION',
    btnPrev: '← Previous',
    btnNext: 'Next →',
    slides: [
      {
        badge: '01 • GRIDS & SCREENS',
        title: 'Build your custom multi-screen grid',
        desc: 'Pick from 9 layouts with 4, 6, or 9 simultaneous videos and up to 2 side galleries. Paste embedded links or drag local videos straight from your PC.',
        tags: ['9 visual presets', 'Links + PC Drag & Drop', 'Laptop preview'],
        visual: 'grid',
        imageUrl: 'imagenes/Grilla%201.png'
      },
      {
        badge: '02 • GALLERIES & CAPTIONS',
        title: 'Bodypics and captions per zone',
        desc: 'Load side galleries from your online Google Sheet database or local folders. Each panel supports its own rotating captions and timing.',
        tags: ['Live Google Sheet', 'Local photos', 'Independent captions'],
        visual: 'bodypics',
        imageUrl: ''
      },
      {
        badge: '03 • IMMERSION & CONTROL',
        title: 'Auto-Focus, BPM pulse, and instant shortcuts',
        desc: 'Turn on gap-free Auto-Focus, visual BPM pulse, and ambient FX Synth. Mute audio, hide the UI, or trigger panic mode with a single key.',
        tags: ['Dynamic Auto-Focus', 'FX Synth', 'M / H / ESC'],
        visual: 'controls',
        imageUrl: ''
      },
      {
        badge: '04 • SESSIONS & BACKUPS',
        title: 'Save presets, timers, and stats',
        desc: 'Track your extendable timer, log edges and climax, save favorite setups, and export or import everything as a .JSON backup anytime.',
        tags: ['Timer +5/+10/+15m', 'Local history', '.JSON backup'],
        visual: 'sessions',
        imageUrl: ''
      }
    ]
  }
};

let welcomeLang = 'es';
let welcomeSlideIdx = 0;
let welcomeActive = false;
let welcomeLastColCount = 0;
let welcomeResizeTimer = null;
let welcomePanicObserver = null;
let welcomeCachedUrls = null;

function hasSeenWelcomeThisTab() {
  try {
    return sessionStorage.getItem(WELCOME_STORAGE_KEY) === '1';
  } catch (e) {
    return false;
  }
}

function markWelcomeSeenThisTab() {
  try {
    sessionStorage.setItem(WELCOME_STORAGE_KEY, '1');
  } catch (e) {}
}

function detectWelcomeLang() {
  if (typeof currentLang !== 'undefined' && currentLang === 'en') return 'en';
  if (document.getElementById('hdrLangEn')?.classList.contains('active')) return 'en';
  return 'es';
}

function getWelcomeColumnCount() {
  const w = window.innerWidth || 1280;
  if (w >= 1440) return 6;
  if (w >= 1080) return 5;
  if (w >= 720) return 4;
  return 3;
}

function shuffleWelcomeArray(arr) {
  const copy = arr.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function getPreparedWallpaperUrls() {
  if (welcomeCachedUrls) return welcomeCachedUrls;
  const seen = new Set();
  const valid = [];
  for (const raw of WELCOME_WALLPAPER_URLS) {
    const clean = String(raw || '').trim();
    if (!clean || seen.has(clean)) continue;
    if (/^(https?:\/\/|data:image\/|\.{0,2}\/|imagenes\/)/i.test(clean)) {
      seen.add(clean);
      valid.push(clean);
    }
  }
  welcomeCachedUrls = shuffleWelcomeArray(valid).slice(0, WELCOME_MAX_UNIQUE_IMAGES);
  return welcomeCachedUrls;
}

function createCascadeTile(url, tileIndex, colIndex) {
  const ratios = ['3 / 4', '4 / 5', '2 / 3', '5 / 6', '3 / 4', '1 / 1'];
  const rotations = [-2.4, 1.9, -1.3, 2.5, -1.8, 1.2];
  const shifts = [-4, 4, -2, 3, -3, 2];

  const tile = document.createElement('div');
  tile.className = 'gc-wf-tile';
  tile.style.setProperty('--gc-ratio', ratios[(tileIndex + colIndex) % ratios.length]);
  tile.style.setProperty('--gc-rot', `${rotations[(tileIndex * 3 + colIndex) % rotations.length]}deg`);
  tile.style.setProperty('--gc-shift', `${shifts[(tileIndex + colIndex * 2) % shifts.length]}px`);
  tile.style.setProperty('--gc-z', String((tileIndex % 3) + 1));

  if (url) {
    const img = document.createElement('img');
    img.src = url;
    img.alt = '';
    img.decoding = 'async';
    img.loading = 'eager';
    img.setAttribute('fetchpriority', 'low');
    img.referrerPolicy = 'no-referrer';
    img.addEventListener('error', () => {
      tile.classList.add('is-broken');
    }, { once: true });
    tile.appendChild(img);
  } else {
    tile.classList.add('is-placeholder');
  }

  return tile;
}

function buildWelcomeCascade(forceRebuild = false) {
  const bg = document.getElementById('welcomeCascadeBg');
  if (!bg || !welcomeActive) return;

  const colCount = getWelcomeColumnCount();
  if (!forceRebuild && colCount === welcomeLastColCount && bg.childElementCount > 0) {
    return;
  }
  welcomeLastColCount = colCount;
  bg.style.setProperty('--gc-cols', String(colCount));
  bg.innerHTML = '';

  const urls = getPreparedWallpaperUrls();
  const tilesPerHalf = 7;
  const durations = [34, 46, 30, 42, 38, 50];
  let cursor = 0;

  for (let c = 0; c < colCount; c++) {
    const col = document.createElement('div');
    col.className = 'gc-wf-col';

    const track = document.createElement('div');
    track.className = 'gc-wf-track';
    const dur = durations[c % durations.length];
    track.style.setProperty('--gc-dur', `${dur}s`);
    track.style.setProperty('--gc-delay', `-${((c * 7.3) % dur).toFixed(1)}s`);

    const colItems = [];
    for (let t = 0; t < tilesPerHalf; t++) {
      const url = urls.length > 0 ? urls[cursor % urls.length] : '';
      cursor++;
      colItems.push(url);
    }

    // Dos mitades idénticas para bucle continuo hacia abajo sin salto
    for (let halfIdx = 0; halfIdx < 2; halfIdx++) {
      const half = document.createElement('div');
      half.className = 'gc-wf-half';
      half.setAttribute('aria-hidden', 'true');
      colItems.forEach((url, t) => {
        half.appendChild(createCascadeTile(url, t, c));
      });
      track.appendChild(half);
    }

    col.appendChild(track);
    bg.appendChild(col);
  }
}

function destroyWelcomeCascade() {
  const bg = document.getElementById('welcomeCascadeBg');
  if (bg) bg.innerHTML = '';
  welcomeLastColCount = 0;
}

function setupWelcomeLogo() {
  const img = document.getElementById('welcomeLogoImg');
  const fallback = document.getElementById('welcomeLogoFallback');
  if (!img || !fallback) return;

  const cleanUrl = String(WELCOME_LOGO_URL || '').trim();
  if (!cleanUrl) {
    img.style.display = 'none';
    fallback.style.display = 'flex';
    return;
  }

  img.addEventListener('load', () => {
    img.style.display = 'block';
    fallback.style.display = 'none';
  }, { once: true });

  img.addEventListener('error', () => {
    img.style.display = 'none';
    fallback.style.display = 'flex';
  }, { once: true });

  img.src = cleanUrl;
}

function buildSlideFallbackVisual(kind) {
  const wrap = document.createElement('div');

  if (kind === 'grid') {
    wrap.className = 'gc-mock-grid';
    const sideL = document.createElement('div');
    sideL.className = 'gc-mock-side';
    sideL.innerHTML = '<span>BP</span><span>IZQ</span>';

    const vids = document.createElement('div');
    vids.className = 'gc-mock-vids';
    for (let i = 1; i <= 4; i++) {
      const v = document.createElement('div');
      v.className = 'gc-mock-vid';
      v.textContent = `CAM ${i}`;
      vids.appendChild(v);
    }

    const sideR = document.createElement('div');
    sideR.className = 'gc-mock-side';
    sideR.innerHTML = '<span>BP</span><span>DER</span>';

    wrap.append(sideL, vids, sideR);
    return wrap;
  }

  if (kind === 'bodypics') {
    wrap.className = 'gc-mock-bp';
    const row = document.createElement('div');
    row.className = 'gc-mock-bp-row';
    const lbls = welcomeLang === 'en'
      ? [['Left gallery', 'Google Sheet'], ['Right gallery', 'Local PC photos']]
      : [['Galería izquierda', 'Google Sheet'], ['Galería derecha', 'Fotos locales PC']];
    lbls.forEach(([title, sub]) => {
      const card = document.createElement('div');
      card.className = 'gc-mock-card';
      const tEl = document.createElement('div');
      tEl.textContent = title;
      const sEl = document.createElement('div');
      sEl.style.opacity = '0.7';
      sEl.style.fontFamily = "'JetBrains Mono', monospace";
      sEl.style.fontSize = '10px';
      sEl.textContent = sub;
      card.append(tEl, sEl);
      row.appendChild(card);
    });
    const ticker = document.createElement('div');
    ticker.className = 'gc-mock-ticker';
    ticker.textContent = welcomeLang === 'en' ? 'Independent rotating captions' : 'Captions rotativos independientes';
    wrap.append(row, ticker);
    return wrap;
  }

  if (kind === 'controls') {
    wrap.className = 'gc-mock-controls';
    const pills = document.createElement('div');
    pills.className = 'gc-mock-pills';
    ['Auto-Focus', 'BPM Pulse', 'FX Synth'].forEach(label => {
      const p = document.createElement('span');
      p.className = 'gc-mock-pill';
      p.textContent = label;
      pills.appendChild(p);
    });

    const keys = document.createElement('div');
    keys.className = 'gc-mock-keys';
    const items = welcomeLang === 'en'
      ? [['M', 'Mute'], ['H', 'Hide UI'], ['ESC', 'Panic']]
      : [['M', 'Silencio'], ['H', 'Ocultar'], ['ESC', 'Pánico']];
    items.forEach(([k, desc]) => {
      const box = document.createElement('div');
      box.className = 'gc-mock-key-box';
      const kbd = document.createElement('kbd');
      kbd.textContent = k;
      const sp = document.createElement('span');
      sp.textContent = desc;
      box.append(kbd, sp);
      keys.appendChild(box);
    });

    wrap.append(pills, keys);
    return wrap;
  }

  wrap.className = 'gc-mock-stats';
  const timer = document.createElement('div');
  timer.className = 'gc-mock-timer';
  timer.innerHTML = '<span>19:42 / 30:00</span><span style="color:#ff85c2;font-size:11px;">+5m +10m</span>';

  const bar = document.createElement('div');
  bar.className = 'gc-mock-bar';
  bar.appendChild(document.createElement('span'));

  const kpis = document.createElement('div');
  kpis.className = 'gc-mock-kpi-row';
  const data = welcomeLang === 'en'
    ? [['12', 'Sessions'], ['48', 'Edges'], ['.JSON', 'Backup']]
    : [['12', 'Sesiones'], ['48', 'Edges'], ['.JSON', 'Respaldo']];
  data.forEach(([val, lbl]) => {
    const k = document.createElement('div');
    k.className = 'gc-mock-kpi';
    const b = document.createElement('b');
    b.textContent = val;
    const s = document.createElement('span');
    s.textContent = lbl;
    k.append(b, s);
    kpis.appendChild(k);
  });

  wrap.append(timer, bar, kpis);
  return wrap;
}

function renderWelcomeSlide() {
  const dict = WELCOME_COPY[welcomeLang] || WELCOME_COPY.es;
  const total = dict.slides.length;
  welcomeSlideIdx = Math.max(0, Math.min(total - 1, welcomeSlideIdx));
  const slide = dict.slides[welcomeSlideIdx];

  const counterEl = document.getElementById('welcomeSlideCounter');
  const badgeEl = document.getElementById('welcomeSlideBadge');
  const titleEl = document.getElementById('welcomeSlideTitle');
  const descEl = document.getElementById('welcomeSlideDesc');
  const tagsEl = document.getElementById('welcomeSlideTags');
  const visualEl = document.getElementById('welcomeSlideVisual');
  const prevBtn = document.getElementById('welcomeSlidePrevBtn');
  const nextBtn = document.getElementById('welcomeSlideNextBtn');
  const dotsEl = document.getElementById('welcomeSlideDots');

  if (counterEl) counterEl.textContent = `${welcomeSlideIdx + 1} / ${total}`;
  if (badgeEl) badgeEl.textContent = slide.badge;
  if (titleEl) titleEl.textContent = slide.title;
  if (descEl) descEl.textContent = slide.desc;

  if (tagsEl) {
    tagsEl.innerHTML = '';
    slide.tags.forEach(tag => {
      const sp = document.createElement('span');
      sp.className = 'gc-slide-tag';
      sp.textContent = tag;
      tagsEl.appendChild(sp);
    });
  }

  if (visualEl) {
    visualEl.innerHTML = '';
    if (slide.imageUrl) {
      const img = document.createElement('img');
      img.src = slide.imageUrl;
      img.alt = slide.title;
      img.decoding = 'async';
      img.addEventListener('error', () => {
        visualEl.innerHTML = '';
        visualEl.appendChild(buildSlideFallbackVisual(slide.visual));
      }, { once: true });
      visualEl.appendChild(img);
    } else {
      visualEl.appendChild(buildSlideFallbackVisual(slide.visual));
    }
  }

  if (prevBtn) {
    prevBtn.textContent = dict.btnPrev;
    prevBtn.disabled = welcomeSlideIdx === 0;
  }

  if (nextBtn) {
    const isLast = welcomeSlideIdx === total - 1;
    nextBtn.textContent = isLast ? dict.btnStart : dict.btnNext;
    nextBtn.classList.toggle('accent', isLast);
  }

  if (dotsEl) {
    dotsEl.innerHTML = '';
    for (let i = 0; i < total; i++) {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = `gc-slide-dot${i === welcomeSlideIdx ? ' active' : ''}`;
      dot.setAttribute('aria-label', `Slide ${i + 1}`);
      dot.addEventListener('click', () => {
        welcomeSlideIdx = i;
        renderWelcomeSlide();
      });
      dotsEl.appendChild(dot);
    }
  }
}

function applyWelcomeCopy() {
  const dict = WELCOME_COPY[welcomeLang] || WELCOME_COPY.es;

  const setText = (id, val) => {
    const el = document.getElementById(id);
    if (el) el.textContent = val;
  };

  setText('welcomeSubtitle', dict.subtitle);
  setText('welcomeStartBtn', dict.btnStart);
  setText('welcomeAboutBtn', dict.btnAbout);
  setText('welcomeAgeNotice', dict.ageNotice);
  setText('welcomePrivacyNotice', dict.privacyNotice);
  setText('welcomeBackBtn', dict.btnBack);
  setText('welcomeSlideSkipBtn', dict.slideSkip);

  document.getElementById('welcomeLangEs')?.classList.toggle('active', welcomeLang === 'es');
  document.getElementById('welcomeLangEn')?.classList.toggle('active', welcomeLang === 'en');

  renderWelcomeSlide();
}

function setWelcomeLanguage(lang, syncMainApp = true) {
  welcomeLang = lang === 'en' ? 'en' : 'es';
  applyWelcomeCopy();
  if (syncMainApp && typeof window.setLanguage === 'function') {
    window.setLanguage(welcomeLang);
  }
}

function openWelcomeSlides() {
  const root = document.getElementById('welcomeScreen');
  if (!root) return;
  welcomeSlideIdx = 0;
  renderWelcomeSlide();
  root.classList.add('is-slides-open');
}

function closeWelcomeSlides() {
  const root = document.getElementById('welcomeScreen');
  if (!root) return;
  root.classList.remove('is-slides-open');
}

function prevWelcomeSlide() {
  if (welcomeSlideIdx > 0) {
    welcomeSlideIdx--;
    renderWelcomeSlide();
  }
}

function nextWelcomeSlide() {
  const total = (WELCOME_COPY[welcomeLang] || WELCOME_COPY.es).slides.length;
  if (welcomeSlideIdx < total - 1) {
    welcomeSlideIdx++;
    renderWelcomeSlide();
  } else {
    enterAppFromWelcome();
  }
}

function isPanicCurrentlyOpen() {
  if (typeof panicActive !== 'undefined' && panicActive) return true;
  if (document.body.classList.contains('panic-active')) return true;
  const panicEl = document.getElementById('panicScreen');
  if (!panicEl) return false;
  const cs = window.getComputedStyle(panicEl);
  return cs.display !== 'none' && cs.visibility !== 'hidden';
}

function syncCascadePauseState() {
  const root = document.getElementById('welcomeScreen');
  if (!root || !welcomeActive) return;
  const shouldPause = document.hidden || isPanicCurrentlyOpen();
  root.classList.toggle('is-paused', shouldPause);
}

function onWelcomeResize() {
  clearTimeout(welcomeResizeTimer);
  welcomeResizeTimer = setTimeout(() => {
    if (welcomeActive) buildWelcomeCascade(false);
  }, 180);
}

function onWelcomeKeydown(e) {
  if (!welcomeActive) return;

  // Permitir siempre ESC para modo pánico
  if (e.key === 'Escape') {
    setTimeout(syncCascadePauseState, 30);
    return;
  }

  // Mientras el modo pánico esté abierto no interceptar nada
  if (isPanicCurrentlyOpen()) return;

  const root = document.getElementById('welcomeScreen');
  const inSlides = !!root?.classList.contains('is-slides-open');

  if (inSlides && e.key === 'ArrowRight') {
    e.preventDefault();
    e.stopPropagation();
    nextWelcomeSlide();
    return;
  }
  if (inSlides && e.key === 'ArrowLeft') {
    e.preventDefault();
    e.stopPropagation();
    prevWelcomeSlide();
    return;
  }

  // Evitar que atajos de la app (M, H, E) se disparen detrás de la portada
  if (!e.ctrlKey && !e.metaKey && !e.altKey) {
    const k = e.key.toLowerCase();
    if (k === 'm' || k === 'h' || k === 'e') {
      e.stopPropagation();
    }
  }
}

function cleanupWelcomeListeners() {
  window.removeEventListener('resize', onWelcomeResize);
  document.removeEventListener('visibilitychange', syncCascadePauseState);
  document.removeEventListener('keydown', onWelcomeKeydown, true);
  if (welcomePanicObserver) {
    welcomePanicObserver.disconnect();
    welcomePanicObserver = null;
  }
}

function enterAppFromWelcome() {
  if (!welcomeActive) return;
  welcomeActive = false;
  markWelcomeSeenThisTab();
  cleanupWelcomeListeners();

  document.documentElement.classList.add('gc-welcome-exiting');

  setTimeout(() => {
    document.documentElement.classList.add('gc-welcome-skip');
    document.documentElement.classList.remove('gc-welcome-exiting');
    document.getElementById('welcomeScreen')?.classList.remove('is-slides-open');
    destroyWelcomeCascade();

    if (typeof window.openAssistantModal === 'function') {
      window.openAssistantModal('new');
    } else {
      document.getElementById('assistantModal')?.classList.add('open');
    }
  }, 430);
}

function initWelcomeScreen() {
  const root = document.getElementById('welcomeScreen');
  if (!root) return;

  if (hasSeenWelcomeThisTab()) {
    document.documentElement.classList.add('gc-welcome-skip');
    if (typeof window.openAssistantModal === 'function') {
      window.openAssistantModal('new');
    } else {
      document.getElementById('assistantModal')?.classList.add('open');
    }
    return;
  }

  // Primera visita en esta pestaña: asegurar que el asistente no quede abierto detrás
  welcomeActive = true;
  document.getElementById('assistantModal')?.classList.remove('open');

  welcomeLang = detectWelcomeLang();
  setupWelcomeLogo();
  applyWelcomeCopy();
  buildWelcomeCascade(true);
  syncCascadePauseState();

  window.addEventListener('resize', onWelcomeResize);
  document.addEventListener('visibilitychange', syncCascadePauseState);
  document.addEventListener('keydown', onWelcomeKeydown, true);

  const panicEl = document.getElementById('panicScreen');
  if (panicEl && typeof MutationObserver !== 'undefined') {
    welcomePanicObserver = new MutationObserver(syncCascadePauseState);
    welcomePanicObserver.observe(panicEl, { attributes: true, attributeFilter: ['style', 'class'] });
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initWelcomeScreen);
} else {
  initWelcomeScreen();
}
