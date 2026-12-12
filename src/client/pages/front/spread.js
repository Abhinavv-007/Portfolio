// The products spread. With a mouse on a wide screen the section pins and the
// page's own scroll carries the sheet sideways. On touch, and for anyone who
// prefers less motion, it is a plain swipeable row with snap points.
import { gsap, ScrollTrigger, scroller } from '../../core/motion.js';
import { env, clamp } from '../../core/env.js';

export function initSpread(root) {
  if (!root) return;
  if (env.reduce) return mountSpread(root, false);
  gsap.matchMedia().add({
    base: 'all',
    wide: '(min-width: 1001px) and (hover: hover) and (pointer: fine)'
  }, ({ conditions }) => mountSpread(root, conditions.wide));
}

function mountSpread(root, pinned) {
  const scrollerEl = root.querySelector('[data-spread-scroller]');
  const track = root.querySelector('[data-spread-track]');
  const cards = [...root.querySelectorAll('[data-pcard]')];
  const bar = root.querySelector('[data-spread-bar]');
  const count = root.querySelector('[data-spread-count]');
  let active = -1;

  const setActive = (i) => {
    if (i === active) return;
    active = i;
    count.textContent = `${i + 1} / ${cards.length}`;
    // The whole sheet takes a wash of the product's own ink.
    root.style.setProperty('--wash', cards[i].style.getPropertyValue('--tone') || 'transparent');
    cards.forEach((card, n) => {
      card.classList.toggle('is-active', n === i);
      const film = card.querySelector('[data-film]');
      if (film && film._film) film._film.setActive(n === i);
    });
  };
  const nearest = () => {
    const mid = window.innerWidth / 2;
    let best = 0, bestD = Infinity;
    cards.forEach((card, i) => {
      const r = card.getBoundingClientRect();
      const d = Math.abs(r.left + r.width / 2 - mid);
      if (d < bestD) { bestD = d; best = i; }
    });
    return best;
  };
  const progress = (p) => { bar.style.transform = `scaleX(${clamp(p, 0.04, 1)})`; };

  if (!pinned) {
    const onScroll = () => {
      const max = scrollerEl.scrollWidth - scrollerEl.clientWidth;
      progress(max > 0 ? scrollerEl.scrollLeft / max : 1);
      setActive(nearest());
    };
    scrollerEl.addEventListener('scroll', onScroll, { passive: true });
    // Only the card in front plays, and only while the row is on screen.
    const observer = new IntersectionObserver(([e]) => { if (e.isIntersecting) onScroll(); }, { threshold: 0.3 });
    observer.observe(root);
    onScroll();
    return () => {
      observer.disconnect();
      scrollerEl.removeEventListener('scroll', onScroll);
      scrollerEl.scrollLeft = 0;
    };
  }

  root.classList.add('is-pinned');
  const distance = () => Math.max(0, track.scrollWidth - window.innerWidth);
  const layout = () => { root.style.height = `${Math.round(distance() + window.innerHeight)}px`; };
  layout();
  ScrollTrigger.addEventListener('refreshInit', layout);

  // The film in each card, and the move that makes it fill the whole card:
  // a scale that covers the card and a shift onto its centre. Measured from
  // layout once per refresh, so transforms already applied do not count.
  const films = cards.map((c) => c.querySelector('.film'));
  const set = films.map((f) => {
    const sx = gsap.quickSetter(f, 'scaleX'), sy = gsap.quickSetter(f, 'scaleY');   // no 'scale' shorthand here
    return { x: gsap.quickSetter(f, 'x', 'px'), y: gsap.quickSetter(f, 'y', 'px'), s: (v) => { sx(v); sy(v); } };
  });
  const fill = cards.map(() => -1);
  let centres = [];
  let geo = [];
  const measure = () => {
    centres = cards.map((c) => c.offsetLeft + c.offsetWidth / 2);
    geo = cards.map((c, i) => {
      const f = films[i];
      const cw = c.offsetWidth, ch = c.offsetHeight, fw = f.offsetWidth, fh = f.offsetHeight;
      return {
        w: cw,
        s: Math.max(cw / fw, ch / fh),
        x: cw / 2 - (f.offsetLeft + fw / 2),
        y: ch / 2 - (f.offsetTop + fh / 2)
      };
    });
  };
  measure();
  const refresh = () => { measure(); follow(); };
  ScrollTrigger.addEventListener('refresh', refresh);

  // How far a card has come into the middle: 0 out at the side, 1 centred.
  const filled = (off) => { const t = clamp((0.42 - Math.abs(off)) / 0.3); return t * t * (3 - 2 * t); };

  const follow = () => {
    const x = gsap.getProperty(track, 'x');
    const mid = window.innerWidth / 2;
    let best = 0, bestD = Infinity;
    centres.forEach((c, i) => {
      const off = c + x - mid;
      const d = Math.abs(off);
      if (d < bestD) { bestD = d; best = i; }
      const g = geo[i];
      const e = filled(off / g.w);
      // Even a fraction of a degree makes the browser rasterise the
      // player before scaling it. Only tilt the neighbouring prints.
      if (!env.low) {
        const tilt = clamp((d / g.w - 0.52) / 0.48);
        cards[i].style.transform = tilt
          ? `perspective(1800px) rotateY(${-Math.sign(off) * 14 * tilt * tilt * (3 - 2 * tilt)}deg)` : '';
      }
      // Off to the side, the film lags a little behind its card for depth;
      // in the middle it takes the whole card.
      const lag = env.low ? 0 : clamp(off / window.innerWidth, -1, 1) * -24;
      set[i].x(lag + (g.x - lag) * e);
      set[i].y(g.y * e);
      set[i].s(1 + (g.s - 1) * e);
      if (Math.abs(e - fill[i]) > 0.004 || (e === 0) !== (fill[i] === 0) || (e === 1) !== (fill[i] === 1)) {
        fill[i] = e;
        cards[i].style.setProperty('--fill', e.toFixed(3));
      }
    });
    const d = distance();
    progress(d ? -x / d : 1);
    // On an ultrawide screen even the first or last active card can
    // sit more than half a card away from the centre.
    cards[best].style.transform = '';
    setActive(best);
  };

  root.classList.add('has-fill');

  // The sheet leans into a fast scroll and stands up again when it stops.
  let settle;
  if (!env.low) {
    const lean = gsap.quickTo(track, 'skewX', { duration: 0.6, ease: 'power3' });
    ScrollTrigger.create({
      trigger: root,
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: (self) => lean(clamp(self.getVelocity() / 420, -5, 5)),
      onToggle: () => lean(0)
    });
    settle = () => lean(0);
    ScrollTrigger.addEventListener('scrollEnd', settle);
  }

  const st = ScrollTrigger.create({
    trigger: root,
    start: 'top top',
    end: 'bottom bottom',
    scrub: 0.6,
    invalidateOnRefresh: true,
    animation: gsap.fromTo(track, { x: 0 }, { x: () => -distance(), ease: 'none', onUpdate: follow })
  });
  progress(0);
  setActive(0);
  follow();

  // Keyboard: bring a focused card into the frame by scrolling the page.
  const focus = ({ currentTarget: card }) => {
    const d = distance();
    if (!d) return;
    const want = clamp(card.offsetLeft - (window.innerWidth - card.offsetWidth) / 2, 0, d);
    scroller.to(st.start + (want / d) * (st.end - st.start));
  };
  cards.forEach((card) => card.addEventListener('focusin', focus));

  // matchMedia reverts the tweens and triggers. Release the listeners and
  // direct writes too, so a narrow window gets the original swipe layout.
  return () => {
    ScrollTrigger.removeEventListener('refreshInit', layout);
    ScrollTrigger.removeEventListener('refresh', refresh);
    if (settle) ScrollTrigger.removeEventListener('scrollEnd', settle);
    root.classList.remove('is-pinned', 'has-fill');
    root.style.height = '';
    cards.forEach((card, i) => {
      card.removeEventListener('focusin', focus);
      card.style.removeProperty('--fill');
      card.style.transform = '';
      films[i].style.transform = '';
    });
  };
}
