import { html, raw } from '../html.js';
import { layout } from '../layout.js';
import { profile, security, products } from '../../data/content.js';
import { productArt } from '../../data/editorial.js';
import { arrow, arrowOut } from '../parts/icons.js';
import { sectionFlag, partHead } from '../parts/section.js';

const pad = (n) => String(n).padStart(2, '0');

function hero() {
  return html`
  <header class="sfront wrap">
    ${sectionFlag({ letter: 'B', name: 'The security desk', folio: 'B1' })}
    <div class="sfront__grid">
      <div class="sfront__main">
        <h1 class="sfront__title" data-hero="title">I break into the part of an app that decides who is allowed to do what. <em class="em">Then I write the fix.</em></h1>
        <div class="sfront__intro prose" data-hero="body">
          <p class="lede">${security.intro[0]}</p>
          <p>${security.intro[1]}</p>
        </div>
        <ul class="sfront__jumps" data-hero="jumps">
          <li><a class="jump" href="#areas">What I look for ${arrow}</a></li>
          <li><a class="jump" href="#method">How I test ${arrow}</a></li>
          <li><a class="jump" href="#disclosure">Report something to me ${arrow}</a></li>
        </ul>
      </div>
      <aside class="board" aria-labelledby="board-title" data-hero="board" data-tilt="4">
        <p class="board__top label"><span>Bugcrowd</span><span>@${profile.bugcrowd.handle}</span></p>
        <h2 class="board__title" id="board-title">Global <span data-mark="hl" data-mark-delay="1.5">Top&nbsp;15</span>, <em class="em">this November</em></h2>
        <ol class="board__ranks">
          ${profile.bugcrowd.ranks.map((r) => html`
          <li${r.label.includes('15') ? raw(' class="board__lead"') : ''}>
            <span class="board__rank">${r.label.replace('Global ', '')}</span>
            <span class="board__when">Global <b>${r.period}</b></span>
          </li>`)}
          <li class="board__first">
            <span class="board__rank board__rank--first">Mar 2026</span>
            <span class="board__when">First program</span>
          </li>
        </ol>
        <p class="board__note">The profile is the only public record I keep of the work; everything else stays with the programs that received it.</p>
        <a class="btn btn--ghost board__link" href="${profile.bugcrowd.url}" target="_blank" rel="me noopener">Open the Bugcrowd profile ${arrowOut}</a>
      </aside>
    </div>
  </header>`;
}

function areas() {
  return html`
  <section class="part areas wrap" aria-labelledby="areas-title">
    <header class="part__head" id="areas">
      <p class="kicker"><span class="part__n">01</span>Research areas</p>
      <h2 class="part__title" id="areas-title" data-split="lines">What I look for</h2>
      <p class="part__deck" data-reveal>Nine classes of problem, in roughly the order I check for them. Pick one to see what I look for, why it matters, and how I test it without touching anyone’s real data.</p>
    </header>
    <div class="areas__body" data-areas>
      <ol class="areas__list">
        ${security.areas.map((a, i) => html`
        <li class="area" data-area>
          <h3 class="area__h">
            <button class="area__btn" type="button" id="area-btn-${a.id}" aria-expanded="true" aria-controls="area-${a.id}" data-area-btn>
              <span class="area__n label">${pad(i + 1)}</span>
              <span class="area__t">${a.title}</span>
              <span class="area__s">${a.short}</span>
              <span class="area__x" aria-hidden="true"></span>
            </button>
          </h3>
          <div class="area__panel" id="area-${a.id}" role="region" aria-labelledby="area-btn-${a.id}" data-area-panel>
            <p class="area__q">${a.short}</p>
            <dl class="area__dl">
              <div><dt class="label">What I look for</dt><dd>${a.what}</dd></div>
              <div><dt class="label">Why it matters</dt><dd>${a.why}</dd></div>
              <div><dt class="label">How I test it</dt><dd>${a.how}</dd></div>
            </dl>
          </div>
        </li>`)}
      </ol>
    </div>
  </section>`;
}

function method() {
  const words = security.method.map((m) => m.title);
  return html`
  <section class="part method" aria-labelledby="method-title">
    <div class="wrap">
      <header class="part__head" id="method">
        <p class="kicker"><span class="part__n">02</span>Methodology</p>
        <h2 class="part__title" id="method-title" data-split="lines">How I test</h2>
        <p class="part__deck" data-reveal>Eight rules I follow on every program. They exist so that a report from me is safe to receive, easy to reproduce, and quick to fix.</p>
      </header>
    </div>
    <div class="band" aria-hidden="true" data-band>
      <p class="band__row" data-band-row="1">${words.slice(0, 4).map((w) => html`<span>${w}</span><i></i>`)}${words.slice(0, 4).map((w) => html`<span>${w}</span><i></i>`)}</p>
      <p class="band__row band__row--b" data-band-row="-1">${words.slice(4).map((w) => html`<span>${w}</span><i></i>`)}${words.slice(4).map((w) => html`<span>${w}</span><i></i>`)}</p>
    </div>
    <div class="wrap">
      <ol class="method__list" data-assemble>
        ${security.method.map((m, i) => html`
        <li class="method__item">
          <span class="method__n" aria-hidden="true">${i + 1}</span>
          <h3 class="method__t">${m.title}</h3>
          <p class="method__p">${m.body}</p>
        </li>`)}
      </ol>
    </div>
  </section>`;
}

function reportForm() {
  return html`
  <section class="part docket on-ink" aria-labelledby="docket-title">
    <div class="wrap docket__grid">
      <header class="part__head" id="report">
        <p class="kicker"><span class="part__n">03</span>Report format</p>
        <h2 class="part__title" id="docket-title" data-split="lines">What a report from me <em class="em">looks like</em></h2>
        <p class="part__deck" data-reveal>The shape of a real report with the target removed. The example is an invented invoice endpoint.</p>
        <p class="docket__jump" data-reveal><a class="jump" href="/#exhibit" data-turn-letter="A" data-turn-label="Front page">See it annotated, step by step ${arrow}</a></p>
      </header>
      <div class="sheet" data-reveal>
        <div class="sheet__head"><span class="doc__flag">Report</span><span>Bugcrowd submission · illustrative · <b>status: fixed</b></span></div>
        <dl class="sheet__rows" data-stagger>
          ${security.report.map((r) => html`<div class="sheet__row"><dt>${r.field}</dt><dd>${r.value}</dd></div>`)}
        </dl>
      </div>
    </div>
  </section>`;
}

function patterns() {
  return html`
  <section class="part fixes wrap" aria-labelledby="fixes-title">
    <header class="part__head" id="patterns">
      <p class="kicker"><span class="part__n">04</span>Corrections</p>
      <h2 class="part__title" id="fixes-title" data-split="lines">How each class <em class="em">gets written up</em></h2>
      <p class="part__deck" data-reveal>Seven patterns, each in the three lines that matter: what was found, how it was proven with the least possible impact, and how it gets fixed. No program, host or payload is named anywhere on this site.</p>
    </header>
    <ol class="fixes__list" data-assemble>
      ${security.patterns.map((p, i) => html`
      <li class="fix">
        <p class="fix__top label"><span class="fix__n">${pad(i + 1)}</span><span class="fix__cls">${p.cls}</span></p>
        <h3 class="fix__t">${p.title}</h3>
        <dl class="fix__dl">
          <div class="fix__row fix__row--found"><dt class="label"><span>Found</span></dt><dd>${p.found}</dd></div>
          <div class="fix__row fix__row--proof"><dt class="label"><span>Proof</span></dt><dd>${p.proof}</dd></div>
          <div class="fix__row fix__row--fix"><dt class="label"><span>Fix</span></dt><dd>${p.fix}</dd></div>
        </dl>
      </li>`)}
    </ol>
  </section>`;
}

function builds() {
  const bySlug = Object.fromEntries(products.map((p) => [p.slug, p]));
  return html`
  <section class="part backs wrap" aria-labelledby="backs-title">
    <header class="part__head" id="builds">
      <p class="kicker"><span class="part__n">05</span>Back into the products</p>
      <h2 class="part__title" id="backs-title" data-split="lines">What the research changed <em class="em">in what I build</em></h2>
      <p class="part__deck" data-reveal>Each product now carries a decision I would look for as a researcher. The stories have a section for it.</p>
    </header>
    <ul class="backs__list" data-assemble>
      ${security.builds.map((b) => {
        const art = productArt[b.slug];
        return html`
      <li class="back" style="--tone: var(--${art.ink})">
        <a href="/work/${b.slug}/" data-turn-letter="${art.folio}" data-turn-label="${b.title}" data-cursor="Read">
          <span class="back__folio label">${art.folio}</span>
          <span class="back__name">${b.title}</span>
          <span class="back__note">${b.note}</span>
          <span class="back__go" aria-hidden="true">${arrow}</span>
        </a>
      </li>`; })}
    </ul>
  </section>`;
}

function disclosure() {
  return html`
  <section class="part notice" aria-labelledby="notice-title" id="disclosure">
    <div class="wrap notice__grid">
      <div>
        <p class="kicker"><span class="part__n">06</span>Disclosure</p>
        <h2 class="notice__title" id="notice-title" data-split="lines">Found something <em class="em">in one of mine?</em></h2>
      </div>
      <div class="notice__body prose" data-reveal>
        <p class="lede">Clex, Clex AI, Driped, trgt, Modih Mail and this site are all mine, and I would rather hear about a problem from you than from anyone else. Email <a href="mailto:${profile.email}">${profile.email}</a> with steps to reproduce, and give me a few days to respond before anything is published.</p>
        <p>What I ask in return is what I do myself: test against your own accounts, keep the proof minimal, do not access, change or keep anyone else’s data, and do not run anything that degrades the service.</p>
        <p class="notice__act">
          <a class="btn" href="mailto:${profile.email}?subject=${encodeURIComponent('Vulnerability report')}">Email a report ${arrowOut}</a>
          <a class="btn btn--ghost" href="/.well-known/security.txt">security.txt</a>
          <a class="btn btn--ghost" href="/contact" data-turn-letter="F" data-turn-label="Contact">Contact form</a>
        </p>
      </div>
    </div>
  </section>`;
}

export function securityPage(assets) {
  const body = html`
  ${hero()}
  ${areas()}
  ${method()}
  ${reportForm()}
  ${patterns()}
  ${builds()}
  ${disclosure()}`;
  return layout({
    assets, id: 'security', path: '/security', title: 'Security research',
    description: 'How Abhinav Raj, a Bugcrowd global Top 15 researcher, tests web applications and APIs: nine research areas, eight rules, the shape of a report, and how to disclose a problem in one of his products.',
    body
  });
}
