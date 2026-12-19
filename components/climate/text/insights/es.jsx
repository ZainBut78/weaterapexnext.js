// City / country insight blocks — ESPAÑOL (SEO recovery, Dec 2026). Misma API que en.jsx.
// Meses en minúscula (L.month): «en julio»; mayúscula al inicio de frase con cap().
import { cap, intlHelpers } from '../common';

const h = intlHelpers('es');
const enM = (m) => `en ${m}`;

const es = {
  glanceTitle: (cityN) => `El año de ${cityN} de un vistazo`,
  warm: ({ kind, M, T, nearM, nearT }) => {
    const near = nearM ? <> {cap(nearM)} le sigue de cerca con {nearT}.</> : null;
    if (kind === 'scorching') return <>{cap(M)} es el mes más caluroso, con máximas medias de {T}: conviene hacer turismo al aire libre temprano por la mañana o después del atardecer.{near}</>;
    if (kind === 'warm') return <>El verano llega a su punto más alto {enM(M)}, cuando las máximas medias alcanzan {T}.{near}</>;
    return <>Incluso el mes más cálido, {M}, se queda en {T} de media: aquí los veranos son suaves más que calurosos.{near}</>;
  },
  cold: ({ kind, M, Tlow, Thigh }) => {
    if (kind === 'tropical') return <>No hay un invierno de verdad: {enM(M)}, el mes más fresco, las noches siguen en {Tlow} de media y los días en {Thigh}.</>;
    if (kind === 'frozen') return <>El invierno es duro. {cap(enM(M))} las noches bajan de media a {Tlow}, muy por debajo de cero, y de día apenas se llega a {Thigh}.</>;
    if (kind === 'frosty') return <>Las noches más frías llegan {enM(M)}, con {Tlow} de media – en torno a cero – y máximas de {Thigh}.</>;
    return <>Los inviernos son frescos más que helados: el mes más frío es {M}, con mínimas de {Tlow} y máximas de {Thigh}.</>;
  },
  rain: ({ kind, wetM, wetR, wetD, dryM, dryR, annual }) => {
    if (kind === 'arid') return <>El clima es seco: en todo un año caen solo unos {annual} de lluvia. El mes más lluvioso, {wetM}, recibe {wetR}.</>;
    if (kind === 'monsoon') return <>La lluvia se concentra en una estación húmeda. Solo {wetM} trae {wetR}{wetD != null ? <> en unos {wetD} días de lluvia</> : null}, mientras que {dryM} recibe apenas {dryR}.</>;
    if (kind === 'drySummer') return <>El verano es la estación seca – {enM(dryM)} caen solo {dryR} – y la lluvia vuelve en los meses más frescos, con el máximo {enM(wetM)} ({wetR}). En total son unos {annual} al año.</>;
    if (kind === 'even') return <>La lluvia se reparte de forma bastante regular a lo largo del año. El mes más lluvioso, {wetM}, recibe {wetR}, y hasta el más seco, {dryM}, recibe {dryR}.</>;
    return <>El mes más lluvioso es {wetM}, con {wetR}{wetD != null ? <> en unos {wetD} días</> : null}; el más seco es {dryM}, con {dryR}. En total caen unos {annual} al año.</>;
  },
  jump: ({ kind, fromM, toM, D, up }) => {
    if (kind === 'sharp') return up
      ? <>La primavera llega rápido: entre {fromM} y {toM} las máximas medias suben {D} en un solo mes.</>
      : <>El otoño llega rápido: de {fromM} a {toM} las máximas medias bajan {D}, el cambio más brusco del año.</>;
    if (kind === 'flat') return <>Las temperaturas apenas cambian de un mes a otro: el mayor salto, de {fromM} a {toM}, es de solo {D}.</>;
    return <>El mayor cambio de un mes a otro se da entre {fromM} y {toM}, cuando las máximas {up ? 'suben' : 'bajan'} {D}.</>;
  },
  diurnal: ({ kind, D, maxM, maxD }) => {
    if (kind === 'wide') return <>El día y la noche se sienten muy distintos: por la tarde hace de media {D} más que de noche, y la diferencia es mayor {enM(maxM)} ({maxD}).</>;
    if (kind === 'narrow') return <>La diferencia entre el día y la noche es pequeña, solo unos {D} de media: por la noche se está casi como por la tarde.</>;
    return <>Las noches suelen ser {D} más frescas que las tardes; la diferencia es mayor {enM(maxM)} ({maxD}).</>;
  },
  sun: ({ kind, maxM, maxH, minM, minH }) => {
    if (kind === 'bright') return <>{cap(maxM)} es el mes más soleado, con unas {maxH} de sol al día, frente a {minH} {enM(minM)}.</>;
    if (kind === 'contrast') return <>Las horas de sol cambian con las estaciones: de unas {minH} al día {enM(minM)} a {maxH} {enM(maxM)}.</>;
    return <>Las horas de sol son bastante estables, entre {minH} al día {enM(minM)} y {maxH} {enM(maxM)}.</>;
  },
  setting: ({ kind, cityN, R, coolM, warmM }) => (kind === 'coastal'
    ? <>{cityN} está en la costa, y sus máximas medias se mueven en un margen de {R} entre {coolM} y {warmM}.</>
    : <>{cityN} está en el interior; sus máximas medias varían {R} entre {coolM} y {warmM}.</>),
  humid: ({ M, h: v }) => <>El aire es más húmedo {enM(M)}, con alrededor de un {v} % de humedad relativa.</>,
  orderHeat: (list) => <>Del mes más cálido al más fresco: {list}.</>,
  orderRain: (list) => <>Del más lluvioso al más seco: {list}.</>,
  orderSun: (list) => <>Por horas de sol, de más a menos: {list}.</>,
  orderVisit: (list) => <>Nuestra clasificación para un viaje, según el confort de las temperaturas, los días de lluvia y el sol, del mejor al menos ideal: {list}.</>,
  spellHot: ({ list, T }) => <>Máximas medias de {T} o más: {list}.</>,
  spellFreeze: ({ list }) => <>Noches de media a cero grados o menos: {list}.</>,
  spellChilly: ({ list, T }) => <>Máximas por debajo de {T}: {list}.</>,
  spellDry: ({ list, R }) => <>Meses con menos de {R} de lluvia: {list}.</>,
  spellWet: ({ list, R }) => <>Meses con {R} de lluvia o más: {list}.</>,
  hoursN: (v) => `${h.n1(v)} horas`,

  compareTitle: (cityN) => `${cityN} comparada con ciudades cercanas`,
  compareIntro: ({ cityN, months, sameCountry, inC }) => (sameCountry
    ? <>Cómo se comparan las ciudades más cercanas {inC} en {months}, los mejores meses para visitar {cityN}.</>
    : <>Cómo se comparan las ciudades más cercanas en WeatherApex en {months}, los mejores meses para visitar {cityN}.</>),
  profileLine: ({ name, warmM, wetM, cityN, ownWarmM, ownWetM }) => <>El mes más cálido de {name} es {warmM} y el más lluvioso, {wetM}; en {cityN} son {ownWarmM} y {ownWetM}.</>,
  bestThere: ({ name, list }) => <>Mejores meses para {name} según nuestra clasificación: {list}.</>,
  yearRain: ({ name, R, kind, cityN, R0 }) => (kind === 'same'
    ? <>En un año, {name} recibe unos {R} de lluvia, cerca de los {R0} de {cityN}.</>
    : <>En un año, {name} recibe unos {R} de lluvia, {kind === 'more' ? 'más' : 'menos'} que los {R0} de {cityN}.</>),
  thCity: 'Ciudad',
  thHigh: (M) => `Máx. ${M}`,
  thRain: (M) => `Lluvia ${M}`,
  compareLine: ({ name, cityN, M, dKind, D, rKind, R, km }) => (
    <>
      {km != null ? <><strong>{name}</strong> (a {km} km){' '}</> : <>{name}{' '}</>}
      {dKind === 'same' ? <>es más o menos igual de cálida que {cityN} {enM(M)}</> : <>es {D} más {dKind === 'warmer' ? 'cálida' : 'fresca'} que {cityN} {enM(M)}</>}
      {rKind === 'same' ? <>, con lluvia parecida</> : <> y más {rKind === 'wetter' ? 'lluviosa' : 'seca'}, por {R}</>}.
    </>
  ),

  packTitle: (cityN) => `Qué llevar a ${cityN}, estación por estación`,
  packIntro: ({ cityN, n }) => <>{n} temporadas de ropa, calculadas con las medias mensuales de {cityN}.</>,
  span: (a, b) => cap(b ? `${a}–${b}` : a),
  bandName: {
    freezing: 'Helado', cold: 'Frío', cool: 'Fresco', mild: 'Templado', warm: 'Cálido', hot: 'Caluroso', scorching: 'Muy caluroso',
  },
  packLine: ({ hi, lo }) => <>Máximas {hi}, mínimas {lo}.</>,
  daysRange: ([a, b]) => (a === b ? `${a}` : `${a}–${b}`),
  items: {
    'band:freezing': ({ M, V }) => <>Abrigo aislante, gorro y guantes ({M}: {V})</>,
    'band:cold': ({ M, V }) => <>Abrigo y bufanda ({M}: {V})</>,
    'band:cool': ({ M, V }) => <>Chaqueta ligera o jersey ({M}: {V})</>,
    'band:mild': ({ M, V }) => <>Pantalón largo, una capa para quitar ({M}: {V})</>,
    'band:warm': ({ M, V }) => <>Camisetas, pantalón ligero ({M}: {V})</>,
    'band:hot': ({ M, V }) => <>Lino, pantalón corto, sandalias ({M}: {V})</>,
    'band:scorching': ({ M, V }) => <>La ropa más ligera, sombrero ({M}: {V})</>,
    rainHeavy: ({ M, V, days }) => <>Chubasquero ({M}: {V}{days != null ? <>, {days} días de lluvia</> : null})</>,
    rainSome: ({ M, V, days }) => <>Paraguas plegable ({M}: {V}{days != null ? <>, {days} días de lluvia</> : null})</>,
    sun: ({ M, V }) => <>Protector solar ({M}: {V} de sol al día)</>,
    humid: ({ M, V }) => <>Tejidos de secado rápido ({M}: {V} % de humedad)</>,
    evening: ({ M, V }) => <>Una capa para la noche ({M}, de noche: {V})</>,
    ice: ({ M, V }) => <>Calzado antideslizante ({M}, de noche: {V})</>,
  },

  countryTableTitle: ({ inC }) => `Las ciudades ${inC} comparadas`,
  countryTh: { city: 'Ciudad', best: 'Mejor mes', range: 'Rango anual', pattern: 'Tipo de clima' },
  regimeName: {
    arid: 'Seco todo el año', tropical: 'Cálido todo el año', monsoon: 'Verano lluvioso', drySummer: 'Verano seco',
    coldWinter: 'Invierno helado', even: 'Lluvia todo el año', seasonal: 'Estacional',
  },
  zonesTitle: ({ inC }) => `Tipos de clima ${inC}`,
  zone: {
    arid: ({ list, R250 }) => <>{list}: menos de {R250} de lluvia al año.</>,
    tropical: ({ list, T18 }) => <>{list}: cálido todo el año; incluso el mes más fresco tiene una media de {T18} o más.</>,
    monsoon: ({ list }) => <>{list}: los tres meses más cálidos reciben al menos dos veces y media la lluvia de los tres más frescos.</>,
    drySummer: ({ list }) => <>{list}: veranos secos; los tres meses más frescos reciben al menos el doble de lluvia que los tres más cálidos.</>,
    coldWinter: ({ list }) => <>{list}: el mes más frío tiene una temperatura media bajo cero.</>,
    even: ({ list }) => <>{list}: la lluvia se reparte durante todo el año; ningún mes es más de unas dos veces más lluvioso que el más seco.</>,
    seasonal: ({ list }) => <>{list}: las temperaturas cambian claramente a lo largo del año y la lluvia varía de un mes a otro, sin una verdadera estación seca.</>,
  },
  swing: ({ wide, wideR, narrow, narrowR }) => <>De las noches más frías a las tardes más cálidas, el rango anual más amplio está en {wide} ({wideR}) y el más estrecho en {narrow} ({narrowR}).</>,
  to: 'a',
};

export default es;
