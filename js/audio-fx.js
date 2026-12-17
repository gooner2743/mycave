let audioCtx = null;
let fxMasterGain = null;
let fxActiveNodes = [];
let currentFxMode = 'off';
let fxVolume = 0.45;

function initAudioContext() {
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    audioCtx = new AudioContextClass();
    fxMasterGain = audioCtx.createGain();
    fxMasterGain.gain.setValueAtTime(0, audioCtx.currentTime);
    fxMasterGain.connect(audioCtx.destination);
  }
  if (audioCtx.state === 'suspended') audioCtx.resume();
}

function stopCurrentFxNodes() {
  fxActiveNodes.forEach(node => {
    try {
      if (typeof node.stop === 'function') node.stop();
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
      output[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.11;
      b6 = white * 0.115926;
    }
  } else {
    let lastOut = 0.0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      output[i] = (lastOut + (0.02 * white)) / 1.02;
      lastOut = output[i];
      output[i] *= 3.5;
    }
  }
  return buffer;
}

function changeFxSound(mode) {
  currentFxMode = mode;
  const panel = document.getElementById('fxFloatingPanel');
  const btn = document.getElementById('fxToggleBtn');
  if (mode === 'off') {
    if (audioCtx && fxMasterGain) {
      fxMasterGain.gain.setTargetAtTime(0, audioCtx.currentTime, 0.08);
      setTimeout(stopCurrentFxNodes, 220);
    }
    panel.classList.remove('playing');
    btn.classList.remove('btn-active');
    return;
  }
  initAudioContext();
  stopCurrentFxNodes();
  panel.classList.add('playing');
  btn.classList.add('btn-active');
  const now = audioCtx.currentTime;
  fxMasterGain.gain.cancelScheduledValues(now);
  fxMasterGain.gain.setValueAtTime(0.001, now);
  fxMasterGain.gain.setTargetAtTime(fxVolume, now, 0.25);

  if (mode === 'brown' || mode === 'pink' || mode === 'white') {
    const src = audioCtx.createBufferSource();
    src.buffer = createNoiseBuffer(mode);
    src.loop = true;
    const filter = audioCtx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = mode === 'brown' ? 380 : (mode === 'pink' ? 1400 : 2800);
    src.connect(filter);
    filter.connect(fxMasterGain);
    src.start();
    fxActiveNodes.push(src, filter);
  } else if (mode === 'drone55') {
    const osc1 = audioCtx.createOscillator();
    const osc2 = audioCtx.createOscillator();
    const filter = audioCtx.createBiquadFilter();
    const lfo = audioCtx.createOscillator();
    const lfoGain = audioCtx.createGain();
    const subGain = audioCtx.createGain();
    osc1.type = 'sawtooth'; osc1.frequency.value = 55;
    osc2.type = 'triangle'; osc2.frequency.value = 55.4;
    filter.type = 'lowpass'; filter.frequency.value = 165; filter.Q.value = 3.2;
    lfo.type = 'sine'; lfo.frequency.value = 0.14; lfoGain.gain.value = 55;
    subGain.gain.value = 0.55;
    lfo.connect(lfoGain); lfoGain.connect(filter.frequency);
    osc1.connect(filter); osc2.connect(filter); filter.connect(subGain); subGain.connect(fxMasterGain);
    osc1.start(); osc2.start(); lfo.start();
    fxActiveNodes.push(osc1, osc2, filter, lfo, lfoGain, subGain);
  } else if (mode === 'theta') {
    const merger = audioCtx.createChannelMerger(2);
    const oscL = audioCtx.createOscillator();
    const oscR = audioCtx.createOscillator();
    const toneGain = audioCtx.createGain();
    oscL.type = 'sine'; oscL.frequency.value = 140;
    oscR.type = 'sine'; oscR.frequency.value = 146;
    toneGain.gain.value = 0.38;
    oscL.connect(merger, 0, 0); oscR.connect(merger, 0, 1);
    merger.connect(toneGain); toneGain.connect(fxMasterGain);
    oscL.start(); oscR.start();
    fxActiveNodes.push(oscL, oscR, merger, toneGain);
  } else if (mode === 'hypno432') {
    const freqs = [108, 216, 324, 432];
    const filter = audioCtx.createBiquadFilter();
    filter.type = 'lowpass'; filter.frequency.value = 480;
    const padGain = audioCtx.createGain(); padGain.gain.value = 0.22;
    freqs.forEach((f, idx) => {
      const osc = audioCtx.createOscillator();
      osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.value = f + (idx * 0.35);
      osc.connect(filter);
      osc.start();
      fxActiveNodes.push(osc);
    });
    filter.connect(padGain); padGain.connect(fxMasterGain);
    fxActiveNodes.push(filter, padGain);
  }
}

function updateFxVolume(val) {
  fxVolume = Math.max(0, Math.min(1, parseInt(val, 10) / 100));
  document.getElementById('fxVolPct').innerText = `${val}%`;
  if (audioCtx && fxMasterGain && currentFxMode !== 'off' && !panicActive) {
    fxMasterGain.gain.setTargetAtTime(fxVolume, audioCtx.currentTime, 0.05);
  }
}

function toggleFxDrawer() {
  document.getElementById('fxFloatingPanel').classList.toggle('open');
}
