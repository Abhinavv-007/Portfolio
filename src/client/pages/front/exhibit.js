// Exhibit A: a finding told as annotated evidence. The section pins, and the
// scroll position scrubs one timeline: the camera moves down a report while
// the red pencil finds the flaw and the blue pencil fixes it.
import { gsap, ScrollTrigger } from '../../core/motion.js';
import { env, clamp } from '../../core/env.js';
import { setMark } from '../../core/marks.js';

export function initExhibit(root) {
  if (!root || env.reduce) return;

  const view = root.querySelector('[data-exhibit-view]');
  const doc = root.querySelector('[data-doc]');
  const steps = [...root.querySelectorAll('[data-step]')];
  const blocks = [...root.querySelectorAll('[data-block]')];
  const count = root.querySelector('[data-exhibit-count]');
  const ticks = [...root.querySelectorAll('.exhibit__ticks i')];
  const note = (i) => root.querySelector(`[data-note="${i}"]`);
  const a = (name) => root.querySelector(`[data-a="${name}"]`);
  const oldLine = root.querySelector('.doc__l--old');
  const newLine = root.querySelector('.doc__l--new');
  const statusEl = root.querySelector('[data-status]');

  root.classList.add('is-pinned');

  // Which block the camera rests on for each of the five steps.
  const FOCUS = [0, 1, 2, 2, 3];
  const cam = (i) => {
    const block = blocks[FOCUS[i]];
    const vh = view.clientHeight, dh = doc.offsetHeight;
    if (dh <= vh) return (vh - dh) / 2;
    const margin = Math.min(28, vh * 0.05);
    const centre = block.offsetTop + block.offsetHeight / 2;
    return clamp(vh * 0.46 - centre, vh - dh - margin, margin);
  };

  // A proxy lets one tween drive a mark that may be rebuilt on resize.
  const pencil = (tl, el, at, dur = 0.42) => {
    if (!el) return;
    const proxy = { p: 0 };
    tl.to(proxy, { p: 1, duration: dur, ease: 'power1.inOut', onUpdate: () => setMark(el.dataset.markId, proxy.p) }, at);
  };
  const jot = (tl, el, at) => {
    if (!el) return;
    tl.fromTo(el, { autoAlpha: 0, scale: 0.86, rotation: -9 }, { autoAlpha: 1, scale: 1, rotation: -4, duration: 0.3, ease: 'back.out(1.8)' }, at);
  };

  gsap.set(steps, { autoAlpha: 0 });
  gsap.set(steps[0], { autoAlpha: 1 });
  gsap.set(doc, { y: () => cam(0) });
  gsap.set(newLine, { clipPath: 'inset(0 100% 0 0)' });
  statusEl.textContent = 'Open';
  [0, 1, 2, 3].forEach((i) => gsap.set(note(i), { autoAlpha: 0 }));

  const setStep = (i) => {
    count.textContent = String(i + 1).padStart(2, '0');
    ticks.forEach((t, n) => t.classList.toggle('is-on', n <= i));
    root.dataset.step = String(i);
  };
  setStep(0);

  const tl = gsap.timeline({ defaults: { ease: 'none' } });

  steps.forEach((step, i) => {
    if (i > 0) {
      tl.to(steps[i - 1], { autoAlpha: 0, y: -14, duration: 0.16, ease: 'power1.in' }, i - 0.16);
      tl.fromTo(step, { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: 0.24, ease: 'power2.out' }, i);
      tl.to(doc, { y: () => cam(i), duration: 0.42, ease: 'power2.inOut' }, i - 0.18);
    }
    tl.call(setStep, [i], i + 0.001);
    if (i > 0) tl.call(setStep, [i - 1], i - 0.001);
  });

  // 01 The request
  pencil(tl, a('id'), 0.14);
  pencil(tl, a('session'), 0.4, 0.3);
  jot(tl, note(0), 0.58);
  // 02 The response
  pencil(tl, a('ok'), 1.22);
  pencil(tl, a('owner'), 1.5, 0.3);
  jot(tl, note(1), 1.62);
  // 03 The root cause
  pencil(tl, a('find'), 2.24);
  pencil(tl, a('sess'), 2.5, 0.26);
  jot(tl, note(2), 2.62);
  // 04 The fix
  pencil(tl, oldLine, 3.2, 0.3);
  tl.to(oldLine, { opacity: 0.45, duration: 0.2 }, 3.36);
  tl.to(note(2), { autoAlpha: 0, duration: 0.14 }, 3.16);
  tl.to(newLine, { clipPath: 'inset(0 0% 0 0)', duration: 0.36, ease: 'power1.inOut' }, 3.42);
  jot(tl, note(3), 3.68);
  // 05 The cleanup
  pencil(tl, a('clean'), 4.22, 0.3);
  // The status field at the top of the report flips from open to fixed.
  const fixed = (on) => { statusEl.textContent = on ? 'Fixed' : 'Open'; statusEl.classList.toggle('is-fixed', on); };
  tl.to(doc, { y: () => cam(0), duration: 0.34, ease: 'power2.inOut' }, 4.5);
  tl.call(fixed, [true], 4.72);
  tl.call(fixed, [false], 4.71);
  tl.fromTo(statusEl, { scale: 1 }, { scale: 1.35, duration: 0.08, yoyo: true, repeat: 1, transformOrigin: 'left center' }, 4.72);
  tl.to({}, { duration: 0.2 }, 4.9);

  ScrollTrigger.create({
    trigger: root,
    start: 'top top',
    end: 'bottom bottom',
    scrub: env.fine ? 0.55 : 0.35,
    animation: tl,
    invalidateOnRefresh: true
  });
}
