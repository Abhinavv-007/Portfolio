// One place that wires GSAP, its plugins and the smooth scroller together.
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { CustomEase } from 'gsap/CustomEase';
import Lenis from 'lenis';
import { env } from './env.js';

gsap.registerPlugin(ScrollTrigger, SplitText, CustomEase);

// The three curves the whole site moves on.
CustomEase.create('press', '0.19, 1, 0.22, 1');      // type landing on paper
CustomEase.create('ink', '0.65, 0, 0.35, 1');        // sheets and plates
CustomEase.create('set', '0.33, 1, 0.68, 1');        // small settles

gsap.defaults({ ease: 'press', duration: 0.9 });
gsap.config({ nullTargetWarn: false });
ScrollTrigger.config({ ignoreMobileResize: true });

let lenis = null;

export function startScroll() {
  if (lenis || env.reduce || env.low || !env.fine) return null;
  lenis = new Lenis({ lerp: 0.115, wheelMultiplier: 1, smoothWheel: true, syncTouch: false, anchors: false });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
  return lenis;
}

const jump = (y) => {
  if (lenis) lenis.scrollTo(y, { immediate: true, force: true });
  else window.scrollTo({ top: y, behavior: 'instant' });
  ScrollTrigger.update();
};

// A long way to go (back to the top of a page twenty screens tall) is not
// scrolled: every pinned scene on the way would flash past. The page is cut
// instead, as a whip pan: this view is thrown off in the direction of travel
// and the destination is caught as it arrives. styles/sheet.css draws it.
const FAR = 2.5;            // in screens
let whipping = null;
function whip(y) {
  const root = env.root;
  if (whipping) whipping.skipTransition();
  root.dataset.whip = y < window.scrollY ? 'up' : 'down';
  const vt = document.startViewTransition(() => jump(y));
  whipping = vt;
  const done = () => { if (whipping === vt) { whipping = null; delete root.dataset.whip; } };
  vt.finished.then(done, done);
  return vt;
}

export const scroller = {
  get lenis() { return lenis; },
  stop() { if (lenis) lenis.stop(); },
  start() { if (lenis) lenis.start(); },
  // Scroll to an element or a position. Element targets are resolved to a
  // position here, from the real scroll offset, so the destination is right
  // even if the smooth scroller has not caught up with a native jump yet.
  to(target, options = {}) {
    const pad = parseFloat(getComputedStyle(env.root).scrollPaddingTop) || 0;
    const top = typeof target === 'number' ? target : target.getBoundingClientRect().top + window.scrollY - pad;
    const y = Math.max(0, Math.round(top + (options.offset || 0)));
    if (options.immediate) return jump(y);
    if (!env.reduce && document.startViewTransition && Math.abs(y - window.scrollY) > window.innerHeight * FAR) return whip(y);
    if (lenis) return lenis.scrollTo(y, { duration: 1.2 });
    window.scrollTo({ top: y, behavior: env.reduce ? 'auto' : 'smooth' });
  }
};

export { gsap, ScrollTrigger, SplitText, CustomEase };
