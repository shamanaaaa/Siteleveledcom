import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const fixtures = fs.mkdtempSync(path.join(os.tmpdir(), 'siteleveled-audit-test-'));
process.env.NODE_ENV = 'production';
process.env.SEO_AUDIT_DIR = fixtures;
process.env.SEO_AUDIT_ACCESS_CODE = 'fixture-code';
process.env.SEO_AUDIT_ADMIN_TOKEN = '';
const id = '11111111-1111-4111-8111-111111111111';
const doneId = '22222222-2222-4222-8222-222222222222';
const legacy = 'Audit trval príliš dlho a bol zastavený. Skúste to prosím neskôr.';
for (const [jobId, status, error] of [[id, 'failed', legacy], [doneId, 'done']]) {
  fs.mkdirSync(path.join(fixtures, jobId, 'report'), { recursive: true });
  fs.writeFileSync(path.join(fixtures, jobId, 'job.json'), JSON.stringify({ id: jobId, site: 'https://example.test', status, error, createdAt: Date.now(), finishedAt: Date.now() }));
}
fs.writeFileSync(path.join(fixtures, doneId, 'report/ci-result.json'), JSON.stringify({ summary: {}, routes: [{ path: '/', score: 0.9 }] }));
// Fixture domain validation never contacts DNS or starts a live scan.
const dns = require('node:dns').promises;
const lookup = dns.lookup;
dns.lookup = async () => [{ address: '93.184.216.34', family: 4 }];
const { app, FORMS, CONTEST_END, buildConfirmationEmail } = require('../server/index.js');
const { publicError } = require('../server/publicErrors.js');
const formGuard = require('../server/formGuard.js');
let server, base;
const sent = [];
before(async () => {
  app.locals.mailTransport = { sendMail: async mail => { sent.push(mail); return { messageId: 'fixture' }; } };
  server = app.listen(0, '127.0.0.1');
  await new Promise(resolve => server.once('listening', resolve));
  base = `http://127.0.0.1:${server.address().port}`;
});
after(async () => { dns.lookup = lookup; await new Promise(resolve => server.close(resolve)); fs.rmSync(fixtures, { recursive: true, force: true }); });
const post = (route, body, headers = {}) => fetch(base + route, { method: 'POST', headers: { 'Content-Type': 'application/json', ...headers }, body: JSON.stringify(body) });
test('missing locale remains Slovak; English confirmations, owner language, stable values, and escaping', async () => {
  const fields = { name: '<Alex>', email: 'alex@example.test', company: 'Test project', hasWeb: 'ano', webUrl: 'https://example.test', goal: ['Iné'], goalOther: 'Details', elapsed: 5000 };
  for (const locale of [undefined, 'sk', 'en']) for (const source of [undefined, 'kontakt']) {
    sent.length = 0;
    formGuard.reset();
    const response = await post('/api/navrh', { ...fields, locale, source });
    assert.equal(response.status, 200);
    assert.equal(sent.length, 2);
    assert.match(sent[0].html, locale === 'en' ? /English \(en\)/ : /Slovenčina \(sk\)/);
    assert.match(sent[0].html, /Iné – Details/);
    assert.match(sent[1].html, locale === 'en' ? /<html lang="en">/ : /<html lang="sk">/);
    assert.match(sent[1].html, /&lt;Alex&gt;/);
    assert.ok(!sent[1].html.includes('<Alex>'));
    assert.match(sent[1].html, locale === 'en' ? /en\/privacy/ : /ochrana-osobnych-udajov/);
    assert.match(sent[1].subject, locale === 'en' ? /We received/ : /Dostali sme/);
    if (locale === 'en') { assert.ok(!sent[1].html.includes('24')); assert.match(sent[1].html, /by email/); }
    assert.ok(!sent[1].html.includes('/vianoce/'));
  }
});
test('invalid locale and form validation return stable codes, without email', async () => {
  sent.length = 0;
  for (const locale of ['fr', null, 5, {}]) {
    const response = await post('/api/navrh', { locale });
    assert.equal(response.status, 400);
    assert.equal((await response.json()).code, 'INVALID_LOCALE');
  }
  assert.equal((await (await post('/api/navrh', { locale: 'en' })).json()).code, 'REQUIRED_FIELDS');
  const invalid = await post('/api/navrh', { locale: 'en', name: 'Alex', company: 'Test', email: 'bad' });
  assert.equal((await invalid.json()).error, 'Enter a valid email address.');
  assert.equal(sent.length, 0);
});
test('giveaway entries need the project, the reason, a profile and consent, and close after the deadline', async () => {
  const entry = {
    source: 'sutaz', locale: 'sk', name: 'Jana Nová', email: 'jana@example.test', company: 'Kaviareň U Mlyna',
    about: 'Kaviareň v Nitre', goal: 'Redizajn webu', hasWeb: 'ano', webUrl: 'https://example.test',
    notes: 'Starý web <nefunguje> na mobile.', socialMedia: 'Jana Nová', consent: true, elapsed: 30000,
  };
  const now = Date.now;
  try {
    Date.now = () => CONTEST_END - 1000;
    for (const missing of ['about', 'goal', 'notes', 'socialMedia']) {
      sent.length = 0;
      formGuard.reset();
      const response = await post('/api/navrh', { ...entry, [missing]: '' });
      assert.equal(response.status, 400, missing);
      assert.equal((await response.json()).code, 'REQUIRED_FIELDS');
    }
    assert.equal((await post('/api/navrh', { ...entry, consent: 'yes' })).status, 400);
    // The other forms don't need any of these
    formGuard.reset();
    assert.equal((await post('/api/navrh', { ...entry, source: undefined, about: '', goal: '', notes: '', socialMedia: '', consent: undefined })).status, 200);

    sent.length = 0;
    formGuard.reset();
    // Even from the English site the entrant gets the Slovak confirmation: the giveaway runs in Slovak
    const accepted = await post('/api/navrh', { ...entry, locale: 'en' });
    assert.equal(accepted.status, 200);
    assert.equal(sent.length, 2);
    assert.match(sent[0].subject, /^Súťaž – Jana Nová \(Kaviareň U Mlyna\)$/);
    assert.match(sent[0].html, /Nová prihláška do vianočnej súťaže/);
    assert.match(sent[0].html, /Prečo práve oni:<br>Starý web &lt;nefunguje&gt; na mobile\./);
    assert.match(sent[0].html, /Redizajn webu/);
    assert.match(sent[0].html, /Kaviareň v Nitre/);
    assert.equal(sent[1].subject, 'Ste vo vianočnej súťaži – siteleveled.com');
    assert.match(sent[1].html, /<html lang="sk">/);
    assert.match(sent[1].html, /21\. decembra/);
    assert.match(sent[1].html, /zľavu 20 %/);
    // Buttons back to the entrant's postcard and to the giveaway posts
    assert.ok(sent[1].html.includes('https://siteleveled.com/vianoce/?nazov=Kaviare%C5%88%20U%20Mlyna&amp;popis=Kaviare%C5%88%20v%20Nitre#pohladnica'));
    assert.match(sent[1].html, /href="https:\/\/www\.facebook\.com\/[^"]+"[^>]*>Súťažný príspevok na Facebooku/);
    assert.match(sent[1].html, /href="https:\/\/www\.instagram\.com\/[^"]+"[^>]*>Príspevok na Instagrame/);

    sent.length = 0;
    formGuard.reset();
    Date.now = () => CONTEST_END + 1000;
    const late = await post('/api/navrh', entry);
    assert.equal(late.status, 400);
    const json = await late.json();
    assert.equal(json.code, 'CONTEST_CLOSED');
    assert.match(json.error, /20\. decembra/);
    assert.equal(sent.length, 0);
    // Ordinary enquiries carry on after the giveaway
    assert.equal((await post('/api/navrh', { ...entry, source: undefined })).status, 200);
  } finally {
    Date.now = now;
    formGuard.reset();
  }
});
test('bots get a silent success when sent too fast, nothing is emailed', async () => {
  const warn = console.warn;
  console.warn = () => {};
  try {
    for (const extra of [{ elapsed: 600 }, { website: 'https://spam.test', elapsed: 600 }]) {
      sent.length = 0;
      formGuard.reset();
      const response = await post('/api/navrh', { locale: 'en', name: 'Alex', company: 'Example', email: 'alex@example.test', source: 'kontakt', ...extra });
      assert.equal(response.status, 200);
      assert.deepEqual(await response.json(), { ok: true });
      assert.equal(sent.length, 0);
    }
  } finally { console.warn = warn; }
});
test('suspicious enquiries reach the owner marked, without a confirmation to the address typed in', async () => {
  formGuard.reset();
  // The 2026-11-11 spam: "..." in the address is not valid at all
  const spam = { locale: 'en', source: 'kontakt', name: 'YtGulMDpoAWikzOn', company: 'Srcipqucg LLC', notes: 'mCroDxXDLqOeFPzBqHhPyZEW', elapsed: 5000 };
  sent.length = 0;
  const invalid = await post('/api/navrh', { ...spam, email: 'de.v.i.n...r.uet.z.el@gmail.com' });
  assert.equal(invalid.status, 400);
  assert.equal((await invalid.json()).code, 'INVALID_EMAIL');
  // One soft sign each: random letters, a dotted Gmail, no fill time
  for (const body of [{ ...spam, email: 'alex@example.test' }, { locale: 'en', name: 'Alex', company: 'Example', email: 'de.v.i.n.r.uet.z.el@gmail.com', elapsed: 5000 }, { locale: 'sk', name: 'Alex', company: 'Example', email: 'alex@example.test' }]) {
    sent.length = 0;
    const response = await post('/api/navrh', body);
    assert.equal(response.status, 200);
    assert.equal(sent.length, 1);
    assert.match(sent[0].subject, /^\[Možný spam\] /);
    assert.match(sent[0].html, /Možný spam/);
  }
  assert.match(sent[0].html, /odoslané mimo formulára/);
  // The 2026-11-12 owner test: autofill put their address into the hidden field
  sent.length = 0;
  const autofilled = await post('/api/navrh', { locale: 'sk', source: 'kontakt', name: 'Mário Doman', company: 'SiteLeveled', email: 'info@siteleveled.com', website: 'info@siteleveled.com', elapsed: 40000 });
  assert.equal(autofilled.status, 200);
  assert.equal(sent.length, 1);
  assert.match(sent[0].subject, /^\[Možný spam\] /);
  assert.match(sent[0].html, /vyplnené skryté pole/);
  // Two soft signs together are a bot, dropped with a silent success: the 2026-11-11 spam (random
  // letters, dotted Gmail) and the 2026-11-12 flood (hidden field filled, random letters)
  const warn = console.warn;
  console.warn = () => {};
  try {
    for (const body of [{ ...spam, email: 'de.v.i.n.r.uet.z.el@gmail.com' }, { locale: 'sk', source: 'kontakt', name: 'cQlAmacoTfPirnWRkbQrThwQ', company: 'Cbcbpq LLC', email: 'bot@example.test', website: 'x', elapsed: 9000 }]) {
      sent.length = 0;
      formGuard.reset();
      const response = await post('/api/navrh', body);
      assert.equal(response.status, 200);
      assert.deepEqual(await response.json(), { ok: true });
      assert.equal(sent.length, 0);
    }
  } finally { console.warn = warn; }
  for (const value of ['Mário Doman', 'SiteLeveled', 'McDonald', 'JavaScriptDev', 'Zuzana Kondeková', 'Srcipqucg LLC']) assert.equal(formGuard.looksRandom(value), false, value);
  for (const value of ['YtGulMDpoAWikzOn', 'mCroDxXDLqOeFPzBqHhPyZEW']) assert.equal(formGuard.looksRandom(value), true, value);
});
test('with Turnstile on, an enquiry needs a token Cloudflare accepts', async () => {
  const realFetch = globalThis.fetch;
  const asked = [];
  // Cloudflare's answer is faked: "good" passes, "down" means Cloudflare can't be reached
  globalThis.fetch = async (url, options) => {
    if (!String(url).startsWith('https://challenges.cloudflare.com/')) return realFetch(url, options);
    const body = JSON.parse(options.body);
    asked.push(body);
    if (body.response === 'down') throw new TypeError('fetch failed');
    return new Response(JSON.stringify({ success: body.response === 'good' }), { headers: { 'Content-Type': 'application/json' } });
  };
  process.env.TURNSTILE_SECRET_KEY = 'fixture-secret';
  const warn = console.warn;
  console.warn = () => {};
  try {
    const body = { locale: 'en', source: 'kontakt', name: 'Alex', company: 'Example', email: 'alex@example.test', elapsed: 5000 };
    for (const turnstile of [undefined, 'bad']) {
      sent.length = 0;
      formGuard.reset();
      const response = await post('/api/navrh', { ...body, turnstile });
      assert.equal(response.status, 400);
      const failure = await response.json();
      assert.equal(failure.code, 'CAPTCHA_FAILED');
      assert.match(failure.error, /info@siteleveled\.com/);
      assert.equal(sent.length, 0);
    }
    sent.length = 0;
    formGuard.reset();
    assert.equal((await post('/api/navrh', { ...body, turnstile: 'good' })).status, 200);
    assert.equal(sent.length, 2);
    assert.doesNotMatch(sent[0].subject, /Možný spam/);
    // The 2026-11-12 owner test: autofill put a web address into the hidden field
    sent.length = 0;
    formGuard.reset();
    assert.equal((await post('/api/navrh', { ...body, website: 'https://www.aaa.sk', turnstile: 'good' })).status, 200);
    assert.equal(sent.length, 2);
    assert.doesNotMatch(sent[0].subject, /Možný spam/);
    // Cloudflare down: the enquiry still arrives, marked, without a confirmation
    sent.length = 0;
    formGuard.reset();
    assert.equal((await post('/api/navrh', { ...body, turnstile: 'down' })).status, 200);
    assert.equal(sent.length, 1);
    assert.match(sent[0].subject, /^\[Možný spam\] /);
    assert.match(sent[0].html, /overenie Cloudflare neodpovedalo/);
    // No token means no call; the visitor's IP never goes to Cloudflare
    assert.deepEqual(asked, ['bad', 'good', 'good', 'down'].map(response => ({ secret: 'fixture-secret', response })));
  } finally {
    globalThis.fetch = realFetch;
    delete process.env.TURNSTILE_SECRET_KEY;
    console.warn = warn;
  }
});
test('more than five enquiries an hour from one address are refused with a localized error', async () => {
  formGuard.reset();
  const body = { locale: 'en', name: 'Alex', company: 'Example', email: 'alex@example.test', elapsed: 5000 };
  for (let i = 0; i < 5; i++) assert.equal((await post('/api/navrh', body)).status, 200);
  sent.length = 0;
  const limited = await post('/api/navrh', body);
  assert.equal(limited.status, 429);
  const json = await limited.json();
  assert.equal(json.code, 'FORM_LIMIT');
  assert.match(json.error, /Too many messages/);
  assert.equal(sent.length, 0);
  formGuard.reset();
});
test('mail transport failure returns the localized stable error', async () => {
  const transport = app.locals.mailTransport;
  const log = console.error;
  console.error = () => {};
  app.locals.mailTransport = { sendMail: async () => { throw new Error('fixture transport failure'); } };
  try {
    formGuard.reset();
    const response = await post('/api/navrh', { locale: 'en', name: 'Alex', company: 'Example', email: 'alex@example.test', elapsed: 5000 });
    assert.equal(response.status, 500);
    assert.equal((await response.json()).code, 'MAIL_FAILED');
  } finally { app.locals.mailTransport = transport; console.error = log; }
});
test('persisted audit failures and reused results are localized per request, without changing the stored job', async () => {
  for (const locale of ['en', 'sk', 'en']) {
    const failed = await (await fetch(`${base}/api/seo-audit/${id}`, { headers: { 'X-Site-Locale': locale } })).json();
    assert.equal(failed.code, 'AUDIT_TIMEOUT');
    assert.match(failed.error, locale === 'en' ? /too long/ : /príliš dlho/);
    const reused = await (await post('/api/seo-audit', { url: 'https://example.test', accessCode: 'fixture-code' }, { 'X-Site-Locale': locale })).json();
    assert.equal(reused.id, doneId);
    assert.equal(reused.result.pages.length, 1);
  }
  const persisted = JSON.parse(fs.readFileSync(path.join(fixtures, id, 'job.json')));
  assert.equal(persisted.error, legacy);
  assert.equal(persisted.locale, undefined);
});
test('public audit validation, access, expiry, and historical errors expose codes', async () => {
  const bad = await post('/api/seo-audit', { url: 'example.test', accessCode: 'wrong' }, { 'X-Site-Locale': 'en' });
  assert.equal(bad.status, 403);
  assert.deepEqual(await bad.json(), { error: 'Incorrect access code.', code: 'AUDIT_ACCESS' });
  const missing = await fetch(base + '/api/seo-audit/unknown', { headers: { 'X-Site-Locale': 'en' } });
  assert.equal(missing.status, 404);
  assert.equal((await missing.json()).code, 'AUDIT_EXPIRED');
  for (const [url, code] of [['', 'URL_REQUIRED'], ['ftp://example.test', 'URL_PROTOCOL'], ['http://user:pass@example.test', 'URL_CREDENTIALS'], ['http://example.test:8080', 'URL_PORT'], ['http://127.0.0.1', 'URL_DOMAIN']]) {
    const response = await post('/api/seo-audit', { url, accessCode: 'fixture-code' }, { 'X-Site-Locale': 'en' });
    assert.equal(response.status, 400); assert.equal((await response.json()).code, code);
  }
  for (const code of ['AUDIT_BUSY', 'AUDIT_RESTARTED', 'AUDIT_TIMEOUT', 'AUDIT_START_FAILED', 'AUDIT_UNREACHABLE', 'AUDIT_ROBOTS', 'AUDIT_RESULT']) {
    assert.equal(publicError(code, 'en').code, code);
    assert.notEqual(publicError(code, 'en').error, publicError(code, 'sk').error);
  }
  assert.match(publicError('AUDIT_LIMIT', 'en', { waitMs: 3600000 }).error, /1 h 0 min/);
});
test('static production serving returns language-specific real 404s and slash redirects', async () => {
  for (const [route, status, language] of [['/en/', 200, 'en'], ['/sluzby/', 200, 'sk'], ['/en/not-real/', 404, 'en'], ['/missing/', 404, 'sk'], ['/en/city/missing/', 404, 'en']]) {
    const response = await fetch(base + route);
    assert.equal(response.status, status, route);
    assert.match(await response.text(), new RegExp(`<html lang="${language}"`));
  }
  assert.equal((await fetch(base + '/en/services', { redirect: 'manual' })).status, 301);
  assert.equal((await fetch(base + '/api/seo-audit/config')).headers.get('x-robots-tag'), 'noindex, nofollow');
});
test('security headers: no framework banner, sandboxed reports, CSP reports accepted', async () => {
  assert.equal((await fetch(base + '/api/seo-audit/config')).headers.get('x-powered-by'), null);
  const report = await fetch(`${base}/api/seo-audit/report/${doneId}/ci-result.json`);
  assert.equal(report.status, 200);
  // Scanned sites' content must not run in siteleveled.com's origin (the admin token lives there)
  assert.match(report.headers.get('content-security-policy'), /^sandbox /);
  assert.doesNotMatch(report.headers.get('content-security-policy'), /allow-same-origin/);
  const violation = await fetch(base + '/api/csp-report', { method: 'POST', headers: { 'Content-Type': 'application/csp-report' }, body: JSON.stringify({ 'csp-report': { 'blocked-uri': 'https://evil.test/x.js' } }) });
  assert.equal(violation.status, 204);
});
test('Google reviews: off without key or place, then live from Places API with attribution, failures hidden', async () => {
  const profile = require('../server/googleProfile.json');
  const saved = { placeId: profile.placeId, key: process.env.GOOGLE_PLACES_API_KEY, fetch: globalThis.fetch };
  delete process.env.GOOGLE_PLACES_API_KEY;
  try {
    assert.equal((await fetch(base + '/api/google-reviews')).status, 503);
    profile.placeId = 'ChIJfixture';
    process.env.GOOGLE_PLACES_API_KEY = 'fixture-key';
    const calls = [];
    let reply = new Response(JSON.stringify({
      rating: 4.8, userRatingCount: 6, googleMapsUri: 'https://maps.google.com/?cid=1',
      reviews: [
        { rating: 5, relativePublishTimeDescription: 'a week ago', text: { text: 'Great work', languageCode: 'en' }, originalText: { text: 'Super práca', languageCode: 'sk' }, authorAttribution: { displayName: 'Jana', uri: 'https://www.google.com/maps/contrib/1', photoUri: 'https://lh3.googleusercontent.com/a/x' }, googleMapsUri: 'https://www.google.com/maps/reviews/1' },
        { rating: 4, authorAttribution: { displayName: 'Stars only' } },
      ],
    }));
    globalThis.fetch = async (url, init) => {
      if (!String(url).startsWith('https://places.googleapis.com/')) return saved.fetch(url, init);
      calls.push({ url: String(url), headers: init.headers });
      return reply;
    };
    const response = await saved.fetch(base + '/api/google-reviews?lang=en');
    assert.equal(response.status, 200);
    assert.equal(response.headers.get('cache-control'), 'no-store');
    assert.deepEqual(await response.json(), {
      rating: 4.8, count: 6, url: 'https://maps.google.com/?cid=1',
      reviews: [{ author: 'Jana', authorUrl: 'https://www.google.com/maps/contrib/1', photo: '/api/google-reviews/photo?u=https%3A%2F%2Flh3.googleusercontent.com%2Fa%2Fx', rating: 5, text: 'Great work', translated: true, when: 'a week ago', url: 'https://www.google.com/maps/reviews/1' }],
    });
    assert.equal(calls[0].url, 'https://places.googleapis.com/v1/places/ChIJfixture?languageCode=en');
    assert.equal(calls[0].headers['X-Goog-Api-Key'], 'fixture-key');
    assert.equal(calls[0].headers['X-Goog-FieldMask'], 'rating,userRatingCount,reviews,googleMapsUri');
    reply = new Response('quota exceeded', { status: 429 });
    const failed = await saved.fetch(base + '/api/google-reviews?lang=fr');
    assert.equal(failed.status, 502);
    assert.match(calls[1].url, /languageCode=sk$/);
    // Photos come through the server, from Google's image host only
    let photoCalls = 0;
    globalThis.fetch = async (url, init) => {
      if (!String(url).startsWith('https://lh3.googleusercontent.com/')) return saved.fetch(url, init);
      photoCalls++;
      return new Response(new Uint8Array([1, 2, 3]), { headers: { 'content-type': 'image/jpeg', 'cache-control': 'public, max-age=86400' } });
    };
    const photo = await saved.fetch(base + '/api/google-reviews/photo?u=https%3A%2F%2Flh3.googleusercontent.com%2Fa%2Fx');
    assert.equal(photo.status, 200);
    assert.equal(photo.headers.get('content-type'), 'image/jpeg');
    assert.equal(photo.headers.get('cache-control'), 'public, max-age=86400');
    assert.deepEqual([...new Uint8Array(await photo.arrayBuffer())], [1, 2, 3]);
    for (const u of ['https://evil.test/x.jpg', 'http://lh3.googleusercontent.com/a/x', 'https://lh3.googleusercontent.com.evil.test/x', 'not a url', '']) {
      assert.equal((await saved.fetch(base + '/api/google-reviews/photo?u=' + encodeURIComponent(u))).status, 400, u);
    }
    assert.equal(photoCalls, 1);
  } finally {
    profile.placeId = saved.placeId;
    globalThis.fetch = saved.fetch;
    if (saved.key === undefined) delete process.env.GOOGLE_PLACES_API_KEY; else process.env.GOOGLE_PLACES_API_KEY = saved.key;
  }
});
