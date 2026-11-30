import { html } from '../html.js';
import { products } from '../../data/content.js';
import { productArt } from '../../data/editorial.js';
import { arrow } from './icons.js';

// The reel: the five product films cut together as one sequence. With script
// it is a pinned scene (the house lights go down, a small window in the
// headline grows into a screen, the scroll cuts from film to film). Without
// script, or with reduced motion, it is a row of stills, each one a link to
// its story.
export function reel() {
  const pad = (i) => String(i + 1).padStart(2, '0');
  return html`
  <section class="showreel" id="reel" data-reel aria-labelledby="reel-title">
    <div class="showreel__pin" data-reel-pin>
      <p class="kicker showreel__k wrap">The reel <span aria-hidden="true">/</span> One film per product</p>
      <h2 class="showreel__title wrap" id="reel-title">
        <span class="showreel__half showreel__half--a" data-reel-a>The work,</span>
        <span class="showreel__gap" data-reel-gap aria-hidden="true"></span>
        <span class="showreel__half showreel__half--b" data-reel-b><em class="em">in motion.</em></span>
      </h2>
      <p class="showreel__cue label" data-reel-cue aria-hidden="true"><span>Scroll to roll</span><i></i></p>

      <div class="showreel__frame" data-reel-frame>
        <ol class="showreel__clips">
          ${products.map((p, i) => {
            const art = productArt[p.slug];
            const base = `/media/films/${p.slug}`;
            return html`
          <li class="showreel__clip" data-reel-clip style="--tone: var(--${art.ink})">
            <div class="showreel__media">
              <div class="showreel__img">
                <video class="showreel__video" muted loop playsinline preload="none" tabindex="-1" aria-hidden="true">
                  <source src="${base}-tall.webm" type="video/webm" media="(max-width: 700px)">
                  <source src="${base}-tall.mp4" type="video/mp4" media="(max-width: 700px)">
                  <source src="${base}-wide.webm" type="video/webm">
                  <source src="${base}-wide.mp4" type="video/mp4">
                </video>
                <picture class="showreel__poster">
                  <source srcset="${base}-tall.jpg" media="(max-width: 700px)" width="864" height="1080">
                  <img src="${base}-wide.jpg" width="1280" height="720" alt="${p.title}: ${art.film.caption}" loading="lazy" decoding="async">
                </picture>
              </div>
            </div>
            <a class="showreel__credit" href="/work/${p.slug}/" data-reel-credit data-turn-letter="${art.folio}" data-turn-label="${p.title}">
              <span class="showreel__take label">Take ${pad(i)}</span>
              <span class="showreel__name pname pname--${p.slug}">${p.title}</span>
              <span class="showreel__line">${p.headline}</span>
              <span class="showreel__go label">Read the story ${arrow}</span>
            </a>
          </li>`; })}
        </ol>
        <div class="showreel__wipe" data-reel-wipe aria-hidden="true"></div>
        <div class="showreel__vignette" aria-hidden="true"></div>
        <span class="showreel__crop showreel__crop--tl" aria-hidden="true"></span>
        <span class="showreel__crop showreel__crop--tr" aria-hidden="true"></span>
        <span class="showreel__crop showreel__crop--bl" aria-hidden="true"></span>
        <span class="showreel__crop showreel__crop--br" aria-hidden="true"></span>
      </div>

      <div class="showreel__hud label" aria-hidden="true" data-reel-hud>
        <p class="showreel__rec"><i></i>Rec <span data-reel-tc>00:00:00:00</span></p>
        <p class="showreel__slate">Take <span data-reel-n>01</span> / ${pad(products.length - 1)}</p>
        <ol class="showreel__ticks">${products.map(() => html`<li><i></i></li>`)}</ol>
      </div>
    </div>
  </section>`;
}
