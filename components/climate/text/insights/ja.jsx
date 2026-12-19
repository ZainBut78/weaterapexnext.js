// City / country insight blocks — 日本語 (SEO recovery, Dec 2026). en.jsx と同じ API。
// 月名は L.month（「7月」）。気温は既存の表記どおり °C の後に (°F)。
import { intlHelpers } from '../common';

const h = intlHelpers('ja');

const ja = {
  glanceTitle: (cityN) => `${cityN}の1年早わかり`,
  warm: ({ kind, M, T, nearM, nearT }) => {
    const near = nearM ? <>{nearM}も{nearT}とほぼ同じ暑さです。</> : null;
    if (kind === 'scorching') return <>最も暑いのは{M}で、平均最高気温は{T}。屋外の観光は早朝か日没後がおすすめです。{near}</>;
    if (kind === 'warm') return <>夏のピークは{M}で、平均最高気温は{T}に達します。{near}</>;
    return <>最も暖かい{M}でも平均最高気温は{T}にとどまり、夏は暑いというより穏やかです。{near}</>;
  },
  cold: ({ kind, M, Tlow, Thigh }) => {
    if (kind === 'tropical') return <>本格的な冬はありません。いちばん涼しい{M}でも、夜は平均{Tlow}、日中は{Thigh}です。</>;
    if (kind === 'frozen') return <>冬は厳しく、{M}の夜は平均{Tlow}と氷点下を大きく下回り、日中も{Thigh}がやっとです。</>;
    if (kind === 'frosty') return <>最も冷え込むのは{M}の夜で、平均{Tlow}と氷点前後。最高気温は{Thigh}です。</>;
    return <>冬は凍えるほどではなく涼しい程度。最も寒い{M}は最低気温{Tlow}、最高気温{Thigh}です。</>;
  },
  rain: ({ kind, wetM, wetR, wetD, dryM, dryR, annual }) => {
    if (kind === 'arid') return <>乾燥した気候で、1年間の降水量は約{annual}しかありません。最も雨が多い{wetM}でも{wetR}です。</>;
    if (kind === 'monsoon') return <>雨は雨季に集中します。{wetM}だけで{wetR}{wetD != null ? <>（雨の日 約{wetD}日）</> : null}が降る一方、{dryM}はわずか{dryR}です。</>;
    if (kind === 'drySummer') return <>夏は乾季で、{dryM}の降水量はわずか{dryR}。涼しい季節に雨が戻り、{wetM}の{wetR}がピークです。年間では約{annual}です。</>;
    if (kind === 'even') return <>雨は1年を通してほぼ均等に降ります。最も多い{wetM}は{wetR}、最も少ない{dryM}でも{dryR}あります。</>;
    return <>最も雨が多いのは{wetM}で{wetR}{wetD != null ? <>（約{wetD}日）</> : null}、最も少ないのは{dryM}で{dryR}。年間の降水量は約{annual}です。</>;
  },
  jump: ({ kind, fromM, toM, D, up }) => {
    if (kind === 'sharp') return up
      ? <>春の訪れは急で、{fromM}から{toM}にかけて平均最高気温が1か月で{D}上がります。</>
      : <>秋は足早にやって来ます。{fromM}から{toM}にかけて平均最高気温が{D}下がり、1年で最も大きな変化です。</>;
    if (kind === 'flat') return <>月ごとの気温の変化はごくわずかで、最も大きい{fromM}から{toM}でも{D}だけです。</>;
    return <>月ごとの変化が最も大きいのは{fromM}から{toM}で、最高気温が{D}{up ? '上がります' : '下がります'}。</>;
  },
  diurnal: ({ kind, D, maxM, maxD }) => {
    if (kind === 'wide') return <>昼と夜の差が大きく、午後は夜より平均{D}暖かくなります。差が最も大きいのは{maxM}（{maxD}）です。</>;
    if (kind === 'narrow') return <>昼夜の気温差は平均約{D}と小さく、夜も午後とあまり変わりません。</>;
    return <>夜は午後より平均{D}ほど涼しくなり、差が最も大きいのは{maxM}（{maxD}）です。</>;
  },
  sun: ({ kind, maxM, maxH, minM, minH }) => {
    if (kind === 'bright') return <>最も日照が長いのは{maxM}で1日約{maxH}。{minM}は{minH}です。</>;
    if (kind === 'contrast') return <>日照時間は季節で大きく変わり、{minM}の1日約{minH}から{maxM}の{maxH}まで差があります。</>;
    return <>日照時間は比較的安定しており、{minM}の1日{minH}から{maxM}の{maxH}の間です。</>;
  },
  setting: ({ kind, cityN, R, coolM, warmM }) => (kind === 'coastal'
    ? <>{cityN}は海沿いの都市で、平均最高気温は{coolM}から{warmM}まで{R}の幅に収まります。</>
    : <>{cityN}は内陸の都市で、平均最高気温は{coolM}から{warmM}にかけて{R}変化します。</>),
  humid: ({ M, h: v }) => <>湿度が最も高いのは{M}で、相対湿度は約{v}%です。</>,
  orderHeat: (list) => <>暖かい月から涼しい月の順：{list}。</>,
  orderRain: (list) => <>雨が多い月から少ない月の順：{list}。</>,
  orderSun: (list) => <>日照時間が長い月から短い月の順：{list}。</>,
  orderVisit: (list) => <>快適な気温・雨の日・日照をもとにした旅行向きの順位（良い月から）：{list}。</>,
  spellHot: ({ list, T }) => <>平均最高気温が{T}以上の月：{list}。</>,
  spellFreeze: ({ list }) => <>夜の平均気温が0°C以下の月：{list}。</>,
  spellChilly: ({ list, T }) => <>最高気温が{T}未満の月：{list}。</>,
  spellDry: ({ list, R }) => <>降水量が{R}未満の月：{list}。</>,
  spellWet: ({ list, R }) => <>降水量が{R}以上の月：{list}。</>,
  hoursN: (v) => `${h.n1(v)}時間`,

  compareTitle: (cityN) => `${cityN}と近くの都市の比較`,
  compareIntro: ({ cityN, months, sameCountry, countryN }) => (sameCountry
    ? <>{cityN}のベストシーズンである{months}に、{countryN}の近くの都市を比べました。</>
    : <>{cityN}のベストシーズンである{months}に、WeatherApexにある近くの都市を比べました。</>),
  profileLine: ({ name, warmM, wetM, cityN, ownWarmM, ownWetM }) => <>{name}で最も暖かいのは{warmM}、雨が多いのは{wetM}。{cityN}ではそれぞれ{ownWarmM}と{ownWetM}です。</>,
  bestThere: ({ name, list }) => <>当サイトの順位による{name}のベストシーズン：{list}。</>,
  yearRain: ({ name, R, kind, cityN, R0 }) => (kind === 'same'
    ? <>{name}の年間降水量は約{R}で、{cityN}の{R0}とほぼ同じです。</>
    : <>{name}の年間降水量は約{R}で、{cityN}の{R0}より{kind === 'more' ? '多め' : '少なめ'}です。</>),
  thCity: '都市',
  thHigh: (M) => `${M}の最高気温`,
  thRain: (M) => `${M}の降水量`,
  compareLine: ({ name, cityN, M, dKind, D, rKind, R, km }) => (
    <>
      {km != null ? <><strong>{name}</strong>（{km}km）は</> : <>{name}は</>}
      {dKind === 'same' ? <>{M}、{cityN}とほぼ同じ暖かさ</> : <>{M}、{cityN}より{D}{dKind === 'warmer' ? '暖かく' : '涼しく'}</>}
      {rKind === 'same' ? <>、降水量も同程度です。</> : <>、雨は{R}{rKind === 'wetter' ? '多め' : '少なめ'}です。</>}
    </>
  ),

  packTitle: (cityN) => `${cityN}の季節別の服装と持ち物`,
  packIntro: ({ cityN, n }) => <>{cityN}の月別平均から、1年を{n}つの服装シーズンに分けました。</>,
  span: (a, b) => (b ? `${a}〜${b}` : a),
  bandName: {
    freezing: '極寒', cold: '寒い', cool: '涼しい', mild: '過ごしやすい', warm: '暖かい', hot: '暑い', scorching: '猛暑',
  },
  packLine: ({ hi, lo }) => <>最高気温 {hi}、最低気温 {lo}。</>,
  daysRange: ([a, b]) => (a === b ? `${a}` : `${a}〜${b}`),
  items: {
    'band:freezing': ({ M, V }) => <>防寒コート・帽子・手袋（{M}：{V}）</>,
    'band:cold': ({ M, V }) => <>暖かいコートとマフラー（{M}：{V}）</>,
    'band:cool': ({ M, V }) => <>薄手のジャケットかセーター（{M}：{V}）</>,
    'band:mild': ({ M, V }) => <>長ズボンと脱ぎ着できる羽織り（{M}：{V}）</>,
    'band:warm': ({ M, V }) => <>Tシャツと薄手のパンツ（{M}：{V}）</>,
    'band:hot': ({ M, V }) => <>麻の服・短パン・サンダル（{M}：{V}）</>,
    'band:scorching': ({ M, V }) => <>いちばん軽い服と日よけ帽（{M}：{V}）</>,
    rainHeavy: ({ M, V, days }) => <>レインジャケット（{M}：{V}{days != null ? <>、雨の日 {days}日</> : null}）</>,
    rainSome: ({ M, V, days }) => <>折りたたみ傘（{M}：{V}{days != null ? <>、雨の日 {days}日</> : null}）</>,
    sun: ({ M, V }) => <>日焼け止め（{M}：日照 1日{V}）</>,
    humid: ({ M, V }) => <>速乾素材の服（{M}：湿度{V}%）</>,
    evening: ({ M, V }) => <>夜用の羽織り（{M}の夜：{V}）</>,
    ice: ({ M, V }) => <>滑りにくい靴（{M}の夜：{V}）</>,
  },

  countryTableTitle: ({ countryN }) => `${countryN}の都市を比較`,
  countryTh: { city: '都市', best: 'ベストの月', range: '年間の気温幅', pattern: '気候のタイプ' },
  regimeName: {
    arid: '一年中乾燥', tropical: '一年中温暖', monsoon: '夏に雨が多い', drySummer: '夏が乾燥',
    coldWinter: '冬が氷点下', even: '一年中雨', seasonal: '季節変化型',
  },
  zonesTitle: ({ countryN }) => `${countryN}の気候のタイプ`,
  zone: {
    arid: ({ list, R250 }) => <>{list}：年間降水量が{R250}未満。</>,
    tropical: ({ list, T18 }) => <>{list}：一年中温暖で、最も涼しい月でも平均{T18}以上。</>,
    monsoon: ({ list }) => <>{list}：暖かい3か月の降水量が、涼しい3か月の2.5倍以上。</>,
    drySummer: ({ list }) => <>{list}：夏は乾燥し、涼しい3か月の降水量が暖かい3か月の2倍以上。</>,
    coldWinter: ({ list }) => <>{list}：最も寒い月の平均気温が氷点下。</>,
    even: ({ list }) => <>{list}：雨は1年を通して降り、最も多い月でも最も少ない月の約2倍まで。</>,
    seasonal: ({ list }) => <>{list}：1年で気温がはっきり変わり、雨は月によって増減しますが、はっきりした乾季はありません。</>,
  },
  swing: ({ wide, wideR, narrow, narrowR }) => <>最も寒い夜から最も暖かい午後までの年間の幅は、{wide}が最大（{wideR}）、{narrow}が最小（{narrowR}）です。</>,
  to: '〜',
};

export default ja;
