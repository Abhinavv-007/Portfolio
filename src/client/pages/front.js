// A1, the front page.
import { gsap, ScrollTrigger } from '../core/motion.js';
import { env } from '../core/env.js';
import { buildMark, drawMark, tagMarks } from '../core/marks.js';
import { pressure } from '../core/cinema.js';
import { initHalftone } from './front/halftone.js';
import { initExhibit } from './front/exhibit.js';
import { initClimb } from './front/climb.js';
import { initSpread } from './front/spread.js';
import { initReel } from './front/showreel.js';
import { printName } from './front/type.js';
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
  const np = document.querySelector('[data-nameplate]');
  if (env.low) {
    tl.from(chars, { yPercent: 118, duration: 1.2, stagger: 0.045 }, 0);
  } else {
    printName(np, chars, tl);
  }
  pressure(chars, { radius: Math.max(180, window.innerWidth * 0.18), area: np, soft: 100, lift: 10 });
}

export function setup({ hero }) {
  fitNameplate();
  nameplateMoves(hero);

  // Keep the near edge inside the viewport throughout the 34° tilt.
  // A fixed perspective stretches tall layouts past both gutters.
  const sheet = document.querySelector('[data-front]');
  if (sheet && !env.reduce && !env.low) {
    hero.fromTo(sheet, {
      rotationX: 34, y: 140, scale: 0.84, transformPerspective: Math.max(1500, sheet.offsetHeight * 4), transformOrigin: '50% 0%'
    }, { rotationX: 0, y: 0, scale: 1, duration: 1.6, ease: 'press', clearProps: 'transform' }, 0);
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
// last one gets highlighted, then the black sheet lifts off the front page.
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
      detach();
      el.remove();
    };

    gsap.set(el.querySelector('.titles__stage'), { perspective: 900 });
    const tl = gsap.timeline({ onComplete: finish });
    const beat = 0.34;
    let t = 0.15;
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
    t += 0.75;

    const lift = t;
    tl.addLabel('lift', lift);
    tl.to(el, { yPercent: -107, duration: 0.9, ease: 'ink' }, lift);
    tl.to(el.querySelector('.titles__stage'), { yPercent: 38, duration: 0.9, ease: 'ink' }, lift);
    tl.call(resolve, null, lift + 0.28);

    const detach = () => {
      window.removeEventListener('keydown', skip);
      el.removeEventListener('pointerdown', skip);
      window.removeEventListener('wheel', skip);
    };
    const skip = () => {
      detach();
      if (tl.time() < lift) tl.seek('lift', false);
    };
    window.addEventListener('keydown', skip);
    el.addEventListener('pointerdown', skip);
    window.addEventListener('wheel', skip, { passive: true });
  });
}
