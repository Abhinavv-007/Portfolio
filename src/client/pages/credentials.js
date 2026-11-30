// E1: the register. Filter chips narrow the list; rows re-flow with a short
// stagger so the change reads as a sort, not a jump.
import { gsap, ScrollTrigger } from '../core/motion.js';
import { env } from '../core/env.js';

export function setup() {
  const tools = document.querySelector('[data-register-tools]');
  const list = document.querySelector('[data-register]');
  if (!tools || !list) return;
  const chips = [...tools.querySelectorAll('[data-filter]')];
  const rows = [...list.querySelectorAll('[data-cert]')];
  const count = tools.querySelector('[data-register-count]');
  const empty = document.querySelector('[data-register-empty]');
  tools.hidden = false;

  const apply = (tag) => {
    chips.forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.filter === tag)));
    const shown = [];
    rows.forEach((row) => {
      const on = !tag || row.dataset.tags.split(' ').includes(tag);
      row.hidden = !on;
      if (on) shown.push(row);
    });
    count.textContent = `${shown.length} of ${rows.length}`;
    empty.hidden = shown.length > 0;
    if (!env.reduce) {
      gsap.killTweensOf(rows);
      gsap.fromTo(shown, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.5, stagger: 0.018, ease: 'press', clearProps: 'transform,opacity,visibility' });
    }
    ScrollTrigger.refresh();
  };

  chips.forEach((chip) => chip.addEventListener('click', () => apply(chip.dataset.filter)));

  // Rows ink in as the register scrolls into view.
  if (!env.reduce) {
    // Rows come in from alternate sides and square up into the ledger. The
    // travel stays inside the page margin, so nothing is cut off mid-flight
    // on a narrow screen.
    const margin = parseFloat(getComputedStyle(list.closest('.wrap')).paddingLeft) || 16;
    const travel = Math.max(8, Math.min(44, margin - 6));
    rows.forEach((row, i) => gsap.set(row, { opacity: 0, x: i % 2 ? travel : -travel }));
    ScrollTrigger.batch(rows, {
      start: 'top 94%',
      once: true,
      onEnter: (batch) => gsap.to(batch, { opacity: 1, x: 0, duration: 0.7, stagger: 0.04, ease: 'press', clearProps: 'transform,opacity,visibility' })
    });
  }
}
