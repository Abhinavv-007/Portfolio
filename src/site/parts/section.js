import { html, raw } from '../html.js';

// The flag at the top of every section front: letter, name, folio.
export function sectionFlag({ letter, name, folio, trail }) {
  return html`
  <div class="flag" data-hero="flag">
    <span class="flag__letter" aria-hidden="true">${letter}</span>
    <p class="flag__name label"><span>Section ${letter}</span>${name}${trail ? html`<span class="flag__trail">${trail}</span>` : ''}</p>
    <p class="flag__folio label">${folio}</p>
  </div>`;
}

// A numbered heading inside a section: "02 / What I look for"
export function partHead({ n, kicker, title, deck, id }) {
  return html`
  <header class="part__head"${id ? raw(` id="${id}"`) : ''}>
    <p class="kicker">${n ? html`<span class="part__n">${n}</span>` : ''}${kicker}</p>
    <h2 class="part__title" data-split="lines">${title}</h2>
    ${deck ? html`<p class="part__deck" data-reveal>${deck}</p>` : ''}
  </header>`;
}
