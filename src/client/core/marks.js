// Editorial marks: a highlighter plate swiped behind a phrase, a rule drawn
// under it, or a rule struck through it. All three are plain CSS driven by
// one custom property (--m, 0 to 1), so they survive headline re-splitting
// and cost nothing to animate.
import { gsap, ScrollTrigger } from './motion.js';
import { env } from './env.js';

const registry = new Map();
let serial = 0;

export function tagMarks(root = document) {
  root.querySelectorAll('[data-mark]:not([data-mark-id])').forEach((el) => {
    const id = String(++serial);
    el.dataset.markId = id;
    registry.set(id, { progress: 0 });
  });
}

const entry = (id) => {
  if (!registry.has(id)) registry.set(id, { progress: 0 });
  return registry.get(id);
};
const find = (id) => document.querySelector(`[data-mark-id="${id}"]`);

function paint(el, progress) {
  el.style.setProperty('--m', progress.toFixed(3));
  el.classList.toggle('is-marked', progress > 0.5);
}

// Re-applies the stored progress to an element (after the DOM was rebuilt).
export function buildMark(el) {
  if (!el.dataset.markId) tagMarks(el.parentNode || document);
  const state = entry(el.dataset.markId);
  state.el = el;
  paint(el, state.progress);
  return state;
}

export function setMark(target, progress) {
  const id = typeof target === 'string' ? target : target.dataset.markId;
  const state = entry(id);
  state.progress = progress;
  if (!state.el || !state.el.isConnected) state.el = find(id);
  if (state.el) paint(state.el, progress);
}

const SPEED = { hl: 0.7, underline: 0.6, strike: 0.45 };

export function drawMark(el, { delay = 0, duration } = {}) {
  const id = el.dataset.markId;
  const proxy = { p: entry(id).progress };
  return gsap.to(proxy, {
    p: 1,
    delay,
    duration: duration ?? SPEED[el.dataset.mark] ?? 0.6,
    ease: 'ink',
    onUpdate: () => setMark(id, proxy.p)
  });
}

let pending = 0;
export function syncMarks() {
  cancelAnimationFrame(pending);
  pending = requestAnimationFrame(() => {
    document.querySelectorAll('[data-mark]').forEach((el) => buildMark(el));
  });
}

// Marks declared with data-mark draw themselves on entry; marks that also
// carry data-mark-manual are left for a page script to drive.
export function initMarks(root = document) {
  tagMarks(root);
  const els = [...root.querySelectorAll('[data-mark]')];
  if (!els.length) return;
  els.forEach((el) => buildMark(el));

  if (env.reduce) {
    els.forEach((el) => setMark(el, 1));
    return;
  }
  els.filter((el) => !('markManual' in el.dataset)).forEach((el) => {
    const id = el.dataset.markId;
    ScrollTrigger.create({
      trigger: el,
      start: 'top 86%',
      once: true,
      onEnter: () => drawMark(find(id) || el, { delay: parseFloat(el.dataset.markDelay || 0.25) })
    });
  });
}
