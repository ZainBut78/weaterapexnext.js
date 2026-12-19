// ─────────────────────────────────────────────────────────────
//  City / country "insights" — SIRF shehar ke apne mahana data se (SEO recovery,
//  Dec 2026). Yahan koi text nahi: sirf facts + "kind" (kaunsa jumla chuna jaye).
//  Har number data se; kuch bhi andaze se nahi. Text: components/climate/text/insights/.
//
//  Kyun: city pages par ~60% text ek hi template tha (naam badal kar). Ab har
//  shehar ke apne data ki shartein (garam/thanda, khushk garmi, barsaat ka mausam,
//  din-raat ka farq…) alag jumle aur alag dhancha chunti hain.
// ─────────────────────────────────────────────────────────────
import { bestMonths, rankMonths } from './climateMath.js';

const isNum = (v) => typeof v === 'number' && Number.isFinite(v);
const round1 = (v) => Math.round(v * 10) / 10;
const rows = (monthly) => (monthly || []).filter((m) => isNum(m.avg_high) && isNum(m.avg_low)).sort((a, b) => a.month - b.month);
const mean = (r) => (r.avg_high + r.avg_low) / 2;
const sum = (list) => list.reduce((a, b) => a + b, 0);
const by = (list, f, dir = 1) => list.reduce((a, b) => (dir * (f(b) - f(a)) > 0 ? b : a));
const rainOf = (r) => (isNum(r.avg_rainfall) ? r.avg_rainfall : 0);

/** 3 sab se garam aur 3 sab se thande mahine (avg high) — hemisphere ki zaroorat nahi */
function seasons(rs) {
  const sorted = [...rs].sort((a, b) => b.avg_high - a.avg_high);
  return { summer: sorted.slice(0, 3), winter: sorted.slice(-3) };
}

/**
 * Barish/temperature ka pattern (country table + text). Tarteeb ahem hai.
 * arid · tropical · monsoon · drySummer · coldWinter · even · seasonal
 */
export function climateRegime(monthly) {
  const rs = rows(monthly);
  if (rs.length < 12) return null;
  const withRain = rs.filter((r) => isNum(r.avg_rainfall));
  const annual = sum(withRain.map(rainOf));
  const coldestMean = Math.min(...rs.map(mean));
  const { summer, winter } = seasons(rs);
  const summerRain = sum(summer.map(rainOf));
  const winterRain = sum(winter.map(rainOf));
  const maxRain = withRain.length ? Math.max(...withRain.map(rainOf)) : 0;
  const minRain = withRain.length ? Math.min(...withRain.map(rainOf)) : 0;
  if (withRain.length === 12 && annual < 250) return 'arid';
  if (coldestMean >= 18) return 'tropical';
  if (summerRain >= 2.5 * winterRain && maxRain >= 100) return 'monsoon';
  if (winterRain >= 2 * summerRain && Math.min(...summer.map(rainOf)) < 40) return 'drySummer';
  if (coldestMean <= -3) return 'coldWinter';
  if (maxRain / Math.max(minRain, 1) < 2.2) return 'even';
  return 'seasonal';
}

/** Saal ki jhalak — har hissa apna `kind` (text variant) ke saath. Data na ho → null. */
export function cityFacts(monthly, { coastal = null } = {}) {
  const rs = rows(monthly);
  if (rs.length < 12) return null;
  const withRain = rs.filter((r) => isNum(r.avg_rainfall));

  // Sab se garam mahina (+ kya doosra bhi lagbhag utna hi garam)
  const hot = by(rs, (r) => r.avg_high);
  const nearHot = rs.filter((r) => r.month !== hot.month).sort((a, b) => b.avg_high - a.avg_high)[0];
  const warm = {
    kind: hot.avg_high >= 32 ? 'scorching' : hot.avg_high >= 24 ? 'warm' : 'mild',
    num: hot.month,
    high: hot.avg_high,
    near: nearHot && hot.avg_high - nearHot.avg_high <= 0.8 ? { num: nearHot.month, high: nearHot.avg_high } : null,
  };

  // Sab se thanda (raat ka low)
  const cold = by(rs, (r) => r.avg_low, -1);
  const coldMean = mean(cold);
  const coldF = {
    kind: coldMean >= 18 ? 'tropical' : cold.avg_low <= -3 ? 'frozen' : cold.avg_low <= 1 ? 'frosty' : 'cool',
    num: cold.month,
    low: cold.avg_low,
    high: cold.avg_high,
  };

  // Barish
  let rain = null;
  if (withRain.length === 12) {
    const wet = by(withRain, rainOf);
    const dry = by(withRain, rainOf, -1);
    const regime = climateRegime(monthly);
    const kind = ['arid', 'monsoon', 'drySummer', 'even'].includes(regime) ? regime : 'seasonal';
    rain = {
      kind,
      wet: { num: wet.month, rain: wet.avg_rainfall, days: wet.rainy_days ?? null },
      dry: { num: dry.month, rain: dry.avg_rainfall, days: dry.rainy_days ?? null },
      annual: Math.round(sum(withRain.map(rainOf))),
    };
  }

  // Ek mahine se agle tak sab se bara farq (avg high, December → January bhi)
  const steps = rs.map((r, i) => {
    const next = rs[(i + 1) % rs.length];
    return { from: r.month, to: next.month, delta: round1(next.avg_high - r.avg_high) };
  });
  const big = by(steps, (s) => Math.abs(s.delta));
  const jump = {
    kind: Math.abs(big.delta) >= 5 ? 'sharp' : Math.abs(big.delta) < 2.5 ? 'flat' : 'normal',
    from: big.from,
    to: big.to,
    delta: big.delta,
  };

  // Din aur raat ka farq
  const gaps = rs.map((r) => ({ num: r.month, gap: round1(r.avg_high - r.avg_low) }));
  const avgGap = round1(sum(gaps.map((g) => g.gap)) / gaps.length);
  const widest = by(gaps, (g) => g.gap);
  const diurnal = {
    kind: avgGap >= 12 ? 'wide' : avgGap <= 6 ? 'narrow' : 'normal',
    avg: avgGap,
    max: widest,
  };

  // Dhoop (data ho to)
  const withSun = rs.filter((r) => isNum(r.sunshine_hours));
  let sun = null;
  if (withSun.length >= 10) {
    const most = by(withSun, (r) => r.sunshine_hours);
    const least = by(withSun, (r) => r.sunshine_hours, -1);
    sun = {
      kind: most.sunshine_hours >= 11 ? 'bright' : most.sunshine_hours >= 2 * Math.max(least.sunshine_hours, 0.5) ? 'contrast' : 'steady',
      max: { num: most.month, h: most.sunshine_hours },
      min: { num: least.month, h: least.sunshine_hours },
    };
  }

  // Saal bhar avg high kitna jhoolta hai; sahil / andar (site ka apna tag)
  const range = round1(hot.avg_high - by(rs, (r) => r.avg_high, -1).avg_high);
  const setting = coastal == null ? null : {
    kind: coastal ? 'coastal' : 'inland',
    range,
    cool: by(rs, (r) => r.avg_high, -1).month,
    warm: hot.month,
  };

  const withHum = rs.filter((r) => isNum(r.humidity));
  const humidMax = withHum.length ? by(withHum, (r) => r.humidity) : null;
  const humid = humidMax && humidMax.humidity >= 80 ? { num: humidMax.month, h: Math.round(humidMax.humidity) } : null;

  // Mahinon ki tarteeb aur hadd se upar/neeche wale mahine (sab data se)
  const order = {
    heat: [...rs].sort((a, b) => b.avg_high - a.avg_high || a.month - b.month).map((r) => r.month),
    rain: withRain.length === 12 ? [...withRain].sort((a, b) => b.avg_rainfall - a.avg_rainfall || a.month - b.month).map((r) => r.month) : null,
    sun: rs.every((r) => isNum(r.sunshine_hours)) ? [...rs].sort((a, b) => b.sunshine_hours - a.sunshine_hours || a.month - b.month).map((r) => r.month) : null,
    visit: rankMonths(rs),
  };
  const months = (f) => rs.filter(f).map((r) => r.month);
  const some = (list) => (list.length && list.length < 12 ? list : null);
  const spells = {
    hot: some(months((r) => r.avg_high >= 25)),
    freeze: some(months((r) => r.avg_low <= 0)),
    chilly: some(months((r) => r.avg_high < 12)),
    dry: withRain.length === 12 ? some(months((r) => isNum(r.avg_rainfall) && r.avg_rainfall < 40)) : null,
    wet: withRain.length === 12 ? some(months((r) => isNum(r.avg_rainfall) && r.avg_rainfall >= 80)) : null,
  };

  return { warm, cold: coldF, rain, jump, diurnal, sun, setting, humid, range, order, spells, regime: climateRegime(monthly) };
}

// ── Kapre: mahinon ke group (saath wale mahine, ek hi temperature band) ──
export const BANDS = ['freezing', 'cold', 'cool', 'mild', 'warm', 'hot', 'scorching'];
export function band(high) {
  if (high >= 33) return 'scorching';
  if (high >= 28) return 'hot';
  if (high >= 22) return 'warm';
  if (high >= 16) return 'mild';
  if (high >= 10) return 'cool';
  if (high >= 3) return 'cold';
  return 'freezing';
}

/**
 * Saal ko kapron ke mausamon mein baanto: saath wale mahine jin ka band ek ho
 * (December → January jor kar). Har group: mahine, high/low ki range, rainy days,
 * aur kaunsi cheezein (sirf data ki shartein).
 */
export function packingSeasons(monthly) {
  const rs = rows(monthly);
  if (rs.length < 12) return [];
  const bands = rs.map((r) => band(r.avg_high));
  // Shuru wahan se jahan band badalta hai (taake December-January ek group rahe)
  let start = bands.findIndex((b, i) => b !== bands[(i + 11) % 12]);
  if (start < 0) start = 0;
  const groups = [];
  for (let k = 0; k < 12; k++) {
    const i = (start + k) % 12;
    const last = groups[groups.length - 1];
    if (last && last.band === bands[i]) last.rows.push(rs[i]);
    else groups.push({ band: bands[i], rows: [rs[i]] });
  }
  return groups
    .map((g) => {
      const r = g.rows;
      const days = r.map((x) => x.rainy_days).filter(isNum);
      const rainMax = Math.max(...r.map(rainOf));
      const sunMax = Math.max(...r.map((x) => (isNum(x.sunshine_hours) ? x.sunshine_hours : 0)));
      const humMax = Math.max(...r.map((x) => (isNum(x.humidity) ? x.humidity : 0)));
      const lowMin = Math.min(...r.map((x) => x.avg_low));
      const gapMax = Math.max(...r.map((x) => x.avg_high - x.avg_low));
      const items = [`band:${g.band}`];
      // mm par (rainy days halki boondein bhi ginte hain — Paris har mahine 13–17)
      if (rainMax >= 80) items.push('rainHeavy');
      else if (rainMax >= 40) items.push('rainSome');
      if (sunMax >= 9 && Math.max(...r.map((x) => x.avg_high)) >= 22) items.push('sun');
      if (humMax >= 75 && Math.max(...r.map((x) => x.avg_high)) >= 26) items.push('humid');
      if (gapMax >= 11 && lowMin < 16 && !['freezing', 'cold'].includes(g.band)) items.push('evening');
      if (lowMin <= 0) items.push('ice');
      const peak = (f) => { const c = r.filter((x) => isNum(f(x))); return c.length ? by(c, f) : null; };
      const hottest = peak((x) => x.avg_high);
      const coldest = peak((x) => -x.avg_low);
      const wettest = peak((x) => x.avg_rainfall);
      const sunniest = peak((x) => x.sunshine_hours);
      const humidest = peak((x) => x.humidity);
      const widest = peak((x) => x.avg_high - x.avg_low);
      return {
        band: g.band,
        // Har cheez ke saath us group ka asal mahina + value (text mein)
        at: {
          band: { num: hottest.month, v: hottest.avg_high },
          rainHeavy: wettest && { num: wettest.month, v: wettest.avg_rainfall, days: wettest.rainy_days ?? null },
          rainSome: wettest && { num: wettest.month, v: wettest.avg_rainfall, days: wettest.rainy_days ?? null },
          sun: sunniest && { num: sunniest.month, v: sunniest.sunshine_hours },
          humid: humidest && { num: humidest.month, v: Math.round(humidest.humidity) },
          evening: widest && { num: widest.month, v: widest.avg_low },
          ice: { num: coldest.month, v: coldest.avg_low },
        },
        months: r.map((x) => x.month),
        high: [Math.min(...r.map((x) => x.avg_high)), Math.max(...r.map((x) => x.avg_high))],
        low: [lowMin, Math.max(...r.map((x) => x.avg_low))],
        days: days.length ? [Math.min(...days), Math.max(...days)] : null,
        items,
      };
    })
    .sort((a, b) => a.months[0] - b.months[0]);
}

// ── Pas-pados ke shehar ──
const toRad = (d) => (d * Math.PI) / 180;
export function distanceKm(a, b) {
  const dLat = toRad(b.lat - a.lat);
  const dLon = toRad(b.lon - a.lon);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLon / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.sqrt(h));
}

/**
 * 2–3 qareeb tareen shehar: pehle usi mulk ke, kam hon to usi region ke.
 * @param city    registry entry { slug, lat, lon, countrySlug }
 * @param all     registry.cities (sirf mukammal)
 * @param regionOf (countrySlug) => region
 */
export function pickNeighbours(city, all, regionOf, max = 3) {
  if (typeof city?.lat !== 'number') return [];
  const near = (list) => list
    .filter((c) => c.slug !== city.slug && typeof c.lat === 'number')
    .map((c) => ({ c, d: distanceKm(city, c) }))
    .sort((a, b) => a.d - b.d || a.c.slug.localeCompare(b.c.slug));
  const same = near(all.filter((c) => c.countrySlug === city.countrySlug)).slice(0, max);
  if (same.length >= 2) return same.map((x) => ({ ...x.c, km: Math.round(x.d), sameCountry: true }));
  const region = regionOf(city.countrySlug);
  const extra = near(all.filter((c) => c.countrySlug !== city.countrySlug && region && regionOf(c.countrySlug) === region))
    .slice(0, max - same.length);
  return [...same.map((x) => ({ ...x.c, km: Math.round(x.d), sameCountry: true })),
    ...extra.map((x) => ({ ...x.c, km: Math.round(x.d), sameCountry: false }))];
}

/** Do best mahinon mein shehar vs pados — har cell data se */
export function compareInMonths(monthly, neighbours, months) {
  const at = (m, n) => (m || []).find((r) => r.month === n) || null;
  return neighbours.map((nb) => ({
    ...nb,
    cells: months.map((n) => {
      const r = at(nb.monthly, n);
      const own = at(monthly, n);
      return {
        num: n,
        high: r?.avg_high ?? null,
        rain: r?.avg_rainfall ?? null,
        dHigh: r && own && isNum(r.avg_high) && isNum(own.avg_high) ? round1(r.avg_high - own.avg_high) : null,
        dRain: r && own && isNum(r.avg_rainfall) && isNum(own.avg_rainfall) ? Math.round(r.avg_rainfall - own.avg_rainfall) : null,
      };
    }),
    warmest: rows(nb.monthly).length ? by(rows(nb.monthly), (r) => r.avg_high).month : null,
    wettest: wettestOf(nb.monthly),
    best: bestMonths(nb.monthly, 3).map((m) => m.num),
    annualRain: annualRainOf(nb.monthly),
  }));
}

/** Saal bhar ki barish (12 mahine ka data ho to), warna null */
export function annualRainOf(monthly) {
  const r = (monthly || []).filter((m) => isNum(m.avg_rainfall));
  return r.length === 12 ? Math.round(sum(r.map(rainOf))) : null;
}

/** Sab se geela mahina (mm) — data na ho to null */
export function wettestOf(monthly) {
  const r = (monthly || []).filter((m) => isNum(m.avg_rainfall));
  return r.length ? by(r, rainOf).month : null;
}

export const peakMonths = (monthly, n = 2) => bestMonths(monthly, n).map((m) => m.num);

/** Country: har shehar ka best mahina, saal ki range, pattern */
export function countryRows(cities, histories) {
  return cities
    .filter((c) => histories.has(c.slug))
    .map((c) => {
      const m = histories.get(c.slug).monthly_data;
      const rs = rows(m);
      if (rs.length < 12) return null;
      return {
        ...c,
        best: bestMonths(m, 1)[0]?.num ?? null,
        low: Math.min(...rs.map((r) => r.avg_low)),
        high: Math.max(...rs.map((r) => r.avg_high)),
        regime: climateRegime(m),
      };
    })
    .filter(Boolean);
}
