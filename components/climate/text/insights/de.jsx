// City / country insight blocks — DEUTSCH (SEO recovery, Dec 2026). Wahi API jaisi en.jsx.
// Monatsnamen kommen fertig (L.month); "im Juli", "der Juli". Zahlen über intlHelpers.
import { intlHelpers } from '../common';

const h = intlHelpers('de');

const de = {
  glanceTitle: (cityN) => `${cityN}: das Jahr im Überblick`,
  warm: ({ kind, M, T, nearM, nearT }) => {
    const near = nearM ? <> Knapp dahinter liegt der {nearM} mit {nearT}.</> : null;
    if (kind === 'scorching') return <>Der {M} ist der heißeste Monat mit durchschnittlichen Höchstwerten von {T} – Besichtigungen im Freien klappen am besten früh morgens oder nach Sonnenuntergang.{near}</>;
    if (kind === 'warm') return <>Der Sommer erreicht im {M} seinen Höhepunkt, mit durchschnittlichen Höchstwerten von {T}.{near}</>;
    return <>Selbst der wärmste Monat, der {M}, erreicht im Schnitt nur {T} – die Sommer bleiben hier eher mild als heiß.{near}</>;
  },
  cold: ({ kind, M, Tlow, Thigh }) => {
    if (kind === 'tropical') return <>Einen echten Winter gibt es nicht: Selbst im kühlsten Monat, dem {M}, liegen die Nächte im Schnitt bei {Tlow} und die Tage bei {Thigh}.</>;
    if (kind === 'frozen') return <>Der Winter ist streng. Im {M} sinken die Nächte im Schnitt auf {Tlow}, deutlich unter den Gefrierpunkt, und tagsüber werden kaum {Thigh} erreicht.</>;
    if (kind === 'frosty') return <>Die kältesten Nächte bringt der {M} mit durchschnittlich {Tlow} – rund um den Gefrierpunkt – bei Höchstwerten von {Thigh}.</>;
    return <>Die Winter sind eher kühl als frostig: Am kältesten ist der {M} mit Tiefstwerten von {Tlow} und Höchstwerten von {Thigh}.</>;
  },
  rain: ({ kind, wetM, wetR, wetD, dryM, dryR, annual }) => {
    if (kind === 'arid') return <>Das Klima ist trocken: In einem ganzen Jahr fallen nur etwa {annual} Regen. Der nasseste Monat, der {wetM}, bringt {wetR}.</>;
    if (kind === 'monsoon') return <>Der Regen konzentriert sich auf eine Regenzeit. Allein der {wetM} bringt {wetR}{wetD != null ? <> an rund {wetD} Regentagen</> : null}, der {dryM} dagegen nur {dryR}.</>;
    if (kind === 'drySummer') return <>Der Sommer ist die trockene Jahreszeit – im {dryM} fallen nur {dryR} –, in den kühleren Monaten kehrt der Regen zurück, am stärksten im {wetM} mit {wetR}. Übers Jahr sind es etwa {annual}.</>;
    if (kind === 'even') return <>Der Regen verteilt sich recht gleichmäßig über das Jahr. Der nasseste Monat, der {wetM}, bringt {wetR}, und selbst der trockenste, der {dryM}, noch {dryR}.</>;
    return <>Am nassesten ist der {wetM} mit {wetR}{wetD != null ? <> an etwa {wetD} Tagen</> : null}, am trockensten der {dryM} mit {dryR}. Insgesamt fallen pro Jahr rund {annual}.</>;
  },
  jump: ({ kind, fromM, toM, D, up }) => {
    if (kind === 'sharp') return up
      ? <>Der Frühling kommt schnell: Zwischen {fromM} und {toM} steigen die durchschnittlichen Höchstwerte innerhalb eines Monats um {D}.</>
      : <>Der Herbst setzt schnell ein: Von {fromM} bis {toM} fallen die Höchstwerte um {D} – der stärkste Wechsel des Jahres.</>;
    if (kind === 'flat') return <>Von Monat zu Monat ändern sich die Temperaturen kaum – der größte Schritt, von {fromM} zu {toM}, beträgt nur {D}.</>;
    return <>Die größte Veränderung von einem Monat zum nächsten liegt zwischen {fromM} und {toM}: Die Höchstwerte {up ? 'steigen' : 'sinken'} um {D}.</>;
  },
  diurnal: ({ kind, D, maxM, maxD }) => {
    if (kind === 'wide') return <>Tag und Nacht fühlen sich sehr verschieden an: Nachmittags ist es im Schnitt {D} wärmer als nachts, am größten ist der Unterschied im {maxM} mit {maxD}.</>;
    if (kind === 'narrow') return <>Der Unterschied zwischen Tag und Nacht ist klein, im Schnitt nur etwa {D} – abends fühlt es sich ähnlich an wie am Nachmittag.</>;
    return <>Nachts ist es meist {D} kühler als am Nachmittag; am größten ist der Abstand im {maxM} ({maxD}).</>;
  },
  sun: ({ kind, maxM, maxH, minM, minH }) => {
    if (kind === 'bright') return <>Der {maxM} ist der sonnigste Monat mit rund {maxH} Sonne pro Tag, der {minM} hat nur {minH}.</>;
    if (kind === 'contrast') return <>Die Sonnenscheindauer schwankt mit den Jahreszeiten, von etwa {minH} pro Tag im {minM} bis {maxH} im {maxM}.</>;
    return <>Die Sonnenscheindauer bleibt recht konstant, zwischen {minH} pro Tag im {minM} und {maxH} im {maxM}.</>;
  },
  setting: ({ kind, cityN, R, coolM, warmM }) => (kind === 'coastal'
    ? <>{cityN} liegt an der Küste; zwischen {coolM} und {warmM} bewegen sich die durchschnittlichen Höchstwerte in einer Spanne von {R}.</>
    : <>{cityN} liegt im Landesinneren; zwischen {coolM} und {warmM} schwanken die durchschnittlichen Höchstwerte um {R}.</>),
  humid: ({ M, h: v }) => <>Am feuchtesten ist die Luft im {M} mit rund {v} % relativer Luftfeuchtigkeit.</>,
  orderHeat: (list) => <>Vom wärmsten zum kühlsten Monat: {list}.</>,
  orderRain: (list) => <>Vom nassesten zum trockensten Monat: {list}.</>,
  orderSun: (list) => <>Nach Sonnenstunden, von den meisten zu den wenigsten: {list}.</>,
  orderVisit: (list) => <>Unsere Rangfolge für eine Reise – nach angenehmen Temperaturen, Regentagen und Sonnenschein, vom besten zum am wenigsten idealen Monat: {list}.</>,
  spellHot: ({ list, T }) => <>Durchschnittliche Höchstwerte von {T} oder mehr: {list}.</>,
  spellFreeze: ({ list }) => <>Nächte im Schnitt bei oder unter dem Gefrierpunkt: {list}.</>,
  spellChilly: ({ list, T }) => <>Höchstwerte unter {T}: {list}.</>,
  spellDry: ({ list, R }) => <>Monate mit weniger als {R} Regen: {list}.</>,
  spellWet: ({ list, R }) => <>Monate mit {R} Regen oder mehr: {list}.</>,
  hoursN: (v) => `${h.n1(v)} Stunden`,

  compareTitle: (cityN) => `${cityN} im Vergleich mit Städten in der Nähe`,
  compareIntro: ({ cityN, months, sameCountry, inC }) => (sameCountry
    ? <>So schneiden die nächstgelegenen Städte {inC} im {months} ab – den besten Reisemonaten für {cityN}.</>
    : <>So schneiden die nächstgelegenen Städte auf WeatherApex im {months} ab – den besten Reisemonaten für {cityN}.</>),
  profileLine: ({ name, warmM, wetM, cityN, ownWarmM, ownWetM }) => <>Der wärmste Monat in {name} ist der {warmM}, der nasseste der {wetM}; in {cityN} sind es {ownWarmM} und {ownWetM}.</>,
  bestThere: ({ name, list }) => <>Beste Monate für {name} nach unserer Rangfolge: {list}.</>,
  yearRain: ({ name, R, kind, cityN, R0 }) => (kind === 'same'
    ? <>Übers Jahr fallen in {name} rund {R} Regen, ähnlich wie die {R0} in {cityN}.</>
    : <>Übers Jahr fallen in {name} rund {R} Regen, {kind === 'more' ? 'mehr' : 'weniger'} als die {R0} in {cityN}.</>),
  thCity: 'Stadt',
  thHigh: (M) => `${M}: Höchstwert`,
  thRain: (M) => `${M}: Regen`,
  compareLine: ({ name, cityN, M, dKind, D, rKind, R, km }) => (
    <>
      {km != null ? <><strong>{name}</strong> ({km} km entfernt){' '}</> : <>{name}{' '}</>}
      {dKind === 'same' ? <>ist im {M} etwa so warm wie {cityN}</> : <>ist im {M} {D} {dKind === 'warmer' ? 'wärmer' : 'kühler'} als {cityN}</>}
      {rKind === 'same' ? <>, bei ähnlicher Regenmenge</> : <> und {rKind === 'wetter' ? 'nasser' : 'trockener'}, um {R}</>}.
    </>
  ),

  packTitle: (cityN) => `Packliste für ${cityN}, Jahreszeit für Jahreszeit`,
  packIntro: ({ cityN, n }) => <>{n} Kleidungs-Jahreszeiten, berechnet aus den Monatsmitteln von {cityN}.</>,
  span: (a, b) => (b ? `${a}–${b}` : a),
  bandName: {
    freezing: 'Frost', cold: 'Kalt', cool: 'Kühl', mild: 'Mild', warm: 'Warm', hot: 'Heiß', scorching: 'Sehr heiß',
  },
  packLine: ({ hi, lo }) => <>Höchstwerte {hi}, Tiefstwerte {lo}.</>,
  daysRange: ([a, b]) => (a === b ? `${a}` : `${a}–${b}`),
  items: {
    'band:freezing': ({ M, V }) => <>Gefütterte Jacke, Mütze und Handschuhe ({M}: {V})</>,
    'band:cold': ({ M, V }) => <>Warmer Mantel und Schal ({M}: {V})</>,
    'band:cool': ({ M, V }) => <>Leichte Jacke oder Pullover ({M}: {V})</>,
    'band:mild': ({ M, V }) => <>Lange Hose, Schicht zum Ausziehen ({M}: {V})</>,
    'band:warm': ({ M, V }) => <>T-Shirts, leichte Hose ({M}: {V})</>,
    'band:hot': ({ M, V }) => <>Leinen, Shorts, Sandalen ({M}: {V})</>,
    'band:scorching': ({ M, V }) => <>Leichteste Kleidung, Sonnenhut ({M}: {V})</>,
    rainHeavy: ({ M, V, days }) => <>Regenjacke ({M}: {V}{days != null ? <>, {days} Regentage</> : null})</>,
    rainSome: ({ M, V, days }) => <>Kleiner Regenschirm ({M}: {V}{days != null ? <>, {days} Regentage</> : null})</>,
    sun: ({ M, V }) => <>Sonnencreme ({M}: {V} Sonne pro Tag)</>,
    humid: ({ M, V }) => <>Schnell trocknende Stoffe ({M}: {V} % Luftfeuchtigkeit)</>,
    evening: ({ M, V }) => <>Extra Schicht für den Abend ({M}, nachts: {V})</>,
    ice: ({ M, V }) => <>Rutschfeste Schuhe ({M}, nachts: {V})</>,
  },

  countryTableTitle: ({ inC }) => `Städte ${inC} im Vergleich`,
  countryTh: { city: 'Stadt', best: 'Bester Monat', range: 'Jahresspanne', pattern: 'Klimamuster' },
  regimeName: {
    arid: 'Ganzjährig trocken', tropical: 'Ganzjährig warm', monsoon: 'Nasser Sommer', drySummer: 'Trockener Sommer',
    coldWinter: 'Frostiger Winter', even: 'Regen das ganze Jahr', seasonal: 'Jahreszeitlich',
  },
  zonesTitle: ({ inC }) => `Klimamuster ${inC}`,
  zone: {
    arid: ({ list, n, R250 }) => <>{list}: weniger als {R250} Regen im Jahr{n > 1 ? ' in jeder dieser Städte' : ''}.</>,
    tropical: ({ list, T18 }) => <>{list}: ganzjährig warm – selbst der kühlste Monat liegt im Mittel bei {T18} oder mehr.</>,
    monsoon: ({ list }) => <>{list}: Die drei wärmsten Monate bringen mindestens zweieinhalbmal so viel Regen wie die drei kühlsten.</>,
    drySummer: ({ list }) => <>{list}: Die Sommer sind trocken, die drei kühlsten Monate bringen mindestens doppelt so viel Regen wie die drei wärmsten.</>,
    coldWinter: ({ list }) => <>{list}: Der kälteste Monat liegt im Tagesmittel unter dem Gefrierpunkt.</>,
    even: ({ list }) => <>{list}: Der Regen verteilt sich über das Jahr; kein Monat ist mehr als etwa doppelt so nass wie der trockenste.</>,
    seasonal: ({ list }) => <>{list}: Die Temperaturen ändern sich im Lauf des Jahres deutlich, und der Regen schwankt von Monat zu Monat ohne eine ausgeprägte Trockenzeit.</>,
  },
  swing: ({ wide, wideR, narrow, narrowR }) => <>Von den kältesten Nächten bis zu den wärmsten Nachmittagen ist die Jahresspanne in {wide} am größten ({wideR}) und in {narrow} am kleinsten ({narrowR}).</>,
  to: 'bis',
};

export default de;
