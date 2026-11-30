// Modih Mail: an address in one click, the code pulled out first, and an
// inbox that really does go away.
import { gsap } from '../core/motion.js';
import { setMark, buildMark } from '../core/marks.js';
import { onFirstView, autoplay } from './util.js';

const A = ['quiet', 'paper', 'amber', 'north', 'brisk', 'plain', 'early', 'spare'];
const B = ['otter', 'ferry', 'lantern', 'harbor', 'sparrow', 'ledger', 'meadow', 'signal'];
const TTL = 30;
const fmt = (s) => `0:${String(Math.max(0, Math.ceil(s))).padStart(2, '0')}`;
const rand = (n) => { const a = new Uint32Array(1); crypto.getRandomValues(a); return a[0] % n; };

export function initModih(root, { film = false } = {}) {
  const win = root.querySelector('[data-post]');
  const addr = root.querySelector('[data-post-addr]');
  const ttl = root.querySelector('[data-post-ttl]');
  const fuse = root.querySelector('[data-post-fuse]');
  const empty = root.querySelector('[data-post-empty]');
  const msg = root.querySelector('[data-post-msg]');
  const gone = root.querySelector('[data-post-gone]');
  const code = root.querySelector('[data-post-code]');
  const copy = root.querySelector('[data-post-copy]');
  const cut = root.querySelector('[data-post-cut]');
  const why = root.querySelector('[data-post-why]');
  const newBtn = root.querySelector('[data-post-new]');
  const sendBtn = root.querySelector('[data-post-send]');
  const status = root.querySelector('[data-fig-status]');
  const state = { t: TTL, alive: true };
  let fuseTween = null;

  const say = (t) => { status.textContent = t; };
  const paint = () => {
    ttl.textContent = fmt(state.t);
    gsap.set(fuse, { scaleX: state.t / TTL });
  };

  function expire() {
    state.alive = false;
    win.classList.add('is-gone');
    msg.hidden = true;
    empty.hidden = true;
    gone.hidden = false;
    sendBtn.disabled = true;
    gsap.fromTo(gone, { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 0.5 });
    say('Expired on schedule. Nothing to clean up by hand.');
  }

  function burn() {
    if (fuseTween) fuseTween.kill();
    fuseTween = gsap.to(state, { t: 0, duration: state.t, ease: 'none', onUpdate: paint, onComplete: expire });
    return fuseTween;
  }

  function open({ name } = {}) {
    if (fuseTween) fuseTween.kill();
    state.t = TTL;
    state.alive = true;
    win.classList.remove('is-gone');
    addr.textContent = `${name || `${A[rand(A.length)]}-${B[rand(B.length)]}`}@modih.in`;
    msg.hidden = true;
    gone.hidden = true;
    empty.hidden = false;
    sendBtn.disabled = false;
    paint();
    gsap.fromTo(addr, { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: 0.6, ease: 'ink' });
    say('A fresh address. The clock is already running.');
  }

  // Built as a timeline (state changes included) so a film can schedule it.
  function deliver({ otp } = {}) {
    const digits = otp || String(100000 + rand(900000));
    const proxy = { p: 0 };
    const tl = gsap.timeline();
    tl.call(() => {
      if (!state.alive) return;
      code.textContent = `${digits.slice(0, 3)} ${digits.slice(3)}`;
      copy.textContent = 'Copy';
      empty.hidden = true;
      msg.hidden = false;
      buildMark(cut);
      setMark(cut, 0);
      say('Message in. The code is lifted out, the script is stripped before anything renders.');
    })
      .fromTo(msg, { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 0.45, ease: 'press', immediateRender: false }, 0.01)
      .fromTo(code, { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: 0.5, ease: 'ink', immediateRender: false }, 0.15)
      .to(proxy, { p: 1, duration: 0.4, ease: 'power1.inOut', onUpdate: () => setMark(cut, proxy.p) }, 0.7)
      .fromTo(why, { autoAlpha: 0, scale: 0.8 }, { autoAlpha: 1, scale: 1, duration: 0.3, ease: 'back.out(2)', immediateRender: false }, 1);
    return tl;
  }

  newBtn.addEventListener('click', () => { open(); burn(); });
  sendBtn.addEventListener('click', () => deliver());
  copy.addEventListener('click', async () => {
    const value = code.textContent.replace(/\s/g, '');
    try { await navigator.clipboard.writeText(value); copy.textContent = 'Copied'; }
    catch { copy.textContent = value; }
    say('Copied. That code is invented, so it opens nothing.');
  });

  // Starts as a delivered message; the clock begins when it scrolls into view.
  buildMark(cut);
  setMark(cut, 1);
  paint();
  if (!film && autoplay()) onFirstView(win, burn, 0.5);

  return { open, deliver, burn, expire, state, paint };
}
