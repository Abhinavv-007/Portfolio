// C2 to C6: a product story. Each one loads only its own working model.
import { gsap, ScrollTrigger } from '../core/motion.js';
import { env, seeded } from '../core/env.js';
import { letters, pressure } from '../core/cinema.js';
import { coldOpen } from './story-open.js';

const FIGURES = {
  clex: () => import('../figures/clex.js').then((m) => m.initClex),
  'clex-ai': () => import('../figures/clex-ai.js').then((m) => m.initClexAi),
  driped: () => import('../figures/driped.js').then((m) => m.initDriped),
  trgt: () => import('../figures/trgt.js').then((m) => m.initTrgt),
  'modih-mail': () => import('../figures/modih.js').then((m) => m.initModih)
};

let opening = null;

export async function setup({ hero }) {
  const fig = document.querySelector('[data-fig]');
  if (fig && FIGURES[fig.dataset.fig]) {
    const init = await FIGURES[fig.dataset.fig]();
    init(fig);
  }

  // The pull quote takes a highlighter when it comes into view.
  const pull = document.querySelector('[data-pull]');
  if (pull) {
    const span = document.createElement('span');
    span.className = 'hl';
    while (pull.firstChild) span.appendChild(pull.firstChild);
    pull.appendChild(span);
    if (!env.reduce) ScrollTrigger.create({ trigger: pull, start: 'top 78%', once: true, onEnter: () => span.classList.add('is-in') });
  }

  // The product name sets like wet type: letter by letter, each one landing
  // a little crooked and squaring up. Afterwards the letters lift toward the
  // pointer, and part in depth as the page scrolls away.
  const name = document.querySelector('.story__name');
  if (name && !env.reduce) {
    gsap.set(name, { autoAlpha: 1 });
    const chars = letters(name);
    hero.fromTo(chars, { yPercent: 55, opacity: 0, rotation: 7 }, { yPercent: 0, opacity: 1, rotation: 0, duration: 1.25, stagger: 0.055, ease: 'press' }, 0);
    pressure(chars, { radius: Math.max(240, window.innerWidth * 0.22), area: name, lift: 18 });
    if (!env.low) {
      const rnd = seeded(11);
      gsap.to(chars, {
        y: () => -(24 + rnd() * 90) * (env.narrow ? 0.45 : 1),
        rotation: () => (rnd() - 0.5) * 10,
        ease: 'none',
        scrollTrigger: { trigger: name, start: 'top top+=64', end: 'bottom top', scrub: 0.6 }
      });
    }
  }

  opening = coldOpen();
  // The room boot.js hung before first paint has done its job either way.
  env.root.classList.remove('will-open');
}

// The film opens the page; the header waits for the lights to come up.
export function entered({ hero }) {
  if (opening) opening.hold(hero);
}
