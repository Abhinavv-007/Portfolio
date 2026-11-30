// trgt: a prediction game whose deadline lives on the server. The reader can
// freeze the clock on their own screen; the server does not notice.
import { gsap } from '../core/motion.js';

const TOTAL = 10;
const fmt = (s) => `0:${String(Math.max(0, Math.ceil(s))).padStart(2, '0')}`;

export function initTrgt(root, { film = false } = {}) {
  const stage = root.querySelector('.grid5');
  const lights = [...root.querySelectorAll('[data-lights] i')];
  const you = root.querySelector('[data-clock-you]');
  const youBox = root.querySelector('.clock--you');
  const note = root.querySelector('[data-clock-note]');
  const srv = root.querySelector('[data-clock-srv]');
  const slots = [...root.querySelectorAll('[data-slot]')];
  const drivers = [...root.querySelectorAll('[data-driver]')];
  const wire = root.querySelector('[data-wire]');
  const stamp = root.querySelector('[data-grid-stamp]');
  const startBtn = root.querySelector('[data-grid-start]');
  const lockBtn = root.querySelector('[data-grid-lock]');
  const freezeBtn = root.querySelector('[data-grid-freeze]');
  const status = root.querySelector('[data-fig-status]');
  const startLabel = startBtn.firstChild;

  // P1 fills first, then P2, then P3.
  const ORDER = ['P1', 'P2', 'P3'];
  const state = { t: TOTAL, phase: 'idle', frozen: false, frozenAt: TOTAL, locked: false, picks: {} };
  let clock = null;

  const filled = () => ORDER.every((p) => state.picks[p]);
  const say = (text) => { status.textContent = text; };
  const log = (text, result, cls) => {
    const li = document.createElement('li');
    li.className = `wire__l wire__l--${cls}`;
    li.textContent = `${text} `;
    const span = document.createElement('span');
    span.textContent = result;
    li.appendChild(span);
    wire.querySelector('.wire__l--idle')?.remove();
    wire.appendChild(li);
    while (wire.children.length > 3) wire.firstElementChild.remove();
  };

  function paint() {
    slots.forEach((s) => {
      const name = state.picks[s.dataset.slot];
      s.querySelector('[data-slot-name]').textContent = name || '—';
      s.classList.toggle('is-filled', !!name);
      s.setAttribute('aria-label', `${s.dataset.slot}: ${name || 'empty'}`);
    });
    drivers.forEach((d) => {
      const used = Object.values(state.picks).includes(d.dataset.driver);
      d.setAttribute('aria-pressed', String(used));
      d.disabled = state.locked;
    });
    slots.forEach((s) => { s.disabled = state.locked; });
    lockBtn.disabled = state.locked || !filled() || state.phase === 'idle';
    freezeBtn.disabled = state.phase !== 'running';
    stage.classList.toggle('is-locked', state.locked);
  }

  function tick() {
    const t = state.t;
    srv.textContent = fmt(t);
    you.textContent = fmt(state.frozen ? state.frozenAt : t);
    // Five lights come on through the last five seconds, then all go out.
    lights.forEach((l, i) => l.classList.toggle('is-on', state.phase === 'running' && t <= 5 - i && t > 0));
  }

  function started() {
    state.phase = 'started';
    tick();
    paint();
    startLabel.textContent = 'Reset ';
    startBtn.disabled = false;
    if (state.locked) say('Lights out. Your podium was already in, and the server kept it.');
    else if (state.frozen) say('Your screen still says there is time. The session has started.');
    else say('Lights out. The session has started. Try locking a podium now.');
  }

  function start() {
    if (clock) clock.kill();
    state.t = TOTAL;
    clock = gsap.to(state, {
      t: 0,
      duration: TOTAL,
      ease: 'none',
      onStart: () => {
        state.phase = 'running';
        paint();
        say(filled() ? 'Clock running. Lock it in before the lights go out.' : 'Clock running. Pick three drivers and lock.');
      },
      onUpdate: tick,
      onComplete: started
    });
    return clock;
  }

  function reset() {
    if (clock) clock.kill();
    Object.assign(state, { t: TOTAL, phase: 'idle', frozen: false, frozenAt: TOTAL, locked: false, picks: {} });
    youBox.classList.remove('is-frozen');
    note.innerHTML = '&nbsp;';
    freezeBtn.setAttribute('aria-pressed', 'false');
    freezeBtn.textContent = 'Freeze my clock';
    startLabel.textContent = 'Start the clock ';
    stamp.hidden = true;
    wire.innerHTML = '<li class="wire__l wire__l--idle">POST /predictions <span>waiting for a podium</span></li>';
    tick();
    paint();
    say('Pick three drivers, start the clock, and lock before the lights go out.');
  }

  function pick(name) {
    if (state.locked) return;
    const existing = ORDER.find((p) => state.picks[p] === name);
    if (existing) delete state.picks[existing];
    else {
      const free = ORDER.find((p) => !state.picks[p]);
      if (free) state.picks[free] = name;
    }
    paint();
    if (filled() && state.phase === 'idle') say('Podium ready. Start the clock.');
  }

  function lock() {
    if (state.locked || !filled()) return;
    const podium = ORDER.map((p) => state.picks[p]).join(', ');
    if (state.phase === 'running' && state.t > 0) {
      state.locked = true;
      log(`POST /predictions [${podium}]`, `201 accepted, ${state.t.toFixed(1)} s before the start (server time)`, 'ok');
      say('Accepted. The server stamped it with its own clock, not yours.');
      gsap.fromTo(slots, { y: 0 }, { y: -6, duration: 0.14, yoyo: true, repeat: 1, stagger: 0.05 });
    } else {
      log(`POST /predictions [${podium}]`, '409 locked at session start (server time)', 'no');
      stamp.hidden = false;
      // A film schedules the stamp on its own timeline.
      if (!film) {
        gsap.fromTo(stamp, { clipPath: 'inset(0 100% 0 0)', autoAlpha: 1 }, { clipPath: 'inset(0 0% 0 0)', duration: 0.4, ease: 'ink' });
        gsap.fromTo(stage, { x: 0 }, { x: 5, duration: 0.04, yoyo: true, repeat: 5, delay: 0.28, clearProps: 'x' });
      }
      say(state.frozen ? 'Rejected. Your clock was frozen, the server’s was not. The client does not decide.' : 'Rejected. The deadline lives on the server.');
    }
    paint();
  }

  function freeze() {
    if (state.phase !== 'running') return;
    state.frozen = !state.frozen;
    state.frozenAt = state.t;
    youBox.classList.toggle('is-frozen', state.frozen);
    note.textContent = state.frozen ? 'frozen on your screen' : '\u00a0';
    freezeBtn.setAttribute('aria-pressed', String(state.frozen));
    freezeBtn.textContent = state.frozen ? 'Unfreeze my clock' : 'Freeze my clock';
    // While frozen the reader may still try to lock after the real start.
    if (state.frozen) say('Your display has stopped. Watch the server clock keep going.');
    tick();
  }

  drivers.forEach((d) => d.addEventListener('click', () => pick(d.dataset.driver)));
  slots.forEach((s) => s.addEventListener('click', () => { if (state.picks[s.dataset.slot] && !state.locked) { delete state.picks[s.dataset.slot]; paint(); } }));
  startBtn.addEventListener('click', () => { if (state.phase === 'idle') start(); else if (state.phase === 'started') reset(); });
  lockBtn.addEventListener('click', lock);
  freezeBtn.addEventListener('click', freeze);

  reset();
  if (film) startBtn.disabled = false;

  return { start, reset, pick, lock, freeze, state, tick, paint, started, stamp };
}
