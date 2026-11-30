// F1: the reply coupon. Validates in place, posts JSON to /api/contact, and
// always leaves the reader a way through (a prefilled email) if that fails.
import { gsap, scroller } from '../core/motion.js';
import { env } from '../core/env.js';
import { setMark } from '../core/marks.js';

const EMAIL = 'abhnv@abhnv.in';
const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);

function copyButtons() {
  document.querySelectorAll('[data-copy]').forEach((btn) => {
    const label = btn.querySelector('[data-copy-label]');
    const original = label.textContent;
    let timer = 0;
    btn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(btn.dataset.copy);
        label.textContent = 'Copied';
        btn.classList.add('is-done');
      } catch {
        label.textContent = btn.dataset.copy;
      }
      clearTimeout(timer);
      timer = setTimeout(() => { label.textContent = original; btn.classList.remove('is-done'); }, 2200);
    });
  });
}

function form() {
  const coupon = document.querySelector('[data-coupon]');
  const el = document.querySelector('[data-form]');
  if (!el) return;
  const status = el.querySelector('[data-form-status]');
  const submit = el.querySelector('[data-submit]');
  const submitLabel = el.querySelector('[data-submit-label]');
  const counter = el.querySelector('[data-count-chars]');
  const done = coupon.querySelector('[data-done]');
  const scissors = coupon.querySelector('.coupon__scissors');
  const f = { name: el.elements.name, email: el.elements.email, message: el.elements.message };
  const err = (name) => el.querySelector(`[data-err="${name}"]`);

  const check = (name) => {
    const v = f[name].value.trim();
    let msg = '';
    if (name === 'name' && !v) msg = 'Add your name.';
    if (name === 'email') msg = !v ? 'Add an email address for the reply.' : !isEmail(v) ? 'That email address does not look right.' : '';
    if (name === 'message') msg = !v ? 'Write a message.' : v.length < 10 ? 'Add a little more detail so I can reply usefully.' : '';
    err(name).textContent = msg;
    f[name].setAttribute('aria-invalid', msg ? 'true' : 'false');
    return !msg;
  };
  Object.keys(f).forEach((name) => {
    f[name].addEventListener('blur', () => { if (f[name].value) check(name); });
    f[name].addEventListener('input', () => { if (f[name].getAttribute('aria-invalid') === 'true') check(name); });
  });
  f.message.addEventListener('input', () => { counter.textContent = `${f.message.value.length} / 4000`; });

  // Reason cards preselect the topic, then bring the coupon into view.
  document.querySelectorAll('[data-topic]').forEach((a) => {
    a.addEventListener('click', () => {
      const radio = el.querySelector(`input[name="topic"][value="${a.dataset.topic}"]`);
      if (radio) radio.checked = true;
      setTimeout(() => f.name.focus({ preventScroll: true }), env.reduce ? 0 : 900);
    });
  });
  const preset = new URLSearchParams(location.search).get('topic');
  if (preset) { const radio = el.querySelector(`input[name="topic"][value="${CSS.escape(preset)}"]`); if (radio) radio.checked = true; }

  const fail = (message) => {
    const topic = el.querySelector('input[name="topic"]:checked');
    const subject = encodeURIComponent(topic ? topic.nextElementSibling.textContent : 'Hello');
    const body = encodeURIComponent(f.message.value);
    status.className = 'coupon__status is-error';
    status.textContent = `${message} `;
    const a = document.createElement('a');
    a.href = `mailto:${EMAIL}?subject=${subject}&body=${body}`;
    a.textContent = 'Send it as an email instead.';
    status.appendChild(a);
  };

  const succeed = () => {
    const sentMark = done.querySelector('[data-mark]');
    const show = () => {
      el.hidden = true;
      done.hidden = false;
      done.focus({ preventScroll: true });
    };
    // Hold the coupon's size so nothing below it jumps when the form goes.
    const box = coupon.getBoundingClientRect();
    coupon.style.minHeight = `${Math.round(box.height)}px`;
    if (env.reduce) { show(); setMark(sentMark, 1); return; }
    const plane = coupon.querySelector('[data-plane]');
    const up = -(box.top + box.height / 2 + 260);
    const proxy = { p: 0 };
    // The sheet folds down to a dart, the dart leaves by the top of the
    // screen, and only then does the page say so.
    gsap.timeline()
      .to(scissors, { x: box.width - 56, duration: 0.5, ease: 'power2.inOut' })
      .to(el, { scale: 0.18, rotation: -14, autoAlpha: 0, duration: 0.55, ease: 'power3.in' }, 0.3)
      .set(plane, { visibility: 'visible' }, 0.62)
      .fromTo(plane, { scale: 0.3, rotation: -40, x: 0, y: 0 }, { scale: 1, rotation: -8, duration: 0.35, ease: 'back.out(2)' }, 0.62)
      .to(plane, { y: 26, x: -30, rotation: -22, duration: 0.3, ease: 'power2.out' }, 0.98)
      .to(plane, { y: up, x: Math.min(260, window.innerWidth * 0.3), rotation: 18, scale: 0.55, duration: 0.85, ease: 'power3.in' }, 1.24)
      .set(plane, { visibility: 'hidden' })
      .call(show)
      .set(el, { clearProps: 'all' })
      .fromTo(done.children, { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: 0.8, stagger: 0.1, ease: 'press' })
      .to(proxy, { p: 1, duration: 0.6, ease: 'ink', onUpdate: () => setMark(sentMark, proxy.p) }, '-=0.5');
  };

  coupon.querySelector('[data-again]').addEventListener('click', () => {
    el.reset();
    counter.textContent = '0 / 4000';
    status.textContent = '';
    status.className = 'coupon__status';
    done.hidden = true;
    el.hidden = false;
    coupon.style.minHeight = '';
    gsap.set(scissors, { x: 0 });
    setMark(done.querySelector('[data-mark]'), 0);
    f.name.focus();
  });

  el.addEventListener('submit', async (e) => {
    e.preventDefault();
    const ok = ['name', 'email', 'message'].map(check);
    if (ok.includes(false)) {
      const first = ['name', 'email', 'message'][ok.indexOf(false)];
      f[first].focus();
      status.className = 'coupon__status is-error';
      status.textContent = 'Three fields need a second look.'.replace('Three', ['One', 'Two', 'Three'][ok.filter((x) => !x).length - 1]).replace('fields need', ok.filter((x) => !x).length === 1 ? 'field needs' : 'fields need');
      return;
    }
    submit.setAttribute('aria-busy', 'true');
    submitLabel.textContent = 'Sending';
    status.className = 'coupon__status';
    status.textContent = 'On its way.';
    try {
      const topic = el.querySelector('input[name="topic"]:checked');
      const res = await fetch(el.action, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ name: f.name.value, email: f.email.value, message: f.message.value, topic: topic ? topic.value : 'other', website: el.elements.website.value })
      });
      let data = null;
      try { data = await res.json(); } catch {}
      if (res.ok && data && data.ok) succeed();
      else fail((data && data.error) || 'The form could not send that just now.');
    } catch {
      fail('The network dropped that message.');
    } finally {
      submit.removeAttribute('aria-busy');
      submitLabel.textContent = 'Send it';
    }
  });
}

export function setup() {
  copyButtons();
  form();
}
