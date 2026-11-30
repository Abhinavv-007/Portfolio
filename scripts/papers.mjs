// The five research papers are hand-written HTML in static/p1 to static/p5.
// What they share is stamped in from here, so it is written once: the
// running head, the bar above the front page, the colophon with the next
// paper and all five editions, and the version on every press asset.
//   node scripts/papers.mjs            stamp all five
//   node scripts/papers.mjs --check    exit 1 if a paper is out of date
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { papers } from '../src/data/content.js';
import { paperArt } from '../src/data/editorial.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const VERSION = 6;
// The spot colours as they print on the dark colophon.
const ON_INK = { 1: '#ff6146', 2: '#7894ff', 3: '#ff9a3d', 4: '#f05bb0', 5: '#a98cff' };
const check = process.argv.includes('--check');

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const arrowLeft = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>';
const arrowOut = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17L17 7M9 7h8v8"/></svg>';
const arrowRight = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h16M14 6l6 6-6 6"/></svg>';

function runhead(p) {
  return `<header class="runhead" aria-label="Running head" data-title="${esc(p.title)}">
    <a class="runhead-flag" href="/research/" aria-label="The Build Journal: all five papers">The Build Journal</a>
    <div class="runhead-mid"><span class="runhead-no">No. ${p.number}</span><span class="runhead-sec"></span></div>
    <nav class="runhead-tools" aria-label="Reading tools"></nav>
  </header>`;
}

function deskbar(p) {
  return `<nav class="deskbar" aria-label="The supplement">
      <a href="/research/">${arrowLeft}All five papers</a>
      <span>Research Supplement &middot; No. ${p.number} of ${papers.length}</span>
      <a href="/">abhnv.in${arrowOut}</a>
    </nav>`;
}

function colophon(p) {
  const next = papers[p.number % papers.length];
  const nextPath = paperArt[next.slug].path;
  const year = p.date.split(' ').pop();
  return `<footer class="colophon">
    <div class="colophon-in">
      <a class="colophon-next" href="${nextPath}" style="--c:${ON_INK[next.number]}">
        <span class="cn-k"><b>No. ${next.number}</b>${next.number === 1 ? 'Start again at the first paper' : 'Read next'} &middot; ${next.date}</span>
        <span class="cn-t"><span>${esc(next.title)}</span></span>
        <span class="cn-d">${esc(next.deck)}.</span>
        <span class="cn-go" aria-hidden="true">${arrowRight}</span>
      </a>
      <nav class="colophon-eds" aria-label="All five papers">
        <h2>The supplement, complete</h2>
        <ol>
${papers.map((q) => `          <li style="--c:${ON_INK[q.number]}"><a href="${paperArt[q.slug].path}"${q.number === p.number ? ' aria-current="page"' : ''}><small>No. ${q.number}</small><b>${esc(q.title)}</b><span>${q.date}</span></a></li>`).join('\n')}
        </ol>
      </nav>
      <div class="colophon-base">
        <div><p class="flag-sm">The Build Journal</p><p class="cb-note">Research Supplement No. ${p.number}, ${p.date}. Written, designed and built by Abhinav Raj, security researcher and product builder.</p></div>
        <ul class="cb-links"><li><a href="/research/">All research</a></li><li><a href="/security">Security research</a></li><li><a href="/work">Products</a></li><li><a href="/contact">Write to the author</a></li><li><a href="#references">Sources</a></li></ul>
        <p class="cb-foot"><span>&copy; ${year} Abhinav Raj</span><a href="#top" data-top>Back to the top</a></p>
      </div>
    </div>
  </footer>`;
}

let stale = 0;
for (const p of papers) {
  const dir = paperArt[p.slug].path.replace(/\//g, '');
  const file = path.join(root, 'static', dir, 'index.html');
  const before = await readFile(file, 'utf8');
  let html = before;

  html = html.replace(/<body class="(ed-[a-z]+)"(?: id="top")?>/, '<body class="$1" id="top">');
  html = html.replace(/<header class="runhead"[\s\S]*?<\/header>/, runhead(p));
  html = html.replace(/(<div class="desk">)\s*(?:<nav class="deskbar"[\s\S]*?<\/nav>\s*)?/, `$1\n    ${deskbar(p)}\n    `);
  html = html.replace(/\s*<h3>More from the supplement<\/h3>\s*<nav class="more-papers"[\s\S]*?<\/nav>/, '');
  html = html.replace(/<footer class="colophon">[\s\S]*?<\/footer>/, colophon(p));
  html = html.replace(
    /(\/research\/press\/(?:press|press-ui|figkit)\.(?:css|js)|\/research\/press\/katex\/katex\.min\.js|\/p\d\/[a-z-]+\.(?:css|js))(?:\?v=\d+)?/g,
    `$1?v=${VERSION}`
  );

  if (html === before) continue;
  stale++;
  if (check) console.log(`out of date: static/${dir}/index.html`);
  else { await writeFile(file, html); console.log(`stamped static/${dir}/index.html`); }
}
if (check && stale) process.exit(1);
if (!stale) console.log('papers are up to date');
