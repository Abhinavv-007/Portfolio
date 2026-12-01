// The climb. The section pins and the scroll steps through nine months:
// the month rolls, the rank rolls, the rail fills, and at the Top 15 the
// whole picture floods red.
import { gsap, ScrollTrigger } from '../../core/motion.js';
import { env } from '../../core/env.js';

export function initClimb(root) {
  if (!root || env.reduce) return;
  const cells = [...root.querySelectorAll('[data-climb-cell]')];
  const month = root.querySelector('[data-climb-month]');
  const n = root.querySelector('[data-climb-n]');
  const top = root.querySelector('[data-climb-top]');
  const note = root.querySelector('[data-climb-note]');
  const flood = root.querySelector('[data-climb-flood]');
  const rank = root.querySelector('.climb__rank');
  const text = root.querySelector('.climb__text');
  const last = cells.length - 1;
  let current = -1;

  root.classList.add('is-pinned');

  // One line of type rolls out upward while the next rolls in from below.
  const roll = (el, value, dir) => {
    if (el.textContent === value) return;
    gsap.killTweensOf(el);
    gsap.to(el, {
      yPercent: -105 * dir, duration: 0.2, ease: 'power2.in',
      onComplete: () => {
        el.textContent = value;
        gsap.fromTo(el, { yPercent: 105 * dir }, { yPercent: 0, duration: 0.5, ease: 'press' });
      }
    });
  };

  const show = (i, instant) => {
    if (i === current) return;
    const dir = i > current ? 1 : -1;
    current = i;
    const cell = cells[i];
    const r = cell.dataset.rank;
    cells.forEach((c, k) => c.classList.toggle('is-on', k <= i));
    if (instant) {
      month.textContent = cell.dataset.month;
      n.textContent = r || '—';
      note.textContent = cell.dataset.note;
    } else {
      roll(month, cell.dataset.month, dir);
      roll(n, r || '—', dir);
      roll(note, cell.dataset.note, dir);
    }
    gsap.to(top, { autoAlpha: r ? 1 : 0.25, duration: 0.3 });
    gsap.to(n, { opacity: r ? 1 : 0.28, duration: 0.3 });
    if (i === last && !instant) impact();
  };

  // Top 15 lands hard: the number punches in, the frame takes the hit and a
  // ring of halftone dots goes out from the figure.
  const frame = root.querySelector('.climb__in');
  function impact() {
    gsap.fromTo(rank, { scale: 1.16 }, { scale: 1, duration: 0.9, ease: 'elastic.out(1, 0.5)', transformOrigin: '100% 60%' });
    if (env.low) return;
    // The contents take the hit, never by more than the margin around them.
    const a = Math.min(16, (parseFloat(getComputedStyle(frame).paddingLeft) || 16) * 0.7);
    const parts = [...frame.children].filter((el) => el !== text);   // text moves on the scroll
    gsap.fromTo(parts, { x: 0, y: 0 }, { keyframes: { x: [0, -a, a * 0.75, -a * 0.45, a * 0.25, 0], y: [0, 7, -6, 3, -1, 0] }, duration: 0.55, ease: 'power2.out', clearProps: 'x,y' });
    // A fresh ring each time, run by a CSS animation on the compositor (a
    // script-driven transform there would be counted as a layout shift) and
    // removed once spent.
    const ring = document.createElement('i');
    ring.className = 'climb__burst';
    ring.setAttribute('aria-hidden', 'true');
    ring.addEventListener('animationend', () => ring.remove(), { once: true });
    setTimeout(() => ring.remove(), 2000);
    rank.appendChild(ring);
  }
  show(0, true);
  gsap.set(text, { autoAlpha: 0, y: 20 });

  // The flood and the closing line are tied to the scroll itself.
  const tl = gsap.timeline({ defaults: { ease: 'none' } });
  tl.to({}, { duration: 0.86 })
    .fromTo(flood, { clipPath: 'circle(0% at 94% 88%)' }, { clipPath: 'circle(160% at 94% 88%)', duration: 0.08, ease: 'power2.in' }, 0.84)
    .to(text, { autoAlpha: 1, y: 0, duration: 0.05 }, 0.92);

  ScrollTrigger.create({
    trigger: root,
    start: 'top top',
    end: 'bottom bottom',
    scrub: 0.4,
    animation: tl,
    // Months change across the first 86% of the scene; the rest holds.
    onUpdate: (self) => show(Math.min(last, Math.floor((self.progress / 0.86) * (last + 0.999)))),
    onLeaveBack: () => show(0)
  });
}
