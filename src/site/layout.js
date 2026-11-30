import { html, raw, attr } from './html.js';
import { site, sections } from '../data/editorial.js';
import { profile, socials } from '../data/content.js';
import { arrow, arrowOut, regmark } from './parts/icons.js';
import { allSocials, socialIcon } from './parts/social.js';

const PRELOAD = ['fraunces.woff2', 'archivo.woff2', 'newsreader.woff2'];

function folioBar(current) {
  return html`
  <header class="bar" data-bar>
    <div class="bar__in wrap">
      <a class="bar__mark" href="/" aria-label="Abhinav Raj, front page" data-turn-letter="A" data-turn-label="Front page">
        <span class="bar__name">Abhinav Raj</span>
        <span class="bar__tag label" aria-hidden="true">Security researcher <i>&amp;</i> product builder</span>
      </a>
      <nav class="bar__nav" aria-label="Sections">
        <ul>
          ${sections.slice(1).map((s) => html`
          <li><a href="${s.href}"${attr('aria-current', current === s.id && 'page')} data-turn-letter="${s.letter}" data-turn-label="${s.label}"><span class="bar__letter" aria-hidden="true">${s.letter}</span>${s.label}</a></li>`)}
        </ul>
      </nav>
      <p class="bar__clock label" aria-label="Local time in India"><span class="bar__dot" aria-hidden="true"></span><span data-clock>IST</span></p>
      <button class="bar__menu" type="button" aria-expanded="false" aria-controls="index" data-menu-open>
        <span class="label">Sections</span>
        <span class="bar__burger" aria-hidden="true"><i></i><i></i></span>
      </button>
    </div>
  </header>`;
}

function indexSheet(current) {
  return html`
  <div class="index on-ink" id="index" data-menu hidden>
    <div class="index__in" role="dialog" aria-modal="true" aria-label="Sections">
      <div class="index__top">
        <p class="label">Index <span class="index__date" data-date-short></span></p>
        <button class="index__close" type="button" data-menu-close><span class="label">Close</span><span class="bar__burger is-x" aria-hidden="true"><i></i><i></i></span></button>
      </div>
      <nav aria-label="All sections">
        <ol class="index__list">
          ${sections.map((s) => html`
          <li><a href="${s.href}"${attr('aria-current', current === s.id && 'page')} data-turn-letter="${s.letter}" data-turn-label="${s.label}">
            <span class="index__letter label">${s.letter}1</span>
            <span class="index__label">${s.label}</span>
            <span class="index__note">${s.note}</span>
          </a></li>`)}
        </ol>
      </nav>
      <div class="index__foot">
        <a class="index__mail" href="mailto:${profile.email}">${profile.email}</a>
        <ul class="index__social">
          ${allSocials.map((s) => html`<li><a href="${s.url}" rel="me noopener" target="_blank"><span class="ico" aria-hidden="true">${socialIcon(s.label)}</span>${s.label}</a></li>`)}
        </ul>
      </div>
    </div>
  </div>`;
}

function colophon() {
  return html`
  <footer class="colophon on-ink" data-colophon>
    <div class="wrap">
      <a class="colophon__band" href="/contact" data-wire-strip data-turn-letter="F" data-turn-label="Contact" aria-label="Have a system worth testing, or a product worth building? Write to me.">
        <span class="colophon__run" data-wire-track aria-hidden="true">${[0, 1].map(() => raw('<span>Have a system worth testing</span><i></i><span class="is-b">or a product worth building?</span><i></i><span>Write to me</span><i></i>'))}</span>
      </a>
      <div class="colophon__cols">
        <div class="colophon__write">
          <p class="label">Direct line</p>
          <a class="colophon__mail" href="mailto:${profile.email}" data-cursor="Write"><span>${profile.email}</span>${arrowOut}</a>
          <p class="colophon__note">Set in Fraunces, Newsreader, Archivo and Plex Mono. Printed in your browser.</p>
        </div>
        <nav aria-label="Sections, footer">
          <p class="label">Sections</p>
          <ul>${sections.map((s) => html`<li><a href="${s.href}" data-turn-letter="${s.letter}" data-turn-label="${s.label}"><span class="colophon__letter">${s.letter}</span>${s.label}</a></li>`)}</ul>
        </nav>
        <div>
          <p class="label">Elsewhere</p>
          <ul>
            ${allSocials.map((s) => html`<li><a href="${s.url}" rel="me noopener" target="_blank"><span class="ico" aria-hidden="true">${socialIcon(s.label)}</span>${s.label}${arrowOut}</a></li>`)}
          </ul>
        </div>
        <div>
          <p class="label">Products</p>
          <ul>
            <li><a href="https://clex.in" rel="noopener" target="_blank">clex.in${arrowOut}</a></li>
            <li><a href="https://ai.clex.in" rel="noopener" target="_blank">ai.clex.in${arrowOut}</a></li>
            <li><a href="https://github.com/Abhinavv-007/DRIPED-Web" rel="noopener" target="_blank">DRIPED-Web${arrowOut}</a></li>
            <li><a href="https://trgt.in" rel="noopener" target="_blank">trgt.in${arrowOut}</a></li>
            <li><a href="https://modih.in" rel="noopener" target="_blank">modih.in${arrowOut}</a></li>
          </ul>
        </div>
        <div>
          <p class="label">Disclosure</p>
          <ul>
            <li><a href="/security#disclosure">Report something to me</a></li>
            <li><a href="/.well-known/security.txt">security.txt</a></li>
          </ul>
        </div>
      </div>
      <p class="colophon__name" aria-hidden="true" data-fit><span>Abhinav</span> <span>Raj</span></p>
      <div class="colophon__base label">
        <span>© <span data-year>2026</span> Abhinav Raj</span>
        <span>Security researcher &amp; product builder · India</span>
        <a href="#top" class="colophon__up" data-to-top>Back to the top</a>
      </div>
    </div>
  </footer>`;
}

export function layout({ assets, id, section = id, sub = 0, path, title, description = site.description, body, bodyClass = '', ogImage = '/media/og.jpg', noindex = false, jsonLd = null }) {
  const fullTitle = title ? `${title} · Abhinav Raj` : site.title;
  const canonical = site.url + path;
  // Where this page sits in the paper: sections in tens, a story inside a
  // section in units. The page turn reads the pair it is moving between to
  // decide which way the sheet travels (boot.js).
  const at = sections.findIndex((s) => s.id === section);
  const seq = (at < 0 ? sections.length : at) * 10 + sub;
  const person = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: 'Abhinav Raj',
    url: site.url,
    email: `mailto:${profile.email}`,
    jobTitle: 'Security Researcher & Product Builder',
    address: { '@type': 'PostalAddress', addressCountry: 'IN' },
    sameAs: [profile.bugcrowd.url, ...socials.map((s) => s.url)]
  };
  const ld = JSON.stringify(jsonLd || person).replace(/</g, '\\u003c');

  return html`<!doctype html>
<html lang="en" data-page="${id}" data-section="${section}" data-seq="${seq}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${fullTitle}</title>
<meta name="description" content="${description}">
${noindex ? raw('<meta name="robots" content="noindex">') : html`<link rel="canonical" href="${canonical}">`}
<meta name="author" content="Abhinav Raj">
<meta name="theme-color" content="#f2efe8">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Abhinav Raj">
<meta property="og:title" content="${fullTitle}">
<meta property="og:description" content="${description}">
<meta property="og:url" content="${canonical}">
<meta property="og:image" content="${site.url}${ogImage}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:creator" content="@Abhnv8">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="icon" href="/assets/favicon.png" type="image/png" sizes="512x512">
<link rel="apple-touch-icon" href="/assets/apple-touch-icon.png">
${PRELOAD.map((f) => html`<link rel="preload" href="/fonts/${f}" as="font" type="font/woff2" crossorigin>
`)}<link rel="stylesheet" href="${assets.css}">
<script src="${assets.boot}"></script>
<script type="module" src="${assets.main}"></script>
<script type="application/ld+json">${raw(ld)}</script>
</head>
<body class="${bodyClass}" id="top">
<a class="skip" href="#main">Skip to the story</a>
${folioBar(section)}
${indexSheet(section)}
<main id="main" tabindex="-1">
${body}
</main>
${colophon()}
<div class="turn" data-turn aria-hidden="true">
  <div class="turn__ink"></div>
  <canvas class="turn__burn" data-burn></canvas>
  <div class="turn__marks">${regmark}${regmark}${regmark}${regmark}</div>
  <p class="turn__line"><span class="turn__letter"></span><span class="turn__label"></span></p>
</div>
<div class="cursor" data-cursor-el aria-hidden="true"><span data-cursor-text></span></div>
</body>
</html>
`;
}
