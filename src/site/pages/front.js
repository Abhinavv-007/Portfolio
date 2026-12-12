import { html, raw } from '../html.js';
import { layout } from '../layout.js';
import { site, sections, productArt, paperArt } from '../../data/editorial.js';
import { profile, products, papers, principles, security } from '../../data/content.js';
import { arrow, arrowOut, regmark } from '../parts/icons.js';
import { filmPlayer } from '../parts/film.js';
import { paperFigure } from '../parts/paper-figure.js';
import { socialTiles } from '../parts/social.js';
import { reel } from '../parts/showreel.js';

const report = Object.fromEntries(security.report.map((r) => [r.field, r.value]));

// The opening titles: one sentence, five cards.
const TITLE_CARDS = [
  { t: 'Most bugs', c: 'sans' },
  { t: 'are a server', c: 'serif-i' },
  { t: 'trusting a number', c: 'sans' },
  { t: 'it should have', c: 'serif-i' },
  { t: 'checked.', c: 'serif end' }
];

function titles() {
  return html`
  <div class="titles on-ink" data-titles aria-hidden="true">
    <div class="titles__marks">${regmark}${regmark}${regmark}${regmark}</div>
    <p class="titles__slug label"><span>Abhinav Raj</span><span data-titles-count>Proof 01</span></p>
    <div class="titles__stage">
      ${TITLE_CARDS.map((c) => html`<p class="titles__card titles__card--${c.c.split(' ').join(' titles__card--')}"><span${c.c.includes('end') ? raw(' data-mark="hl" data-mark-manual') : ''}>${c.t}</span></p>`)}
    </div>
    <button class="titles__skip label" type="button" data-titles-skip tabindex="-1">Skip</button>
  </div>`;
}

function nameplate() {
  const letters = (word) => [...word].map((ch) => html`<span class="nameplate__ch">${ch}</span>`);
  return html`
  <h1 class="nameplate" data-nameplate aria-label="Abhinav Raj">
    <span class="nameplate__fit" data-nameplate-fit aria-hidden="true"><span class="nameplate__word">${letters('Abhinav')}</span> <span class="nameplate__word">${letters('Raj')}</span></span>
  </h1>
  <div class="front__rule rule rule--double" data-hero-rule></div>
  <div class="front__dateline label">
    <p data-date>Late edition</p>
    <p class="front__motto">${site.motto.map((m, i) => html`${i ? raw('<i aria-hidden="true">·</i>') : ''}<span>${m}</span>`)}</p>
    <p class="front__price">Researching since March 2026</p>
  </div>
  <div class="front__rule rule" data-hero-rule></div>`;
}

// Nine months of research, as a ladder: no rank, Top 50, Top 15.
const MONTHS = [
  { m: 'Mar', kind: 'first' },
  { m: 'Apr' }, { m: 'May' },
  { m: 'Jun', rank: 50 },
  { m: 'Jul', rank: 50 },
  { m: 'Aug' },
  { m: 'Sep', rank: 50 },
  { m: 'Oct', rank: 50 },
  { m: 'Nov', rank: 15 }
];

function lead() {
  return html`
  <article class="lead" aria-labelledby="lead-title">
    <div class="lead__main">
    <header class="lead__head">
      <p class="kicker" data-hero="kicker">Security desk <span aria-hidden="true">/</span> Bugcrowd leaderboard</p>
      <h2 class="lead__title" id="lead-title" data-hero="title">Global <span data-mark="hl" data-mark-delay="1.45">Top&nbsp;15,</span> <em class="em">nine months in</em></h2>
      <p class="deck lead__deck" data-hero="deck">First program in March 2026. In Bugcrowd’s global Top 50 in June, July, September and October. In the global Top 15 in November.</p>
      <p class="lead__by label" data-hero="by"><span>By <b>Abhinav Raj</b></span><span>Security researcher &amp; product builder</span><span>India</span></p>
    </header>

    <div class="lead__body" data-hero="body">
      <div class="lead__cols prose">
        <p class="dropcap">Since March 2026 I have spent most days reading how web applications decide who is allowed to do what, and reporting the places where they get it wrong.</p>
        <p>The work is mostly reading: how a request proves who it is, what the server checks before it acts, and where the two drift apart. Most of what I report sits in authorization, authentication and business logic, not in exotic exploits.</p>
        <p>Every test runs between accounts I created, with data I invented, and stops at the smallest request that proves the problem. Whatever I change, I put back.</p>
      </div>

      <div class="months" data-months>
        <p class="label months__label"><span>Nine months on Bugcrowd, 2026</span><span>Global rank</span></p>
        <ol class="months__row" aria-label="March: first program. June, July, September and October: global Top 50. November: global Top 15.">
          ${MONTHS.map((x) => html`<li class="months__m${x.rank ? ` months__m--r${x.rank}` : ''}${x.kind ? ` months__m--${x.kind}` : ''}" aria-hidden="true">
            <span class="months__bar">${x.rank ? html`<i></i><b><small>Top</small>${x.rank}</b>` : x.kind === 'first' ? html`<em>first<br>program</em>` : ''}</span>
            <span class="months__name">${x.m}</span>
          </li>`)}
        </ol>
      </div>

      <p class="lead__jump"><a class="jump" href="/security" data-turn-letter="B" data-turn-label="Security">Continued on B1, the security desk ${arrow}</a></p>
    </div>

    </div>

    <div class="lead__side">
    <figure class="lead__photo plate" data-hero="photo">
      <div class="plate__frame" data-halftone>
        <img src="/media/portrait-640.jpg" srcset="/media/portrait-480.jpg 480w, /media/portrait-640.jpg 640w" sizes="(min-width: 1000px) 36vw, 92vw" width="640" height="782" alt="Abhinav Raj seated at a desk in a dark suit, one hand raised to his temple, looking straight at the camera" fetchpriority="high" decoding="async">
        <canvas class="plate__canvas" aria-hidden="true"></canvas>
        <span class="plate__tab label" aria-hidden="true">Plate 1</span>
      </div>
      <figcaption class="caption"><b>At the desk.</b> <span class="plate__tip plate__tip--fine">Run the pointer over the print: the loupe shows what the picture is made of.</span><span class="plate__tip plate__tip--touch">Drag a finger across the print: the loupe shows what the picture is made of.</span></figcaption>
    </figure>

    <aside class="inside" aria-labelledby="inside-title" data-hero="inside">
      <p class="inside__title label" id="inside-title">Inside</p>
      <ol class="inside__list">
        ${sections.slice(1).map((s) => html`
        <li><a href="${s.href}" data-turn-letter="${s.letter}" data-turn-label="${s.label}">
          <span class="inside__name">${s.label}</span>
          <span class="inside__note">${s.note}</span>
          <span class="inside__folio label">${s.letter}1</span>
        </a></li>`)}
      </ol>
    </aside>
    </div>
  </article>`;
}

const STEPS = [
  { k: 'The request', h: 'Two accounts, both mine.', p: 'Account A creates invoice INV-A. Account B asks for it by its identifier. Both accounts were created for this test, and everything in them is invented.' },
  { k: 'The response', h: 'The server says yes.', p: `A 200 with A’s invoice body. ${report.Impact}` },
  { k: 'The root cause', h: 'Logged in is not the same as allowed.', p: report['Root cause'] },
  { k: 'The fix', h: 'Ask through the owner.', p: report.Remediation },
  { k: 'The cleanup', h: 'Leave it as I found it.', p: report.Cleanup }
];

function exhibit() {
  const L = (cls, body) => html`<span class="doc__l${cls ? ' ' + cls : ''}"${cls === 'doc__l--old' ? raw(' data-mark="strike" data-mark-ink="blue" data-mark-manual') : ''}>${body}</span>`;
  return html`
  <section class="exhibit on-ink" id="exhibit" data-exhibit aria-labelledby="exhibit-title">
    <div class="exhibit__pin">
      <div class="exhibit__stage wrap">
        <header class="exhibit__head">
          <p class="kicker">Exhibit A <span aria-hidden="true">/</span> Anatomy of a finding</p>
          <h2 class="exhibit__title" id="exhibit-title" data-split="lines">Most bugs are a server trusting a number <em class="em">it should have checked.</em></h2>
          <p class="exhibit__note caption">The shape of a real report with the target removed. The example is an invented invoice endpoint.</p>
        </header>

        <ol class="exhibit__steps" data-exhibit-steps>
          ${STEPS.map((s, i) => html`
          <li class="exhibit__step" data-step="${i}">
            <p class="label exhibit__k"><span>${String(i + 1).padStart(2, '0')}</span>${s.k}</p>
            <h3 class="exhibit__h">${s.h}</h3>
            <p class="exhibit__p">${s.p}</p>
          </li>`)}
        </ol>

        <div class="exhibit__view" data-exhibit-view>
          <div class="doc" data-doc>
            <div class="doc__head">
              <span class="doc__flag">Report</span>
              <span>Bugcrowd submission · illustrative</span>
            </div>
            <p class="doc__title">${report.Title}</p>
            <dl class="doc__meta">
              <div><dt>Severity</dt><dd>High</dd></div>
              <div><dt>Accounts</dt><dd>researcher-a@… · researcher-b@…</dd></div>
              <div><dt>Status</dt><dd class="doc__status" data-status>Fixed</dd></div>
            </dl>

            <div class="doc__block" data-block="0">
              <p class="doc__k">Request <span>as researcher-b</span></p>
              <pre class="doc__code">${L('', html`GET /api/v2/invoices/<b data-a="id" data-mark="hl" data-mark-ink="red" data-mark-manual>INV-A</b> HTTP/1.1`)}${L('', 'Host: [in-scope host, redacted]')}${L('', html`Cookie: <b data-a="session" data-mark="underline" data-mark-manual>session=researcher-b</b>`)}</pre>
              <span class="doc__pen pen" data-note="0">B asks for A’s invoice</span>
            </div>

            <div class="doc__block" data-block="1">
              <p class="doc__k">Response</p>
              <pre class="doc__code">${L('', html`HTTP/1.1 <b data-a="ok" data-mark="hl" data-mark-ink="red" data-mark-manual>200 OK</b>`)}${L('', '{')}${L('', '  "id": "INV-A",')}${L('', html`  <b data-a="owner" data-mark="underline" data-mark-manual>"owner": "researcher-a"</b>,`)}${L('', '  "customer": "…", "amount": "…"')}${L('', '}')}</pre>
              <span class="doc__pen pen" data-note="1">not B’s to read</span>
            </div>

            <div class="doc__block" data-block="2">
              <p class="doc__k">Handler</p>
              <pre class="doc__code">${L('doc__l--old', html`const invoice = await <b data-a="find" data-mark="hl" data-mark-ink="red" data-mark-manual>invoices.findById(id)</b>`)}${L('doc__l--new', html`const invoice = await session.account.invoices.find(id)`)}${L('', html`if (<b data-a="sess" data-mark="underline" data-mark-manual>!session</b>) return 401`)}${L('', 'return invoice')}</pre>
              <span class="doc__pen pen" data-note="2">any id. whose?</span>
              <span class="doc__pen doc__pen--fix pen" data-note="3">+ same check on /export and /search<br>+ a test with two accounts</span>
            </div>

            <div class="doc__block doc__block--last" data-block="3">
              <p class="doc__k">Cleanup</p>
              <p class="doc__clean"><b data-a="clean" data-mark="underline" data-mark-ink="blue" data-mark-manual>Test invoices deleted.</b> No other user’s data was accessed or retained.</p>
            </div>
          </div>
        </div>

        <div class="exhibit__meter label" aria-hidden="true">
          <span data-exhibit-count>01</span>
          <span class="exhibit__ticks">${STEPS.map(() => raw('<i></i>'))}</span>
          <span>05</span>
        </div>
      </div>
    </div>
  </section>`;
}

const CLIMB_NOTE = { first: 'First program', 50: 'Global Top 50', 15: 'Global Top 15' };

function climb() {
  return html`
  <section class="climb on-ink" data-climb aria-labelledby="climb-title">
    <div class="climb__pin">
      <div class="climb__flood" data-climb-flood aria-hidden="true"></div>
      <div class="climb__in wrap">
        <div class="climb__head">
          <p class="kicker climb__k">The climb <span aria-hidden="true">/</span> Bugcrowd, 2026</p>
          <span class="climb__cue label" aria-hidden="true">Choose a month</span>
        </div>
        <h2 class="vh" id="climb-title">From a first program in March to the global Top 15 in November</h2>
        <div class="climb__stage" aria-hidden="true">
          <p class="climb__month"><span data-climb-month>Nov</span></p>
          <p class="climb__rank"><span class="climb__top" data-climb-top>Top</span><b><span data-climb-n>15</span></b></p>
          <p class="climb__note"><span data-climb-note>Global Top 15</span></p>
        </div>
        <ol class="climb__rail" aria-hidden="true">
          ${MONTHS.map((x) => html`<li class="is-on" data-climb-cell data-month="${x.m}" data-rank="${x.rank || ''}" data-note="${CLIMB_NOTE[x.rank] || CLIMB_NOTE[x.kind] || 'Researching'}"><b>${x.rank || ''}</b><span>${x.m}</span></li>`)}
        </ol>
        <p class="climb__text">First program in March 2026. In Bugcrowd’s global Top 50 in June, July, September and October. In the global Top 15 in November.</p>
      </div>
    </div>
  </section>`;
}

function tally() {
  const rows = [
    { n: '5', l: 'Products live', s: 'each at its own domain', href: '/work', letter: 'C', label: 'Products' },
    { pre: 'Top', n: '15', l: 'Bugcrowd, worldwide', s: 'November 2026, after four months in the Top 50', href: '/security', letter: 'B', label: 'Security' },
    { n: '27', l: 'Verified credentials', s: 'every one links to its issuer', href: '/credentials', letter: 'E', label: 'Credentials' },
    { n: '5', l: 'Research papers', s: 'with figures you can operate', href: '/research/', letter: 'D', label: 'Research' }
  ];
  return html`
  <section class="tally wrap" aria-label="By the numbers">
    <ul class="tally__row" data-assemble>
      ${rows.map((r) => html`
      <li class="tally__cell">
        <a href="${r.href}" data-turn-letter="${r.letter}" data-turn-label="${r.label}">
          <p class="tally__n" data-ink>${r.pre ? html`<span class="tally__pre">${r.pre}</span>` : ''}<span data-count="${r.n}">${r.n}</span></p>
          <p class="tally__l">${r.l}</p>
          <p class="tally__s caption">${r.s}</p>
        </a>
      </li>`)}
    </ul>
  </section>`;
}

function spread() {
  return html`
  <section class="spread" data-spread aria-labelledby="spread-title">
    <div class="spread__pin">
      <header class="spread__head wrap">
        <div>
          <p class="kicker">Section C <span aria-hidden="true">/</span> Products</p>
          <h2 class="spread__title" id="spread-title" data-split="lines">Five products, each live <em class="em">at its own domain</em></h2>
        </div>
        <p class="spread__aside"><a class="jump" href="/work" data-turn-letter="C" data-turn-label="Products">All five stories ${arrow}</a></p>
      </header>
      <div class="spread__scroller" data-spread-scroller tabindex="0" role="group" aria-label="Product stories, scroll sideways">
        <ol class="spread__track" data-spread-track>
          ${products.map((p, i) => {
            const art = productArt[p.slug];
            return html`
          <li class="pcard pcard--${p.slug}" style="--tone: var(--${art.ink})" data-pcard>
            <a class="pcard__link" href="/work/${p.slug}/" data-turn-letter="${art.folio}" data-turn-label="${p.title}" data-cursor="Read" aria-label="${p.title}: ${p.label}. Read the story.">
              <div class="pcard__media">
                ${filmPlayer(p.slug, { mode: 'ambient', label: p.title })}
              </div>
              <div class="pcard__text">
                <p class="pcard__folio label"><span>${art.folio}</span><span>${p.type}</span></p>
                <h3 class="pcard__name pname pname--${p.slug}">${p.title}</h3>
                <p class="pcard__headline">${p.headline}</p>
                <p class="pcard__desc">${p.description}</p>
                <p class="pcard__go label"><span>Read the story</span>${arrow}</p>
              </div>
              <div class="pcard__over" aria-hidden="true">
                <p class="pcard__oname pname pname--${p.slug}">${p.title}</p>
                <p class="pcard__ohead">${p.headline}</p>
                <p class="pcard__ogo label"><span>Read the story</span>${arrow}</p>
              </div>
            </a>
            <span class="pcard__n" aria-hidden="true">${i + 1}<i>/5</i></span>
          </li>`; })}
        </ol>
      </div>
      <div class="spread__foot wrap label" aria-hidden="true">
        <span class="spread__hint spread__hint--fine">Keep scrolling</span>
        <span class="spread__hint spread__hint--touch">Swipe</span>
        <span class="spread__bar"><i data-spread-bar></i></span>
        <span data-spread-count>1 / 5</span>
      </div>
    </div>
  </section>`;
}

function rack() {
  return html`
  <section class="rack wrap" aria-labelledby="rack-title">
    <header class="rack__head">
      <div>
        <p class="kicker">Section D <span aria-hidden="true">/</span> Research</p>
        <h2 class="rack__title" id="rack-title" data-split="lines">Five long reads, <em class="em">with figures you can operate</em></h2>
      </div>
      <p><a class="jump" href="/research/" data-turn-letter="D" data-turn-label="Research">The research section ${arrow}</a></p>
    </header>
    <ol class="rack__row" data-assemble>
      ${papers.map((p) => {
        const art = paperArt[p.slug];
        return html`
      <li class="cover cover--${art.figure}" style="--spot: ${p.spot}">
        <a href="${art.path}" data-cursor="Open" data-plain data-tilt="5">
          <p class="cover__top label"><span>No. ${p.number}</span><span>${p.date}</span></p>
          <div class="cover__fig" data-wipe="up" data-wipe-flat>${paperFigure(art.figure)}</div>
          <h3 class="cover__title">${p.title}</h3>
          <p class="cover__deck">${p.deck}</p>
          <p class="cover__go label"><span>Read the paper</span>${arrow}</p>
        </a>
      </li>`; })}
    </ol>
  </section>`;
}

const CAPS = [
  { t: 'Security research', items: ['Authorization, IDOR/BOLA and access control', 'Authentication, OAuth 2.0 and OIDC flows', 'APIs, business logic, SSRF, XSS and unsafe rendering', 'Source-code review of exposed bundles and open components'] },
  { t: 'Product engineering', items: ['Frontends, APIs, auth and storage on Cloudflare', 'Five products live at their own domains', 'Security review as part of the design step, not after it', 'Web, Android and iOS surfaces'] },
  { t: 'Applied AI', items: ['Clex AI: one OpenAI-compatible endpoint across providers', 'Driped: deterministic parsing first, a model only for the hard cases', 'trgt: race notes generated from live session snapshots', 'Model output treated as untrusted input'] }
];

function profileStory() {
  return html`
  <section class="profile" aria-labelledby="profile-title">
    <div class="wrap">
      <p class="kicker">Profile</p>
      <h2 class="profile__title" id="profile-title" data-read>I started by building products. <em class="em">Security changed how I read them.</em></h2>
      <div class="profile__grid">
        <div class="profile__text prose" data-reveal data-slide="left">
          <p class="lede">For a few years I shipped things: a file workspace, a model gateway, a subscription tracker, a race-weekend app, a disposable mailbox. Each one taught me how software behaves once real people and real traffic arrive.</p>
          <p>That reading now runs backwards into what I build. Every feature gets the questions I would ask a target: who can call this, with which object, and what happens if the steps arrive out of order.</p>
        </div>
        <ul class="caps" data-assemble>
          ${CAPS.map((c) => html`
          <li class="caps__col">
            <h3 class="caps__t">${c.t}</h3>
            <ul>${c.items.map((x) => html`<li>${x}</li>`)}</ul>
          </li>`)}
        </ul>
      </div>

      <div class="rules">
        <p class="label rules__label">How I work</p>
        <ol class="rules__list" data-assemble>
          ${principles.map((p, i) => html`
          <li class="rules__item">
            <span class="rules__n" aria-hidden="true">${i + 1}</span>
            <h3 class="rules__t">${p.title}</h3>
            <p class="rules__p">${p.body}</p>
          </li>`)}
        </ol>
      </div>
    </div>
  </section>`;
}

function closing() {
  return html`
  <section class="closing" aria-labelledby="closing-title" data-closing>
    <canvas class="closing__dots" data-dots aria-hidden="true"></canvas>
    <div class="wrap">
      <p class="kicker">Closing note</p>
      <h2 class="closing__title" id="closing-title" data-split="lines">Building something that <em class="em" data-mark="hl" data-mark-delay="0.9">has to hold up?</em></h2>
      <div class="closing__grid">
        <p class="lede closing__p" data-reveal>I test systems the way I want mine tested: scoped, careful, and written up so the fix is obvious. I ship products too, so I know what a report costs the team that has to act on it.</p>
        <div class="closing__act" data-reveal>
          <a class="btn" href="/contact" data-turn-letter="F" data-turn-label="Contact">Write to me ${arrow}</a>
          <a class="btn btn--ghost" href="/security#method" data-turn-letter="B" data-turn-label="Security">Read the methodology</a>
        </div>
        <div class="closing__open" data-reveal data-slide="right">
          <p class="label">Open to</p>
          <ul>${profile.openTo.map((o) => html`<li>${o}</li>`)}</ul>
        </div>
      </div>
      <div class="closing__else">
        <p class="label">Elsewhere</p>
        ${socialTiles()}
      </div>
    </div>
  </section>`;
}

const WIRE = ['Global Top 15, November 2026', 'Global Top 50, October 2026', 'Global Top 50, September 2026', 'Global Top 50, July 2026', 'Global Top 50, June 2026', 'Five products live', '27 verified credentials', 'Five research papers', 'Researching since March 2026'];

function wire() {
  const run = WIRE.map((w) => html`<span>${w}</span><i></i>`);
  return html`
  <div class="wire-strip" data-wire-strip aria-hidden="true">
    <p class="wire-strip__track" data-wire-track>${run}${run}</p>
  </div>`;
}

function band() {
  const a = ['Security research', 'Product engineering', 'Applied AI'];
  const row = (words) => words.map((w) => html`<span>${w}</span><i></i>`);
  return html`
  <div class="band band--front" aria-hidden="true" data-band>
    <p class="band__row" data-band-row="1">${row(a)}${row(a)}${row(a)}</p>
    <p class="band__row band__row--b" data-band-row="-1">${row(['Read before you test', 'Prove the minimum', 'Leave it as you found it'])}${row(['Read before you test', 'Prove the minimum', 'Leave it as you found it'])}</p>
  </div>`;
}

export function frontPage(assets) {
  const body = html`
  ${titles()}
  <div class="stack-group">
    <div class="front-stack" data-stack>
      <div class="front wrap" data-front>
        ${nameplate()}
        ${lead()}
      </div>
      ${wire()}
    </div>
    ${climb()}
  </div>
  ${exhibit()}
  ${tally()}
  ${reel()}
  ${spread()}
  ${rack()}
  ${band()}
  ${profileStory()}
  ${closing()}`;

  return layout({ assets, id: 'front', path: '/', title: '', body });
}
