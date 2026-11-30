import { env } from '../core/env.js';

// Buttons with role="radio" inside a role="radiogroup": arrow keys move the
// choice, only the chosen one sits in the tab order.
export function radioGroup(buttons, onSelect) {
  const select = (i, focus) => {
    buttons.forEach((b, n) => {
      b.setAttribute('aria-checked', String(n === i));
      b.tabIndex = n === i ? 0 : -1;
    });
    if (focus) buttons[i].focus();
    onSelect(buttons[i], i);
  };
  buttons.forEach((b, i) => {
    b.tabIndex = b.getAttribute('aria-checked') === 'true' ? 0 : -1;
    b.addEventListener('click', () => select(i, false));
    b.addEventListener('keydown', (e) => {
      const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      if (!step) return;
      e.preventDefault();
      select((i + step + buttons.length) % buttons.length, true);
    });
  });
  return { select: (i) => select(i, false) };
}

// Run something the first time an element is properly on screen.
export function onFirstView(el, fn, threshold = 0.45) {
  if (!('IntersectionObserver' in window)) return fn();
  const io = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    io.disconnect();
    fn();
  }, { threshold });
  io.observe(el);
}

export const hex = (n) => {
  const bytes = new Uint8Array(n);
  crypto.getRandomValues(bytes);
  return [...bytes].map((b) => b.toString(16).padStart(2, '0')).join('');
};

export const clockNow = () => new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }).format(new Date());

export const autoplay = () => !env.reduce;
