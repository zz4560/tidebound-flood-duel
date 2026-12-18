// Tidebound Duel — procedural WebAudio sounds. No audio files, no
// network: every effect is synthesised from oscillators and noise.

let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function ensureCtx() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.12, slideTo = null, delay = 0) {
  if (muted) return;
  const ac = ensureCtx();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

function noiseBurst(dur, gain = 0.15, filterFreq = 800, delay = 0) {
  if (muted) return;
  const ac = ensureCtx();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const len = Math.floor(ac.sampleRate * dur);
  const buffer = ac.createBuffer(1, len, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(filterFreq, t0);
  filter.frequency.exponentialRampToValueAtTime(120, t0 + dur);
  const g = ac.createGain();
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(filter).connect(g).connect(ac.destination);
  src.start(t0);
}

export const sfx = {
  play() { tone(420, 0.14, 'triangle', 0.1, 660); noiseBurst(0.12, 0.05, 1600); },
  rivalPlay() { tone(300, 0.14, 'triangle', 0.08, 210); },
  select() { tone(720, 0.06, 'sine', 0.06); },
  flood() {
    noiseBurst(0.9, 0.28, 900);
    tone(160, 0.8, 'sine', 0.16, 55);
    tone(90, 0.9, 'triangle', 0.12, 40, 0.08);
  },
  hit() { noiseBurst(0.16, 0.16, 700); tone(140, 0.16, 'square', 0.05, 80); },
  draw() { tone(540, 0.08, 'sine', 0.05, 760); },
  draft() { [523, 659, 784].forEach((f, i) => tone(f, 0.18, 'triangle', 0.09, null, i * 0.09)); },
  win() { [392, 523, 659, 784, 1046].forEach((f, i) => tone(f, 0.32, 'triangle', 0.11, null, i * 0.13)); },
  lose() { [440, 349, 262, 196].forEach((f, i) => tone(f, 0.4, 'sine', 0.11, null, i * 0.18)); },
  turn() { tone(500, 0.09, 'sine', 0.06, 620); },
  error() { tone(180, 0.12, 'square', 0.05, 140); },
};
