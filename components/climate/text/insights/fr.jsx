// City / country insight blocks — FRANÇAIS (SEO recovery, Dec 2026). Même API que en.jsx.
// Mois en minuscules (L.month) : « en juillet » ; majuscule en début de phrase avec cap().
import { cap, intlHelpers } from '../common';

const h = intlHelpers('fr');
const VOWEL = /^[aeiouyàâäéèêëîïôöùûüœæh]/i;
const de = (w) => (/^Le /.test(w) ? `du ${w.slice(3)}` : /^Les /.test(w) ? `des ${w.slice(4)}` : VOWEL.test(w) ? `d'${w}` : `de ${w}`);
const aC = (n) => (n.startsWith('Le ') ? `au ${n.slice(3)}` : n.startsWith('Les ') ? `aux ${n.slice(4)}` : `à ${n}`);
const que = (w) => (VOWEL.test(w) ? `qu'${w}` : `que ${w}`);
const enM = (m) => `en ${m}`;

const fr = {
  glanceTitle: (cityN) => `L'année ${de(cityN)} en un coup d'œil`,
  warm: ({ kind, M, T, nearM, nearT }) => {
    const near = nearM ? <> {cap(nearM)} suit de près avec {nearT}.</> : null;
    if (kind === 'scorching') return <>{cap(M)} est le mois le plus chaud, avec des maximales moyennes de {T} : mieux vaut visiter tôt le matin ou après le coucher du soleil.{near}</>;
    if (kind === 'warm') return <>L'été culmine {enM(M)}, quand les maximales moyennes atteignent {T}.{near}</>;
    return <>Même le mois le plus chaud, {M}, ne dépasse pas {T} en moyenne : ici, les étés restent doux plutôt que chauds.{near}</>;
  },
  cold: ({ kind, M, Tlow, Thigh }) => {
    if (kind === 'tropical') return <>Il n'y a pas de véritable hiver : {enM(M)}, le mois le plus frais, les nuits restent à {Tlow} en moyenne et les journées à {Thigh}.</>;
    if (kind === 'frozen') return <>L'hiver est rude. {cap(enM(M))}, les nuits descendent en moyenne à {Tlow}, bien sous zéro, et les journées peinent à atteindre {Thigh}.</>;
    if (kind === 'frosty') return <>Les nuits les plus froides arrivent {enM(M)}, avec {Tlow} en moyenne – autour de zéro – pour des maximales de {Thigh}.</>;
    return <>Les hivers sont frais plutôt que glacials : le mois le plus froid est {M}, avec des minimales de {Tlow} et des maximales de {Thigh}.</>;
  },
  rain: ({ kind, wetM, wetR, wetD, dryM, dryR, annual }) => {
    if (kind === 'arid') return <>Le climat est sec : il ne tombe qu'environ {annual} de pluie sur toute l'année. Le mois le plus pluvieux, {wetM}, en reçoit {wetR}.</>;
    if (kind === 'monsoon') return <>La pluie se concentre sur une saison humide. {cap(wetM)} apporte à lui seul {wetR}{wetD != null ? <> en environ {wetD} jours de pluie</> : null}, tandis {que(dryM)} n'en reçoit que {dryR}.</>;
    if (kind === 'drySummer') return <>L'été est la saison sèche – il ne tombe que {dryR} {enM(dryM)} – et la pluie revient pendant les mois plus frais, avec un pic {enM(wetM)} ({wetR}). Sur l'année, le total est d'environ {annual}.</>;
    if (kind === 'even') return <>La pluie est répartie assez régulièrement sur l'année. Le mois le plus pluvieux, {wetM}, reçoit {wetR}, et même le plus sec, {dryM}, en reçoit encore {dryR}.</>;
    return <>Le mois le plus pluvieux est {wetM}, avec {wetR}{wetD != null ? <> sur environ {wetD} jours</> : null} ; le plus sec est {dryM}, avec {dryR}. Il tombe au total environ {annual} par an.</>;
  },
  jump: ({ kind, fromM, toM, D, up }) => {
    if (kind === 'sharp') return up
      ? <>Le printemps arrive vite : entre {fromM} et {toM}, les maximales moyennes grimpent de {D} en un seul mois.</>
      : <>L'automne s'installe vite : de {fromM} à {toM}, les maximales moyennes baissent de {D}, le changement le plus brutal de l'année.</>;
    if (kind === 'flat') return <>Les températures varient à peine d'un mois à l'autre : le plus grand écart, de {fromM} à {toM}, n'est que de {D}.</>;
    return <>Le plus grand changement d'un mois à l'autre se produit entre {fromM} et {toM}, quand les maximales {up ? 'montent' : 'baissent'} de {D}.</>;
  },
  diurnal: ({ kind, D, maxM, maxD }) => {
    if (kind === 'wide') return <>Le jour et la nuit sont très différents : l'après-midi est en moyenne {D} plus chaud que la nuit, et l'écart est le plus grand {enM(maxM)} ({maxD}).</>;
    if (kind === 'narrow') return <>L'écart entre le jour et la nuit est faible, environ {D} en moyenne : le soir ressemble beaucoup à l'après-midi.</>;
    return <>Les nuits sont généralement {D} plus fraîches que les après-midi ; l'écart est le plus grand {enM(maxM)} ({maxD}).</>;
  },
  sun: ({ kind, maxM, maxH, minM, minH }) => {
    if (kind === 'bright') return <>{cap(maxM)} est le mois le plus ensoleillé, avec environ {maxH} de soleil par jour, contre {minH} {enM(minM)}.</>;
    if (kind === 'contrast') return <>L'ensoleillement suit les saisons, d'environ {minH} par jour {enM(minM)} à {maxH} {enM(maxM)}.</>;
    return <>L'ensoleillement reste assez stable, entre {minH} par jour {enM(minM)} et {maxH} {enM(maxM)}.</>;
  },
  setting: ({ kind, cityN, R, coolM, warmM }) => (kind === 'coastal'
    ? <>{cityN} est au bord de la mer, et ses maximales moyennes restent dans une fourchette de {R} entre {coolM} et {warmM}.</>
    : <>{cityN} est située à l'intérieur des terres ; ses maximales moyennes varient de {R} entre {coolM} et {warmM}.</>),
  humid: ({ M, h: v }) => <>L'air est le plus humide {enM(M)}, avec environ {v} % d'humidité relative.</>,
  orderHeat: (list) => <>Du mois le plus chaud au plus frais : {list}.</>,
  orderRain: (list) => <>Du plus pluvieux au plus sec : {list}.</>,
  orderSun: (list) => <>Par heures de soleil, du plus au moins : {list}.</>,
  orderVisit: (list) => <>Notre classement pour un séjour, selon le confort des températures, les jours de pluie et le soleil, du meilleur au moins idéal : {list}.</>,
  spellHot: ({ list, T }) => <>Maximales moyennes de {T} ou plus : {list}.</>,
  spellFreeze: ({ list }) => <>Nuits en moyenne à zéro degré ou moins : {list}.</>,
  spellChilly: ({ list, T }) => <>Maximales sous {T} : {list}.</>,
  spellDry: ({ list, R }) => <>Mois avec moins de {R} de pluie : {list}.</>,
  spellWet: ({ list, R }) => <>Mois avec {R} de pluie ou plus : {list}.</>,
  hoursN: (v) => `${h.n1(v)} heures`,

  compareTitle: (cityN) => `${cityN} comparée aux villes voisines`,
  compareIntro: ({ cityN, months, sameCountry, inC }) => (sameCountry
    ? <>Comment se situent les villes les plus proches {inC} en {months}, les meilleurs mois pour visiter {cityN}.</>
    : <>Comment se situent les villes les plus proches sur WeatherApex en {months}, les meilleurs mois pour visiter {cityN}.</>),
  profileLine: ({ name, warmM, wetM, cityN, ownWarmM, ownWetM }) => <>Le mois le plus chaud {de(name)} est {warmM} et le plus pluvieux {wetM} ; {aC(cityN)}, ce sont {ownWarmM} et {ownWetM}.</>,
  bestThere: ({ name, list }) => <>Meilleurs mois pour {name} selon notre classement : {list}.</>,
  yearRain: ({ name, R, kind, cityN, R0 }) => (kind === 'same'
    ? <>Sur une année, {name} reçoit environ {R} de pluie, proche des {R0} {de(cityN)}.</>
    : <>Sur une année, {name} reçoit environ {R} de pluie, {kind === 'more' ? 'plus' : 'moins'} que les {R0} {de(cityN)}.</>),
  thCity: 'Ville',
  thHigh: (M) => `Max. ${M}`,
  thRain: (M) => `Pluie ${M}`,
  compareLine: ({ name, cityN, M, dKind, D, rKind, R, km }) => (
    <>
      {km != null ? <><strong>{name}</strong> (à {km} km){' '}</> : <>{name}{' '}</>}
      {dKind === 'same' ? <>est à peu près aussi chaude {que(cityN)} {enM(M)}</> : <>est {D} plus {dKind === 'warmer' ? 'chaude' : 'fraîche'} {que(cityN)} {enM(M)}</>}
      {rKind === 'same' ? <>, avec des pluies similaires</> : <> et plus {rKind === 'wetter' ? 'pluvieuse' : 'sèche'}, de {R}</>}.
    </>
  ),

  packTitle: (cityN) => `Que mettre dans sa valise pour ${cityN}, saison par saison`,
  packIntro: ({ cityN, n }) => <>{n} saisons vestimentaires, calculées d'après les moyennes mensuelles {de(cityN)}.</>,
  span: (a, b) => cap(b ? `${a}–${b}` : a),
  bandName: {
    freezing: 'Glacial', cold: 'Froid', cool: 'Frais', mild: 'Doux', warm: 'Chaud', hot: 'Très chaud', scorching: 'Caniculaire',
  },
  packLine: ({ hi, lo }) => <>Maximales {hi}, minimales {lo}.</>,
  daysRange: ([a, b]) => (a === b ? `${a}` : `${a}–${b}`),
  items: {
    'band:freezing': ({ M, V }) => <>Manteau isolant, bonnet et gants ({M} : {V})</>,
    'band:cold': ({ M, V }) => <>Manteau chaud et écharpe ({M} : {V})</>,
    'band:cool': ({ M, V }) => <>Veste légère ou pull ({M} : {V})</>,
    'band:mild': ({ M, V }) => <>Pantalon long, couche à retirer ({M} : {V})</>,
    'band:warm': ({ M, V }) => <>T-shirts, pantalon léger ({M} : {V})</>,
    'band:hot': ({ M, V }) => <>Lin, short, sandales ({M} : {V})</>,
    'band:scorching': ({ M, V }) => <>Vêtements très légers, chapeau ({M} : {V})</>,
    rainHeavy: ({ M, V, days }) => <>Veste de pluie ({M} : {V}{days != null ? <>, {days} jours de pluie</> : null})</>,
    rainSome: ({ M, V, days }) => <>Parapluie compact ({M} : {V}{days != null ? <>, {days} jours de pluie</> : null})</>,
    sun: ({ M, V }) => <>Crème solaire ({M} : {V} de soleil par jour)</>,
    humid: ({ M, V }) => <>Tissus à séchage rapide ({M} : {V} % d'humidité)</>,
    evening: ({ M, V }) => <>Une couche pour le soir ({M}, la nuit : {V})</>,
    ice: ({ M, V }) => <>Chaussures antidérapantes ({M}, la nuit : {V})</>,
  },

  countryTableTitle: ({ inC }) => `Les villes ${inC} comparées`,
  countryTh: { city: 'Ville', best: 'Meilleur mois', range: 'Amplitude annuelle', pattern: 'Type de climat' },
  regimeName: {
    arid: 'Sec toute l’année', tropical: 'Chaud toute l’année', monsoon: 'Été pluvieux', drySummer: 'Été sec',
    coldWinter: 'Hiver glacial', even: 'Pluie toute l’année', seasonal: 'Saisonnier',
  },
  zonesTitle: ({ inC }) => `Les types de climat ${inC}`,
  zone: {
    arid: ({ list, R250 }) => <>{list} : moins de {R250} de pluie par an.</>,
    tropical: ({ list, T18 }) => <>{list} : chaud toute l'année – même le mois le plus frais affiche une moyenne de {T18} ou plus.</>,
    monsoon: ({ list }) => <>{list} : les trois mois les plus chauds reçoivent au moins deux fois et demie la pluie des trois plus frais.</>,
    drySummer: ({ list }) => <>{list} : étés secs ; les trois mois les plus frais reçoivent au moins deux fois plus de pluie que les trois plus chauds.</>,
    coldWinter: ({ list }) => <>{list} : le mois le plus froid a une température moyenne sous zéro.</>,
    even: ({ list }) => <>{list} : la pluie est répartie sur toute l'année ; aucun mois n'est plus d'environ deux fois plus pluvieux que le plus sec.</>,
    seasonal: ({ list }) => <>{list} : les températures changent nettement au fil de l'année et la pluie varie d'un mois à l'autre, sans véritable saison sèche.</>,
  },
  swing: ({ wide, wideR, narrow, narrowR }) => <>Des nuits les plus froides aux après-midi les plus chauds, l'amplitude annuelle est la plus grande {aC(wide)} ({wideR}) et la plus faible {aC(narrow)} ({narrowR}).</>,
  to: 'à',
};

export default fr;
