// ─────────────────────────────────────────────────────────────
//  SEO snapshot (SEO recovery, Dec 2026) — kuch badalne se PEHLE aur BAAD
//  ek hi URLs ki "SEO ki shakal" mehfooz karo, phir dono ka farq dekho.
//
//  Chalana (local production build: next build && next start -p 3100):
//    node scripts/seo_snapshot.mjs                       → docs/seo_baseline.json
//    node scripts/seo_snapshot.mjs --out docs/seo_after.json
//    node scripts/seo_snapshot.mjs --compare docs/seo_baseline.json docs/seo_after.json
//  Base URL: SEO_BASE=http://127.0.0.1:3100 (default)
//
//  Har URL: status, title, H1, canonical, hreflang set, meta robots, meta
//  description, JSON-LD types + @ids, internal link hrefs, visible word count,
//  HTML size. Har sitemap: <loc> ki poori sorted list (+ lastmod alag).
//
//  Sirf local Next se parhta hai. Shehar wahi jin ka 20-saal data local DB mein
//  mukammal hai (data/historyReady.js) — backend ko Open-Meteo call na karni pade.
// ─────────────────────────────────────────────────────────────
import { readFile, writeFile } from 'node:fs/promises';

const BASE = (process.env.SEO_BASE || 'http://127.0.0.1:3100').replace(/\/+$/, '');
const SITE_HOSTS = ['weatherapex.com', 'www.weatherapex.com'];

export const URLS = [
  // English
  '/',
  '/weather/italy/rome', '/weather/france/paris', '/weather/germany/berlin',
  '/weather/italy', '/weather/france',
  '/weather/italy/rome/january', '/weather/france/paris/january', '/weather/germany/berlin/july',
  '/blog', '/blog/where-is-it-warm-in-december', '/blog/what-to-wear-in-50-degree-weather',
  // ja
  '/ja', '/ja/weather/italy/rome', '/ja/weather/italy', '/ja/weather/italy/rome/january',
  '/ja/weather/france/paris/january', '/ja/blog', '/ja/blog/juunigatsu-atatakai-ryokousaki',
  // de
  '/de/weather/italy/rome', '/de/weather/italy', '/de/weather/italy/rome/january',
  '/de/blog', '/de/blog/wo-ist-es-im-dezember-warm', '/de/blog/was-anziehen-bei-10-grad',
  // es
  '/es/weather/italy/rome', '/es/weather/france', '/es/weather/france/paris/january',
  // fr
  '/fr/weather/france/paris', '/fr/weather/france', '/fr/weather/italy/rome/january',
  // it
  '/it/weather/italy/rome', '/it/weather/italy', '/it/weather/italy/rome/january',
  '/it/blog', '/it/blog/dove-fa-caldo-a-dicembre',
  // hubs
  '/weather', '/ja/weather', '/de/weather', '/fr/weather',
];

// ── tiny HTML helpers (koi dependency nahi) ──
const decode = (s) => s
  .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
  .replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'").replace(/&nbsp;/g, ' ')
  .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
  .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)));

function attrs(tag) {
  const out = {};
  for (const m of tag.matchAll(/([a-zA-Z_:-]+)\s*=\s*("([^"]*)"|'([^']*)')/g)) out[m[1].toLowerCase()] = decode(m[3] ?? m[4] ?? '');
  return out;
}
const tags = (html, name) => [...html.matchAll(new RegExp(`<${name}\\b[^>]*>`, 'gi'))].map((m) => attrs(m[0]));
const textOf = (s) => decode(s.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();

/** Nazar aane wala text: script/style/template/noscript/svg hata kar */
export function visibleText(html, { mainOnly = false } = {}) {
  let body = html;
  if (mainOnly) {
    const m = body.match(/<main\b[^>]*>([\s\S]*)<\/main>/i);
    if (m) body = m[1];
  } else {
    const b = body.match(/<body\b[^>]*>([\s\S]*)<\/body>/i);
    if (b) body = b[1];
  }
  body = body.replace(/<(script|style|template|noscript|svg)\b[\s\S]*?<\/\1>/gi, ' ');
  body = body.replace(/<!--[\s\S]*?-->/g, ' ');
  return textOf(body);
}

const SEG = new Map();
export function wordCount(text, lang = 'en') {
  if (!SEG.has(lang)) SEG.set(lang, new Intl.Segmenter(lang, { granularity: 'word' }));
  let n = 0;
  for (const s of SEG.get(lang).segment(text)) if (s.isWordLike) n++;
  return n;
}

function jsonLd(html) {
  const types = new Set();
  const ids = new Set();
  const walk = (v) => {
    if (Array.isArray(v)) return v.forEach(walk);
    if (!v || typeof v !== 'object') return;
    if (v['@type']) [].concat(v['@type']).forEach((t) => types.add(t));
    if (typeof v['@id'] === 'string') ids.add(v['@id']);
    Object.values(v).forEach(walk);
  };
  for (const m of html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)) {
    try { walk(JSON.parse(m[1])); } catch { types.add('!invalid-json'); }
  }
  return { types: [...types].sort(), ids: [...ids].sort() };
}

function internalLinks(html) {
  const out = new Set();
  for (const a of tags(html, 'a')) {
    const h = a.href;
    if (!h || h.startsWith('#') || /^(mailto|tel|javascript):/i.test(h)) continue;
    if (h.startsWith('/') && !h.startsWith('//')) { out.add(h); continue; }
    try {
      const u = new URL(h);
      if (SITE_HOSTS.includes(u.hostname)) out.add(u.pathname + u.search + u.hash);
    } catch { /* relative junk */ }
  }
  return [...out].sort();
}

export function pageFields(html, lang) {
  const meta = (name) => tags(html, 'meta').find((m) => (m.name || '').toLowerCase() === name)?.content ?? null;
  const links = tags(html, 'link');
  const h1 = [...html.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi)].map((m) => textOf(m[1]));
  const title = html.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i);
  return {
    title: title ? textOf(title[1]) : null,
    h1,
    canonical: links.find((l) => (l.rel || '').toLowerCase() === 'canonical')?.href ?? null,
    hreflang: links.filter((l) => (l.rel || '').toLowerCase() === 'alternate' && l.hreflang)
      .map((l) => `${l.hreflang} ${l.href}`).sort(),
    robots: meta('robots'),
    description: meta('description'),
    jsonLd: jsonLd(html),
    links: internalLinks(html),
    words: wordCount(visibleText(html), lang),
    bytes: Buffer.byteLength(html),
  };
}

const langOf = (p) => (/^\/(ja|de|es|fr|it)(\/|$)/.exec(p)?.[1]) || 'en';

async function get(path) {
  const res = await fetch(BASE + path, { redirect: 'manual', headers: { 'User-Agent': 'seo-snapshot/1 (local)' } });
  return { status: res.status, location: res.headers.get('location'), cache: res.headers.get('cache-control'), body: await res.text() };
}

const locsOf = (xml) => [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => decode(m[1]));
const lastmodsOf = (xml) => Object.fromEntries([...xml.matchAll(/<loc>([^<]+)<\/loc>\s*(?:<lastmod>([^<]+)<\/lastmod>)?/g)].map((m) => [decode(m[1]), m[2] || null]));
const localPath = (u) => { const x = new URL(u); return x.pathname + x.search; };

async function snapshot() {
  const pages = {};
  for (const p of URLS) {
    const r = await get(p);
    pages[p] = { status: r.status, location: r.location, cacheControl: r.cache, ...(r.status === 200 ? pageFields(r.body, langOf(p)) : {}) };
    process.stdout.write(`${r.status} ${p}\n`);
  }
  const sitemaps = {};
  const idx = await get('/sitemap.xml');
  const children = locsOf(idx.body);
  sitemaps['/sitemap.xml'] = { status: idx.status, locs: [...children].sort(), lastmod: lastmodsOf(idx.body) };
  for (const c of children) {
    const p = localPath(c);
    const r = await get(p);
    sitemaps[p] = { status: r.status, locs: locsOf(r.body).sort(), lastmod: lastmodsOf(r.body) };
    process.stdout.write(`${r.status} ${p} (${sitemaps[p].locs.length})\n`);
  }
  const robots = await get('/robots.txt');
  return { base: BASE, takenAt: new Date().toISOString(), robots: { status: robots.status, body: robots.body }, pages, sitemaps };
}

// ── compare ──
const MUST_MATCH = ['status', 'location', 'title', 'h1', 'canonical', 'hreflang', 'robots', 'description'];
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

export function compare(a, b) {
  const problems = [];
  const info = [];
  if (!same(a.robots, b.robots)) problems.push('robots.txt changed');
  for (const [p, before] of Object.entries(a.pages)) {
    const after = b.pages[p];
    if (!after) { problems.push(`${p}: missing in after`); continue; }
    for (const f of MUST_MATCH) if (!same(before[f], after[f])) problems.push(`${p}: ${f} ${JSON.stringify(before[f])} → ${JSON.stringify(after[f])}`);
    if (!same(before.jsonLd?.ids, after.jsonLd?.ids)) problems.push(`${p}: JSON-LD @ids changed`);
    const lost = (before.links || []).filter((l) => !(after.links || []).includes(l));
    if (lost.length) problems.push(`${p}: lost internal links ${lost.join(', ')}`);
    const added = (after.links || []).filter((l) => !(before.links || []).includes(l));
    if (!same(before.jsonLd?.types, after.jsonLd?.types)) info.push(`${p}: JSON-LD types ${before.jsonLd?.types} → ${after.jsonLd?.types}`);
    if (before.status === 200) {
      info.push(`${p}: words ${before.words} → ${after.words}, bytes ${before.bytes} → ${after.bytes}${added.length ? `, +links ${added.join(' ')}` : ''}`);
    }
  }
  for (const [p, before] of Object.entries(a.sitemaps)) {
    const after = b.sitemaps[p];
    if (!after) { problems.push(`sitemap ${p}: missing`); continue; }
    if (before.status !== after.status) problems.push(`sitemap ${p}: status ${before.status} → ${after.status}`);
    if (!same(before.locs, after.locs)) problems.push(`sitemap ${p}: URL set changed (${before.locs.length} → ${after.locs.length})`);
    const changed = Object.keys(before.lastmod).filter((k) => before.lastmod[k] !== after.lastmod?.[k]);
    if (changed.length) info.push(`sitemap ${p}: ${changed.length} lastmod changed`);
  }
  for (const p of Object.keys(b.sitemaps)) if (!a.sitemaps[p]) problems.push(`sitemap ${p}: new file`);
  return { problems, info };
}

async function main() {
  const args = process.argv.slice(2);
  if (args[0] === '--compare') {
    const [a, b] = await Promise.all(args.slice(1, 3).map(async (f) => JSON.parse(await readFile(f, 'utf8'))));
    const { problems, info } = compare(a, b);
    console.log(info.join('\n'));
    console.log(`\n${problems.length ? `PROBLEMS (${problems.length}):\n${problems.join('\n')}` : 'OK: all must-match fields identical'}`);
    process.exit(problems.length ? 1 : 0);
  }
  const out = args[0] === '--out' ? args[1] : 'docs/seo_baseline.json';
  const snap = await snapshot();
  await writeFile(out, `${JSON.stringify(snap, null, 1)}\n`);
  console.log(`saved ${out}: ${Object.keys(snap.pages).length} pages, ${Object.keys(snap.sitemaps).length} sitemaps`);
}

if (import.meta.url === `file:///${process.argv[1].replace(/\\/g, '/')}` || process.argv[1].endsWith('seo_snapshot.mjs')) main();
