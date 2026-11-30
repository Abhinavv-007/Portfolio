import { html, raw } from '../html.js';
import { arrow } from './icons.js';

// One working model per product. Each is a real control surface in the page
// (and the same markup is what the product films are shot from). Every one
// is a demonstration: nothing is sent anywhere.

const shell = (slug, title, body, note) => html`
<figure class="fig fig--${slug}" data-fig="${slug}" aria-label="${title}">
  ${body}
  <figcaption class="fig__cap caption"><b>Working model.</b> ${note}</figcaption>
</figure>`;

function clex() {
  const lanes = [
    { id: 'direct', name: 'Direct', sub: 'WebRTC, device to device', node: '' },
    { id: 'local', name: 'Same network', sub: 'stays on the local network', node: 'router' },
    { id: 'relay', name: 'Encrypted relay', sub: 'when neither side can connect', node: 'relay · ciphertext only' }
  ];
  return shell('clex', 'Clex: pick a route and send a file', html`
  <div class="fig__stage route" data-route="direct">
    <div class="route__dev route__dev--from">
      <p class="label">Sender</p>
      <div class="route__win">
        <p class="route__file" data-route-file><span class="route__ico" aria-hidden="true"></span><span>contract.pdf</span></p>
        <p class="route__prep"><span>compressed</span><span>encrypted</span></p>
      </div>
      <p class="route__key caption">keys made on this device</p>
    </div>
    <div class="route__lanes" role="radiogroup" aria-label="Route">
      ${lanes.map((l, i) => html`
      <button class="lane lane--${l.id}" type="button" role="radio" aria-checked="${i === 0 ? 'true' : 'false'}" data-lane="${l.id}">
        <span class="lane__name">${l.name}</span>
        <span class="lane__sub">${l.sub}</span>
        <span class="lane__wire" aria-hidden="true"><i class="lane__fill"></i>${l.node ? html`<b class="lane__node">${l.node}</b>` : ''}<i class="lane__pkt" data-lane-pkt></i></span>
      </button>`)}
    </div>
    <div class="route__dev route__dev--to">
      <p class="label">Receiver</p>
      <div class="route__win route__win--to" data-route-inbox>
        <p class="route__file route__file--got" data-route-got><span class="route__ico" aria-hidden="true"></span><span>contract.pdf</span></p>
        <p class="route__wait" data-route-wait>waiting</p>
      </div>
      <p class="route__key caption" data-route-kind>&nbsp;</p>
    </div>
    <div class="route__server">
      <p class="label">Server storage</p>
      <p class="route__blank">This space intentionally left blank.</p>
    </div>
  </div>
  <div class="fig__bar">
    <button class="btn" type="button" data-route-send>Send the file ${arrow}</button>
    <p class="fig__status" role="status" data-fig-status>Pick a route, then send.</p>
  </div>
  <div class="chain" aria-label="The Chain: a public record of transfers">
    <p class="chain__head label"><span>The Chain</span><span>hashes, never files</span></p>
    <table class="chain__table">
      <thead><tr><th scope="col">Hash</th><th scope="col">Size</th><th scope="col">Type</th><th scope="col">Route</th><th scope="col">Time</th></tr></thead>
      <tbody data-chain>
        <tr><td>9f2c…e41a</td><td>1.1 MB</td><td>application/pdf</td><td>direct</td><td>earlier</td></tr>
      </tbody>
    </table>
  </div>`, 'The file, the hash and the route are invented. Nothing leaves this page.');
}

function clexAi() {
  const providers = [
    { id: 'openai', name: 'OpenAI', model: 'openai/gpt' },
    { id: 'anthropic', name: 'Anthropic', model: 'anthropic/claude' },
    { id: 'gemini', name: 'Gemini', model: 'google/gemini' },
    { id: 'nvidia', name: 'NVIDIA', model: 'nvidia/nemotron' },
    { id: 'meta', name: 'Meta', model: 'meta/llama' },
    { id: 'mistral', name: 'Mistral', model: 'mistral/mistral' }
  ];
  return shell('clex-ai', 'Clex AI: one request shape, any provider', html`
  <div class="fig__stage gate">
    <div class="gate__req">
      <p class="label gate__k">Your code <span>changes one line</span></p>
      <pre class="gate__code"><span class="gate__l gate__l--old" data-gate-old>base_url = "https://api.openai.com/v1"</span><span class="gate__l gate__l--new">base_url = "https://api.clex.in/v1"</span><span class="gate__l">&nbsp;</span><span class="gate__l">client.chat.completions.create(</span><span class="gate__l">  model=<b data-gate-model>"openai/gpt"</b>,</span><span class="gate__l">  messages=[…], stream=True</span><span class="gate__l">)</span></pre>
    </div>
    <div class="gate__hub" aria-hidden="true">
      <span class="gate__node">gateway</span>
      <span class="gate__keep">nothing retained</span>
    </div>
    <div class="gate__prov" role="radiogroup" aria-label="Provider">
      ${providers.map((p, i) => html`
      <button class="prov" type="button" role="radio" aria-checked="${i === 0 ? 'true' : 'false'}" data-prov="${p.id}" data-model="${p.model}">
        <span class="prov__wire" aria-hidden="true"><i></i></span>
        <span class="prov__name">${p.name}</span>
      </button>`)}
    </div>
    <div class="gate__res">
      <p class="label gate__k">The stream <span>passed through untouched</span></p>
      <pre class="gate__stream" data-gate-stream aria-hidden="true"><span>data: {"choices":[{"delta":{"content":"One"}}]}</span><span>data: {"choices":[{"delta":{"content":" endpoint,"}}]}</span><span>data: {"choices":[{"delta":{"content":" any provider."}}]}</span><span>data: [DONE]</span></pre>
      <p class="gate__out" data-gate-out>One endpoint, any provider.</p>
    </div>
  </div>
  <div class="fig__bar">
    <button class="btn" type="button" data-gate-send>Send the request ${arrow}</button>
    <p class="fig__status" role="status" data-fig-status>Choose who answers. The request does not change.</p>
  </div>`, 'Model names are placeholders and the reply is canned. No request is made.');
}

function driped() {
  const mail = [
    { from: 'Streamhaus', subj: 'Your receipt: Streamhaus Premium', amt: '₹649.00', cycle: 'monthly', kind: 'local', conf: 96 },
    { from: 'Cloudshelf', subj: 'Invoice for Cloudshelf 200 GB', amt: '$2.99', cycle: 'monthly', kind: 'local', conf: 93 },
    { from: 'Tunewave', subj: '50% off Tunewave Family, this week only', amt: '', cycle: '', kind: 'promo', conf: 12 },
    { from: 'Gymly', subj: 'Betalningsbekräftelse / Payment confirmation', amt: '349,00 kr', cycle: 'monthly', kind: 'model', conf: 41 },
    { from: 'Papertrail', subj: 'Thanks for subscribing to Papertrail', amt: '₹1,999.00', cycle: 'yearly', kind: 'local', conf: 91 }
  ];
  return shell('driped', 'Driped: receipts in, subscriptions out', html`
  <div class="fig__stage drip">
    <div class="drip__inbox">
      <p class="label drip__k">Inbox <span>read-only</span></p>
      <ol class="drip__mail" data-drip-mail>
        ${mail.map((m) => html`
        <li class="mail mail--${m.kind}" data-mail data-kind="${m.kind}" data-conf="${m.conf}" data-from="${m.from}" data-amt="${m.amt}" data-cycle="${m.cycle}">
          <p class="mail__from">${m.from}</p>
          <p class="mail__subj">${m.subj}</p>
          <p class="mail__tag label" data-mail-tag>${m.kind === 'promo' ? 'not a receipt' : m.kind === 'model' ? 'model, trimmed slice' : 'parsed on device'}</p>
          <span class="mail__conf" aria-hidden="true"><i style="width:${m.conf}%"></i></span>
        </li>`)}
      </ol>
      <span class="drip__scan" aria-hidden="true" data-drip-scan></span>
    </div>
    <div class="drip__mid" aria-hidden="true">
      <p class="drip__slice" data-drip-slice><span class="drip__bar"></span><span class="drip__bar drip__bar--s"></span><b>349,00 kr · månadsvis</b><span class="drip__bar"></span><span class="drip__bar drip__bar--s"></span></p>
      <p class="label drip__midk">only this slice leaves the device</p>
    </div>
    <div class="drip__led">
      <p class="label drip__k">Found <span>no bank connection</span></p>
      <table class="drip__table">
        <thead><tr><th scope="col">Merchant</th><th scope="col">Amount</th><th scope="col">Cycle</th></tr></thead>
        <tbody data-drip-rows>
          ${mail.filter((m) => m.kind !== 'promo').map((m) => html`<tr data-row="${m.from}"><td>${m.from}</td><td>${m.amt}</td><td>${m.cycle}</td></tr>`)}
        </tbody>
      </table>
      <p class="drip__sum" data-drip-sum>4 subscriptions. 1 promotion ignored. 1 needed the model.</p>
    </div>
  </div>
  <div class="fig__bar">
    <button class="btn" type="button" data-drip-run>Scan the inbox ${arrow}</button>
    <p class="fig__status" role="status" data-fig-status>Five messages. One of them only looks like a receipt.</p>
  </div>`, 'The merchants, messages and amounts are invented.');
}

function trgt() {
  const drivers = ['Vega', 'Okafor', 'Lindqvist', 'Marin', 'Sato'];
  return shell('trgt', 'trgt: lock a podium before the session starts', html`
  <div class="fig__stage grid5">
    <div class="grid5__top">
      <div class="lights" aria-hidden="true" data-lights>${[0, 1, 2, 3, 4].map(() => raw('<i></i>'))}</div>
      <div class="clocks">
        <p class="clock clock--you"><span class="label">Your screen</span><b data-clock-you>0:10</b><em data-clock-note>&nbsp;</em></p>
        <p class="clock clock--srv"><span class="label">Server</span><b data-clock-srv>0:10</b><em>decides</em></p>
      </div>
    </div>
    <div class="podium" data-podium>
      ${['P2', 'P1', 'P3'].map((p) => html`<button class="podium__slot podium__slot--${p.toLowerCase()}" type="button" data-slot="${p}" aria-label="${p}: empty"><span class="label">${p}</span><b data-slot-name>—</b></button>`)}
    </div>
    <div class="drivers" role="group" aria-label="Drivers">
      ${drivers.map((d) => html`<button class="driver" type="button" data-driver="${d}" aria-pressed="false">${d}</button>`)}
    </div>
    <ol class="wire" data-wire aria-label="Requests">
      <li class="wire__l wire__l--idle">POST /predictions <span>waiting for a podium</span></li>
    </ol>
    <p class="grid5__lock" data-grid-stamp hidden><b>409</b> Locked at session start</p>
  </div>
  <div class="fig__bar fig__bar--wrap">
    <button class="btn" type="button" data-grid-start>Start the clock ${arrow}</button>
    <button class="btn btn--ghost" type="button" data-grid-lock disabled>Lock prediction</button>
    <button class="btn btn--ghost" type="button" data-grid-freeze aria-pressed="false" disabled>Freeze my clock</button>
    <p class="fig__status" role="status" data-fig-status>Pick three drivers, start the clock, and lock before the lights go out.</p>
  </div>`, 'Driver names are invented. Try freezing your own clock: the server does not notice.');
}

function modih() {
  return shell('modih-mail', 'Modih Mail: an inbox that expires', html`
  <div class="fig__stage post">
    <div class="post__win" data-post>
      <div class="post__bar">
        <p class="post__addr"><span class="label">Inbox</span><b data-post-addr>quiet-otter@modih.in</b></p>
        <p class="post__ttl"><span class="label">Expires in</span><b data-post-ttl>0:30</b></p>
        <span class="post__fuse" aria-hidden="true"><i data-post-fuse></i></span>
      </div>
      <div class="post__body">
        <p class="post__empty" data-post-empty hidden>Waiting for mail.</p>
        <article class="msg" data-post-msg>
          <p class="msg__meta"><span>From <b>no-reply@service.example</b></span><span>Subject <b>Your sign-in code</b></span></p>
          <div class="msg__otp">
            <p class="label">One-time code, pulled out first</p>
            <p class="msg__code" data-post-code>482 913</p>
            <button class="msg__copy label" type="button" data-post-copy>Copy</button>
          </div>
          <pre class="msg__html"><span>&lt;p&gt;Use the code above to sign in.&lt;/p&gt;</span><span class="msg__cut" data-mark="strike" data-mark-manual data-post-cut>&lt;script src="tracker.js"&gt;&lt;/script&gt;</span><span class="msg__why pen" data-post-why>removed before render</span></pre>
        </article>
        <p class="post__gone" data-post-gone hidden><b>Expired.</b> The inbox and everything in it were cleaned up on schedule.</p>
      </div>
      <p class="post__token label"><span>Owner token</span><span>scoped to this inbox only</span></p>
    </div>
  </div>
  <div class="fig__bar fig__bar--wrap">
    <button class="btn" type="button" data-post-new>New inbox ${arrow}</button>
    <button class="btn btn--ghost" type="button" data-post-send>Send a test message</button>
    <p class="fig__status" role="status" data-fig-status>One click for an address. No account.</p>
  </div>`, 'The address, sender and code are invented. The clock runs fast so you can watch it expire.');
}

const FIGURES = { clex, 'clex-ai': clexAi, driped, trgt, 'modih-mail': modih };

export const productFigure = (slug) => (FIGURES[slug] ? FIGURES[slug]() : '');
