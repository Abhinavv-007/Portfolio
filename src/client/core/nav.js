// Folio bar behaviour, the index sheet, the clock and the dateline.
import { ScrollTrigger, scroller } from './motion.js';
import { env } from './env.js';

function clock() {
  const els = document.querySelectorAll('[data-clock]');
  if (!els.length) return;
  const fmt = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', hour12: false });
  const tick = () => { const t = `${fmt.format(new Date())} IST`; els.forEach((el) => { el.textContent = t; }); };
  tick();
  setInterval(tick, 15000);
}

function dateline() {
  const now = new Date();
  const long = new Intl.DateTimeFormat('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(now);
  const short = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }).format(now);
  document.querySelectorAll('[data-date]').forEach((el) => { el.textContent = long; });
  document.querySelectorAll('[data-date-short]').forEach((el) => { el.textContent = short; });
  document.querySelectorAll('[data-year]').forEach((el) => { el.textContent = String(now.getFullYear()); });
}

function bar() {
  const el = document.querySelector('[data-bar]');
  if (!el) return;

  // Front page: the wordmark docks into the bar once the nameplate is gone.
  const nameplate = document.querySelector('[data-nameplate]');
  if (nameplate && 'IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      el.classList.toggle('is-docked', !entry.isIntersecting && entry.boundingClientRect.top < 0);
    }, { rootMargin: '-56px 0px 0px 0px' }).observe(nameplate);
  } else {
    el.classList.add('is-docked');
  }

  // Step aside while reading down, come back on the way up.
  let last = 0;
  ScrollTrigger.create({
    start: 0,
    end: 'max',
    onUpdate(self) {
      const y = self.scroll();
      if (Math.abs(y - last) < 6) return;
      el.classList.toggle('is-away', y > last && y > 320 && !document.documentElement.classList.contains('menu-open'));
      last = y;
    }
  });
  el.addEventListener('focusin', () => el.classList.remove('is-away'));
}

function menu() {
  const sheet = document.querySelector('[data-menu]');
  const openers = document.querySelectorAll('[data-menu-open]');
  if (!sheet || !openers.length) return;
  const closer = sheet.querySelector('[data-menu-close]');
  let open = false;
  let hideTimer = 0;

  const focusables = () => [...sheet.querySelectorAll('a[href], button')];

  function set(state) {
    if (state === open) return;
    open = state;
    clearTimeout(hideTimer);
    env.root.classList.toggle('menu-open', open);
    openers.forEach((b) => b.setAttribute('aria-expanded', String(open)));
    if (open) {
      sheet.hidden = false;
      // Next frame so the clip-path transition runs.
      requestAnimationFrame(() => requestAnimationFrame(() => sheet.classList.add('is-open')));
      document.body.style.overflow = 'hidden';
      scroller.stop();
      setTimeout(() => closer.focus({ preventScroll: true }), 60);
    } else {
      sheet.classList.remove('is-open');
      document.body.style.overflow = '';
      scroller.start();
      hideTimer = setTimeout(() => { sheet.hidden = true; }, env.reduce ? 0 : 700);
      openers[0].focus({ preventScroll: true });
    }
  }

  openers.forEach((b) => b.addEventListener('click', () => set(!open)));
  closer.addEventListener('click', () => set(false));
  sheet.addEventListener('click', (e) => {
    const a = e.target.closest('a[href]');
    // Same-page links close the sheet; page turns take over for the rest.
    if (a && new URL(a.href, location.href).pathname === location.pathname) set(false);
  });
  document.addEventListener('keydown', (e) => {
    if (!open) return;
    if (e.key === 'Escape') { set(false); return; }
    if (e.key !== 'Tab') return;
    const items = focusables();
    const first = items[0], lastItem = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); lastItem.focus(); }
    else if (!e.shiftKey && document.activeElement === lastItem) { e.preventDefault(); first.focus(); }
  });
  window.addEventListener('resize', () => { if (open && window.innerWidth > 1000) set(false); });
  window.addEventListener('pageshow', (e) => { if (e.persisted) set(false); });
}

// Display lines marked data-fit are set to exactly the width of their column.
function fit() {
  const els = [...document.querySelectorAll('[data-fit]')];
  if (!els.length) return;
  const run = () => els.forEach((el) => {
    el.style.fontSize = '';
    const size = parseFloat(getComputedStyle(el).fontSize);
    const have = el.scrollWidth, want = el.clientWidth;
    if (have > 0 && want > 0) el.style.fontSize = `${(size * want / have * 0.992).toFixed(2)}px`;
  });
  run();
  if (document.fonts) document.fonts.ready.then(run);
  let w = window.innerWidth, timer = 0;
  window.addEventListener('resize', () => {
    if (window.innerWidth === w) return;
    w = window.innerWidth;
    clearTimeout(timer);
    timer = setTimeout(run, 120);
  });
}

export function initNav() {
  fit();
  clock();
  dateline();
  bar();
  menu();
}
