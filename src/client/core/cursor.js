// A label that follows the pointer over things that can be opened, and a
// small lens that trails it everywhere else. The system cursor stays; these
// only add to it. Fine pointers only.
import { gsap } from './motion.js';
import { env } from './env.js';

const PRESSABLE = 'a[href], button, [role="button"], summary, label, select, input[type="range"], input[type="checkbox"], input[type="radio"]';
const TYPING = 'input:not([type="range"]):not([type="checkbox"]):not([type="radio"]), textarea, [contenteditable="true"]';

// The lens inverts whatever it passes over. It swells over anything that can
// be pressed and steps aside over text fields, where the caret matters more.
function lens() {
  const dot = document.createElement('div');
  dot.className = 'cursor-lens';
  dot.setAttribute('aria-hidden', 'true');
  document.body.appendChild(dot);
  const x = gsap.quickTo(dot, 'x', { duration: 0.18, ease: 'power3' });
  const y = gsap.quickTo(dot, 'y', { duration: 0.18, ease: 'power3' });
  let mode = '';
  const set = (m) => {
    if (m === mode) return;
    mode = m;
    dot.dataset.mode = m;
  };
  return {
    move(px, py) { x(px); y(py); },
    over(target, labelled) {
      if (labelled) return set('off');
      if (!target || !target.closest) return set('');
      if (target.closest(TYPING)) return set('off');
      set(target.closest(PRESSABLE) ? 'press' : '');
    },
    show(on) { dot.classList.toggle('is-on', on); },
    down(on) { dot.classList.toggle('is-down', on); }
  };
}

export function initCursor() {
  const el = document.querySelector('[data-cursor-el]');
  if (!el || !env.fine || env.reduce) return;
  const text = el.querySelector('[data-cursor-text]');
  const x = gsap.quickTo(el, 'x', { duration: 0.35, ease: 'power3' });
  const y = gsap.quickTo(el, 'y', { duration: 0.35, ease: 'power3' });
  const dot = lens();
  let current = null;
  let shown = false;

  gsap.set(el, { scale: 0, opacity: 1 });

  const show = (label) => {
    text.textContent = label;
    if (shown) return;
    shown = true;
    gsap.to(el, { scale: 1, duration: 0.45, ease: 'press', overwrite: 'auto' });
  };
  const hide = () => {
    if (!shown) return;
    shown = false;
    gsap.to(el, { scale: 0, duration: 0.3, ease: 'power2.out', overwrite: 'auto' });
  };

  let px = -1, py = -1, queued = false;
  const point = (target) => {
    if (target === current) return;
    current = target;
    if (target && target.dataset.cursor) show(target.dataset.cursor); else hide();
  };
  window.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    px = e.clientX; py = e.clientY;
    // Sit below and to the right so the label does not cover what it names.
    x(px + 44);
    y(py + 44);
    dot.move(px, py);
    dot.show(true);
    point(e.target.closest ? e.target.closest('[data-cursor]') : null);
    dot.over(e.target, !!current);
  }, { passive: true });
  // The page can move under a still pointer.
  window.addEventListener('scroll', () => {
    if (queued || px < 0) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      const el = document.elementFromPoint(px, py);
      point(el && el.closest ? el.closest('[data-cursor]') : null);
      dot.over(el, !!current);
    });
  }, { passive: true });
  const away = () => { hide(); dot.show(false); };
  document.addEventListener('pointerleave', away);
  document.documentElement.addEventListener('mouseleave', away);
  window.addEventListener('blur', away);
  document.addEventListener('pointerdown', () => { dot.down(true); gsap.to(el, { scale: shown ? 0.86 : 0, duration: 0.2, overwrite: 'auto' }); });
  document.addEventListener('pointerup', () => { dot.down(false); if (shown) gsap.to(el, { scale: 1, duration: 0.3, overwrite: 'auto' }); });
}
