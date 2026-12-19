// ─────────────────────────────────────────────────────────────
//  City page ke naye blocks (SEO recovery, Dec 2026) — monthly table ke BAAD:
//   1. Saal ki jhalak — garam/thanda/geela/khushk, sab se bara farq, din-raat, dhoop
//   2. Pas ke shehar — best 2 mahinon mein table + har shehar ka jumla (link)
//   3. Mausam-war kapre — shehar ke apne temperature bands se
//  Sab kuch utils/cityInsights.js ke facts se; text: ./text/insights/<lang>.jsx.
//  Server component; temperatures UnitText (°C pehle, °F brackets mein).
// ─────────────────────────────────────────────────────────────
import Link from '@/components/LocaleLink';
import { BarChart3, MapPin, Shirt } from 'lucide-react';
import { UnitDelta, UnitTempRange, UnitTempWhole } from './UnitText';
import { annualRainOf, compareInMonths, packingSeasons, wettestOf } from '@/utils/cityInsights';
import { cityName } from '@/i18n/places';
import { insightText } from './text/insights';

const card = 'bg-white rounded-2xl shadow-sm border border-gray-200 p-6 sm:p-8';

function YearGlance({ f, L, T, cityN }) {
  const M = (n) => L.month(n);
  const t = (c) => <UnitTempWhole c={c} />;
  const d = (c) => <UnitDelta c={c} />;
  const Ms = (nums) => L.list(nums.map(M));
  const facts = [
    T.warm({ kind: f.warm.kind, M: M(f.warm.num), T: t(f.warm.high), nearM: f.warm.near && M(f.warm.near.num), nearT: f.warm.near && t(f.warm.near.high) }),
    T.cold({ kind: f.cold.kind, M: M(f.cold.num), Tlow: t(f.cold.low), Thigh: t(f.cold.high) }),
    f.rain && T.rain({
      kind: f.rain.kind, wetM: M(f.rain.wet.num), wetR: L.rainMmIn(f.rain.wet.rain), wetD: f.rain.wet.days,
      dryM: M(f.rain.dry.num), dryR: L.rainMmIn(f.rain.dry.rain), annual: L.rainMmIn(f.rain.annual),
    }),
    T.jump({ kind: f.jump.kind, fromM: M(f.jump.from), toM: M(f.jump.to), D: d(f.jump.delta), up: f.jump.delta > 0 }),
    T.diurnal({ kind: f.diurnal.kind, D: d(f.diurnal.avg), maxM: M(f.diurnal.max.num), maxD: d(f.diurnal.max.gap) }),
    f.sun && T.sun({ kind: f.sun.kind, maxM: M(f.sun.max.num), maxH: T.hoursN(f.sun.max.h), minM: M(f.sun.min.num), minH: T.hoursN(f.sun.min.h) }),
    f.setting && T.setting({ kind: f.setting.kind, cityN, R: d(f.setting.range), coolM: M(f.setting.cool), warmM: M(f.setting.warm) }),
    f.humid && T.humid({ M: M(f.humid.num), h: f.humid.h }),
    f.spells.hot && T.spellHot({ list: Ms(f.spells.hot), T: t(25) }),
    f.spells.freeze && T.spellFreeze({ list: Ms(f.spells.freeze) }),
    !f.spells.freeze && f.spells.chilly && T.spellChilly({ list: Ms(f.spells.chilly), T: t(12) }),
    f.spells.dry && T.spellDry({ list: Ms(f.spells.dry), R: L.rainMmIn(40) }),
    f.spells.wet && T.spellWet({ list: Ms(f.spells.wet), R: L.rainMmIn(80) }),
    T.orderHeat(Ms(f.order.heat)),
    f.order.rain && T.orderRain(Ms(f.order.rain)),
    f.order.sun && T.orderSun(Ms(f.order.sun)),
    f.order.visit.length === 12 && T.orderVisit(Ms(f.order.visit)),
  ].filter(Boolean);
  return (
    <div className={card}>
      <div className="flex items-center gap-2 mb-4">
        <BarChart3 className="w-5 h-5 text-[#0077b6]" />
        <h3 className="text-xl font-bold text-[#002244]">{T.glanceTitle(cityN)}</h3>
      </div>
      <ul className="space-y-3 text-gray-700 leading-relaxed list-disc pl-5">
        {facts.map((x, i) => <li key={i}>{x}</li>)}
      </ul>
    </div>
  );
}

function Neighbours({ monthly, neighbours, months, L, T, cityN, countryN, inC, lang, facts }) {
  const rows = compareInMonths(monthly, neighbours, months);
  if (!rows.length || !months.length) return null;
  const Ms = months.map((n) => L.month(n));
  const sameCountry = rows.every((r) => r.sameCountry);
  const own = { name: cityN, cells: months.map((n) => monthly.find((r) => r.month === n)) };
  return (
    <div className={card}>
      <div className="flex items-center gap-2 mb-2">
        <MapPin className="w-5 h-5 text-[#0077b6]" />
        <h3 className="text-xl font-bold text-[#002244]">{T.compareTitle(cityN)}</h3>
      </div>
      <p className="text-gray-600 mb-4">{T.compareIntro({ cityN, countryN, inC, sameCountry, months: L.list(Ms) })}</p>
      <div className="overflow-x-auto -mx-2 px-2 mb-5">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-gray-500 border-b border-gray-200">
              <th scope="col" className="py-2 pr-3 font-semibold">{T.thCity}</th>
              {Ms.flatMap((m, i) => [
                <th key={`h${i}`} scope="col" className="py-2 px-2 font-semibold">{T.thHigh(m)}</th>,
                <th key={`r${i}`} scope="col" className="py-2 px-2 font-semibold">{T.thRain(m)}</th>,
              ])}
            </tr>
          </thead>
          <tbody>
            <tr className="border-b border-gray-100 bg-blue-50/50">
              <th scope="row" className="py-2 pr-3 text-left font-semibold text-[#002244]">{own.name}</th>
              {own.cells.flatMap((c, i) => [
                <td key={`h${i}`} className="py-2 px-2"><UnitTempWhole c={c?.avg_high} /></td>,
                <td key={`r${i}`} className="py-2 px-2">{c?.avg_rainfall != null ? L.rainMmIn(c.avg_rainfall) : '—'}</td>,
              ])}
            </tr>
            {rows.map((r) => (
              <tr key={r.slug} className="border-b border-gray-100">
                <th scope="row" className="py-2 pr-3 text-left font-semibold">
                  <Link href={r.href} className="text-[#0077b6] hover:underline">{cityName(lang, r)}</Link>
                </th>
                {r.cells.flatMap((c, i) => [
                  <td key={`h${i}`} className="py-2 px-2">{c.high != null ? <UnitTempWhole c={c.high} /> : '—'}</td>,
                  <td key={`r${i}`} className="py-2 px-2">{c.rain != null ? L.rainMmIn(c.rain) : '—'}</td>,
                ])}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <ul className="space-y-2 text-gray-700 leading-relaxed">
        {rows.map((r) => {
          const name = cityName(lang, r);
          const lines = r.cells.map((c, i) => {
            if (c.dHigh == null) return null;
            const dKind = Math.abs(c.dHigh) < 1 ? 'same' : c.dHigh > 0 ? 'warmer' : 'cooler';
            const rKind = c.dRain == null || Math.abs(c.dRain) < 10 ? 'same' : c.dRain > 0 ? 'wetter' : 'drier';
            return (
              <span key={i}>
                {i > 0 ? ' ' : null}
                {T.compareLine({
                  name, cityN, M: Ms[i], dKind, D: <UnitDelta c={c.dHigh} />,
                  rKind, R: L.rainMmIn(Math.abs(c.dRain ?? 0)), km: i === 0 ? r.km : null,
                })}
              </span>
            );
          });
          const ownWet = wettestOf(monthly);
          return (
            <li key={r.slug}>
              {lines}
              {r.warmest && r.wettest && facts && ownWet ? (
                <> {T.profileLine({ name, warmM: L.month(r.warmest), wetM: L.month(r.wettest), cityN, ownWarmM: L.month(facts.warm.num), ownWetM: L.month(ownWet) })}</>
              ) : null}
              {r.annualRain != null && annualRainOf(monthly) != null ? (() => {
                const own = annualRainOf(monthly);
                const diff = r.annualRain - own;
                const kind = Math.abs(diff) < own * 0.1 ? 'same' : diff > 0 ? 'more' : 'less';
                return <> {T.yearRain({ name, R: L.rainMmIn(r.annualRain), kind, cityN, R0: L.rainMmIn(own) })}</>;
              })() : null}
              {r.best.length ? <> {T.bestThere({ name, list: L.list(r.best.map((n) => L.month(n))) })}</> : null}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

// Ek hi value ho (ek mahina) to "19–19°C" nahi, sirf "19°C"
const Range = ({ lo, hi }) => (Math.round(lo) === Math.round(hi) ? <UnitTempWhole c={lo} /> : <UnitTempRange lo={lo} hi={hi} />);

function PackBySeason({ monthly, L, T, cityN }) {
  const groups = packingSeasons(monthly);
  if (!groups.length) return null;
  return (
    <div className={card}>
      <div className="flex items-center gap-2 mb-2">
        <Shirt className="w-5 h-5 text-[#0077b6]" />
        <h3 className="text-xl font-bold text-[#002244]">{T.packTitle(cityN)}</h3>
      </div>
      <p className="text-gray-600 mb-5">{T.packIntro({ cityN, n: groups.length })}</p>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {groups.map((g) => (
          <div key={g.months.join('-')} className="rounded-xl border border-gray-100 bg-[#f8fbff] p-4">
            <h4 className="font-bold text-[#002244]">
              {T.span(L.month(g.months[0]), g.months.length > 1 ? L.month(g.months[g.months.length - 1]) : null)}
              <span className="ml-2 text-xs font-semibold text-[#0077b6]">{T.bandName[g.band]}</span>
            </h4>
            <p className="text-sm text-gray-600 mt-1 mb-2">
              {T.packLine({
                first: L.month(g.months[0]),
                last: g.months.length > 1 ? L.month(g.months[g.months.length - 1]) : null,
                hi: <Range lo={g.high[0]} hi={g.high[1]} />,
                lo: <Range lo={g.low[0]} hi={g.low[1]} />,
                days: g.days && T.daysRange(g.days),
              })}
            </p>
            <ul className="text-sm text-gray-700 list-disc pl-5 space-y-0.5">
              {g.items.map((k) => {
                const key = k.startsWith('band:') ? 'band' : k;
                const at = g.at[key];
                if (!at) return null;
                const V = key === 'rainHeavy' || key === 'rainSome' ? L.rainMmIn(at.v)
                  : key === 'sun' ? T.hoursN(at.v)
                    : key === 'humid' ? at.v
                      : <UnitTempWhole c={at.v} />;
                return <li key={k}>{T.items[k]({ M: L.month(at.num), V, days: at.days })}</li>;
              })}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * @param facts       cityFacts(...) ya null
 * @param neighbours  [{ slug, name, names, href, km, sameCountry, monthly }]
 * @param months      tulna ke mahine (shehar ke best 2)
 */
export default function CityInsights({ monthly, facts, neighbours = [], months = [], L, cityN, countryN, inC, lang }) {
  const T = insightText(lang);
  return (
    <>
      {facts && <YearGlance f={facts} L={L} T={T} cityN={cityN} />}
      <Neighbours monthly={monthly} neighbours={neighbours} months={months} L={L} T={T} cityN={cityN} countryN={countryN} inC={inC} lang={lang} facts={facts} />
      <PackBySeason monthly={monthly} L={L} T={T} cityN={cityN} />
    </>
  );
}
