// Section turns burn out from the reader's press. The destination letter
// holds across the document change, then flies to its place on the page.
// Story links and browser history keep the sliding sheet where available.
import { gsap, scroller } from './motion.js';
import { env } from './env.js';
import { createBurn } from './burn.js';

const turn = document.querySelector('[data-turn]');
const canvas = turn && turn.querySelector('[data-burn]');
const cover = turn && turn.querySelector('.turn__ink');
const line = turn && turn.querySelector('.turn__line');
const marks = turn && turn.querySelector('.turn__marks');
const initial = turn && turn.querySelector('.turn__letter');
const title = turn && turn.querySelector('.turn__label');
let destination = null;
let fire = null;
let transition = null;
let watchdog = 0;
let leaving = false;

const burn = () => fire || (fire = createBurn(canvas));

// Paths that are separate publications or plain files: no page turn.
const PLAIN = /^\/(p[1-5]|research\/press|Aether|Air-Blocks|Dash|\.well-known|media|fonts|assets)(\/|$)|\.[a-z0-9]{2,5}$/i;

function setLabel(letter, label) {
  env.root.style.setProperty('--turn-letter', JSON.stringify(letter || ''));
  env.root.style.setProperty('--turn-label', JSON.stringify(label || ''));
}

function prefetch(href) {
  if (prefetch.done.has(href) || env.saveData) return;
  prefetch.done.add(href);
  const link = document.createElement('link');
  link.rel = 'prefetch';
  link.href = href;
  link.as = 'document';
  document.head.appendChild(link);
}
prefetch.done = new Set();

function internal(a) {
  if (!a || a.target === '_blank' || a.hasAttribute('download') || 'plain' in a.dataset) return null;
  let url;
  try { url = new URL(a.href, location.href); } catch { return null; }
  if (url.origin !== location.origin || PLAIN.test(url.pathname)) return null;
  return url;
}

function reset() {
  clearTimeout(watchdog);
  leaving = false;
  transition = null;
  env.root.classList.remove('is-arriving', 'is-burning');
  gsap.set([cover, line, marks, initial, title], { clearProps: 'transform,opacity,color' });
  if (fire) fire.clear();
  if (!env.root.classList.contains('menu-open')) scroller.start();
}

function leave(url, a, point) {
  if (leaving) return;
  // A quick second navigation may interrupt the previous reveal.
  if (transition) transition.progress(1);
  leaving = true;
  const letter = a.dataset.turnLetter || '';
  const label = a.dataset.turnLabel || '';
  const at = { x: point.x / innerWidth, y: point.y / innerHeight };
  setLabel(letter, label);
  scroller.stop();
  env.root.classList.add('is-burning');

  const go = () => {
    clearTimeout(watchdog);
    const to = url.pathname + url.search;
    try { sessionStorage.setItem('turn', JSON.stringify({ letter, label, ...at, to, time: Date.now() })); } catch {}
    location.assign(url.href);
    // If navigation is cancelled, release the page without navigating twice.
    watchdog = setTimeout(reset, 4000);
  };

  const state = { t: 0 };
  const duration = env.narrow || env.low ? 0.42 : 0.52;
  fire.light(point.x, point.y);
  transition = gsap.timeline({ onComplete: go })
    .to(state, { t: 1, duration, ease: 'sine.inOut', onUpdate: () => fire.draw(state.t, false) }, 0)
    .fromTo(line, { y: 25, opacity: 0 }, { y: 0, opacity: 1, duration: 0.2, ease: 'power2.out' }, duration * 0.65)
    .fromTo(marks, { opacity: 0 }, { opacity: 1, duration: 0.15 }, duration * 0.7);
  watchdog = setTimeout(() => transition.progress(1), 1400);
}

export function arrive() {
  if (!env.root.classList.contains('is-arriving')) return Promise.resolve();
  if (!burn()) {
    reset();
    return Promise.resolve();
  }
  return new Promise((resolve) => {
    const from = window.__turn;
    const state = { t: 0 };
    const duration = env.narrow || env.low ? 0.46 : 0.56;
    fire.light(from.x * innerWidth, from.y * innerHeight);
    fire.draw(0, true);
    cover.style.opacity = '0';
    const tl = transition = gsap.timeline({ onComplete: reset });
    if (destination) {
      // Both letters are the same italic face and line box. Match their
      // centres and font sizes, then expose the real glyph at the handoff.
      const start = initial.getBoundingClientRect();
      const end = destination.getBoundingClientRect();
      const scale = parseFloat(getComputedStyle(destination).fontSize) / parseFloat(getComputedStyle(initial).fontSize);
      // Travel sideways first so the initial clears the headline. Draw
      // the rule and section name out of the letter as it touches down.
      tl.to(initial, {
        x: end.left + end.width / 2 - start.left - start.width / 2,
        duration: duration * 0.84, ease: 'ink'
      }, 0.06)
      .to(initial, {
        y: end.top + end.height / 2 - start.top - start.height / 2,
        scale, color: getComputedStyle(destination).color, duration, ease: 'ink'
      }, 0.06)
      .fromTo(destination.closest('.flag'), { clipPath: 'inset(0 100% 0 0)' }, {
        clipPath: 'inset(0 0% 0 0)', duration: 0.36, ease: 'power2.out', clearProps: 'clipPath'
      }, 0.06 + duration * 0.73);
    }
    tl.to(destination ? title : line, { y: -24, opacity: 0, duration: 0.18, ease: 'power2.in' }, 0.02)
      .to(marks, { opacity: 0, duration: 0.18 }, 0.02)
      .to(state, { t: 1, duration, ease: 'power1.inOut', onUpdate: () => fire.draw(state.t, true) }, 0.06)
      .call(resolve, null, 0.15);
  });
}

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

// The sheet that carried this page in, if there was one.
export const sheetIn = () => Promise.race([window.__reveal || Promise.resolve(null), wait(300).then(() => null)]);

// Resolves as the sheet settles, a little before it stops, so the type lands
// on a page that is arriving rather than on one that has already arrived.
export async function landed() {
  const vt = await sheetIn();
  if (!vt) return;
  const total = (parseFloat(getComputedStyle(env.root).getPropertyValue('--sheet-t')) || 0.8) * 1000;
  const since = performance.now() - ((window.__sheet && window.__sheet.at) || 0);
  await Promise.race([vt.finished.catch(() => {}), wait(Math.max(0, total * 0.3 - since))]);
}

export function initTurn() {
  if (!turn) return;

  const flag = document.querySelector('.flag__letter');
  if (flag && !env.low && !location.hash && window.__turn?.letter === flag.textContent.trim()) {
    destination = flag;
    flag.closest('.flag').classList.add('is-carried');
  }

  document.addEventListener('click', (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = e.target.closest('a[href]');
    const url = internal(a);
    if (!url) return;

    const samePage = url.pathname === location.pathname && url.search === location.search;
    if (samePage) {
      if (!url.hash || url.hash === '#top') {
        e.preventDefault();
        scroller.to(0, { offset: 0 });
        return;
      }
      const target = document.getElementById(decodeURIComponent(url.hash.slice(1)));
      if (target) {
        e.preventDefault();
        scroller.to(target);
        history.replaceState(null, '', url.hash);
        target.setAttribute('tabindex', '-1');
        target.focus({ preventScroll: true });
      }
      return;
    }

    if (env.reduce) return; // a plain navigation is the right transition here
    if (env.sheet && !/^[A-F]$/.test(a.dataset.turnLetter || '')) return;
    if (!burn()) return;
    e.preventDefault();
    // Light the page where it was touched. A keyboard "click" has no
    // position, so use the middle of the link itself.
    let point = { x: e.clientX, y: e.clientY };
    if (!e.detail || (!point.x && !point.y)) {
      const r = a.getBoundingClientRect();
      point = { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    }
    leave(url, a, point);
  });

  const warm = (e) => {
    const a = e.target.closest && e.target.closest('a[href]');
    const url = internal(a);
    if (url && url.pathname !== location.pathname) prefetch(url.pathname);
  };
  document.addEventListener('pointerenter', warm, { capture: true, passive: true });
  document.addEventListener('touchstart', warm, { capture: true, passive: true });
  document.addEventListener('focusin', warm);

  // BFCache can freeze even a pending timer. Never replay an old
  // navigation when the reader goes back.
  window.addEventListener('pagehide', () => {
    clearTimeout(watchdog);
    if (leaving) transition.kill();
    else if (transition) transition.progress(1);
  });
  window.addEventListener('pageshow', (e) => {
    if (e.persisted) {
      transition = null;
      reset();
    }
  });
}
