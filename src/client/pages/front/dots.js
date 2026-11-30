// The closing note is printed over a halftone screen. At rest the dots are
// barely there, like the grain of the paper. Under the pointer (or a finger,
// or on a phone a band that travels with the scroll) they swell and take red
// ink, the way a screen darkens where the picture is. The canvas paints only
// while something is moving, and never while it is off screen.
import { ScrollTrigger } from '../../core/motion.js';
import { env, clamp } from '../../core/env.js';

const INK = 'rgba(18, 17, 16, 0.2)';
// With a pointer the swell sits where the reader is looking and they can move
// it off the words. On touch it travels by itself, straight across the text,
// so there it is printed light enough to read through.
const RED = env.fine ? 'rgba(224, 48, 26, 0.88)' : 'rgba(224, 48, 26, 0.24)';

export function initDots(section) {
  const canvas = section && section.querySelector('[data-dots]');
  if (!canvas || env.reduce || env.low) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let w = 0, h = 0, dpr = 1, step = 18, cols = 0, rows = 0;
  const aim = { x: 0, y: 0, r: 0 };      // where the swell is going
  const now = { x: 0, y: 0, r: 0 };      // where it is
  let visible = false, raf = 0, pointing = false;

  function draw() {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    const R = now.r;
    const rest = env.narrow ? 0.8 : 0.95;
    const big = step * (env.fine ? 0.47 : 0.4);
    const ink = new Path2D();
    const red = new Path2D();
    for (let j = 0; j < rows; j++) {
      const y = j * step;
      const shift = (j % 2) * step * 0.5;            // staggered like a 45° screen
      for (let i = 0; i < cols; i++) {
        const x = i * step + shift;
        let s = 0;
        if (R > 1) {
          const v = clamp(1 - Math.hypot(x - now.x, y - now.y) / R);
          s = v * v * (3 - 2 * v);
        }
        const r = rest + (big - rest) * s;
        const path = s > 0.12 ? red : ink;
        path.moveTo(x + r, y);
        path.arc(x, y, r, 0, Math.PI * 2);
      }
    }
    ctx.fillStyle = INK;
    ctx.fill(ink);
    ctx.fillStyle = RED;
    ctx.fill(red);
  }

  // Ease toward the aim; stop painting once there.
  function frame() {
    raf = 0;
    const k = pointing ? 0.2 : 0.12;
    now.x += (aim.x - now.x) * k;
    now.y += (aim.y - now.y) * k;
    now.r += (aim.r - now.r) * 0.1;
    draw();
    const moving = Math.abs(aim.x - now.x) > 0.3 || Math.abs(aim.y - now.y) > 0.3 || Math.abs(aim.r - now.r) > 0.3;
    if (moving && visible) raf = requestAnimationFrame(frame);
  }
  const wake = () => { if (!raf && visible) raf = requestAnimationFrame(frame); };

  function size() {
    const box = section.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    w = box.width;
    h = box.height;
    canvas.width = Math.max(1, Math.round(w * dpr));
    canvas.height = Math.max(1, Math.round(h * dpr));
    step = env.narrow ? 15 : 19;
    cols = Math.ceil(w / step) + 1;
    rows = Math.ceil(h / step) + 1;
    draw();
  }

  const local = (e) => { const b = section.getBoundingClientRect(); return { x: e.clientX - b.left, y: e.clientY - b.top }; };
  const radius = () => Math.max(170, Math.min(w, h) * (env.narrow ? 0.5 : 0.24));

  section.addEventListener('pointermove', (e) => {
    const p = local(e);
    if (!pointing) { now.x = p.x; now.y = p.y; }      // the swell starts where the pointer comes in
    pointing = true;
    aim.x = p.x; aim.y = p.y; aim.r = radius();
    wake();
  }, { passive: true });
  section.addEventListener('pointerleave', () => { pointing = false; aim.r = 0; wake(); });
  section.addEventListener('pointerup', (e) => { if (e.pointerType !== 'mouse') { pointing = false; } });

  // Without a pointer resting on it, a swell travels down the note with the
  // scroll so the screen is seen to be there at all.
  if (!env.fine) {
    ScrollTrigger.create({
      trigger: section,
      start: 'top 85%',
      end: 'bottom 30%',
      onUpdate: (self) => {
        if (pointing) return;
        aim.x = w * (0.85 - 0.6 * self.progress);
        aim.y = h * (0.08 + 0.8 * self.progress);
        aim.r = radius();
        wake();
      },
      onLeave: () => { aim.r = 0; wake(); },
      onLeaveBack: () => { aim.r = 0; wake(); }
    });
  }

  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) wake(); }).observe(section);
  if ('ResizeObserver' in window) new ResizeObserver(size).observe(section);
  else size();
  section.classList.add('has-dots');
}
