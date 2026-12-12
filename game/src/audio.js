// Synthesized sound: no audio files, just WebAudio oscillators shaped
// into card snaps, ember hits and a slow archive-room drone. Starts only
// after the first user gesture, as browsers require.

let audioContext = null;
let muted = false;
let droneNodes = null;

export function setMuted(value) {
  muted = Boolean(value);
  if (muted) stopDrone();
}

export function isMuted() {
  return muted;
}

export function ensureAudio() {
  if (muted) return null;
  if (!audioContext) {
    const Ctor = window.AudioContext || window.webkitAudioContext;
    if (!Ctor) return null;
    audioContext = new Ctor();
  }
  if (audioContext.state === "suspended") audioContext.resume();
  return audioContext;
}

function tone({ freq, endFreq, type, seconds, gain, delay }) {
  const ctx = ensureAudio();
  if (!ctx) return;
  const start = ctx.currentTime + (delay || 0);
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type || "sine";
  osc.frequency.setValueAtTime(freq, start);
  if (endFreq) osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), start + seconds);
  amp.gain.setValueAtTime(0.0001, start);
  amp.gain.exponentialRampToValueAtTime(gain || 0.12, start + 0.012);
  amp.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
  osc.connect(amp).connect(ctx.destination);
  osc.start(start);
  osc.stop(start + seconds + 0.05);
}

function noiseBurst({ seconds, gain, filterFreq, delay }) {
  const ctx = ensureAudio();
  if (!ctx) return;
  const start = ctx.currentTime + (delay || 0);
  const length = Math.max(1, Math.floor(ctx.sampleRate * seconds));
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = filterFreq || 1200;
  const amp = ctx.createGain();
  amp.gain.setValueAtTime(gain || 0.1, start);
  amp.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
  source.connect(filter).connect(amp).connect(ctx.destination);
  source.start(start);
}

export function playCardSnap() {
  noiseBurst({ seconds: 0.09, gain: 0.16, filterFreq: 2400 });
  tone({ freq: 660, endFreq: 990, type: "triangle", seconds: 0.09, gain: 0.05 });
}

export function playAttackHit(big) {
  noiseBurst({ seconds: big ? 0.28 : 0.16, gain: big ? 0.3 : 0.2, filterFreq: 700 });
  tone({ freq: big ? 150 : 210, endFreq: 55, type: "sawtooth", seconds: big ? 0.3 : 0.18, gain: 0.14 });
}

export function playBlockGain() {
  tone({ freq: 392, type: "triangle", seconds: 0.16, gain: 0.1 });
  tone({ freq: 587, type: "triangle", seconds: 0.2, gain: 0.08, delay: 0.06 });
}

export function playHurt() {
  tone({ freq: 240, endFreq: 110, type: "square", seconds: 0.22, gain: 0.09 });
}

export function playHeal() {
  tone({ freq: 523, type: "sine", seconds: 0.25, gain: 0.09 });
  tone({ freq: 784, type: "sine", seconds: 0.32, gain: 0.09, delay: 0.1 });
}

export function playCoin() {
  tone({ freq: 1319, type: "square", seconds: 0.08, gain: 0.05 });
  tone({ freq: 1760, type: "square", seconds: 0.16, gain: 0.05, delay: 0.07 });
}

export function playPowerChime() {
  for (const [i, freq] of [440, 554, 659, 880].entries()) {
    tone({ freq, type: "sine", seconds: 0.34, gain: 0.08, delay: i * 0.07 });
  }
}

export function playTurnBell() {
  tone({ freq: 1047, type: "sine", seconds: 0.5, gain: 0.07 });
  tone({ freq: 2093, type: "sine", seconds: 0.3, gain: 0.03 });
}

export function playVictoryFanfare() {
  for (const [i, freq] of [523, 659, 784, 1047].entries()) {
    tone({ freq, type: "triangle", seconds: 0.42, gain: 0.12, delay: i * 0.13 });
  }
}

export function playDefeatDirge() {
  for (const [i, freq] of [392, 370, 311, 262].entries()) {
    tone({ freq, type: "sine", seconds: 0.55, gain: 0.11, delay: i * 0.22 });
  }
}

export function startDrone() {
  const ctx = ensureAudio();
  if (!ctx || droneNodes || muted) return;
  const gain = ctx.createGain();
  gain.gain.value = 0.016;
  const oscA = ctx.createOscillator();
  oscA.type = "sine";
  oscA.frequency.value = 110;
  const oscB = ctx.createOscillator();
  oscB.type = "sine";
  oscB.frequency.value = 164.8;
  const lfo = ctx.createOscillator();
  lfo.frequency.value = 0.07;
  const lfoGain = ctx.createGain();
  lfoGain.gain.value = 0.007;
  lfo.connect(lfoGain).connect(gain.gain);
  oscA.connect(gain);
  oscB.connect(gain);
  gain.connect(ctx.destination);
  oscA.start();
  oscB.start();
  lfo.start();
  droneNodes = { gain, oscA, oscB, lfo };
}

export function stopDrone() {
  if (!droneNodes) return;
  try {
    droneNodes.oscA.stop();
    droneNodes.oscB.stop();
    droneNodes.lfo.stop();
    droneNodes.gain.disconnect();
  } catch (error) {
    // Already stopped; silence is the goal either way.
  }
  droneNodes = null;
}
