// ─────────────────────────────────────────────────────────────
//  SeasonalPicks — "Where to go in December / January / February" (Dec 2026, owner)
//
//  Server component (homepage + /weather hub). Abhi wala mahina + agle 2 (UTC), khud badalta
//  hai: page ISR hai, har regenerate par naya mahina. Links sirf month pages jo sitemap mein
//  hain (data/seasonal.js). Naya section — purane links ko nahi chhoota.
//  data-seasonal-section: tests isi se is section ko pehchante hain.
// ─────────────────────────────────────────────────────────────
import Link from '@/components/LocaleLink';
import { CalendarDays } from 'lucide-react';
import { getCityRegistry } from '@/services/cityRegistry';
import { climateText } from '@/components/climate/text';
import { cityName } from '@/i18n/places';
import { MONTHS } from '@/utils/climateMath';
import { seasonalCities, seasonalMonths } from '@/data/seasonal';

const TEXT = {
  en: { title: (m) => `Where to go in ${m}`, link: (c, m) => `${c} in ${m}` },
  de: { title: (m) => `Wohin im ${m}?`, link: (c, m) => `${c} im ${m}` },
  it: { title: (m) => `Dove andare a ${m}`, link: (c, m) => `${c} a ${m}` },
  fr: { title: (m) => `Où partir en ${m}`, link: (c, m) => `${c} en ${m}` },
  es: { title: (m) => `Adónde ir en ${m}`, link: (c, m) => `${c} en ${m}` },
  ja: { title: (m) => `${m}のおすすめ旅行先`, link: (c, m) => `${c}の${m}の天気` },
};

export default async function SeasonalPicks({ lang, now = new Date() }) {
  const reg = await getCityRegistry();
  const L = climateText(lang);
  const T = TEXT[lang] || TEXT.en;
  const cols = seasonalMonths(now).map((num) => {
    const month = MONTHS.find((m) => m.num === num);
    const monthN = L.month(num);
    const links = seasonalCities(reg, lang, num).map((slug) => {
      const city = reg.get(slug);
      return { slug, href: reg.monthPath(slug, month.slug), text: T.link(cityName(lang, city), monthN) };
    }).filter((l) => l.href);
    return { num, title: T.title(monthN), links };
  }).filter((c) => c.links.length);
  if (!cols.length) return null;

  return (
    <section data-seasonal-section className="max-w-6xl mx-auto px-4 py-10">
      <div className="grid gap-4 md:grid-cols-3">
        {cols.map((c) => (
          <div key={c.num} className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm">
            <h2 className="text-lg font-extrabold text-slate-900 flex items-center gap-2 mb-3">
              <CalendarDays className="w-5 h-5 text-[#0077b6]" aria-hidden="true" /> {c.title}
            </h2>
            <ul className="space-y-1.5">
              {c.links.map((l) => (
                <li key={l.slug}>
                  <Link href={l.href} className="text-[#0077b6] font-semibold hover:underline">{l.text}</Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
