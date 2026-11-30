import { html, raw } from '../html.js';
import { profile, socials } from '../../data/content.js';
import { arrowOut } from './icons.js';

// The five marks, as drawn for the previous edition of this site.
const ICONS = {
  LinkedIn: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4.98 3.5a2.5 2.5 0 1 1 .02 5 2.5 2.5 0 0 1-.02-5ZM3 9.75h4v11.25H3V9.75ZM10 9.75h3.83v1.55h.05c.53-.95 1.83-1.95 3.77-1.95 4.03 0 4.78 2.51 4.78 5.78V21H18.6v-5.07c0-1.21-.02-2.77-1.78-2.77-1.78 0-2.05 1.31-2.05 2.67V21H10V9.75Z"/></svg>',
  GitHub: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.18-3.37-1.18-.45-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.61.07-.61 1.01.07 1.54 1.04 1.54 1.04.9 1.53 2.36 1.09 2.94.83.09-.65.35-1.09.64-1.34-2.22-.25-4.56-1.11-4.56-4.94 0-1.09.39-1.99 1.03-2.69-.1-.25-.45-1.27.1-2.65 0 0 .84-.27 2.75 1.03A9.6 9.6 0 0 1 12 6.84c.85 0 1.71.11 2.51.34 1.91-1.3 2.75-1.03 2.75-1.03.55 1.38.2 2.4.1 2.65.64.7 1.03 1.6 1.03 2.69 0 3.84-2.34 4.69-4.57 4.93.36.31.68.92.68 1.86v2.76c0 .26.18.58.69.48A10 10 0 0 0 12 2Z"/></svg>',
  Instagram: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect x="4" y="4" width="16" height="16" rx="4.4" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="12" cy="12" r="3.65" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="16.75" cy="7.25" r="1.15"/></svg>',
  X: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M17.53 3H20.5l-6.49 7.42L21.5 21h-5.94l-4.66-6.06L5.5 21H2.5l6.95-7.94L2.5 3h6.06l4.21 5.56L17.53 3Zm-1.04 16.2h1.65L7.6 4.7H5.84l10.65 14.5Z"/></svg>',
  Bugcrowd: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 3.2c-1.6 0-2.9 1.1-3.2 2.6h6.4c-.3-1.5-1.6-2.6-3.2-2.6Zm-4.9 3.9a1 1 0 0 0-1.3 1.5l1.6 1.1C7.1 10.4 7 11.2 7 12H4.5a1 1 0 1 0 0 2H7c.1.9.3 1.7.7 2.4l-1.9 1.3a1 1 0 1 0 1.1 1.7l1.8-1.2c.8.9 1.9 1.5 3.3 1.7V9.5h-2.3l-2.6-2.4Zm9.8 0-2.6 2.4H12v10.4c1.4-.2 2.5-.8 3.3-1.7l1.8 1.2a1 1 0 1 0 1.1-1.7l-1.9-1.3c.4-.7.6-1.5.7-2.4h2.5a1 1 0 1 0 0-2H17c0-.8-.1-1.6-.4-2.3l1.6-1.1a1 1 0 1 0-1.3-1.5Z"/></svg>'
};

export const socialIcon = (label) => raw(ICONS[label] || '');

const handle = (url) => url.replace(/\/+$/, '').split('/').pop();

export const allSocials = [{ label: 'Bugcrowd', url: profile.bugcrowd.url }, ...socials].map((s) => ({ ...s, handle: handle(s.url) }));

// Five tiles. On hover the tile lifts off the page, fills with ink from the
// foot, and its mark rolls over to a second, highlighted copy.
export function socialTiles() {
  return html`
  <ul class="socials" data-assemble>
    ${allSocials.map((s) => html`
    <li>
      <a class="social" href="${s.url}" target="_blank" rel="me noopener">
        <span class="social__ico" aria-hidden="true"><span>${socialIcon(s.label)}${socialIcon(s.label)}</span></span>
        <span class="social__go" aria-hidden="true">${arrowOut}</span>
        <span class="social__name">${s.label}</span>
        <span class="social__handle">@${s.handle}</span>
      </a>
    </li>`)}
  </ul>`;
}
