// Scroll-triggered entrances. Markup opts in with data attributes:
//   data-split="lines"   headline lines rise out of a mask
//   data-reveal          a block settles up into place
//   data-stagger         children settle one after another
//   data-rule            a hairline draws from the left
//   data-count="27"      a number counts up
//   data-read            words take ink as the reader scrolls through them
import { gsap, ScrollTrigger, SplitText } from './motion.js';
import { env } from './env.js';
import { syncMarks } from './marks.js';

const START = 'top 88%';

// The focus pull. On a desk with power to spare, a block does not only rise
// into place: it comes into focus as it lands, like a print under a loupe.
// The blur is gone within the first third of the move and the property is
// removed afterwards, so nothing is left filtered. Phones and low-power
// devices keep the plain rise.
const pull = env.fine && !env.low && !env.reduce;
const SOFT = pull ? { filter: 'blur(7px)' } : {};
const SHARP = pull ? { filter: 'blur(0px)', clearProps: 'filter' } : {};

export function splitLines(el, { trigger = true, delay = 0, stagger = 0.085, duration = 1.05 } = {}) {
  let tween = null;
  SplitText.create(el, {
    type: 'lines',
    mask: 'lines',
    linesClass: 'split-line',
    autoSplit: true,
    onSplit(self) {
      gsap.set(el, { opacity: 1 });
      syncMarks();
      const done = tween && tween.progress() === 1;
      tween = gsap.from(self.lines, {
        yPercent: 112,
        duration,
        stagger,
        delay,
        ease: 'press',
        paused: !trigger,
        scrollTrigger: trigger ? { trigger: el, start: START, once: true } : null
      });
      if (done) tween.progress(1);
      return tween;
    }
  });
  return { play: () => tween && tween.play(), get tween() { return tween; } };
}

export function initReveals(root = document) {
  if (env.reduce) return;

  root.querySelectorAll('[data-split]:not([data-hero])').forEach((el) => splitLines(el));

  const blocks = [...root.querySelectorAll('[data-reveal]:not([data-hero])')];
  if (blocks.length) {
    gsap.set(blocks, { opacity: 0, y: 26, ...SOFT });
    ScrollTrigger.batch(blocks, {
      start: START,
      once: true,
      onEnter: (batch) => gsap.to(batch, { opacity: 1, y: 0, ...SHARP, duration: 1, stagger: 0.09, ease: 'press', overwrite: 'auto' })
    });
  }

  root.querySelectorAll('[data-stagger]').forEach((group) => {
    const items = [...group.children];
    gsap.set(items, { opacity: 0, y: 34, ...SOFT });
    ScrollTrigger.create({
      trigger: group,
      start: START,
      once: true,
      onEnter: () => gsap.to(items, { opacity: 1, y: 0, ...SHARP, duration: 1.1, stagger: 0.1, ease: 'press' })
    });
  });

  root.querySelectorAll('[data-rule]:not([data-hero-rule])').forEach((el) => {
    gsap.from(el, { scaleX: 0, duration: 1.3, ease: 'ink', scrollTrigger: { trigger: el, start: 'top 94%', once: true } });
  });

  root.querySelectorAll('[data-count]').forEach((el) => {
    const end = parseFloat(el.dataset.count);
    if (!Number.isFinite(end)) return;
    const state = { v: 0 };
    el.textContent = '0';
    gsap.to(state, {
      v: end,
      duration: 1.4,
      ease: 'power3.out',
      snap: { v: 1 },
      onUpdate: () => { el.textContent = String(Math.round(state.v)); },
      scrollTrigger: { trigger: el, start: 'top 92%', once: true }
    });
  });

  root.querySelectorAll('[data-read]').forEach((el) => {
    SplitText.create(el, {
      type: 'words',
      wordsClass: 'read-w',
      autoSplit: true,
      onSplit(self) {
        gsap.set(el, { opacity: 1 });
        syncMarks();
        return gsap.to(self.words, {
          opacity: 1,
          ease: 'none',
          stagger: 0.12,
          scrollTrigger: { trigger: el, start: 'top 82%', end: 'bottom 48%', scrub: 0.4 }
        });
      }
    });
  });
}

// Default page entrance for anything marked data-hero. Pages add their own
// moves to the returned timeline.
export function heroTimeline(root = document) {
  const tl = gsap.timeline({ paused: true, defaults: { ease: 'press' } });
  if (env.reduce) return tl;

  const titles = [...root.querySelectorAll('[data-hero="title"]')];
  titles.forEach((el, i) => {
    const split = SplitText.create(el, { type: 'lines', mask: 'lines', linesClass: 'split-line' });
    gsap.set(el, { opacity: 1 });
    tl.from(split.lines, { yPercent: 112, duration: 1.15, stagger: 0.09 }, 0.1 + i * 0.1);
    // Once landed, hand the text back so it reflows freely on resize.
    tl.call(() => { split.revert(); syncMarks(); }, null, '>');
  });

  const rest = [...root.querySelectorAll('[data-hero]:not([data-hero="title"], .is-carried)')];
  if (rest.length) {
    gsap.set(rest, { opacity: 0, y: 22, ...SOFT });
    tl.to(rest, { opacity: 1, y: 0, ...SHARP, duration: 1.1, stagger: 0.08, clearProps: pull ? 'transform,filter' : 'transform' }, 0.35);
  }

  root.querySelectorAll('[data-hero-rule]').forEach((el, i) => {
    tl.from(el, { scaleX: 0, duration: 1.4, ease: 'ink' }, 0.05 + i * 0.12);
  });
  return tl;
}
