// audio.js — every sound synthesized with WebAudio, no files: river wash,
// footsteps, the ferry bell's true note, moth chimes, UI ticks.

let ctx = null, master = null;

export function ensureAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain(); master.gain.value = 0.5; master.connect(ctx.destination);
    riverWash();
  } catch { ctx = null; }
}

function tone(freq, dur, type = 'sine', vol = 0.2, slideTo = null, delay = 0) {
  if (!ctx) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator(), g = ctx.createGain();
  osc.type = type; osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(vol, t0 + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g); g.connect(master);
  osc.start(t0); osc.stop(t0 + dur + 0.05);
}

function noise(dur, vol, freq, delay = 0) {
  if (!ctx) return;
  const t0 = ctx.currentTime + delay;
  const len = Math.floor(ctx.sampleRate * dur);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource(); src.buffer = buf;
  const filter = ctx.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = freq;
  const g = ctx.createGain(); g.gain.value = vol;
  src.connect(filter); filter.connect(g); g.connect(master);
  src.start(t0);
}

function riverWash() {
  const len = ctx.sampleRate * 3;
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) { last = last * 0.97 + (Math.random() * 2 - 1) * 0.03; data[i] = last * 2.4; }
  const src = ctx.createBufferSource(); src.buffer = buf; src.loop = true;
  const filter = ctx.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = 420;
  const g = ctx.createGain(); g.gain.value = 0.16;
  const lfo = ctx.createOscillator(); lfo.frequency.value = 0.13;
  const lfoGain = ctx.createGain(); lfoGain.gain.value = 0.06;
  lfo.connect(lfoGain); lfoGain.connect(g.gain);
  src.connect(filter); filter.connect(g); g.connect(master);
  src.start(); lfo.start();
}

export const sfx = {
  tick()  { tone(880, 0.07, 'triangle', 0.08); },
  step()  { noise(0.07, 0.05, 700); },
  pickup(){ tone(660, 0.12, 'triangle', 0.14); tone(990, 0.16, 'triangle', 0.12, null, 0.07); },
  thud()  { tone(110, 0.22, 'sine', 0.3, 55); noise(0.12, 0.1, 300); },
  splash(){ noise(0.5, 0.16, 900); },
  // the ferry bell: a true note has harmonics that agree with each other
  bellTrue() {
    for (const [f, v] of [[392, 0.34], [784, 0.2], [1175, 0.12], [1568, 0.07], [587, 0.1]]) {
      tone(f, 2.6, 'sine', v);
    }
  },
  bellBroken() { tone(196, 0.5, 'square', 0.07, 150); noise(0.2, 0.06, 500); },
  chime() { [1318, 1760, 2349].forEach((f, i) => tone(f, 0.7, 'sine', 0.09, null, i * 0.09)); },
  creak() { tone(140, 0.4, 'sawtooth', 0.04, 90); },
  dawn()  { [523, 659, 784, 1046].forEach((f, i) => tone(f, 1.6, 'triangle', 0.13, null, i * 0.22)); },
};
