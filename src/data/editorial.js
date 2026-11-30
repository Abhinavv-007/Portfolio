/*
  The newspaper's own furniture: sections, folios, inks and the lines written
  for this edition. Facts live in content.js; this file only arranges them.
*/

export const site = {
  url: 'https://abhnv.in',
  name: 'Abhinav Raj',
  title: 'Abhinav Raj · Security researcher and product builder',
  description: 'Security researcher and product builder. Researching on Bugcrowd since March 2026: global Top 50 in June, July, September and October, global Top 20 in November 2026. Builder of Clex, Clex AI, Driped, trgt and Modih Mail.',
  motto: ['Read before you test.', 'Prove the minimum.', 'Leave it as you found it.']
};

export const sections = [
  { id: 'front', letter: 'A', label: 'Front page', href: '/', note: 'The lead story, and everything inside' },
  { id: 'security', letter: 'B', label: 'Security', href: '/security', note: 'What I look for and how I test' },
  { id: 'work', letter: 'C', label: 'Products', href: '/work', note: 'Five live products, five stories' },
  { id: 'research', letter: 'D', label: 'Research', href: '/research/', note: 'Five long reads you can operate' },
  { id: 'credentials', letter: 'E', label: 'Credentials', href: '/credentials', note: 'Skills and 27 verified certificates' },
  { id: 'contact', letter: 'F', label: 'Contact', href: '/contact', note: 'Write to me' }
];

export const sectionById = Object.fromEntries(sections.map((s) => [s.id, s]));

// Per-product art direction. `ink` names a CSS custom property.
export const productArt = {
  clex: {
    ink: 'clex', folio: 'C2', domain: 'clex.in',
    quote: 'The route picker became the product.',
    film: { caption: 'A file is dropped, prepared on the device and sent straight to another person. The server column stays empty.' },
    figure: { title: 'Pick a route. Watch where the bytes go.' }
  },
  'clex-ai': {
    ink: 'clex-ai', folio: 'C3', domain: 'ai.clex.in',
    quote: 'Infrastructure disguised as a base URL.',
    film: { caption: 'One line changes. The same request shape reaches a different provider and streams back untouched.' },
    figure: { title: 'Same request. Choose who answers.' }
  },
  driped: {
    ink: 'driped', folio: 'C4', domain: 'driped.in',
    quote: 'The privacy line is drawn at what content leaves the device, not at where the model runs.',
    film: { caption: 'Receipts are read where they already live. Merchant, amount and cycle come out; the bank never comes in.' },
    figure: { title: 'Feed the receipts through.' }
  },
  trgt: {
    ink: 'trgt', folio: 'C5', domain: 'trgt.in',
    quote: 'The client shows a countdown; the client does not decide.',
    film: { caption: 'A podium is picked, the lights go out, and the server stops listening. Late requests bounce.' },
    figure: { title: 'Lock a podium before the lights go out.' }
  },
  'modih-mail': {
    ink: 'modih', folio: 'C6', domain: 'modih.in',
    quote: 'Disposable does not have to mean careless.',
    film: { caption: 'An inbox appears, a message lands, the code is pulled out first, and everything expires on schedule.' },
    figure: { title: 'Open an inbox. Let it expire.' }
  }
};

export const paperArt = {
  'data-for-sale': { folio: 'D2', path: '/p1/', figure: 'auction', fact: 'Sixteen figures you can operate' },
  'glass-ballot': { folio: 'D3', path: '/p2/', figure: 'ballot', fact: 'A live board of sealed commitments, verified in your browser', extra: { label: 'Vote in the booth', href: 'https://vote.driped.in/e/reader-ledger-2026' } },
  'risk-uncertainty-decision-making': { folio: 'D4', path: '/p3/', figure: 'risk', fact: '41 equations, explained and proved' },
  'outsourced-reality': { folio: 'D5', path: '/p4/', figure: 'reality', fact: 'Provenance, watermarking and the liar’s dividend' },
  'delegated-identity': { folio: 'D6', path: '/p5/', figure: 'proxy', fact: 'Seven proofs and a lab that signs real receipts' }
};
