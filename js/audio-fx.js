let audioCtx = null;
let fxMasterGain = null;
let fxCompressor = null;
let fxActiveNodes = [];
let currentFxMode = 'off';
let fxVolume = 0.45;
let fxMuted = false;
let fxStopTimeout = null;

function initAudioContext() {
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    audioCtx = new AudioContextClass();

    fxMasterGain = audioCtx.createGain();
    fxMasterGain.gain.setValueAtTime(0, audioCtx.currentTime);

    // Compresor/limitador suave para que todos los presets suenen potentes y parejos
    fxCompressor = audioCtx.createDynamicsCompressor();
    fxCompressor.threshold.setValueAtTime(-16, audioCtx.currentTime);
    fxCompressor.knee.setValueAtTime(18, audioCtx.currentTime);
    fxCompressor.ratio.setValueAtTime(4, audioCtx.currentTime);
    fxCompressor.attack.setValueAtTime(0.01, audioCtx.currentTime);
    fxCompressor.release.setValueAtTime(0.18, audioCtx.currentTime);

    fxMasterGain.connect(fxCompressor);
    fxCompressor.connect(audioCtx.destination);
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
}

function stopCurrentFxNodes() {
  if (fxStopTimeout) {
    clearTimeout(fxStopTimeout);
    fxStopTimeout = null;
  }
  fxActiveNodes.forEach(node => {
    try {
      if (typeof node.stop === 'function') node.stop();
    } catch (e) {}
    try {
      if (typeof node.disconnect === 'function') node.disconnect();
    } catch (e) {}
  });
  fxActiveNodes = [];
}

function createNoiseBuffer(type) {
  const bufferSize = audioCtx.sampleRate * 4;
  const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
  const output = buffer.getChannelData(0);
  if (type === 'white') {
    for (let i = 0; i < bufferSize; i++) output[i] = Math.random() * 2 - 1;
  } else if (type === 'pink') {
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      output[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.12;
      b6 = white * 0.115926;
    }
  } else {
    let lastOut = 0.0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      output[i] = (lastOut + (0.02 * white)) / 1.02;
      lastOut = output[i];
      output[i] *= 3.8;
    }
  }
  return buffer;
}

function getTargetMasterGain() {
  // Curva perceptiva con boost para que 100% sea realmente fuerte y 45–50% ya suene lleno
  return Math.pow(fxVolume, 1.15) * 1.6;
}

function isFxBlockedByState() {
  return fxMuted || (typeof panicActive !== 'undefined' && panicActive);
}

function getEffectiveMasterGain() {
  return isFxBlockedByState() ? 0 : getTargetMasterGain();
}

function syncFxGain(timeConstant = 0.05) {
  if (!audioCtx || !fxMasterGain || currentFxMode === 'off') return;
  if (audioCtx.state === 'suspended' && !isFxBlockedByState()) {
    audioCtx.resume().catch(() => {});
  }
  const now = audioCtx.currentTime;
  fxMasterGain.gain.cancelScheduledValues(now);
  fxMasterGain.gain.setTargetAtTime(getEffectiveMasterGain(), now, timeConstant);
}

function setFxMuted(muted) {
  fxMuted = !!muted;
  const muteBtn = document.getElementById('fxMuteBtn');
  if (muteBtn) {
    muteBtn.classList.toggle('btn-active', fxMuted);
    muteBtn.setAttribute('aria-pressed', fxMuted ? 'true' : 'false');
  }
  syncFxGain(0.04);
}

function toggleFxMute() {
  setFxMuted(!fxMuted);
  return fxMuted;
}

function isFxMuted() {
  return fxMuted;
}

function changeFxSound(mode) {
  if (fxStopTimeout) {
    clearTimeout(fxStopTimeout);
    fxStopTimeout = null;
  }

  currentFxMode = mode;
  const panel = document.getElementById('fxFloatingPanel');
  const btn = document.getElementById('fxToggleBtn');

  if (mode === 'off') {
    if (audioCtx && fxMasterGain) {
      const now = audioCtx.currentTime;
      fxMasterGain.gain.cancelScheduledValues(now);
      fxMasterGain.gain.setTargetAtTime(0, now, 0.08);
      fxStopTimeout = setTimeout(() => {
        fxStopTimeout = null;
        if (currentFxMode === 'off') stopCurrentFxNodes();
      }, 220);
    } else {
      stopCurrentFxNodes();
    }
    if (panel) panel.classList.remove('playing');
    if (btn) btn.classList.remove('btn-active');
    return;
  }

  initAudioContext();
  stopCurrentFxNodes();
  if (panel) panel.classList.add('playing');
  if (btn) btn.classList.add('btn-active');

  const now = audioCtx.currentTime;
  fxMasterGain.gain.cancelScheduledValues(now);
  if (isFxBlockedByState()) {
    fxMasterGain.gain.setValueAtTime(0, now);
  } else {
    fxMasterGain.gain.setValueAtTime(0.001, now);
    fxMasterGain.gain.setTargetAtTime(getTargetMasterGain(), now, 0.22);
  }

  if (mode === 'brown' || mode === 'pink' || mode === 'white') {
    const src = audioCtx.createBufferSource();
    src.buffer = createNoiseBuffer(mode);
    src.loop = true;
    const filter = audioCtx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = mode === 'brown' ? 420 : (mode === 'pink' ? 1400 : 2800);
    const g = audioCtx.createGain();
    g.gain.value = mode === 'brown' ? 0.9 : (mode === 'pink' ? 0.65 : 0.35);
    src.connect(filter);
    filter.connect(g);
    g.connect(fxMasterGain);
    src.start();
    fxActiveNodes.push(src, filter, g);

  } else if (mode === 'drone55') {
    // Dark Sub-Drone mejorado: sub + octava media cálida para máxima presencia
    const oscSub = audioCtx.createOscillator();
    const oscMid = audioCtx.createOscillator();
    const oscDet = audioCtx.createOscillator();
    const filter = audioCtx.createBiquadFilter();
    const lfo = audioCtx.createOscillator();
    const lfoGain = audioCtx.createGain();
    const subGain = audioCtx.createGain();

    oscSub.type = 'sawtooth'; oscSub.frequency.value = 55;
    oscMid.type = 'triangle'; oscMid.frequency.value = 110.2;
    oscDet.type = 'sawtooth'; oscDet.frequency.value = 55.45;

    filter.type = 'lowpass'; filter.frequency.value = 260; filter.Q.value = 3.5;
    lfo.type = 'sine'; lfo.frequency.value = 0.16; lfoGain.gain.value = 95;
    subGain.gain.value = 0.72;

    lfo.connect(lfoGain); lfoGain.connect(filter.frequency);
    oscSub.connect(filter); oscMid.connect(filter); oscDet.connect(filter);
    filter.connect(subGain); subGain.connect(fxMasterGain);

    oscSub.start(); oscMid.start(); oscDet.start(); lfo.start();
    fxActiveNodes.push(oscSub, oscMid, oscDet, filter, lfo, lfoGain, subGain);

  } else if (mode === 'theta') {
    // Theta Binaural (6Hz) potenciado + colchón armónico estéreo
    const merger = audioCtx.createChannelMerger(2);
    const oscL = audioCtx.createOscillator();
    const oscR = audioCtx.createOscillator();
    const subL = audioCtx.createOscillator();
    const subR = audioCtx.createOscillator();
    const toneGain = audioCtx.createGain();

    oscL.type = 'sine'; oscL.frequency.value = 180;
    oscR.type = 'sine'; oscR.frequency.value = 186;
    subL.type = 'triangle'; subL.frequency.value = 90;
    subR.type = 'triangle'; subR.frequency.value = 93;
    toneGain.gain.value = 0.65;

    oscL.connect(merger, 0, 0); subL.connect(merger, 0, 0);
    oscR.connect(merger, 0, 1); subR.connect(merger, 0, 1);
    merger.connect(toneGain); toneGain.connect(fxMasterGain);

    oscL.start(); oscR.start(); subL.start(); subR.start();
    fxActiveNodes.push(oscL, oscR, subL, subR, merger, toneGain);

  } else if (mode === 'hypno432') {
    // Hypno Pad Profundo (432Hz)
    const freqs = [108, 216, 324, 432];
    const filter = audioCtx.createBiquadFilter();
    filter.type = 'lowpass'; filter.frequency.value = 540;
    const padGain = audioCtx.createGain(); padGain.gain.value = 0.34;
    freqs.forEach((f, idx) => {
      const osc = audioCtx.createOscillator();
      osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.value = f + (idx * 0.4);
      osc.connect(filter);
      osc.start();
      fxActiveNodes.push(osc);
    });
    filter.connect(padGain); padGain.connect(fxMasterGain);
    fxActiveNodes.push(filter, padGain);

  } else if (mode === 'abyss42') {
    // Abyssal Bass Pulse (42Hz): bajo muy profundo que respira lento
    const osc1 = audioCtx.createOscillator();
    const osc2 = audioCtx.createOscillator();
    const filter = audioCtx.createBiquadFilter();
    const amp = audioCtx.createGain();
    const lfo = audioCtx.createOscillator();
    const lfoDepth = audioCtx.createGain();

    osc1.type = 'sawtooth'; osc1.frequency.value = 42;
    osc2.type = 'sine'; osc2.frequency.value = 84.3;
    filter.type = 'lowpass'; filter.frequency.value = 210; filter.Q.value = 4.2;

    amp.gain.value = 0.55;
    lfo.type = 'sine'; lfo.frequency.value = 0.28;
    lfoDepth.gain.value = 0.28;
    lfo.connect(lfoDepth); lfoDepth.connect(amp.gain);

    osc1.connect(filter); osc2.connect(filter);
    filter.connect(amp); amp.connect(fxMasterGain);

    osc1.start(); osc2.start(); lfo.start();
    fxActiveNodes.push(osc1, osc2, filter, amp, lfo, lfoDepth);

  } else if (mode === 'gamma40') {
    // Gamma Trance Binaural (40Hz): más brillante e hipnótico
    const merger = audioCtx.createChannelMerger(2);
    const oscL = audioCtx.createOscillator();
    const oscR = audioCtx.createOscillator();
    const pad = audioCtx.createOscillator();
    const filter = audioCtx.createBiquadFilter();
    const g = audioCtx.createGain();

    oscL.type = 'sine'; oscL.frequency.value = 220;
    oscR.type = 'sine'; oscR.frequency.value = 260;
    pad.type = 'triangle'; pad.frequency.value = 110;
    filter.type = 'lowpass'; filter.frequency.value = 620;
    g.gain.value = 0.52;

    oscL.connect(merger, 0, 0); oscR.connect(merger, 0, 1);
    pad.connect(merger, 0, 0); pad.connect(merger, 0, 1);
    merger.connect(filter); filter.connect(g); g.connect(fxMasterGain);

    oscL.start(); oscR.start(); pad.start();
    fxActiveNodes.push(oscL, oscR, pad, merger, filter, g);

  } else if (mode === 'velvet98') {
    // Velvet Sub-Choir (98Hz): acorde oscuro tipo coro sintético
    const freqs = [98, 146.83, 196, 233.08];
    const filter = audioCtx.createBiquadFilter();
    filter.type = 'lowpass'; filter.frequency.value = 440; filter.Q.value = 2.6;
    const lfo = audioCtx.createOscillator();
    const lfoGain = audioCtx.createGain();
    lfo.type = 'sine'; lfo.frequency.value = 0.11; lfoGain.gain.value = 190;
    lfo.connect(lfoGain); lfoGain.connect(filter.frequency);

    const g = audioCtx.createGain(); g.gain.value = 0.36;
    freqs.forEach((f, i) => {
      const osc = audioCtx.createOscillator();
      osc.type = i === 0 ? 'sawtooth' : 'triangle';
      osc.frequency.value = f + (i % 2 === 0 ? 0.35 : -0.35);
      osc.connect(filter);
      osc.start();
      fxActiveNodes.push(osc);
    });
    filter.connect(g); g.connect(fxMasterGain);
    lfo.start();
    fxActiveNodes.push(filter, lfo, lfoGain, g);

  } else if (mode === 'delta25') {
    // Delta Deep Drift (2.5Hz): ultra grave y envolvente
    const merger = audioCtx.createChannelMerger(2);
    const oscL = audioCtx.createOscillator();
    const oscR = audioCtx.createOscillator();
    const sub = audioCtx.createOscillator();
    const g = audioCtx.createGain();

    oscL.type = 'sine'; oscL.frequency.value = 128;
    oscR.type = 'sine'; oscR.frequency.value = 130.5;
    sub.type = 'sine'; sub.frequency.value = 64;
    g.gain.value = 0.68;

    oscL.connect(merger, 0, 0); oscR.connect(merger, 0, 1);
    sub.connect(merger, 0, 0); sub.connect(merger, 0, 1);
    merger.connect(g); g.connect(fxMasterGain);

    oscL.start(); oscR.start(); sub.start();
    fxActiveNodes.push(oscL, oscR, sub, merger, g);

  } else if (mode === 'heartbeat') {
    // Neon Heartbeat Drone: drone grave + pulso rítmico hipnótico
    const osc = audioCtx.createOscillator();
    const oscHarm = audioCtx.createOscillator();
    const filter = audioCtx.createBiquadFilter();
    const pulseGain = audioCtx.createGain();
    const lfo = audioCtx.createOscillator();
    const lfoScale = audioCtx.createGain();

    osc.type = 'sawtooth'; osc.frequency.value = 65.41;
    oscHarm.type = 'triangle'; oscHarm.frequency.value = 130.81;
    filter.type = 'lowpass'; filter.frequency.value = 280; filter.Q.value = 3.8;

    pulseGain.gain.value = 0.45;
    lfo.type = 'sine'; lfo.frequency.value = 1.15;
    lfoScale.gain.value = 0.34;
    lfo.connect(lfoScale); lfoScale.connect(pulseGain.gain);

    osc.connect(filter); oscHarm.connect(filter);
    filter.connect(pulseGain); pulseGain.connect(fxMasterGain);

    osc.start(); oscHarm.start(); lfo.start();
    fxActiveNodes.push(osc, oscHarm, filter, pulseGain, lfo, lfoScale);
  }
}

function updateFxVolume(val) {
  const parsed = parseInt(val, 10);
  if (Number.isNaN(parsed)) return;
  const clamped = Math.max(0, Math.min(100, parsed));
  fxVolume = clamped / 100;
  const pct = document.getElementById('fxVolPct');
  if (pct) pct.innerText = `${clamped}%`;
  syncFxGain(0.05);
}

function toggleFxDrawer() {
  const panel = document.getElementById('fxFloatingPanel');
  if (panel) panel.classList.toggle('open');
}

// Metrónomo: canal independiente del sintetizador, reloj compartido con el pulso.
let beatMuted = false;
let beatBus = null;
let beatTimer = null;

// Synthesize one short, reusable percussion sample per timbre. The pitch
// envelope is integrated so that changing frequency introduces no clicks.
const beatSamples = new Map();
let previewBus = null;

function getBeatSample(ctx, tone) {
  const key = tone + ':' + ctx.sampleRate;
  if (beatSamples.has(key)) return beatSamples.get(key);
  const wood = tone === 'wood';
  const soft = tone === 'soft';
  const duration = wood ? .14 : soft ? .26 : .28;
  const sample = ctx.createBuffer(1, Math.ceil(duration * ctx.sampleRate), ctx.sampleRate);
  const data = sample.getChannelData(0);
  const tau = 2 * Math.PI;
  let seed = 81;
  for (let i = 0; i < data.length; i++) {
    const t = i / ctx.sampleRate;
    seed = (seed * 16807) % 2147483647;
    const noise = seed / 1073741824 - 1;
    const attack = 1 - Math.exp(-t / (soft ? .004 : .0009));
    const release = Math.min(1, (duration - t) / .012);
    let value;
    if (wood) {
      value = .65 * Math.sin(tau * 510 * t) * Math.exp(-t * 36)
        + .28 * Math.sin(tau * 825 * t) * Math.exp(-t * 60)
        + .17 * noise * Math.exp(-t * 160);
    } else if (soft) {
      value = (.69 * Math.sin(tau * 196 * t) + .18 * Math.sin(tau * 392 * t)) * Math.exp(-t * 19);
    } else {
      const phase = tau * (68 * t + 2.4 * (1 - Math.exp(-t / .016)));
      const body = Math.sin(phase) + .36 * Math.sin(phase * 2) + .17 * Math.sin(phase * 3);
      value = .86 * Math.tanh(body * 1.55) * Math.exp(-t * 16)
        + .14 * noise * Math.exp(-t * 215);
    }
    data[i] = value * attack * release;
  }
  beatSamples.set(key, sample);
  return sample;
}

function playBeat(bus, tone, time) {
  const source = audioCtx.createBufferSource();
  source.buffer = getBeatSample(audioCtx, tone);
  source.connect(bus);
  source.start(time);
}

function setBeatTone(value) {
  const tone = ['wood','soft'].includes(value) ? value : 'kick';
  document.getElementById('beatTone').value = tone;
  document.getElementById('wizardTone').value = tone;
  scheduleAutosave();
}

function stopPreview() {
  previewBus?.disconnect();
  previewBus = null;
}

function previewBeat() {
  stopPreview();
  if (panicActive || globalAudioMuted || beatMuted || !beatSettings().beatVolume) {
    showToast(appT('soundMuted'));
    return;
  }
  prepareBeatAudio();
  if (!audioCtx) return;
  const bus = audioCtx.createGain();
  previewBus = bus;
  bus.gain.value = beatSettings().beatVolume / 100;
  bus.connect(audioCtx.destination);
  const step = 60 / normalizeBpm(document.getElementById('wizardRate').value);
  const start = audioCtx.currentTime + .02;
  for (let i=0; i<3; i++) playBeat(bus, document.getElementById('wizardTone').value, start + i*step);
  setTimeout(() => { if (previewBus === bus) stopPreview(); }, 350 + step*2000);
}

function prepareBeatAudio() {
  try { initAudioContext(); }
  catch (error) { console.warn('Web Audio no disponible', error); }
}

function beatSettings() {
  return { beatTone: document.getElementById('beatTone').value, beatVolume: Number(document.getElementById('beatVolume').value), beatMuted };
}

function syncBeatOutput() {
  stopPreview();
  const { beatVolume } = beatSettings();
  const button = document.getElementById('beatMute');
  button.textContent = beatMuted || !beatVolume ? '🔇' : '🔊';
  button.setAttribute('aria-pressed', String(beatMuted));
  button.title = appT('beatMute');
  button.setAttribute('aria-label', button.title);
  document.getElementById('beatVolume').setAttribute('aria-label', appT('beatLevel'));
  if (beatBus) {
    const silent = beatMuted || globalAudioMuted || panicActive;
    beatBus.gain.setValueAtTime(silent ? 0 : beatVolume / 100, audioCtx.currentTime);
  }
}

function toggleBeatMute() {
  beatMuted = !beatMuted;
  syncBeatOutput();
  scheduleAutosave();
}

function setBeatVolume(value) {
  document.getElementById('beatVolume').value = value;
  syncBeatOutput();
  scheduleAutosave();
}

function stopBeat() {
  stopPreview();
  clearInterval(beatTimer);
  beatTimer = null;
  beatBus?.disconnect();
  beatBus = null;
}

function restartBeat() {
  stopBeat();
  document.body.classList.toggle('beat-paused', sessionPaused || panicActive);
  if (!document.body.classList.contains('bpm-active') || sessionPaused || panicActive) return;
  prepareBeatAudio();
  if (!audioCtx || audioCtx.state === 'closed') return;
  beatBus = audioCtx.createGain();
  beatBus.connect(audioCtx.destination);
  syncBeatOutput();
  const period = 60 / normalizeBpm(document.getElementById('bpmInput').value);
  const origin = audioCtx.currentTime + 0.035;
  let next = origin;
  function schedule() {
    const now = audioCtx.currentTime;
    // Saltar pulsos vencidos al regresar de una pestaña suspendida.
    if (next < now) next += Math.ceil((now - next) / period) * period;
    if (next > now + 0.12) return;
    playBeat(beatBus, document.getElementById('beatTone').value, next);
    next += period;
    const pulse = document.getElementById('pulseVignette').getAnimations()
      .find(animation => animation.animationName === 'bpmFourEdges');
    if (pulse) pulse.currentTime = (now - origin) * 1000;
  }
  schedule();
  beatTimer = setInterval(schedule, 45);
}
