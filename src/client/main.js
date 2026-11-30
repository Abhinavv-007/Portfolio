import { env, fontsReady } from './core/env.js';
import { ScrollTrigger, startScroll, scroller } from './core/motion.js';
import { initNav } from './core/nav.js';
import { initTurn, arrive, landed, sheetIn } from './core/turn.js';
import { initCursor } from './core/cursor.js';
import { initPress } from './core/press.js';
import { initMarks, tagMarks } from './core/marks.js';
import { initReveals, heroTimeline } from './core/reveal.js';
import { initFilms, initLive } from './core/film.js';
import { initFx } from './core/fx.js';
import { initCinema, inkFolios } from './core/cinema.js';

// Page scripts load on demand, so a page only pays for its own choreography.
const PAGES = {
  front: () => import('./pages/front.js'),
  security: () => import('./pages/security.js'),
  work: () => import('./pages/work.js'),
  story: () => import('./pages/story.js'),
  research: () => import('./pages/research.js'),
  credentials: () => import('./pages/credentials.js'),
  contact: () => import('./pages/contact.js')
};

async function start() {
  const root = env.root;
  const page = root.dataset.page;

  initNav();
  initTurn();
  initCursor();
  initPress();
  initFilms();
  initLive();
  tagMarks();

  const [mod] = await Promise.all([PAGES[page] ? PAGES[page]() : null, fontsReady()]);

  startScroll();
  const hero = heroTimeline();
  inkFolios(hero);
  const ctx = { hero };
  if (mod && mod.setup) await mod.setup(ctx);
  initReveals();
  initFx();
  initCinema();
  ScrollTrigger.refresh();
  root.classList.add('ready');

  // A link to a part of the page. Under a sliding sheet the page is moved to
  // it at once, unseen; otherwise it travels there after the entrance.
  const target = location.hash.length > 1 ? document.getElementById(decodeURIComponent(location.hash.slice(1))) : null;
  const sheet = await sheetIn();
  if (target && sheet) scroller.to(target, { immediate: true });

  if (root.classList.contains('is-intro') && mod && mod.intro) await mod.intro(ctx);
  else { await arrive(); await landed(); }

  initMarks();
  hero.play();
  if (mod && mod.entered) mod.entered(ctx);

  if (target && !sheet) setTimeout(() => scroller.to(target, { immediate: env.reduce }), 350);

  // Layout settles once late fonts and images are in.
  window.addEventListener('load', () => ScrollTrigger.refresh(), { once: true });
}

start().catch((error) => {
  console.error(error);
  env.root.classList.add('failsafe');
  env.root.classList.remove('is-intro', 'is-arriving', 'will-open');
});
