// Contact form handler (Cloudflare Pages Function, POST /api/contact).
// Takes a JSON body from the reply coupon and relays it through Resend.
// What the client sees is deliberately generic: configuration and provider
// details stay in the function logs.
//
// Environment: RESEND_API_KEY (required), CONTACT_TO_EMAIL and
// CONTACT_FROM_EMAIL (optional).

const RESEND = 'https://api.resend.com/emails';
const TO = 'abhnv@abhnv.in';
const FROM = 'abhnv.in <abhnv@abhnv.in>';
const MAX_BODY = 12_000;
const LIMIT = 5;
const WINDOW_SECONDS = 15 * 60;
const ORIGINS = new Set(['https://abhnv.in', 'https://www.abhnv.in']);

const TOPICS = {
  'security-research': 'Security research',
  'product-security': 'Product security review',
  'vulnerability-report': 'Vulnerability report about one of my products',
  build: 'Build or product work',
  other: 'Something else'
};

const json = (body, status = 200) => new Response(JSON.stringify(body), {
  status,
  headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' }
});

const strip = (value, max) => String(value ?? '').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim().slice(0, max);
// Name and email end up in the subject and headers, so they must stay on one line.
const line = (value, max) => strip(String(value ?? '').replace(/[\r\n\u2028\u2029]+/g, ' '), max);
const isEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);
const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' }[c]));

// A light per-address throttle held in the edge cache, so the form cannot be
// used to pump mail through the relay. No binding needed; the count is per
// data centre, which is enough to stop one script hammering it.
async function throttled(request) {
  const ip = request.headers.get('cf-connecting-ip');
  if (!ip || typeof caches === 'undefined' || !caches.default) return false;
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(ip));
  const id = Array.from(new Uint8Array(digest).slice(0, 12), (b) => b.toString(16).padStart(2, '0')).join('');
  const key = new Request(`https://abhnv.in/__ratelimit/contact/${id}`);
  const hit = await caches.default.match(key);
  const count = hit ? Number(await hit.text()) || 0 : 0;
  if (count >= LIMIT) return true;
  await caches.default.put(key, new Response(String(count + 1), { headers: { 'cache-control': `public, max-age=${WINDOW_SECONDS}` } }));
  return false;
}

export function onRequestGet() {
  return json({
    ok: true,
    method: 'POST',
    contentType: 'application/json',
    fields: {
      name: 'required, up to 120 characters',
      email: 'required, a reply-to address',
      topic: `optional, one of: ${Object.keys(TOPICS).join(', ')}`,
      message: 'required, 10 to 4000 characters'
    },
    note: 'Vulnerability reports about abhnv.in or my products are welcome. See /.well-known/security.txt.'
  });
}

export function onRequestOptions() {
  return new Response(null, { status: 204, headers: { 'cache-control': 'public, max-age=86400' } });
}

export async function onRequestPost({ request, env }) {
  // Browsers always send Origin on a POST. A form on another site has no
  // business submitting here; tools without an Origin (curl) are still served.
  const origin = request.headers.get('origin');
  if (origin && !ORIGINS.has(origin) && origin !== new URL(request.url).origin) {
    return json({ ok: false, error: 'Send the form from abhnv.in.' }, 403);
  }
  if (!(request.headers.get('content-type') || '').toLowerCase().includes('application/json')) {
    return json({ ok: false, error: 'Send the form as JSON.' }, 415);
  }
  if (Number(request.headers.get('content-length') || 0) > MAX_BODY) {
    return json({ ok: false, error: 'That message is too long. Keep it under 4000 characters.' }, 413);
  }

  let payload;
  try {
    const raw = await request.text();
    if (raw.length > MAX_BODY) return json({ ok: false, error: 'That message is too long. Keep it under 4000 characters.' }, 413);
    payload = JSON.parse(raw);
  } catch {
    return json({ ok: false, error: 'The form data could not be read. Try again.' }, 400);
  }
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    return json({ ok: false, error: 'The form data could not be read. Try again.' }, 400);
  }

  // Honeypot: bots fill the hidden field, people never see it.
  if (strip(payload.website, 200)) return json({ ok: true });

  const name = line(payload.name, 120);
  const email = line(payload.email, 160);
  const message = strip(payload.message, 4000);
  const topic = TOPICS[strip(payload.topic, 40)] || TOPICS.other;

  if (!name || !email || !message) return json({ ok: false, error: 'Add your name, an email address and a message.' }, 400);
  if (!isEmail(email)) return json({ ok: false, error: 'That email address does not look right.' }, 400);
  if (message.length < 10) return json({ ok: false, error: 'Add a little more detail so I can reply usefully.' }, 400);

  try {
    if (await throttled(request)) {
      return json({ ok: false, error: 'Too many messages from this network. Try again in a little while, or email abhnv@abhnv.in.' }, 429);
    }
  } catch (error) {
    console.error('contact: rate limit check failed', error);
  }

  if (!env || !env.RESEND_API_KEY) {
    console.error('contact: RESEND_API_KEY is not bound on this deployment');
    return json({ ok: false, error: 'The form is not available right now. Email abhnv@abhnv.in directly.' }, 503);
  }

  const subject = `[abhnv.in] ${topic}: ${name}`;
  const text = [`Topic: ${topic}`, `From: ${name} <${email}>`, '', message].join('\n');
  const html = `<p><strong>Topic:</strong> ${escapeHtml(topic)}</p><p><strong>From:</strong> ${escapeHtml(name)} &lt;${escapeHtml(email)}&gt;</p><hr><p style="white-space:pre-wrap">${escapeHtml(message)}</p>`;

  try {
    const res = await fetch(RESEND, {
      method: 'POST',
      headers: { authorization: `Bearer ${env.RESEND_API_KEY}`, 'content-type': 'application/json' },
      body: JSON.stringify({
        from: strip(env.CONTACT_FROM_EMAIL || FROM, 200),
        to: [strip(env.CONTACT_TO_EMAIL || TO, 200)],
        reply_to: email,
        subject,
        text,
        html
      })
    });
    if (!res.ok) {
      console.error('contact: provider refused the message', res.status, (await res.text()).slice(0, 300));
      return json({ ok: false, error: 'The message could not be sent just now. Email abhnv@abhnv.in directly.' }, 502);
    }
  } catch (error) {
    console.error('contact: provider request failed', error);
    return json({ ok: false, error: 'The message could not be sent just now. Email abhnv@abhnv.in directly.' }, 502);
  }

  return json({ ok: true });
}
