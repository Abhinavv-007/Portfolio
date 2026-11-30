// Film scripts. One paused timeline per composition, registered on
// window.__timelines and stepped by the renderer through window.__film.seek.
// A film is: title card, four shots, a closing line, title card again (so
// the loop is seamless).
import { gsap } from '../client/core/motion.js';
import { tagMarks, buildMark, setMark } from '../client/core/marks.js';

const root = document.documentElement;
const slug = root.dataset.film;
const tall = root.dataset.cut === 'tall';
const reel = document.querySelector('.reel');
const title = reel.querySelector('[data-title]');
const say = reel.querySelector('[data-say]');
const dots = reel.querySelector('[data-dots]');
const shots = [...reel.querySelectorAll('.shot')];
const duration = parseFloat(reel.dataset.duration);
const W = reel.clientWidth;

await document.fonts.ready;
tagMarks(reel);

const tl = gsap.timeline({ paused: true, defaults: { ease: 'press' } });
const els = (shot, name) => [...shot.querySelectorAll(`[data-el="${name}"]`)];
const one = (shot, name) => shot.querySelector(`[data-el="${name}"]`);

// When each shot starts. The last entry is where the closing line comes in.
const AT = [1.15, 3.55, 5.95, 8.15, 10.25];

// Every shot opens the same way: the folio line slides up, the headline
// rolls in line by line. What the picture does is up to the shot.
shots.forEach((shot, i) => {
  const t = AT[i];
  gsap.set(shot, { zIndex: i + 1 });
  if (i > 0) {
    // Sheets arrive from alternating edges; the one underneath sinks back.
    const from = i % 2 ? { xPercent: 101 } : { yPercent: 101 };
    gsap.set(shot, from);
    tl.to(shot, { xPercent: 0, yPercent: 0, duration: 0.55, ease: 'ink' }, t - 0.3);
    tl.to(shots[i - 1], { scale: 0.9, duration: 0.55, ease: 'ink' }, t - 0.3);
  }
  const k = shot.querySelector('.shot__k span');
  const rows = [...shot.querySelectorAll('.shot__h .ln > span')];
  gsap.set(k, { yPercent: 120 });
  tl.to(k, { yPercent: 0, duration: 0.5 }, t + 0.05);
  if (rows.length) {
    gsap.set(rows, { yPercent: 115 });
    tl.to(rows, { yPercent: 0, duration: 0.75, stagger: 0.11 }, t + 0.12);
  }
});

const pop = (targets, at, vars = {}) => {
  gsap.set(targets, { scale: 0 });
  tl.to(targets, { scale: 1, duration: 0.5, ease: 'back.out(1.9)', ...vars }, at);
};
const grow = (targets, at, vars = {}) => {
  gsap.set(targets, { scaleX: 0 });
  tl.to(targets, { scaleX: 1, duration: 0.6, ease: 'ink', ...vars }, at);
};
const rise = (targets, at, vars = {}) => {
  gsap.set(targets, { autoAlpha: 0, y: 26 });
  tl.to(targets, { autoAlpha: 1, y: 0, duration: 0.55, ...vars }, at);
};

const ART = {
  clex([a, b, c, d]) {
    let t = AT[0];
    grow(one(a, 'floor'), t + 0.2);
    gsap.set(one(a, 'file'), { y: -330, rotation: -16 });
    tl.to(one(a, 'file'), { y: 0, rotation: 0, duration: 0.9, ease: 'bounce.out' }, t + 0.3);
    pop(els(a, 'chip'), t + 1.15, { stagger: 0.13 });

    t = AT[1];
    const span = b.querySelector('.a-span');
    pop([one(b, 'from'), one(b, 'to')], t + 0.3, { stagger: 0.12 });
    gsap.set(one(b, 'pkt'), { autoAlpha: 0 });
    tl.set(one(b, 'pkt'), { autoAlpha: 1 }, t + 0.75);
    tl.to(one(b, 'pkt'), { x: () => span.clientWidth - 92, duration: 0.95, ease: 'ink' }, t + 0.78);
    grow(one(b, 'line'), t + 0.78, { duration: 0.95 });
    tl.to(one(b, 'pkt'), { scale: 0, duration: 0.2, ease: 'power2.in' }, t + 1.68);
    tl.fromTo(one(b, 'to'), { scale: 1 }, { scale: 1.28, duration: 0.16, yoyo: true, repeat: 1, ease: 'power2.out', immediateRender: false }, t + 1.72);
    rise(one(b, 'srv'), t + 1.35);

    t = AT[2];
    gsap.set(one(c, 'blank'), { clipPath: 'inset(50% 50% 50% 50%)' });
    tl.to(one(c, 'blank'), { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.8, ease: 'ink' }, t + 0.2);
    const blank = [...c.querySelectorAll('.a-blank__t .ln > span')];
    gsap.set(blank, { yPercent: 115 });
    tl.to(blank, { yPercent: 0, duration: 0.8, stagger: 0.14 }, t + 0.5);

    t = AT[3];
    const blocks = els(d, 'block');
    gsap.set(blocks, { x: 260, autoAlpha: 0 });
    tl.to(blocks, { x: 0, autoAlpha: 1, duration: 0.6, stagger: 0.3 }, t + 0.45);
  },

  'clex-ai'([a, b, c, d]) {
    let t = AT[0];
    rise(one(a, 'rest'), t + 0.35);
    grow(one(a, 'strike'), t + 0.7, { duration: 0.4 });
    gsap.set(one(a, 'new'), { clipPath: 'inset(0 100% 0 0)' });
    tl.to(one(a, 'new'), { clipPath: 'inset(0 0% 0 0)', duration: 0.6, ease: 'ink' }, t + 1.1);

    t = AT[1];
    grow(one(b, 'in'), t + 0.35, { duration: 0.4 });
    pop(one(b, 'hub'), t + 0.55);
    const provs = els(b, 'prov');
    provs.forEach((p, i) => {
      grow(p.querySelector('i'), t + 0.85 + i * 0.1, { duration: 0.4 });
      gsap.set(p.querySelector('span'), { autoAlpha: 0, x: -14 });
      tl.to(p.querySelector('span'), { autoAlpha: 1, x: 0, duration: 0.35 }, t + 1.05 + i * 0.1);
    });

    t = AT[2];
    const words = els(c, 'word');
    gsap.set(words, { yPercent: 115 });
    tl.to(words, { yPercent: 0, duration: 0.6, stagger: 0.17 }, t + 0.3);
    rise(one(c, 'data'), t + 0.3);

    t = AT[3];
    grow(els(d, 'bar'), t + 0.6, { stagger: 0.14, duration: 0.4 });
    pop(one(d, 'ok'), t + 1.35, { transformOrigin: 'left center' });
  },

  driped([a, b, c, d]) {
    let t = AT[0];
    const fan = [{ x: -66, rotation: -11 }, { x: 4, rotation: 3 }, { x: 72, rotation: 13 }];
    a.querySelectorAll('.rc').forEach((rc, i) => {
      gsap.set(rc, { y: -380, rotation: fan[i].rotation - 24, x: fan[i].x });
      tl.to(rc, { y: (i - 1) * 16, rotation: fan[i].rotation, duration: 0.8, ease: 'back.out(1.1)' }, t + 0.3 + i * 0.22);
    });

    t = AT[1];
    const big = b.querySelector('.rc--big');
    gsap.set(big, { autoAlpha: 0, y: 40 });
    tl.to(big, { autoAlpha: 1, y: 0, duration: 0.5 }, t + 0.25);
    tl.fromTo(one(b, 'scan'), { y: 0 }, { y: () => big.offsetHeight - 14, duration: 1.2, ease: 'power1.inOut', immediateRender: false }, t + 0.55);
    els(b, 'hl').forEach((h, i) => {
      gsap.set(h, { backgroundImage: 'linear-gradient(#ffdc3d,#ffdc3d)', backgroundRepeat: 'no-repeat', backgroundSize: '0% 100%' });
      tl.to(h, { backgroundSize: '100% 100%', duration: 0.3, ease: 'ink' }, t + 0.65 + i * 0.3);
    });
    const out = els(b, 'out');
    gsap.set(out, { x: 90, autoAlpha: 0 });
    tl.to(out, { x: 0, autoAlpha: 1, duration: 0.45, stagger: 0.3 }, t + 0.8);

    t = AT[2];
    rise(c.querySelector('.rc--dark'), t + 0.25);
    tl.fromTo(one(c, 'keep'), { scale: 1 }, { scale: 1.14, duration: 0.2, yoyo: true, repeat: 1, immediateRender: false, transformOrigin: 'left center' }, t + 0.75);
    grow(one(c, 'wire'), t + 0.95, { duration: 0.5 });
    pop(one(c, 'model'), t + 0.5);
    rise(one(c, 'ans'), t + 1.5);

    t = AT[3];
    gsap.set(one(d, 'n'), { yPercent: 60, autoAlpha: 0 });
    tl.to(one(d, 'n'), { yPercent: 0, autoAlpha: 1, duration: 0.8, ease: 'back.out(1.6)' }, t + 0.3);
    rise(one(d, 'days'), t + 0.7);
    const rows = els(d, 'row');
    gsap.set(rows, { x: 70, autoAlpha: 0 });
    tl.to(rows, { x: 0, autoAlpha: 1, duration: 0.45, stagger: 0.12 }, t + 0.6);
  },

  trgt([a, b, c, d]) {
    let t = AT[0];
    const steps = els(a, 'step');
    gsap.set(steps, { scaleY: 0 });
    tl.to(steps, { scaleY: 1, duration: 0.6, stagger: 0.12, ease: 'back.out(1.4)' }, t + 0.35);
    const names = els(a, 'name');
    gsap.set(names, { y: -50, autoAlpha: 0 });
    tl.to(names, { y: 0, autoAlpha: 1, duration: 0.45, stagger: 0.14, ease: 'bounce.out' }, t + 0.85);

    // Five lights, one a beat, then every one of them goes out.
    t = AT[1];
    const lights = els(b, 'light');
    const count = one(b, 'count');
    const beat = 0.38;
    count.textContent = '5';
    lights.forEach((l, i) => {
      tl.call(() => { l.classList.add('is-on'); count.textContent = String(5 - i); }, null, t + 0.3 + i * beat);
      tl.fromTo(count, { scale: 1.18 }, { scale: 1, duration: beat * 0.8, ease: 'power2.out', immediateRender: false }, t + 0.3 + i * beat);
    });
    tl.call(() => { lights.forEach((l) => l.classList.remove('is-on')); count.textContent = '0'; }, null, AT[2] - 0.18);

    t = AT[2];
    gsap.set(one(c, 'locked'), { scale: 2, autoAlpha: 0 });
    tl.to(one(c, 'locked'), { scale: 1, autoAlpha: 1, duration: 0.3, ease: 'power4.out' }, t + 0.08);
    tl.fromTo(c, { x: 0 }, { x: 7, duration: 0.045, yoyo: true, repeat: 5, immediateRender: false, ease: 'none' }, t + 0.36);
    rise(one(c, 'lsub'), t + 0.7);

    t = AT[3];
    const wall = d.querySelector('.a-wall');
    grow(one(d, 'wall'), t + 0.3, { transformOrigin: 'right center', duration: 0.45 });
    gsap.set(one(d, 'req'), { x: 0, autoAlpha: 0 });
    tl.to(one(d, 'req'), { autoAlpha: 1, duration: 0.2 }, t + 0.75);
    tl.to(one(d, 'req'), { x: () => wall.clientWidth - 112 - one(d, 'req').offsetWidth, duration: 0.42, ease: 'power3.in' }, t + 0.98);
    tl.to(one(d, 'req'), { x: () => (wall.clientWidth - 112 - one(d, 'req').offsetWidth) * 0.35, rotation: -9, duration: 0.7, ease: 'bounce.out' }, t + 1.4);
    tl.fromTo(one(d, 'wall'), { x: 0 }, { x: 8, duration: 0.05, yoyo: true, repeat: 3, immediateRender: false, ease: 'none' }, t + 1.4);
  },

  'modih-mail'([a, b, c, d]) {
    let t = AT[0];
    gsap.set(one(a, 'env'), { x: 460, rotation: 16 });
    tl.to(one(a, 'env'), { x: 0, rotation: -3, duration: 0.85, ease: 'back.out(1.2)' }, t + 0.3);
    gsap.set(one(a, 'addr'), { clipPath: 'inset(0 100% 0 0)' });
    tl.to(one(a, 'addr'), { clipPath: 'inset(0 0% 0 0)', duration: 0.7, ease: 'steps(20)' }, t + 1.0);

    t = AT[1];
    grow(one(b, 'slot'), t + 0.3);
    const digits = els(b, 'digit');
    gsap.set(digits, { yPercent: 115 });
    tl.to(digits, { yPercent: 0, duration: 0.6, stagger: 0.09, ease: 'back.out(1.5)' }, t + 0.5);

    t = AT[2];
    rise(one(c, 'keep'), t + 0.35);
    rise(one(c, 'bad'), t + 0.6);
    grow(one(c, 'cut'), t + 1.05, { duration: 0.3 });
    tl.to(one(c, 'bad'), { y: 150, rotation: 11, autoAlpha: 0, duration: 0.6, ease: 'power2.in' }, t + 1.45);

    t = AT[3];
    const clock = { s: 30 };
    const ttl = one(d, 'ttl');
    tl.to(clock, { s: 0, duration: 1.35, ease: 'none', onUpdate: () => { ttl.textContent = `0:${String(Math.ceil(clock.s)).padStart(2, '0')}`; } }, t + 0.35);
    tl.fromTo(one(d, 'fuse'), { scaleX: 1 }, { scaleX: 0, duration: 1.35, ease: 'none', immediateRender: false }, t + 0.35);
    tl.to(one(d, 'gone'), { scale: 0.3, rotation: -18, autoAlpha: 0, duration: 0.4, ease: 'power2.in' }, t + 1.7);
  }
};

ART[slug](shots);

// Title card: on screen at 0, lifts off the first shot.
tl.to(title, { yPercent: -101, duration: 0.55, ease: 'ink' }, 0.9);

// Closing line: the picture closes into halftone dots, the line is set on
// solid ink, and the title card comes back over it.
const end = AT[4];
const rows = [...say.querySelectorAll('.reel__row > span')];
const marked = say.querySelector('[data-mark]');
const domain = say.querySelector('.reel__domain');
const proxy = { p: 0 };
// The closing line is set as large as its longest unbreakable row allows.
{
  const line = say.querySelector('.reel__line');
  const room = say.clientWidth - parseFloat(getComputedStyle(say).paddingLeft) * 2;
  const widest = Math.max(...rows.map((r) => r.offsetWidth));
  if (widest > room) line.style.fontSize = `${(parseFloat(getComputedStyle(line).fontSize) * room / widest * 0.97).toFixed(1)}px`;
}
gsap.set(say, { autoAlpha: 0 });
gsap.set(dots, { autoAlpha: 0 });
tl.set(dots, { autoAlpha: 1 }, end - 0.31);
gsap.set(rows, { yPercent: 115 });
gsap.set(domain, { autoAlpha: 0 });
tl.fromTo(dots, { '--dot': 0 }, { '--dot': 15, duration: 0.5, ease: 'power2.in' }, end - 0.3);
tl.set(say, { autoAlpha: 1 }, end + 0.2);
tl.set(dots, { autoAlpha: 0 }, end + 0.22);
tl.to(rows, { yPercent: 0, duration: 0.8, stagger: 0.12 }, end + 0.25);
tl.call(() => buildMark(marked), null, end + 0.8);
tl.to(proxy, { p: 1, duration: 0.5, ease: 'ink', onUpdate: () => setMark(marked, proxy.p) }, end + 0.85);
tl.to(domain, { autoAlpha: 1, duration: 0.4 }, end + 1);
tl.set(title, { yPercent: 101 }, duration - 0.7);
tl.to(title, { yPercent: 0, duration: 0.6, ease: 'ink' }, duration - 0.68);
tl.to({}, { duration: 0.001 }, duration - 0.001);

window.__timelines = { [slug]: tl };
window.__film = {
  duration,
  poster: parseFloat(reel.dataset.poster),
  ready: true,
  seek: (t) => { tl.seek(Math.min(t, duration), false); },
  play: () => tl.play(0)
};
// Opened by hand (not by the renderer): just play it on a loop.
if (!/[?&]render\b/.test(location.search)) tl.repeat(-1).play(0);
