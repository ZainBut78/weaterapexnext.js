// City / country insight blocks — ENGLISH (SEO recovery, Dec 2026).
// Har function ko facts milte hain (utils/cityInsights.js); `kind` faisla karta hai
// kaunsa jumla — alag shehar, alag dhancha. Har number data se.
const en = {
  // ── Year at a glance ──
  glanceTitle: (cityN) => `${cityN}'s year at a glance`,
  warm: ({ kind, M, T, nearM, nearT }) => {
    const near = nearM ? <> {nearM} runs it close at {nearT}.</> : null;
    if (kind === 'scorching') return <>{M} is the hottest month, with afternoon highs averaging {T}, so outdoor sightseeing works best early in the morning or after sunset.{near}</>;
    if (kind === 'warm') return <>Summer peaks in {M}, when average highs reach {T}.{near}</>;
    return <>Even the warmest month, {M}, averages only {T}, so summers here stay mild rather than hot.{near}</>;
  },
  cold: ({ kind, M, Tlow, Thigh }) => {
    if (kind === 'tropical') return <>There is no real winter: in {M}, the coolest month, nights still average {Tlow} and days {Thigh}.</>;
    if (kind === 'frozen') return <>Winter is harsh. In {M} nights average {Tlow}, well below freezing, and daytime highs struggle to {Thigh}.</>;
    if (kind === 'frosty') return <>{M} brings the coldest nights, averaging {Tlow} — around freezing — with highs of {Thigh}.</>;
    return <>Winters are cool rather than freezing: {M} is the coldest month, with lows of {Tlow} and highs of {Thigh}.</>;
  },
  rain: ({ kind, wetM, wetR, wetD, dryM, dryR, annual }) => {
    if (kind === 'arid') return <>This is a dry climate: only about {annual} of rain falls in a whole year. The wettest month, {wetM}, gets {wetR}.</>;
    if (kind === 'monsoon') return <>Rain is concentrated in a wet season. {wetM} alone brings {wetR}{wetD != null ? <> over roughly {wetD} rainy days</> : null}, while {dryM} gets just {dryR}.</>;
    if (kind === 'drySummer') return <>Summer is the dry season — {dryM} sees only {dryR} — and rain returns in the cooler months, peaking in {wetM} at {wetR}. The yearly total is about {annual}.</>;
    if (kind === 'even') return <>Rain is spread fairly evenly through the year. The wettest month, {wetM}, gets {wetR}, and even the driest, {dryM}, still gets {dryR}.</>;
    return <>{wetM} is the wettest month with {wetR}{wetD != null ? <> on about {wetD} days</> : null}; {dryM} is the driest at {dryR}. In total around {annual} falls each year.</>;
  },
  jump: ({ kind, fromM, toM, D, up }) => {
    if (kind === 'sharp') return up
      ? <>Spring arrives quickly: between {fromM} and {toM} average highs climb by {D} in a single month.</>
      : <>Autumn sets in fast: from {fromM} to {toM} average highs drop by {D}, the sharpest change of the year.</>;
    if (kind === 'flat') return <>Temperatures barely shift from one month to the next — the biggest step, {fromM} to {toM}, is just {D}.</>;
    return <>The largest month-to-month change comes between {fromM} and {toM}, when highs {up ? 'rise' : 'fall'} by {D}.</>;
  },
  diurnal: ({ kind, D, maxM, maxD }) => {
    if (kind === 'wide') return <>Days and nights feel very different: afternoons are on average {D} warmer than nights, and the gap is widest in {maxM} at {maxD}.</>;
    if (kind === 'narrow') return <>The difference between day and night is small, only about {D} on average, so evenings feel much like afternoons.</>;
    return <>Nights are typically {D} cooler than afternoons; the gap is widest in {maxM} ({maxD}).</>;
  },
  sun: ({ kind, maxM, maxH, minM, minH }) => {
    if (kind === 'bright') return <>{maxM} is the sunniest month with about {maxH} of sunshine a day, against {minH} in {minM}.</>;
    if (kind === 'contrast') return <>Sunshine swings with the seasons, from around {minH} a day in {minM} to {maxH} in {maxM}.</>;
    return <>Sunshine is fairly steady, between {minH} a day in {minM} and {maxH} in {maxM}.</>;
  },
  setting: ({ kind, cityN, R, coolM, warmM }) => (kind === 'coastal'
    ? <>{cityN} sits on the coast, and its average highs move within a {R} band between {coolM} and {warmM}.</>
    : <>{cityN} lies inland; its average highs swing by {R} between {coolM} and {warmM}.</>),
  humid: ({ M, h }) => <>The air is most humid in {M}, at around {h}% relative humidity.</>,
  orderHeat: (list) => <>Ranked from warmest to coolest, the months run: {list}.</>,
  orderRain: (list) => <>Ranked from wettest to driest: {list}.</>,
  orderSun: (list) => <>By hours of sunshine, from most to least: {list}.</>,
  orderVisit: (list) => <>Our ranking for a visit, weighing temperature comfort, rainy days and sunshine, from best to least ideal: {list}.</>,
  spellHot: ({ list, T }) => <>Average highs reach {T} or more in {list}.</>,
  spellFreeze: ({ list }) => <>Nights average at or below freezing in {list}.</>,
  spellChilly: ({ list, T }) => <>Daytime highs stay under {T} in {list}.</>,
  spellDry: ({ list, R }) => <>Months with less than {R} of rain: {list}.</>,
  spellWet: ({ list, R }) => <>Months with {R} of rain or more: {list}.</>,
  hoursN: (h) => `${Math.round(h * 10) / 10} hours`,

  // ── Nearby cities ──
  compareTitle: (cityN) => `${cityN} compared with nearby cities`,
  compareIntro: ({ cityN, months, sameCountry, countryN }) => (sameCountry
    ? <>How the closest cities in {countryN} compare in {months}, {cityN}'s best months to visit.</>
    : <>How the closest cities on WeatherApex compare in {months}, {cityN}'s best months to visit.</>),
  profileLine: ({ name, warmM, wetM, cityN, ownWarmM, ownWetM }) => <>{name}'s warmest month is {warmM} and its wettest is {wetM}; in {cityN} they are {ownWarmM} and {ownWetM}.</>,
  bestThere: ({ name, list }) => <>Best months for {name}, by our ranking: {list}.</>,
  yearRain: ({ name, R, kind, cityN, R0 }) => (kind === 'same'
    ? <>Over a year {name} gets about {R} of rain, close to {cityN}'s {R0}.</>
    : <>Over a year {name} gets about {R} of rain, {kind === 'more' ? 'more' : 'less'} than {cityN}'s {R0}.</>),
  thCity: 'City',
  thHigh: (M) => `${M} high`,
  thRain: (M) => `${M} rain`,
  compareLine: ({ name, cityN, M, dKind, D, rKind, R, km }) => (
    <>
      {km != null ? <><strong>{name}</strong> ({km} km away){' '}</> : <>{name}{' '}</>}
      {dKind === 'same' ? <>is about as warm as {cityN} in {M}</> : <>is {D} {dKind === 'warmer' ? 'warmer' : 'cooler'} than {cityN} in {M}</>}
      {rKind === 'same' ? <> with similar rainfall</> : <> and {rKind === 'wetter' ? 'wetter' : 'drier'}, by {R}</>}.
    </>
  ),

  // ── Packing by season ──
  packTitle: (cityN) => `What to pack for ${cityN}, season by season`,
  packIntro: ({ cityN, n }) => <>{n} clothing seasons, from {cityN}'s own monthly averages.</>,
  span: (a, b) => (b ? `${a}–${b}` : a),
  bandName: {
    freezing: 'Freezing', cold: 'Cold', cool: 'Cool', mild: 'Mild', warm: 'Warm', hot: 'Hot', scorching: 'Very hot',
  },
  packLine: ({ hi, lo }) => <>Highs {hi}, lows {lo}.</>,
  daysRange: ([a, b]) => (a === b ? `${a}` : `${a}–${b}`),
  // Har cheez us group ke asal mahine + value ke saath (M = mahina, V = value) — chhota
  items: {
    'band:freezing': ({ M, V }) => <>Insulated coat, hat and gloves ({M}: {V})</>,
    'band:cold': ({ M, V }) => <>Warm coat and scarf ({M}: {V})</>,
    'band:cool': ({ M, V }) => <>Light jacket or sweater ({M}: {V})</>,
    'band:mild': ({ M, V }) => <>Long trousers, removable layer ({M}: {V})</>,
    'band:warm': ({ M, V }) => <>T-shirts, light trousers ({M}: {V})</>,
    'band:hot': ({ M, V }) => <>Linen, shorts, sandals ({M}: {V})</>,
    'band:scorching': ({ M, V }) => <>Lightest clothes, sun hat ({M}: {V})</>,
    rainHeavy: ({ M, V, days }) => <>Rain jacket ({M}: {V}{days != null ? <>, {days} rainy days</> : null})</>,
    rainSome: ({ M, V, days }) => <>Compact umbrella ({M}: {V}{days != null ? <>, {days} rainy days</> : null})</>,
    sun: ({ M, V }) => <>Sunscreen ({M}: {V} of sun a day)</>,
    humid: ({ M, V }) => <>Quick-dry fabrics ({M}: {V}% humidity)</>,
    evening: ({ M, V }) => <>Evening layer ({M} nights: {V})</>,
    ice: ({ M, V }) => <>Shoes with grip ({M} nights: {V})</>,
  },

  // ── Country ──
  countryTableTitle: ({ countryN }) => `Cities in ${countryN} compared`,
  countryTh: { city: 'City', best: 'Best month', range: 'Year range', pattern: 'Climate pattern' },
  regimeName: {
    arid: 'Dry all year', tropical: 'Warm all year', monsoon: 'Wet summer', drySummer: 'Dry summer',
    coldWinter: 'Freezing winter', even: 'Rain all year', seasonal: 'Seasonal',
  },
  zonesTitle: ({ countryN }) => `Climate patterns across ${countryN}`,
  // Har jumla regime ki shart ke barabar (utils/cityInsights.js climateRegime)
  zone: {
    arid: ({ list, n, R250 }) => <>{list} {n > 1 ? 'get' : 'gets'} less than {R250} of rain in a year.</>,
    tropical: ({ list, T18 }) => <>{list}: warm all year — even the coolest month averages {T18} or more.</>,
    monsoon: ({ list }) => <>{list}: the three warmest months bring at least two and a half times the rain of the three coolest.</>,
    drySummer: ({ list }) => <>{list}: summers are dry, and the three coolest months get at least twice the rain of the three warmest.</>,
    coldWinter: ({ list }) => <>{list}: the coldest month averages below freezing, day and night together.</>,
    even: ({ list }) => <>{list}: rain is spread across the year, with no month more than about twice as wet as the driest.</>,
    seasonal: ({ list }) => <>{list}: temperatures change clearly through the year, and rain varies from month to month without one dry season.</>,
  },
  swing: ({ wide, wideR, narrow, narrowR }) => <>From the coldest nights to the warmest afternoons, the widest yearly range is in {wide} ({wideR}) and the narrowest in {narrow} ({narrowR}).</>,
  to: 'to',
};

export default en;
