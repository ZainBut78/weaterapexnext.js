// Auth form ke error paigham (utils/authErrors.js) — API security STEP 3 (Dec 2026)
// Chalana:  node --test tests/unit/authErrors.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { authErrorMessage } from '../../utils/authErrors.js';

const LANGS = ['en', 'de', 'it', 'fr', 'es', 'ja'];
const messages = Object.fromEntries(LANGS.map((l) => [l, JSON.parse(readFileSync(new URL(`../../messages/${l}.json`, import.meta.url)))]));

// Chhota t(): key ka rasta + {count} (plural "one"/"other")
const tFor = (lang) => (key, params = {}) => {
  let v = key.split('.').reduce((o, k) => (o == null ? o : o[k]), messages[lang]);
  if (v && typeof v === 'object') v = params.count === 1 && v.one ? v.one : v.other;
  if (typeof v !== 'string') return key;
  return v.replace('{count}', String(params.count));
};

const cap = { response: { status: 429, data: { code: 'signup_limit_ip', retry_after: 36000 }, headers: {} } };
const throttle = { response: { status: 429, data: { code: 'rate_limited', retry_after: 120 }, headers: {} } };

test('account cap 429: clear message, no "600 minutes", in all 6 languages', () => {
  for (const lang of LANGS) {
    const msg = authErrorMessage(cap, 'fallback', tFor(lang), lang);
    assert.equal(msg, messages[lang].auth.signupLimitIp, lang);
    assert.doesNotMatch(msg, /\d/, lang);
  }
  assert.equal(authErrorMessage(cap, 'fallback'), 'Too many new accounts from this network today. Please try again tomorrow.');
});

test('normal login/OTP throttle message unchanged', () => {
  assert.equal(authErrorMessage(throttle, 'fallback', tFor('en'), 'en'), 'Too many attempts, try again in 2 minutes.');
  assert.equal(authErrorMessage(throttle, 'fallback'), 'Too many attempts, try again in 2 minutes.');
  assert.equal(authErrorMessage(throttle, 'fallback', tFor('de'), 'de'), 'Zu viele Versuche – bitte in 2 Minuten erneut versuchen.');
});

test('every language has the new key', () => {
  for (const lang of LANGS) assert.equal(typeof messages[lang].auth.signupLimitIp, 'string', lang);
});
