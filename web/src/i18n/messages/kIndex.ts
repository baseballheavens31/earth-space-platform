/** Planetary K-index (/planetary-k-index and twins): Kp now, by 3-hour period, the forecast and the Kp needed for aurora. */
import type { Locale } from '../locales';

type Level = 1 | 2 | 3 | 4 | 5;
type Pole = 'north' | 'south';

export interface KIndexMessages {
  path: string;
  metaTitle: string;
  description: string;
  tab: string;
  home: string;
  spaceWeather: string;
  crumb: string;
  title: string;
  lede: string;
  /** NOAA storm level names: "G1 minor storm". */
  storm: Record<Level, string>;
  /** Below storm level, by rounded Kp: 4 is active, 3 unsettled, lower quiet. */
  calm: { active: string; unsettled: string; quiet: string };
  /** "Earth's magnetic field is quiet" (word from `field`). */
  fieldIs: (word: string) => string;
  field: { active: string; unsettled: string; quiet: string };
  nowHeading: string;
  loading: string;
  unavailable: string;
  unavailableText: string;
  /** A local moment from a weekday and a clock time: "el lunes a las 21:00". English uses its own short form. */
  when: (weekday: string, time: string) => string;
  /** UTC start, local moment (from `when`), whether observed. */
  period: (utc: string, local: string, observed: boolean) => string;
  /** Forecast peak: Kp, storm label (if any), local time. */
  peak: (kp: string, storm: string | null, local: string) => string;
  /** Shown in place of the English freshness line: when fetched, and the source. */
  updated: (time: string) => string;
  source: string;
  refresh: string;
  needHeading: (where: string | null) => string;
  choosePlace: string;
  geomagLat: string;
  hemi: (deg: string, north: boolean) => string;
  geographic: (v: string) => string;
  lowHorizon: string;
  aboveKp9: string;
  lookToward: (pole: Pole) => string;
  overhead: string;
  aStorm: (label: string) => string;
  commonActive: string;
  verdict: {
    never: (lat: string) => string;
    overheadNow: string;
    horizonNow: string;
    later: (kp: string, local: string) => string;
    notSoon: (best: string, need: number) => string;
  };
  ruleBefore: string;
  auroraLink: string;
  ruleMid: string;
  alertsLink: string;
  ruleEnd: string;
  pastHeading: (days: number) => string;
  pastIntro: string;
  pastScroll: string;
  pastCaption: string;
  dayUtc: string;
  max: string;
  dailyAp: string;
  fcHeading: string;
  fcIntro: string;
  fcScroll: string;
  fcCaption: string;
  scaleHeading: string;
  scaleScroll: string;
  scaleCaption: string;
  scaleCols: { kp: string; activity: string; ap: string; overhead: string; horizon: string };
  geomagDeg: (deg: string) => string;
  gHeading: string;
  gIntro: string;
  gScroll: string;
  gCaption: string;
  gCols: { level: string; kp: string; often: string; effects: string };
  /** G1 to G5: level name, Kp, how often per cycle, effects (places in North America, as NOAA gives them). */
  gRows: { name: string; kp: string; perCycle: string; effects: string }[];
  apHeading: string;
  apIntro: string;
  kpValue: string;
  /** Activity (capitalised), overhead edge, horizon edge (degrees). */
  converterLine: (activity: string, overhead: number, horizon: number) => string;
  whatHeading: string;
  what: [string, string];
  whatSunBefore: string;
  spaceWeatherLink: string;
  whatMid: string;
  cycleLink: string;
  whatMid2: string;
  fieldLink: string;
  whatEnd: string;
  faqHeading: string;
  faq: { q: string; a: string }[];
}

const en: KIndexMessages = {
  path: '/planetary-k-index',
  metaTitle: 'Kp index now: geomagnetic storm levels and 3-day forecast',
  description:
    'The latest Kp from NOAA, every 3-hour value for the past week, the 3-day forecast, the Kp you need to see aurora where you are, and a Kp to ap converter.',
  tab: 'Planetary K-index now: Kp today and 3-day forecast',
  home: 'Home',
  spaceWeather: 'Space weather',
  crumb: 'Planetary K-index',
  title: 'Planetary K-index (Kp) now',
  lede: 'The latest Kp from NOAA, today’s eight 3-hour values, the 3-day forecast, and the Kp you need to see the aurora where you are.',
  storm: { 1: 'G1 minor storm', 2: 'G2 moderate storm', 3: 'G3 strong storm', 4: 'G4 severe storm', 5: 'G5 extreme storm' },
  calm: { active: 'Active', unsettled: 'Unsettled', quiet: 'Quiet' },
  fieldIs: (w) => `Earth’s magnetic field is ${w}`,
  field: { active: 'active, just below storm level', unsettled: 'unsettled', quiet: 'quiet' },
  nowHeading: 'Planetary K-index right now',
  loading: 'Loading the K-index from NOAA…',
  unavailable: 'The K-index is unavailable',
  unavailableText: 'Unknown error.',
  when: (w, t) => `${w} ${t}`,
  period: (u, l, o) => `For the 3 hours from ${u} UTC (${l} your time), ${o ? 'observed' : 'NOAA’s running estimate'}.`,
  peak: (k, s, l) => ` Forecast peak in the next three days: Kp ${k}${s ? ` (${s})` : ''}, around ${l}.`,
  updated: (t) => `Updated ${t}`,
  source: 'Source: NOAA Space Weather Prediction Center',
  refresh: 'Refresh',
  needHeading: (w) => `What Kp do you need to see the aurora${w ? ` from ${w}` : ''}?`,
  choosePlace: 'Choose a place above to work out the Kp you need.',
  geomagLat: 'Geomagnetic latitude',
  hemi: (d, n) => `${d}° ${n ? 'N' : 'S'}`,
  geographic: (v) => `Geographic ${v}`,
  lowHorizon: 'Low on the horizon',
  aboveKp9: 'Above Kp 9',
  lookToward: (p) => `Look ${p}, away from lights`,
  overhead: 'Overhead',
  aStorm: (l) => `A ${l}`,
  commonActive: 'Common on active nights',
  verdict: {
    never: (lat) => `Aurora almost never reaches ${lat}° geomagnetic latitude; only the rarest extreme storms have done it.`,
    overheadNow: 'Kp is high enough right now for aurora overhead, if it is dark and clear.',
    horizonNow: 'Kp is high enough right now for aurora low on the poleward horizon, if it is dark and clear.',
    later: (k, l) => `Not right now, but NOAA's forecast reaches Kp ${k} around ${l}, enough for aurora low on the horizon.`,
    notSoon: (b, n) => `Not in the next three days: the forecast peaks at Kp ${b}, and you need about ${n}.`,
  },
  ruleBefore:
    'A rule of thumb: the aurora’s edge moves about 2° of geomagnetic latitude towards the equator for each step of Kp. Real storms vary, and cameras pick up aurora a little further away than eyes. For tonight’s map see ',
  auroraLink: 'the aurora forecast',
  ruleMid: ', or get a message when it is likely with ',
  alertsLink: 'aurora alerts',
  ruleEnd: '.',
  pastHeading: (n) => `Kp by 3-hour period, last ${n} days`,
  pastIntro:
    'Each Kp covers three hours, starting at the UTC time shown. Coloured cells are unsettled (3), active (4) and storm levels (5 and up). Daily ap is the average of the day’s eight values converted to ap.',
  pastScroll: 'Kp table by day, scrollable',
  pastCaption: 'Planetary K-index by UTC day and 3-hour period',
  dayUtc: 'Day (UTC)',
  max: 'Max',
  dailyAp: 'Daily ap',
  fcHeading: 'Kp forecast, next three days',
  fcIntro: 'NOAA’s official 3-day prediction, by 3-hour period in UTC. Forecasts more than a day ahead are often off by a step or two.',
  fcScroll: 'Kp forecast table, scrollable',
  fcCaption: 'Forecast planetary K-index by UTC day and 3-hour period',
  scaleHeading: 'The Kp scale from 0 to 9',
  scaleScroll: 'Kp scale table, scrollable',
  scaleCaption: 'What each Kp value means',
  scaleCols: { kp: 'Kp', activity: 'Activity', ap: 'ap', overhead: 'Aurora overhead to about', horizon: 'On the horizon to about' },
  geomagDeg: (d) => `${d}° geomagnetic`,
  gHeading: 'Geomagnetic storms: the G scale',
  gIntro:
    'NOAA turns Kp 5 and above into storm levels G1 to G5. How often each happens is NOAA’s figure for an average 11-year solar cycle; places are for North America.',
  gScroll: 'G scale table, scrollable',
  gCaption: 'NOAA geomagnetic storm scale',
  gCols: { level: 'Level', kp: 'Kp', often: 'How often per cycle', effects: 'Typical effects and aurora reach' },
  gRows: [
    {
      name: 'Minor',
      kp: '5',
      perCycle: 'about 1,700 times (900 days)',
      effects: 'Weak power-grid fluctuations; aurora in northern Michigan and Maine.',
    },
    {
      name: 'Moderate',
      kp: '6',
      perCycle: 'about 600 times (360 days)',
      effects: 'High-latitude power systems may see voltage alarms; aurora to New York and Idaho.',
    },
    {
      name: 'Strong',
      kp: '7',
      perCycle: 'about 200 times (130 days)',
      effects: 'Satellite and GPS problems possible; aurora to Illinois and Oregon.',
    },
    {
      name: 'Severe',
      kp: '8, including 9-',
      perCycle: 'about 100 times (60 days)',
      effects: 'Widespread voltage control problems; aurora to Alabama and northern California.',
    },
    {
      name: 'Extreme',
      kp: '9o',
      perCycle: 'about 4 times (4 days)',
      effects: 'Possible grid collapse and transformer damage; aurora to Florida and southern Texas.',
    },
  ],
  apHeading: 'Kp to ap converter',
  apIntro:
    'Kp is a quasi-logarithmic scale written in thirds (5- is 4.67, 5o is 5, 5+ is 5.33). The ap index puts the same activity on a linear scale, so it can be averaged; scientists use it for daily and yearly figures.',
  kpValue: 'Kp value',
  converterLine: (a, o, h) => `${a}. Overhead aurora reaches about ${o}° geomagnetic latitude, low on the horizon about ${h}°.`,
  whatHeading: 'What the planetary K-index measures',
  what: [
    'Magnetometers at observatories record how much Earth’s magnetic field wobbles. Each station turns its largest swing in three hours into a local K from 0 to 9. Averaging stations spread around the world gives the planetary index, Kp, a single number for how disturbed the whole field is.',
    'The official, final Kp comes from the GFZ German Research Centre for Geosciences in Potsdam, from 13 observatories, and is published after the fact. NOAA’s values on this page are a real-time estimate from a smaller set of stations, updated every few minutes and then every three hours, which is what aurora watchers and power-grid operators use on the night.',
  ],
  whatSunBefore:
    'High Kp comes from bursts of solar wind hitting the magnetic field: coronal mass ejections and fast streams from coronal holes. Follow the Sun’s side of the story on ',
  spaceWeatherLink: 'space weather now',
  whatMid: ', where we are in ',
  cycleLink: 'the solar cycle',
  whatMid2: ', and how the field itself works on ',
  fieldLink: 'Earth’s magnetic field',
  whatEnd: '.',
  faqHeading: 'Questions about Kp',
  faq: [
    {
      q: 'What is a geomagnetic storm?',
      a: 'A disturbance of Earth’s magnetic field caused by a burst of solar wind or a coronal mass ejection from the Sun. NOAA rates storms from G1 (minor, Kp 5) to G5 (extreme, Kp 9). Strong storms bring the aurora much farther from the poles and can disrupt radio, GPS and power grids.',
    },
    {
      q: 'Is a higher Kp always better for aurora?',
      a: 'It brings the aurora further from the poles, but the sky also has to be dark and clear, and the Moon and city lights wash out faint displays. At high latitudes, Kp 2 or 3 is often enough.',
    },
    {
      q: 'Why does the current value change?',
      a: 'The newest 3-hour value is an estimate while the period is still running, so it can move up or down until the period ends.',
    },
    {
      q: 'What was the highest Kp ever?',
      a: 'Kp tops out at 9o. It has been reached a handful of times since the index began in 1932, including the storms of March 1989, October 2003 and May 2024.',
    },
  ],
};

const es: KIndexMessages = {
  path: '/es/indice-kp',
  metaTitle: 'Índice Kp hoy: actividad geomagnética y pronóstico a 3 días',
  description:
    'El índice Kp más reciente de la NOAA, cada valor de 3 horas de la última semana, el pronóstico a 3 días, el Kp para ver auroras y un conversor de Kp a ap.',
  tab: 'Índice Kp hoy: valores de 3 horas y pronóstico a 3 días',
  home: 'Inicio',
  spaceWeather: 'Clima espacial',
  crumb: 'Índice Kp',
  title: 'Índice Kp planetario ahora',
  lede: 'El índice Kp más reciente de la NOAA, los ocho valores de 3 horas de hoy, el pronóstico a 3 días y el Kp que necesitas para ver la aurora desde donde estás.',
  storm: {
    1: 'tormenta G1 (menor)',
    2: 'tormenta G2 (moderada)',
    3: 'tormenta G3 (fuerte)',
    4: 'tormenta G4 (severa)',
    5: 'tormenta G5 (extrema)',
  },
  calm: { active: 'Activo', unsettled: 'Algo agitado', quiet: 'En calma' },
  fieldIs: (w) => `El campo magnético de la Tierra está ${w}`,
  field: { active: 'activo, justo por debajo del nivel de tormenta', unsettled: 'algo agitado', quiet: 'en calma' },
  nowHeading: 'Índice Kp en este momento',
  loading: 'Cargando el índice Kp de la NOAA…',
  unavailable: 'El índice Kp no está disponible',
  unavailableText: 'No se pudieron cargar los datos de la NOAA. Inténtalo de nuevo dentro de unos minutos.',
  when: (w, t) => `el ${w} a las ${t}`,
  period: (u, l, o) =>
    `Para las 3 horas desde las ${u} UTC (${l}, tu hora), ${o ? 'valor observado' : 'estimación provisional de la NOAA'}.`,
  peak: (k, s, l) => ` Máximo previsto en los próximos tres días: Kp ${k}${s ? ` (${s})` : ''}, ${l}.`,
  updated: (t) => `Actualizado a las ${t}`,
  source: 'Fuente: Centro de Predicción del Clima Espacial de la NOAA',
  refresh: 'Actualizar',
  needHeading: (w) => `¿Qué Kp hace falta para ver la aurora${w ? ` desde ${w}` : ''}?`,
  choosePlace: 'Elige un lugar arriba para calcular el Kp que necesitas.',
  geomagLat: 'Latitud geomagnética',
  hemi: (d, n) => `${d}° ${n ? 'N' : 'S'}`,
  geographic: (v) => `Geográfica: ${v}`,
  lowHorizon: 'Baja sobre el horizonte',
  aboveKp9: 'Más de Kp 9',
  lookToward: (p) => `Mira hacia el ${p === 'north' ? 'norte' : 'sur'}, lejos de las luces`,
  overhead: 'Sobre tu cabeza',
  aStorm: (l) => `Una ${l}`,
  commonActive: 'Habitual en noches activas',
  verdict: {
    never: (lat) => `La aurora casi nunca llega a ${lat}° de latitud geomagnética; solo lo han hecho las tormentas extremas más raras.`,
    overheadNow: 'El Kp es ahora lo bastante alto para ver la aurora sobre tu cabeza, si está oscuro y despejado.',
    horizonNow: 'El Kp es ahora lo bastante alto para ver la aurora baja sobre el horizonte, hacia el polo, si está oscuro y despejado.',
    later: (k, l) => `Ahora no, pero el pronóstico de la NOAA llega a Kp ${k} ${l}, suficiente para ver la aurora baja sobre el horizonte.`,
    notSoon: (b, n) => `No en los próximos tres días: el pronóstico alcanza como máximo Kp ${b}, y necesitas alrededor de ${n}.`,
  },
  ruleBefore:
    'Una regla práctica: el borde de la aurora se desplaza unos 2° de latitud geomagnética hacia el ecuador por cada punto de Kp. Cada tormenta es distinta, y las cámaras captan la aurora algo más lejos que el ojo. Para el mapa de esta noche, consulta ',
  auroraLink: 'el pronóstico de auroras',
  ruleMid: ', o recibe un aviso cuando sea probable con las ',
  alertsLink: 'alertas de auroras',
  ruleEnd: '.',
  pastHeading: (n) => `Kp por periodos de 3 horas, últimos ${n} días`,
  pastIntro:
    'Cada Kp abarca tres horas a partir de la hora UTC indicada. Las celdas de color son agitadas (3), activas (4) y de nivel de tormenta (5 o más). El ap diario es la media de los ocho valores del día convertidos a ap.',
  pastScroll: 'Tabla de Kp por día; se desplaza',
  pastCaption: 'Índice Kp planetario por día UTC y periodo de 3 horas',
  dayUtc: 'Día (UTC)',
  max: 'Máx.',
  dailyAp: 'ap diario',
  fcHeading: 'Pronóstico del Kp, próximos tres días',
  fcIntro:
    'La predicción oficial a 3 días de la NOAA, por periodos de 3 horas en UTC. Los pronósticos a más de un día suelen fallar por uno o dos puntos.',
  fcScroll: 'Tabla del pronóstico del Kp; se desplaza',
  fcCaption: 'Índice Kp planetario previsto por día UTC y periodo de 3 horas',
  scaleHeading: 'La escala Kp de 0 a 9',
  scaleScroll: 'Tabla de la escala Kp; se desplaza',
  scaleCaption: 'Qué significa cada valor de Kp',
  scaleCols: {
    kp: 'Kp',
    activity: 'Actividad',
    ap: 'ap',
    overhead: 'Aurora sobre la cabeza hasta unos',
    horizon: 'En el horizonte hasta unos',
  },
  geomagDeg: (d) => `${d}° geomagnéticos`,
  gHeading: 'Tormentas geomagnéticas: la escala G',
  gIntro:
    'La NOAA convierte los Kp de 5 o más en niveles de tormenta de G1 a G5. La frecuencia es la cifra de la NOAA para un ciclo solar medio de 11 años; los lugares son de Norteamérica.',
  gScroll: 'Tabla de la escala G; se desplaza',
  gCaption: 'Escala de tormentas geomagnéticas de la NOAA',
  gCols: { level: 'Nivel', kp: 'Kp', often: 'Frecuencia por ciclo', effects: 'Efectos típicos y hasta dónde llega la aurora' },
  gRows: [
    {
      name: 'Menor',
      kp: '5',
      perCycle: 'unas 1700 veces (900 días)',
      effects: 'Leves fluctuaciones en las redes eléctricas; aurora en el norte de Michigan y Maine.',
    },
    {
      name: 'Moderada',
      kp: '6',
      perCycle: 'unas 600 veces (360 días)',
      effects: 'Posibles alarmas de tensión en redes eléctricas de latitudes altas; aurora hasta Nueva York e Idaho.',
    },
    {
      name: 'Fuerte',
      kp: '7',
      perCycle: 'unas 200 veces (130 días)',
      effects: 'Posibles problemas en satélites y GPS; aurora hasta Illinois y Oregón.',
    },
    {
      name: 'Severa',
      kp: '8, incluido 9-',
      perCycle: 'unas 100 veces (60 días)',
      effects: 'Problemas generalizados de control de tensión; aurora hasta Alabama y el norte de California.',
    },
    {
      name: 'Extrema',
      kp: '9o',
      perCycle: 'unas 4 veces (4 días)',
      effects: 'Posible colapso de la red y daños en transformadores; aurora hasta Florida y el sur de Texas.',
    },
  ],
  apHeading: 'Conversor de Kp a ap',
  apIntro:
    'El Kp es una escala casi logarítmica que se escribe en tercios (5- es 4,67; 5o es 5; 5+ es 5,33). El índice ap expresa la misma actividad en una escala lineal, de modo que se puede promediar; los científicos lo usan para cifras diarias y anuales.',
  kpValue: 'Valor de Kp',
  converterLine: (a, o, h) =>
    `${a}. La aurora sobre la cabeza llega a unos ${o}° de latitud geomagnética, y baja sobre el horizonte, a unos ${h}°.`,
  whatHeading: 'Qué mide el índice Kp',
  what: [
    'Los magnetómetros de los observatorios registran cuánto oscila el campo magnético de la Tierra. Cada estación convierte su mayor oscilación en tres horas en un índice K local de 0 a 9. La media de estaciones repartidas por el mundo da el índice planetario, Kp: un solo número que dice cuán perturbado está todo el campo.',
    'El Kp oficial y definitivo lo publica después el Centro Alemán de Investigación en Geociencias (GFZ) de Potsdam, a partir de 13 observatorios. Los valores de la NOAA de esta página son una estimación en tiempo real con menos estaciones, actualizada cada pocos minutos y luego cada tres horas: es la que usan esa misma noche quienes buscan auroras y los operadores de las redes eléctricas.',
  ],
  whatSunBefore:
    'Un Kp alto se debe a ráfagas de viento solar que golpean el campo magnético: eyecciones de masa coronal y corrientes rápidas de los agujeros coronales. Sigue la parte solar de la historia en ',
  spaceWeatherLink: 'el clima espacial ahora',
  whatMid: ', en qué punto estamos del ',
  cycleLink: 'ciclo solar',
  whatMid2: ' y cómo funciona el propio campo en ',
  fieldLink: 'el campo magnético de la Tierra',
  whatEnd: '.',
  faqHeading: 'Preguntas sobre el Kp',
  faq: [
    {
      q: '¿Qué es una tormenta geomagnética?',
      a: 'Una perturbación del campo magnético de la Tierra causada por una ráfaga de viento solar o una eyección de masa coronal del Sol. La NOAA clasifica las tormentas de G1 (menor, Kp 5) a G5 (extrema, Kp 9). Las tormentas fuertes llevan la aurora mucho más lejos de los polos y pueden afectar a la radio, el GPS y las redes eléctricas.',
    },
    {
      q: '¿Un Kp más alto siempre es mejor para ver auroras?',
      a: 'Aleja la aurora de los polos, pero además el cielo tiene que estar oscuro y despejado, y la Luna y las luces de las ciudades apagan las auroras débiles. En latitudes altas, un Kp de 2 o 3 suele bastar.',
    },
    {
      q: '¿Por qué cambia el valor actual?',
      a: 'El valor de 3 horas más reciente es una estimación mientras el periodo sigue en curso, así que puede subir o bajar hasta que termine.',
    },
    {
      q: '¿Cuál ha sido el Kp más alto?',
      a: 'El Kp llega como máximo a 9o. Se ha alcanzado unas pocas veces desde que empezó el índice, en 1932, entre ellas en las tormentas de marzo de 1989, octubre de 2003 y mayo de 2024.',
    },
  ],
};

const pt: KIndexMessages = {
  path: '/pt/indice-kp',
  metaTitle: 'Índice Kp hoje: atividade geomagnética e previsão de 3 dias',
  description:
    'O índice Kp mais recente da NOAA, cada valor de 3 horas da última semana, a previsão de 3 dias, o Kp necessário para ver auroras e um conversor de Kp para ap.',
  tab: 'Índice Kp hoje: valores de 3 horas e previsão de 3 dias',
  home: 'Início',
  spaceWeather: 'Clima espacial',
  crumb: 'Índice Kp',
  title: 'Índice Kp planetário agora',
  lede: 'O índice Kp mais recente da NOAA, os oito valores de 3 horas de hoje, a previsão de 3 dias e o Kp necessário para ver a aurora de onde você está.',
  storm: {
    1: 'tempestade G1 (fraca)',
    2: 'tempestade G2 (moderada)',
    3: 'tempestade G3 (forte)',
    4: 'tempestade G4 (severa)',
    5: 'tempestade G5 (extrema)',
  },
  calm: { active: 'Ativo', unsettled: 'Um pouco agitado', quiet: 'Calmo' },
  fieldIs: (w) => `O campo magnético da Terra está ${w}`,
  field: { active: 'ativo, logo abaixo do nível de tempestade', unsettled: 'um pouco agitado', quiet: 'calmo' },
  nowHeading: 'Índice Kp neste momento',
  loading: 'Carregando o índice Kp da NOAA…',
  unavailable: 'O índice Kp não está disponível',
  unavailableText: 'Não foi possível carregar os dados da NOAA. Tente de novo daqui a alguns minutos.',
  when: (w, t) => `${/^(sábado|domingo)/.test(w) ? 'no' : 'na'} ${w} às ${t}`,
  period: (u, l, o) =>
    `Para as 3 horas a partir das ${u} UTC (${l}, no seu horário), ${o ? 'valor observado' : 'estimativa provisória da NOAA'}.`,
  peak: (k, s, l) => ` Pico previsto nos próximos três dias: Kp ${k}${s ? ` (${s})` : ''}, ${l}.`,
  updated: (t) => `Atualizado às ${t}`,
  source: 'Fonte: Centro de Previsão do Clima Espacial da NOAA',
  refresh: 'Atualizar',
  needHeading: (w) => `Qual Kp é preciso para ver a aurora${w ? ` de ${w}` : ''}?`,
  choosePlace: 'Escolha um lugar acima para calcular o Kp necessário.',
  geomagLat: 'Latitude geomagnética',
  hemi: (d, n) => `${d}° ${n ? 'N' : 'S'}`,
  geographic: (v) => `Geográfica: ${v}`,
  lowHorizon: 'Baixa no horizonte',
  aboveKp9: 'Acima de Kp 9',
  lookToward: (p) => `Olhe para o ${p === 'north' ? 'norte' : 'sul'}, longe das luzes`,
  overhead: 'Acima da cabeça',
  aStorm: (l) => `Uma ${l}`,
  commonActive: 'Comum em noites ativas',
  verdict: {
    never: (lat) => `A aurora quase nunca chega a ${lat}° de latitude geomagnética; só as tempestades extremas mais raras chegaram.`,
    overheadNow: 'O Kp está alto o bastante agora para ver a aurora acima da cabeça, se estiver escuro e o céu limpo.',
    horizonNow:
      'O Kp está alto o bastante agora para ver a aurora baixa no horizonte, na direção do polo, se estiver escuro e o céu limpo.',
    later: (k, l) => `Agora não, mas a previsão da NOAA chega a Kp ${k} ${l}, o suficiente para ver a aurora baixa no horizonte.`,
    notSoon: (b, n) => `Não nos próximos três dias: a previsão chega no máximo a Kp ${b}, e você precisa de cerca de ${n}.`,
  },
  ruleBefore:
    'Uma regra prática: a borda da aurora avança cerca de 2° de latitude geomagnética em direção ao equador a cada ponto de Kp. Cada tempestade é diferente, e as câmeras captam a aurora um pouco mais longe que os olhos. Para o mapa desta noite, veja ',
  auroraLink: 'a previsão de auroras',
  ruleMid: ', ou receba um aviso quando ela for provável com os ',
  alertsLink: 'alertas de aurora',
  ruleEnd: '.',
  pastHeading: (n) => `Kp por período de 3 horas, últimos ${n} dias`,
  pastIntro:
    'Cada Kp cobre três horas a partir do horário UTC indicado. As células coloridas são agitadas (3), ativas (4) e em nível de tempestade (5 ou mais). O ap diário é a média dos oito valores do dia convertidos em ap.',
  pastScroll: 'Tabela de Kp por dia; role para o lado',
  pastCaption: 'Índice Kp planetário por dia UTC e período de 3 horas',
  dayUtc: 'Dia (UTC)',
  max: 'Máx.',
  dailyAp: 'ap diário',
  fcHeading: 'Previsão do Kp, próximos três dias',
  fcIntro:
    'A previsão oficial de 3 dias da NOAA, por período de 3 horas em UTC. Previsões para mais de um dia costumam errar por um ou dois pontos.',
  fcScroll: 'Tabela da previsão do Kp; role para o lado',
  fcCaption: 'Índice Kp planetário previsto por dia UTC e período de 3 horas',
  scaleHeading: 'A escala Kp de 0 a 9',
  scaleScroll: 'Tabela da escala Kp; role para o lado',
  scaleCaption: 'O que significa cada valor de Kp',
  scaleCols: {
    kp: 'Kp',
    activity: 'Atividade',
    ap: 'ap',
    overhead: 'Aurora acima da cabeça até cerca de',
    horizon: 'No horizonte até cerca de',
  },
  geomagDeg: (d) => `${d}° geomagnéticos`,
  gHeading: 'Tempestades geomagnéticas: a escala G',
  gIntro:
    'A NOAA converte Kp 5 ou mais em níveis de tempestade de G1 a G5. A frequência é o número da NOAA para um ciclo solar médio de 11 anos; os lugares são da América do Norte.',
  gScroll: 'Tabela da escala G; role para o lado',
  gCaption: 'Escala de tempestades geomagnéticas da NOAA',
  gCols: { level: 'Nível', kp: 'Kp', often: 'Frequência por ciclo', effects: 'Efeitos típicos e alcance da aurora' },
  gRows: [
    {
      name: 'Fraca',
      kp: '5',
      perCycle: 'cerca de 1.700 vezes (900 dias)',
      effects: 'Leves oscilações nas redes elétricas; aurora no norte de Michigan e no Maine.',
    },
    {
      name: 'Moderada',
      kp: '6',
      perCycle: 'cerca de 600 vezes (360 dias)',
      effects: 'Redes elétricas em altas latitudes podem ter alarmes de tensão; aurora até Nova York e Idaho.',
    },
    {
      name: 'Forte',
      kp: '7',
      perCycle: 'cerca de 200 vezes (130 dias)',
      effects: 'Possíveis problemas em satélites e no GPS; aurora até Illinois e Oregon.',
    },
    {
      name: 'Severa',
      kp: '8, incluindo 9-',
      perCycle: 'cerca de 100 vezes (60 dias)',
      effects: 'Problemas generalizados de controle de tensão; aurora até o Alabama e o norte da Califórnia.',
    },
    {
      name: 'Extrema',
      kp: '9o',
      perCycle: 'cerca de 4 vezes (4 dias)',
      effects: 'Possível colapso da rede e danos a transformadores; aurora até a Flórida e o sul do Texas.',
    },
  ],
  apHeading: 'Conversor de Kp para ap',
  apIntro:
    'O Kp é uma escala quase logarítmica escrita em terços (5- é 4,67; 5o é 5; 5+ é 5,33). O índice ap põe a mesma atividade numa escala linear, que pode ser usada para médias; os cientistas o usam para números diários e anuais.',
  kpValue: 'Valor de Kp',
  converterLine: (a, o, h) =>
    `${a}. A aurora acima da cabeça chega a cerca de ${o}° de latitude geomagnética, e baixa no horizonte, a cerca de ${h}°.`,
  whatHeading: 'O que o índice Kp mede',
  what: [
    'Magnetômetros em observatórios registram o quanto o campo magnético da Terra oscila. Cada estação transforma sua maior oscilação em três horas num índice K local de 0 a 9. A média de estações espalhadas pelo mundo dá o índice planetário, Kp: um só número que diz o quanto o campo inteiro está perturbado.',
    'O Kp oficial e definitivo é publicado depois pelo Centro Alemão de Pesquisa em Geociências (GFZ), em Potsdam, com base em 13 observatórios. Os valores da NOAA nesta página são uma estimativa em tempo real com menos estações, atualizada a cada poucos minutos e depois a cada três horas: é a que caçadores de aurora e operadores de redes elétricas usam na mesma noite.',
  ],
  whatSunBefore:
    'Kp alto vem de rajadas de vento solar que atingem o campo magnético: ejeções de massa coronal e correntes rápidas de buracos coronais. Acompanhe o lado solar da história em ',
  spaceWeatherLink: 'clima espacial agora',
  whatMid: ', em que ponto estamos do ',
  cycleLink: 'ciclo solar',
  whatMid2: ' e como funciona o próprio campo em ',
  fieldLink: 'campo magnético da Terra',
  whatEnd: '.',
  faqHeading: 'Perguntas sobre o Kp',
  faq: [
    {
      q: 'O que é uma tempestade geomagnética?',
      a: 'Uma perturbação do campo magnético da Terra causada por uma rajada de vento solar ou uma ejeção de massa coronal do Sol. A NOAA classifica as tempestades de G1 (fraca, Kp 5) a G5 (extrema, Kp 9). Tempestades fortes levam a aurora para muito mais longe dos polos e podem afetar rádio, GPS e redes elétricas.',
    },
    {
      q: 'Um Kp mais alto é sempre melhor para ver auroras?',
      a: 'Ele leva a aurora para mais longe dos polos, mas o céu também precisa estar escuro e limpo, e a Lua e as luzes da cidade apagam as auroras fracas. Em latitudes altas, Kp 2 ou 3 muitas vezes basta.',
    },
    {
      q: 'Por que o valor atual muda?',
      a: 'O valor de 3 horas mais recente é uma estimativa enquanto o período ainda está em andamento, então pode subir ou descer até o período terminar.',
    },
    {
      q: 'Qual foi o maior Kp já registrado?',
      a: 'O Kp vai no máximo até 9o. Esse valor foi atingido poucas vezes desde que o índice começou, em 1932, entre elas nas tempestades de março de 1989, outubro de 2003 e maio de 2024.',
    },
  ],
};

const de: KIndexMessages = {
  path: '/de/kp-index',
  metaTitle: 'Kp-Index aktuell: geomagnetische Aktivität und 3-Tage-Prognose',
  description:
    'Der aktuelle Kp-Index der NOAA, jeder 3-Stunden-Wert der letzten Woche, die 3-Tage-Prognose, der Kp-Wert für Polarlichter an Ihrem Ort und ein Kp-ap-Umrechner.',
  tab: 'Kp-Index aktuell: 3-Stunden-Werte und 3-Tage-Prognose',
  home: 'Startseite',
  spaceWeather: 'Weltraumwetter',
  crumb: 'Kp-Index',
  title: 'Planetarer Kp-Index aktuell',
  lede: 'Der neueste Kp-Wert der NOAA, die acht 3-Stunden-Werte von heute, die 3-Tage-Prognose und der Kp-Wert, den Sie für Polarlichter an Ihrem Ort brauchen.',
  storm: { 1: 'G1-Sturm (schwach)', 2: 'G2-Sturm (mäßig)', 3: 'G3-Sturm (stark)', 4: 'G4-Sturm (schwer)', 5: 'G5-Sturm (extrem)' },
  calm: { active: 'Aktiv', unsettled: 'Leicht unruhig', quiet: 'Ruhig' },
  fieldIs: (w) => `Das Erdmagnetfeld ist ${w}`,
  field: { active: 'aktiv, knapp unter Sturmniveau', unsettled: 'leicht unruhig', quiet: 'ruhig' },
  nowHeading: 'Planetarer Kp-Index gerade jetzt',
  loading: 'Der Kp-Index wird von der NOAA geladen…',
  unavailable: 'Der Kp-Index ist nicht verfügbar',
  unavailableText: 'Die Daten der NOAA konnten nicht geladen werden. Bitte versuchen Sie es in ein paar Minuten erneut.',
  when: (w, t) => `am ${w} um ${t} Uhr`,
  period: (u, l, o) => `Für die 3 Stunden ab ${u} UTC (${l} Ihrer Zeit), ${o ? 'gemessen' : 'laufende Schätzung der NOAA'}.`,
  peak: (k, s, l) => ` Prognostizierter Höchstwert in den nächsten drei Tagen: Kp ${k}${s ? ` (${s})` : ''}, ${l}.`,
  updated: (t) => `Aktualisiert um ${t} Uhr`,
  source: 'Quelle: NOAA Space Weather Prediction Center',
  refresh: 'Aktualisieren',
  needHeading: (w) => `Welchen Kp-Wert brauchen Sie für Polarlichter${w ? ` in ${w}` : ''}?`,
  choosePlace: 'Wählen Sie oben einen Ort, um den nötigen Kp-Wert zu berechnen.',
  geomagLat: 'Geomagnetische Breite',
  hemi: (d, n) => `${d}° ${n ? 'N' : 'S'}`,
  geographic: (v) => `Geografisch: ${v}`,
  lowHorizon: 'Tief am Horizont',
  aboveKp9: 'Über Kp 9',
  lookToward: (p) => `Blick nach ${p === 'north' ? 'Norden' : 'Süden'}, weg von Lichtern`,
  overhead: 'Über Ihnen',
  aStorm: (l) => `Ein ${l}`,
  commonActive: 'Häufig in aktiven Nächten',
  verdict: {
    never: (lat) =>
      `Polarlichter erreichen ${lat}° geomagnetische Breite fast nie; nur die seltensten extremen Stürme haben das geschafft.`,
    overheadNow: 'Der Kp-Wert ist gerade hoch genug für Polarlichter über Ihnen, wenn es dunkel und klar ist.',
    horizonNow: 'Der Kp-Wert ist gerade hoch genug für Polarlichter tief am Horizont in Richtung Pol, wenn es dunkel und klar ist.',
    later: (k, l) => `Gerade nicht, aber die NOAA-Prognose erreicht ${l} Kp ${k}, genug für Polarlichter tief am Horizont.`,
    notSoon: (b, n) => `Nicht in den nächsten drei Tagen: Die Prognose erreicht höchstens Kp ${b}, nötig wären etwa ${n}.`,
  },
  ruleBefore:
    'Eine Faustregel: Der Rand des Polarlichts rückt pro Kp-Stufe um etwa 2° geomagnetische Breite in Richtung Äquator. Jeder Sturm verläuft anders, und Kameras erfassen Polarlichter etwas weiter entfernt als das Auge. Die Karte für heute Nacht zeigt die ',
  auroraLink: 'Polarlicht-Vorhersage',
  ruleMid: '; eine Nachricht, wenn Polarlichter wahrscheinlich sind, bekommen Sie mit den ',
  alertsLink: 'Polarlicht-Alarmen',
  ruleEnd: '.',
  pastHeading: (n) => `Kp nach 3-Stunden-Abschnitten, letzte ${n} Tage`,
  pastIntro:
    'Jeder Kp-Wert gilt für drei Stunden ab der angegebenen UTC-Zeit. Farbige Zellen sind unruhig (3), aktiv (4) und Sturmniveau (ab 5). Der Tages-ap ist der Mittelwert der acht Tageswerte, umgerechnet in ap.',
  pastScroll: 'Kp-Tabelle nach Tagen, scrollbar',
  pastCaption: 'Planetarer Kp-Index nach UTC-Tag und 3-Stunden-Abschnitt',
  dayUtc: 'Tag (UTC)',
  max: 'Max.',
  dailyAp: 'Tages-ap',
  fcHeading: 'Kp-Prognose, nächste drei Tage',
  fcIntro:
    'Die offizielle 3-Tage-Vorhersage der NOAA, nach 3-Stunden-Abschnitten in UTC. Vorhersagen für mehr als einen Tag liegen oft um ein, zwei Stufen daneben.',
  fcScroll: 'Kp-Prognosetabelle, scrollbar',
  fcCaption: 'Vorhergesagter planetarer Kp-Index nach UTC-Tag und 3-Stunden-Abschnitt',
  scaleHeading: 'Die Kp-Skala von 0 bis 9',
  scaleScroll: 'Tabelle der Kp-Skala, scrollbar',
  scaleCaption: 'Was jeder Kp-Wert bedeutet',
  scaleCols: { kp: 'Kp', activity: 'Aktivität', ap: 'ap', overhead: 'Polarlicht über Ihnen bis etwa', horizon: 'Am Horizont bis etwa' },
  geomagDeg: (d) => `${d}° geomagnetisch`,
  gHeading: 'Geomagnetische Stürme: die G-Skala',
  gIntro:
    'Die NOAA ordnet Kp 5 und mehr den Sturmstufen G1 bis G5 zu. Die Häufigkeit ist der NOAA-Wert für einen durchschnittlichen elfjährigen Sonnenzyklus; die Orte liegen in Nordamerika.',
  gScroll: 'Tabelle der G-Skala, scrollbar',
  gCaption: 'Skala der geomagnetischen Stürme der NOAA',
  gCols: { level: 'Stufe', kp: 'Kp', often: 'Wie oft pro Zyklus', effects: 'Typische Folgen und Reichweite der Polarlichter' },
  gRows: [
    {
      name: 'Schwach',
      kp: '5',
      perCycle: 'etwa 1700-mal (900 Tage)',
      effects: 'Leichte Schwankungen im Stromnetz; Polarlichter im Norden von Michigan und Maine.',
    },
    {
      name: 'Mäßig',
      kp: '6',
      perCycle: 'etwa 600-mal (360 Tage)',
      effects: 'In Stromnetzen hoher Breiten mögliche Spannungsalarme; Polarlichter bis New York und Idaho.',
    },
    {
      name: 'Stark',
      kp: '7',
      perCycle: 'etwa 200-mal (130 Tage)',
      effects: 'Störungen bei Satelliten und GPS möglich; Polarlichter bis Illinois und Oregon.',
    },
    {
      name: 'Schwer',
      kp: '8, einschließlich 9-',
      perCycle: 'etwa 100-mal (60 Tage)',
      effects: 'Verbreitete Probleme bei der Spannungsregelung; Polarlichter bis Alabama und Nordkalifornien.',
    },
    {
      name: 'Extrem',
      kp: '9o',
      perCycle: 'etwa 4-mal (4 Tage)',
      effects: 'Möglicher Netzzusammenbruch und Schäden an Transformatoren; Polarlichter bis Florida und Südtexas.',
    },
  ],
  apHeading: 'Kp-ap-Umrechner',
  apIntro:
    'Kp ist eine quasi-logarithmische Skala in Dritteln (5- ist 4,67, 5o ist 5, 5+ ist 5,33). Der ap-Index gibt dieselbe Aktivität auf einer linearen Skala an, die sich mitteln lässt; Forscher nutzen ihn für Tages- und Jahreswerte.',
  kpValue: 'Kp-Wert',
  converterLine: (a, o, h) => `${a}. Polarlicht über Ihnen reicht bis etwa ${o}° geomagnetische Breite, tief am Horizont bis etwa ${h}°.`,
  whatHeading: 'Was der planetare Kp-Index misst',
  what: [
    'Magnetometer in Observatorien zeichnen auf, wie stark das Erdmagnetfeld schwankt. Jede Station macht aus ihrem größten Ausschlag in drei Stunden einen lokalen K-Wert von 0 bis 9. Der Mittelwert von Stationen rund um die Welt ergibt den planetaren Index Kp, eine einzige Zahl dafür, wie gestört das ganze Feld ist.',
    'Der offizielle, endgültige Kp-Wert kommt nachträglich vom GFZ Helmholtz-Zentrum für Geoforschung in Potsdam, aus 13 Observatorien. Die NOAA-Werte auf dieser Seite sind eine Echtzeit-Schätzung aus weniger Stationen, die alle paar Minuten und dann alle drei Stunden aktualisiert wird; sie nutzen Polarlichtjäger und Netzbetreiber in der Nacht selbst.',
  ],
  whatSunBefore:
    'Ein hoher Kp-Wert entsteht, wenn Böen des Sonnenwinds auf das Magnetfeld treffen: koronale Massenauswürfe und schnelle Ströme aus koronalen Löchern. Die Sonnenseite der Geschichte finden Sie unter ',
  spaceWeatherLink: 'Weltraumwetter jetzt',
  whatMid: ', wo wir im ',
  cycleLink: 'Sonnenzyklus',
  whatMid2: ' stehen, und wie das Feld selbst funktioniert, unter ',
  fieldLink: 'Erdmagnetfeld',
  whatEnd: '.',
  faqHeading: 'Fragen zum Kp-Index',
  faq: [
    {
      q: 'Was ist ein geomagnetischer Sturm?',
      a: 'Eine Störung des Erdmagnetfelds durch einen Schwall Sonnenwind oder einen koronalen Massenauswurf der Sonne. Die NOAA stuft Stürme von G1 (schwach, Kp 5) bis G5 (extrem, Kp 9) ein. Starke Stürme bringen Polarlichter viel weiter von den Polen weg und können Funk, GPS und Stromnetze stören.',
    },
    {
      q: 'Ist ein höherer Kp-Wert immer besser für Polarlichter?',
      a: 'Er rückt das Polarlicht weiter von den Polen weg, aber der Himmel muss auch dunkel und klar sein, und Mond und Stadtlicht überstrahlen schwache Polarlichter. In hohen Breiten reicht oft schon Kp 2 oder 3.',
    },
    {
      q: 'Warum ändert sich der aktuelle Wert?',
      a: 'Der neueste 3-Stunden-Wert ist eine Schätzung, solange der Abschnitt noch läuft; er kann also bis zum Ende des Abschnitts steigen oder fallen.',
    },
    {
      q: 'Was war der höchste Kp-Wert aller Zeiten?',
      a: 'Kp reicht höchstens bis 9o. Dieser Wert wurde seit Beginn des Index 1932 nur wenige Male erreicht, unter anderem bei den Stürmen im März 1989, Oktober 2003 und Mai 2024.',
    },
  ],
};

const fr: KIndexMessages = {
  path: '/fr/indice-kp',
  metaTitle: 'Indice Kp en direct : activité géomagnétique et prévision 3 jours',
  description:
    'Le dernier Kp de la NOAA, chaque valeur sur 3 heures de la semaine, la prévision à 3 jours, le Kp nécessaire pour voir des aurores et un convertisseur en ap.',
  tab: 'Indice Kp en direct : valeurs sur 3 heures et prévision à 3 jours',
  home: 'Accueil',
  spaceWeather: 'Météo de l’espace',
  crumb: 'Indice Kp',
  title: 'Indice Kp planétaire en direct',
  lede: 'Le dernier Kp de la NOAA, les huit valeurs sur 3 heures d’aujourd’hui, la prévision à 3 jours et le Kp qu’il vous faut pour voir une aurore depuis chez vous.',
  storm: {
    1: 'tempête G1 (faible)',
    2: 'tempête G2 (modérée)',
    3: 'tempête G3 (forte)',
    4: 'tempête G4 (sévère)',
    5: 'tempête G5 (extrême)',
  },
  calm: { active: 'Actif', unsettled: 'Un peu agité', quiet: 'Calme' },
  fieldIs: (w) => `Le champ magnétique terrestre est ${w}`,
  field: { active: 'actif, juste sous le niveau de tempête', unsettled: 'un peu agité', quiet: 'calme' },
  nowHeading: 'Indice Kp en ce moment',
  loading: 'Chargement de l’indice Kp de la NOAA…',
  unavailable: 'L’indice Kp n’est pas disponible',
  unavailableText: 'Les données de la NOAA n’ont pas pu être chargées. Réessayez dans quelques minutes.',
  when: (w, t) => `${w} à ${t}`,
  period: (u, l, o) =>
    `Pour les 3 heures à partir de ${u} UTC (${l}, heure locale), ${o ? 'valeur observée' : 'estimation provisoire de la NOAA'}.`,
  peak: (k, s, l) => ` Pic prévu dans les trois prochains jours : Kp ${k}${s ? ` (${s})` : ''}, ${l}.`,
  updated: (t) => `Mis à jour à ${t}`,
  source: 'Source : Space Weather Prediction Center de la NOAA',
  refresh: 'Actualiser',
  needHeading: (w) => `Quel Kp faut-il pour voir une aurore${w ? ` depuis ${w}` : ''} ?`,
  choosePlace: 'Choisissez un lieu ci-dessus pour calculer le Kp nécessaire.',
  geomagLat: 'Latitude géomagnétique',
  hemi: (d, n) => `${d}° ${n ? 'N' : 'S'}`,
  geographic: (v) => `Géographique : ${v}`,
  lowHorizon: 'Basse sur l’horizon',
  aboveKp9: 'Au-delà de Kp 9',
  lookToward: (p) => `Regardez vers le ${p === 'north' ? 'nord' : 'sud'}, loin des lumières`,
  overhead: 'Au-dessus de vous',
  aStorm: (l) => `Une ${l}`,
  commonActive: 'Fréquent les nuits actives',
  verdict: {
    never: (lat) =>
      `Les aurores n’atteignent presque jamais ${lat}° de latitude géomagnétique ; seules les tempêtes extrêmes les plus rares y sont parvenues.`,
    overheadNow: 'Le Kp est assez élevé en ce moment pour une aurore au-dessus de vous, si le ciel est noir et dégagé.',
    horizonNow: 'Le Kp est assez élevé en ce moment pour une aurore basse sur l’horizon, côté pôle, si le ciel est noir et dégagé.',
    later: (k, l) => `Pas en ce moment, mais la prévision de la NOAA atteint Kp ${k} ${l}, assez pour une aurore basse sur l’horizon.`,
    notSoon: (b, n) => `Pas dans les trois prochains jours : la prévision culmine à Kp ${b}, et il vous faut environ ${n}.`,
  },
  ruleBefore:
    'Règle simple : le bord de l’aurore descend d’environ 2° de latitude géomagnétique vers l’équateur à chaque point de Kp. Chaque tempête est différente, et les appareils photo captent les aurores un peu plus loin que l’œil. Pour la carte de ce soir, voyez ',
  auroraLink: 'la prévision des aurores',
  ruleMid: ', ou recevez un message quand une aurore est probable avec les ',
  alertsLink: 'alertes aurores',
  ruleEnd: '.',
  pastHeading: (n) => `Kp par tranche de 3 heures, ${n} derniers jours`,
  pastIntro:
    'Chaque Kp couvre trois heures à partir de l’heure UTC indiquée. Les cases colorées sont agitées (3), actives (4) et au niveau de tempête (5 et plus). L’ap journalier est la moyenne des huit valeurs du jour converties en ap.',
  pastScroll: 'Tableau du Kp par jour, défilant',
  pastCaption: 'Indice Kp planétaire par jour UTC et tranche de 3 heures',
  dayUtc: 'Jour (UTC)',
  max: 'Max.',
  dailyAp: 'ap du jour',
  fcHeading: 'Prévision du Kp, trois prochains jours',
  fcIntro:
    'La prévision officielle à 3 jours de la NOAA, par tranche de 3 heures en UTC. Au-delà d’un jour, elle se trompe souvent d’un ou deux points.',
  fcScroll: 'Tableau de prévision du Kp, défilant',
  fcCaption: 'Indice Kp planétaire prévu par jour UTC et tranche de 3 heures',
  scaleHeading: 'L’échelle Kp de 0 à 9',
  scaleScroll: 'Tableau de l’échelle Kp, défilant',
  scaleCaption: 'Ce que signifie chaque valeur de Kp',
  scaleCols: {
    kp: 'Kp',
    activity: 'Activité',
    ap: 'ap',
    overhead: 'Aurore au-dessus de vous jusqu’à environ',
    horizon: 'Sur l’horizon jusqu’à environ',
  },
  geomagDeg: (d) => `${d}° géomagnétiques`,
  gHeading: 'Tempêtes géomagnétiques : l’échelle G',
  gIntro:
    'La NOAA classe les Kp de 5 et plus en niveaux de tempête G1 à G5. La fréquence est le chiffre de la NOAA pour un cycle solaire moyen de 11 ans ; les lieux sont en Amérique du Nord.',
  gScroll: 'Tableau de l’échelle G, défilant',
  gCaption: 'Échelle des tempêtes géomagnétiques de la NOAA',
  gCols: { level: 'Niveau', kp: 'Kp', often: 'Fréquence par cycle', effects: 'Effets typiques et portée des aurores' },
  gRows: [
    {
      name: 'Faible',
      kp: '5',
      perCycle: 'environ 1 700 fois (900 jours)',
      effects: 'Légères fluctuations des réseaux électriques ; aurores dans le nord du Michigan et dans le Maine.',
    },
    {
      name: 'Modérée',
      kp: '6',
      perCycle: 'environ 600 fois (360 jours)',
      effects: 'Alarmes de tension possibles sur les réseaux des hautes latitudes ; aurores jusqu’à New York et l’Idaho.',
    },
    {
      name: 'Forte',
      kp: '7',
      perCycle: 'environ 200 fois (130 jours)',
      effects: 'Problèmes possibles de satellites et de GPS ; aurores jusqu’à l’Illinois et l’Oregon.',
    },
    {
      name: 'Sévère',
      kp: '8, 9- compris',
      perCycle: 'environ 100 fois (60 jours)',
      effects: 'Problèmes étendus de régulation de tension ; aurores jusqu’à l’Alabama et au nord de la Californie.',
    },
    {
      name: 'Extrême',
      kp: '9o',
      perCycle: 'environ 4 fois (4 jours)',
      effects: 'Effondrement possible du réseau et dégâts aux transformateurs ; aurores jusqu’en Floride et au sud du Texas.',
    },
  ],
  apHeading: 'Convertisseur Kp en ap',
  apIntro:
    'Le Kp est une échelle quasi logarithmique notée en tiers (5- vaut 4,67 ; 5o vaut 5 ; 5+ vaut 5,33). L’indice ap exprime la même activité sur une échelle linéaire, dont on peut faire la moyenne ; les scientifiques l’utilisent pour les valeurs journalières et annuelles.',
  kpValue: 'Valeur du Kp',
  converterLine: (a, o, h) =>
    `${a}. Une aurore au-dessus de vous descend jusqu’à environ ${o}° de latitude géomagnétique, basse sur l’horizon jusqu’à environ ${h}°.`,
  whatHeading: 'Ce que mesure l’indice Kp',
  what: [
    'Les magnétomètres des observatoires enregistrent les oscillations du champ magnétique terrestre. Chaque station transforme sa plus forte variation sur trois heures en un indice K local de 0 à 9. La moyenne de stations réparties dans le monde donne l’indice planétaire Kp, un seul nombre qui dit à quel point l’ensemble du champ est perturbé.',
    'Le Kp officiel et définitif est publié après coup par le GFZ, centre allemand de recherche en géosciences de Potsdam, à partir de 13 observatoires. Les valeurs de la NOAA sur cette page sont une estimation en temps réel tirée de moins de stations, mise à jour toutes les quelques minutes puis toutes les trois heures : c’est celle qu’utilisent sur le moment les chasseurs d’aurores et les gestionnaires de réseaux électriques.',
  ],
  whatSunBefore:
    'Un Kp élevé vient de rafales de vent solaire qui frappent le champ magnétique : éjections de masse coronale et courants rapides issus de trous coronaux. Suivez le côté solaire de l’histoire sur ',
  spaceWeatherLink: 'la météo de l’espace en direct',
  whatMid: ', où nous en sommes du ',
  cycleLink: 'cycle solaire',
  whatMid2: ', et comment fonctionne le champ lui-même sur ',
  fieldLink: 'le champ magnétique terrestre',
  whatEnd: '.',
  faqHeading: 'Questions sur le Kp',
  faq: [
    {
      q: 'Qu’est-ce qu’un orage géomagnétique ?',
      a: 'Une perturbation du champ magnétique terrestre causée par une bouffée de vent solaire ou une éjection de masse coronale du Soleil. La NOAA classe les orages de G1 (mineur, Kp 5) à G5 (extrême, Kp 9). Les orages forts amènent les aurores bien plus loin des pôles et peuvent perturber la radio, le GPS et les réseaux électriques.',
    },
    {
      q: 'Un Kp plus élevé est-il toujours meilleur pour les aurores ?',
      a: 'Il éloigne l’aurore des pôles, mais il faut aussi un ciel noir et dégagé, et la Lune et les lumières des villes effacent les aurores faibles. Aux hautes latitudes, un Kp de 2 ou 3 suffit souvent.',
    },
    {
      q: 'Pourquoi la valeur actuelle change-t-elle ?',
      a: 'La dernière valeur sur 3 heures est une estimation tant que la tranche n’est pas terminée : elle peut monter ou descendre jusqu’à la fin de la tranche.',
    },
    {
      q: 'Quel est le Kp le plus élevé jamais mesuré ?',
      a: 'Le Kp plafonne à 9o. Cette valeur a été atteinte une poignée de fois depuis la création de l’indice en 1932, notamment lors des tempêtes de mars 1989, d’octobre 2003 et de mai 2024.',
    },
  ],
};

export const K_INDEX_MESSAGES: Record<Locale, KIndexMessages> = { en, es, pt, de, fr };
