import { html, raw } from '../html.js';
import { products } from '../../data/content.js';
import { productArt } from '../../data/editorial.js';

const byslug = Object.fromEntries(products.map((p) => [p.slug, p]));

// One film per product, cut twice: wide for desks, tall for phones.
// Without JavaScript the browser still gets a poster and native controls.
export function filmPlayer(slug, { mode = 'feature', label } = {}) {
  const p = byslug[slug];
  const art = productArt[slug];
  const base = `/media/films/${slug}`;
  const name = label || p.title;
  return html`
  <div class="film film--${mode}" data-film data-film-mode="${mode}" style="--tone: var(--${art.ink})">
    <div class="film__frame">
      <video class="film__video" muted loop playsinline preload="none" ${mode === 'feature' ? raw('controls') : raw('tabindex="-1" aria-hidden="true"')} aria-label="Film: ${name} in use. ${art.film.caption}">
        <source src="${base}-tall.webm" type="video/webm" media="(max-width: 700px)">
        <source src="${base}-tall.mp4" type="video/mp4" media="(max-width: 700px)">
        <source src="${base}-wide.webm" type="video/webm">
        <source src="${base}-wide.mp4" type="video/mp4">
      </video>
      <picture class="film__poster">
        <source srcset="${base}-tall.jpg" media="(max-width: 700px)" width="864" height="1080">
        <img src="${base}-wide.jpg" width="1280" height="720" alt="" loading="lazy" decoding="async">
      </picture>
      ${mode === 'feature' ? html`
      <button class="film__big" type="button" data-film-toggle aria-label="Play the film">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l12.5-7.5z" fill="currentColor"/></svg>
      </button>` : ''}
    </div>
    ${mode === 'feature' ? html`
    <div class="film__ctl" data-film-ctl hidden>
      <button class="film__btn" type="button" data-film-toggle aria-label="Pause the film">
        <svg class="film__ico film__ico--play" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l12.5-7.5z" fill="currentColor"/></svg>
        <svg class="film__ico film__ico--pause" viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 4.5h4v15h-4zM13.5 4.5h4v15h-4z" fill="currentColor"/></svg>
      </button>
      <input class="film__seek" type="range" min="0" max="1000" value="0" step="1" aria-label="Scrub the film" data-film-seek>
      <span class="film__time label" data-film-time aria-hidden="true">0:00</span>
    </div>` : ''}
  </div>`;
}
