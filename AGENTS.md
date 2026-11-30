# abhnv.in

Portfolio of Abhinav Raj, security researcher and product builder. Designed as
a printed newspaper that moves. Static site, no framework: pages are rendered
to HTML at build time, with GSAP and Lenis for motion.

## Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Rebuild on change and serve at http://127.0.0.1:4321 with live reload |
| `npm run build` | Production build into `dist/` |
| `npm run preview` | Serve `dist/` the way Cloudflare Pages would (clean URLs, `_headers`, `_redirects`, 404) |
| `npm run films` | Re-render the five product films (`-- clex wide` for one, `-- --sheet` for contact sheets only) |
| `npm run media` | Regenerate the paper texture and portrait crops from `media-src/` |
| `node scripts/brand.mjs` | Regenerate favicon, touch icon and the social card |
| `npm run qa` | Layout sweep: 12 pages at 9 viewports, plus every internal link (`-- --reduce` for reduced motion) |
| `node scripts/qa/controls.mjs` | 65 behaviour checks. Needs `npm run build`, then `CONTACT_STUB=ok PORT=4330 npm run preview` running |
| `node scripts/qa/perf.mjs` | Scroll frame pacing under CPU throttling (`--rate=6 --mobile`). Needs the dev server |
| `node scripts/papers.mjs` | Stamp the shared running head, desk bar and colophon into the five papers (`--check` to verify only) |
| `node scripts/qa/papers.mjs` | Paper sweep: five papers at four viewports, top to bottom (`--reduce`, `--night`, `p3` for one). Needs the dev server |
| `node scripts/qa/demos.mjs` | Runs every figure's demonstration and reports any that cannot find its controls. Needs the dev server |
| `node scripts/qa/figures.mjs p1` | Contact sheets of one paper's figures in `/tmp/abhnv-shots/sheets` (`p1 390 mobile`, `p1 1440 desk fig-a,fig-b`) |

Node 22.12 or newer. Chrome must be installed for the film, brand and QA scripts
(they drive it through `playwright-core`).

## Verify before finishing a change

1. `npm run build`
2. `npm run qa` and `npm run qa -- --reduce` must both print `no problems found`
   (view transitions cannot be screenshotted mid-flight; to look at one, pause
   its animations from a `pagereveal` listener and photograph the frozen frame)
3. `node scripts/qa/controls.mjs` must pass every check
4. After touching a paper or the press kit: `node scripts/papers.mjs --check`,
   then `node scripts/qa/papers.mjs` (also with `--reduce`) must print
   `no problems found` and `node scripts/qa/demos.mjs` must find every control

## Where things live

- `src/data/content.js` — every fact and sentence on the site (profile, Bugcrowd
  ranks, products, papers, certificates). Change it here and every page follows.
- `src/data/editorial.js` — section letters, folios, per-product colours and captions.
- `src/site/` — page templates as plain JS (`html` tagged template in `html.js`
  escapes by default). `routes.js` lists every page. `parts/figures.js` holds the
  five working models, `parts/paper-figure.js` the five research covers.
- `src/styles/` — one file per area, joined by `site.css`. Tokens in `tokens.css`.
- `src/client/` — `boot.js` runs before first paint; `main.js` wires the shared
  motion (`core/`) and lazy-loads one script per page (`pages/`) and one per
  working model (`figures/`).
- `src/client/core/cinema.js` + `styles/cinema.css` — the cinema layer on every
  page: film grain, decoding kickers and nav, letters that give under the
  pointer (`pressure`), section letters that ink in. The cursor lens lives in
  `core/cursor.js`. There is no scroll progress bar anywhere, on the site or in
  the papers, by decision: do not add one back.
- `src/site/parts/showreel.js` + `client/pages/front/showreel.js` + `styles/showreel.css`
  — the front-page reel: a pinned scene that grows a window in the headline into
  a screen and cuts the five films. Static stills without script or motion.
- `styles/films-cinema.css` — the product films staged: the story cold open
  (`client/pages/story-open.js`, the page's own player moved by a transform),
  the shelf print that lifts out of a strip on hover (`client/pages/work.js`),
  and the front-page card whose film fills it in the middle (`front/spread.js`).
- `styles/sheet.css` + `client/boot.js` + `core/turn.js` — the page turn. Where
  the browser has cross-document view transitions (Chrome, Edge, Safari 18.2+)
  a turn is a sheet sliding over the last page: sideways between sections in
  index order, upwards into a story and back down out of it. `layout.js` writes
  each page's place to `data-seq`, `boot.js` compares it with the page just
  left and sets `data-sheet="forward|back|in|out"` before the first frame, and
  the CSS does the rest on the compositor. Other browsers get the burn
  (`core/burn.js`). `TURN` in `boot.js` switches the burn back on everywhere.
- The same file draws the whip: `scroller.to()` (in `core/motion.js`) cuts any
  jump longer than 2.5 screens with a same-document view transition instead of
  scrolling through every pinned scene on the way.
- `core/press.js` — the ring of ink on every press, and the give under a held
  finger (`.is-pressed`, touch only).
- Do not give anything a `view-transition-name`. With a second named element,
  Chrome captures the outgoing page empty once it is scrolled past 16,384px,
  which the front page is.
- Hero entrances start 30% of the way through the sheet's slide (`landed()` in
  `core/turn.js`), so type lands on a page that is still arriving.
- GSAP `quickSetter` has no `scale` shorthand: set `scaleX` and `scaleY`.
- `src/films/` — the film compositions (`shots.js` markup, `reel.css`, `reel.js`
  timelines). Built only for rendering, never shipped.
- `static/` — copied to `dist/` as is: rendered films and images in `media/`,
  `_headers`, `_redirects`, `security.txt`, and the five research papers
  (`p1`–`p5`, `research/press`).
- The papers are a separate publication, The Build Journal, with their own
  type (Google Fonts) and their own press kit in `static/research/press/`:
  `press.css` (broadsheet layout, running head, colophon, entrances),
  `press-ui.css` (figure plates, controls, scroll stories, overlays),
  `press.js` (the engine) and `figkit.js` (builders for figures). Each paper
  adds `paper.css` and a few `figs-*.js`.
  - What the five share is stamped into each `index.html` by
    `scripts/papers.mjs` from `src/data/content.js`: the running head, the bar
    above the front page, the colophon (next paper, all five editions) and the
    `?v=` on every press asset. Edit it there, run the script, and bump
    `VERSION` in it when a press file changes (they are cached for a day).
  - Every figure is a plate (`.fig`) numbered by `press.js`. A figure with
    `data-demo` operates itself once when it scrolls into view, with a pointer
    the reader can take over from, and gets a "Watch it run" button. The steps
    are JSON on the element: `["click", "Label text"]`, `["click", "css:.sel", 2]`,
    `["set", "Slider label", 80]`, `["type", "Field label", "text"]`,
    `["wait", 900]`. Figures that test the reader (guess first, sort, time
    yourself) carry no demo on purpose. `data-kind` sets the label beside the
    figure number.
  - `<p class="gist"><b>In short</b>…</p>` opens every section. A worked
    example is `<div class="example"><span class="example-k">…</span><h4>…</h4>
    <ol>…</ol><p class="sum"><span>…</span><b>…</b></p>…</div>`. Numbers in a
    worked example must be derivable from the paper's own sources or figures.
  - Entrances hide only what `press.js` has marked `.rv`, under
    `.js:not(.calm)`, so anything a figure builds later is never left hidden.
  - `p5` (The Delegated Identity, November 2026): its Delegation Lab engine is
    `static/p5/lab-core.js`, which also runs in Node, and the numbers quoted in
    its section 15 come from that file's test suite, so re-run it and update
    the text if the suite changes.
- `functions/api/contact.js` — Cloudflare Pages Function behind the contact form.

## Conventions

- Motion always has a still equivalent. Anything hidden for an entrance is hidden
  by a rule scoped to `.js:not(.reduce):not(.failsafe)` in `styles/motion.css`,
  so it shows without JavaScript, with reduced motion, or if the script fails.
- Hide with `opacity`, not `visibility`, so links stay reachable by keyboard.
- Pinned scenes (`.climb`, `.exhibit`, `.spread`) are plain stacked sections in
  CSS; the page script adds `.is-pinned` to turn them into scroll scenes.
- Emphasis uses `data-mark="hl|underline|strike"` (see `core/marks.js`).
- Low-power devices (`tier-low`, or `?tier=low`) skip smooth scrolling, the
  WebGL portrait, the sparks in the burn, and every blur (the sheet's depth of
  field, the whip, the focus pull on reveals; the last is desks only).
- Scroll choreography is declarative: `data-assemble` on a group (children fly
  in from their own side and square up), `data-slide="left|right"` on a block.
  Both live in `core/fx.js`.
- The stylesheet is global and the film pages load it too. `data-split` is a
  reveal hook, `.lens` is a story section, `.reel*` belongs to the films: grep
  `src/` before naming anything new.
- British spelling in copy. No em dashes.
- New dependencies: pin an exact version published at least a week ago.

## Deploying (Cloudflare Pages)

- Build command `npm run build`, output directory `dist`, Node 22.
- `functions/` at the repository root is picked up automatically.
- Set `RESEND_API_KEY` (and optionally `CONTACT_TO_EMAIL`, `CONTACT_FROM_EMAIL`)
  as environment variables. Without the key the form answers with a friendly
  error and offers the message as a prefilled email instead.
- `static/.well-known/security.txt` has an `Expires` line to refresh before
  September 2027.
