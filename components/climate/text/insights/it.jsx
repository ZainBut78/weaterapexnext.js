// City / country insight blocks — ITALIANO (SEO recovery, Dec 2026). Stessa API di en.jsx.
// Mesi minuscoli (L.month): "a luglio", "ad aprile"; maiuscola a inizio frase con cap().
import { cap, intlHelpers } from '../common';

const h = intlHelpers('it');
const aM = (m) => (/^[aeiou]/i.test(m) ? `ad ${m}` : `a ${m}`);
const di = (n) => `di ${n}`;

const it = {
  glanceTitle: (cityN) => `L'anno ${di(cityN)} in sintesi`,
  warm: ({ kind, M, T, nearM, nearT }) => {
    const near = nearM ? <> {cap(nearM)} lo segue da vicino con {nearT}.</> : null;
    if (kind === 'scorching') return <>{cap(M)} è il mese più caldo, con massime medie di {T}: per visitare all'aperto conviene uscire al mattino presto o dopo il tramonto.{near}</>;
    if (kind === 'warm') return <>L'estate tocca il culmine {aM(M)}, quando le massime medie arrivano a {T}.{near}</>;
    return <>Anche il mese più caldo, {M}, si ferma in media a {T}: qui le estati restano miti più che calde.{near}</>;
  },
  cold: ({ kind, M, Tlow, Thigh }) => {
    if (kind === 'tropical') return <>Un vero inverno non c'è: {aM(M)}, il mese più fresco, le notti restano in media a {Tlow} e le giornate a {Thigh}.</>;
    if (kind === 'frozen') return <>L'inverno è rigido. {cap(aM(M))} le notti scendono in media a {Tlow}, ben sotto lo zero, e di giorno si arriva a fatica a {Thigh}.</>;
    if (kind === 'frosty') return <>Le notti più fredde arrivano {aM(M)}, con una media di {Tlow} – intorno allo zero – e massime di {Thigh}.</>;
    return <>Gli inverni sono freschi più che gelidi: il mese più freddo è {M}, con minime di {Tlow} e massime di {Thigh}.</>;
  },
  rain: ({ kind, wetM, wetR, wetD, dryM, dryR, annual }) => {
    if (kind === 'arid') return <>Il clima è secco: in un anno intero cadono solo circa {annual} di pioggia. Il mese più piovoso, {wetM}, ne porta {wetR}.</>;
    if (kind === 'monsoon') return <>La pioggia si concentra in una stagione umida. Solo {wetM} porta {wetR}{wetD != null ? <> in circa {wetD} giorni di pioggia</> : null}, mentre {dryM} ne riceve appena {dryR}.</>;
    if (kind === 'drySummer') return <>L'estate è la stagione secca – {aM(dryM)} cadono solo {dryR} – e la pioggia torna nei mesi più freschi, con il picco {aM(wetM)} ({wetR}). In un anno sono circa {annual}.</>;
    if (kind === 'even') return <>La pioggia è distribuita in modo abbastanza uniforme durante l'anno. Il mese più piovoso, {wetM}, riceve {wetR}, e anche il più secco, {dryM}, ne riceve {dryR}.</>;
    return <>Il mese più piovoso è {wetM}, con {wetR}{wetD != null ? <> in circa {wetD} giorni</> : null}; il più secco è {dryM}, con {dryR}. In totale cadono circa {annual} all'anno.</>;
  },
  jump: ({ kind, fromM, toM, D, up }) => {
    if (kind === 'sharp') return up
      ? <>La primavera arriva in fretta: tra {fromM} e {toM} le massime medie salgono di {D} in un solo mese.</>
      : <>L'autunno arriva in fretta: da {fromM} a {toM} le massime medie calano di {D}, il cambiamento più brusco dell'anno.</>;
    if (kind === 'flat') return <>Le temperature cambiano pochissimo da un mese all'altro: il salto più grande, da {fromM} a {toM}, è di appena {D}.</>;
    return <>Il cambiamento più grande da un mese all'altro è tra {fromM} e {toM}, quando le massime {up ? 'salgono' : 'scendono'} di {D}.</>;
  },
  diurnal: ({ kind, D, maxM, maxD }) => {
    if (kind === 'wide') return <>Giorno e notte sono molto diversi: il pomeriggio è in media {D} più caldo della notte, e la differenza è massima {aM(maxM)} ({maxD}).</>;
    if (kind === 'narrow') return <>La differenza tra giorno e notte è piccola, in media solo {D}: la sera si sta più o meno come il pomeriggio.</>;
    return <>Di notte fa di solito {D} più fresco che nel pomeriggio; la differenza è massima {aM(maxM)} ({maxD}).</>;
  },
  sun: ({ kind, maxM, maxH, minM, minH }) => {
    if (kind === 'bright') return <>{cap(maxM)} è il mese più soleggiato, con circa {maxH} di sole al giorno, contro {minH} {aM(minM)}.</>;
    if (kind === 'contrast') return <>Il sole cambia molto con le stagioni: da circa {minH} al giorno {aM(minM)} a {maxH} {aM(maxM)}.</>;
    return <>Il soleggiamento è abbastanza costante, tra {minH} al giorno {aM(minM)} e {maxH} {aM(maxM)}.</>;
  },
  setting: ({ kind, cityN, R, coolM, warmM }) => (kind === 'coastal'
    ? <>{cityN} si trova sulla costa e le sue massime medie restano entro {R} tra {coolM} e {warmM}.</>
    : <>{cityN} si trova nell'entroterra; le sue massime medie variano di {R} tra {coolM} e {warmM}.</>),
  humid: ({ M, h: v }) => <>L'aria è più umida {aM(M)}, con circa {v}% di umidità relativa.</>,
  orderHeat: (list) => <>Dal mese più caldo al più fresco: {list}.</>,
  orderRain: (list) => <>Dal più piovoso al più secco: {list}.</>,
  orderSun: (list) => <>Per ore di sole, dalle più alle meno: {list}.</>,
  orderVisit: (list) => <>La nostra classifica per un viaggio, in base a temperature piacevoli, giorni di pioggia e sole, dal migliore al meno indicato: {list}.</>,
  spellHot: ({ list, T }) => <>Massime medie di {T} o più: {list}.</>,
  spellFreeze: ({ list }) => <>Notti in media a zero gradi o sotto: {list}.</>,
  spellChilly: ({ list, T }) => <>Massime sotto i {T}: {list}.</>,
  spellDry: ({ list, R }) => <>Mesi con meno di {R} di pioggia: {list}.</>,
  spellWet: ({ list, R }) => <>Mesi con {R} di pioggia o più: {list}.</>,
  hoursN: (v) => `${h.n1(v)} ore`,

  compareTitle: (cityN) => `${cityN} a confronto con le città vicine`,
  compareIntro: ({ cityN, months, sameCountry, inC }) => (sameCountry
    ? <>Come si comportano le città più vicine {inC} {aM(months)}, i mesi migliori per visitare {cityN}.</>
    : <>Come si comportano le città più vicine su WeatherApex {aM(months)}, i mesi migliori per visitare {cityN}.</>),
  profileLine: ({ name, warmM, wetM, cityN, ownWarmM, ownWetM }) => <>Il mese più caldo {di(name)} è {warmM} e il più piovoso {wetM}; {aM(cityN)} sono {ownWarmM} e {ownWetM}.</>,
  bestThere: ({ name, list }) => <>I mesi migliori per {name} secondo la nostra classifica: {list}.</>,
  yearRain: ({ name, R, kind, cityN, R0 }) => (kind === 'same'
    ? <>In un anno {name} riceve circa {R} di pioggia, vicino ai {R0} {di(cityN)}.</>
    : <>In un anno {name} riceve circa {R} di pioggia, {kind === 'more' ? 'più' : 'meno'} dei {R0} {di(cityN)}.</>),
  thCity: 'Città',
  thHigh: (M) => `Massima ${M}`,
  thRain: (M) => `Pioggia ${M}`,
  compareLine: ({ name, cityN, M, dKind, D, rKind, R, km }) => (
    <>
      {km != null ? <><strong>{name}</strong> (a {km} km){' '}</> : <>{name}{' '}</>}
      {dKind === 'same' ? <>{aM(M)} è calda più o meno come {cityN}</> : <>{aM(M)} è {D} più {dKind === 'warmer' ? 'calda' : 'fresca'} di {cityN}</>}
      {rKind === 'same' ? <>, con pioggia simile</> : <> e più {rKind === 'wetter' ? 'piovosa' : 'secca'}, di {R}</>}.
    </>
  ),

  packTitle: (cityN) => `Cosa mettere in valigia per ${cityN}, stagione per stagione`,
  packIntro: ({ cityN, n }) => <>{n} stagioni di abbigliamento, calcolate dalle medie mensili {di(cityN)}.</>,
  span: (a, b) => cap(b ? `${a}–${b}` : a),
  bandName: {
    freezing: 'Gelo', cold: 'Freddo', cool: 'Fresco', mild: 'Mite', warm: 'Caldo', hot: 'Molto caldo', scorching: 'Torrido',
  },
  packLine: ({ hi, lo }) => <>Massime {hi}, minime {lo}.</>,
  daysRange: ([a, b]) => (a === b ? `${a}` : `${a}–${b}`),
  items: {
    'band:freezing': ({ M, V }) => <>Giacca imbottita, cappello e guanti ({M}: {V})</>,
    'band:cold': ({ M, V }) => <>Cappotto caldo e sciarpa ({M}: {V})</>,
    'band:cool': ({ M, V }) => <>Giacca leggera o maglione ({M}: {V})</>,
    'band:mild': ({ M, V }) => <>Pantaloni lunghi, uno strato da togliere ({M}: {V})</>,
    'band:warm': ({ M, V }) => <>T-shirt, pantaloni leggeri ({M}: {V})</>,
    'band:hot': ({ M, V }) => <>Lino, pantaloncini, sandali ({M}: {V})</>,
    'band:scorching': ({ M, V }) => <>Abiti leggerissimi, cappello da sole ({M}: {V})</>,
    rainHeavy: ({ M, V, days }) => <>Giacca impermeabile ({M}: {V}{days != null ? <>, {days} giorni di pioggia</> : null})</>,
    rainSome: ({ M, V, days }) => <>Ombrello pieghevole ({M}: {V}{days != null ? <>, {days} giorni di pioggia</> : null})</>,
    sun: ({ M, V }) => <>Crema solare ({M}: {V} di sole al giorno)</>,
    humid: ({ M, V }) => <>Tessuti ad asciugatura rapida ({M}: {V}% di umidità)</>,
    evening: ({ M, V }) => <>Uno strato in più per la sera ({M}, di notte: {V})</>,
    ice: ({ M, V }) => <>Scarpe antiscivolo ({M}, di notte: {V})</>,
  },

  countryTableTitle: ({ inC }) => `Le città ${inC} a confronto`,
  countryTh: { city: 'Città', best: 'Mese migliore', range: 'Escursione annua', pattern: 'Tipo di clima' },
  regimeName: {
    arid: 'Secco tutto l’anno', tropical: 'Caldo tutto l’anno', monsoon: 'Estate piovosa', drySummer: 'Estate secca',
    coldWinter: 'Inverno gelido', even: 'Pioggia tutto l’anno', seasonal: 'Stagionale',
  },
  zonesTitle: ({ inC }) => `I tipi di clima ${inC}`,
  zone: {
    arid: ({ list, R250 }) => <>{list}: meno di {R250} di pioggia in un anno.</>,
    tropical: ({ list, T18 }) => <>{list}: caldo tutto l'anno – anche il mese più fresco ha una media di {T18} o più.</>,
    monsoon: ({ list }) => <>{list}: i tre mesi più caldi portano almeno due volte e mezzo la pioggia dei tre più freschi.</>,
    drySummer: ({ list }) => <>{list}: estati secche; i tre mesi più freschi ricevono almeno il doppio della pioggia dei tre più caldi.</>,
    coldWinter: ({ list }) => <>{list}: il mese più freddo ha una temperatura media sotto lo zero.</>,
    even: ({ list }) => <>{list}: la pioggia è distribuita su tutto l'anno; nessun mese è più di circa due volte più piovoso del più secco.</>,
    seasonal: ({ list }) => <>{list}: le temperature cambiano chiaramente nel corso dell'anno e la pioggia varia da mese a mese, senza una vera stagione secca.</>,
  },
  swing: ({ wide, wideR, narrow, narrowR }) => <>Dalle notti più fredde ai pomeriggi più caldi, l'escursione annua più ampia è {aM(wide)} ({wideR}) e la più ridotta {aM(narrow)} ({narrowR}).</>,
  to: 'a',
};

export default it;
