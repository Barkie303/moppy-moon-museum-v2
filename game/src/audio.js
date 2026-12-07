// Tiny WebAudio synth for MOPPY's night shift: no files, no network, just oscillators.
let ctx = null;
let master = null;
let muted = false;

function ensure() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return true; }
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain();
    master.gain.value = 0.5;
    master.connect(ctx.destination);
    return true;
  } catch { return false; }
}

function tone(freq, t0, dur, type = 'sine', vol = 0.2, slideTo = null) {
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t0);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(vol, t0 + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g); g.connect(master);
  o.start(t0); o.stop(t0 + dur + 0.05);
}

function noise(t0, dur, vol = 0.15, from = 400, to = 2400) {
  const len = Math.floor(ctx.sampleRate * dur);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  const src = ctx.createBufferSource(); src.buffer = buf;
  const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 1.2;
  f.frequency.setValueAtTime(from, t0);
  f.frequency.exponentialRampToValueAtTime(to, t0 + dur);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(vol, t0 + dur * 0.3);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(f); f.connect(g); g.connect(master);
  src.start(t0);
}

export const sfx = {
  unlock() { ensure(); },
  toggleMute() { muted = !muted; if (master) master.gain.value = muted ? 0 : 0.5; return muted; },
  get muted() { return muted; },
  click() { if (!ensure() || muted) return; tone(660, ctx.currentTime, 0.07, 'triangle', 0.12); },
  step() { if (!ensure() || muted) return; tone(180, ctx.currentTime, 0.05, 'sine', 0.05); },
  pickup() { if (!ensure() || muted) return; const t = ctx.currentTime; tone(523, t, 0.1, 'triangle', 0.16); tone(784, t + 0.08, 0.14, 'triangle', 0.16); },
  error() { if (!ensure() || muted) return; tone(160, ctx.currentTime, 0.18, 'sawtooth', 0.08, 110); },
  success() { if (!ensure() || muted) return; const t = ctx.currentTime; [523, 659, 784, 1047].forEach((f, i) => tone(f, t + i * 0.09, 0.22, 'triangle', 0.16)); },
  whistle() { if (!ensure() || muted) return; const t = ctx.currentTime; tone(1200, t, 0.5, 'sine', 0.1, 1900); [1568, 1319, 1760].forEach((f, i) => tone(f, t + 0.35 + i * 0.13, 0.16, 'sine', 0.09)); },
  flutter() { if (!ensure() || muted) return; const t = ctx.currentTime; for (let i = 0; i < 5; i++) tone(900 + (i % 2) * 250, t + i * 0.06, 0.05, 'triangle', 0.05); },
  whoosh() { if (!ensure() || muted) return; noise(ctx.currentTime, 0.7, 0.16, 300, 3200); },
  clank() { if (!ensure() || muted) return; const t = ctx.currentTime; tone(220, t, 0.12, 'square', 0.07, 140); tone(880, t + 0.02, 0.08, 'triangle', 0.06); },
  fanfare() { if (!ensure() || muted) return; const t = ctx.currentTime; [392, 523, 659, 784, 659, 784, 1047].forEach((f, i) => tone(f, t + i * 0.14, 0.3, 'triangle', 0.17)); },
  hoot() { if (!ensure() || muted) return; const t = ctx.currentTime; tone(340, t, 0.16, 'sine', 0.13, 300); tone(340, t + 0.22, 0.22, 'sine', 0.13, 280); },
};
