// A screen of dots folded into a landscape. The camera travels with the
// months. Lines are drawn from the foreground back, hiding the far slopes
// below each crest. This is scenery, independent of the rank data.
import { gsap } from '../../core/motion.js';
import { clamp, env } from '../../core/env.js';

export function terrain(pin, timeline) {
  if (env.low) return;
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  canvas.className = 'climb__terrain';
  canvas.setAttribute('aria-hidden', 'true');
  pin.prepend(canvas);

  const camera = { distance: 0, x: 0, y: 0 };
  let w, h, cols, rows, horizon;
  let visible = false, queued = false;
  function draw() {
    queued = false;
    if (!visible || !w) return;
    ctx.clearRect(0, 0, w, h);
    const { distance, x, y } = camera;
    const dots = new Path2D(), ridges = new Path2D();
    const phase = distance * 7 + x * 0.32;
    const span = Math.min(11, w / h * 5.5 + 2.5);
    const base = 0.77 + y * 0.03;
    horizon.fill(h);
    for (let j = 0; j < rows; j++) {
      const z = j / rows;
      const depth = 1 / (1 + 1.4 * z);
      const v = z * 6 + phase;
      const rise = 0.12 + 0.23 * distance;
      const radius = (w < 700 ? 1.75 : 2.4) * depth;
      for (let i = 0; i <= cols; i++) {
        const u = (i / cols - 0.5) * span / depth + phase * 0.55;
        const crest = Math.cos(u * 0.85 - v * 0.72) * 0.5 + 0.5;
        const fold = Math.sin(u * 1.4 + v) * 0.06 + Math.cos(u * 2.8 - v * 1.8) * 0.023;
        const height = (crest * crest * rise + fold) * Math.sin(z * Math.PI);
        const py = h * (base - z * 0.42 - height);
        if (py > horizon[i] - 1.7) continue;
        horizon[i] = py;
        const px = i * w / cols;
        const r = radius * (0.56 + 0.44 * crest);
        const path = crest > 0.91 && j % 3 === 0 ? ridges : dots;
        path.moveTo(px + r, py);
        path.arc(px, py, r, 0, Math.PI * 2);
      }
    }
    ctx.fillStyle = 'rgba(242,239,232,0.28)';
    ctx.fill(dots);
    ctx.fillStyle = '#ff593d';
    ctx.fill(ridges);
  }

  function request() {
    if (visible && !queued) {
      queued = true;
      requestAnimationFrame(draw);
    }
  }

  new ResizeObserver(([entry]) => {
    w = entry.contentRect.width;
    h = entry.contentRect.height;
    const dpr = Math.min(devicePixelRatio, 1.5);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cols = Math.min(166, Math.round(w / (w < 700 ? 6 : 9)));
    rows = w < 700 ? 38 : 52;
    horizon = new Float32Array(cols + 1);
    request();
  }).observe(pin);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    request();
  }).observe(pin);
  timeline.to(camera, { distance: 1, duration: 0.93, onUpdate: request }, 0);

  if (!env.fine) return;
  const pan = gsap.quickTo(camera, 'x', { duration: 0.85, ease: 'power2.out', onUpdate: request });
  const tilt = gsap.quickTo(camera, 'y', { duration: 0.85, ease: 'power2.out', onUpdate: request });
  pin.addEventListener('pointermove', (e) => {
    pan(e.clientX / w * 2 - 1);
    tilt(e.clientY / h * 2 - 1);
  }, { passive: true });
  pin.addEventListener('pointerleave', () => { pan(0); tilt(0); });
}
