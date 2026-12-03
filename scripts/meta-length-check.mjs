// ─────────────────────────────────────────────────────────────
//  Meta description lengths: month pages (sab shehar × 12 mahine × 6 zabanein), city pages aur
//  country pages. Har zaban 160 characters se KAM (Nov 2026); Japanese 100–120 (Dec 2026, owner).
//  Koi page ya API call nahi: wahi monthMeta/cityMeta/countryMeta functions
//  (components/climate/text) seedha chalte hain.
//    node scripts/meta-length-check.mjs [normals.json]
//  normals.json (optional): { slug: { name, rows: [12 × {month, avg_high, avg_low, rainy_days, …}] } }
//  jiti: Tailwind ke saath pehle se install (nayi library nahi).
//  (DB se, sirf parhne ke liye). Iske ilawa har static shehar par "sab se lambe" numbers wali
//  row bhi (upper bound), taake jin sheharon ka local data nahi woh bhi jaanche jayen
//  (un par sirf upper limit; Japanese ki 100 wali hadd sirf asal data par).
// ─────────────────────────────────────────────────────────────
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createJiti } from 'jiti';

import React from 'react';

globalThis.React = React;   // text files mein JSX (classic transform)
const root = fileURLToPath(new URL('..', import.meta.url));
const jiti = createJiti(import.meta.url, { jsx: true, extensions: ['.js', '.mjs', '.jsx', '.json'], alias: { '@': root.replace(/[\\/]$/, '') } });
const { climateText } = await jiti.import('../components/climate/text/index.js');
const { cityName, countryName } = await jiti.import('../i18n/places.js');
const { visitVerdict, yearExtremes, bestMonths } = await jiti.import('../utils/climateMath.js');
const { CITIES } = await jiti.import('../data/cities.js');
const { getCountry, countryOfCity } = await jiti.import('../data/countries.js');

const LANGS = ['en', 'de', 'it', 'ja', 'fr', 'es'];
const MAX = 159;   // "160 se kam"
const JA = [100, 120];
const normals = process.argv[2] ? JSON.parse(readFileSync(process.argv[2], 'utf8')) : {};
// Sab se zyada characters: do-hindsay manfi aur ek-hindsa decimal, 2-hindsay din aur dhoop
const WIDE = { avg_high: -10.5, avg_low: -18.5, rainy_days: 22, sunshine_hours: 10.5, avg_rainfall: 120.5, humidity: 80 };

const cases = [];
for (const c of CITIES) cases.push({ city: c, rows: Array.from({ length: 12 }, (_, i) => ({ ...WIDE, month: i + 1 })), kind: 'wide' });
for (const [slug, n] of Object.entries(normals)) {
  const city = CITIES.find((c) => c.slug === slug) || { slug, name: n.name, country: n.country };
  cases.push({ city, rows: n.rows.map((r, i) => ({ month: i + 1, ...r })), kind: 'db' });
}

const stats = {};
let fail = 0;
const noMore = Object.fromEntries(LANGS.map((l) => [l, 0]));
const MORE = { en: 'what to pack →', de: 'Packliste →', fr: 'valise →', it: 'in valigia →', es: 'qué llevar →', ja: '持ち物リストも掲載。' };

function check(page, lang, kind, id, d) {
  const s = (stats[`${page} ${lang}`] ||= { n: 0, min: Infinity, max: 0 });
  s.n++;
  if (kind === 'db' || page === 'country') s.min = Math.min(s.min, d.length);
  s.max = Math.max(s.max, d.length);
  const hi = lang === 'ja' ? JA[1] : MAX;
  const lo = lang === 'ja' && (kind === 'db' || page === 'country') ? JA[0] : 0;
  if (d.length > hi || d.length < lo) {
    fail++;
    if (fail <= 15) console.log(`${d.length > hi ? 'TOO LONG' : 'TOO SHORT'} ${d.length} ${page} ${lang} ${id}: ${d}`);
  }
}

for (const lang of LANGS) {
  const L = climateText(lang);
  for (const { city, rows, kind } of cases) {
    const country = countryOfCity(city.slug) || getCountry(city.country);
    const cityN = cityName(lang, city);
    const countryN = country ? countryName(lang, country) : city.country;
    for (let m = 1; m <= 12; m++) {
      const row = rows[m - 1];
      const verdict = visitVerdict(row);
      const d = L.monthMeta({ cityN, countryN, city, country, monthN: L.month(m), monthNum: m, row, verdict }).description;
      if (!d.endsWith(MORE[lang])) noMore[lang]++;
      check('month', lang, kind, `${city.slug} ${m}`, d);
    }
    const best = bestMonths(rows, 3).map((x) => L.month(x.num));
    const d = L.cityMeta({ cityN, countryN, country, city, x: yearExtremes(rows), best }).description;
    if (lang === 'ja' && kind === 'db') check('city', lang, kind, city.slug, d);   // city: sirf Japanese (Dec 2026)
  }
  // Country pages: static list ke shehar (production mein DB shehar bhi; ginti 2 hindsay tak)
  const byCountry = new Map();
  for (const c of CITIES) {
    const k = countryOfCity(c)?.slug;
    if (k) byCountry.set(k, [...(byCountry.get(k) || []), c]);
  }
  if (lang === 'ja') for (const [slug, list] of byCountry) {
    const country = getCountry(slug);
    if (!country || list.length < 2) continue;
    for (const n of [list.length, 12]) {
      const d = L.countryMeta({ countryN: countryName(lang, country), country, n, cityNames: list.slice(0, 3).map((c) => cityName(lang, c)) }).description;
      check('country', lang, 'static', `${slug} n=${n}`, d);
    }
  }
}
for (const [k, s] of Object.entries(stats)) console.log(`${k.padEnd(10)} ${String(s.n).padStart(5)} · ${s.min === Infinity ? '-' : s.min}–${s.max}`);
console.log(`limits: < 160 (ja ${JA[0]}–${JA[1]}) · failed: ${fail}`);
console.log(`month pages without the last sentence: ${JSON.stringify(noMore)}`);
process.exit(fail ? 1 : 0);
