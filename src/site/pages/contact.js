import { html, raw } from '../html.js';
import { layout } from '../layout.js';
import { profile, socials } from '../../data/content.js';
import { arrow, arrowOut } from '../parts/icons.js';
import { sectionFlag } from '../parts/section.js';
import { socialTiles } from '../parts/social.js';

const REASONS = [
  { key: 'security-research', t: 'Security research', p: 'Testing a web application or API for authorization, authentication, OAuth, business-logic and injection issues, on your terms and in your scope.' },
  { key: 'product-security', t: 'Product security review', p: 'A pass over a product before launch, from someone who has shipped five and has spent months reading other people’s for the same mistakes.' },
  { key: 'vulnerability-report', t: 'Vulnerability report', p: 'Found something in Clex, Clex AI, Driped, trgt, Modih Mail or this site? Tell me how to reproduce it.' },
  { key: 'build', t: 'Build work', p: 'Products, APIs, dashboards and Cloudflare-based systems that need to be built properly, with the security thinking in from the start.' }
];

const TOPICS = [...REASONS.map((r) => [r.key, r.t]), ['other', 'Something else']];

const scissors = raw('<svg class="coupon__scissors" viewBox="0 0 32 32" aria-hidden="true" focusable="false"><g fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="7.5" cy="9" r="4"/><circle cx="7.5" cy="23" r="4"/><path d="M10.8 11.2 29 23.5M10.8 20.8 29 8.5"/></g></svg>');

export function contactPage(assets) {
  const body = html`
  <header class="sfront wrap">
    ${sectionFlag({ letter: 'F', name: 'Contact', folio: 'F1' })}
    <div class="sfront__grid">
      <div class="sfront__main">
        <h1 class="sfront__title sfront__title--xl" data-hero="title">Write <em class="em">to me.</em></h1>
        <p class="sfront__intro lede" data-hero="body">Say what the system is, what you need, and what a good outcome looks like. I read everything the day it arrives and reply with a concrete next step.</p>
      </div>
      <aside class="line" data-hero="line" aria-labelledby="line-title">
        <p class="label" id="line-title">Direct line</p>
        <a class="line__mail" href="mailto:${profile.email}">${profile.email}</a>
        <button class="line__copy label" type="button" data-copy="${profile.email}"><span data-copy-label>Copy the address</span></button>
        <p class="line__note">For anything time-sensitive, email is fastest. For a vulnerability report, include steps to reproduce and I will acknowledge it within a few days.</p>
      </aside>
    </div>
  </header>

  <section class="part wrap" aria-labelledby="why-title">
    <header class="part__head">
      <p class="kicker"><span class="part__n">01</span>What to write about</p>
      <h2 class="part__title" id="why-title" data-split="lines">Four good reasons</h2>
    </header>
    <ol class="reasons" data-assemble>
      ${REASONS.map((r, i) => html`
      <li class="reason">
        <a href="#write" data-topic="${r.key}">
          <span class="reason__n" aria-hidden="true">${i + 1}</span>
          <h3 class="reason__t">${r.t}</h3>
          <p class="reason__p">${r.p}</p>
          <span class="reason__go label">Write about this ${arrow}</span>
        </a>
      </li>`)}
    </ol>
  </section>

  <section class="part write wrap" aria-labelledby="write-title" id="write">
    <div class="write__grid">
      <header class="write__head">
        <p class="kicker"><span class="part__n">02</span>Reply coupon</p>
        <h2 class="part__title" id="write-title" data-split="lines">Clip, fill in, <em class="em">send.</em></h2>
        <p class="part__deck" data-reveal>Pick a topic and write a few plain sentences. It lands in my inbox the moment you send it.</p>
      </header>

      <div class="coupon" data-coupon>
        <div class="coupon__cut" aria-hidden="true">${scissors}<span></span></div>
        <div class="coupon__plane" data-plane aria-hidden="true"><svg viewBox="0 0 120 120"><path d="M6 58 114 8 78 112 58 72z" fill="var(--paper-bright)" stroke="var(--ink)" stroke-width="2.5" stroke-linejoin="round"/><path d="M58 72 114 8M58 72l-8 30 14-18" fill="none" stroke="var(--ink)" stroke-width="2.5" stroke-linejoin="round"/></svg></div>
        <form class="coupon__form" action="/api/contact" method="post" novalidate data-form>
          <p class="coupon__top label"><span>To: Abhinav Raj</span><span>Reply within a day</span></p>

          <fieldset class="field field--topic">
            <legend class="label">Topic</legend>
            <div class="topics">
              ${TOPICS.map(([key, name], i) => html`
              <label class="topic"><input type="radio" name="topic" value="${key}"${i === 0 ? raw(' checked') : ''}><span>${name}</span></label>`)}
            </div>
          </fieldset>

          <div class="field">
            <label class="label" for="f-name">Name</label>
            <input id="f-name" name="name" type="text" autocomplete="name" maxlength="120" required aria-describedby="f-name-err">
            <p class="field__err" id="f-name-err" data-err="name"></p>
          </div>
          <div class="field">
            <label class="label" for="f-email">Email, for the reply</label>
            <input id="f-email" name="email" type="email" autocomplete="email" maxlength="160" required inputmode="email" spellcheck="false" aria-describedby="f-email-err">
            <p class="field__err" id="f-email-err" data-err="email"></p>
          </div>
          <div class="field field--msg">
            <label class="label" for="f-message">Message</label>
            <textarea id="f-message" name="message" rows="6" maxlength="4000" required aria-describedby="f-message-err f-count"></textarea>
            <p class="field__meta"><span class="field__err" id="f-message-err" data-err="message"></span><span class="label" id="f-count" data-count-chars>0 / 4000</span></p>
          </div>
          <div class="field field--trap" aria-hidden="true">
            <label for="f-website">Leave this empty</label>
            <input id="f-website" name="website" type="text" tabindex="-1" autocomplete="off">
          </div>

          <div class="coupon__send">
            <button class="btn coupon__btn" type="submit" data-submit><span data-submit-label>Send it</span> ${arrow}</button>
            <p class="coupon__status" role="status" aria-live="polite" data-form-status></p>
          </div>
        </form>

        <div class="coupon__done" data-done hidden tabindex="-1">
          <p class="kicker">Delivered</p>
          <p class="coupon__thanks">Message <em class="em" data-mark="hl" data-mark-manual>sent.</em></p>
          <p class="coupon__next">I read everything the day it arrives and reply with a concrete next step.</p>
          <button class="btn btn--ghost" type="button" data-again>Write another</button>
        </div>
      </div>
    </div>
  </section>

  <section class="part elsewhere wrap" aria-labelledby="else-title">
    <header class="part__head">
      <p class="kicker"><span class="part__n">03</span>Elsewhere</p>
      <h2 class="part__title" id="else-title" data-split="lines">Find me <em class="em">elsewhere.</em></h2>
    </header>
    ${socialTiles()}
  </section>`;

  return layout({
    assets, id: 'contact', path: '/contact', title: 'Contact',
    description: 'Write to Abhinav Raj about security research, a product security review, a vulnerability report or build work.',
    body
  });
}
