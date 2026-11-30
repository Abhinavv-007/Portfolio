import { raw } from '../html.js';

// Five covers, one per paper. Each is a single bold idea in ink and the
// paper's spot colour, drawn in SVG and moved by CSS, so it costs nothing
// until it is on screen (the client toggles .is-live).

// A barcode with a price on it: you, scanned.
const auction = `
<svg class="pfig pfig--auction" viewBox="0 0 320 200" role="img" aria-label="A barcode being scanned, priced in 110 milliseconds">
  <g class="pfig__code">${[[22, 10], [38, 4], [48, 14], [68, 4], [78, 8], [92, 18], [116, 4], [126, 10], [142, 4], [152, 16], [174, 6], [186, 4], [196, 12], [214, 4], [224, 18], [248, 6], [260, 4], [270, 12], [288, 10]].map(([x, w], i) => `<rect x="${x}" y="24" width="${w}" height="116" style="--i:${i}"/>`).join('')}</g>
  <rect class="pfig__scan" x="14" y="18" width="292" height="7"/>
  <text class="pfig__big" x="22" y="186">110<tspan class="pfig__unit" dx="6">ms</tspan></text>
  <g class="pfig__tag" transform="translate(240 160)"><rect x="-58" y="-19" width="116" height="38"/><text x="0" y="8" text-anchor="middle">SOLD</text></g>
</svg>`;

// A ballot goes into a glass box; what comes out is a tick and a receipt.
const ballot = `
<svg class="pfig pfig--ballot" viewBox="0 0 320 200" role="img" aria-label="A ballot dropping into a glass box and being counted">
  <rect class="pfig__box" x="70" y="74" width="180" height="108"/>
  <rect class="pfig__slot" x="118" y="68" width="84" height="12"/>
  <g class="pfig__pile"><rect x="92" y="150" width="136" height="9"/><rect x="92" y="136" width="136" height="9"/><rect x="92" y="122" width="136" height="9"/></g>
  <g class="pfig__slip"><rect x="126" y="6" width="68" height="50"/><path class="pfig__tick" d="M140 32l13 13 27-30" pathLength="1"/></g>
  <text class="pfig__hash" x="160" y="110" text-anchor="middle">9f2c·e41a</text>
</svg>`;

// Outcomes pile up into a bell; one of them is the one nobody planned for.
const risk = `
<svg class="pfig pfig--risk" viewBox="0 0 320 200" role="img" aria-label="Outcomes piling into a bell curve, with one far out in the tail">
  <g class="pfig__bars">${[[26, 14], [56, 34], [86, 72], [116, 118], [146, 150], [176, 118], [206, 72], [236, 34]].map(([x, h], i) => `<rect x="${x}" y="${178 - h}" width="24" height="${h}" style="--i:${i}"/>`).join('')}</g>
  <rect class="pfig__tail" x="278" y="92" width="24" height="86"/>
  <path class="pfig__base" d="M14 178h292"/>
  <circle class="pfig__ball" cx="290" cy="20" r="11"/>
  <text class="pfig__q" x="290" y="80" text-anchor="middle">?</text>
</svg>`;

// The same portrait twice: a print and a rendering that will not hold still.
const reality = `
<svg class="pfig pfig--reality" viewBox="0 0 320 200" role="img" aria-label="A portrait splitting into slices that will not line up">
  <defs>
    <pattern id="pf-dots" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><circle cx="4" cy="4" r="2.7"/></pattern>
    <clipPath id="pf-s1"><rect x="0" y="0" width="320" height="52"/></clipPath>
    <clipPath id="pf-s2"><rect x="0" y="52" width="320" height="44"/></clipPath>
    <clipPath id="pf-s3"><rect x="0" y="96" width="320" height="50"/></clipPath>
    <clipPath id="pf-s4"><rect x="0" y="146" width="320" height="54"/></clipPath>
    <g id="pf-head"><circle cx="160" cy="76" r="50"/><path d="M62 200c6-56 44-80 98-80s92 24 98 80z"/></g>
  </defs>
  <use href="#pf-head" class="pfig__real"/>
  <g class="pfig__slices">
    <g clip-path="url(#pf-s1)"><use href="#pf-head" class="pfig__syn" style="--d:-1"/></g>
    <g clip-path="url(#pf-s2)"><use href="#pf-head" class="pfig__syn" style="--d:1"/></g>
    <g clip-path="url(#pf-s3)"><use href="#pf-head" class="pfig__syn" style="--d:-0.6"/></g>
    <g clip-path="url(#pf-s4)"><use href="#pf-head" class="pfig__syn" style="--d:0.8"/></g>
  </g>
  <rect class="pfig__band" x="0" y="52" width="320" height="44"/>
</svg>`;

// A signature that somebody else's cursor is writing, stamped p.p.: signed on your behalf.
const proxy = `
<svg class="pfig pfig--proxy" viewBox="0 0 320 200" role="img" aria-label="A signature being written by a cursor and stamped p.p., signed on someone's behalf">
  <path class="pfig__rule" d="M24 150h272"/>
  <text class="pfig__x" x="24" y="142">×</text>
  <path class="pfig__sign" pathLength="1" d="M58 132c14-46 30-78 40-74 12 5-24 82-8 80 14-2 26-52 38-50 10 2-10 46 2 46 12 0 20-38 32-36 10 2-6 34 6 34 16 0 26-30 50-34 14-2 22 8 40 2"/>
  <path class="pfig__cursor" d="M0 0l0 34 9-8 7 15 7-3-7-15 12 0z"/>
  <g class="pfig__tag" transform="translate(250 54)"><rect x="-46" y="-22" width="92" height="44"/><text x="0" y="10" text-anchor="middle">p.p.</text></g>
</svg>`;

const FIGS = { auction, ballot, risk, reality, proxy };

export const paperFigure = (kind) => raw(FIGS[kind] || '');
