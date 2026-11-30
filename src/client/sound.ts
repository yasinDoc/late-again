// Tiny synthesized sound effects (no audio files). Off until the player
// taps the sound chip, so nothing ever blares inside a Reddit feed.

let ctx: AudioContext | null = null;
let on = false;

const ac = (): AudioContext | null => {
  if (!on) return null;
  if (!ctx) {
    try {
      ctx = new AudioContext();
    } catch {
      return null;
    }
  }
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
};

export const soundOn = (): boolean => on;

export const setSound = (v: boolean): void => {
  on = v;
  if (v) pick();
};

const tone = (
  freq: number,
  dur: number,
  type: OscillatorType,
  gain: number,
  delay = 0,
  slideTo?: number
): void => {
  const c = ac();
  if (!c) return;
  const t0 = c.currentTime + delay;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t0);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g).connect(c.destination);
  o.start(t0);
  o.stop(t0 + dur + 0.02);
};

const noise = (dur: number, gain: number, delay = 0): void => {
  const c = ac();
  if (!c) return;
  const len = Math.floor(c.sampleRate * dur);
  const buf = c.createBuffer(1, len, c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = c.createBufferSource();
  const g = c.createGain();
  g.gain.value = gain;
  src.buffer = buf;
  src.connect(g).connect(c.destination);
  src.start(c.currentTime + delay);
};

// typewriter-ish key clack when a card is tucked in
export const pick = (): void => {
  tone(1900, 0.03, 'square', 0.035);
  noise(0.04, 0.05);
};

// rubber stamp slam
export const stamp = (): void => {
  tone(120, 0.18, 'sine', 0.35, 0, 55);
  noise(0.09, 0.22);
};

export const cheer = (): void => {
  [523, 659, 784].forEach((f, i) => tone(f, 0.16, 'triangle', 0.12, i * 0.09));
};

export const sad = (): void => {
  tone(330, 0.5, 'sawtooth', 0.07, 0.1, 150);
};
