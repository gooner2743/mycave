// Both clocks use the same monotonic timeline, excluding manual pause and panic.
const SessionClock = (() => {
  const el = key => document.getElementById(key);
  const t = (es,en) => sessLang()==='en' ? en : es;
  let accumulated = 0, anchor = null;
  let phase = 'idle', zero = 0, frame = 0, best = null, rounds = 0, result = 0;
  let lastState = '';
  const elapsed = () => accumulated + (anchor === null ? 0 : performance.now()-anchor);
  const stopwatch = ms => formatSessionTime(ms / 1000) + '.' + String(Math.floor(ms / 10) % 100).padStart(2,'0');

  function sync() {
    accumulated = elapsed();
    anchor = sessionRunning && !sessionPaused && !panicActive ? performance.now() : null;
    sessionElapsedSec = Math.floor(accumulated/1000);
    render();
  }
  function reset() {
    accumulated = 0;
    anchor = sessionRunning && !panicActive ? performance.now() : null;
    best = null;
    rounds = 0;
    cancel();
    extendMenu(false);
  }
  function extendMenu(show = el('timeOptions').hidden) {
    el('timeOptions').hidden = !show;
    el('moreTime').setAttribute('aria-expanded',String(show));
  }
  document.addEventListener('click', e => {
    if(!e.target.closest('#moreTime')) extendMenu(false);
  });
  function label(key, text) {
    el(key).title = text;
    el(key).setAttribute('aria-label',text);
  }
  function render() {
    const target = sessionTargetMin * 60;
    const remaining = target-sessionElapsedSec;
    const progress = target ? Math.min(100,100*sessionElapsedSec/target) : 0;
    const paused = sessionPaused || panicActive;
    const state = !sessionRunning ? t('Listo','Ready') : paused ? t('Pausa','Paused') :
      target && remaining<=0 ? t('Meta cumplida','Goal reached') : t('En curso','Live');
    el('sessionBar').classList.toggle('clock-paused',paused || !sessionRunning);
    el('clockStatus').textContent = state;
    el('elapsedDisplay').textContent = formatSessionTime(sessionElapsedSec);
    el('targetDisplay').textContent = target ? t('Meta ','Goal ')+formatSessionTime(target) : '∞';
    el('remainingDisplay').textContent = !target ? t('Tiempo libre','Open session') :
      remaining > 0 ? formatSessionTime(remaining)+t(' restantes',' left') :
      remaining===0 ? t('Meta cumplida','Goal reached') : '+'+formatSessionTime(-remaining)+t(' extra',' overtime');
    el('progressPctBadge').textContent = target ? Math.floor(progress)+'%' : '';
    el('sessionProgressFill').style.width = progress+'%';
    el('clockTrack').classList.toggle('untimed',!target);
    if (target) el('clockTrack').setAttribute('aria-valuenow',Math.floor(progress));
    else el('clockTrack').removeAttribute('aria-valuenow');
    el('clockTrack').setAttribute('aria-label',t('Progreso de sesión','Session progress'));
    el('edgeCountDisplay').textContent = sessionEdges;
    el('cumCountDisplay').textContent = sessionClimax;
    el('pauseGlyph').setAttribute('d',paused || !sessionRunning ? 'M7 5v14l11-7z' : 'M8 5v14M16 5v14');
    label('pauseTimerBtn',paused || !sessionRunning ? t('Continuar','Resume') : t('Pausar','Pause'));
    label('clockStats',t('Ver estadísticas','Show stats'));
    label('moreTime',t('Sumar minutos','Add minutes'));
    label('edgeAction','+ Edge [E] · '+sessionEdges);
    label('cumAction','Cum [C] · '+sessionClimax);
    label('betaToggle',phase==='idle' ? t('Empezar Beta Prejac','Start Beta Prejac') : t('Cerrar Beta Prejac','Close Beta Prejac'));
    el('betaToggle').disabled = sessionPaused && phase==='idle';
    paint();
  }

  function paint() {
    cancelAnimationFrame(frame);
    const panel = el('sprint');
    const paused = sessionPaused || panicActive;
    const delta = elapsed()-zero;
    if (phase==='ready' && delta>=0) phase='running';
    const state = [phase,paused,sessLang()].join('-');
    if (lastState!==state) {
      lastState=state;
      const ready=phase==='ready', done=phase==='result', active=phase!=='idle';
      panel.hidden=!active;
      panel.dataset.phase=phase;
      panel.classList.toggle('on-hold',paused);
      el('betaToggle').setAttribute('aria-pressed',String(active));
      el('cumAction').disabled=active && (ready || paused || done);
      el('sprintStop').hidden=ready || done;
      el('sprintStop').disabled=paused;
      el('sprintSize').hidden=ready || done;
      label('sprintSize',t('Cambiar tamaño','Resize timer'));
      el('sprintAgain').hidden=!done;
      el('sprintAgain').disabled=paused;
      el('sprintClose').textContent=done?t('Cerrar','Close'):t('Cancelar','Cancel');
      el('sprintStatus').textContent=done?t('Tu tiempo','Your time'):paused?t('Pausa','Paused'):
        ready?t('Prepárate','Get ready'):t('En marcha','Running');
      el('sprintDetail').textContent=done ?
        t('Mejor marca','Best')+' '+stopwatch(best)+'  ·  '+t('Rondas','Rounds')+' '+rounds :
        ready?t('Empieza al llegar a cero','Starts at zero'):t('Pulsa Cum o la tecla C','Press Cum or the C key');
    }
    if (phase==='idle') return;
    const text=phase==='ready'?String(Math.ceil(-delta/1000)):stopwatch(phase==='result'?result:Math.max(0,delta));
    const display=el('sprintTime');
    if (display.textContent!==text) {
      display.textContent=text;
      if (phase==='ready' && !matchMedia('(prefers-reduced-motion: reduce)').matches)
        display.animate([{transform:'scale(1.18)'},{transform:'scale(1)'}], {duration:320,easing:'ease-out'});
    }
    if (!paused && phase!=='result') frame=requestAnimationFrame(paint);
  }
  function cancel() {
    phase='idle';
    paint();
  }
  function begin() {
    if (panicActive || sessionPaused) return;
    if (!sessionRunning) startSessionTimer(sessionTargetMin);
    zero=elapsed()+3000;
    if (el('sprint').classList.contains('compact')) compact();
    phase='ready';
    render();
  }
  function toggle() {
    if (phase==='idle') begin();
    else {cancel();render()}
  }
  function record() {
    if (phase==='idle') return 'normal';
    const ms=elapsed()-zero;
    if (phase==='result' || ms<0 || sessionPaused || panicActive) return false;
    result=Math.floor(ms);
    best=best===null ? result : Math.min(result,best);
    rounds++;
    phase='result';
    paint();
    return 'round';
  }
  function summary(entry) {
    if (!Number.isFinite(entry.bestSprintMs) || !Number.isInteger(entry.sprintRounds)) return '';
    return 'Beta Prejac · '+t('Mejor marca','Best')+' '+stopwatch(entry.bestSprintMs)+' · '+t('Rondas','Rounds')+' '+entry.sprintRounds;
  }
  function compact() {
    const small=el('sprint').classList.toggle('compact');
    el('sprintSize').textContent=small?'+':'−';
    el('sprintSize').setAttribute('aria-pressed',String(small));
  }
  return {compact, reset, sync, render, elapsed, extendMenu, begin, toggle, cancel, record, summary,
    stats:()=>rounds ? {bestSprintMs:best,sprintRounds:rounds} : {}};
})();
