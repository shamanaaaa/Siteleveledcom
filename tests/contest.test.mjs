import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'vite';
let vite, contest, font;
before(async () => {
  vite = await createServer({ appType: 'custom', logLevel: 'error', server: { middlewareMode: true, hmr: false, ws: false }, optimizeDeps: { noDiscovery: true } });
  contest = await vite.ssrLoadModule('/src/app/lib/contest.ts');
  font = await vite.ssrLoadModule('/src/app/city/font.ts');
});
after(async () => vite?.close());

test('the giveaway form guesses Facebook or Instagram from the link, the in-app browser or the referrer', () => {
  const from = (search = '', userAgent = 'Mozilla/5.0 (iPhone) Safari/604.1', referrer = '') => contest.arrivedFrom({ search, userAgent, referrer });
  assert.equal(from('?z=fb'), 'facebook');
  assert.equal(from('?z=ig&fbclid=x'), 'instagram');
  // The link's tag wins over the browser it opened in
  assert.equal(from('?z=fb', 'Mozilla/5.0 (iPhone) Instagram 350.0.0'), 'facebook');
  assert.equal(from('', 'Mozilla/5.0 (iPhone) Mobile/15E148 [FBAN/FBIOS;FBAV/450.0]'), 'facebook');
  assert.equal(from('', 'Mozilla/5.0 (Linux; Android 14) Chrome/120 Mobile Instagram 350.0.0.0'), 'instagram');
  assert.equal(from('', undefined, 'https://l.facebook.com/'), 'facebook');
  assert.equal(from('', undefined, 'https://www.instagram.com/'), 'instagram');
  assert.equal(from('', undefined, 'https://notfacebook.com.evil.test/'), '');
  assert.equal(from('', undefined, 'https://www.google.com/'), '');
  assert.equal(from('?z=other'), '');
});

test('postcard text keeps only what the pixel font can draw', () => {
  assert.equal(font.printable('Kaviareň „U Mlyna“ – Ůstí'), 'KAVIAREŇ "U MLYNA" - USTÍ');
  assert.equal(font.printable('Café 😀  Žilina\n'), 'CAFÉ ŽILINA');
  assert.equal(font.printable('Lucia & Ema (300 €)'), 'LUCIA & EMA (300 €)');
});
