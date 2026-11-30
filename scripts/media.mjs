// Prepares the still media in static/media from the originals in media-src/.
// Run once after changing a source file: npm run media
import sharp from 'sharp';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const src = (f) => path.join(root, 'media-src', f);
const out = (f) => path.join(root, 'static/media', f);
await mkdir(path.join(root, 'static/media'), { recursive: true });

// Deterministic noise so the texture does not change between runs.
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// 1. Paper: a transparent tile of fibre and speck that sits over any paper tone.
async function paper() {
  const S = 256;
  const r = rng(20261121);
  const a = new Float32Array(S * S);          // darkening
  const l = new Float32Array(S * S);          // lightening
  for (let i = 0; i < S * S; i++) a[i] = Math.pow(r(), 2.6) * 22;
  // fibres: short strokes that wrap around the tile edges
  for (let n = 0; n < 120; n++) {
    let x = r() * S, y = r() * S;
    const ang = r() * Math.PI, len = 5 + r() * 20, dark = r() > 0.5, strength = 3 + r() * 9;
    const dx = Math.cos(ang), dy = Math.sin(ang) * 0.6, bend = (r() - 0.5) * 0.05;
    let cx = dx, cy = dy;
    for (let s = 0; s < len; s++) {
      const xi = ((Math.round(x) % S) + S) % S, yi = ((Math.round(y) % S) + S) % S;
      (dark ? a : l)[yi * S + xi] += strength;
      x += cx; y += cy;
      const c = Math.cos(bend), sn = Math.sin(bend);
      [cx, cy] = [cx * c - cy * sn, cx * sn + cy * c];
    }
  }
  const px = Buffer.alloc(S * S * 4);
  for (let i = 0; i < S * S; i++) {
    const dark = a[i], light = l[i];
    if (light > dark) { px[i * 4] = 255; px[i * 4 + 1] = 253; px[i * 4 + 2] = 246; px[i * 4 + 3] = Math.min(90, light * 3.4); }
    else { px[i * 4] = 40; px[i * 4 + 1] = 34; px[i * 4 + 2] = 24; px[i * 4 + 3] = Math.min(70, dark * 1.25); }
  }
  await sharp(px, { raw: { width: S, height: S, channels: 4 } }).webp({ quality: 50, alphaQuality: 52, effort: 6 }).toFile(out('paper.webp'));
}

// 2. Portrait: cropped to the plate's proportion, two widths.
async function portrait() {
  const crop = { left: 74, top: 0, width: 640, height: 782 };
  const base = sharp(src('portrait.jpg')).extract(crop);
  await base.clone().jpeg({ quality: 84, mozjpeg: true }).toFile(out('portrait-640.jpg'));
  await base.clone().resize(480).jpeg({ quality: 80, mozjpeg: true }).toFile(out('portrait-480.jpg'));
}

await Promise.all([paper(), portrait()]);
console.log('media written to static/media');
