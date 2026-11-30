// QA sweep. Loads every page at every viewport and reports:
//   layout   horizontal overflow, elements poking outside the viewport,
//            text clipped inside its own box, text boxes that overlap
//   runtime  console errors, failed requests, CSP violations
//   links    every internal link resolves, every #hash has a target
// Usage: node scripts/qa/run.mjs [--reduce] [--only=/work]
import { chromium } from 'playwright-core';
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// Unless BASE points somewhere else, the sweep runs against its own
// production build on its own port, so it tests what will be deployed and
// is not disturbed by a dev server rebuilding underneath it.
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
let base = process.env.BASE;
let own = null;
if (!base) {
  process.env.DIST = 'scripts/qa/.dist';
  const built = spawnSync(process.execPath, [path.join(root, 'scripts/build.mjs')], { stdio: 'inherit', env: process.env });
  if (built.status !== 0) process.exit(1);
  const { createServer } = await import('../serve.mjs');
  const port = 4400 + Math.floor(Math.random() * 50);
  own = createServer({ port, quiet: true });
  base = `http://127.0.0.1:${port}`;
  await new Promise((r) => setTimeout(r, 300));
}
const reduce = process.argv.includes('--reduce');
const only = (process.argv.find((a) => a.startsWith('--only=')) || '').slice(7);

const PAGES = ['/?notitles', '/security', '/work', '/work/clex/', '/work/clex-ai/', '/work/driped/', '/work/trgt/', '/work/modih-mail/', '/research/', '/credentials', '/contact', '/404-check'];
const VIEWPORTS = [
  { name: 'phone-s', w: 360, h: 740, mobile: true },
  { name: 'phone', w: 390, h: 844, mobile: true },
  { name: 'phone-l', w: 430, h: 932, mobile: true },
  { name: 'tablet', w: 768, h: 1024, mobile: true },
  { name: 'tablet-l', w: 1024, h: 768, mobile: true },
  { name: 'laptop-s', w: 1280, h: 720 },
  { name: 'laptop', w: 1440, h: 900 },
  { name: 'desktop', w: 1920, h: 1080 },
  { name: 'wide', w: 2560, h: 1300 }
];

// Runs in the page. Things that are meant to run off the edge are skipped.
const audit = () => {
  const vw = document.documentElement.clientWidth;
  const skip = '.showreel.is-pinned, .band, .wire-strip, .colophon__band, .climb__rank, .climb__month, .spread__scroller, .spread__track, .titles, .turn, .cursor, .colophon__name, .chain, .index, .read__n, .lost__code, .film, .plate__frame, .progress, .defs, .mark, .pfig, .field--trap, .skip, .vh, [hidden], .exhibit__view, .drip__scan, .lane__wire, .tally__n';
  const out = { overflowX: document.documentElement.scrollWidth - vw, outside: [], clipped: [], overlap: [] };
  const visible = (el) => {
    const s = getComputedStyle(el);
    if (s.visibility === 'hidden' || s.display === 'none' || Number(s.opacity) === 0) return false;
    const r = el.getBoundingClientRect();
    return r.width > 1 && r.height > 1;
  };
  const label = (el) => `${el.tagName.toLowerCase()}${el.className && typeof el.className === 'string' ? '.' + el.className.trim().split(/\s+/).slice(0, 2).join('.') : ''} "${(el.textContent || '').trim().slice(0, 34)}"`;
  const texts = [];
  document.querySelectorAll('main *, header.bar *, footer *').forEach((el) => {
    if (el.closest(skip) || !visible(el)) return;
    const hasText = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim().length > 1);
    const r = el.getBoundingClientRect();
    const flying = el.closest('[data-assemble] > *, [data-slide]');
    const inFlight = flying && !/^(none|matrix\(1, 0, 0, 1, 0, 0\))$/.test(getComputedStyle(flying).transform);
    if (!inFlight && (r.right > vw + 1.5 || r.left < -1.5)) out.outside.push(`${label(el)} [${Math.round(r.left)}..${Math.round(r.right)} of ${vw}]`);
    if (!hasText) return;
    const s = getComputedStyle(el);
    if ((s.overflowX === 'hidden' || s.overflowX === 'clip') && el.scrollWidth > el.clientWidth + 2 && s.textOverflow !== 'ellipsis') out.clipped.push(`${label(el)} [needs ${el.scrollWidth}, has ${el.clientWidth}]`);
    if (inFlight) return;   // a tilted piece has a bigger box than its text
    if (s.position !== 'absolute' && s.position !== 'fixed' && !s.display.startsWith('inline') && s.display !== 'contents' && !el.closest('.doc, .fig, .exhibit__steps, .months, .board, .coupon__cut')) texts.push({ el, r });
  });
  // Text blocks that are siblings should never share pixels.
  for (let i = 0; i < texts.length; i++) {
    for (let j = i + 1; j < texts.length; j++) {
      const a = texts[i], b = texts[j];
      if (a.el.contains(b.el) || b.el.contains(a.el)) continue;
      if (a.el.parentElement !== b.el.parentElement) continue;
      const x = Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left);
      const y = Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top);
      if (x > 4 && y > 6) out.overlap.push(`${label(a.el)} × ${label(b.el)} [${Math.round(x)}×${Math.round(y)}]`);
    }
  }
  out.outside = [...new Set(out.outside)].slice(0, 6);
  out.clipped = [...new Set(out.clipped)].slice(0, 6);
  out.overlap = [...new Set(out.overlap)].slice(0, 6);
  return out;
};

const browser = await chromium.launch({ channel: 'chrome' });
const problems = [];
const links = new Map();
let checks = 0;

for (const vp of VIEWPORTS) {
  const context = await browser.newContext({ viewport: { width: vp.w, height: vp.h }, isMobile: !!vp.mobile, hasTouch: !!vp.mobile, deviceScaleFactor: 1, reducedMotion: reduce ? 'reduce' : 'no-preference' });
  for (const url of PAGES) {
    if (only && !url.startsWith(only)) continue;
    const page = await context.newPage();
    const logs = [];
    page.on('console', (m) => { if (m.type() === 'error' && !(url === '/404-check' && /404/.test(m.text()))) logs.push(m.text()); });
    page.on('pageerror', (e) => logs.push(`pageerror ${e.message}`));
    page.on('response', (r) => { if (r.status() >= 400 && !(url === '/404-check' && r.url().endsWith('/404-check'))) logs.push(`${r.status()} ${r.url()}`); });
    await page.goto(base + url, { waitUntil: 'load' });
    await page.waitForTimeout(900);
    const height = await page.evaluate(() => document.documentElement.scrollHeight);
    const found = { overflowX: 0, outside: new Set(), clipped: new Set(), overlap: new Set() };
    // Walk the page a screen at a time so every scroll state gets audited.
    for (let y = 0; y <= height; y += Math.round(vp.h * 0.85)) {
      await page.evaluate((v) => window.scrollTo(0, v), y);
      await page.waitForTimeout(reduce ? 60 : 420);
      const a = await page.evaluate(audit);
      found.overflowX = Math.max(found.overflowX, a.overflowX);
      a.outside.forEach((x) => found.outside.add(x));
      a.clipped.forEach((x) => found.clipped.add(x));
      a.overlap.forEach((x) => found.overlap.add(x));
    }
    checks++;
    const where = `${vp.name} ${vp.w}×${vp.h} ${url}`;
    if (found.overflowX > 1) problems.push(`${where}: page scrolls sideways by ${found.overflowX}px`);
    [...found.outside].slice(0, 4).forEach((x) => problems.push(`${where}: outside viewport: ${x}`));
    [...found.clipped].slice(0, 4).forEach((x) => problems.push(`${where}: clipped text: ${x}`));
    [...found.overlap].slice(0, 4).forEach((x) => problems.push(`${where}: overlap: ${x}`));
    [...new Set(logs)].slice(0, 4).forEach((x) => problems.push(`${where}: ${x}`));
    if (vp.name === 'laptop') {
      const hrefs = await page.evaluate(() => [...document.querySelectorAll('a[href]')].map((a) => a.getAttribute('href')));
      hrefs.forEach((h) => { if (!links.has(h)) links.set(h, url); });
    }
    await page.close();
  }
  await context.close();
}

// Links
const external = [];
let internal = 0;
const page = await browser.newPage();
for (const [href, from] of links) {
  if (/^(mailto:|tel:)/.test(href)) continue;
  if (/^https?:/.test(href)) { external.push(href); continue; }
  const target = new URL(href, base + from);
  internal++;
  const res = await page.request.get(target.href, { maxRedirects: 5 });
  if (res.status() !== 200) { problems.push(`link ${href} (on ${from}) answers ${res.status()}`); continue; }
  if (target.hash && target.hash !== '#top' && /text\/html/.test(res.headers()['content-type'] || '')) {
    const body = await res.text();
    const id = decodeURIComponent(target.hash.slice(1));
    if (!new RegExp(`id=["']${id}["']`).test(body)) problems.push(`link ${href} (on ${from}): no element with id "${id}"`);
  }
}
await browser.close();

console.log(`${checks} page loads across ${VIEWPORTS.length} viewports${reduce ? ' (reduced motion)' : ''} · ${internal} internal links · ${external.length} external links`);
if (process.argv.includes('--external')) console.log(external.sort().join('\n'));
if (problems.length) { console.log(`\n${problems.length} problem(s):`); console.log([...new Set(problems)].join('\n')); process.exitCode = 1; }
else console.log('no problems found');
if (own) own.server.close();
