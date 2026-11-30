// C1: the products shelf. On touch, each strip plays its own film while it is
// on screen. With a mouse the shelf becomes a viewing room: hovering a product
// lifts its film out of the strip into a large print that follows the
// pointer and leans with its speed, and puts it back in its slot on leaving.
import { gsap } from '../core/motion.js';
import { env, clamp } from '../core/env.js';

function viewer(strips) {
  const el = document.createElement('div');
  el.className = 'peek';
  el.setAttribute('aria-hidden', 'true');
  const screen = document.createElement('div');
  screen.className = 'peek__screen';
  const tag = document.createElement('p');
  tag.className = 'peek__tag label';
  el.append(screen, tag);
  document.body.appendChild(el);

  // One take per product, made the first time it is asked for.
  const takes = new Map();
  const takeOf = (strip) => {
    if (takes.has(strip)) return takes.get(strip);
    const wrap = document.createElement('div');
    wrap.className = 'peek__take';
    const still = strip.querySelector('.film__poster img');
    const img = document.createElement('img');
    img.alt = '';
    img.decoding = 'async';
    if (still) img.src = still.getAttribute('src');
    const video = document.createElement('video');
    video.muted = true;
    video.loop = true;
    video.playsInline = true;
    video.preload = env.saveData ? 'none' : 'auto';
    // The wide cut: the print is always landscape.
    strip.querySelectorAll('video source:not([media])').forEach((s) => video.appendChild(s.cloneNode()));
    video.addEventListener('playing', () => wrap.classList.add('is-rolling'));
    wrap.append(img, video);
    screen.appendChild(wrap);
    const folio = [...strip.querySelectorAll('.strip__folio span')].map((s) => s.textContent.trim()).join(' · ');
    const take = { wrap, video, folio };
    takes.set(strip, take);
    return take;
  };

  let W = 0, H = 0;
  const size = () => {
    W = clamp(window.innerWidth * 0.34, 320, 620);
    H = W * 9 / 16;
    el.style.width = `${W}px`;
    el.style.height = `${H}px`;
  };
  size();
  window.addEventListener('resize', size);

  let current = null;     // the strip being shown
  let leaving = 0;
  let px = 0, py = 0, lastX = 0;
  let mx = null, my = null, lean = null;
  const place = () => ({
    x: clamp(px - W / 2, 12, window.innerWidth - W - 12),
    y: clamp(py - H / 2, 64, window.innerHeight - H - 40)
  });
  // The slot the film came from, as a position and scale for the print.
  const slot = (strip) => {
    const r = strip.querySelector('.film__frame').getBoundingClientRect();
    return { x: r.left + r.width / 2 - W / 2, y: r.top + r.height / 2 - H / 2, scale: r.width / W };
  };

  const tick = () => {
    if (!lean) return;
    lean(clamp((px - lastX) * 0.5, -8, 8));
    lastX = px;
  };

  const show = (strip) => {
    clearTimeout(leaving);
    const take = takeOf(strip);
    if (current === strip) return;
    const was = current;
    current = strip;
    takes.forEach((t) => {
      const on = t === take;
      t.wrap.classList.toggle('is-on', on);
      if (on) { const p = t.video.play(); if (p && p.catch) p.catch(() => {}); } else t.video.pause();
    });
    tag.textContent = take.folio;
    strips.forEach((s) => s.classList.toggle('is-peeking', s === strip));
    if (was) return;                       // already out: it only changes film

    // Lift the print out of the strip's own slot, then let it follow.
    const from = slot(strip);
    gsap.killTweensOf(el);
    gsap.set(el, { x: from.x, y: from.y, scale: from.scale, rotation: 0, opacity: 1 });
    mx = gsap.quickTo(el, 'x', { duration: 0.6, ease: 'power3' });
    my = gsap.quickTo(el, 'y', { duration: 0.6, ease: 'power3' });
    lean = gsap.quickTo(el, 'rotation', { duration: 0.5, ease: 'power3' });
    const to = place();
    mx(to.x); my(to.y);
    gsap.to(el, { scale: 1, duration: 0.75, ease: 'press' });
    lastX = px;
    gsap.ticker.add(tick);
  };

  const hide = () => {
    const strip = current;
    if (!strip) return;
    current = null;
    mx = my = lean = null;
    gsap.ticker.remove(tick);
    // Back into its slot, then gone.
    const to = slot(strip);
    gsap.to(el, {
      x: to.x, y: to.y, scale: to.scale, rotation: 0, duration: 0.5, ease: 'ink', overwrite: true,
      onComplete: () => {
        gsap.set(el, { opacity: 0 });
        strip.classList.remove('is-peeking');
        takes.forEach((t) => { t.wrap.classList.remove('is-on'); t.video.pause(); });
      }
    });
  };

  // A strip that slides under a pointer at rest, because the page is being
  // scrolled, has not been chosen: no print is lifted (and no film fetched
  // and started) until the page has come to a stop with the pointer still on
  // it. Scrolling past the shelf costs nothing.
  let over = null;          // the strip under the pointer
  let rolled = 0, settle = 0;
  const still = () => performance.now() - rolled > 140;
  const rest = () => {
    settle = 0;
    if (!over || over === current) return;
    if (still()) show(over); else settle = setTimeout(rest, 60);
  };
  window.addEventListener('scroll', () => {
    rolled = performance.now();
    if (over && !settle) settle = setTimeout(rest, 150);
  }, { passive: true });

  strips.forEach((strip) => {
    strip.addEventListener('pointerenter', (e) => {
      if (e.pointerType !== 'mouse') return;
      px = e.clientX; py = e.clientY;
      over = strip;
      if (still()) show(strip);
      else if (!settle) settle = setTimeout(rest, 150);
    });
    // Leaving one strip for the next is a change of film, not an exit.
    strip.addEventListener('pointerleave', (e) => {
      if (e.pointerType !== 'mouse') return;
      if (over === strip) over = null;
      clearTimeout(leaving);
      leaving = setTimeout(hide, 70);
    });
  });
  window.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    px = e.clientX; py = e.clientY;
    if (mx) { const to = place(); mx(to.x); my(to.y); }
  }, { passive: true });
  document.addEventListener('visibilitychange', () => { if (document.hidden) hide(); });
}

export function setup() {
  const strips = [...document.querySelectorAll('[data-strip]')];
  const peek = env.fine && !env.reduce;
  strips.forEach((strip) => {
    const film = strip.querySelector('[data-film]');
    if (!film || !film._film) return;
    if (peek) {
      // The print does the playing; the slot keeps its still.
      film._film.setActive(false);
    } else if (env.fine) {
      film._film.setActive(false);
      strip.addEventListener('pointerenter', () => film._film.setActive(true));
      strip.addEventListener('pointerleave', () => film._film.setActive(false));
      strip.addEventListener('focusin', () => film._film.setActive(true));
      strip.addEventListener('focusout', () => film._film.setActive(false));
    } else {
      film._film.setActive(true);
    }
  });
  if (peek) {
    viewer(strips);
    // Keyboard readers still get the film in its slot.
    strips.forEach((strip) => {
      const film = strip.querySelector('[data-film]');
      if (!film || !film._film) return;
      strip.addEventListener('focusin', (e) => { if (e.target.matches(':focus-visible')) film._film.setActive(true); });
      strip.addEventListener('focusout', () => film._film.setActive(false));
    });
  }
}
