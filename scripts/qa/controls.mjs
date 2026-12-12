// Exercises every control on the site and checks that it does what it says.
//   node scripts/qa/controls.mjs      (expects a server with CONTACT_STUB=ok on BASE)
import { chromium } from 'playwright-core';

const base = process.env.BASE || 'http://127.0.0.1:4330';
const results = [];
const check = (name, ok, detail = '') => { results.push({ name, ok, detail }); console.log(`${ok ? 'pass' : 'FAIL'}  ${name}${detail ? '  · ' + detail : ''}`); };

const browser = await chromium.launch({ channel: 'chrome' });
const desktop = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const phone = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
const calm = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
await desktop.grantPermissions(['clipboard-read', 'clipboard-write']);

const open = async (ctx, url, wait = 2200) => { const p = await ctx.newPage(); p.errors = []; p.on('pageerror', (e) => p.errors.push(e.message)); await p.goto(base + url, { waitUntil: 'load' }); await p.waitForTimeout(wait); return p; };

// ---- Front page
{
  const p = await open(desktop, '/', 300);
  check('titles: play on a first visit', await p.evaluate(() => document.documentElement.classList.contains('is-intro')));
  await p.keyboard.press('Space');
  await p.waitForTimeout(2600);
  check('titles: any key skips, and they are gone afterwards', await p.evaluate(() => !document.documentElement.classList.contains('is-intro') && !document.querySelector('[data-titles]')));
  await p.reload({ waitUntil: 'load' });
  await p.waitForTimeout(600);
  check('titles: do not replay within the session', await p.evaluate(() => !document.documentElement.classList.contains('is-intro')));
  await p.waitForTimeout(3200);
  check('portrait: halftone plate is live', await p.evaluate(() => document.querySelector('[data-halftone]').classList.contains('is-live')));
  await p.click('.lead__jump a');
  await p.waitForURL('**/security', { timeout: 6000 });
  check('jump line: page turn lands on the security desk', new URL(p.url()).pathname === '/security');
  await p.waitForTimeout(1800);
  check('page turn: sheet has cleared after arriving', await p.evaluate(() => !document.documentElement.classList.contains('is-arriving') && getComputedStyle(document.querySelector('[data-turn]')).visibility === 'hidden'));
  await p.goBack();
  await p.waitForTimeout(1200);
  check('back button: returns with no sheet left down', await p.evaluate(() => getComputedStyle(document.querySelector('[data-turn]')).visibility === 'hidden' && location.pathname === '/'));
  check('front page: no script errors', p.errors.length === 0, p.errors[0] || '');
  await p.close();
}

// ---- Pinned scenes
{
  const p = await open(desktop, '/?notitles', 3200);
  const climb = await p.evaluate(() => { const c = document.querySelector('[data-climb]'); return { top: c.offsetTop, h: c.offsetHeight }; });
  await p.evaluate((y) => window.scrollTo(0, y), climb.top + 60);
  await p.waitForTimeout(1200);
  const first = await p.evaluate(() => document.querySelector('[data-climb-month]').textContent);
  await p.evaluate((y) => window.scrollTo(0, y), climb.top + climb.h - 950);
  await p.waitForTimeout(1600);
  const last = await p.evaluate(() => [document.querySelector('[data-climb-month]').textContent, document.querySelector('[data-climb-n]').textContent].join(' '));
  check('the climb: scroll steps from March to the Top 15', first === 'Mar' && last === 'Nov 15', `${first} → ${last}`);
  await p.locator('[data-month="Jun"] button').press('Enter');
  await p.waitForTimeout(1700);
  check('the climb: keyboard selection returns to June and its rank', await p.evaluate(() =>
    document.querySelector('[data-climb-month]').textContent === 'Jun' &&
    document.querySelector('[data-climb-n]').textContent === '50' &&
    document.querySelector('.climb__rail [aria-current="step"]').parentElement.dataset.month === 'Jun'));
  await p.keyboard.press('ArrowRight');
  await p.waitForTimeout(1500);
  check('the climb: the arrow key moves focus and the active month together', await p.evaluate(() =>
    document.activeElement.matches('[data-month="Jul"] button[aria-current="step"]') &&
    document.querySelector('[data-climb-month]').textContent === 'Jul'));
  const ex = await p.evaluate(() => { const c = document.querySelector('[data-exhibit]'); return { top: c.offsetTop, h: c.offsetHeight }; });
  await p.evaluate((y) => window.scrollTo(0, y), ex.top + ex.h - 905);
  await p.waitForTimeout(1600);
  check('exhibit: ends on step 05 with the status flipped to Fixed', await p.evaluate(() => document.querySelector('[data-exhibit-count]').textContent === '05' && document.querySelector('[data-status]').textContent === 'Fixed'));
  await p.evaluate(() => {
    const reel = document.querySelector('[data-reel]');
    window.scrollTo(0, reel.offsetTop + (reel.offsetHeight - innerHeight) * 0.22);
  });
  await p.waitForTimeout(1600);
  check('showreel: the wide film plays with the still cleared', await p.evaluate(() => {
    const clip = document.querySelector('[data-reel-clip].is-on');
    const v = clip.querySelector('video');
    return !v.paused && v.currentTime > 0 && v.videoWidth === 2560 && v.videoHeight === 1440 &&
      getComputedStyle(clip.querySelector('.showreel__poster')).opacity === '0';
  }));
  const sp = await p.evaluate(() => { const c = document.querySelector('[data-spread]'); return { top: c.offsetTop, h: c.offsetHeight }; });
  await p.evaluate((y) => window.scrollTo(0, y), sp.top + sp.h - 905);
  await p.waitForTimeout(1600);
  check('products spread: page scroll carries the sheet to card 5', await p.evaluate(() => document.querySelector('[data-spread-count]').textContent.trim() === '5 / 5'));
  check('products spread: only the card in front plays, clear of the 3D tilt', await p.evaluate(() => {
    const playing = [...document.querySelectorAll('[data-pcard] video')].filter((v) => !v.paused);
    const active = document.querySelector('[data-pcard].is-active');
    return playing.length === 1 && active.contains(playing[0]) && playing[0].videoWidth === 2560 &&
      getComputedStyle(active).transform === 'none';
  }));
  await p.setViewportSize({ width: 390, height: 844 });
  await p.waitForTimeout(700);
  check('products spread: narrowing the window restores the swipe row', await p.evaluate(() =>
    getComputedStyle(document.querySelector('[data-spread-scroller]')).overflowX === 'auto' &&
    !document.querySelector('[data-spread]').classList.contains('is-pinned') &&
    [...document.querySelectorAll('[data-pcard] .film')].every((film) => !film.style.transform)));
  await p.setViewportSize({ width: 1440, height: 900 });
  await p.waitForTimeout(700);
  check('products spread: widening the window pins the row again', await p.evaluate(() =>
    document.querySelector('[data-spread]').classList.contains('is-pinned')) && !p.errors.length);
  await p.close();
}

// ---- Phone: index sheet, swipe row
{
  const p = await open(phone, '/?notitles', 2600);
  await p.tap('[data-menu-open]');
  await p.waitForTimeout(900);
  check('phone: Sections button opens the index sheet', await p.evaluate(() => !document.querySelector('[data-menu]').hidden && document.querySelector('[data-menu-open]').getAttribute('aria-expanded') === 'true'));
  check('phone: focus moves into the sheet', await p.evaluate(() => document.querySelector('[data-menu]').contains(document.activeElement)));
  await p.keyboard.press('Escape');
  await p.waitForTimeout(900);
  check('phone: Escape closes it and scrolling is restored', await p.evaluate(() => document.querySelector('[data-menu]').hidden && document.body.style.overflow === ''));
  await p.tap('[data-menu-open]');
  await p.waitForTimeout(800);
  const row = await p.locator('.index__list a[href="/work"]').boundingBox();
  const tap = { x: Math.round(row.x + row.width * 0.3), y: Math.round(row.y + row.height * 0.6) };
  await p.touchscreen.tap(tap.x, tap.y);
  await p.waitForURL('**/work', { timeout: 6000 });
  check('phone: an index link turns to its section', new URL(p.url()).pathname === '/work');
  check('phone: the burn starts where the row was tapped', await p.evaluate(({ x, y }) =>
    window.__turn?.letter === 'C' && Math.abs(window.__turn.x * innerWidth - x) < 2 &&
    Math.abs(window.__turn.y * innerHeight - y) < 2, tap));
  await p.goto(base + '/?notitles', { waitUntil: 'load' });
  await p.waitForTimeout(2000);
  await p.evaluate(() => window.scrollTo(0, document.querySelector('[data-climb]').offsetTop + 100));
  await p.waitForTimeout(700);
  await p.tap('[data-month="Sep"] button');
  await p.waitForTimeout(1600);
  check('phone: tapping September selects its place in the climb', await p.evaluate(() =>
    document.querySelector('[data-climb-month]').textContent === 'Sep' &&
    document.querySelector('[data-month="Sep"] button').getAttribute('aria-current') === 'step'));
  check('phone: products row is a native swipe row with snap', await p.evaluate(() => { const s = document.querySelector('[data-spread-scroller]'); return getComputedStyle(s).overflowX === 'auto' && s.scrollWidth > s.clientWidth && !document.querySelector('[data-spread]').classList.contains('is-pinned'); }));
  await p.evaluate(() => document.querySelector('[data-spread]').scrollIntoView());
  await p.waitForTimeout(1400);
  check('phone: the active product plays the portrait cut', await p.evaluate(() => {
    const v = document.querySelector('[data-pcard].is-active video');
    return !v.paused && v.currentTime > 0 && v.videoWidth === 1296 && v.videoHeight === 1620;
  }));
  await p.evaluate(() => { const s = document.querySelector('[data-spread-scroller]'); s.scrollLeft = s.scrollWidth; });
  await p.waitForTimeout(700);
  check('phone: swiping to the end reaches card 5', await p.evaluate(() => document.querySelector('[data-spread-count]').textContent.trim() === '5 / 5'));
  check('phone: no sideways page scroll', await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await p.close();
}

// ---- Security desk
{
  const p = await open(desktop, '/security');
  await p.click('#area-btn-oauth');
  await p.waitForTimeout(700);
  check('research areas: choosing one shows its reading and hides the rest', await p.evaluate(() => !document.getElementById('area-oauth').hidden && [...document.querySelectorAll('[data-area-panel]')].filter((x) => !x.hidden).length === 1));
  await p.keyboard.press('ArrowDown');
  await p.waitForTimeout(500);
  check('research areas: arrow keys move the choice', await p.evaluate(() => !document.getElementById('area-api').hidden));
  await p.click('.sfront__jumps a[href="#disclosure"]');
  await p.waitForTimeout(1800);
  const jump = await p.evaluate(() => Math.round(document.getElementById('disclosure').getBoundingClientRect().top));
  check('in-page jump: scrolls to Disclosure', jump < 200 && jump > -50, `top at ${jump}px`);
  await p.close();
  const m = await open(phone, '/security');
  await m.tap('#area-btn-ssrf');
  await m.waitForTimeout(900);
  check('phone: research areas work as an accordion', await m.evaluate(() => !document.getElementById('area-ssrf').hidden && document.getElementById('area-btn-ssrf').getAttribute('aria-expanded') === 'true'));
  await m.close();
}

// ---- Product stories: the five working models
{
  let p = await open(desktop, '/work/clex/');
  await p.locator('[data-fig]').scrollIntoViewIfNeeded();
  await p.waitForTimeout(3200);
  await p.click('[data-lane="relay"]');
  await p.click('[data-route-send]');
  await p.waitForTimeout(3200);
  check('Clex model: sending by relay delivers and writes a Chain row', await p.evaluate(() => document.querySelector('.route').classList.contains('is-done') && document.querySelector('[data-chain] tr').children[3].textContent === 'relay'));
  const film = p.locator('.story__film [data-film]');
  await film.scrollIntoViewIfNeeded();
  await p.waitForTimeout(1500);
  const playing = await p.evaluate(() => !document.querySelector('.story__film video').paused);
  await p.click('.story__film .film__btn');
  await p.waitForTimeout(400);
  check('film: plays in view and the button pauses it', playing && await p.evaluate(() => document.querySelector('.story__film video').paused));
  await p.evaluate(() => { const s = document.querySelector('[data-film-seek]'); s.value = '500'; s.dispatchEvent(new Event('input')); s.dispatchEvent(new Event('change')); });
  await p.waitForTimeout(500);
  check('film: the scrub bar seeks', await p.evaluate(() => { const v = document.querySelector('.story__film video'); return Math.abs(v.currentTime - v.duration / 2) < 0.6; }));
  await p.close();

  p = await open(desktop, '/work/clex-ai/');
  await p.locator('[data-fig]').scrollIntoViewIfNeeded();
  await p.waitForTimeout(3000);
  await p.click('[data-prov="gemini"]');
  await p.click('[data-gate-send]');
  await p.waitForTimeout(2800);
  check('Clex AI model: provider changes, request shape does not, reply streams', await p.evaluate(() => document.querySelector('[data-gate-model]').textContent.includes('google/gemini') && document.querySelector('[data-gate-out]').textContent.endsWith('untouched.')));
  await p.close();

  p = await open(desktop, '/work/driped/');
  await p.locator('[data-fig]').scrollIntoViewIfNeeded();
  await p.waitForTimeout(6000);
  await p.click('[data-drip-run]');
  await p.waitForTimeout(5200);
  check('Driped model: scan finds four subscriptions and ignores the promotion', await p.evaluate(() => [...document.querySelectorAll('[data-drip-rows] tr')].filter((r) => getComputedStyle(r).visibility !== 'hidden').length === 4 && /Four subscriptions/.test(document.querySelector('[data-fig-status]').textContent)));
  await p.close();

  p = await open(desktop, '/work/trgt/');
  await p.locator('[data-fig]').scrollIntoViewIfNeeded();
  await p.waitForTimeout(800);
  for (const d of ['Vega', 'Marin', 'Sato']) await p.click(`[data-driver="${d}"]`);
  await p.click('[data-grid-start]');
  await p.waitForTimeout(1500);
  await p.click('[data-grid-lock]');
  await p.waitForTimeout(300);
  check('trgt model: a lock before the start is accepted on server time', await p.evaluate(() => /201 accepted/.test(document.querySelector('[data-wire]').textContent)));
  await p.waitForTimeout(9200);
  await p.click('[data-grid-start]');
  for (const d of ['Okafor', 'Lindqvist', 'Vega']) await p.click(`[data-driver="${d}"]`);
  await p.click('[data-grid-start]');
  await p.waitForTimeout(800);
  await p.click('[data-grid-freeze]');
  await p.waitForTimeout(9800);
  const frozen = await p.evaluate(() => [document.querySelector('[data-clock-you]').textContent, document.querySelector('[data-clock-srv]').textContent]);
  await p.click('[data-grid-lock]');
  await p.waitForTimeout(600);
  check('trgt model: freezing your clock does not stop the server; a late lock gets 409', frozen[0] !== '0:00' && frozen[1] === '0:00' && await p.evaluate(() => /409 locked/.test(document.querySelector('[data-wire]').textContent) && !document.querySelector('[data-grid-stamp]').hidden), frozen.join(' vs '));
  await p.close();

  p = await open(desktop, '/work/modih-mail/');
  await p.locator('[data-fig]').scrollIntoViewIfNeeded();
  await p.waitForTimeout(800);
  const before = await p.evaluate(() => document.querySelector('[data-post-addr]').textContent);
  await p.click('[data-post-new]');
  await p.waitForTimeout(900);
  const after = await p.evaluate(() => document.querySelector('[data-post-addr]').textContent);
  await p.click('[data-post-send]');
  await p.waitForTimeout(1600);
  await p.click('[data-post-copy]');
  await p.waitForTimeout(300);
  const clip = await p.evaluate(() => navigator.clipboard.readText().catch(() => ''));
  check('Modih model: new inbox, test message, code copied', /@modih\.in$/.test(after) && !(await p.evaluate(() => document.querySelector('[data-post-msg]').hidden)) && /^\d{6}$/.test(clip), `${before} → ${after}, clipboard ${clip}`);
  await p.waitForTimeout(30500);
  check('Modih model: the inbox expires on schedule', await p.evaluate(() => !document.querySelector('[data-post-gone]').hidden && document.querySelector('[data-post-ttl]').textContent === '0:00'));
  await p.click('.turnover__a--next');
  await p.waitForURL('**/work/clex/', { timeout: 6000 });
  check('story: Next story wraps round to the first', true);
  await p.close();
}

// ---- Credentials
{
  const p = await open(desktop, '/credentials');
  await p.click('[data-filter="cryptography"]');
  await p.waitForTimeout(700);
  const n = await p.evaluate(() => [...document.querySelectorAll('[data-cert]')].filter((r) => !r.hidden).length);
  check('register: the Cryptography filter leaves two certificates', n === 2 && await p.evaluate(() => document.querySelector('[data-register-count]').textContent === '2 of 27'), `${n} shown`);
  await p.click('[data-filter=""]');
  await p.waitForTimeout(500);
  check('register: All restores 27', await p.evaluate(() => [...document.querySelectorAll('[data-cert]')].filter((r) => !r.hidden).length === 27));
  check('social tiles: five, each opening its profile in a new tab', await p.evaluate(() => { const a = [...document.querySelectorAll('footer .colophon__cols a[target="_blank"] .ico')]; return a.length === 5; }));
  check('register: every row opens its issuer in a new tab', await p.evaluate(() => [...document.querySelectorAll('[data-cert] a')].every((a) => a.target === '_blank' && /^https:\/\//.test(a.href) && a.rel.includes('noopener'))));
  await p.close();
}

// ---- Contact
{
  const p = await open(desktop, '/contact');
  await p.click('[data-copy]');
  await p.waitForTimeout(300);
  check('contact: five social tiles, each with its mark and handle', await p.evaluate(() => { const t = [...document.querySelectorAll('.socials .social')]; return t.length === 5 && t.every((a) => a.target === '_blank' && a.querySelectorAll('svg').length >= 2 && a.querySelector('.social__handle').textContent.length > 1); }));
  check('contact: Copy the address copies it', (await p.evaluate(() => navigator.clipboard.readText().catch(() => ''))) === 'abhnv@abhnv.in');
  await p.locator('.reasons').scrollIntoViewIfNeeded();
  await p.waitForTimeout(1200);
  await p.click('[data-topic="vulnerability-report"]');
  await p.waitForTimeout(1600);
  check('contact: a reason card preselects its topic', await p.evaluate(() => document.querySelector('input[name="topic"]:checked').value === 'vulnerability-report'));
  await p.click('[data-submit]');
  await p.waitForTimeout(300);
  check('contact: empty form is stopped with inline errors and focus on the first', await p.evaluate(() => document.querySelector('[data-err="name"]').textContent.length > 0 && document.activeElement.id === 'f-name' && !document.querySelector('[data-form]').hidden));
  await p.fill('#f-name', 'Test Reader');
  await p.fill('#f-email', 'not-an-email');
  await p.fill('#f-message', 'A short message to check the form sends properly.');
  await p.click('[data-submit]');
  await p.waitForTimeout(300);
  check('contact: a bad email is caught', await p.evaluate(() => /does not look right/.test(document.querySelector('[data-err="email"]').textContent)));
  await p.fill('#f-email', 'reader@example.com');
  check('contact: the counter tracks the message', await p.evaluate(() => document.querySelector('[data-count-chars]').textContent === '49 / 4000'));
  await p.click('[data-submit]');
  await p.waitForTimeout(3600);
  check('contact: sends, the sheet flies out, then says Message sent', await p.evaluate(() => !document.querySelector('[data-done]').hidden && document.querySelector('[data-form]').hidden && /Message\s+sent/.test(document.querySelector('.coupon__thanks').textContent) && document.activeElement === document.querySelector('[data-done]')));
  await p.click('[data-again]');
  await p.waitForTimeout(300);
  check('contact: Write another brings back an empty form', await p.evaluate(() => !document.querySelector('[data-form]').hidden && document.getElementById('f-name').value === ''));
  await p.close();

  // What the reader sees when the mail provider is not configured.
  const q = await desktop.newPage();
  await q.route('**/api/contact', (r) => r.fulfill({ status: 503, contentType: 'application/json', body: JSON.stringify({ ok: false, error: 'The form is not available right now. Email abhnv@abhnv.in directly.' }) }));
  await q.goto(base + '/contact', { waitUntil: 'load' });
  await q.waitForTimeout(1800);
  await q.fill('#f-name', 'Test Reader'); await q.fill('#f-email', 'reader@example.com'); await q.fill('#f-message', 'A short message to check the fallback.');
  await q.click('[data-submit]');
  await q.waitForTimeout(700);
  check('contact: on failure the message is kept and offered as an email', await q.evaluate(() => { const a = document.querySelector('[data-form-status] a'); return !!a && a.href.startsWith('mailto:abhnv@abhnv.in') && a.href.includes('fallback') && document.getElementById('f-message').value.length > 0; }));
  await q.close();
}

// ---- Reduced motion
// ---- Page turns, long jumps and presses
{
  const p = await open(desktop, '/?notitles');
  const turned = () => p.evaluate(() => window.__sheet?.dir || window.__turn?.letter || 'plain');
  const settled = () => p.evaluate(() => !document.documentElement.hasAttribute('data-sheet') && !document.documentElement.classList.contains('is-swapping') && [...document.querySelectorAll('main [data-hero]')].every((el) => Number(getComputedStyle(el).opacity) > 0.99 && getComputedStyle(el).filter === 'none'));
  const sheets = await p.evaluate(() => document.documentElement.classList.contains('has-sheet'));
  await p.click('.bar__nav a[href="/credentials"]');
  await p.waitForURL('**/credentials', { timeout: 6000 });
  await p.waitForTimeout(2600);
  check('page turn: the burn carries the Credentials initial', await turned() === 'E', await turned());
  check('page turn: the printed letter replaces the moving letter', await p.evaluate(() => {
    const flag = document.querySelector('.flag.is-carried .flag__letter');
    return flag?.textContent.trim() === 'E' && getComputedStyle(flag).opacity === '1' &&
      getComputedStyle(document.querySelector('[data-turn]')).visibility === 'hidden' &&
      document.querySelector('[data-burn]').width === 1;
  }));
  check('page turn: the page has landed, in focus, with nothing left over', await settled());
  const link = p.locator('.bar__nav a[href="/work"]');
  const origin = await link.boundingBox();
  await link.press('Enter');
  await p.waitForURL('**/work', { timeout: 6000 });
  await p.waitForTimeout(2200);
  check('page turn: Enter lights the burn at the middle of the Products link', await turned() === 'C' &&
    await p.evaluate((box) => Math.abs(window.__turn.x * innerWidth - box.x - box.width / 2) < 2, origin));
  await p.click('[data-strip] a[href="/work/driped/"]');
  await p.waitForURL('**/work/driped/', { timeout: 6000 });
  await p.waitForTimeout(2200);
  check('page turn: a story rises out of its section, already in its dark room', (!sheets || await turned() === 'in') && await p.evaluate(() => !!document.querySelector('.coldopen') && !document.documentElement.classList.contains('will-open')), await turned());
  await p.goBack();
  await p.waitForTimeout(2200);
  check('page turn: the back button drops the story away again', new URL(p.url()).pathname === '/work' && (!sheets || await turned() === 'out'), await turned());
  check('page turn: no script errors', p.errors.length === 0, p.errors[0] || '');

  await p.goto(base + '/?notitles', { waitUntil: 'load' });
  await p.waitForTimeout(2200);
  await p.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await p.waitForTimeout(1200);
  const deep = await p.evaluate(() => scrollY);
  await p.click('[data-to-top]');
  const whipped = await p.evaluate(() => document.documentElement.dataset.whip || '');
  await p.waitForTimeout(1300);
  check('long jump: Back to the top is one cut, not a scroll through every scene', deep > 15000 && whipped === 'up' && await p.evaluate(() => scrollY === 0 && !document.documentElement.hasAttribute('data-whip')), `${deep} → top, ${whipped || 'scrolled'}`);
  await p.goto(base + '/security', { waitUntil: 'load' });
  await p.waitForTimeout(2200);
  await p.click('a.jump[href="#areas"]');
  const scrolled = await p.evaluate(() => !document.documentElement.hasAttribute('data-whip'));
  await p.waitForTimeout(1600);
  check('short jump: a nearby target is still scrolled to', scrolled && await p.evaluate(() => Math.abs(document.getElementById('areas').getBoundingClientRect().top) < innerHeight * 0.4));

  await p.evaluate(() => window.scrollTo(0, 0));
  await p.waitForTimeout(900);
  await p.locator('.bar__nav a[href="/work"]').hover();
  await p.mouse.down();
  check('press: a ring of ink goes out from the pointer', await p.evaluate(() => { const s = document.querySelector('.stamp'); return !!s && s.classList.contains('is-on') && getComputedStyle(s, '::before').animationName === 'stamp-ring'; }));
  await p.mouse.move(700, 400);
  await p.mouse.up();
  await p.close();
}

{
  const p = await open(phone, '/contact');
  const row = p.locator('.socials .social').first();
  await row.scrollIntoViewIfNeeded();
  const box = await row.boundingBox();
  const held = await p.evaluate(([x, y]) => new Promise((resolve) => {
    const el = document.elementFromPoint(x, y);
    const opts = { bubbles: true, pointerType: 'touch', clientX: x, clientY: y, isPrimary: true };
    el.dispatchEvent(new PointerEvent('pointerdown', opts));
    setTimeout(() => {
      const a = el.closest('a');
      const during = a.classList.contains('is-pressed');
      el.dispatchEvent(new PointerEvent('pointercancel', opts));
      setTimeout(() => resolve(during && !a.classList.contains('is-pressed')), 60);
    }, 160);
  }), [box.x + box.width / 2, box.y + box.height / 2]);
  check('phone: a control gives while it is held, and lets go when the touch becomes a scroll', held);
  await p.close();
}

{
  const p = await open(calm, '/', 1500);
  check('reduced motion: no titles, no pinning, no smooth scroll', await p.evaluate(() => !document.documentElement.classList.contains('is-intro') && !document.querySelector('.is-pinned') && !document.documentElement.classList.contains('lenis')));
  check('reduced motion: masthead and months stay in print', await p.evaluate(() =>
    !document.querySelector('.nameplate__ink, .climb__terrain, .climb__rail button') &&
    getComputedStyle(document.querySelector('.nameplate__fit')).clipPath === 'none'));
  check('reduced motion: nothing is left hidden', await p.evaluate(() => [...document.querySelectorAll('main [data-reveal], main [data-split], main [data-hero], main [data-stagger] > *, main [data-assemble] > *, main .kicker, main [data-wipe]')].every((el) => getComputedStyle(el).visibility === 'visible' && Number(getComputedStyle(el).opacity) === 1)));
  check('reduced motion: the report is shown whole, already annotated', await p.evaluate(() => getComputedStyle(document.querySelector('[data-a="id"]')).getPropertyValue('--m').trim() === '1.000' && document.querySelector('[data-status]').textContent === 'Fixed'));
  check('reduced motion: films wait to be asked', await p.evaluate(() => [...document.querySelectorAll('video')].every((v) => v.paused)));
  await p.click('.lead__jump a');
  await p.waitForURL('**/security', { timeout: 5000 });
  await p.waitForTimeout(600);
  check('reduced motion: links are plain navigations', await p.evaluate(() => !window.__turn && getComputedStyle(document.querySelector('[data-turn]')).visibility === 'hidden'));
  check('reduced motion: no sliding sheet, no whip, no ink', await p.evaluate(() => !window.__sheet && !document.querySelector('.stamp') && !document.documentElement.hasAttribute('data-sheet')));
  await p.goto(base + '/work/clex/', { waitUntil: 'load' });
  await p.waitForTimeout(900);
  await p.click('.story__film .film__big');
  await p.waitForTimeout(900);
  check('reduced motion: a film plays when its button is pressed', await p.evaluate(() => !document.querySelector('.story__film video').paused));
  await p.close();
}

// ---- No JavaScript
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, javaScriptEnabled: false });
  const p = await ctx.newPage();
  await p.goto(base + '/', { waitUntil: 'load' });
  check('without JavaScript: the page is readable and nothing is hidden', await p.locator('.lead__title').isVisible() && await p.locator('.exhibit__title').isVisible() && await p.locator('.closing__title').isVisible());
  await p.goto(base + '/work/trgt/', { waitUntil: 'load' });
  check('without JavaScript: films fall back to native controls', await p.locator('.story__film video[controls]').count() === 1);
  await ctx.close();
}

await browser.close();
const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length} of ${results.length} checks passed`);
if (failed.length) process.exitCode = 1;
