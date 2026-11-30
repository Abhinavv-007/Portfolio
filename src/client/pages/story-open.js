// The cold open. A product story starts on its film, playing full screen in
// a dark room. Scrolling shrinks the film into its own place under the
// headline while the lights come up and the type lands. The film is the
// page's own player moved by a transform, so nothing is duplicated, its
// controls stay its own, and scrolling back up runs the shot in reverse.
import { gsap, ScrollTrigger } from '../core/motion.js';
import { env, clamp } from '../core/env.js';

const ease = gsap.parseEase('power2.inOut');

export function coldOpen() {
  const fig = document.querySelector('[data-story-film]');
  const film = fig && fig.querySelector('.film');
  const frame = film && film.querySelector('.film__frame');
  if (!frame || env.reduce || env.low) return null;
  // Arriving part-way down (a link to a section, the back button): no
  // opening shot, the page is simply there.
  if (window.scrollY > 40 || location.hash.length > 1) return null;

  // The dark room, with a slug naming the film and a cue to scroll.
  const room = document.createElement('div');
  room.className = 'coldopen';
  room.setAttribute('aria-hidden', 'true');
  const slug = document.createElement('p');
  slug.className = 'coldopen__slug label';
  const folio = document.querySelector('.flag__folio');
  const name = document.querySelector('.story__name');
  [folio ? folio.textContent.trim() : '', name ? name.textContent.trim() : ''].forEach((t) => {
    const s = document.createElement('span');
    s.textContent = t;
    slug.appendChild(s);
  });
  const cue = document.createElement('p');
  cue.className = 'coldopen__cue label';
  cue.innerHTML = '<span>Scroll</span><i></i>';
  room.append(slug, cue);
  // Beside the film, not on <body>: <main> is its own stacking context, and
  // the room and the film must share one for the film to ride above it.
  fig.before(room);
  fig.classList.add('is-opening');

  const ctl = film.querySelector('.film__ctl');
  const set = {
    x: gsap.quickSetter(film, 'x', 'px'),
    y: gsap.quickSetter(film, 'y', 'px'),
    // quickSetter has no 'scale' shorthand: both axes are set.
    sx: gsap.quickSetter(film, 'scaleX'),
    sy: gsap.quickSetter(film, 'scaleY'),
    s(v) { this.sx(v); this.sy(v); }
  };
  gsap.set(film, { transformOrigin: '0 0' });

  // Layout of the frame without any transform, the full-screen rectangle it
  // starts from, and the scroll at which it has settled into place.
  let geo = null;
  const measure = () => {
    set.x(0); set.y(0); set.s(1);
    const r = frame.getBoundingClientRect();
    const vw = window.innerWidth, vh = window.innerHeight;
    const aspect = r.width / r.height;
    // Desks: the film covers the screen. Phones (the tall cut): it fills the
    // width and the room shows above and below, so nothing is cropped.
    let w = env.narrow ? vw : Math.max(vw, vh * aspect);
    let h = w / aspect;
    if (env.narrow && h > vh) { h = vh; w = h * aspect; }
    geo = {
      top: r.top + window.scrollY, left: r.left, w: r.width, h: r.height,
      full: { left: (vw - w) / 2, top: (vh - h) / 2, w },
      end: Math.max(1, r.top + window.scrollY - Math.max(0, (vh - r.height) / 2))
    };
  };

  let hero = null;          // the page entrance, held until the lights come up
  let done = false;
  const apply = (y) => {
    if (!geo) return;
    const p = clamp(y / geo.end);
    const e = ease(p);
    const top = geo.top - y;                       // where the frame really is
    const w = geo.full.w + (geo.w - geo.full.w) * e;
    const left = geo.full.left + (geo.left - geo.full.left) * e;
    const t = geo.full.top + (top - geo.full.top) * e;
    set.x(left - geo.left);
    set.y(t - top);
    set.s(w / geo.w);
    room.style.opacity = String(1 - clamp(p / 0.7));
    room.style.visibility = p >= 0.999 ? 'hidden' : '';
    if (ctl) ctl.style.opacity = String(clamp((p - 0.8) / 0.2));
    const settled = p >= 0.999;
    if (settled !== done) { done = settled; fig.classList.toggle('is-opening', !settled); }
    if (hero && p > 0.05) { hero.play(0); hero = null; }
  };

  measure();
  apply(window.scrollY);
  // Measured before the triggers are, so the range below is never stale.
  ScrollTrigger.addEventListener('refreshInit', measure);
  ScrollTrigger.addEventListener('refresh', () => apply(window.scrollY));
  ScrollTrigger.create({ start: 0, end: () => geo.end, onUpdate: (self) => apply(self.scroll()) });

  return {
    // The header lands as the lights come up, not unseen under the room.
    hold(tl) {
      if (window.scrollY / geo.end > 0.05) return;
      tl.pause(0);
      hero = tl;
    }
  };
}
