// A very small templating helper. `html` escapes every interpolated value
// unless it is already markup produced by `html` or wrapped in `raw`.

const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

export const esc = (value) => String(value).replace(/[&<>"']/g, (c) => ESC[c]);

class Markup {
  constructor(s) { this.s = s; }
  toString() { return this.s; }
}

export const raw = (s) => new Markup(String(s));

const render = (v) => {
  if (v == null || v === false || v === true) return '';
  if (v instanceof Markup) return v.s;
  if (Array.isArray(v)) return v.map(render).join('');
  return esc(v);
};

export function html(strings, ...values) {
  let out = '';
  for (let i = 0; i < strings.length; i++) {
    out += strings[i];
    if (i < values.length) out += render(values[i]);
  }
  return new Markup(out);
}

// Conditional attribute: attr('aria-current', isCurrent && 'page')
export const attr = (name, value) => (value == null || value === false ? '' : raw(` ${name}="${esc(value === true ? '' : value)}"`));

// Keeps the last two words of a line together so headlines never strand one.
export const nowidow = (text) => {
  const s = String(text);
  const i = s.lastIndexOf(' ');
  return i > 0 && s.length - i < 14 ? s.slice(0, i) + '\u00A0' + s.slice(i + 1) : s;
};
