// Static build: renders every page from src/site, bundles the client code and
// the stylesheet, and copies static files. Output goes to dist/.
import { build } from 'esbuild';
import { cp, mkdir, rm, writeFile, readFile, readdir, stat } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.resolve(root, process.env.DIST || 'dist');
const dev = process.argv.includes('--dev');
const films = dev || process.argv.includes('--films');
const t0 = performance.now();

const FONTS = [
  ['@fontsource-variable/fraunces/files/fraunces-latin-full-normal.woff2', 'fraunces.woff2'],
  ['@fontsource-variable/fraunces/files/fraunces-latin-standard-italic.woff2', 'fraunces-italic.woff2'],
  ['@fontsource-variable/newsreader/files/newsreader-latin-wght-normal.woff2', 'newsreader.woff2'],
  ['@fontsource-variable/newsreader/files/newsreader-latin-wght-italic.woff2', 'newsreader-italic.woff2'],
  ['@fontsource-variable/archivo/files/archivo-latin-wdth-normal.woff2', 'archivo.woff2'],
  ['@fontsource-variable/archivo/files/archivo-latin-wdth-italic.woff2', 'archivo-italic.woff2'],
  ['@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-400-normal.woff2', 'plex-mono-400.woff2'],
  ['@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-600-normal.woff2', 'plex-mono-600.woff2'],
  ['@fontsource/nanum-pen-script/files/nanum-pen-script-latin-400-normal.woff2', 'pen.woff2']
];

await rm(dist, { recursive: true, force: true });
await mkdir(path.join(dist, 'fonts'), { recursive: true });

// 1. Static files and fonts.
if (existsSync(path.join(root, 'static'))) await cp(path.join(root, 'static'), dist, { recursive: true });
for (const [from, to] of FONTS) await cp(path.join(root, 'node_modules', from), path.join(dist, 'fonts', to));

// 2. Client bundles.
const shared = {
  bundle: true,
  minify: !dev,
  sourcemap: dev ? 'linked' : false,
  target: ['chrome111', 'safari16.4', 'firefox115'],
  logLevel: 'warning',
  metafile: true,
  absWorkingDir: root,
  define: { __DEV__: String(dev) }
};

const [js, boot, css] = await Promise.all([
  build({
    ...shared,
    entryPoints: { main: 'src/client/main.js' },
    format: 'esm',
    splitting: true,
    outdir: dist,
    entryNames: 'assets/[name].[hash]',
    chunkNames: 'assets/[name].[hash]'
  }),
  build({
    ...shared,
    entryPoints: { boot: 'src/client/boot.js' },
    format: 'iife',
    outdir: dist,
    entryNames: 'assets/[name].[hash]'
  }),
  build({
    ...shared,
    entryPoints: { site: 'src/styles/site.css' },
    outdir: dist,
    entryNames: 'assets/[name].[hash]',
    external: ['/fonts/*', '/media/*']
  })
]);

const outputOf = (result, entry) => {
  for (const [file, meta] of Object.entries(result.metafile.outputs)) {
    if (meta.entryPoint === entry) return '/' + path.relative(dist, path.join(root, file)).split(path.sep).join('/');
  }
  throw new Error(`No output for ${entry}`);
};

const assets = {
  css: outputOf(css, 'src/styles/site.css'),
  boot: outputOf(boot, 'src/client/boot.js'),
  main: outputOf(js, 'src/client/main.js'),
  dev
};

// Film compositions are development artefacts: built only when asked for.
if (films) {
  const [fjs, fcss] = await Promise.all([
    build({ ...shared, entryPoints: { reel: 'src/films/reel.js' }, format: 'esm', outdir: path.join(dist, '__film'), entryNames: '[name].[hash]', minify: false }),
    build({ ...shared, entryPoints: { reel: 'src/films/reel.css' }, outdir: path.join(dist, '__film'), entryNames: '[name].[hash]', external: ['/fonts/*', '/media/*'], minify: false })
  ]);
  assets.filmJs = outputOf(fjs, 'src/films/reel.js');
  assets.filmCss = outputOf(fcss, 'src/films/reel.css');
  const { filmPage, FILMS, CUTS } = await import(pathToFileURL(path.join(root, 'src/films/film-page.js')).href);
  for (const slug of Object.keys(FILMS)) {
    for (const cut of Object.keys(CUTS)) {
      const file = path.join(dist, '__film', slug, cut, 'index.html');
      await mkdir(path.dirname(file), { recursive: true });
      await writeFile(file, String(filmPage(assets, slug, cut)));
    }
  }
}

// 3. Pages.
const { routes } = await import(pathToFileURL(path.join(root, 'src/site/routes.js')).href);
const pages = routes(assets);
for (const page of pages) {
  const file = path.join(dist, page.file);
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, String(page.html));
}

// 4. Sitemap.
const site = 'https://abhnv.in';
const urls = pages.filter((p) => p.url && !p.noindex).map((p) => `  <url><loc>${site}${p.url}</loc></url>`);
await writeFile(path.join(dist, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`);

// 5. Report.
const sizeOf = async (rel) => (await stat(path.join(dist, rel))).size;
const kb = (n) => (n / 1024).toFixed(1) + ' kB';
const jsFiles = (await readdir(path.join(dist, 'assets'))).filter((f) => f.endsWith('.js'));
let jsTotal = 0;
for (const f of jsFiles) jsTotal += await sizeOf(path.join('assets', f));
console.log(`built ${pages.length} pages in ${Math.round(performance.now() - t0)} ms · css ${kb(await sizeOf(assets.css.slice(1)))} · js ${kb(jsTotal)} in ${jsFiles.length} files${dev ? ' · dev' : ''}`);
