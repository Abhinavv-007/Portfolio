import { frontPage } from './pages/front.js';
import { securityPage } from './pages/security.js';
import { workPage, storyPage } from './pages/work.js';
import { researchPage } from './pages/research.js';
import { credentialsPage } from './pages/credentials.js';
import { contactPage } from './pages/contact.js';
import { notFoundPage } from './pages/notfound.js';
import { products } from '../data/content.js';

// Every page the site prints. `file` is the path inside dist/, `url` is how
// the page is addressed in the browser (Cloudflare Pages serves page.html at
// /page and page/index.html at /page/).
export function routes(assets) {
  return [
    { file: 'index.html', url: '/', html: frontPage(assets) },
    { file: 'security.html', url: '/security', html: securityPage(assets) },
    { file: 'work.html', url: '/work', html: workPage(assets) },
    ...products.map((p, i) => ({ file: `work/${p.slug}/index.html`, url: `/work/${p.slug}/`, html: storyPage(assets, p, i) })),
    { file: 'research/index.html', url: '/research/', html: researchPage(assets) },
    { file: 'credentials.html', url: '/credentials', html: credentialsPage(assets) },
    { file: 'contact.html', url: '/contact', html: contactPage(assets) },
    { file: '404.html', url: null, html: notFoundPage(assets), noindex: true }
  ];
}
