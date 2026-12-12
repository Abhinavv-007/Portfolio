// A piece of paper burns through from the press point. Sample the edge in
// polar coordinates once, then draw nested contours of soot, flame and ink.
// On the incoming page the very same contours cut a hole in the black.
import { env, seeded } from './env.js';

const INK = '#121110';
// Distance from the rim in CSS pixels, colour. The hot core is very thin.
const layers = [
  [26, '#e95c1518'], [14, '#9b390535'], [8, '#52200bd9'],
  [5, '#301609'], [3, '#e13b0a'], [1.6, '#ffac32'],
  [0, '#fff3b5'], [-1.5, '#ff7116'], [-4, '#c42e09'], [-7, '#461c0d'], [-10, INK]
];

export function createBurn(canvas) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  let w, h, ox, oy, reach, scale, rays, sparks;

  function light(x, y) {
    w = window.innerWidth;
    h = window.innerHeight;
    ox = x;
    oy = y;
    const dpr = Math.min(devicePixelRatio, env.low ? 1 : 1.5);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    reach = Math.hypot(Math.max(x, w - x), Math.max(y, h - y));
    scale = Math.min(1.3, Math.max(0.64, reach / 1350));

    // Periodic noise at several scales keeps the seam closed. The largest
    // waves move the whole front. The smallest leave a frayed paper edge.
    const random = seeded(416);
    const count = env.low ? 480 : Math.ceil(Math.min(2400, reach * 1.65));
    const contour = new Float32Array(count);
    for (let bands = 8, strength = 68; bands < count; bands *= 2, strength *= 0.64) {
      const heights = Array.from({ length: bands }, () => (random() * 2 - 1) * strength);
      for (let i = 0; i < count; i++) {
        const u = i * bands / count;
        const j = Math.floor(u), f = u - j;
        contour[i] += heights[j] + (heights[(j + 1) % bands] - heights[j]) * f * f * (3 - 2 * f);
      }
    }
    sparks = [];
    rays = Array.from(contour, (rough, i) => {
      const angle = i / count * Math.PI * 2;
      if (!env.low && random() < 0.33) {
        sparks.push({ i, phase: random(), drift: random() - 0.5, speed: 35 + random() * 145, size: 0.5 + random() * 2 });
      }
      return {
        x: Math.cos(angle), y: Math.sin(angle), rough,
        wave: angle * 13, flicker: random() * 2 * Math.PI, r: 0, heat: 0
      };
    });
  }

  function draw(progress, away) {
    ctx.clearRect(0, 0, w, h);
    if (progress <= 0 || progress >= 1) {
      const covered = away ? progress <= 0 : progress >= 1;
      if (covered) {
        ctx.fillStyle = INK;
        ctx.fillRect(0, 0, w, h);
      }
      return;
    }

    const radius = (reach + 60 * scale) * progress;
    const amplitude = scale * Math.min(1, radius / (220 * scale), (1 - progress) * 5);
    for (const ray of rays) {
      ray.r = radius + amplitude * (ray.rough + 22 * Math.sin(ray.wave + 9 * progress) + 5 * Math.sin(ray.flicker + 28 * progress));
      ray.heat = scale * (0.78 + 0.52 * Math.sin(ray.flicker + 17 * progress));
    }

    const side = away ? -1 : 1;
    ctx.save();
    ctx.translate(ox, oy);
    for (const [width, colour] of layers) {
      if (env.low && width !== 8 && width !== 3 && width !== 0 && width !== -4 && width !== -10) continue;
      ctx.beginPath();
      for (const ray of rays) {
        const r = Math.max(0, ray.r + side * width * ray.heat);
        ctx.lineTo(r * ray.x, r * ray.y);
      }
      ctx.closePath();
      if (away) ctx.rect(-ox - 1, -oy - 1, w + 2, h + 2);
      ctx.fillStyle = colour;
      ctx.fill('evenodd');
    }

    // Small trails stream back into the burnt side. Their age follows
    // distance, so a dropped frame never leaves a gap in the trail.
    for (const spark of sparks) {
      const ray = rays[spark.i];
      const age = (progress * 2 + spark.phase) % 1;
      const r = ray.r - side * age * spark.speed * scale;
      if (r < 0) continue;
      const x = r * ray.x + age * spark.drift * 60;
      const y = r * ray.y - age * age * 58;
      if (x < -ox || x > w - ox || y < -oy || y > h - oy) continue;
      ctx.globalAlpha = (1 - age) * Math.min(1, (1 - progress) * 7);
      ctx.strokeStyle = age < 0.24 ? '#ffda72' : '#ff6323';
      ctx.lineWidth = spark.size * scale;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + ray.x * spark.size * 3, y + ray.y * spark.size * 3);
      ctx.stroke();
    }
    ctx.restore();
  }

  function clear() {
    rays = sparks = null;
    canvas.width = canvas.height = 1;
  }

  return { light, draw, clear };
}
