// Tiny WebAudio synth: card snap, hits, coins, the Secret Blend chime.
let ctx = null;
export function beep(freq, dur = 0.09, type = 'sine', gain = 0.05, slide = 0) {
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.value = freq;
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), ctx.currentTime + dur);
    g.gain.setValueAtTime(gain, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
    o.connect(g).connect(ctx.destination); o.start(); o.stop(ctx.currentTime + dur);
  } catch (e) { /* audio is decoration */ }
}
export const sfx = {
  card: () => beep(660, 0.07, 'triangle', 0.05, 240),
  hit: () => beep(160, 0.14, 'sawtooth', 0.06, -90),
  block: () => beep(320, 0.1, 'square', 0.04),
  coin: () => { beep(990, 0.07, 'sine', 0.05); setTimeout(() => beep(1320, 0.1, 'sine', 0.05), 60); },
  blend: () => [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => beep(f, 0.16, 'triangle', 0.06), i * 70)),
  hurt: () => beep(110, 0.2, 'sawtooth', 0.07, -50),
  turn: () => beep(440, 0.08, 'triangle', 0.04),
};
