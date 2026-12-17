function formatSeconds(sec) {
  const h = Math.floor(sec / 3600);
  const m = String(Math.floor((sec % 3600) / 60)).padStart(2, '0');
  const s = String(sec % 60).padStart(2, '0');
  return h > 0 ? `${String(h).padStart(2, '0')}:${m}:${s}` : `${m}:${s}`;
}

function updateSessionBadgesUI() {
  const badge = document.getElementById('edgeCountDisplay');
  const climaxStr = climaxLogs.length > 0 ? (currentLang === 'en' ? ` • CLIMAX: ${climaxLogs.length}` : ` • CLÍMAX: ${climaxLogs.length}`) : '';
  badge.innerText = `EDGES: ${edgeLogs.length}${climaxStr}`;
}

function extendSession(extraMinutes) {
  targetMinutes = targetMinutes === 0 ? Math.floor(elapsedSeconds / 60) + extraMinutes : targetMinutes + extraMinutes;
  targetReachedNotified = false;
  if (!sessionRunning) sessionRunning = true;
  document.getElementById('targetDisplay').innerText = `${targetMinutes}:00`;
  const targetSec = targetMinutes * 60;
  document.getElementById('sessionProgressFill').style.width = Math.min(100, (elapsedSeconds / targetSec) * 100) + '%';
  document.getElementById('progressPctBadge').innerText = Math.min(100, Math.round((elapsedSeconds / targetSec) * 100)) + '%';
  showToast(t('toastExtended')(extraMinutes, targetMinutes));
}

function resetSessionTracking(mins) {
  targetMinutes = mins; elapsedSeconds = 0; edgeLogs = []; climaxLogs = [];
  targetReachedNotified = false; sessionRunning = true; sessionPaused = false;
  document.getElementById('pauseTimerBtn').innerText = '⏸';
  document.getElementById('liveDot').classList.remove('paused');
  document.getElementById('elapsedDisplay').innerText = '00:00';
  document.getElementById('targetDisplay').innerText = mins === 0 ? t('freeShort') : `${mins}:00`;
  updateSessionBadgesUI();
  document.getElementById('progressPctBadge').innerText = mins === 0 ? '∞' : '0%';
  document.getElementById('sessionProgressFill').style.width = '0%';
}

function toggleSessionPause() {
  if (!sessionRunning) sessionRunning = true;
  sessionPaused = !sessionPaused;
  document.getElementById('pauseTimerBtn').innerText = sessionPaused ? '▶' : '⏸';
  document.getElementById('liveDot').classList.toggle('paused', sessionPaused);
}

function startSessionClock() {
  setInterval(() => {
    if (!sessionRunning || sessionPaused || panicActive) return;
    elapsedSeconds++;
    document.getElementById('elapsedDisplay').innerText = formatSeconds(elapsedSeconds);
    if (targetMinutes > 0) {
      const targetSec = targetMinutes * 60;
      document.getElementById('sessionProgressFill').style.width = Math.min(100, (elapsedSeconds / targetSec) * 100) + '%';
      document.getElementById('progressPctBadge').innerText = Math.min(100, Math.round((elapsedSeconds / targetSec) * 100)) + '%';
      if (elapsedSeconds >= targetSec && !targetReachedNotified) {
        targetReachedNotified = true;
        showToast(t('toastGoalReached')(targetMinutes));
      }
    }
  }, 1000);
}

function registerEdge() {
  if (!sessionRunning) sessionRunning = true;
  const timeStr = formatSeconds(elapsedSeconds);
  edgeLogs.push({ count: edgeLogs.length + 1, timeStr });
  updateSessionBadgesUI();
  const b = document.getElementById('edgeCountDisplay'); b.classList.add('bump'); setTimeout(() => b.classList.remove('bump'), 220);
  showToast(t('toastEdge')(edgeLogs.length, timeStr));
}

function registerClimax() {
  if (!sessionRunning) sessionRunning = true;
  const timeStr = formatSeconds(elapsedSeconds);
  climaxLogs.push({ count: climaxLogs.length + 1, timeStr });
  updateSessionBadgesUI();
  const b = document.getElementById('edgeCountDisplay'); b.classList.add('bump'); setTimeout(() => b.classList.remove('bump'), 220);
  showToast(t('toastClimax')(climaxLogs.length, timeStr));
}

function showCurrentStatsToast() {
  if (!edgeLogs.length && !climaxLogs.length) {
    showToast(currentLang === 'en' ? 'No edges or climaxes logged yet' : 'Aún no registras edges ni clímax en esta sesión');
    return;
  }
  const parts = [];
  if (edgeLogs.length) parts.push('Edges: ' + edgeLogs.map(e => `#${e.count} (${e.timeStr})`).join(', '));
  if (climaxLogs.length) parts.push('Clímax: ' + climaxLogs.map(c => `#${c.count} (${c.timeStr})`).join(', '));
  showToast(parts.join(' | '));
}

function finishAndSaveSession() {
  if (!elapsedSeconds && !edgeLogs.length && !climaxLogs.length) { showToast(t('toastEmptySession')); return; }
  const stats = {
    durationStr: formatSeconds(elapsedSeconds), secSaved: elapsedSeconds,
    screenCount: grid.querySelectorAll('.video-card').length,
    nowDate: new Date().toLocaleString(), targetStr: targetMinutes === 0 ? t('freeShort') : `${targetMinutes}m`,
    edgesCount: edgeLogs.length, climaxesCount: climaxLogs.length, edgeTimesList: edgeLogs.map(e => e.timeStr)
  };
  const history = JSON.parse(localStorage.getItem('gc_history') || '[]');
  history.unshift({
    date: stats.nowDate, duration: stats.durationStr, seconds: stats.secSaved, target: stats.targetStr,
    edges: stats.edgesCount, edgeTimes: stats.edgeTimesList, climaxes: stats.climaxesCount,
    climaxTimes: climaxLogs.map(c => c.timeStr), screens: stats.screenCount
  });
  localStorage.setItem('gc_history', JSON.stringify(history.slice(0, 100)));
  refreshAssistantBadges(); renderHistory(); openSessionCelebrationModal(stats);
  resetSessionTracking(targetMinutes); sessionRunning = false;
}

function openSessionCelebrationModal(stats) {
  const char = COMPANIONS[Math.floor(Math.random() * COMPANIONS.length)];
  document.getElementById('celebCharImg').src = char.url;
  document.getElementById('celebCharName').innerText = char.name;
  const speechEl = document.getElementById('celebSpeechText');
  const receiptEl = document.getElementById('celebReceiptDetails');
  if (currentLang === 'en') {
    speechEl.innerHTML = `<strong>Amazing job, ${userName}!</strong> You lasted <strong>${stats.durationStr}</strong> and survived <strong>${stats.edgesCount} edge${stats.edgesCount === 1 ? '' : 's'}</strong> across ${stats.screenCount} screen${stats.screenCount === 1 ? '' : 's'}. I saved your full session log!`;
    receiptEl.innerHTML = `<div>• Date: ${stats.nowDate}</div><div>• Duration: ${stats.durationStr} (Target: ${stats.targetStr})</div><div>• Edges: ${stats.edgesCount} ${stats.edgeTimesList.length ? '(' + stats.edgeTimesList.join(', ') + ')' : ''}</div><div>• Climaxes: ${stats.climaxesCount} • Active Screens: ${stats.screenCount} CAM</div>`;
  } else {
    speechEl.innerHTML = `<strong>¡Brutal sesión, ${userName}!</strong> Aguantaste <strong>${stats.durationStr}</strong> y resististe <strong>${stats.edgesCount} edge${stats.edgesCount === 1 ? '' : 's'}</strong> con ${stats.screenCount} pantalla${stats.screenCount === 1 ? '' : 's'} activa${stats.screenCount === 1 ? '' : 's'}. Ya dejé toda tu sesión guardada en tu historial.`;
    receiptEl.innerHTML = `<div>• Fecha: ${stats.nowDate}</div><div>• Duración total: ${stats.durationStr} (Meta: ${stats.targetStr})</div><div>• Edges: ${stats.edgesCount} ${stats.edgeTimesList.length ? '(' + stats.edgeTimesList.join(', ') + ')' : ''}</div><div>• Clímax: ${stats.climaxesCount} • Pantallas: ${stats.screenCount} CAM</div>`;
  }
  document.getElementById('sessionCompleteModal').classList.add('open');
}

function refreshAssistantBadges() {
  document.getElementById('savedCountTab').innerText = Object.keys(JSON.parse(localStorage.getItem('gc_sessions') || '{}')).length;
  document.getElementById('historyCountTab').innerText = JSON.parse(localStorage.getItem('gc_history') || '[]').length;
}

function renderSavedSessions() {
  const container = document.getElementById('savedSessionsContainer');
  const query = (document.getElementById('searchSessionInput').value || '').toLowerCase();
  const sessions = JSON.parse(localStorage.getItem('gc_sessions') || '{}');
  const keys = Object.keys(sessions).filter(k => k.toLowerCase().includes(query));
  container.innerHTML = keys.length === 0 ? `<p style="color:var(--text-muted); font-size:12px;">${t('noSavedSessions')}</p>` : '';
  keys.forEach(name => {
    const entry = sessions[name];
    const urls = Array.isArray(entry) ? entry : (entry.urls || []);
    const dur = Array.isArray(entry) ? 30 : (entry.duration ?? 30);
    const bpMode = !Array.isArray(entry) && entry.bodypicMode === 'boutinela';
    const row = document.createElement('div'); row.className = 'session-row';
    row.innerHTML = `<div><div class="session-title">${name} ${bpMode ? '<span style="color:#ff85c2; font-size:11px;">[+ Boutinelas]</span>' : ''}</div><div class="session-sub">${urls.length} CAM • Meta: ${dur === 0 ? t('freeShort') : dur + ' min'}</div></div><div style="display:flex; gap:6px;"><button class="btn btn-accent">${t('btnLoadStart')}</button><button class="btn btn-danger">✕</button></div>`;
    const btns = row.querySelectorAll('button');
    btns[0].onclick = async () => { clearAll(false); urls.forEach(u => createVideoCard(u, false)); autoSaveUrls(); resetSessionTracking(dur); closeModal('assistantModal'); if (bpMode) await triggerBoutinelasRandom(); };
    btns[1].onclick = () => { delete sessions[name]; localStorage.setItem('gc_sessions', JSON.stringify(sessions)); refreshAssistantBadges(); renderSavedSessions(); };
    container.appendChild(row);
  });
}

function renderHistory() {
  const container = document.getElementById('historyContainer');
  const history = JSON.parse(localStorage.getItem('gc_history') || '[]');
  document.getElementById('kpiTotalSessions').innerText = history.length;
  document.getElementById('kpiTotalEdges').innerText = history.reduce((acc, h) => acc + (h.edges || 0), 0);
  document.getElementById('kpiTotalMinutes').innerText = Math.round(history.reduce((acc, h) => acc + (h.seconds || 0), 0) / 60) + 'm';
  container.innerHTML = history.length === 0 ? `<p style="color:var(--text-muted); font-size:12px;">${t('noHistory')}</p>` : '';
  history.forEach(item => {
    const row = document.createElement('div'); row.className = 'session-row';
    const edgesDetail = item.edgeTimes && item.edgeTimes.length ? ` (${item.edgeTimes.join(', ')})` : '';
    const climaxesCount = typeof item.climaxes === 'number' ? item.climaxes : 1;
    row.innerHTML = `<div><div class="session-title">${item.duration} • Edges: ${item.edges}${edgesDetail} • Clímax: ${climaxesCount}</div><div class="session-sub">${item.date} • Meta: ${item.target} • ${item.screens} CAM</div></div>`;
    container.appendChild(row);
  });
}

function clearHistory() { localStorage.removeItem('gc_history'); refreshAssistantBadges(); renderHistory(); }

function exportBackupJson() {
  const backup = {
    version: 9, lang: currentLang, userName, title: localStorage.getItem('gc_title') || 'GOONCAVE',
    mainMessages, mainMsgSpeed, carouselMessages, carouselMsgSpeed,
    sessions: JSON.parse(localStorage.getItem('gc_sessions') || '{}'),
    history: JSON.parse(localStorage.getItem('gc_history') || '[]')
  };
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' }));
  a.download = `gooncave_backup_${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  showToast(currentLang === 'en' ? 'JSON backup exported' : 'Respaldo JSON exportado');
}

function importBackupJson(event) {
  const file = event.target.files[0]; if (!file) return;
  const reader = new FileReader();
  reader.onload = (e) => {
    try {
      const data = JSON.parse(e.target.result);
      if (data.userName) { userName = data.userName; localStorage.setItem('gc_username', userName); applyUserNameUI(); }
      if (data.title) { localStorage.setItem('gc_title', data.title); document.getElementById('brandTitle').innerText = data.title; }
      if (Array.isArray(data.mainMessages)) { mainMessages = data.mainMessages; localStorage.setItem('gc_messages', JSON.stringify(mainMessages)); }
      if (Array.isArray(data.carouselMessages)) { carouselMessages = data.carouselMessages; localStorage.setItem('gc_carousel_messages', JSON.stringify(carouselMessages)); }
      if (data.sessions) localStorage.setItem('gc_sessions', JSON.stringify(data.sessions));
      if (data.history) localStorage.setItem('gc_history', JSON.stringify(data.history));
      startMainMessageLoop(); startCarouselMessageLoop(); refreshAssistantBadges(); renderSavedSessions(); renderHistory();
      showToast(currentLang === 'en' ? 'Backup restored' : 'Respaldo restaurado');
    } catch { showToast(currentLang === 'en' ? 'Invalid JSON file' : 'Archivo JSON inválido'); }
  };
  reader.readAsText(file); event.target.value = '';
}
