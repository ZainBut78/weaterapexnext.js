// ─────────────────────────────────────────────────────────────
//  Country page ke naye blocks (SEO recovery, Dec 2026) — month × city table ke BAAD:
//   • "Cities compared": har shehar ka best mahina, saal ki temperature range, pattern
//   • Climate patterns: shehar kis pattern mein (sirf un ke data se) + sab se bara/chhota jhool
//  Facts: utils/cityInsights.js (countryRows). Text: ./text/insights/<lang>.jsx.
// ─────────────────────────────────────────────────────────────
import Link from '@/components/LocaleLink';
import { Layers } from 'lucide-react';
import { UnitDelta, UnitTempRange, UnitTempWhole } from './UnitText';
import { countryRows } from '@/utils/cityInsights';
import { insightText } from './text/insights';

const ORDER = ['tropical', 'arid', 'monsoon', 'drySummer', 'seasonal', 'even', 'coldWinter'];

export default function CountryInsights({ cities, histories, L, countryN, inC, lang }) {
  const rows = countryRows(cities, histories);
  if (!rows.length) return null;
  const T = insightText(lang);
  const groups = ORDER
    .map((k) => ({ k, list: rows.filter((r) => r.regime === k) }))
    .filter((g) => g.list.length);
  const swings = rows.map((r) => ({ r, s: r.high - r.low })).sort((a, b) => b.s - a.s);
  return (
    <section className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 sm:p-8">
      <div className="flex items-center gap-2 mb-4">
        <Layers className="w-5 h-5 text-[#0077b6]" />
        <h2 className="text-xl font-bold text-[#002244]">{T.countryTableTitle({ countryN, inC })}</h2>
      </div>
      <div className="overflow-x-auto -mx-2 px-2 mb-6">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-gray-500 border-b border-gray-200">
              <th scope="col" className="py-2 pr-3 font-semibold">{T.countryTh.city}</th>
              <th scope="col" className="py-2 px-2 font-semibold">{T.countryTh.best}</th>
              <th scope="col" className="py-2 px-2 font-semibold">{T.countryTh.range}</th>
              <th scope="col" className="py-2 px-2 font-semibold">{T.countryTh.pattern}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.slug} className="border-b border-gray-100">
                <th scope="row" className="py-2 pr-3 text-left font-semibold">
                  <Link href={r.href} className="text-[#0077b6] hover:underline">{r.name}</Link>
                </th>
                <td className="py-2 px-2">{r.best ? L.month(r.best) : '—'}</td>
                <td className="py-2 px-2"><UnitTempRange lo={r.low} hi={r.high} to={T.to} /></td>
                <td className="py-2 px-2">{r.regime ? T.regimeName[r.regime] : '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <h3 className="text-lg font-bold text-[#002244] mb-2">{T.zonesTitle({ countryN, inC })}</h3>
      <ul className="space-y-2 text-gray-700 leading-relaxed list-disc pl-5">
        {groups.map((g) => (
          <li key={g.k}>{T.zone[g.k]({ list: L.list(g.list.map((r) => r.name)), n: g.list.length, T18: <UnitTempWhole c={18} />, R250: L.rainMmIn(250) })}</li>
        ))}
        {swings.length > 1 && (
          <li>
            {T.swing({
              wide: swings[0].r.name, wideR: <UnitDelta c={swings[0].s} />,
              narrow: swings[swings.length - 1].r.name, narrowR: <UnitDelta c={swings[swings.length - 1].s} />,
            })}
          </li>
        )}
      </ul>
    </section>
  );
}
