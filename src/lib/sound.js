// Procedural sound effects via the Web Audio API — no asset files needed.
let _ctx = null;
let _enabled = true;

function ac() {
  if (typeof window === "undefined") return null;
  if (!_ctx) {
    try { _ctx = new (window.AudioContext || window.webkitAudioContext)(); }
    catch { return null; }
  }
  if (_ctx.state === "suspended") _ctx.resume();
  return _ctx;
}

export function setSoundEnabled(v) { _enabled = v; }
export function isSoundEnabled() { return _enabled; }

function tone(freq, dur, { type = "sine", vol = 0.2, attack = 0.005, decay = null, when = 0 } = {}) {
  const ctx = ac(); if (!ctx || !_enabled) return;
  const t = ctx.currentTime + when;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  gain.gain.setValueAtTime(0, t);
  gain.gain.linearRampToValueAtTime(vol, t + attack);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + (decay ?? dur));
  osc.connect(gain); gain.connect(ctx.destination);
  osc.start(t); osc.stop(t + dur + 0.05);
}

function noise(dur, { vol = 0.3, when = 0, filterFreq = 1200 } = {}) {
  const ctx = ac(); if (!ctx || !_enabled) return;
  const t = ctx.currentTime + when;
  const buf = ctx.createBuffer(1, ctx.sampleRate * dur, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  const src = ctx.createBufferSource(); src.buffer = buf;
  const filter = ctx.createBiquadFilter(); filter.type = "lowpass"; filter.frequency.value = filterFreq;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(vol, t);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(filter); filter.connect(gain); gain.connect(ctx.destination);
  src.start(t); src.stop(t + dur);
}

function sweep(f1, f2, dur, { type = "sawtooth", vol = 0.2 } = {}) {
  const ctx = ac(); if (!ctx || !_enabled) return;
  const t = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(f1, t);
  osc.frequency.exponentialRampToValueAtTime(Math.max(1, f2), t + dur);
  gain.gain.setValueAtTime(vol, t);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(gain); gain.connect(ctx.destination);
  osc.start(t); osc.stop(t + dur + 0.05);
}

export const sound = {
  move() { tone(420, 0.08, { type: "triangle", vol: 0.12 }); tone(620, 0.06, { type: "sine", vol: 0.08, when: 0.03 }); },
  blocked() { tone(180, 0.12, { type: "square", vol: 0.1 }); },
  place() { tone(90, 0.18, { type: "sine", vol: 0.18 }); noise(0.12, { vol: 0.08, filterFreq: 600 }); },
  explode() { noise(0.5, { vol: 0.4, filterFreq: 800 }); sweep(220, 60, 0.5, { type: "sawtooth", vol: 0.25 }); tone(70, 0.4, { type: "sine", vol: 0.2 }); },
  diffuse() { sweep(300, 900, 0.35, { type: "sine", vol: 0.18 }); tone(1200, 0.12, { type: "triangle", vol: 0.1, when: 0.3 }); },
  scan() { tone(880, 0.1, { type: "sine", vol: 0.12 }); tone(1320, 0.12, { type: "sine", vol: 0.08, when: 0.08 }); },
  scanEmpty() { tone(440, 0.1, { type: "triangle", vol: 0.1 }); tone(330, 0.14, { type: "triangle", vol: 0.08, when: 0.08 }); },
  victory() { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.4, { type: "triangle", vol: 0.16, when: i * 0.12 })); },
  defeat() { [440, 349, 277, 196].forEach((f, i) => tone(f, 0.5, { type: "sawtooth", vol: 0.14, when: i * 0.18 })); },
  hover() { tone(700, 0.04, { type: "sine", vol: 0.04 }); },
  click() { tone(520, 0.05, { type: "triangle", vol: 0.08 }); },
  toggle() { tone(660, 0.06, { type: "square", vol: 0.07 }); },
  introWhoosh() { sweep(900, 500, 0.55, { type: "triangle", vol: 0.14 }); noise(0.22, { vol: 0.08, filterFreq: 900 }); },
  introImpact() { noise(0.18, { vol: 0.24, filterFreq: 600 }); tone(120, 0.18, { type: "sine", vol: 0.18 }); },
  introTension() { sweep(580, 980, 0.4, { type: "sawtooth", vol: 0.12 }); tone(880, 0.16, { type: "triangle", vol: 0.08, when: 0.08 }); },
  introExplosion() { noise(0.45, { vol: 0.42, filterFreq: 780 }); sweep(220, 70, 0.45, { type: "sawtooth", vol: 0.28 }); tone(68, 0.42, { type: "sine", vol: 0.26 }); },
  introShatter() { sweep(1400, 1200, 0.14, { type: "triangle", vol: 0.16 }); noise(0.12, { vol: 0.12, filterFreq: 2200 }); },
};