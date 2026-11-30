// What a press feels like. Taps are silent by default here (the browser's
// grey flash is switched off), so every control answers in the paper's own
// terms: a ring of ink goes out from the point that was pressed, and on touch
// the thing under the finger gives a little while it is held. Decoration only:
// nothing waits for it and it never takes a click.
import { env } from './env.js';

const PRESSABLE = 'a[href], button, [role="button"], summary, label, select, input[type="range"], input[type="checkbox"], input[type="radio"]';
const GIVES = 'a[href], button, [role="button"], summary';

export function initPress() {
  if (env.reduce) return;
  const stamp = document.createElement('div');
  stamp.className = 'stamp';
  stamp.setAttribute('aria-hidden', 'true');
  document.body.appendChild(stamp);

  const ink = (x, y) => {
    stamp.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    stamp.classList.remove('is-on');
    void stamp.offsetWidth;                 // restart the animation
    stamp.classList.add('is-on');
  };

  let type = 'mouse';
  let held = null, timer = 0;
  const release = (after = 0) => {
    clearTimeout(timer);
    const el = held;
    held = null;
    if (el) setTimeout(() => el.classList.remove('is-pressed'), after);
  };

  document.addEventListener('pointerdown', (e) => {
    type = e.pointerType;
    const el = e.target.closest && e.target.closest(PRESSABLE);
    if (!el) return;
    // A mouse press is a press. A finger may be the start of a scroll, so
    // touch waits: the ring for the click, the give for a moment's hold.
    if (type === 'mouse') { if (e.button === 0) ink(e.clientX, e.clientY); return; }
    release();
    const give = el.closest(GIVES);
    if (!give) return;
    held = give;
    timer = setTimeout(() => give.classList.add('is-pressed'), 90);
  }, { passive: true });
  document.addEventListener('pointerup', () => release(140), { passive: true });
  document.addEventListener('pointercancel', () => release(), { passive: true });

  document.addEventListener('click', (e) => {
    if (type === 'mouse' || !e.detail) return;          // keyboard "clicks" have no point
    const el = e.target.closest && e.target.closest(PRESSABLE);
    if (!el) return;
    ink(e.clientX, e.clientY);
    const give = el.closest(GIVES);
    if (give) { give.classList.add('is-pressed'); setTimeout(() => give.classList.remove('is-pressed'), 220); }
  });
  // Back through the back-forward cache: nothing is still held down.
  window.addEventListener('pageshow', () => document.querySelectorAll('.is-pressed').forEach((el) => el.classList.remove('is-pressed')));
}
