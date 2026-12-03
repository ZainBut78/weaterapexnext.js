// ─────────────────────────────────────────────────────────────
//  "Further reading": kaun sa blog post kis month/city page par (Dec 2026, owner)
//
//  Har rule ek zaban ka post (us zaban ka URL slug). match({ city, month, row }):
//  city = shehar ka slug, month = 1–12 (city page par null), row = us mahine ka 20-saal
//  average (°C). Post backend par na ho / tarjuma published na ho → link nahi banta.
// ─────────────────────────────────────────────────────────────

const highIn = (row, lo, hi) => typeof row?.avg_high === 'number' && row.avg_high >= lo && row.avg_high <= hi;
const FLORIDA = ['miami', 'orlando', 'key-west'];

export const BLOG_READING = [
  // Bahamas in January → Nassau January + Nassau city page
  { lang: 'en', slug: 'bahamas-weather-in-january', match: ({ city, month }) => city === 'nassau' && (month === 1 || month == null) },
  // 50°F running: average high 46–55°F (7.8–12.8°C)
  { lang: 'en', slug: 'what-to-wear-running-in-50-degree-weather', match: ({ month, row }) => month != null && highIn(row, 7.8, 12.8) },
  // Har English month page (kapdon ka hisaab temperature se)
  { lang: 'en', slug: 'what-to-wear-by-temperature', match: ({ month }) => month != null },
  // Florida im Dezember → Miami, Orlando, Key West (Dezember)
  { lang: 'de', slug: 'wetter-florida-dezember', match: ({ city, month }) => FLORIDA.includes(city) && month === 12 },
  // パリ旅行の時期 → Paris city + har month page
  { lang: 'ja', slug: 'paris-ryokou-jiki', match: ({ city }) => city === 'paris' },
  // 10 Grad: average high 8–12°C
  { lang: 'de', slug: 'was-anziehen-bei-10-grad', match: ({ month, row }) => month != null && highIn(row, 8, 12) },
];

export const readingFor = (lang, ctx) => BLOG_READING.filter((r) => r.lang === lang && r.match(ctx));
