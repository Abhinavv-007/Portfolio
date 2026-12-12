// Film compositions. Each product film is an HTML page: the product's working
// model, a camera, captions and two title cards, driven by one paused GSAP
// timeline. scripts/films/render.mjs steps that timeline frame by frame.
import { html, raw } from '../site/html.js';
import { products } from '../data/content.js';
import { productArt } from '../data/editorial.js';
import { SHOTS } from './shots.js';

export const CUTS = {
  // layout size in CSS pixels, and the scale that takes it to output pixels
  wide: { w: 800, h: 450, scale: 3.2 },   // 2560 x 1440
  tall: { w: 432, h: 540, scale: 3 }      // 1296 x 1620
};

export const FILMS = {
  clex: { duration: 12.4, poster: 4.6, sub: 'Private file movement', say: ['Files move,', 'servers stay out of it.'] },
  'clex-ai': { duration: 12.4, poster: 4.9, sub: 'One endpoint for many models', say: ['One endpoint,', 'any provider.'] },
  driped: { duration: 12.4, poster: 2.6, sub: 'Subscriptions, found in receipts', say: ['Your inbox already knows', 'what you pay for.'] },
  trgt: { duration: 12.4, poster: 5.3, sub: 'Race weekend intelligence', say: ['Predict before the lights,', 'argue after.'] },
  'modih-mail': { duration: 12.4, poster: 4.9, sub: 'Disposable email, done properly', say: ['Disposable does not', 'have to mean careless.'] }
};

export function filmPage(assets, slug, cut) {
  const p = products.find((x) => x.slug === slug);
  const art = productArt[slug];
  const film = FILMS[slug];
  const size = CUTS[cut];
  return html`<!doctype html>
<html lang="en" class="js film-mode" data-film="${slug}" data-cut="${cut}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=${size.w}, initial-scale=1">
<title>Film: ${p.title} (${cut})</title>
<link rel="stylesheet" href="${assets.css}">
<link rel="stylesheet" href="${assets.filmCss}">
<script type="module" src="${assets.filmJs}"></script>
</head>
<body class="reel-body">
<div class="reel reel--${slug} story--${slug}" data-composition-id="${slug}" data-width="${Math.round(size.w * size.scale)}" data-height="${Math.round(size.h * size.scale)}" data-duration="${film.duration}" data-poster="${film.poster}" style="--tone: var(--${art.ink}); width: ${size.w}px; height: ${size.h}px;">
  <div class="reel__shots">${SHOTS[slug]}</div>
  <div class="reel__dots" data-dots aria-hidden="true"></div>
  <div class="reel__say" data-say>
    <p class="reel__line">${film.say.map((line, i) => html`<span class="reel__row"><span${i === film.say.length - 1 ? raw(' class="em" data-mark="hl" data-mark-manual') : ''}>${line}</span></span>`)}</p>
    <p class="reel__domain label">${art.domain}</p>
  </div>
  <div class="reel__title" data-title>
    <p class="reel__folio label"><span>${art.folio}</span><span>${p.type}</span></p>
    <p class="reel__name pname pname--${slug}">${p.title}</p>
    <p class="reel__sub">${film.sub}</p>
  </div>
</div>
</body>
</html>
`;
}
