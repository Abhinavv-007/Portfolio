// Contact sheets of every figure in a research paper, for visual review.
//   node scripts/qa/figures.mjs p1 [width] [mobile] [id,id]
// Needs the dev server. Sheets land in /tmp/abhnv-shots/sheets.
import { chromium } from 'playwright-core';
import sharp from 'sharp';
import { mkdir } from 'node:fs/promises';
const paper = process.argv[2] || 'p1';
const w = Number(process.argv[3] || 1440);
const mobile = process.argv[4] === 'mobile';
const only = process.argv[5] ? process.argv[5].split(',') : null;
const out = `/tmp/abhnv-shots/sheets`;
await mkdir(out, { recursive: true });
const browser = await chromium.launch({ channel: 'chrome' });
const ctx = await browser.newContext({ viewport: { width: w, height: mobile ? 844 : 900 }, deviceScaleFactor: 1, isMobile: mobile, hasTouch: mobile });
const page = await ctx.newPage();
const logs = [];
page.on('console', (m) => { if (m.type() === 'error') logs.push(m.text()); });
page.on('pageerror', (e) => logs.push('pageerror ' + e.message));
await page.goto(`http://127.0.0.1:4321/${paper}/`, { waitUntil: 'load' });
await page.waitForTimeout(1200);
const ids = await page.evaluate(() => [...document.querySelectorAll('.fig, .scrolly')].map((f) => f.id));
const tiles = [];
for (const id of ids) {
  if (only && !only.includes(id)) continue;
  const isScrolly = await page.evaluate((id) => document.getElementById(id).classList.contains('scrolly'), id);
  const loc = page.locator('#' + id);
  if (isScrolly) {
    // middle step
    await page.evaluate((id) => { const s = document.querySelectorAll('#' + id + ' .step'); const m = s[Math.floor(s.length / 2)]; const r = m.getBoundingClientRect(); window.scrollTo({ top: r.top + scrollY - innerHeight * 0.4, behavior: "instant" }); }, id);
    await page.waitForTimeout(1300);
    tiles.push({ id, buf: await page.screenshot({ type: 'png' }) });
  } else {
    await loc.scrollIntoViewIfNeeded();
    await page.evaluate((id) => { const r = document.getElementById(id).getBoundingClientRect(); window.scrollTo({ top: r.top + scrollY - 80, behavior: "instant" }); }, id);
    await page.waitForTimeout(1500);
    try { tiles.push({ id, buf: await loc.screenshot({ type: 'png' }) }); } catch (e) { logs.push('shot ' + id + ' ' + e.message.slice(0, 80)); }
  }
}
await browser.close();
const TW = mobile ? 390 : 720, per = mobile ? 4 : 4, cols = mobile ? 4 : 2;
let n = 0;
for (let i = 0; i < tiles.length; i += per) {
  const group = tiles.slice(i, i + per);
  const imgs = [];
  for (const t of group) {
    const label = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${TW}" height="26"><rect width="100%" height="100%" fill="#111"/><text x="8" y="18" font-family="Helvetica" font-size="14" fill="#fff">${paper} · ${t.id}</text></svg>`);
    const body = await sharp(t.buf).resize({ width: TW }).png().toBuffer();
    const meta = await sharp(body).metadata();
    const h = Math.min(meta.height, 900);
    const img = await sharp({ create: { width: TW, height: h + 26, channels: 3, background: '#fff' } }).composite([{ input: label, top: 0, left: 0 }, { input: await sharp(body).extract({ left: 0, top: 0, width: TW, height: h }).toBuffer(), top: 26, left: 0 }]).png().toBuffer();
    imgs.push({ img, h: h + 26 });
  }
  const rows = [];
  for (let r = 0; r < imgs.length; r += cols) rows.push(imgs.slice(r, r + cols));
  const H = rows.reduce((a, r) => a + Math.max(...r.map((x) => x.h)) + 8, 0);
  const comp = [];
  let y = 0;
  for (const r of rows) { r.forEach((x, c) => comp.push({ input: x.img, top: y, left: c * (TW + 8) })); y += Math.max(...r.map((x) => x.h)) + 8; }
  const file = `${out}/${paper}${mobile ? '-m' : ''}-${String(++n).padStart(2, '0')}.jpg`;
  await sharp({ create: { width: cols * (TW + 8), height: H, channels: 3, background: '#888' } }).composite(comp).jpeg({ quality: 72 }).toFile(file);
  console.log(file, group.map((t) => t.id).join(' '));
}
if (logs.length) console.log('LOGS', [...new Set(logs)].slice(0, 20).join('\n'));
