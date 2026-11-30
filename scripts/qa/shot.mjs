// Screenshot helper for visual review.
//   node scripts/qa/shot.mjs '<json>'
// { "url": "/", "w": 1440, "h": 900, "mobile": false, "reduce": false, "wait": 1500,
//   "shots": [{ "name": "top", "y": 0 }, { "name": "full", "full": true }] }
import { chromium } from 'playwright-core';
import { mkdir } from 'node:fs/promises';

const spec = JSON.parse(process.argv[2] || '{}');
const base = process.env.BASE || 'http://127.0.0.1:4321';
const outDir = process.env.OUT || '/tmp/abhnv-shots';
await mkdir(outDir, { recursive: true });

const browser = await chromium.launch({ channel: 'chrome', args: ['--enable-webgl', '--ignore-gpu-blocklist', '--use-angle=metal'] });
const context = await browser.newContext({
  viewport: { width: spec.w || 1440, height: spec.h || 900 },
  deviceScaleFactor: spec.dpr || 1,
  isMobile: !!spec.mobile,
  hasTouch: !!spec.mobile,
  reducedMotion: spec.reduce ? 'reduce' : 'no-preference',
  userAgent: spec.mobile ? 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1' : undefined
});
const page = await context.newPage();
const logs = [];
page.on('console', (m) => { if (['error', 'warning'].includes(m.type())) logs.push(`${m.type()}: ${m.text()}`); });
page.on('pageerror', (e) => logs.push(`pageerror: ${e.message}`));
page.on('requestfailed', (r) => logs.push(`failed: ${r.url()} ${r.failure()?.errorText}`));
page.on('response', (r) => { if (r.status() >= 400) logs.push(`${r.status()}: ${r.url()}`); });

await page.goto(base + (spec.url || '/'), { waitUntil: 'load' });
await page.waitForTimeout(spec.wait ?? 1500);

for (const shot of spec.shots || [{ name: 'shot' }]) {
  if (shot.eval) await page.evaluate(shot.eval);
  if (shot.y != null) {
    await page.evaluate((y) => window.scrollTo(0, y), shot.y);
    await page.waitForTimeout(shot.settle ?? 900);
  }
  if (shot.sel) {
    await page.locator(shot.sel).first().scrollIntoViewIfNeeded();
    await page.waitForTimeout(shot.settle ?? 900);
  }
  if (shot.hover) { await page.hover(shot.hover); await page.waitForTimeout(shot.settle ?? 600); }
  if (shot.click) { await page.click(shot.click); await page.waitForTimeout(shot.settle ?? 600); }
  if (shot.wait) await page.waitForTimeout(shot.wait);
  const file = `${outDir}/${shot.name}.jpg`;
  if (shot.el) await page.locator(shot.el).first().screenshot({ path: file, type: 'jpeg', quality: shot.q || 78 });
  else await page.screenshot({ path: file, type: 'jpeg', quality: shot.q || 78, fullPage: !!shot.full });
  console.log('shot', file);
}
if (spec.info) console.log(JSON.stringify(await page.evaluate(spec.info)));
if (logs.length) console.log('LOGS\n' + [...new Set(logs)].slice(0, 30).join('\n'));
await browser.close();
