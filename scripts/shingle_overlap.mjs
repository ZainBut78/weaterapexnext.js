// ─────────────────────────────────────────────────────────────
//  Template overlap (SEO recovery, Dec 2026): do pages ka kitna text ek jaisa
//  hai, naam aur number hata kar.
//
//  Chalana:  node scripts/shingle_overlap.mjs     (SEO_BASE=http://127.0.0.1:3100)
//
//  Tareeqa (brief ke mutabiq): <main> ka nazar aane wala text → shehar/mulk ke naam
//  {CITY}/{COUNTRY}, har number {N}, °C/°F/mm/in units hata kar → lowercase → 6-word
//  shingles. Mahinon ke naam waise hi (woh data ka farq hain, naam nahi).
//  Overlap(A,B) = |A∩B| / |A∪B| (Jaccard). "Containment" = |A∩B| / min(|A|,|B|)
//  bhi dikhate hain. Har pair ka dono, aur group ka ausat.
// ─────────────────────────────────────────────────────────────
import { visibleText } from './seo_snapshot.mjs';

const BASE = (process.env.SEO_BASE || 'http://127.0.0.1:3100').replace(/\/+$/, '');

const NAMES = {
  rome: ['Rome', 'Roman', 'Romans'], paris: ['Paris', 'Parisian', 'Parisians'], berlin: ['Berlin', 'Berliners'],
  italy: ['Italy', 'Italian'], france: ['France', 'French'], germany: ['Germany', 'German'],
};

const GROUPS = {
  'city pages': [
    ['/weather/italy/rome', 'rome', 'italy'],
    ['/weather/france/paris', 'paris', 'france'],
    ['/weather/germany/berlin', 'berlin', 'germany'],
  ],
  'month pages (January)': [
    ['/weather/italy/rome/january', 'rome', 'italy'],
    ['/weather/france/paris/january', 'paris', 'france'],
  ],
};

export function normalize(text, city, country) {
  let t = ` ${text} `;
  for (const n of NAMES[city] || []) t = t.replace(new RegExp(`\\b${n}\\b`, 'g'), ' {CITY} ');
  for (const n of NAMES[country] || []) t = t.replace(new RegExp(`\\b${n}\\b`, 'g'), ' {COUNTRY} ');
  t = t.toLowerCase()
    .replace(/[-+−]?\d+(?:[.,]\d+)?/g, ' {n} ')
    .replace(/°\s*[cf]\b|°|\b(mm|in|h|hrs?|%)\b/g, ' ')
    .replace(/[^\p{L}\p{N}{}]+/gu, ' ');
  return t.split(/\s+/).filter(Boolean);
}

export function shingles(words, k = 6) {
  const s = new Set();
  for (let i = 0; i + k <= words.length; i++) s.add(words.slice(i, i + k).join(' '));
  return s;
}

export function overlap(a, b) {
  let inter = 0;
  for (const x of a) if (b.has(x)) inter++;
  return { jaccard: inter / (a.size + b.size - inter || 1), containment: inter / (Math.min(a.size, b.size) || 1) };
}

async function load([path, city, country]) {
  const res = await fetch(BASE + path);
  if (res.status !== 200) throw new Error(`${path}: ${res.status}`);
  const words = normalize(visibleText(await res.text(), { mainOnly: true }), city, country);
  return { path, words: words.length, set: shingles(words) };
}

const pct = (x) => `${(x * 100).toFixed(1)}%`;

async function main() {
  for (const [name, pages] of Object.entries(GROUPS)) {
    const docs = await Promise.all(pages.map(load));
    console.log(`\n== ${name}`);
    let sumJ = 0; let sumC = 0; let n = 0;
    for (let i = 0; i < docs.length; i++) {
      for (let j = i + 1; j < docs.length; j++) {
        const o = overlap(docs[i].set, docs[j].set);
        sumJ += o.jaccard; sumC += o.containment; n++;
        console.log(`${docs[i].path} vs ${docs[j].path}: jaccard ${pct(o.jaccard)}, containment ${pct(o.containment)}`);
      }
    }
    console.log(`words: ${docs.map((d) => `${d.path.split('/').slice(-1)[0]}=${d.words}`).join(', ')}`);
    console.log(`AVERAGE: jaccard ${pct(sumJ / n)}, containment ${pct(sumC / n)}`);
  }
}

if (process.argv[1].endsWith('shingle_overlap.mjs')) main();
