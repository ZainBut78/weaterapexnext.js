// ─────────────────────────────────────────────────────────────
//  "Where to go in <Month>" (homepage + /weather hub, Dec 2026, owner)
//
//  Har mahine ke liye shehar (tarteeb = ahmiyat). Section khud mahine ke hisaab se badalta
//  hai: abhi wala mahina + agle 2 (UTC). Sirf woh shehar jin ka month page sitemap mein hai
//  (registry: mukammal shehar, ya adhoore ka woh mahina) — baqi khud chhup jate hain.
//  PIN: har zaban mein jin pages ki talaash zyada hai (GSC, Dec 2026) woh pehle.
// ─────────────────────────────────────────────────────────────

export const SEASONAL_PER_MONTH = 6;

export const SEASONAL = {
  1: ['nassau', 'key-west', 'miami', 'cancun', 'dubai', 'bangkok', 'cape-town', 'sydney', 'singapore', 'rome'],
  2: ['nassau', 'miami', 'cancun', 'dubai', 'phuket', 'rio-de-janeiro', 'buenos-aires', 'cape-town', 'tokyo'],
  3: ['cancun', 'miami', 'dubai', 'bangkok', 'kyoto', 'tokyo', 'lisbon', 'seville', 'honolulu'],
  4: ['kyoto', 'tokyo', 'seville', 'lisbon', 'rome', 'istanbul', 'washington-dc', 'san-juan'],
  5: ['rome', 'barcelona', 'athens', 'lisbon', 'istanbul', 'paris', 'nashville', 'seoul'],
  6: ['paris', 'london', 'reykjavik', 'edinburgh', 'vienna', 'prague', 'copenhagen', 'vancouver'],
  7: ['london', 'edinburgh', 'reykjavik', 'oslo', 'stockholm', 'amsterdam', 'san-francisco', 'vancouver'],
  8: ['reykjavik', 'edinburgh', 'bergen', 'helsinki', 'copenhagen', 'cape-town', 'bali', 'san-francisco'],
  9: ['barcelona', 'rome', 'athens', 'lisbon', 'new-york', 'istanbul', 'bali', 'munich'],
  10: ['kyoto', 'seville', 'athens', 'new-york', 'istanbul', 'dubai', 'lisbon', 'sydney'],
  11: ['dubai', 'cairo', 'cancun', 'bangkok', 'seville', 'sydney', 'melbourne', 'honolulu'],
  12: ['miami', 'key-west', 'nassau', 'dubai', 'cairo', 'bangkok', 'cape-town', 'sydney', 'vienna', 'orlando'],
};

// Zaban → mahina → pehle yeh (owner ki list, Dec 2026)
export const SEASONAL_PIN = {
  es: { 12: ['orlando', 'miami', 'malaga'], 2: ['madrid'] },
  ja: { 12: ['shanghai', 'bangkok'], 1: ['rome', 'cairo', 'hong-kong'], 2: ['tokyo', 'osaka', 'hong-kong'] },
  it: { 12: ['naples'] },
  de: { 12: ['vienna', 'naples'] },
};

/** Abhi wala mahina + agle (n-1), 1–12 */
export function seasonalMonths(date = new Date(), n = 3) {
  const m = date.getUTCMonth() + 1;
  return Array.from({ length: n }, (_, i) => ((m - 1 + i) % 12) + 1);
}

/** Registry mein is mahine ka page sitemap mein hai? (mukammal shehar, ya adhoore ka woh mahina) */
export function hasMonthPage(reg, slug, monthNum) {
  if (reg.cities.some((c) => c.slug === slug)) return true;
  const p = (reg.partial || []).find((c) => c.slug === slug);
  // services/sitemap.js monthEntries jaisa hi qaida
  return Boolean(p && (!p.months || p.months.includes(monthNum)));
}

/** Zaban + mahina → shehar slugs (pin pehle, dobara nahi, sirf sitemap wale, max SEASONAL_PER_MONTH) */
export function seasonalCities(reg, lang, monthNum) {
  const order = [...(SEASONAL_PIN[lang]?.[monthNum] || []), ...(SEASONAL[monthNum] || [])];
  return [...new Set(order)].filter((s) => hasMonthPage(reg, s, monthNum)).slice(0, SEASONAL_PER_MONTH);
}
