// Draws the favicon, touch icon and social card with the site's own type,
// by rendering small HTML pages in Chrome. Run once: node scripts/brand.mjs
import { chromium } from 'playwright-core';
import { mkdir, writeFile, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const font = (f) => `data:font/woff2;base64,${''}`;
const b64 = async (rel) => (await readFile(path.join(root, 'node_modules', rel))).toString('base64');
const fraunces = await b64('@fontsource-variable/fraunces/files/fraunces-latin-full-normal.woff2');
const frauncesI = await b64('@fontsource-variable/fraunces/files/fraunces-latin-standard-italic.woff2');
const archivo = await b64('@fontsource-variable/archivo/files/archivo-latin-wdth-normal.woff2');
const portrait = (await readFile(path.join(root, 'static/media/portrait-640.jpg'))).toString('base64');

const css = `
@font-face{font-family:F;src:url(data:font/woff2;base64,${fraunces});font-weight:100 900}
@font-face{font-family:F;font-style:italic;src:url(data:font/woff2;base64,${frauncesI});font-weight:100 900}
@font-face{font-family:A;src:url(data:font/woff2;base64,${archivo});font-weight:100 900;font-stretch:62% 125%}
*{box-sizing:border-box}html,body{margin:0}`;

const icon = (size) => `<!doctype html><style>${css}
body{width:${size}px;height:${size}px;background:#121110;display:grid;place-items:center;overflow:hidden}
b{font:900 ${size * 0.78}px/1 F;color:#f2efe8;letter-spacing:-.06em;margin-top:${-size * 0.06}px;font-variation-settings:"SOFT" 0,"WONK" 0}
i{position:absolute;right:${size * 0.13}px;bottom:${size * 0.15}px;width:${size * 0.16}px;height:${size * 0.16}px;border-radius:50%;background:#e0301a}
</style><b>A</b><i></i>`;

const card = `<!doctype html><style>${css}
body{width:1200px;height:630px;background:#f2efe8;color:#121110;padding:44px 56px;position:relative;overflow:hidden;font-family:F}
.top{display:flex;justify-content:space-between;font:650 15px/1 A;letter-spacing:.14em;text-transform:uppercase;padding-bottom:16px;border-bottom:3px solid #121110}
.top span:last-child{color:#c2260f}
h1{font:900 236px/.8 F;letter-spacing:-.05em;margin:26px 0 0 -8px;white-space:nowrap;font-variation-settings:"SOFT" 0,"WONK" 0;position:relative;z-index:2}
.rule{height:6px;border-top:2px solid #121110;border-bottom:1px solid #121110;margin-top:38px}
h2{font:640 62px/.96 F;letter-spacing:-.04em;margin:34px 0 0;max-width:820px}
h2 em{font-weight:330}
p{font:italic 380 27px/1.2 F;margin:20px 0 0;max-width:700px}
.ph{position:absolute;right:56px;bottom:44px;width:196px;height:240px;background:#e7e3d9 url(data:image/jpeg;base64,${portrait}) center/cover;filter:grayscale(1) contrast(1.25);border:1px solid #121110}
.ph::after{content:"";position:absolute;inset:0;background:radial-gradient(circle at center,#0000 0 38%,#12111040 40%) 0 0/5px 5px;mix-blend-mode:multiply}
</style>
<div class="top"><span>Security researcher &amp; product builder</span><span>abhnv.in</span></div>
<h1>Abhinav Raj</h1><div class="rule"></div>
<h2>Global Top&nbsp;15, <em>nine months in</em></h2>
<p>Bugcrowd, November 2026. Builder of Clex, Clex AI, Driped, trgt and Modih Mail.</p>
<div class="ph"></div>`;

await mkdir(path.join(root, 'static/assets'), { recursive: true });
const browser = await chromium.launch({ channel: 'chrome' });
const shoot = async (html, w, h, file, type = 'png') => {
  const page = await browser.newPage({ viewport: { width: w, height: h } });
  await page.setContent(html);
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(150);
  await page.screenshot({ path: path.join(root, file), type, ...(type === 'jpeg' ? { quality: 86 } : {}) });
  await page.close();
};
await shoot(icon(512), 512, 512, 'static/assets/favicon.png');
await shoot(icon(180), 180, 180, 'static/assets/apple-touch-icon.png');
await shoot(card, 1200, 630, 'static/media/og.jpg', 'jpeg');
await browser.close();

// A vector favicon needs no font: a paper "A" drawn as a path would be best,
// but a simple mark is enough at 16 pixels.
await writeFile(path.join(root, 'static/favicon.svg'), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="#121110"/><path d="M12 52 28.5 10h7L52 52h-9.6l-3.3-9.4H24.6L21.3 52zM27.2 35h9.4L32 21.4z" fill="#f2efe8"/><circle cx="50" cy="50" r="6" fill="#e0301a"/></svg>\n`);
console.log('brand assets written');
