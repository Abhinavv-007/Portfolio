// The shots of each product film. A film is a title card, four shots and a
// closing line. Every shot is one idea: a few words of very large type and a
// single graphic, in ink, paper and the product's own colour.
import { html, raw } from '../site/html.js';

const lines = (...rows) => rows.map((r) => html`<span class="ln"><span>${r}</span></span>`);
const shot = (tone, k, head, art, cls = '') => html`
<section class="shot shot--${tone} ${cls}">
  <p class="shot__k"><span>${k}</span></p>
  <h2 class="shot__h">${head}</h2>
  <div class="shot__art">${art}</div>
</section>`;

const receipt = (name, amount, cls = '') => html`
<div class="rc ${cls}">
  <p class="rc__n">${name}</p>
  <p class="rc__row"><span>Subscription</span><b>${amount}</b></p>
  <p class="rc__row rc__row--s"><span>Billed</span><b>monthly</b></p>
  <p class="rc__bars"><i></i><i></i><i></i></p>
</div>`;

export const SHOTS = {
  clex: [
    shot('paper', '01 / On the device', lines('Drop it.', 'Prepare it.'), html`
      <div class="a-file" data-el="file"><p>contract.pdf</p><span></span></div>
      <p class="a-chips"><span data-el="chip">compressed</span><span data-el="chip">encrypted</span><span data-el="chip">keys made here</span></p>
      <i class="a-floor" data-el="floor"></i>`, 'c-drop'),
    shot('ink', '02 / Device to device', lines('Straight', 'across.'), html`
      <div class="a-span">
        <b class="a-node a-node--from" data-el="from"><span>Sender</span></b>
        <i class="a-line"><i data-el="line"></i></i>
        <b class="a-node a-node--to" data-el="to"><span>Receiver</span></b>
        <span class="a-pkt" data-el="pkt"></span>
        <p class="a-srv" data-el="srv"><span>Server</span><em>not involved</em></p>
      </div>`, 'c-send'),
    shot('paper', '03 / Server storage', '', html`
      <div class="a-blank" data-el="blank">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><rect x="0.6" y="1" width="98.8" height="98" fill="none" stroke="currentColor" stroke-width="0.7" stroke-dasharray="2.2 1.6" vector-effect="non-scaling-stroke" data-el="dash"/></svg>
        <p class="a-blank__t">${lines('This space', 'intentionally', 'left blank.')}</p>
      </div>`, 'c-blank'),
    shot('tone', '04 / The Chain', lines('A hash.', 'Never the file.'), html`
      <ol class="a-chain">
        ${[['9f2c…e41a', 'direct', '14:32:07'], ['c41d…7b02', 'relay', '14:32:19'], ['07bd…51ac', 'local', '14:33:02']].map(([h, r, t]) => html`<li data-el="block"><b>${h}</b><span>${r}</span><span>${t}</span></li>`)}
      </ol>`, 'c-chain')
  ],

  'clex-ai': [
    shot('paper', '01 / Your code', lines('Change', 'one line.'), html`
      <div class="a-code">
        <p class="a-code__old"><span>base_url = "api.openai.com/v1"</span><i data-el="strike"></i></p>
        <p class="a-code__new" data-el="new"><span>base_url = "api.clex.in/v1"</span></p>
        <p class="a-code__rest" data-el="rest">client.chat.completions.create(…)</p>
      </div>`, 'g-code'),
    shot('tone', '02 / The gateway', lines('One', 'endpoint.'), html`
      <div class="a-fan">
        <i class="a-fan__in"><i data-el="in"></i></i>
        <b class="a-fan__hub" data-el="hub">gateway</b>
        <ol class="a-fan__list">${['OpenAI', 'Anthropic', 'Gemini', 'NVIDIA', 'Meta', 'Mistral'].map((n) => html`<li data-el="prov"><i></i><span>${n}</span></li>`)}</ol>
      </div>`, 'g-fan'),
    shot('paper', '03 / The stream, untouched', '', html`
      <p class="a-stream">${['Same', 'request', 'shape.', 'Different', 'provider.'].map((w, i) => html`<span class="ln${i > 2 ? ' is-b' : ''}"><span data-el="word">${w}</span></span>`)}</p>
      <p class="a-data" data-el="data">data: {"choices":[{"delta":{"content":"…"}}]}</p>`, 'g-stream'),
    shot('gold', '04 / Retention', lines('Nothing', 'kept.'), html`
      <div class="a-redact">
        ${['prompt', 'output', 'prompt', 'output'].map((w) => html`<p><span>${w}</span><i data-el="bar"></i></p>`)}
        <p class="a-redact__ok" data-el="ok"><span>usage per key</span><b>counted</b></p>
      </div>`, 'g-keep')
  ],

  driped: [
    shot('tone', '01 / Every subscription sends a receipt', lines('It is all', 'in the inbox.'), html`
      <div class="a-rcs">${receipt('Streamhaus', '₹649.00', 'rc--a')}${receipt('Cloudshelf', '$2.99', 'rc--b')}${receipt('Papertrail', '₹1,999', 'rc--c')}</div>`, 'd-rain'),
    shot('paper', '02 / On the device', lines('Read it', 'where it lives.'), html`
      <div class="a-scan">
        <div class="rc rc--big">
          <p class="rc__n"><span data-el="hl">Streamhaus</span></p>
          <p class="rc__row"><span>Subscription</span><b><span data-el="hl">₹649.00</span></b></p>
          <p class="rc__row rc__row--s"><span>Billed</span><b><span data-el="hl">monthly</span></b></p>
          <p class="rc__bars"><i></i><i></i><i></i></p>
          <i class="a-scan__line" data-el="scan"></i>
        </div>
        <ol class="a-out">${[['Merchant', 'Streamhaus'], ['Amount', '₹649.00'], ['Cycle', 'monthly']].map(([k, v]) => html`<li data-el="out"><span>${k}</span><b>${v}</b></li>`)}</ol>
      </div>`, 'd-scan'),
    shot('ink', '03 / The hard ones', lines('Only a slice', 'leaves.'), html`
      <div class="a-slice">
        <div class="rc rc--dark">
          <i class="bar"></i><i class="bar bar--s"></i>
          <p class="a-slice__keep" data-el="keep">349,00 kr · månadsvis</p>
          <i class="bar"></i><i class="bar bar--s"></i><i class="bar"></i>
        </div>
        <i class="a-slice__wire"><i data-el="wire"></i></i>
        <b class="a-slice__model" data-el="model">model</b>
        <p class="a-slice__ans" data-el="ans">monthly</p>
      </div>`, 'd-slice'),
    shot('tone', '04 / Before it renews', lines('Reminded', 'in time.'), html`
      <div class="a-due">
        <p class="a-due__n"><b data-el="n">3</b><span data-el="days">days</span></p>
        <ol class="a-due__list">${[['Streamhaus', '₹649.00'], ['Cloudshelf', '$2.99'], ['Gymly', '349,00 kr'], ['Papertrail', '₹1,999']].map(([m, a]) => html`<li data-el="row"><span>${m}</span><b>${a}</b></li>`)}</ol>
      </div>`, 'd-due')
  ],

  trgt: [
    shot('ink', '01 / Before the session', lines('Pick a', 'podium.'), html`
      <div class="a-podium">${[['P2', 'Okafor'], ['P1', 'Vega'], ['P3', 'Sato']].map(([p, n]) => html`<div class="a-step a-step--${p.toLowerCase()}"><b data-el="name">${n}</b><i data-el="step"><span>${p}</span></i></div>`)}</div>`, 't-podium'),
    shot('ink', '02 / Server clock', '', html`
      <p class="a-count"><b data-el="count">5</b></p>
      <div class="a-lights">${[0, 1, 2, 3, 4].map(() => raw('<i data-el="light"></i>'))}</div>`, 't-lights'),
    shot('tone', '03 / Lights out', '', html`
      <p class="a-locked" data-el="locked">Locked.</p>
      <p class="a-locked__s" data-el="lsub">at session start, by the server’s clock</p>`, 't-locked'),
    shot('ink', '04 / A late request', lines('The client', 'does not', 'decide.'), html`
      <div class="a-wall">
        <p class="a-req" data-el="req">POST /predictions</p>
        <b class="a-wall__w" data-el="wall"><span>409</span></b>
      </div>`, 't-wall')
  ],

  'modih-mail': [
    shot('tone', '01 / No account', lines('One click.', 'An address.'), html`
      <div class="a-env" data-el="env"><i class="a-env__flap"></i><p class="a-env__to"><span>To</span><b data-el="addr">quiet-otter@modih.in</b></p></div>`, 'm-env'),
    shot('paper', '02 / One-time code', lines('The code', 'comes out first.'), html`
      <p class="a-otp">${[...'482913'].map((d, i) => html`<span class="ln${i === 3 ? ' is-gap' : ''}"><span data-el="digit">${d}</span></span>`)}</p>
      <i class="a-otp__slot" data-el="slot"></i>`, 'm-otp'),
    shot('ink', '03 / Before anything renders', lines('Scripts are', 'stripped.'), html`
      <div class="a-html">
        <p data-el="keep">&lt;p&gt;Use the code above.&lt;/p&gt;</p>
        <p class="a-html__bad" data-el="bad"><span>&lt;script src="tracker.js"&gt;</span><i data-el="cut"></i></p>
      </div>`, 'm-strip'),
    shot('tone', '04 / On schedule', lines('Then it', 'is gone.'), html`
      <p class="a-ttl"><b data-el="ttl">0:30</b></p>
      <i class="a-fuse"><i data-el="fuse"></i></i>
      <div class="a-env a-env--s" data-el="gone"><i class="a-env__flap"></i><p class="a-env__to"><span>To</span><b>quiet-otter@modih.in</b></p></div>`, 'm-gone')
  ]
};
