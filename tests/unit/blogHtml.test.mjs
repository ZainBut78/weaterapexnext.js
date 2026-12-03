// Blog content ki images ka alt (utils/blogHtml.js, Dec 2026). Koi network nahi.
import test from 'node:test';
import assert from 'node:assert/strict';
import { prepareBlogHtml } from '../../utils/blogHtml.js';

const opts = { fallbackAlt: 'Best time to visit "Bali"' };

test('image without alt gets the post title, escaped', () => {
  const { html } = prepareBlogHtml('<p><img src="/a.jpg"></p>', opts);
  assert.match(html, /<img src="\/a.jpg" alt="Best time to visit &quot;Bali&quot;" loading="lazy" decoding="async">/);
});

test('empty alt is replaced, a real alt is kept', () => {
  assert.match(prepareBlogHtml('<img src="/a.jpg" alt="">', opts).html, /alt="Best time to visit &quot;Bali&quot;"/);
  const kept = prepareBlogHtml('<img src="/a.jpg" alt="Kuta beach at sunset">', opts).html;
  assert.match(kept, /alt="Kuta beach at sunset"/);
  assert.equal((kept.match(/alt=/g) || []).length, 1);
});

test('image in a figure takes the caption', () => {
  const { html } = prepareBlogHtml('<figure><img src="/a.jpg"><figcaption>Ubud rice <b>terraces</b></figcaption></figure>', opts);
  assert.match(html, /<img src="\/a.jpg" alt="Ubud rice terraces"/);
});

test('every image ends up with a non-empty alt', () => {
  const { html } = prepareBlogHtml('<img src="/1.jpg"><img src="/2.jpg" alt=""><figure><img src="/3.jpg"></figure>', opts);
  const imgs = html.match(/<img\b[^>]*>/g);
  assert.equal(imgs.length, 3);
  for (const i of imgs) assert.match(i, /\salt="[^"]+"/);
});
