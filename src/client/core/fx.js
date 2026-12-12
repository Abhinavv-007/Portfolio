// The small things that make the paper feel alive: wipes, drift, bands of
// type that lean into the scroll, magnetic controls, tilting clippings and
// the curtain that lifts off the colophon.
import { gsap, ScrollTrigger } from './motion.js';
import { env, clamp } from './env.js';
import { initSheets } from './sheets.js';
import { scramble } from './cinema.js';

// A figure is uncovered like a plate being pulled off a print.
function wipes(root) {
  root.querySelectorAll('[data-wipe]').forEach((el) => {
    const dir = el.dataset.wipe || 'up';
    const from = { up: 'inset(100% 0 0 0)', down: 'inset(0 0 100% 0)', right: 'inset(0 100% 0 0)', left: 'inset(0 0 0 100%)' }[dir] || 'inset(100% 0 0 0)';
    const inner = el.firstElementChild;
    gsap.set(el, { opacity: 1, clipPath: from });
    const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: 'top 86%', once: true } });
    tl.to(el, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.25, ease: 'ink', clearProps: 'clipPath' });
    if (inner && !el.hasAttribute('data-wipe-flat')) tl.from(inner, { scale: 1.12, duration: 1.6, ease: 'press', clearProps: 'transform' }, 0);
  });
}

// Kickers arrive the way a wire machine prints: left to right, in steps.
function kickers(root) {
  const els = [...root.querySelectorAll('.kicker:not([data-hero])')];
  if (!els.length) return;
  gsap.set(els, { opacity: 1, clipPath: 'inset(0 100% 0 0)' });
  ScrollTrigger.batch(els, {
    start: 'top 92%',
    once: true,
    onEnter: (batch) => {
      gsap.to(batch, { clipPath: 'inset(0 0% 0 0)', duration: 0.7, ease: 'steps(14)', stagger: 0.1, clearProps: 'clipPath' });
      // ...and the letters decode as the line feeds out.
      batch.forEach((el, i) => scramble(el, { duration: 0.9, delay: i * 0.1 }));
    }
  });
}

// Slow drift against the scroll, for depth.
function drift(root) {
  root.querySelectorAll('[data-drift]').forEach((el) => {
    const d = parseFloat(el.dataset.drift) || 40;
    gsap.fromTo(el, { y: -d }, { y: d, ease: 'none', scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } });
  });
}

// Bands of big type: they travel with the scroll and lean with its speed.
function bands(root) {
  root.querySelectorAll('[data-band]').forEach((band) => {
    const rows = [...band.querySelectorAll('[data-band-row]')];
    rows.forEach((row) => {
      const dir = Number(row.dataset.bandRow) || 1;
      gsap.fromTo(row, { xPercent: dir > 0 ? 0 : -22 }, {
        xPercent: dir > 0 ? -22 : 0,
        ease: 'none',
        scrollTrigger: { trigger: band, start: 'top bottom', end: 'bottom top', scrub: 0.5 }
      });
    });
    if (env.low) return;
    const lean = gsap.quickTo(rows, 'skewX', { duration: 0.5, ease: 'power3' });
    ScrollTrigger.create({
      trigger: band,
      start: 'top bottom',
      end: 'bottom top',
      onUpdate: (self) => lean(clamp(self.getVelocity() / -260, -9, 9)),
      onLeave: () => lean(0),
      onLeaveBack: () => lean(0)
    });
    // settle upright once the reader stops
    ScrollTrigger.addEventListener('scrollEnd', () => lean(0));
  });
}

// The wire: a running strip that speeds up when the page does.
function wire(root) {
  root.querySelectorAll('[data-wire-strip]').forEach((strip) => {
    const track = strip.querySelector('[data-wire-track]');
    if (!track) return;
    const loop = gsap.to(track, { xPercent: -50, duration: 38, ease: 'none', repeat: -1 });
    const settle = gsap.quickTo(loop, 'timeScale', { duration: 0.8, ease: 'power2' });
    ScrollTrigger.create({
      trigger: strip,
      start: 'top bottom',
      end: 'bottom top',
      onToggle: (self) => (self.isActive ? loop.play() : loop.pause()),
      onUpdate: (self) => { settle(1 + Math.min(7, Math.abs(self.getVelocity()) / 220)); }
    });
    ScrollTrigger.addEventListener('scrollEnd', () => settle(1));
  });
}

// Buttons lean toward the pointer and spring back.
function magnets(root) {
  if (!env.fine) return;
  root.querySelectorAll('.btn, .film__big, .bar__menu').forEach((el) => {
    if (el.closest('.fig')) return;
    let x, y;
    el.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      if (!x) { x = gsap.quickTo(el, 'x', { duration: 0.4, ease: 'power3' }); y = gsap.quickTo(el, 'y', { duration: 0.4, ease: 'power3' }); }
      const r = el.getBoundingClientRect();
      x((e.clientX - (r.left + r.width / 2)) * 0.22);
      y((e.clientY - (r.top + r.height / 2)) * 0.32);
    });
    el.addEventListener('pointerleave', () => {
      if (!x) return;
      gsap.to(el, { x: 0, y: 0, duration: 0.9, ease: 'elastic.out(1, 0.4)', overwrite: true });
      x = y = null;
    });
  });
}

// Clippings lift and tilt under the pointer.
function tilts(root) {
  if (!env.fine) return;
  root.querySelectorAll('[data-tilt]').forEach((el) => {
    const max = parseFloat(el.dataset.tilt) || 5;
    gsap.set(el, { transformPerspective: 900, transformStyle: 'preserve-3d' });
    const rx = gsap.quickTo(el, 'rotationX', { duration: 0.5, ease: 'power3' });
    const ry = gsap.quickTo(el, 'rotationY', { duration: 0.5, ease: 'power3' });
    el.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      ry(px * max * 2);
      rx(-py * max * 2);
      // Where the light catches the sheet; CSS draws the glare from it.
      el.style.setProperty('--gx', `${((px + 0.5) * 100).toFixed(1)}%`);
      el.style.setProperty('--gy', `${((py + 0.5) * 100).toFixed(1)}%`);
      el.classList.add('is-lit');
    });
    el.addEventListener('pointerleave', () => { rx(0); ry(0); el.classList.remove('is-lit'); });
  });
}

// The colophon sits under the page; the page lifts off it like a sheet.
function curtain() {
  const footer = document.querySelector('[data-colophon]');
  const main = document.getElementById('main');
  if (!footer || !main) return;
  const fits = () => footer.offsetHeight <= window.innerHeight;
  const apply = () => env.root.classList.toggle('has-curtain', fits());
  apply();
  window.addEventListener('resize', apply);
  if (!fits()) return;
  const name = footer.querySelectorAll('.colophon__name span');
  const tl = gsap.timeline({ scrollTrigger: { trigger: main, start: 'bottom bottom', end: 'bottom top', scrub: 0.4 } });
  tl.fromTo(footer.querySelector('.wrap'), { y: -90 }, { y: 0, ease: 'none' }, 0)
    .fromTo(name, { yPercent: 60 }, { yPercent: 0, ease: 'power2.out', stagger: 0.12 }, 0.2);
}

// Where an element sits on the page, ignoring any transform on it.
const pageTop = (el) => { let y = 0; for (let n = el; n; n = n.offsetParent) y += n.offsetTop; return y; };

// Groups marked data-assemble arrive scattered and square up as the page
// moves: pieces on the left come in from the left, pieces on the right from
// the right, each turning straight as it lands. Tied to the scroll, so the
// reader's own hand puts the page together.
function assemble(root) {
  const narrow = window.innerWidth <= 700;
  const half = window.innerWidth / 2;
  root.querySelectorAll('[data-assemble]').forEach((group) => {
    [...group.children].forEach((el, i) => {
      const r = el.getBoundingClientRect();
      const off = (r.left + r.width / 2 - half) / half;          // -1 far left, 1 far right
      // A full-width row has no side of its own, so rows alternate.
      const dir = Math.abs(off) < 0.12 ? (i % 2 ? 1 : -1) : Math.sign(off);
      const from = {
        x: dir * (narrow ? 48 : 110 + Math.abs(off) * 150),
        y: narrow ? 40 : 90,
        rotation: dir * (narrow ? 2 : 7),
        scale: 0.9
      };
      const to = { x: 0, y: 0, rotation: 0, scale: 1 };
      gsap.set(el, { ...from, opacity: 0 });

      // Already on screen when the page opens: a timed entrance instead.
      if (r.top < window.innerHeight * 0.92) {
        gsap.to(el, { ...to, opacity: 1, duration: 1.2, delay: 0.5 + i * 0.09, ease: 'press', clearProps: 'transform' });
        return;
      }
      // Pieces in a row land one after another, not all at once.
      const lag = (i % 4) * 0.045;
      const range = () => {
        const vh = window.innerHeight, top = pageTop(el);
        const end = Math.min(ScrollTrigger.maxScroll(window), top - vh * (0.56 - lag));
        return [Math.min(top - vh * (1 - lag), end - 120), end];
      };
      gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { start: () => range()[0], end: () => range()[1], scrub: 0.7 } })
        .to(el, { ...to, duration: 1, ease: 'power3.out' }, 0)
        .to(el, { opacity: 1, duration: 0.4 }, 0);
    });
  });
}

// A single block that slides in from one side as it comes up the page.
function slides(root) {
  const narrow = window.innerWidth <= 700;
  root.querySelectorAll('[data-slide]').forEach((el) => {
    if (el.getBoundingClientRect().top < window.innerHeight * 0.92) return;   // already in view
    const dir = el.dataset.slide === 'right' ? 1 : -1;
    const by = narrow ? 36 : parseFloat(el.dataset.slideBy) || 150;
    const range = () => {
      const vh = window.innerHeight, top = pageTop(el);
      const end = Math.min(ScrollTrigger.maxScroll(window), top - vh * 0.5);
      return [Math.min(top - vh, end - 120), end];
    };
    gsap.fromTo(el, { x: dir * by }, { x: 0, ease: 'power3.out', scrollTrigger: { start: () => range()[0], end: () => range()[1], scrub: 0.7 } });
  });
}

// A tall section holds at its foot while the next one slides over it, sinking
// back a little as it is covered: one sheet laid on another.
function stacks(root) {
  root.querySelectorAll('[data-stack]').forEach((el) => {
    const next = el.nextElementSibling;
    if (!next) return;
    // Sticky lasts as long as the parent does, so the pair shares a wrapper.
    const place = () => { el.style.position = 'sticky'; el.style.top = `${Math.min(0, window.innerHeight - el.offsetHeight)}px`; };
    place();
    ScrollTrigger.addEventListener('refreshInit', place);
    next.style.position = 'relative';
    next.style.zIndex = '2';
    gsap.fromTo(el, { scale: 1, '--shade': 0 }, {
      scale: 0.93,
      '--shade': 0.55,
      ease: 'none',
      scrollTrigger: {
        trigger: next,
        start: 'top bottom',
        end: 'top top',
        scrub: true,
        // Once it is fully covered there is nothing to paint.
        onLeave: () => { el.style.visibility = 'hidden'; },
        onEnterBack: () => { el.style.visibility = ''; }
      }
    });
  });
}

// Numerals take ink: they start hairline and fatten as they count.
function inkNumerals(root) {
  root.querySelectorAll('[data-ink]').forEach((el) => {
    gsap.fromTo(el, { fontWeight: 150 }, {
      fontWeight: 900,
      duration: 1.5,
      ease: 'power2.out',
      scrollTrigger: { trigger: el, start: 'top 92%', once: true },
      clearProps: 'fontWeight'
    });
  });
}

export function initFx(root = document) {
  if (env.reduce) return;
  wipes(root);
  kickers(root);
  drift(root);
  bands(root);
  wire(root);
  magnets(root);
  tilts(root);
  inkNumerals(root);
  assemble(root);
  slides(root);
  if (!env.low) stacks(root);
  initSheets(root);
  curtain();
}
