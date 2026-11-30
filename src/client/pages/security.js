// B1, the security desk.
import { gsap, ScrollTrigger, SplitText } from '../core/motion.js';
import { env } from '../core/env.js';

// Nine areas: an index with one open reading on wide screens, an accordion
// on narrow ones. The markup works as a plain list without this script.
function initAreas() {
  const body = document.querySelector('[data-areas]');
  if (!body) return;
  const items = [...body.querySelectorAll('[data-area]')].map((el) => ({
    btn: el.querySelector('[data-area-btn]'),
    panel: el.querySelector('[data-area-panel]')
  }));
  let mode = '';
  let current = 0;

  const show = (item, open) => {
    item.btn.setAttribute('aria-expanded', String(open));
    item.panel.hidden = !open;
  };

  const enter = (panel) => {
    if (env.reduce) return;
    const q = panel.querySelector('.area__q');
    const rows = panel.querySelectorAll('.area__dl > div');
    gsap.killTweensOf([q, ...rows]);
    if (mode === 'tabs') {
      const split = SplitText.create(q, { type: 'lines', mask: 'lines' });
      gsap.from(split.lines, { yPercent: 110, duration: 0.8, stagger: 0.07, ease: 'press', onComplete: () => split.revert() });
      gsap.fromTo(rows, { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 0.7, stagger: 0.07, delay: 0.12, ease: 'press' });
    } else {
      gsap.fromTo(panel, { height: 0 }, { height: 'auto', duration: 0.55, ease: 'press', clearProps: 'height', onComplete: () => ScrollTrigger.refresh() });
      gsap.fromTo(rows, { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 0.5, stagger: 0.05, delay: 0.1 });
    }
  };

  const select = (i, animate = true) => {
    if (mode === 'tabs') {
      if (i === current && !items[i].panel.hidden) return;
      current = i;
      items.forEach((item, n) => show(item, n === i));
      if (animate) enter(items[i].panel);
    } else {
      const open = items[i].btn.getAttribute('aria-expanded') !== 'true';
      items.forEach((item, n) => { if (n !== i) show(item, false); });
      show(items[i], open);
      current = i;
      if (open && animate) enter(items[i].panel);
      else ScrollTrigger.refresh();
    }
  };

  const layout = () => {
    const next = window.innerWidth > 1000 ? 'tabs' : 'fold';
    if (next === mode) return;
    mode = next;
    body.classList.toggle('is-tabs', mode === 'tabs');
    body.classList.toggle('is-fold', mode === 'fold');
    items.forEach((item, n) => show(item, n === current));
  };
  layout();
  let timer = 0;
  window.addEventListener('resize', () => { clearTimeout(timer); timer = setTimeout(() => { layout(); ScrollTrigger.refresh(); }, 150); });

  items.forEach((item, i) => {
    item.btn.addEventListener('click', () => select(i));
    item.btn.addEventListener('keydown', (e) => {
      const map = { ArrowDown: i + 1, ArrowUp: i - 1, Home: 0, End: items.length - 1 };
      if (!(e.key in map)) return;
      e.preventDefault();
      const n = (map[e.key] + items.length) % items.length;
      items[n].btn.focus();
      if (mode === 'tabs') select(n);
    });
  });
}

export function setup() {
  initAreas();
}
