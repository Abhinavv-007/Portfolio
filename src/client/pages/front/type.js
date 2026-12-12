// Print the masthead from its own halftone dots. The canvas only carries
// loose ink. Behind the moving edge the type is the original HTML.
import { gsap } from '../../core/motion.js';
import { seeded } from '../../core/env.js';

export function printName(name, chars, hero) {
  const line = name.querySelector('[data-nameplate-fit]');
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  canvas.className = 'nameplate__ink';
  canvas.setAttribute('aria-hidden', 'true');
  name.append(canvas);

  let w, h, dots;
  const state = { print: 0, leave: 0, x: 0, y: 0, force: 0 };

  function sample() {
    // An empty inline block sits exactly on the text baseline. Layout
    // offsets stay accurate while the whole sheet is rotating into place.
    const guide = document.createElement('i');
    guide.style.display = 'inline-block';
    line.append(guide);
    const baseline = guide.offsetTop;
    w = line.offsetWidth;
    h = line.offsetHeight;
    guide.remove();
    const random = seeded(172);
    const step = Math.max(2.5, w / 290);
    const mask = document.createElement('canvas');
    mask.width = w;
    mask.height = h;
    const ink = mask.getContext('2d');
    const style = getComputedStyle(name);
    ink.font = style.fontWeight + ' ' + style.fontSize + ' ' + style.fontFamily;
    for (const ch of chars) ink.fillText(ch.textContent, ch.offsetLeft, baseline);
    const pixels = ink.getImageData(0, 0, w, h).data;
    dots = [];
    for (let y = 1, row = 0; y < h; y += step, row++) {
      for (let x = 1 + row % 2 * step / 2; x < w; x += step) {
        if (pixels[(Math.floor(y) * w + Math.floor(x)) * 4 + 3] < 128) continue;
        dots.push({
          x, y, at: x / w + 0.09 * y / h,
          speed: 0.4 + random(), lift: random() - 0.5,
          size: step * (0.24 + random() * 0.31), red: random() < 0.14
        });
      }
    }
    const dpr = Math.min(devicePixelRatio, 1.5);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    draw();
  }

  function draw() {
    const { print, leave, x, y, force } = state;
    const head = print * 1.62 - 0.5;
    const tail = Math.min(head, leave * 1.5 - 0.1);
    // Same slanted front on the type and the dot screen.
    const edge = (v) => (v * 100).toFixed(2) + '%';
    line.style.clipPath = print === 1 && !leave ? '' :
      `polygon(${edge(tail)} 0, ${edge(head)} 0, ${edge(head - 0.09)} 100%, ${edge(tail - 0.09)} 100%)`;
    ctx.clearRect(0, 0, w, h);
    if (print === 1 && !leave && !force) return;

    const black = new Path2D(), red = new Path2D();
    const radius = Math.min(160, h * 0.68);
    for (const dot of dots) {
      const incoming = dot.at > head;
      let t = (incoming ? dot.at - head : tail - dot.at) * 2.25;
      if (t >= 1) continue;
      if (t < 0) {
        if (!force) continue;
        const d = (dot.x - x) ** 2 + (dot.y - y) ** 2;
        if (d > radius * radius) continue;
        t = (1 - d / (radius * radius)) * force;
      }
      const travel = t * t * dot.speed;
      const px = dot.x + w * travel * (incoming ? 0.24 : -0.19);
      const py = dot.y + h * travel * (dot.lift * 1.9 + (incoming ? 0.18 : -0.45));
      const r = dot.size * (1 - t * t);
      const path = dot.red && t > 0.08 ? red : black;
      path.moveTo(px + r, py);
      path.arc(px, py, r, 0, 2 * Math.PI);
    }
    ctx.fillStyle = '#121110';
    ctx.fill(black);
    ctx.fillStyle = '#e0301a';
    ctx.fill(red);
  }

  sample();
  new ResizeObserver(() => {
    if (line.offsetWidth !== w || line.offsetHeight !== h) sample();
  }).observe(line);
  hero.to(state, { print: 1, duration: 1.3, ease: 'power1.out', onUpdate: draw }, 0);
  gsap.to(state, {
    leave: 1, ease: 'none', onUpdate: draw,
    scrollTrigger: { start: 0, end: () => h + name.offsetTop, scrub: 0.22 }
  });

  // Brush the print with a mouse or fingertip. No continuous render loop.
  const brush = (e) => {
    if (state.print < 1 || state.leave) return;
    const box = name.getBoundingClientRect();
    state.x = e.clientX - box.left;
    state.y = e.clientY - box.top;
    state.force = 0.66;
    gsap.to(state, { force: 0, duration: 0.65, ease: 'power2.out', overwrite: 'auto', onUpdate: draw });
  };
  name.addEventListener('pointermove', brush, { passive: true });
  name.addEventListener('pointerdown', brush, { passive: true });
}
