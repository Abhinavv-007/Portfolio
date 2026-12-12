// The edges of a sheet are in motion. The reading area in the middle of
// the screen stays still, including when scrolling backwards.
import { gsap, ScrollTrigger } from './motion.js';
import { env } from './env.js';

// A raking cut across the first and last few inches of a full-bleed
// section. Keep the sticky children in normal flow and remove the clip as
// soon as the edge has cleared, including on jumps to a section anchor.
function cut(sheet, reverse) {
  const render = (self) => {
    const inView = Math.min(self.scroll() - self.start, self.end - self.scroll());
    const travel = Math.min(window.innerHeight * 0.33, 340);
    if (inView <= 0 || inView >= travel) {
      if (sheet.style.clipPath) sheet.style.clipPath = '';
      return;
    }
    const t = 1 - inView / travel;
    const slope = t * t * travel * (env.narrow ? 0.32 : 0.54);
    const inset = t * t * (env.narrow ? 6 : 11);
    const left = reverse ? slope : 0, right = slope - left;
    const entering = self.progress < 0.5;
    sheet.style.clipPath = entering
      ? `polygon(${inset}% ${left}px, ${100 - inset}% ${right}px, 100% 100%, 0 100%)`
      : `polygon(0 0, 100% 0, ${100 - inset}% calc(100% - ${left}px), ${inset}% calc(100% - ${right}px))`;
  };
  ScrollTrigger.create({
    trigger: sheet, start: 'top bottom', end: 'bottom top',
    onUpdate: render, onRefresh: render
  });
}

// The two columns of Exhibit A enter from opposite sides, then part to
// give the next section the frame. The report inside keeps its own camera.
function exhibit(root) {
  const scene = root.querySelector('.exhibit.is-pinned');
  if (!scene) return;
  const report = scene.querySelector('.exhibit__view');
  const copy = scene.querySelectorAll('.exhibit__head, .exhibit__steps');
  const travel = () => Math.min(window.innerWidth * 0.18, 300);
  gsap.timeline({
    scrollTrigger: { trigger: scene, start: 'top 82%', end: 'top 4%', scrub: 0.3, invalidateOnRefresh: true }
  })
    .from(report, { x: travel, rotation: 7, scale: 0.85, ease: 'power2.out' }, 0)
    .from(copy, { xPercent: -10, y: 28, scale: 0.8, ease: 'power2.out' }, 0);
  gsap.timeline({
    scrollTrigger: { trigger: scene, start: 'bottom 91%', end: 'bottom top', scrub: true, invalidateOnRefresh: true }
  })
    .to(report, { x: () => -travel(), rotation: -6, scale: 0.8, ease: 'power2.in' }, 0)
    .to(copy, { xPercent: 10, y: -28, scale: 0.8, ease: 'power2.in' }, 0);
}

// Retreat towards the spine as the last lines pass the upper edge. Animate
// the container, leaving each item's entrance and hover transforms alone.
function retreat(group, i) {
  const distance = () => Math.min(window.innerHeight * 0.3, group.offsetHeight * 0.8, 280);
  gsap.fromTo(group, {
    xPercent: 0, y: 0, scale: 1
  }, {
    xPercent: i % 2 ? 6 : -6, y: () => -distance() * 0.24, scale: 0.88,
    transformOrigin: '50% 100%', ease: 'power2.in',
    scrollTrigger: {
      trigger: group, start: () => 'bottom ' + distance() + 'px', end: 'bottom top',
      scrub: true, invalidateOnRefresh: true
    }
  });
}

// The ink comes in from the edge the pointer crossed. Leaving towards a
// neighbour pulls the colour away through that same shared edge.
function hoverEdges(root) {
  if (!env.fine) return;
  root.querySelectorAll('.inside__list a, .strip, .back a').forEach((row) => {
    const edge = (event) => {
      const box = row.getBoundingClientRect();
      row.style.setProperty('--ink-edge', event.clientY < box.top + box.height / 2 ? 'top' : 'bottom');
    };
    row.addEventListener('pointerenter', edge);
    row.addEventListener('pointerleave', edge);
  });
}

export function initSheets(root) {
  if (env.reduce) return;
  hoverEdges(root);
  if (env.low) return;
  root.querySelectorAll('.climb, .spread, .profile, .docket, .notice, .story__model, .lens').forEach((el, i) => cut(el, i % 2));
  root.querySelectorAll('.sfront__grid, .read__in, .strip__link, .tally__row, .rack__row, .reasons, .kit, .method__list, .story__lead, .anat, .hard').forEach(retreat);
  exhibit(root);
}
