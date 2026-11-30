// What kind of device and reader this is. Read once, used everywhere.
const mq = (q) => (typeof matchMedia === 'function' ? matchMedia(q) : { matches: false, addEventListener() {} });

const reduceQuery = mq('(prefers-reduced-motion: reduce)');
const fineQuery = mq('(hover: hover) and (pointer: fine)');

const cores = navigator.hardwareConcurrency || 4;
const memory = navigator.deviceMemory || 4;
const saveData = !!(navigator.connection && navigator.connection.saveData);

export const env = {
  get reduce() { return reduceQuery.matches; },
  get fine() { return fineQuery.matches; },
  get narrow() { return window.innerWidth <= 700; },
  get compact() { return window.innerWidth <= 1000; },
  // Low tier: few cores, little memory or a data saver. Gets the same
  // choreography with the expensive passes (smooth scroll, filters) left out.
  low: saveData || cores <= 4 && memory <= 2 || /[?&]tier=low\b/.test(location.search),
  saveData,
  // Page turns are a sliding sheet (boot.js decides) rather than the burn.
  sheet: document.documentElement.classList.contains('has-sheet'),
  root: document.documentElement
};

env.root.classList.add(env.low ? 'tier-low' : 'tier-high');
env.root.classList.toggle('is-fine', env.fine);

reduceQuery.addEventListener('change', () => location.reload());

export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, t) => a + (b - a) * t;

// Deterministic randomness so hand-drawn marks look the same on every visit.
export function seeded(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const fontsReady = (timeout = 1800) => Promise.race([
  document.fonts ? document.fonts.ready : Promise.resolve(),
  new Promise((r) => setTimeout(r, timeout))
]);

export const nextFrame = () => new Promise((r) => requestAnimationFrame(() => r()));
