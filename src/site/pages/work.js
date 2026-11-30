import { html, raw } from '../html.js';
import { layout } from '../layout.js';
import { products, papers } from '../../data/content.js';
import { productArt, paperArt, site } from '../../data/editorial.js';
import { arrow, arrowOut } from '../parts/icons.js';
import { sectionFlag } from '../parts/section.js';
import { filmPlayer } from '../parts/film.js';
import { productFigure } from '../parts/figures.js';

export function workPage(assets) {
  const body = html`
  <header class="sfront sfront--solo wrap">
    ${sectionFlag({ letter: 'C', name: 'Products', folio: 'C1' })}
    <div class="sfront__grid">
      <div class="sfront__main">
        <h1 class="sfront__title" data-hero="title">Five products, each live <em class="em">at its own domain.</em></h1>
        <p class="sfront__intro lede" data-hero="body">Each one has a story. Read them for how they are built, and for the security lens: the decision in each one that I would now look for as a researcher.</p>
      </div>
    </div>
  </header>

  <section class="shelf" aria-label="The five products">
    <ol class="shelf__list">
      ${products.map((p, i) => {
        const art = productArt[p.slug];
        return html`
      <li class="strip strip--${p.slug}" style="--tone: var(--${art.ink})" data-strip>
        <a class="strip__link wrap" href="/work/${p.slug}/" data-turn-letter="${art.folio}" data-turn-label="${p.title}" data-cursor="Read" aria-label="${p.title}: ${p.label}. Read the story.">
          <p class="strip__folio label"><span>${art.folio}</span><span>${p.type}</span></p>
          <h2 class="strip__name pname pname--${p.slug}" data-slide="left">${p.title}</h2>
          <div class="strip__text">
            <p class="strip__headline">${p.headline}</p>
            <p class="strip__desc">${p.description}</p>
            <ul class="chips strip__tags">${p.tags.map((t) => html`<li class="chip">${t}</li>`)}</ul>
          </div>
          <div class="strip__film" data-slide="right">${filmPlayer(p.slug, { mode: 'ambient' })}</div>
          <p class="strip__go label"><span>Read the story</span>${arrow}</p>
        </a>
      </li>`; })}
    </ol>
  </section>

  <section class="also wrap" aria-labelledby="also-title">
    <div class="also__in" data-reveal>
      <div>
        <p class="kicker">Also in this edition</p>
        <h2 class="also__title" id="also-title">Five research papers, <em class="em">with figures you can operate</em></h2>
      </div>
      <ul class="also__list">
        ${papers.map((p) => html`<li><a href="${paperArt[p.slug].path}" data-plain><span class="label">No. ${p.number}</span>${p.title}${arrow}</a></li>`)}
      </ul>
      <a class="btn btn--ghost" href="/research/" data-turn-letter="D" data-turn-label="Research">The research section ${arrow}</a>
    </div>
  </section>`;

  return layout({
    assets, id: 'work', path: '/work', title: 'Products',
    description: 'Five live products by Abhinav Raj: Clex, Clex AI, Driped, trgt and Modih Mail. Each has a story about how it is built and the security decision inside it.',
    body
  });
}

export function storyPage(assets, p, index) {
  const art = productArt[p.slug];
  const next = products[(index + 1) % products.length];
  const prev = products[(index + products.length - 1) % products.length];
  const nextArt = productArt[next.slug];
  const prevArt = productArt[prev.slug];

  const body = html`
  <article class="story story--${p.slug}" style="--tone: var(--${art.ink})">
    <header class="story__head wrap">
      ${sectionFlag({ letter: 'C', name: 'Products', folio: art.folio, trail: p.caseLabel })}
      <div class="story__top">
        <p class="story__name pname pname--${p.slug}" data-hero="name" aria-hidden="true">${p.title}</p>
        <ul class="story__facts" data-hero="facts">
          <li><span class="label">What</span><b>${p.type}</b></li>
          <li><span class="label">Edition</span><b>${p.version}</b></li>
          <li><span class="label">Live</span><a href="${p.liveUrl}" target="_blank" rel="noopener">${art.domain}${arrowOut}</a></li>
          <li><span class="label">Source</span><a href="${p.repoUrl}" target="_blank" rel="noopener">GitHub${arrowOut}</a></li>
        </ul>
      </div>
      <h1 class="story__title" data-hero="title"><span class="vh">${p.title}: </span>${p.headline}</h1>
      <p class="deck story__deck" data-hero="deck">${p.subtitle}</p>
    </header>

    <figure class="story__film wrap" data-story-film>
      ${filmPlayer(p.slug, { mode: 'feature' })}
      <figcaption class="caption"><b>Film.</b> ${art.film.caption} Silent, a few seconds, drawn for this page.</figcaption>
    </figure>

    <div class="story__lead wrap">
      <div class="story__cols prose">
        ${p.lead.map((t, i) => html`<p${i === 0 ? raw(' class="dropcap"') : ''}>${t}</p>`)}
      </div>
      <aside class="story__side" data-reveal data-slide="right">
        <p class="label">Built with</p>
        <ul class="chips">${p.stack.map((s) => html`<li class="chip">${s}</li>`)}</ul>
        <p class="label story__flowk">How it goes</p>
        <ol class="flow">${p.flow.map((f, i) => html`<li><span class="flow__n">${i + 1}</span>${f}</li>`)}</ol>
      </aside>
    </div>

    <section class="story__model" aria-labelledby="model-title">
      <div class="wrap">
        <header class="story__mhead">
          <p class="kicker">Try it</p>
          <h2 class="story__mtitle" id="model-title" data-split="lines">${art.figure.title}</h2>
        </header>
        ${productFigure(p.slug)}
      </div>
    </section>

    <section class="story__deep wrap" aria-labelledby="deep-title">
      <h2 class="vh" id="deep-title">How it works</h2>
      <blockquote class="pull" data-reveal>
        <p data-pull>${art.quote}</p>
      </blockquote>
      <div class="story__deepcols prose" data-reveal>
        ${p.deepDive.map((t) => html`<p>${t}</p>`)}
      </div>
    </section>

    <section class="story__sec wrap" aria-labelledby="anatomy-title">
      <header class="story__shead"><p class="kicker">Anatomy</p><h2 class="story__stitle" id="anatomy-title" data-split="lines">How it is put together</h2></header>
      <ol class="anat" data-assemble>
        ${p.anatomy.map((a, i) => html`<li class="anat__item"><span class="anat__n label">${String(i + 1).padStart(2, '0')}</span><h3 class="anat__t">${a.title}</h3><p>${a.body}</p></li>`)}
      </ol>
    </section>

    <section class="story__sec wrap" aria-labelledby="hard-title">
      <header class="story__shead"><p class="kicker">Corrections along the way</p><h2 class="story__stitle" id="hard-title" data-split="lines">What went wrong first</h2></header>
      <ol class="hard" data-assemble>
        ${p.challenges.map((c) => html`
        <li class="hard__row">
          <h3 class="hard__t">${c.title}</h3>
          <dl class="hard__dl">
            <div class="hard__c hard__c--p"><dt class="label">Problem</dt><dd>${c.problem}</dd></div>
            <div class="hard__c hard__c--s"><dt class="label">Fix</dt><dd>${c.solution}</dd></div>
            <div class="hard__c hard__c--r"><dt class="label">Result</dt><dd>${c.result}</dd></div>
          </dl>
        </li>`)}
      </ol>
    </section>

    <section class="lens on-ink" aria-labelledby="lens-title">
      <div class="wrap">
        <header class="story__shead"><p class="kicker">Through the security lens</p><h2 class="story__stitle" id="lens-title" data-split="lines">What I would look for here <em class="em">as a researcher</em></h2></header>
        <p class="lens__note lede" data-reveal>${p.securityNote}</p>
        <ol class="lens__list" data-assemble>
          ${p.securityLens.map((l, i) => html`<li class="lens__item"><span class="lens__n" aria-hidden="true">${i + 1}</span><h3 class="lens__t">${l.title}</h3><p>${l.body}</p></li>`)}
        </ol>
      </div>
    </section>

    <section class="story__sec story__end wrap" aria-labelledby="ship-title">
      <div class="ship">
        <header><p class="kicker">In print</p><h2 class="story__stitle" id="ship-title" data-split="lines">What shipped</h2></header>
        <ul class="ship__list" data-stagger>${p.impact.map((x) => html`<li>${x}</li>`)}</ul>
      </div>
      <div class="story__close prose" data-reveal>
        <p class="lede">${p.closing[0]}</p>
        <p>${p.closing[1]}</p>
        <p class="story__links">
          <a class="btn" href="${p.liveUrl}" target="_blank" rel="noopener">Visit ${art.domain} ${arrowOut}</a>
          <a class="btn btn--ghost" href="${p.repoUrl}" target="_blank" rel="noopener">Source on GitHub ${arrowOut}</a>
        </p>
      </div>
    </section>

    <nav class="turnover" aria-label="More product stories">
      <a class="turnover__a turnover__a--prev" href="/work/${prev.slug}/" style="--tone: var(--${prevArt.ink})" data-turn-letter="${prevArt.folio}" data-turn-label="${prev.title}">
        <span class="label">Previous · ${prevArt.folio}</span>
        <span class="turnover__name pname pname--${prev.slug}">${prev.title}</span>
      </a>
      <a class="turnover__a turnover__a--next" href="/work/${next.slug}/" style="--tone: var(--${nextArt.ink})" data-turn-letter="${nextArt.folio}" data-turn-label="${next.title}" data-cursor="Next">
        <span class="label">Next story · ${nextArt.folio}</span>
        <span class="turnover__name pname pname--${next.slug}">${next.title}</span>
        <span class="turnover__head">${next.headline}</span>
      </a>
    </nav>
  </article>`;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: `${p.title}: ${p.headline}`,
    description: p.subtitle,
    author: { '@type': 'Person', name: 'Abhinav Raj', url: site.url },
    mainEntityOfPage: `${site.url}/work/${p.slug}/`,
    about: { '@type': 'SoftwareApplication', name: p.title, url: p.liveUrl, applicationCategory: p.type }
  };

  return layout({
    assets, id: 'story', section: 'work', sub: index + 1, path: `/work/${p.slug}/`, title: `${p.title}: ${p.headline}`,
    description: p.subtitle + ' ' + p.description, body, jsonLd
  });
}
