// The page turn, as a burn. The screen is a 45 degree halftone grid; every
// dot knows the moment the fire reaches it (distance from where it was lit,
// bent by noise, so the front runs in fingers rather than a clean circle).
// Leaving, dots catch, glow and swell until they close into solid char.
// Arriving, the char burns away the same way. Drawn on one 2D canvas: a few
// thousand arcs a frame, cheap on any device.
import { env } from './env.js';

const INK = '#121110';
const EMBER = '#e0461b';
const HOT = '#ffa63d';
const BAND = 0.2;            // how wide the burning edge is, as a share of the run

function hash(x, y) {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}
function noise(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y);
  const xf = x - xi, yf = y - yi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

export function createBurn(canvas) {
  const ctx = canvas.getContext('2d');
  let W = 0, H = 0, dpr = 1, R = 0, count = 0;
  let xs = null, ys = null, ts = null;
  let sparks = [], last = 0, before = 0;

  // Lay out the screen and light it at a point.
  function light(ox, oy) {
    W = window.innerWidth;
    H = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, env.low ? 1 : 2);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    const pitch = W < 700 ? 19 : 25;
    const s = pitch / Math.SQRT2;
    R = s * 1.05;                         // just enough for neighbours to close
    const cols = Math.ceil(W / s) + 2, rows = Math.ceil(H / s) + 2;
    const cap = Math.ceil((cols + 1) * (rows + 1) / 2) + 4;
    xs = new Float32Array(cap); ys = new Float32Array(cap); ts = new Float32Array(cap);
    const far = Math.max(Math.hypot(ox, oy), Math.hypot(W - ox, oy), Math.hypot(ox, H - oy), Math.hypot(W - ox, H - oy)) || 1;
    let lo = Infinity, hi = -Infinity;
    count = 0;
    for (let j = -1; j < rows; j++) {
      for (let i = -1; i < cols; i++) {
        if ((i + j) & 1) continue;
        const x = i * s, y = j * s;
        const reach = Math.hypot(x - ox, y - oy) / far;
        const grain = noise(x / 150, y / 150) * 0.65 + noise(x / 52 + 9, y / 52 + 4) * 0.35;
        const t = reach * 0.7 + grain * 0.3;
        xs[count] = x; ys[count] = y; ts[count] = t;
        if (t < lo) lo = t;
        if (t > hi) hi = t;
        count++;
      }
    }
    const span = hi - lo || 1;
    for (let k = 0; k < count; k++) ts[k] = (ts[k] - lo) / span;
    sparks = [];
    last = performance.now();
    before = 0;
  }

  // progress runs 0 to 1. away=false: the page chars over. away=true: the
  // char burns off.
  function draw(progress, away) {
    const now = performance.now();
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const T = progress * (1 + BAND);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    if ((!away && progress >= 1) || (away && progress <= 0)) {
      ctx.fillStyle = INK;
      ctx.fillRect(0, 0, W, H);
      before = T;
      return;
    }
    const ink = new Path2D(), ember = new Path2D(), hot = new Path2D();
    for (let k = 0; k < count; k++) {
      const t = ts[k];
      const p = (T - t) / BAND;
      const c = p <= 0 ? 0 : p >= 1 ? 1 : p;
      const r = R * (away ? 1 - c * c : 1 - (1 - c) * (1 - c));
      if (!env.low && t > before && t <= T && hash(k, 7) < 0.035) {
        sparks.push({ x: xs[k], y: ys[k], vx: (hash(k, 1) - 0.5) * 110, vy: -70 - hash(k, 2) * 170, life: 0.3 + hash(k, 3) * 0.4, age: 0, size: 1.5 + hash(k, 4) * 2.5 });
      }
      if (r < 0.35) continue;
      const burning = c > 0 && c < 1;
      // Black, with only a thin line of ember where the fire actually is.
      const path = !burning ? ink
        : away ? (c > 0.82 ? hot : c > 0.6 ? ember : ink)
          : (c < 0.1 ? hot : c < 0.27 ? ember : ink);
      path.moveTo(xs[k] + r, ys[k]);
      path.arc(xs[k], ys[k], r, 0, 6.2832);
    }
    ctx.fillStyle = INK; ctx.fill(ink);
    ctx.fillStyle = EMBER; ctx.fill(ember);
    ctx.fillStyle = HOT; ctx.fill(hot);
    // Sparks thrown off the edge.
    if (sparks.length) {
      ctx.fillStyle = HOT;
      for (let i = sparks.length - 1; i >= 0; i--) {
        const q = sparks[i];
        q.age += dt;
        if (q.age >= q.life) { sparks.splice(i, 1); continue; }
        q.x += q.vx * dt;
        q.y += q.vy * dt;
        ctx.globalAlpha = 1 - q.age / q.life;
        ctx.fillRect(q.x, q.y, q.size, q.size);
      }
      ctx.globalAlpha = 1;
    }
    before = T;
  }

  function clear() {
    sparks = [];
    if (W) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, canvas.width, canvas.height); }
  }

  return { light, draw, clear };
}
