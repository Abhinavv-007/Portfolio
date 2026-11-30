// Page turns. Where the browser can carry one page into the next, the turn is
// a sheet sliding over the last one: the browser navigates as usual, boot.js
// names the direction and styles/sheet.css moves the two pages. This file
// then only has to tell the page when its sheet has landed.
// Everywhere else the turn is a burn. Leaving: the page catches fire where it
// was touched; a black halftone burn spreads until the screen is solid char,
// carrying the next section's folio. Arriving: the new page starts under that
// char (boot.js arranges it before first paint) and it burns away from the
// same spot.
import { gsap, scroller } from './motion.js';
import { env } from './env.js';
import { createBurn } from './burn.js';

const turn = document.querySelector('[data-turn]');
const canvas = turn && turn.querySelector('[data-burn]');
const cover = turn && turn.querySelector('.turn__ink');
const line = turn && turn.querySelector('.turn__line');
const marks = turn && turn.querySelector('.turn__marks');
let fire = null;
let leaving = false;

const burn = () => fire || (fire = createBurn(canvas));

// Paths that are separate publications or plain files: no page turn.
const PLAIN = /^\/(p[1-4]|research\/press|Aether|Air-Blocks|Dash|\.well-known|media|fonts|assets)(\/|$)|\.[a-z0-9]{2,5}$/i;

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

function leave(url, a, point) {
  if (leaving) return;
  leaving = true;
  const letter = a.dataset.turnLetter || '';
  const label = a.dataset.turnLabel || '';
  const at = { x: point.x / window.innerWidth, y: point.y / window.innerHeight };
  try { sessionStorage.setItem('turn', JSON.stringify({ letter, label, ...at })); } catch {}
  setLabel(letter, label);
  scroller.stop();
  gsap.set(turn, { visibility: 'visible' });
  const go = () => { location.href = url.href; };
  const state = { t: 0 };
  burn().light(point.x, point.y);
  gsap.timeline({ onComplete: go })
    .to(state, { t: 1, duration: 0.72, ease: 'power1.in', onUpdate: () => burn().draw(state.t, false) }, 0)
    .fromTo(line, { yPercent: 60, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.42, ease: 'press' }, 0.36)
    .fromTo(marks, { opacity: 0 }, { opacity: 1, duration: 0.3 }, 0.46)
    .to({}, { duration: 0.05 });
  // Never strand the reader under the char if navigation stalls.
  setTimeout(go, 1900);
}

export function arrive() {
  if (!env.root.classList.contains('is-arriving')) return Promise.resolve();
  return new Promise((resolve) => {
    const from = window.__turn || {};
    const x = (Number.isFinite(from.x) ? from.x : 0.5) * window.innerWidth;
    const y = (Number.isFinite(from.y) ? from.y : 0.5) * window.innerHeight;
    const state = { t: 0 };
    burn().light(x, y);
    burn().draw(0, true);              // the canvas takes over from the CSS cover
    cover.style.opacity = '0';
    gsap.timeline({
      onComplete: () => {
        env.root.classList.remove('is-arriving');
        gsap.set(turn, { visibility: 'hidden' });
        gsap.set([cover, line, marks], { clearProps: 'all' });
        burn().clear();
      }
    })
      .to(line, { yPercent: -60, opacity: 0, duration: 0.3, ease: 'power2.in' }, 0.06)
      .to(marks, { opacity: 0, duration: 0.25 }, 0.06)
      .to(state, { t: 1, duration: 0.82, ease: 'power1.out', onUpdate: () => burn().draw(state.t, true) }, 0.16)
      // The page starts moving while the char is still burning off.
      .call(resolve, null, 0.4);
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
    if (env.sheet) return;  // the browser turns the page itself: styles/sheet.css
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

  // Coming back through the back-forward cache: nothing may be left burnt.
  window.addEventListener('pageshow', (e) => {
    if (!e.persisted) return;
    leaving = false;
    env.root.classList.remove('is-arriving');
    gsap.set(turn, { visibility: 'hidden' });
    gsap.set([cover, line, marks], { clearProps: 'all' });
    if (fire) fire.clear();
    scroller.start();
  });
}
