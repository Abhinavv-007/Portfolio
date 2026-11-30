// Sweep of the five research papers. Scrolls each one top to bottom at four
// viewports and reports:
//   layout   sideways overflow, parts of a figure that poke out of the screen
//   reveals  anything the press left hidden after it has been scrolled past
//   runtime  console errors, page errors, failed requests
// Usage: node scripts/qa/papers.mjs [p1 p2 ...] [--reduce] [--night]   (needs the dev server)
import { chromium } from 'playwright-core';

const base = process.env.BASE || 'http://127.0.0.1:4321';
const reduce = process.argv.includes('--reduce');
const night = process.argv.includes('--night');
const papers = process.argv.slice(2).filter((a) => /^p\d$/.test(a));
const VIEWPORTS = [
  { name: 'phone-s', w: 360, h: 740, mobile: true },
  { name: 'phone', w: 390, h: 844, mobile: true },
  { name: 'tablet', w: 820, h: 1180, mobile: true },
  { name: 'laptop', w: 1440, h: 900 }
];
const browser = await chromium.launch({ channel: 'chrome' });
let problems = 0;
for (const paper of papers.length ? papers : ['p1', 'p2', 'p3', 'p4', 'p5']) {
  for (const vp of VIEWPORTS) {
    const ctx = await browser.newContext({ viewport: { width: vp.w, height: vp.h }, isMobile: !!vp.mobile, hasTouch: !!vp.mobile, reducedMotion: reduce ? 'reduce' : 'no-preference' });
    if (night) await ctx.addInitScript(() => { try { localStorage.setItem('press:theme', 'night'); } catch (_) {} });
    const page = await ctx.newPage();
    const logs = [];
    page.on('console', (m) => { if (m.type() === 'error') logs.push('console: ' + m.text().slice(0, 160)); });
    page.on('pageerror', (e) => logs.push('pageerror: ' + e.message.slice(0, 160)));
    page.on('requestfailed', (r) => { if (!/fonts\.g|cloudflareinsights|workers\.dev/.test(r.url())) logs.push('failed: ' + r.url()); });
    page.on('response', (r) => { if (r.status() >= 400 && !/workers\.dev/.test(r.url())) logs.push(r.status() + ': ' + r.url()); });
    await page.goto(`${base}/${paper}/`, { waitUntil: 'load' });
    await page.waitForTimeout(700);
    // Scroll the whole paper so every figure mounts and every reveal fires.
    // The page grows as figures mount, so the end is read again at every step.
    for (let y = 0; ; y += vp.h * 0.8) {
      const end = await page.evaluate((y) => { window.scrollTo({ top: y, behavior: "instant" }); return document.documentElement.scrollHeight - innerHeight; }, y);
      await page.waitForTimeout(90);
      if (y >= end) break;
    }
    await page.waitForTimeout(900);
    const found = await page.evaluate(() => {
      const vw = document.documentElement.clientWidth, out = [];
      const over = document.documentElement.scrollWidth - vw;
      if (over > 1) out.push(`page scrolls sideways by ${over}px`);
      const label = (el) => `${el.tagName.toLowerCase()}${typeof el.className === 'string' && el.className ? '.' + el.className.trim().split(/\s+/).slice(0, 2).join('.') : ''}`;
      const seen = new Set();
      document.querySelectorAll('.fig *, .scrolly-graphic *, .runhead *, .colophon *, .sec-head *, .example *, .gist').forEach((el) => {
        if (el.closest('.iphone, svg, .ghost, .tip, [hidden], .reels, .ptr-wrap, .tablewrap, .bench-wrap, .codebox, .eq, .katex, .roll')) return;
        const r = el.getBoundingClientRect(), s = getComputedStyle(el);
        if (r.width < 2 || r.height < 2 || s.display === 'none' || s.visibility === 'hidden' || s.opacity === '0') return;
        // Something that can be scrolled inside its own box is not an overflow.
        let p = el.parentElement, scrolls = false;
        while (p && p !== document.body) { const ps = getComputedStyle(p); if (/auto|scroll|hidden|clip/.test(ps.overflowX)) { scrolls = true; break; } p = p.parentElement; }
        if (scrolls) return;
        if (r.right > vw + 2 || r.left < -2) {
          const fig = el.closest('.fig, .scrolly, .runhead, .colophon, .sec-head, .example');
          const key = (fig ? fig.id || fig.className.split(' ')[0] : '') + ' ' + label(el);
          if (!seen.has(key)) { seen.add(key); out.push(`outside the screen: ${key} (${Math.round(r.left)} to ${Math.round(r.right)} of ${vw})`); }
        }
      });
      document.querySelectorAll('.rv:not(.is-in)').forEach((el) => out.push(`never revealed: ${label(el)} ${el.id || ''}`));
      document.querySelectorAll('.fig, .scrolly').forEach((el) => { if (!el.dataset.mounted && document.getElementById(el.id) && el.querySelector('.fig-body, .scrolly-graphic') && !el.querySelector('.fig-body *, .scrolly-graphic > * > *')) out.push(`figure never built: ${el.id}`); });
      return out;
    });
    const all = [...new Set([...found, ...logs])];
    if (all.length) { problems += all.length; console.log(`${paper} @ ${vp.name}\n  ` + all.slice(0, 14).join('\n  ')); }
    await ctx.close();
  }
}
await browser.close();
console.log(problems ? `${problems} problems` : `no problems found${reduce ? ' (reduced motion)' : ''}${night ? ' (night edition)' : ''}`);
process.exit(problems ? 1 : 0);
