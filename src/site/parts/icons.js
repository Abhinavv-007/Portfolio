import { raw } from '../html.js';

// Two arrows drawn to sit on the baseline of the label they follow.
export const arrow = raw('<svg class="arrow" viewBox="0 0 21 14" aria-hidden="true" focusable="false"><path d="M0 7h19M13.5 1.5 19 7l-5.5 5.5" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>');

export const arrowOut = raw('<svg class="arrow arrow--out" viewBox="0 0 14 14" aria-hidden="true" focusable="false"><path d="M2 12 12 2M4.5 2H12v7.5" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>');

export const arrowDown = raw('<svg class="arrow arrow--down" viewBox="0 0 14 21" aria-hidden="true" focusable="false"><path d="M7 0v19M1.5 13.5 7 19l5.5-5.5" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>');

// A printer's registration mark.
export const regmark = raw('<svg class="regmark" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="6.5" fill="none" stroke="currentColor"/><path d="M12 0v24M0 12h24" stroke="currentColor"/></svg>');
