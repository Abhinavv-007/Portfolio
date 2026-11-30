// Clex AI: the request never changes; the provider behind it does.
import { gsap } from '../core/motion.js';
import { radioGroup, onFirstView, autoplay } from './util.js';

const TOKENS = ['Same', ' request', ' shape.', ' Different', ' provider.', ' The', ' stream', ' comes', ' back', ' untouched.'];

export function initClexAi(root, { film = false } = {}) {
  const stage = root.querySelector('.gate');
  const provs = [...root.querySelectorAll('[data-prov]')];
  const model = root.querySelector('[data-gate-model]');
  const stream = root.querySelector('[data-gate-stream]');
  const out = root.querySelector('[data-gate-out]');
  const button = root.querySelector('[data-gate-send]');
  const status = root.querySelector('[data-fig-status]');
  const node = root.querySelector('.gate__node');
  let current = provs[0];
  let running = null;

  const group = radioGroup(provs, (b) => {
    current = b;
    model.textContent = `"${b.dataset.model}"`;
    gsap.fromTo(model, { color: '#ffffff' }, { color: '#c9a24c', duration: 0.9, ease: 'power2.out', clearProps: 'color' });
    if (!film) status.textContent = `${b.querySelector('.prov__name').textContent} will answer. Nothing else in your code changed.`;
  });

  function send({ via } = {}) {
    const target = via ? provs.find((p) => p.dataset.prov === via) : current;
    const name = target.querySelector('.prov__name').textContent;
    const wire = target.querySelector('.prov__wire i');
    const tl = gsap.timeline();
    tl.call(() => {
      stream.textContent = '';
      out.textContent = '';
      stage.classList.add('is-streaming');
      status.textContent = `Routed to ${name}. Streaming.`;
    })
      .fromTo(node, { scale: 1 }, { scale: 1.1, duration: 0.16, yoyo: true, repeat: 1, ease: 'power2.out' })
      .fromTo(wire, { scaleX: 0 }, { scaleX: 1, duration: 0.4, ease: 'ink' }, '<');
    TOKENS.forEach((tok, i) => {
      tl.call(() => {
        const line = document.createElement('span');
        line.textContent = `data: {"choices":[{"delta":{"content":${JSON.stringify(tok)}}}]}`;
        stream.appendChild(line);
        while (stream.children.length > 4) stream.firstElementChild.remove();
        out.textContent += tok;
      }, null, 0.5 + i * 0.14);
    });
    tl.call(() => {
      const done = document.createElement('span');
      done.textContent = 'data: [DONE]';
      stream.appendChild(done);
      while (stream.children.length > 4) stream.firstElementChild.remove();
      stage.classList.remove('is-streaming');
      status.textContent = `Answered by ${name}, in the shape you already parse.`;
    }, null, 0.5 + TOKENS.length * 0.14 + 0.1);
    tl.to({}, { duration: 0.2 });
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

  return { send, select: (id) => group.select(provs.findIndex((p) => p.dataset.prov === id)) };
}
