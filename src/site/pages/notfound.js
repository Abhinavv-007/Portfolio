import { html } from '../html.js';
import { layout } from '../layout.js';
import { sections } from '../../data/editorial.js';
import { arrow } from '../parts/icons.js';

export function notFoundPage(assets) {
  const body = html`
  <section class="lost wrap">
    <p class="kicker" data-hero="k">Correction</p>
    <h1 class="lost__title" data-hero="title">This page was <em class="em" data-mark="hl" data-mark-delay="1.1">never</em> printed.</h1>
    <p class="lede lost__p" data-hero="body">The address you followed does not match anything in this edition. It may have moved, or it may never have existed.</p>
    <ul class="lost__list" data-hero="list">
      ${sections.map((s) => html`<li><a href="${s.href}" data-turn-letter="${s.letter}" data-turn-label="${s.label}"><span class="label">${s.letter}1</span><span>${s.label}</span>${arrow}</a></li>`)}
    </ul>
    <p class="lost__code" aria-hidden="true" data-drift="40">404</p>
  </section>`;
  return layout({ assets, id: 'lost', section: '', path: '/404', title: 'Page not found', body, noindex: true });
}
