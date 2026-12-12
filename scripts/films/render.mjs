// Renders the product films: steps each composition's timeline frame by
// frame in Chrome, then encodes MP4 (H.264) and WebM (VP9) plus a poster.
//
//   npm run films                 all films, both cuts
//   npm run films -- clex         one film
//   npm run films -- clex wide    one cut
//   npm run films -- --sheet      contact sheets only (fast, for review)
import { chromium } from 'playwright-core';
import ffmpeg from 'ffmpeg-static';
import sharp from 'sharp';
import { spawn, spawnSync } from 'node:child_process';
import { mkdir, rm, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const { FILMS, CUTS } = await import(pathToFileURL(path.join(root, 'src/films/film-page.js')).href);
const args = process.argv.slice(2);
const sheet = args.includes('--sheet');
const names = args.filter((a) => !a.startsWith('--'));
const slugs = names.filter((n) => FILMS[n]);
const cuts = names.filter((n) => CUTS[n]);
const FPS = 30;
const outDir = path.resolve(root, process.env.FILM_OUT || 'static/media/films');
const tmp = path.join(root, 'scripts/films/.frames');
await mkdir(outDir, { recursive: true });

// The films get their own build and server, so editing the site while a
// render is running cannot disturb it.
process.env.DIST = 'scripts/films/.dist';
const built = spawnSync(process.execPath, [path.join(root, 'scripts/build.mjs'), '--films'], { stdio: 'inherit', env: process.env });
if (built.status !== 0) process.exit(1);
const { createServer } = await import('../serve.mjs');
const port = 4390 + Math.floor(Math.random() * 9);
const own = createServer({ port, quiet: true });
const base = `http://127.0.0.1:${port}`;
await new Promise((r) => setTimeout(r, 300));

const run = (argv) => new Promise((resolve, reject) => {
  const p = spawn(ffmpeg, argv, { stdio: ['ignore', 'ignore', 'pipe'] });
  let err = '';
  p.stderr.on('data', (d) => { err += d; });
  p.on('exit', (code) => (code === 0 ? resolve() : reject(new Error(err.slice(-600)))));
});
const kb = async (f) => `${Math.round((await stat(f)).size / 1024)} kB`;

const browser = await chromium.launch({ channel: 'chrome' });

for (const slug of slugs.length ? slugs : Object.keys(FILMS)) {
  for (const cut of cuts.length ? cuts : Object.keys(CUTS)) {
    const size = CUTS[cut];
    const film = FILMS[slug];
    const page = await browser.newPage({ viewport: { width: size.w, height: size.h }, deviceScaleFactor: size.scale });
    page.on('pageerror', (e) => console.error(`  ${slug}/${cut}:`, e.message));
    await page.goto(`${base}/__film/${slug}/${cut}/?render`, { waitUntil: 'load' });
    await page.waitForFunction(() => window.__film && window.__film.ready, null, { timeout: 15000 });
    const total = Math.round(film.duration * FPS);

    if (sheet) {
      // Twelve evenly spaced frames on one sheet.
      const tiles = [];
      const n = 12;
      for (let i = 0; i <= film.duration * 4; i++) await page.evaluate((t) => window.__film.seek(t), 0); // settle
      let last = -1;
      for (let i = 0; i < n; i++) {
        const frame = Math.round(((i + 0.5) / n) * total);
        for (let f = last + 1; f <= frame; f++) await page.evaluate((t) => window.__film.seek(t), f / FPS);
        last = frame;
        tiles.push(await page.screenshot({ type: 'png' }));
      }
      const tw = cut === 'wide' ? 640 : 346, th = Math.round(tw * size.h / size.w), cols = cut === 'wide' ? 3 : 6;
      const composite = await Promise.all(tiles.map(async (buf, i) => ({ input: await sharp(buf).resize(tw, th).toBuffer(), left: (i % cols) * tw, top: Math.floor(i / cols) * th })));
      const file = `/tmp/abhnv-shots/film-${slug}-${cut}.jpg`;
      await mkdir('/tmp/abhnv-shots', { recursive: true });
      await sharp({ create: { width: cols * tw, height: Math.ceil(n / cols) * th, channels: 3, background: '#000' } }).composite(composite).jpeg({ quality: 82 }).toFile(file);
      console.log('sheet', file);
      await page.close();
      continue;
    }

    const dir = path.join(tmp, `${slug}-${cut}`);
    await rm(dir, { recursive: true, force: true });
    await mkdir(dir, { recursive: true });
    const t0 = Date.now();
    for (let f = 0; f < total; f++) {
      await page.evaluate((t) => window.__film.seek(t), f / FPS);
      await page.screenshot({ path: path.join(dir, `f${String(f).padStart(4, '0')}.png`), type: 'png' });
    }
    await page.close();

    const out = path.join(outDir, `${slug}-${cut}`);
    const input = ['-y', '-framerate', String(FPS), '-i', path.join(dir, 'f%04d.png')];
    const even = ['-vf', 'scale=trunc(iw/2)*2:trunc(ih/2)*2:flags=lanczos'];
    await run([...input, ...even, '-c:v', 'libx264', '-preset', 'medium', '-crf', '16', '-tune', 'animation', '-pix_fmt', 'yuv420p', '-profile:v', 'high', '-movflags', '+faststart', '-an', `${out}.mp4`]);
    await run([...input, ...even, '-c:v', 'libvpx-vp9', '-crf', '23', '-b:v', '0', '-row-mt', '1', '-deadline', 'good', '-cpu-used', '4', '-pix_fmt', 'yuv420p', '-an', `${out}.webm`]);
    const posterFrame = Math.min(total - 1, Math.round(film.poster * FPS));
    await sharp(path.join(dir, `f${String(posterFrame).padStart(4, '0')}.png`)).jpeg({ quality: 94, chromaSubsampling: '4:4:4', mozjpeg: true }).toFile(`${out}.jpg`);
    await rm(dir, { recursive: true, force: true });
    console.log(`${slug}-${cut}: ${total} frames in ${((Date.now() - t0) / 1000).toFixed(0)} s · mp4 ${await kb(`${out}.mp4`)} · webm ${await kb(`${out}.webm`)} · poster ${await kb(`${out}.jpg`)}`);
  }
}

await browser.close();
own.server.close();
