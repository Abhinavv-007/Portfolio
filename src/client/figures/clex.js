// Clex: three routes between two devices, and a server that holds nothing.
import { gsap } from '../core/motion.js';
import { radioGroup, onFirstView, hex, clockNow, autoplay } from './util.js';

const ROUTES = {
  direct: { time: 1.15, kind: 'arrived peer to peer', say: 'Sent over a direct WebRTC connection. The Chain recorded a hash, not the file.' },
  local: { time: 1.45, kind: 'arrived over the local network', say: 'Sent across the local network. Nothing went near a server.' },
  relay: { time: 1.9, kind: 'arrived through the relay, still encrypted', say: 'Sent through the encrypted relay. It carried ciphertext and kept none of it.' }
};

export function initClex(root, { film = false } = {}) {
  const stage = root.querySelector('.route');
  const lanes = [...root.querySelectorAll('[data-lane]')];
  const button = root.querySelector('[data-route-send]');
  const status = root.querySelector('[data-fig-status]');
  const chain = root.querySelector('[data-chain]');
  const kind = root.querySelector('[data-route-kind]');
  const file = root.querySelector('[data-route-file]');
  const got = root.querySelector('[data-route-got]');
  let route = 'direct';
  let running = null;

  const clear = () => {
    stage.classList.remove('is-done');
    kind.innerHTML = '&nbsp;';
    lanes.forEach((l) => {
      gsap.set(l.querySelector('.lane__fill'), { scaleX: 0, opacity: 1 });
      gsap.set(l.querySelector('[data-lane-pkt]'), { opacity: 0, x: 0 });
    });
  };

  const group = radioGroup(lanes, (b) => {
    route = b.dataset.lane;
    stage.dataset.route = route;
    if (running) { running.kill(); running = null; button.disabled = false; }
    clear();
    if (!film) status.textContent = `${b.querySelector('.lane__name').textContent} selected. Send when ready.`;
  });

  // One transfer as a timeline, so the page and the film share the same move.
  function send({ hash = `${hex(2)}…${hex(2)}`, time = clockNow(), via = route } = {}) {
    const lane = lanes.find((l) => l.dataset.lane === via);
    const pkt = lane.querySelector('[data-lane-pkt]');
    const fill = lane.querySelector('.lane__fill');
    const wire = lane.querySelector('.lane__wire');
    const r = ROUTES[via];
    const tl = gsap.timeline();
    tl.call(() => { clear(); status.textContent = 'Prepared on the device. Sending.'; })
      .fromTo(file, { scale: 1 }, { scale: 1.08, duration: 0.18, yoyo: true, repeat: 1, ease: 'power2.out', transformOrigin: 'left center' })
      .set(pkt, { opacity: 1, x: 0 })
      .to(pkt, { x: () => wire.clientWidth - pkt.offsetWidth, duration: r.time, ease: 'ink' }, '>')
      .to(fill, { scaleX: 1, duration: r.time, ease: 'ink' }, '<')
      .set(pkt, { opacity: 0 })
      .call(() => {
        stage.classList.add('is-done');
        kind.textContent = r.kind;
        status.textContent = r.say;
        const row = document.createElement('tr');
        row.className = 'is-new';
        [hash, '1.1 MB', 'application/pdf', via, time].forEach((v) => { const td = document.createElement('td'); td.textContent = v; row.appendChild(td); });
        chain.querySelectorAll('.is-new').forEach((el) => el.classList.remove('is-new'));
        chain.prepend(row);
        while (chain.children.length > 4) chain.lastElementChild.remove();
        gsap.from(row, { opacity: 0, duration: 0.4 });
      })
      .fromTo(got, { scale: 0.6 }, { scale: 1, duration: 0.45, ease: 'back.out(2.2)', transformOrigin: 'left center' })
      .to(fill, { opacity: 0.4, duration: 0.5 }, '<');
    return tl;
  }

  const play = () => {
    if (running) return;
    button.disabled = true;
    running = send();
    running.eventCallback('onComplete', () => { running = null; button.disabled = false; });
  };
  button.addEventListener('click', play);
  if (!film && autoplay()) onFirstView(stage, play);

  return { send, select: (id) => group.select(lanes.findIndex((l) => l.dataset.lane === id)) };
}
