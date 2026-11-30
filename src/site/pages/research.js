import { html } from '../html.js';
import { layout } from '../layout.js';
import { papers } from '../../data/content.js';
import { paperArt } from '../../data/editorial.js';
import { arrow } from '../parts/icons.js';
import { sectionFlag } from '../parts/section.js';
import { paperFigure } from '../parts/paper-figure.js';

export function researchPage(assets) {
  const body = html`
  <header class="sfront sfront--solo wrap">
    ${sectionFlag({ letter: 'D', name: 'Research', folio: 'D1' })}
    <div class="sfront__grid">
      <div class="sfront__main">
        <h1 class="sfront__title" data-hero="title">Five long reads, <em class="em">with figures you can operate.</em></h1>
        <p class="sfront__intro lede" data-hero="body">Four were written through 2025, before the security work began: privacy and the data trade, verifiable elections, how risk is reasoned about, and what synthetic media does to evidence. The fifth, from November 2026, brings the security work back into the research and asks who holds power when an AI agent acts in your name. Each paper is its own publication and opens on its own pages.</p>
      </div>
    </div>
  </header>

  <ol class="reads">
    ${papers.map((p, i) => {
      const art = paperArt[p.slug];
      return html`
    <li class="read read--${art.figure}${i % 2 ? ' read--flip' : ''}" style="--spot: ${p.spot}">
      <article class="read__in wrap" aria-labelledby="read-${p.number}">
        <div class="read__fig" data-wipe="right" data-wipe-flat data-slide="${i % 2 ? 'right' : 'left'}">
          <a href="${art.path}" data-plain data-cursor="Open" tabindex="-1" aria-hidden="true">${paperFigure(art.figure)}</a>
        </div>
        <div class="read__text" data-slide="${i % 2 ? 'left' : 'right'}" data-slide-by="70">
          <p class="read__top label"><span class="read__no">No. ${p.number}</span><span>${p.date}</span><span>${art.folio}</span></p>
          <p class="kicker read__label">${p.label}</p>
          <h2 class="read__title" id="read-${p.number}" data-split="lines">${p.title}</h2>
          <p class="deck read__deck" data-reveal>${p.deck}</p>
          <p class="read__desc" data-reveal>${p.description}</p>
          <ul class="chips read__tags" data-reveal>${p.tags.map((t) => html`<li class="chip">${t}</li>`)}</ul>
          <p class="read__act" data-reveal>
            <a class="btn" href="${art.path}" data-plain>Read the paper ${arrow}</a>
            ${art.extra ? html`<a class="btn btn--ghost" href="${art.extra.href}" data-plain>${art.extra.label} ${arrow}</a>` : ''}
          </p>
        </div>
        <span class="read__n" aria-hidden="true" data-drift="50">${p.number}</span>
      </article>
    </li>`; })}
  </ol>`;

  return layout({
    assets, id: 'research', path: '/research/', title: 'Research',
    description: 'Five interactive research papers by Abhinav Raj: Data for Sale, The Glass Ballot Box, Risk, Uncertainty and Decision-Making, The Outsourced Reality and The Delegated Identity.',
    body
  });
}
