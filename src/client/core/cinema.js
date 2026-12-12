// The film laid over the paper: grain, type that decodes
// itself, and letters that give under the pointer like wet ink. Everything
// here is decoration: it is added by script, skipped for reduced motion, and
// the page reads the same without it.
import { gsap } from './motion.js';
import { env, clamp } from './env.js';

const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&*+/<>=_';

// Text nodes under an element, in reading order.
function textNodes(el) {
  const out = [];
  const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  for (let n = walk.nextNode(); n; n = walk.nextNode()) if (n.nodeValue.trim()) out.push(n);
  return out;
}

// Characters resolve left to right out of noise, like a line coming off the
// wire. The original text is put back exactly when it finishes.
export function scramble(el, { duration = 0.6, delay = 0, lock = false } = {}) {
  if (!el || env.reduce) return null;
  if (el._scramble) el._scramble.progress(1).kill();
  const nodes = textNodes(el);
  if (!nodes.length) return null;
  const orig = nodes.map((n) => n.nodeValue);
  const total = orig.reduce((s, t) => s + t.length, 0);
  const width = lock ? el.getBoundingClientRect().width : 0;
  if (lock) { el.style.width = `${width}px`; el.style.whiteSpace = 'nowrap'; }
  let frame = 0;
  const state = { p: 0 };
  const restore = () => {
    nodes.forEach((n, i) => { n.nodeValue = orig[i]; });
    if (lock) { el.style.width = ''; el.style.whiteSpace = ''; }
    el._scramble = null;
  };
  const tw = gsap.to(state, {
    p: 1,
    duration,
    delay,
    ease: 'power1.inOut',
    onUpdate() {
      // New noise every other frame so the eye can follow it.
      if (frame++ % 2) return;
      const shown = Math.floor(state.p * total);
      let k = 0;
      nodes.forEach((n, i) => {
        let s = '';
        for (const ch of orig[i]) {
          s += k < shown || ch === ' ' || ch === ' ' ? ch : GLYPHS[(Math.random() * GLYPHS.length) | 0];
          k++;
        }
        n.nodeValue = s;
      });
    },
    onComplete: restore,
    onInterrupt: restore
  });
  el._scramble = tw;
  return tw;
}

// Film grain. Fine pointers on capable devices only: a phone gets the paper.
function grain() {
  if (!env.fine || env.low) return;
  const el = document.createElement('div');
  el.className = 'grain';
  el.setAttribute('aria-hidden', 'true');
  document.body.appendChild(el);
}

// Uppercase links decode on hover.
function decodeLinks() {
  if (!env.fine) return;
  document.querySelectorAll('.bar__nav a, .jump, .colophon nav a').forEach((a) => {
    a.addEventListener('pointerenter', (e) => {
      if (e.pointerType === 'mouse') scramble(a, { duration: 0.42, lock: true });
    });
  });
}

// Letters near the pointer give, as if the type were pressed into damp paper.
// `weight` thins them, `soft` rounds the strokes (Fraunces SOFT axis), `lift`
// raises them in px. CSS decides which of these a given element shows.
export function pressure(chars, { radius = 260, area = null, weight = [900, 900], soft = 100, lift = 0 } = {}) {
  if (!env.fine || env.reduce || !chars.length) return;
  const host = area || chars[0].parentElement;
  let boxes = [];
  const measure = () => {
    boxes = chars.map((c) => { const r = c.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
  };
  const state = chars.map(() => ({ v: 0 }));
  // Lift goes through a custom property read by CSS `translate`, so it never
  // fights a GSAP transform already on the letter.
  const setters = chars.map((c) => ({
    w: weight[0] !== weight[1] ? (v) => c.style.setProperty('--w', String(Math.round(weight[0] + (weight[1] - weight[0]) * v))) : null,
    s: (v) => c.style.setProperty('--soft', String(Math.round(soft * v))),
    y: lift ? (v) => c.style.setProperty('--lift', (lift * v).toFixed(2)) : null
  }));
  const apply = (i) => {
    const v = state[i].v;
    if (setters[i].w) setters[i].w(v);
    setters[i].s(v);
    if (setters[i].y) setters[i].y(v);
  };
  let active = false;
  host.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') { active = true; measure(); } });
  host.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    if (!active) { active = true; measure(); }
    chars.forEach((c, i) => {
      const d = Math.hypot(e.clientX - boxes[i].x, e.clientY - boxes[i].y);
      const v = clamp(1 - d / radius);
      gsap.to(state[i], { v: v * v * (3 - 2 * v), duration: 0.45, ease: 'power3.out', overwrite: true, onUpdate: () => apply(i) });
    });
  });
  host.addEventListener('pointerleave', () => {
    active = false;
    chars.forEach((c, i) => gsap.to(state[i], { v: 0, duration: 1.1, ease: 'elastic.out(1, 0.5)', overwrite: true, onUpdate: () => apply(i) }));
  });
  // The page moves under a still pointer; positions are taken afresh.
  window.addEventListener('scroll', () => { if (active) measure(); }, { passive: true });
}

// Split an element's words into letter spans, keeping the words whole.
export function letters(el) {
  if ('chars' in el.dataset) return [...el.querySelectorAll('.ch')];
  const out = [];
  [...el.childNodes].forEach((node) => {
    if (node.nodeType === 3) {
      const frag = document.createDocumentFragment();
      for (const ch of node.nodeValue) {
        if (ch === ' ') { frag.appendChild(document.createTextNode(' ')); continue; }
        const s = document.createElement('span');
        s.className = 'ch';
        s.textContent = ch;
        frag.appendChild(s);
        out.push(s);
      }
      node.replaceWith(frag);
    } else if (node.nodeType === 1) {
      out.push(...letters(node));
    }
  });
  el.dataset.chars = '';
  return out;
}

// The name at the foot of every page thins where the pointer passes.
function colophonName() {
  const name = document.querySelector('.colophon__name');
  if (!name || !env.fine || env.reduce) return;
  const chars = [...name.querySelectorAll(':scope > span')].flatMap((s) => letters(s));
  name.classList.add('is-pressing');
  pressure(chars, { radius: 320, area: name, weight: [900, 220], soft: 100 });
}

// Section letters on inner pages are inked in: the italic capital lands as a
// hairline outline, swings upright and takes its colour. Runs on the page's
// own entrance timeline so it plays after the page turn, not under it.
export function inkFolios(hero) {
  if (env.reduce) return;
  document.querySelectorAll('.flag:not(.is-carried) .flag__letter').forEach((el) => {
    el.classList.add('is-inking');
    hero.fromTo(el, { '--ink-fill': 0, fontWeight: 100, rotation: -14, yPercent: 30, transformOrigin: '0% 100%' }, {
      '--ink-fill': 1, fontWeight: 300, rotation: 0, yPercent: 0, duration: 1.6, ease: 'press',
      clearProps: 'transform,fontWeight',
      onComplete: () => el.classList.remove('is-inking')
    }, 0.05);
  });
}

export function initCinema() {
  if (env.reduce) return;
  grain();
  decodeLinks();
  colophonName();
}
