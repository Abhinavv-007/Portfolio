// The reel. The section pins. One scrubbed timeline takes the house lights
// down and grows the window in the headline into a screen; past that, the
// scroll position picks which film is on and every change is cut with a wipe.
// Only the film on screen decodes, and only while the reel is in view.
import { gsap, ScrollTrigger, scroller } from '../../core/motion.js';
import { env, clamp } from '../../core/env.js';

const FPS = 24;
const TAKE = 12.4;                 // every film runs 12.4 s
const FILMS_FROM = 1.7;            // timeline time at which the films own the scroll
const FILMS_TO = 9.75;
const TOTAL = 10;

const two = (n) => String(n).padStart(2, '0');
const timecode = (s) => `00:${two(Math.floor(s / 60))}:${two(Math.floor(s) % 60)}:${two(Math.floor((s % 1) * FPS))}`;

export function initReel(root) {
  if (!root || env.reduce) return;
  const q = (s) => root.querySelector(s);
  const pin = q('[data-reel-pin]');
  const frame = q('[data-reel-frame]');
  const gap = q('[data-reel-gap]');
  const halves = [q('[data-reel-a]'), q('[data-reel-b]')];
  const clips = [...root.querySelectorAll('[data-reel-clip]')];
  const media = clips.map((c) => c.querySelector('.showreel__media'));
  const imgs = clips.map((c) => c.querySelector('.showreel__img'));
  const videos = clips.map((c) => c.querySelector('video'));
  const ticks = [...root.querySelectorAll('.showreel__ticks i')];
  const nOut = q('[data-reel-n]');
  const tcOut = q('[data-reel-tc]');
  const wipe = q('[data-reel-wipe]');
  const playable = !env.saveData;
  const n = clips.length;

  root.classList.add('is-pinned');

  // The window in the headline, expressed as a transform of the full screen.
  const shrunk = () => {
    const p = pin.getBoundingClientRect(), g = gap.getBoundingClientRect();
    const fw = frame.offsetWidth, fh = frame.offsetHeight;
    return {
      x: g.left - p.left + g.width / 2 - (frame.offsetLeft + fw / 2),
      y: g.top - p.top + g.height / 2 - (frame.offsetTop + fh / 2),
      sx: g.width / fw,
      sy: g.height / fh
    };
  };

  const tl = gsap.timeline({ defaults: { ease: 'none' } });
  tl.fromTo(frame,
    { x: () => shrunk().x, y: () => shrunk().y, scaleX: () => shrunk().sx, scaleY: () => shrunk().sy },
    { x: 0, y: 0, scaleX: 1, scaleY: 1, duration: 1.35, ease: 'power2.inOut' }, 0.2)
    // House lights down.
    .fromTo(pin, { '--dim': 0 }, { '--dim': 1, duration: 0.9, ease: 'power1.inOut' }, 0.05)
    .fromTo(q('.showreel__clips'), { '--zoom': 1.3 }, { '--zoom': 1, duration: 1.35, ease: 'power2.inOut' }, 0.2)
    // The two halves of the headline are pushed off by the growing screen.
    .to(halves[0], { x: () => (env.narrow ? 0 : -window.innerWidth * 0.36), y: () => (env.narrow ? -window.innerHeight * 0.34 : 0), opacity: 0, duration: 1.15, ease: 'power2.in' }, 0.22)
    .to(halves[1], { x: () => (env.narrow ? 0 : window.innerWidth * 0.36), y: () => (env.narrow ? window.innerHeight * 0.34 : 0), opacity: 0, duration: 1.15, ease: 'power2.in' }, 0.22)
    .fromTo([q('.showreel__k'), q('[data-reel-cue]')], { opacity: 1 }, { opacity: 0, duration: 0.35 }, 0.1)
    .fromTo(q('[data-reel-hud]'), { opacity: 0 }, { opacity: 1, duration: 0.3 }, 1.35)
    .fromTo(root.querySelectorAll('.showreel__crop'), { opacity: 0, scale: 1.6 }, { opacity: 1, scale: 1, duration: 0.3, stagger: 0.04 }, 1.3)
    .to({}, { duration: TOTAL - 1.7 }, 1.7);

  // ---- Films
  let active = -1;
  let inView = false;

  const play = (i) => {
    const v = videos[i];
    if (!v || !playable || !inView) return;
    if (v.preload !== 'auto') v.preload = 'auto';
    const p = v.play();
    if (p && p.catch) p.catch(() => {});
  };
  const pauseAll = (except = -1) => videos.forEach((v, k) => { if (k !== except && !v.paused) v.pause(); });

  const show = (i, dir) => {
    if (i === active) return;
    const prev = active;
    active = i;
    nOut.textContent = two(i + 1);
    clips.forEach((c, k) => c.classList.toggle('is-on', k === i));

    // Anything not in this cut is put away at once, however fast the scroll.
    // A wipe cut short never reaches its own clean-up, so its film is
    // stopped here or it would go on decoding out of sight.
    media.forEach((m, k) => {
      if (k === i || k === prev) return;
      gsap.killTweensOf([m, imgs[k]]);
      gsap.set(m, { opacity: 0, clipPath: 'none', zIndex: 1 });
      gsap.set(imgs[k], { xPercent: 0, scale: 1 });
      if (!videos[k].paused) videos[k].pause();
    });

    // Each take starts from its own title card.
    const v = videos[i];
    if (v && v.readyState > 0) v.currentTime = 0;
    play(i);

    if (prev < 0) { gsap.set(media[i], { opacity: 1, zIndex: 3 }); return; }

    // The new take wipes in over the old one, which slides back as it goes.
    const from = dir > 0 ? 'inset(0% 0% 0% 100%)' : 'inset(0% 100% 0% 0%)';
    gsap.killTweensOf([media[i], media[prev], imgs[i], imgs[prev], wipe]);
    // If the outgoing take was itself still wiping in, show it whole.
    gsap.set(media[prev], { zIndex: 2, opacity: 1, clipPath: 'none' });
    gsap.set(media[i], { zIndex: 3, opacity: 1 });
    gsap.fromTo(media[i], { clipPath: from }, {
      clipPath: 'inset(0% 0% 0% 0%)', duration: 0.8, ease: 'ink',
      onComplete: () => {
        gsap.set(media[i], { clipPath: 'none' });
        gsap.set(media[prev], { opacity: 0 });
        gsap.set(imgs[prev], { xPercent: 0, scale: 1 });
        if (active !== prev && videos[prev]) videos[prev].pause();
      }
    });
    gsap.fromTo(imgs[i], { xPercent: dir * 6, scale: 1.08 }, { xPercent: 0, scale: 1, duration: 1.1, ease: 'press' });
    gsap.to(imgs[prev], { xPercent: -dir * 12, scale: 0.96, duration: 0.8, ease: 'ink' });
    const w = frame.offsetWidth;
    gsap.fromTo(wipe, { x: dir > 0 ? w : 0, opacity: 1 }, { x: dir > 0 ? 0 : w, duration: 0.8, ease: 'ink', onComplete: () => gsap.set(wipe, { opacity: 0 }) });
  };

  // Scroll position, not the smoothed timeline, decides the cut.
  const update = (p, dir) => {
    const t = p * TOTAL;
    const f = clamp((t - FILMS_FROM) / (FILMS_TO - FILMS_FROM), 0, 0.9999) * n;
    const i = Math.floor(f);
    show(i, dir || 1);
    root.classList.toggle('is-screening', t > 1.45);
    ticks.forEach((tick, k) => tick.style.transform = `scaleX(${k < i ? 1 : k > i ? 0 : clamp(f - i, 0.02, 1)})`);
  };

  const st = ScrollTrigger.create({
    trigger: root,
    start: 'top top',
    end: 'bottom bottom',
    scrub: env.fine ? 0.6 : 0.3,
    animation: tl,
    invalidateOnRefresh: true,
    onUpdate: (self) => update(self.progress, self.direction)
  });
  update(0, 1);

  // A running timecode, only while the reel is on screen.
  const tick = () => {
    const v = videos[active];
    tcOut.textContent = timecode(active * TAKE + (v ? v.currentTime || 0 : 0));
  };

  const io = new IntersectionObserver(([e]) => {
    inView = e.isIntersecting;
    if (inView) {
      // First film ready to go; the rest only learn their size.
      videos.forEach((v, k) => { if (v.preload === 'none') v.preload = k === active ? 'auto' : 'metadata'; });
      play(active);
      gsap.ticker.add(tick);
    } else {
      pauseAll();
      gsap.ticker.remove(tick);
    }
  }, { rootMargin: '0px' });
  io.observe(root);
  // Warm the first take before the reader arrives.
  new IntersectionObserver(([e], obs) => {
    if (!e.isIntersecting || !playable) return;
    if (videos[0].preload === 'none') videos[0].preload = 'auto';
    obs.disconnect();
  }, { rootMargin: '120% 0px' }).observe(root);

  videos.forEach((v, k) => {
    v.addEventListener('playing', () => clips[k].classList.add('is-rolling'));
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) pauseAll(); else if (inView) play(active); });

  // Keyboard: a credit that takes focus brings its own film on screen.
  clips.forEach((c, i) => {
    const link = c.querySelector('[data-reel-credit]');
    link.addEventListener('focusin', () => {
      const p = (FILMS_FROM + ((i + 0.5) / n) * (FILMS_TO - FILMS_FROM)) / TOTAL;
      scroller.to(st.start + p * (st.end - st.start), { offset: 0 });
    });
  });
}
