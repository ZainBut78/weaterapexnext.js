// ─────────────────────────────────────────────────────────────
//  GSC 404 (Nov 2026): Google RSC payload ki path jaisi React keys ko link samajh kar crawl
//  karta tha (["$","li","/trip-planner-2",…] → /trip-planner-2 404). Server HTML aur RSC mein
//  key ki jagah koi "/…-<number>" na ho. Saath mein do kabhi na bane blog posts ke 301.
//    PW_BASE_URL=http://localhost:3100 npx playwright test crawl-hygiene
// ─────────────────────────────────────────────────────────────
import { test, expect } from '@playwright/test';

const PAGES = [
  '/weather/japan/tokyo',                                   // city
  '/weather/japan/tokyo/october',                           // month
  '/de/weather/japan/tokyo/october',
  '/weather/japan',                                         // country
  '/weather',
  '/blog',
  '/blog/where-in-europe-is-warm-in-january',               // Further reading: /weather/…, /blog/…, /trip-planner
  '/blog/best-time-to-visit-mexico',
  '/trip-planner', '/de/trip-planner', '/events', '/events/wedding', '/trip-planner/beach',
  '/climate-guides', '/weather-widget', '/',
];

// ["$","li","/path-2",…] — RSC mein element ki key (HTML ke andar \" escape ke saath bhi)
const pathKeys = (text) => [...text.replace(/\\"/g, '"').matchAll(/\["\$","[^"]+","(\/[^"]*-\d+)"/g)].map((m) => m[1]);

for (const path of PAGES) {
  test(`no path-like React keys: ${path}`, async ({ request }) => {
    const res = await request.get(path);
    expect(res.status()).toBe(200);
    const html = await res.text();
    const rsc = await (await request.get(`${path}?_rsc=keys`, { headers: { RSC: '1' } })).text();
    expect(pathKeys(html), 'HTML').toEqual([]);
    expect(pathKeys(rsc), 'RSC').toEqual([]);
  });
}

test('blog Further reading links are unchanged (same hrefs, text and order)', async ({ request }) => {
  const html = await (await request.get('/blog/where-in-europe-is-warm-in-january')).text();
  const aside = html.slice(html.indexOf('aria-labelledby="further-reading-heading"'), html.indexOf('</aside>', html.indexOf('further-reading-heading')));
  const hrefs = [...aside.matchAll(/<a [^>]*href="([^"]+)"/g)].map((m) => m[1]);
  expect(hrefs).toEqual(['/weather/spain/valencia/january', '/blog/where-in-europe-is-warm-in-december', '/trip-planner']);
});

// Kabhi na bane posts → sab se qareeb maujood page, ek hop, 301, har zaban mein usi zaban ka page
for (const [lang, from, to] of [
  ['', '/blog/best-time-to-visit-philippines', '/weather/philippines'],
  ['', '/blog/best-time-to-visit-montreal', '/weather/canada/montreal'],
  ['de', '/blog/best-time-to-visit-philippines', '/weather/philippines'],
  ['ja', '/blog/best-time-to-visit-montreal', '/weather/canada/montreal'],
]) {
  const src = lang ? `/${lang}${from}` : from;
  const dst = lang ? `/${lang}${to}` : to;
  test(`301 ${src} → ${dst}`, async ({ request }) => {
    const res = await request.get(src, { maxRedirects: 0 });
    expect(res.status()).toBe(301);
    expect(new URL(res.headers().location, 'http://x').pathname).toBe(dst);
  });
}

test('other blog 404s stay 404', async ({ request }) => {
  expect((await request.get('/blog/best-time-to-visit-atlantis', { maxRedirects: 0 })).status()).toBe(404);
});

// ─────────────────────────────────────────────────────────────
//  GSC + Bing audit (Dec 2026): robots /embed/, image alt, "Where to go in <Month>",
//  month/city "Further reading"
// ─────────────────────────────────────────────────────────────
const LANGS = ['', '/de', '/it', '/ja', '/fr', '/es'];

// robots.txt ka asal qaida: sab se lamba milta hua pattern jeetta hai (Allow barabar par)
function robotsBlocked(txt, path) {
  const rules = [...txt.matchAll(/^(Allow|Disallow):\s*(\S+)/gim)].map((m) => ({ allow: m[1].toLowerCase() === 'allow', pat: m[2] }));
  const re = (p) => new RegExp(`^${p.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\\\$$/, '$')}`);
  const hits = rules.filter((r) => re(r.pat).test(path)).sort((a, b) => b.pat.length - a.pat.length || Number(b.allow) - Number(a.allow));
  return Boolean(hits[0] && !hits[0].allow);
}

test('robots.txt: /embed/ blocked in every language, everything else allowed', async ({ request }) => {
  const txt = await (await request.get('/robots.txt')).text();
  for (const l of LANGS) {
    expect(txt, `Disallow ${l}/embed/`).toContain(`Disallow: ${l}/embed/`);
    expect(robotsBlocked(txt, `${l}/embed/month/london/january`), `${l}/embed`).toBe(true);
    for (const p of ['/weather-widget', '/', '/weather', '/weather/japan/tokyo', '/weather/japan/tokyo/october', '/blog', '/blog/best-time-to-visit-mexico', '/trip-planner', '/events', '/climate-guides']) {
      const path = l && p === '/' ? l : `${l}${p}`;
      expect(robotsBlocked(txt, path), path).toBe(false);
    }
  }
  expect(txt).not.toMatch(/Disallow:\s*\/\*embed/);   // explicit, wildcard nahi (owner)
});

const imgs = (html) => [...html.matchAll(/<img\b[^>]*>/g)].map((m) => m[0]);
const altOf = (tag) => /\salt="([^"]*)"/.exec(tag)?.[1];

for (const l of LANGS) {
  test(`images have alt text${l || ' (en)'}`, async ({ request }) => {
    for (const p of ['/', '/weather/japan/tokyo', '/weather/japan/tokyo/february']) {
      const html = await (await request.get(`${l}${p === '/' && l ? '' : p}`)).text();
      const logo = imgs(html).find((t) => t.includes('h-11 lg:h-14 w-auto'));
      expect(altOf(logo), `logo ${l}${p}`).toBe('WeatherApex');
      const empty = imgs(html).filter((t) => !altOf(t)?.trim()).map((t) => /src="([^"]*)"/.exec(t)?.[1]);
      expect(empty, `img without alt ${l}${p}`).toEqual([]);
      if (p !== '/') {
        // Trip Planner banner (hero photo ki class bhi yahi hai): alt mein shehar + WeatherApex
        const banners = imgs(html).filter((t) => t.includes('absolute inset-0 w-full h-full object-cover')).map(altOf);
        expect(banners.some((a) => /WeatherApex/.test(a) && /Tokyo|Tokio|東京/.test(a)), `banner ${l}${p}: ${banners}`).toBe(true);
      }
    }
  });
}

// Sitemap ke saare month URLs (us zaban ke)
async function monthUrls(request, l) {
  const index = await (await request.get('/sitemap.xml')).text();
  const lang = l.slice(1);
  const names = [...index.matchAll(/sitemap\/(months-[a-z0-9-]+)\.xml/g)].map((m) => m[1])
    .filter((n) => (lang ? n.startsWith(`months-${lang}-`) : /^months-\d+$/.test(n)));
  const out = new Set();
  for (const n of names) {
    const xml = await (await request.get(`/sitemap/${n}.xml`)).text();
    for (const m of xml.matchAll(/<loc>https?:\/\/[^/<]+([^<]*)<\/loc>/g)) out.add(m[1]);
  }
  return out;
}
const section = (html, marker) => {
  const i = html.indexOf(marker);
  return i < 0 ? null : html.slice(i, html.indexOf('</section>', i));
};
const hrefs = (s) => [...(s || '').matchAll(/<a [^>]*href="([^"]+)"/g)].map((m) => m[1]);

const REQUIRED_SEASONAL = [
  '/es/weather/united-states/orlando/december', '/ja/weather/japan/tokyo/february', '/ja/weather/china/shanghai/december',
  '/ja/weather/japan/osaka/february', '/es/weather/united-states/miami/december', '/it/weather/italy/naples/december',
  '/ja/weather/thailand/bangkok/december', '/de/weather/austria/vienna/december', '/ja/weather/hong-kong/hong-kong/february',
  '/ja/weather/italy/rome/january', '/es/weather/spain/madrid/february', '/ja/weather/egypt/cairo/january',
  '/es/weather/spain/malaga/december', '/de/weather/italy/naples/december', '/ja/weather/hong-kong/hong-kong/january',
];
const MONTH_SLUGS = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];

for (const l of LANGS) {
  test(`seasonal picks${l || ' (en)'}: this month + next 2, only sitemap URLs`, async ({ request }) => {
    const urls = await monthUrls(request, l);
    expect(urls.size).toBeGreaterThan(0);
    const m = new Date().getUTCMonth();
    const want = [0, 1, 2].map((i) => MONTH_SLUGS[(m + i) % 12]);
    for (const page of [l || '/', `${l}/weather`]) {
      const s = section(await (await request.get(page)).text(), 'data-seasonal-section');
      expect(s, page).not.toBeNull();
      const links = hrefs(s);
      expect(links.length, page).toBeGreaterThanOrEqual(6);
      for (const h of links) {
        expect(urls.has(h), `${page} → ${h} in sitemap`).toBe(true);
        expect(want, `${page} → ${h} month`).toContain(h.split('/').pop());
      }
      // Owner ki list: jo is zaban, in mahinon aur local sitemap mein hain, woh zaroor
      const required = REQUIRED_SEASONAL.filter((u) => (l ? u.startsWith(`${l}/`) : false) && want.includes(u.split('/').pop()) && urls.has(u));
      for (const u of required) expect(links, `${page} required`).toContain(u);
    }
  });
}

const READING = [
  ['/weather/bahamas/nassau/january', '/blog/bahamas-weather-in-january'],
  ['/weather/bahamas/nassau', '/blog/bahamas-weather-in-january'],
  ['/weather/united-kingdom/london/march', '/blog/what-to-wear-running-in-50-degree-weather'],
  ['/de/weather/united-states/miami/december', '/de/blog/wetter-florida-dezember'],
  ['/ja/weather/france/paris', '/ja/blog/paris-ryokou-jiki'],
  ['/ja/weather/france/paris/may', '/ja/blog/paris-ryokou-jiki'],
  ['/de/weather/united-kingdom/london/march', '/de/blog/was-anziehen-bei-10-grad'],
];

test('month/city Further reading links to the related blog posts (and they open)', async ({ request }) => {
  for (const [page, post] of READING) {
    const s = section(await (await request.get(page)).text(), 'data-reading-section');
    expect(hrefs(s), page).toContain(post);
    expect((await request.get(post, { maxRedirects: 0 })).status(), post).toBe(200);
  }
  // Ghalat jagah nahi: Dubai August (garam) par 10 Grad / running wala post nahi
  const hot = section(await (await request.get('/de/weather/united-arab-emirates/dubai/august')).text(), 'data-reading-section');
  expect(hrefs(hot)).not.toContain('/de/blog/was-anziehen-bei-10-grad');
});
