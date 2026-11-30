// Driped: five messages go in, the recurring charges come out.
import { gsap } from '../core/motion.js';
import { onFirstView, autoplay } from './util.js';

export function initDriped(root, { film = false } = {}) {
  const stage = root.querySelector('.drip');
  const inbox = root.querySelector('.drip__inbox');
  const mails = [...root.querySelectorAll('[data-mail]')];
  const scan = root.querySelector('[data-drip-scan]');
  const slice = root.querySelector('[data-drip-slice]');
  const sum = root.querySelector('[data-drip-sum]');
  const button = root.querySelector('[data-drip-run]');
  const status = root.querySelector('[data-fig-status]');
  const row = (name) => root.querySelector(`[data-row="${name}"]`);
  let running = null;

  function run() {
    const tl = gsap.timeline();
    const tags = mails.map((m) => m.querySelector('[data-mail-tag]'));
    const bars = mails.map((m) => m.querySelector('.mail__conf i'));
    const rows = mails.map((m) => row(m.dataset.from)).filter(Boolean);

    tl.call(() => { status.textContent = 'Reading receipts. Nothing else.'; })
      .set(tags, { autoAlpha: 0, scale: 0.8 })
      .set(bars, { scaleX: 0, transformOrigin: 'left center' })
      .set(rows, { autoAlpha: 0, x: -14 })
      .set(sum, { autoAlpha: 0 })
      .set(slice, { autoAlpha: 0.25 })
      .set(scan, { opacity: 1, y: 0 });

    mails.forEach((m, i) => {
      const at = 0.25 + i * 0.72;
      const kind = m.dataset.kind;
      const target = row(m.dataset.from);
      tl.to(scan, { y: () => m.offsetTop + m.offsetHeight - scan.offsetTop, duration: 0.5, ease: 'power2.inOut' }, at)
        .to(bars[i], { scaleX: 1, duration: 0.45, ease: 'power2.out' }, at + 0.15)
        .to(tags[i], { autoAlpha: 1, scale: 1, duration: 0.3, ease: 'back.out(2)' }, at + 0.42);
      if (kind === 'model') {
        tl.to(slice, { autoAlpha: 1, duration: 0.25 }, at + 0.45)
          .fromTo(slice, { scale: 1 }, { scale: 1.06, duration: 0.2, yoyo: true, repeat: 1 }, at + 0.5)
          .call(() => { status.textContent = 'Low confidence on one. A trimmed slice goes to the model.'; }, null, at + 0.45);
      }
      if (target) tl.to(target, { autoAlpha: 1, x: 0, duration: 0.4, ease: 'press' }, at + (kind === 'model' ? 0.85 : 0.5));
      if (kind === 'promo') tl.call(() => { status.textContent = 'A promotion dressed as a receipt. Ignored.'; }, null, at + 0.4);
    });

    const end = 0.25 + mails.length * 0.72 + 0.35;
    tl.to(scan, { opacity: 0, duration: 0.25 }, end)
      .to(sum, { autoAlpha: 1, duration: 0.4 }, end)
      .call(() => { status.textContent = 'Four subscriptions found, from receipts alone.'; }, null, end);
    return tl;
  }

  const play = () => {
    if (running) return;
    button.disabled = true;
    running = run();
    running.eventCallback('onComplete', () => { running = null; button.disabled = false; });
  };
  button.addEventListener('click', play);
  if (!film && autoplay()) onFirstView(inbox, play, 0.3);

  return { run, stage };
}
