// Short sound effects, made on the spot so there's nothing to download. On unless switched off in Settings.
// Phones only allow sound after the first tap, so nothing plays before then.
let ctx = null, enabled = () => true;
export function startSounds(isOn) {
  enabled = isOn;
  const wake = () => { if (!enabled()) return; try { ctx ||= new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === 'suspended') ctx.resume(); } catch { /* no sound on this phone */ } };
  document.addEventListener('pointerup', wake, true);
  document.addEventListener('visibilitychange', () => { if (document.hidden) ctx?.suspend(); else if (ctx) wake(); });
}
// [start in seconds, from Hz, to Hz, length, loudness, shape]
const SOUNDS = {
  tick: [[0, 880, 1180, 0.07, 0.10, 'sine']],
  chirp: [[0, 2100, 3000, 0.06, 0.07, 'sine'], [0.08, 2500, 3400, 0.07, 0.07, 'sine']],
  reward: [[0, 660, 660, 0.12, 0.10, 'triangle'], [0.1, 880, 880, 0.12, 0.10, 'triangle'], [0.2, 1320, 1320, 0.25, 0.10, 'triangle']],
  level: [[0, 523, 523, 0.14, 0.12, 'triangle'], [0.13, 659, 659, 0.14, 0.12, 'triangle'], [0.26, 784, 784, 0.14, 0.12, 'triangle'], [0.39, 1047, 1047, 0.5, 0.13, 'triangle']],
  crack: [[0, 1500, 240, 0.05, 0.13, 'square'], [0.05, 900, 160, 0.06, 0.1, 'square'], [0.13, 1900, 420, 0.03, 0.07, 'square']],
  burst: [[0, 260, 60, 0.22, 0.18, 'square'], [0.04, 1300, 220, 0.12, 0.1, 'sawtooth'], [0.2, 2100, 3000, 0.07, 0.08, 'sine'], [0.3, 2500, 3400, 0.08, 0.08, 'sine'], [0.42, 2300, 3600, 0.12, 0.08, 'sine']],
  warn: [[0, 330, 300, 0.2, 0.14, 'triangle'], [0.26, 330, 300, 0.2, 0.14, 'triangle'], [0.52, 262, 235, 0.35, 0.14, 'triangle']],
};
export function sound(name) {
  if (!enabled() || !ctx || ctx.state !== 'running' || document.hidden) return;
  for (const [at, from, to, len, loud, type] of SOUNDS[name] || []) {
    const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + at;
    o.type = type; o.frequency.setValueAtTime(from, t); o.frequency.exponentialRampToValueAtTime(to, t + len);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(loud, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + len + 0.02);
  }
}
