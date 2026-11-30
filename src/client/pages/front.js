// A1, the front page.
import { gsap, ScrollTrigger } from '../core/motion.js';
import { env, seeded } from '../core/env.js';
import { buildMark, drawMark, tagMarks } from '../core/marks.js';
import { pressure } from '../core/cinema.js';
import { initHalftone } from './front/halftone.js';
import { initExhibit } from './front/exhibit.js';
import { initClimb } from './front/climb.js';
import { initSpread } from './front/spread.js';
import { initReel } from './front/showreel.js';
import { initDots } from './front/dots.js';

let plate = null;

function fitNameplate() {
  const np = document.querySelector('[data-nameplate]');
  const inner = np && np.querySelector('[data-nameplate-fit]');
  if (!inner) return;
  const fit = () => {
    np.style.removeProperty('--np-fit');
    const size = parseFloat(getComputedStyle(np).fontSize);
    const have = inner.getBoundingClientRect().width;
    const want = np.getBoundingClientRect().width;
    if (have > 0) np.style.setProperty('--np-fit', `${(size * want / have).toFixed(2)}px`);
  };
  fit();
  let w = window.innerWidth, timer = 0;
  window.addEventListener('resize', () => {
    if (window.innerWidth === w) return;
    w = window.innerWidth;
    clearTimeout(timer);
    timer = setTimeout(() => { fit(); ScrollTrigger.refresh(); }, 120);
  });
}

function nameplateMoves(tl) {
  const chars = [...document.querySelectorAll('.nameplate__ch')];
  if (!chars.length || env.reduce) return;
  gsap.set(chars, { yPercent: 118, '--soft': 100 });
  tl.to(chars, { yPercent: 0, duration: 1.35, stagger: { each: 0.045, from: 'start' }, ease: 'press' }, 0);
  tl.to(chars, { '--soft': 0, duration: 1.1, stagger: 0.045, ease: 'power2.out' }, 0.35);

  // Letters near the pointer soften and lift, as if the ink were still wet.
  const np = document.querySelector('[data-nameplate]');
  pressure(chars, { radius: Math.max(220, window.innerWidth * 0.2), area: np, soft: 100, lift: 14 });

  // Scrolling away, the nameplate comes apart in depth: each letter leaves
  // at its own speed and turns a little, the two words part.
  // The range is fixed in page scroll, measured from layout: while the sheet
  // is still dropping onto the table its transform would throw a measured
  // trigger off, and the letters must sit level until the reader scrolls.
  if (env.low) return;
  const rnd = seeded(7);
  const split = chars.findIndex((c) => c.parentElement !== chars[0].parentElement);
  const bottom = () => { let y = np.offsetHeight; for (let n = np; n; n = n.offsetParent) y += n.offsetTop; return y; };
  // The words part by less than the margin, and the outer letters barely
  // turn, so nothing is pushed off the edge of the sheet.
  const sheet = document.querySelector('[data-front]');
  const room = () => Math.min(26, (parseFloat(getComputedStyle(sheet).paddingLeft) || 16) * 0.35);
  const last = chars.length - 1;
  gsap.to(chars, {
    y: () => -(30 + rnd() * 110) * (env.narrow ? 0.4 : 1),
    x: (i) => (i < split ? -1 : 1) * room(),
    rotation: (i) => (rnd() - 0.5) * (env.narrow ? 6 : 12) * (i === 0 || i === last ? 0.2 : 1),
    ease: 'none',
    scrollTrigger: { start: 0, end: () => Math.max(120, bottom()), scrub: 0.6 }
  });
}

export function setup({ hero }) {
  fitNameplate();
  nameplateMoves(hero);

  // The front page lands like a sheet dropped on a table.
  const sheet = document.querySelector('[data-front]');
  if (sheet && !env.reduce && !env.low) {
    hero.fromTo(sheet, { rotationX: 34, y: 140, scale: 0.84, transformPerspective: 1500, transformOrigin: '50% 0%' }, { rotationX: 0, y: 0, scale: 1, duration: 1.6, ease: 'press', clearProps: 'transform' }, 0);
  }

  const frame = document.querySelector('[data-halftone]');
  if (frame && !env.low) plate = initHalftone(frame);
  if (plate) hero.call(() => plate.loaded.then(() => plate.print()), null, 0.7);

  // The rank ladder grows bar by bar when it comes into view.
  const bars = [...document.querySelectorAll('.months__bar i')];
  if (bars.length && !env.reduce) {
    const labels = [...document.querySelectorAll('.months__bar b, .months__bar em')];
    gsap.set(bars, { scaleY: 0 });
    gsap.set(labels, { autoAlpha: 0, y: 10 });
    const ladder = gsap.timeline({ scrollTrigger: { trigger: '[data-months]', start: 'top 84%', once: true } });
    ladder.to(bars, { scaleY: 1, duration: 0.9, stagger: 0.12, ease: 'press' })
      .to(labels, { autoAlpha: 1, y: 0, duration: 0.5, stagger: 0.09, ease: 'press' }, 0.25);
  }

  initClimb(document.querySelector('[data-climb]'));
  initExhibit(document.querySelector('[data-exhibit]'));
  initReel(document.querySelector('[data-reel]'));
  initDots(document.querySelector('[data-closing]'));
  initSpread(document.querySelector('[data-spread]'));
}

// Opening titles: five cards roll past like a line on a press cylinder, the
// last one gets circled, then the black sheet lifts off the front page.
export function intro() {
  return new Promise((resolve) => {
    const el = document.querySelector('[data-titles]');
    const cards = el ? [...el.querySelectorAll('.titles__card')] : [];
    if (!cards.length) { env.root.classList.remove('is-intro'); return resolve(); }

    const count = el.querySelector('[data-titles-count]');
    const maxW = window.innerWidth * 0.86, maxH = window.innerHeight * 0.5;
    cards.forEach((card) => {
      card.style.fontSize = '100px';
      const r = card.firstElementChild.getBoundingClientRect();
      card.style.fontSize = `${(100 * Math.min(maxW / r.width, maxH / r.height)).toFixed(1)}px`;
    });

    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      env.root.classList.remove('is-intro');
      el.remove();
    };

    gsap.set(el.querySelector('.titles__stage'), { perspective: 900 });
    const tl = gsap.timeline({ onComplete: finish });
    const beat = 0.4;
    let t = 0.3;
    cards.forEach((card, i) => {
      const last = i === cards.length - 1;
      tl.set(card, { visibility: 'visible' }, t);
      tl.call(() => { count.textContent = `Proof ${String(i + 1).padStart(2, '0')}`; }, null, t);
      tl.fromTo(card, { yPercent: 62, rotationX: -72, opacity: 0, transformOrigin: '50% 50% -0.4em' }, { yPercent: 0, rotationX: 0, opacity: 1, duration: 0.42, ease: 'power3.out' }, t);
      if (!last) {
        tl.to(card, { yPercent: -62, rotationX: 72, opacity: 0, duration: 0.3, ease: 'power2.in' }, t + beat);
        t += beat + 0.06;
      } else {
        t += 0.42;
      }
    });

    // The last word takes the highlighter.
    const end = cards[cards.length - 1].firstElementChild;
    tagMarks(el);
    tl.call(() => { buildMark(end); drawMark(end, { duration: 0.55 }); }, null, t + 0.02);
    t += 0.95;

    const lift = t;
    tl.addLabel('lift', lift);
    tl.to(el, { yPercent: -101, duration: 0.9, ease: 'ink' }, lift);
    tl.to(el.querySelector('.titles__stage'), { yPercent: 38, duration: 0.9, ease: 'ink' }, lift);
    tl.call(resolve, null, lift + 0.28);

    const skip = () => {
      if (tl.time() < lift) tl.seek('lift', false);
      window.removeEventListener('keydown', skip);
      el.removeEventListener('pointerdown', skip);
      window.removeEventListener('wheel', skip);
    };
    window.addEventListener('keydown', skip);
    el.addEventListener('pointerdown', skip);
    window.addEventListener('wheel', skip, { passive: true });
  });
}
