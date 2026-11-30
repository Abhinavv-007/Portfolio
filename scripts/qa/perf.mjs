// Scroll performance under a throttled CPU. Scrolls each page top to bottom
// with real wheel (or touch) input and reports frame pacing and layout shift.
//   node scripts/qa/perf.mjs [--rate=4] [--mobile] [--only=/work]
import { chromium } from 'playwright-core';

const base = process.env.BASE || 'http://127.0.0.1:4321';
const rate = Number((process.argv.find((a) => a.startsWith('--rate=')) || '--rate=4').slice(7));
const mobile = process.argv.includes('--mobile');
const only = (process.argv.find((a) => a.startsWith('--only=')) || '').slice(7);
const PAGES = ['/?notitles', '/security', '/work', '/work/clex/', '/research/', '/credentials', '/contact'].filter((p) => !only || p.startsWith(only));

const browser = await chromium.launch({ channel: 'chrome', args: ['--enable-gpu-rasterization', '--ignore-gpu-blocklist', '--use-angle=metal'] });
const context = await browser.newContext(mobile
  ? { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }
  : { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });

console.log(`CPU throttled ${rate}x · ${mobile ? 'phone 390×844, touch' : 'laptop 1440×900, wheel'}`);
for (const url of PAGES) {
  const page = await context.newPage();
  const cdp = await context.newCDPSession(page);
  await page.goto(base + url, { waitUntil: 'load' });
  await page.waitForTimeout(2500);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate });
  await page.evaluate(() => {
    window.__frames = [];
    window.__cls = 0;
    let last = performance.now();
    const tick = (now) => { window.__frames.push(now - last); last = now; requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
    new PerformanceObserver((list) => { for (const e of list.getEntries()) if (!e.hadRecentInput) window.__cls += e.value; }).observe({ type: 'layout-shift', buffered: false });
  });
  const height = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
  const steps = Math.ceil(height / 220);
  if (mobile) {
    for (let i = 0; i < steps; i++) {
      await cdp.send('Input.synthesizeScrollGesture', { x: 195, y: 600, yDistance: -220, speed: 1400, gestureSourceType: 'touch' });
    }
  } else {
    await page.mouse.move(720, 450);
    for (let i = 0; i < steps; i++) { await page.mouse.wheel(0, 220); await page.waitForTimeout(40); }
  }
  await page.waitForTimeout(600);
  const r = await page.evaluate(() => {
    const f = window.__frames.slice(2).sort((a, b) => a - b);
    const sum = f.reduce((a, b) => a + b, 0);
    return { n: f.length, avg: sum / f.length, p95: f[Math.floor(f.length * 0.95)], worst: f[f.length - 1], long: f.filter((x) => x > 50).length, cls: window.__cls, y: Math.round(scrollY) };
  });
  console.log(`${url.padEnd(16)} ${String(Math.round(1000 / r.avg)).padStart(3)} fps avg · p95 frame ${r.p95.toFixed(0).padStart(3)} ms · worst ${r.worst.toFixed(0).padStart(4)} ms · frames over 50 ms: ${String(r.long).padStart(3)} of ${r.n} · CLS ${r.cls.toFixed(3)} · reached ${r.y}/${Math.round(height)}`);
  await page.close();
}
await browser.close();
