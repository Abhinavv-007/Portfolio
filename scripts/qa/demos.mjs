// Every figure that demonstrates itself must find the controls its script
// names. Runs each demonstration in every paper and reports the ones that
// miss, then leaves a contact sheet of where each one ends up.
//   node scripts/qa/demos.mjs [p1 p3 ...]      (needs the dev server)
import { chromium } from 'playwright-core';
import sharp from 'sharp';
import { mkdir } from 'node:fs/promises';

const base = process.env.BASE || 'http://127.0.0.1:4321';
const out = '/tmp/abhnv-shots/demos';
await mkdir(out, { recursive: true });
const papers = process.argv.slice(2).filter((a) => /^p\d$/.test(a));
const only = (process.argv.find((a) => a.startsWith('--only=')) || '').slice(7).split(',').filter(Boolean);
const browser = await chromium.launch({ channel: 'chrome' });
let bad = 0;
for (const paper of papers.length ? papers : ['p1', 'p2', 'p3', 'p4', 'p5']) {
  const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
  const logs = [];
  page.on('console', (m) => { if (['error', 'warning'].includes(m.type())) logs.push(m.text()); });
  page.on('pageerror', (e) => logs.push('pageerror: ' + e.message));
  await page.goto(`${base}/${paper}/`, { waitUntil: 'load' });
  await page.waitForTimeout(900);
  const ids = (await page.evaluate(() => [...document.querySelectorAll('.fig[data-demo]')].map((f) => f.id))).filter((id) => !only.length || only.includes(id));
  const tiles = [];
  for (const id of ids) {
    await page.evaluate((id) => { const f = document.getElementById(id); f.dataset.touched = '1'; const r = f.getBoundingClientRect(); window.scrollTo({ top: r.top + scrollY - 70, behavior: "instant" }); }, id);
    await page.waitForTimeout(700);
    await page.evaluate((id) => Press.runDemo(document.getElementById(id)), id);
    await page.waitForFunction((id) => !document.getElementById(id).classList.contains('is-demo'), id, { timeout: 60000 }).catch(() => logs.push(`Demo ${id}: did not finish`));
    await page.waitForTimeout(500);
    tiles.push({ id, buf: await page.screenshot({ type: 'png' }) });
  }
  const mine = [...new Set(logs)];
  bad += mine.length;
  console.log(`${paper}: ${ids.length} demonstrations${mine.length ? '\n  ' + mine.join('\n  ') : ', all found their controls'}`);
  const TW = 720;
  for (let i = 0; i < tiles.length; i += 4) {
    const group = tiles.slice(i, i + 4);
    const comp = [];
    for (let k = 0; k < group.length; k++) {
      const label = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${TW}" height="24"><rect width="100%" height="100%" fill="#111"/><text x="8" y="17" font-family="Helvetica" font-size="13" fill="#fff">${paper} · ${group[k].id}</text></svg>`);
      const img = await sharp(group[k].buf).resize({ width: TW }).png().toBuffer();
      comp.push({ input: img, left: (k % 2) * (TW + 8), top: Math.floor(k / 2) * 482 + 24 }, { input: label, left: (k % 2) * (TW + 8), top: Math.floor(k / 2) * 482 });
    }
    await sharp({ create: { width: 2 * TW + 8, height: Math.ceil(group.length / 2) * 482, channels: 3, background: '#777' } }).composite(comp).jpeg({ quality: 70 }).toFile(`${out}/${paper}-${String(i / 4 + 1).padStart(2, '0')}.jpg`);
  }
  await page.close();
}
await browser.close();
process.exit(bad ? 1 : 0);
