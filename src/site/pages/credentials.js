import { html, raw } from '../html.js';
import { layout } from '../layout.js';
import { certifications, skills } from '../../data/content.js';
import { arrow, arrowOut } from '../parts/icons.js';
import { sectionFlag } from '../parts/section.js';

const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export function credentialsPage(assets) {
  const issuers = [...new Set(certifications.map((c) => c.issuer))];
  const secCount = certifications.filter((c) => c.tags.includes('Security') || c.tags.includes('Cryptography')).length;
  const counts = {};
  certifications.forEach((c) => c.tags.forEach((t) => { counts[t] = (counts[t] || 0) + 1; }));
  // The filters worth offering: tags that group more than one certificate.
  const filters = Object.entries(counts).filter(([, n]) => n > 1).sort((a, b) => b[1] - a[1]).map(([t]) => t);
  const order = ['Security', 'Cryptography', 'AI', 'Python', 'Society', 'Specialization', 'Finance', 'Web3', 'Humanities'];
  filters.sort((a, b) => (order.indexOf(a) + 1 || 99) - (order.indexOf(b) + 1 || 99));

  const body = html`
  <header class="sfront wrap">
    ${sectionFlag({ letter: 'E', name: 'Credentials', folio: 'E1' })}
    <div class="sfront__grid">
      <div class="sfront__main">
        <h1 class="sfront__title" data-hero="title">The skills I use, then <em class="em">every certificate I hold.</em></h1>
        <p class="sfront__intro lede" data-hero="body">Security and cryptography come first, AI next, and the rest after. Every line in the register opens the issuer’s own verification page.</p>
        <ul class="sfront__jumps" data-hero="jumps">
          <li><a class="jump" href="#register">Jump to the register ${arrow}</a></li>
          <li><a class="jump" href="/security" data-turn-letter="B" data-turn-label="Security">The research they support ${arrow}</a></li>
        </ul>
      </div>
      <ul class="counts" data-hero="counts">
        <li><b data-count="${certifications.length}">${certifications.length}</b><span class="label">Certificates</span></li>
        <li><b data-count="${issuers.length}">${issuers.length}</b><span class="label">Issuers</span></li>
        <li><b data-count="${secCount}">${secCount}</b><span class="label">Security &amp; cryptography</span></li>
      </ul>
    </div>
  </header>

  <section class="part wrap" aria-labelledby="skills-title">
    <header class="part__head">
      <p class="kicker"><span class="part__n">01</span>Skills</p>
      <h2 class="part__title" id="skills-title" data-split="lines">What I work with</h2>
      <p class="part__deck" data-reveal>Grouped by how I use them: testing first, then the languages, frameworks, AI tooling and platforms behind the five products.</p>
    </header>
    <ul class="kit" data-assemble>
      ${skills.map((g, i) => html`
      <li class="kit__group${i === 0 ? ' kit__group--lead' : ''}">
        <h3 class="kit__t"><span class="kit__n">${i + 1}</span>${g.group}</h3>
        <ul class="kit__items">${g.items.map((x) => html`<li>${x}</li>`)}</ul>
      </li>`)}
    </ul>
  </section>

  <section class="part register wrap" aria-labelledby="register-title">
    <header class="part__head" id="register">
      <p class="kicker"><span class="part__n">02</span>The register</p>
      <h2 class="part__title" id="register-title" data-split="lines">Verified coursework</h2>
      <p class="part__deck" data-reveal>Filter by subject. The list is sorted with security and cryptography first.</p>
    </header>
    <div class="register__tools" data-register-tools hidden>
      <p class="label" id="filter-label">Subject</p>
      <div class="register__filters" role="group" aria-labelledby="filter-label">
        <button class="fchip" type="button" aria-pressed="true" data-filter="">All <span>${certifications.length}</span></button>
        ${filters.map((t) => html`<button class="fchip" type="button" aria-pressed="false" data-filter="${slug(t)}">${t} <span>${counts[t]}</span></button>`)}
      </div>
      <p class="register__count label" role="status" data-register-count>${certifications.length} of ${certifications.length}</p>
    </div>
    <div class="register__head label" aria-hidden="true"><span>No.</span><span>Certificate</span><span>Issuer</span><span>Subject</span><span>Verify</span></div>
    <ol class="register__list" data-register>
      ${certifications.map((c, i) => html`
      <li class="cert" data-cert data-tags="${c.tags.map(slug).join(' ')}">
        <a href="${c.url}" target="_blank" rel="noopener" aria-label="${c.title}, ${c.issuer}. Opens the verification page.">
          <span class="cert__n label">${String(i + 1).padStart(2, '0')}</span>
          <span class="cert__t">${c.title}</span>
          <span class="cert__i">${c.issuer}</span>
          <span class="cert__tags">${c.tags.join(' · ')}</span>
          <span class="cert__go label">Verify${arrowOut}</span>
        </a>
      </li>`)}
    </ol>
    <p class="register__empty" data-register-empty hidden>No certificate carries that subject.</p>
  </section>`;

  return layout({
    assets, id: 'credentials', path: '/credentials', title: 'Credentials and skills',
    description: `The skills Abhinav Raj works with and ${certifications.length} verified certificates from ${issuers.length} issuers, each linked to its verification page.`,
    body
  });
}
