/** Asteroids passing Earth and planetary defense (/asteroids and twins; components/PlanetaryDefense). */
import { oddsWords, sizeWords, yearsWords } from '../../lib/sentry';
import { LOCALES, type Locale } from '../locales';

type Size = { measuredKm: number | null; estimatedM: [number, number] | null };
type Summary = { count: number; inside: number; closest: { name: string; day: string; ld: string } | null };

export interface AsteroidsMessages {
  path: string;
  home: string;
  crumb: string;
  metaTitle: string;
  description: string;
  title: string;
  lede: string;
  loading: string;
  unavailable: string;
  unreadable: string;
  retry: string | null;
  size: (s: Size) => string;
  chartLabel: string;
  moonDistance: string;
  now: string;
  dotTitle: (name: string, ld: string, when: string) => string;
  chartCaption: (ldKm: string) => string;
  summaryHeading: string;
  summary: (s: Summary) => string;
  /** The Sentry sentence, split around the link. */
  notImpact: [string, string, string];
  sourceName: string;
  copyNote: (ago: string) => string;
  chartHeading: string;
  listHeading: string;
  tableRegion: string;
  tableCaption: string;
  cols: { date: string; object: string; distance: string; speed: string; size: string };
  jplLink: string;
  /** Lunar distances, abbreviated. */
  ld: string;
  readHeading: string;
  read: [term: string, text: string][];
  dataLabel: string;
  dataApi: string;
  newTab: string;
  dataNote: string;
  /** "How close is close?": the distance scale and the terms under it. */
  close: {
    heading: string;
    intro: (ldKm: string) => string;
    caption: string;
    cols: [string, string, string];
    /** In the page's order: 2020 VT4, geostationary satellites, Apophis 2029, the Moon, 0.05 au, the Sun. */
    rows: [string, string, string, string, string, string];
    terms: [term: string, text: string][];
  };
  defense: {
    heading: string;
    loading: string;
    failed: [string, string, string];
    noThreat: string;
    rated: (n: number) => string;
    tracks: (p: { count: string; allZero: boolean; over140: string; over1km: number }) => string;
    highest: string;
    highestNote: string;
    highestCaption: string;
    largest: string;
    largestCaption: string;
    soonest: string;
    soonestNote: string;
    soonestCaption: string;
    scrollable: (caption: string) => string;
    cols: { object: string; size: string; years: string; chance: string; torino: string; palermo: string };
    details: string;
    lastSeen: (year: string) => string;
    notRated: string;
    size: (km: number | null) => string;
    years: (first: number | null, last: number | null) => string;
    odds: (ip: number) => string;
    /** Terms explained; "[text](/path)" becomes a link. */
    terms: [term: string, text: string][];
  };
}

const nf = (l: Locale, n: number, d = 0) => new Intl.NumberFormat(LOCALES[l].intl, { minimumFractionDigits: d, maximumFractionDigits: d }).format(n);
const two = (v: number) => Number(v.toPrecision(2));
/** oddsWords in another language: "1 in 3,400", "1 in 2.1 million", "0.5%". */
function oddsIn(l: Locale, ip: number, w: { none: string; oneIn: (n: string) => string; million: string; billion: string }): string {
  if (!(ip > 0)) return w.none;
  if (ip >= 0.01) return new Intl.NumberFormat(LOCALES[l].intl, { style: 'percent', maximumFractionDigits: ip >= 0.1 ? 0 : 1, minimumFractionDigits: ip >= 0.1 ? 0 : 1 }).format(ip);
  const n = 1 / ip;
  const g = (v: number) => new Intl.NumberFormat(LOCALES[l].intl, { maximumFractionDigits: 1 }).format(two(v));
  if (n >= 1e9) return w.oneIn(`${g(n / 1e9)} ${w.billion}`);
  if (n >= 1e6) return w.oneIn(`${g(n / 1e6)} ${w.million}`);
  return w.oneIn(nf(l, two(n)));
}
/** sizeWords in another language. */
const sizeIn = (l: Locale, km: number | null, about: string, unknown: string) =>
  km === null ? unknown : km >= 1 ? `${about} ${nf(l, km, 1)} km` : km >= 0.1 ? `${about} ${nf(l, Math.round(km * 100) * 10)} m` : `${about} ${Math.max(1, Math.round(km * 1000))} m`;
const yearsIn = (first: number | null, last: number | null, to: string, unknown: string) =>
  first === null ? unknown : last !== null && last !== first ? `${first} ${to} ${last}` : String(first);
const r = (m: number) => (m >= 100 ? Math.round(m / 10) * 10 : Math.round(m));

const en: AsteroidsMessages = {
  path: '/asteroids',
  home: 'Home',
  crumb: 'Asteroids',
  metaTitle: 'Asteroids passing Earth',
  description:
    'Asteroids and comets passing close to Earth in the next 60 days, plus planetary defense: NASA’s impact risk list with each object’s odds and Torino rating.',
  title: 'Asteroids passing Earth',
  lede: "Every known asteroid and comet that NASA's Jet Propulsion Laboratory expects to pass within 0.05 au of Earth (about 19.5 lunar distances) in the next 60 days.",
  loading: 'Loading close approaches…',
  unavailable: 'Close-approach data is unavailable',
  unreadable: 'Close-approach data could not be read',
  retry: null,
  size: ({ measuredKm, estimatedM }) =>
    measuredKm !== null
      ? measuredKm >= 1
        ? `${measuredKm.toFixed(1)} km (measured)`
        : `${Math.round(measuredKm * 1000)} m (measured)`
      : !estimatedM
        ? 'Unknown'
        : `About ${r(estimatedM[0])} to ${r(estimatedM[1])} m`,
  chartLabel: 'Chart of close approaches by date and distance. The same data is in the table below.',
  moonDistance: "Moon's distance",
  now: 'now',
  dotTitle: (n, ld, w) => `${n}: ${ld} lunar distances, ${w}`,
  chartCaption: (km) =>
    `Height is distance from Earth in lunar distances (1 = the Moon's average distance, ${km} km). Bigger dots are bigger objects. Hollow dots have already passed.`,
  summaryHeading: 'Summary',
  summary: ({ count, inside, closest }) =>
    `${count} close approaches are expected in the next 60 days${inside > 0 ? `, ${inside} of them closer than the Moon` : ''}.${closest ? ` The closest is ${closest.name} on ${closest.day}, at ${closest.ld} lunar distances.` : ''}`,
  notImpact: [
    "None of these is an impact. A close approach means a near miss at a distance JPL has already calculated. Impact risk is tracked separately by NASA's ",
    'Sentry system',
    '.',
  ],
  sourceName: 'NASA/JPL Center for Near Earth Object Studies',
  copyNote: (a) => `Our copy is refreshed from JPL every 6 hours; it was last refreshed ${a}.`,
  chartHeading: 'When and how close',
  listHeading: 'Every approach',
  tableRegion: 'Close approaches table, scrollable',
  tableCaption: 'Asteroid and comet close approaches to Earth',
  cols: { date: 'Date (your time)', object: 'Object', distance: 'Distance', speed: 'Speed', size: 'Size' },
  jplLink: " (opens JPL's page in a new tab)",
  ld: 'LD',
  readHeading: 'How to read this',
  read: [
    ['Lunar distance', "The Moon's average distance from Earth, about 384,400 km. 0.5 LD is half the way to the Moon."],
    [
      'Why sizes are ranges',
      'Most of these objects have only been seen as points of light. Their size is worked out from brightness, which depends on how dark or shiny the surface is, so the honest answer is a range.',
    ],
    [
      'Small and close is common',
      'Objects a few metres across pass closer than the Moon many times a year. Most are only found days before, which is why the list grows.',
    ],
    ['Times', 'JPL gives times in TDB, about a minute ahead of UTC. Shown here in your time zone, to the minute.'],
  ],
  dataLabel: 'Data:',
  dataApi: 'NASA/JPL SBDB Close Approach Data API',
  newTab: '(opens in a new tab)',
  dataNote: ". Size ranges are calculated here from JPL's brightness values, assuming surface reflectivity between 5% and 25%.",
  close: {
    heading: 'How close is close?',
    intro: (km) =>
      `Distances here are from the centre of the Earth, in lunar distances (LD): one LD is the Moon’s average distance, ${km} km. The list stops at 0.05 au, one twentieth of the Earth–Sun distance, because that is the line astronomers use for “potentially hazardous”.`,
    caption: 'Distances from Earth compared, in kilometres and lunar distances',
    cols: ['What', 'From Earth’s centre', 'Lunar distances'],
    rows: [
      'Asteroid 2020 VT4 on 13 November 2020, one of the closest known misses (about 400 km up)',
      'Geostationary satellites (35,786 km up)',
      'Apophis on 13 April 2029 (about 32,000 km up)',
      'The Moon, on average',
      '0.05 au: this list’s limit and the “potentially hazardous” line',
      'The Sun (1 au)',
    ],
    terms: [
      [
        'What “potentially hazardous” means',
        'A label about the orbit, not a warning. An asteroid is potentially hazardous when its orbit comes within 0.05 au of Earth’s orbit at some point (the minimum orbit intersection distance) and it is bright enough, absolute magnitude 22 or less, to be roughly 140 metres or wider. Both have to be true. Most such asteroids will not come near Earth for centuries, because Earth and the asteroid are rarely at that point of their orbits at the same time.',
      ],
      [
        'Near-Earth objects',
        'Any asteroid or comet whose orbit brings it within 1.3 au of the Sun, a little beyond Earth’s orbit. Over 40,000 near-Earth asteroids are known. Those 1 km and larger, which could cause damage worldwide, are thought to be almost all found; most of the 140-metre ones, which could destroy a region, are not yet.',
      ],
      [
        'How NASA’s Sentry works',
        'Every time a near-Earth object is observed, Sentry works out the range of orbits that fit all the sightings so far, follows them 100 years ahead, and lists any that meet Earth, with the chance of each. ESA runs its own system, Aegis, and the two lists are compared. An object is removed once new sightings rule out every possible impact.',
      ],
      [
        'The Torino scale in colours',
        'White is 0, green is 1, yellow is 2 to 4 (worth astronomers’ attention), orange is 5 to 7 (threatening) and red is 8 to 10 (a certain collision). The highest rating any object has had is 4, for Apophis in December 2004, before older images found later ruled out a hit in 2029.',
      ],
    ],
  },
  defense: {
    heading: 'Planetary defense: is anything going to hit us?',
    loading: 'Loading NASA’s impact risk list…',
    failed: ['NASA’s impact risk list didn’t load. It is also on ', 'JPL’s Sentry page', '.'],
    noThreat: 'No known asteroid is a real threat in the next 100 years.',
    rated: (n) => `${n} known ${n === 1 ? 'object is' : 'objects are'} rated above 0 on the Torino impact hazard scale.`,
    tracks: ({ count, allZero, over140, over1km }) =>
      `NASA’s Sentry system tracks ${count} objects whose orbits can’t yet rule out a hit. ${allZero ? 'Every one is rated 0 on the Torino scale, meaning no unusual danger. ' : ''}${over140} are 140 metres or wider, the size NASA is charged with finding, and ${over1km} ${over1km === 1 ? 'is' : 'are'} 1 km or wider. Most entries are a few metres across and drop off the list once more sightings pin down their orbit.`,
    highest: 'Highest risk on the list',
    highestNote: 'Ranked by the Palermo scale, which weighs the chance of a hit, the object’s size and how far away the date is.',
    highestCaption: 'Highest-risk objects on NASA’s Sentry list',
    largest: 'Largest on the list',
    largestCaption: 'Largest objects on NASA’s Sentry list',
    soonest: 'Soonest possible dates',
    soonestNote:
      'Objects with at least a 1 in a million chance, sorted by the first year a hit can’t be ruled out. Most were seen for only a few days, years ago.',
    soonestCaption: 'Objects on NASA’s Sentry list with the soonest possible dates',
    scrollable: (c) => `${c}, scrollable`,
    cols: { object: 'Object', size: 'Size', years: 'Possible years', chance: 'Total chance of a hit', torino: 'Torino', palermo: 'Palermo' },
    details: ' (JPL details, opens in a new tab)',
    lastSeen: (y) => `last seen ${y}`,
    notRated: 'not rated',
    size: sizeWords,
    years: (first, last) => yearsWords({ firstYear: first, lastYear: last } as Parameters<typeof yearsWords>[0]),
    odds: oddsWords,
    terms: [
      [
        'The Torino scale',
        'A 0 to 10 rating for the public. 0 means no unusual danger, 1 means normal and likely to drop to 0 with more sightings, and 8 to 10 mean a certain collision. Objects whose possible hits are more than 100 years away are not rated.',
      ],
      [
        'The Palermo scale',
        'For specialists. It compares an object’s risk with the background chance of an impact of that size before the date. Below −2 is no concern; 0 means as risky as the background; above 0 merits careful attention.',
      ],
      [
        'Why risks fall to zero',
        'A newly found asteroid’s orbit is a fuzzy band. If Earth sits inside the band, there is a small chance. More sightings shrink the band, Earth falls outside it, and the object leaves the list. Apophis went this way: once feared for 2029, it was cleared in 2021 and will pass about 32,000 km away on April 13, 2029.',
      ],
      [
        'Can we push one aside?',
        'Yes, with years of warning. In 2022 NASA’s DART spacecraft hit the small moon Dimorphos and shortened its orbit around the asteroid Didymos by about 32 minutes, the first test of moving an asteroid. See what an impact of any size would do with the [asteroid impact calculator](/asteroid-impact-calculator).',
      ],
    ],
  },
};

const es: AsteroidsMessages = {
  path: '/es/asteroides-cerca-de-la-tierra',
  home: 'Inicio',
  crumb: 'Asteroides',
  metaTitle: 'Asteroides cerca de la Tierra: próximos acercamientos',
  description:
    'Los asteroides y cometas que pasarán cerca de la Tierra en los próximos 60 días y la lista de riesgo de impacto de la NASA, con la probabilidad y la escala de Turín.',
  title: 'Asteroides que pasan cerca de la Tierra',
  lede: 'Todos los asteroides y cometas conocidos que, según el Laboratorio de Propulsión a Chorro (JPL) de la NASA, pasarán a menos de 0,05 ua de la Tierra (unas 19,5 distancias lunares) en los próximos 60 días.',
  loading: 'Cargando los acercamientos…',
  unavailable: 'Los datos de acercamientos no están disponibles',
  unreadable: 'No se pudieron leer los datos de acercamientos',
  retry: 'No se pudieron cargar los datos. Vuelve a intentarlo en unos minutos.',
  size: ({ measuredKm, estimatedM }) =>
    measuredKm !== null
      ? measuredKm >= 1
        ? `${nf('es', measuredKm, 1)} km (medido)`
        : `${Math.round(measuredKm * 1000)} m (medido)`
      : !estimatedM
        ? 'Desconocido'
        : `De unos ${nf('es', r(estimatedM[0]))} a ${nf('es', r(estimatedM[1]))} m`,
  chartLabel: 'Gráfico de los acercamientos por fecha y distancia. Los mismos datos están en la tabla de abajo.',
  moonDistance: 'Distancia de la Luna',
  now: 'ahora',
  dotTitle: (n, ld, w) => `${n}: ${ld} distancias lunares, ${w}`,
  chartCaption: (km) =>
    `La altura es la distancia a la Tierra en distancias lunares (1 = la distancia media a la Luna, ${km} km). Los puntos más grandes son objetos más grandes. Los puntos huecos ya han pasado.`,
  summaryHeading: 'Resumen',
  summary: ({ count, inside, closest }) =>
    `${count === 1 ? 'Se espera 1 acercamiento' : `Se esperan ${count} acercamientos`} en los próximos 60 días${inside > 0 ? `, ${inside === 1 ? '1 de ellos más cerca que la Luna' : `${inside} de ellos más cerca que la Luna`}` : ''}.${closest ? ` El más cercano es ${closest.name}, el ${closest.day}, a ${closest.ld} distancias lunares.` : ''}`,
  notImpact: [
    'Ninguno de ellos es un impacto. Un acercamiento es un paso cercano a una distancia que el JPL ya ha calculado. El riesgo de impacto lo sigue por separado el ',
    'sistema Sentry de la NASA',
    '.',
  ],
  sourceName: 'NASA/JPL Center for Near Earth Object Studies',
  copyNote: (a) => `Nuestra copia se actualiza desde el JPL cada 6 horas; la última vez fue ${a}.`,
  chartHeading: 'Cuándo y a qué distancia',
  listHeading: 'Todos los acercamientos',
  tableRegion: 'Tabla de acercamientos, desplazable',
  tableCaption: 'Acercamientos de asteroides y cometas a la Tierra',
  cols: { date: 'Fecha (tu hora)', object: 'Objeto', distance: 'Distancia', speed: 'Velocidad', size: 'Tamaño' },
  jplLink: ' (abre la página del JPL en una pestaña nueva, en inglés)',
  ld: 'DL',
  readHeading: 'Cómo leer estos datos',
  read: [
    ['Distancia lunar (DL)', 'La distancia media de la Luna a la Tierra, unos 384.400 km. 0,5 DL es la mitad del camino hasta la Luna.'],
    [
      'Por qué los tamaños son intervalos',
      'La mayoría de estos objetos solo se han visto como puntos de luz. Su tamaño se calcula a partir del brillo, que depende de lo oscura o reflectante que sea la superficie, así que la respuesta honesta es un intervalo.',
    ],
    [
      'Pequeño y cercano es lo habitual',
      'Objetos de pocos metros pasan más cerca que la Luna muchas veces al año. La mayoría se descubren solo unos días antes, y por eso la lista crece.',
    ],
    ['Horas', 'El JPL da las horas en TDB, un minuto por delante de UTC más o menos. Aquí se muestran en tu zona horaria, redondeadas al minuto.'],
  ],
  dataLabel: 'Datos:',
  dataApi: 'NASA/JPL SBDB Close Approach Data API',
  newTab: '(se abre en una pestaña nueva)',
  dataNote: '. Los intervalos de tamaño se calculan aquí con los valores de brillo del JPL, suponiendo que la superficie refleja entre el 5 % y el 25 % de la luz.',
  close: {
    heading: '¿Qué significa «cerca»?',
    intro: (km) =>
      `Aquí las distancias se miden desde el centro de la Tierra, en distancias lunares (DL): una DL es la distancia media de la Luna, ${km} km. La lista se detiene en 0,05 ua (unidades astronómicas), una vigésima parte de la distancia entre la Tierra y el Sol, porque ese es el límite que usan los astrónomos para hablar de asteroides «potencialmente peligrosos».`,
    caption: 'Distancias desde la Tierra comparadas, en kilómetros y en distancias lunares',
    cols: ['Qué', 'Desde el centro de la Tierra', 'Distancias lunares'],
    rows: [
      'El asteroide 2020 VT4 el 13 de noviembre de 2020, uno de los pasos más cercanos conocidos (a unos 400 km de altura)',
      'Satélites geoestacionarios (a 35.786 km de altura)',
      'Apophis el 13 de abril de 2029 (a unos 32.000 km de altura)',
      'La Luna, a su distancia media',
      '0,05 ua: el límite de esta lista y la línea de «potencialmente peligroso»',
      'El Sol (1 ua)',
    ],
    terms: [
      [
        'Qué significa «potencialmente peligroso»',
        'Es una etiqueta sobre la órbita, no una alerta. Un asteroide es potencialmente peligroso cuando su órbita pasa en algún punto a menos de 0,05 ua de la órbita de la Tierra (la distancia mínima de intersección orbital) y es lo bastante brillante, con una magnitud absoluta de 22 o menos, como para medir unos 140 metros o más. Tienen que cumplirse las dos condiciones. La mayoría de estos asteroides no se acercarán a la Tierra en siglos, porque la Tierra y el asteroide rara vez están a la vez en ese punto de sus órbitas.',
      ],
      [
        'Objetos cercanos a la Tierra',
        'Cualquier asteroide o cometa cuya órbita lo acerque a menos de 1,3 ua del Sol, algo más allá de la órbita terrestre. Se conocen más de 40.000 asteroides cercanos a la Tierra. Se cree que ya se han encontrado casi todos los de 1 km o más, que podrían causar daños en todo el planeta; la mayoría de los de 140 metros, que podrían destruir una región, todavía no.',
      ],
      [
        'Cómo funciona Sentry, de la NASA',
        'Cada vez que se observa un objeto cercano a la Tierra, Sentry calcula el abanico de órbitas compatibles con todas las observaciones hasta la fecha, las sigue 100 años hacia el futuro y enumera las que se cruzan con la Tierra, con la probabilidad de cada una. La ESA tiene su propio sistema, Aegis, y las dos listas se comparan. Un objeto sale de la lista cuando nuevas observaciones descartan cualquier impacto posible.',
      ],
      [
        'Los colores de la escala de Turín',
        'El blanco es 0, el verde es 1, el amarillo va de 2 a 4 (merece la atención de los astrónomos), el naranja de 5 a 7 (amenazante) y el rojo de 8 a 10 (colisión segura). La calificación más alta que ha tenido un objeto es 4, para Apophis en diciembre de 2004, hasta que imágenes más antiguas encontradas después descartaron un impacto en 2029.',
      ],
    ],
  },
  defense: {
    heading: 'Defensa planetaria: ¿va a chocar algo contra la Tierra?',
    loading: 'Cargando la lista de riesgo de impacto de la NASA…',
    failed: ['No se pudo cargar la lista de riesgo de impacto de la NASA. También está en la ', 'página Sentry del JPL (en inglés)', '.'],
    noThreat: 'Ningún asteroide conocido es una amenaza real en los próximos 100 años.',
    rated: (n) => (n === 1 ? '1 objeto conocido tiene un valor por encima de 0 en la escala de Turín de riesgo de impacto.' : `${n} objetos conocidos tienen un valor por encima de 0 en la escala de Turín de riesgo de impacto.`),
    tracks: ({ count, allZero, over140, over1km }) =>
      `El sistema Sentry de la NASA sigue ${count} objetos cuya órbita aún no permite descartar un impacto. ${allZero ? 'Todos tienen un 0 en la escala de Turín, es decir, ningún peligro fuera de lo normal. ' : ''}${over140} miden 140 metros o más, el tamaño que la NASA tiene el encargo de encontrar, y ${over1km === 1 ? '1 mide' : `${over1km} miden`} 1 km o más. La mayoría mide unos pocos metros y sale de la lista cuando nuevas observaciones precisan su órbita.`,
    highest: 'Mayor riesgo de la lista',
    highestNote: 'Ordenados por la escala de Palermo, que pondera la probabilidad de impacto, el tamaño del objeto y lo lejana que está la fecha.',
    highestCaption: 'Objetos de mayor riesgo de la lista Sentry de la NASA',
    largest: 'Los más grandes de la lista',
    largestCaption: 'Objetos más grandes de la lista Sentry de la NASA',
    soonest: 'Fechas posibles más próximas',
    soonestNote:
      'Objetos con al menos 1 probabilidad entre un millón, ordenados por el primer año en que no se puede descartar un impacto. La mayoría se observó solo unos días, hace años.',
    soonestCaption: 'Objetos de la lista Sentry de la NASA con las fechas posibles más próximas',
    scrollable: (c) => `${c}, desplazable`,
    cols: { object: 'Objeto', size: 'Tamaño', years: 'Años posibles', chance: 'Probabilidad total de impacto', torino: 'Turín', palermo: 'Palermo' },
    details: ' (detalles del JPL en una pestaña nueva, en inglés)',
    lastSeen: (y) => `visto por última vez en ${y}`,
    notRated: 'sin valorar',
    size: (km) => sizeIn('es', km, 'unos', 'tamaño desconocido'),
    years: (a, b) => yearsIn(a, b, 'a', 'desconocidos'),
    odds: (ip) => oddsIn('es', ip, { none: 'ninguna conocida', oneIn: (n) => `1 entre ${n}`, million: 'millones', billion: 'mil millones' }),
    terms: [
      [
        'La escala de Turín',
        'Una valoración de 0 a 10 pensada para el público. 0 significa ningún peligro fuera de lo normal; 1, normal y probablemente bajará a 0 con más observaciones; de 8 a 10, un choque seguro. Los objetos cuyos posibles impactos quedan a más de 100 años no se valoran.',
      ],
      [
        'La escala de Palermo',
        'Para especialistas. Compara el riesgo de un objeto con la probabilidad de fondo de un impacto de ese tamaño antes de esa fecha. Por debajo de −2 no hay motivo de preocupación; 0 significa tanto riesgo como el de fondo; por encima de 0 merece atención.',
      ],
      [
        'Por qué los riesgos bajan a cero',
        'La órbita de un asteroide recién descubierto es una franja borrosa. Si la Tierra queda dentro de la franja, hay una pequeña probabilidad. Las nuevas observaciones estrechan la franja, la Tierra queda fuera y el objeto sale de la lista. Así pasó con Apofis: se temía un impacto en 2029, quedó descartado en 2021 y el 13 de abril de 2029 pasará a unos 32.000 km.',
      ],
      [
        '¿Podemos desviar uno?',
        'Sí, con años de antelación. En 2022 la nave DART de la NASA chocó contra la pequeña luna Dimorfo y acortó unos 32 minutos su órbita alrededor del asteroide Dídimo: la primera prueba de mover un asteroide. Mira qué haría un impacto de cualquier tamaño con el [simulador de impacto de asteroide](/es/simulador-impacto-asteroide).',
      ],
    ],
  },
};

const pt: AsteroidsMessages = {
  path: '/pt/asteroides-proximos-da-terra',
  home: 'Início',
  crumb: 'Asteroides',
  metaTitle: 'Asteroides próximos da Terra: as próximas passagens',
  description:
    'Os asteroides e cometas que vão passar perto da Terra nos próximos 60 dias e a lista de risco de impacto da NASA, com a chance e a nota na escala de Turim.',
  title: 'Asteroides que passam perto da Terra',
  lede: 'Todos os asteroides e cometas conhecidos que, segundo o Laboratório de Propulsão a Jato (JPL) da NASA, vão passar a menos de 0,05 ua da Terra (cerca de 19,5 distâncias lunares) nos próximos 60 dias.',
  loading: 'Carregando as passagens…',
  unavailable: 'Os dados de passagens não estão disponíveis',
  unreadable: 'Não foi possível ler os dados de passagens',
  retry: 'Não foi possível carregar os dados. Tente de novo em alguns minutos.',
  size: ({ measuredKm, estimatedM }) =>
    measuredKm !== null
      ? measuredKm >= 1
        ? `${nf('pt', measuredKm, 1)} km (medido)`
        : `${Math.round(measuredKm * 1000)} m (medido)`
      : !estimatedM
        ? 'Desconhecido'
        : `De cerca de ${nf('pt', r(estimatedM[0]))} a ${nf('pt', r(estimatedM[1]))} m`,
  chartLabel: 'Gráfico das passagens por data e distância. Os mesmos dados estão na tabela abaixo.',
  moonDistance: 'Distância da Lua',
  now: 'agora',
  dotTitle: (n, ld, w) => `${n}: ${ld} distâncias lunares, ${w}`,
  chartCaption: (km) =>
    `A altura é a distância da Terra em distâncias lunares (1 = a distância média da Lua, ${km} km). Pontos maiores são objetos maiores. Pontos vazados já passaram.`,
  summaryHeading: 'Resumo',
  summary: ({ count, inside, closest }) =>
    `${count === 1 ? 'Está prevista 1 passagem próxima' : `Estão previstas ${count} passagens próximas`} nos próximos 60 dias${inside > 0 ? `, ${inside === 1 ? '1 delas mais perto que a Lua' : `${inside} delas mais perto que a Lua`}` : ''}.${closest ? ` A mais próxima é de ${closest.name}, em ${closest.day}, a ${closest.ld} distâncias lunares.` : ''}`,
  notImpact: [
    'Nenhuma delas é um impacto. Uma passagem próxima é um quase encontro a uma distância que o JPL já calculou. O risco de impacto é acompanhado à parte pelo ',
    'sistema Sentry da NASA',
    '.',
  ],
  sourceName: 'NASA/JPL Center for Near Earth Object Studies',
  copyNote: (a) => `A nossa cópia é atualizada a partir do JPL a cada 6 horas; a última vez foi ${a}.`,
  chartHeading: 'Quando e a que distância',
  listHeading: 'Todas as passagens',
  tableRegion: 'Tabela de passagens, com rolagem',
  tableCaption: 'Passagens de asteroides e cometas perto da Terra',
  cols: { date: 'Data (seu horário)', object: 'Objeto', distance: 'Distância', speed: 'Velocidade', size: 'Tamanho' },
  jplLink: ' (abre a página do JPL numa nova aba, em inglês)',
  ld: 'DL',
  readHeading: 'Como ler estes dados',
  read: [
    ['Distância lunar (DL)', 'A distância média da Lua até a Terra, cerca de 384.400 km. 0,5 DL é metade do caminho até a Lua.'],
    [
      'Por que os tamanhos são faixas',
      'A maioria desses objetos só foi vista como pontos de luz. O tamanho é calculado pelo brilho, que depende de quão escura ou refletora é a superfície, então a resposta honesta é uma faixa.',
    ],
    [
      'Pequeno e perto é comum',
      'Objetos de poucos metros passam mais perto que a Lua muitas vezes por ano. A maioria só é descoberta dias antes, e é por isso que a lista cresce.',
    ],
    ['Horários', 'O JPL dá os horários em TDB, cerca de um minuto à frente do UTC. Aqui aparecem no seu fuso horário, arredondados ao minuto.'],
  ],
  dataLabel: 'Dados:',
  dataApi: 'NASA/JPL SBDB Close Approach Data API',
  newTab: '(abre numa nova aba)',
  dataNote: '. As faixas de tamanho são calculadas aqui com os valores de brilho do JPL, supondo que a superfície reflete entre 5% e 25% da luz.',
  close: {
    heading: 'O que é “perto”?',
    intro: (km) =>
      `Aqui as distâncias são medidas a partir do centro da Terra, em distâncias lunares (DL): uma DL é a distância média da Lua, ${km} km. A lista para em 0,05 ua (unidades astronômicas), um vinte avos da distância entre a Terra e o Sol, porque esse é o limite que os astrônomos usam para “potencialmente perigoso”.`,
    caption: 'Distâncias da Terra comparadas, em quilômetros e em distâncias lunares',
    cols: ['O quê', 'Do centro da Terra', 'Distâncias lunares'],
    rows: [
      'O asteroide 2020 VT4 em 13 de novembro de 2020, uma das passagens mais próximas já registradas (a cerca de 400 km de altitude)',
      'Satélites geoestacionários (a 35.786 km de altitude)',
      'Apophis em 13 de abril de 2029 (a cerca de 32.000 km de altitude)',
      'A Lua, em média',
      '0,05 ua: o limite desta lista e a linha do “potencialmente perigoso”',
      'O Sol (1 ua)',
    ],
    terms: [
      [
        'O que quer dizer “potencialmente perigoso”',
        'Um rótulo sobre a órbita, não um alerta. Um asteroide é potencialmente perigoso quando a órbita dele chega, em algum ponto, a menos de 0,05 ua da órbita da Terra (a distância mínima de interseção orbital) e ele é brilhante o bastante, com magnitude absoluta de 22 ou menos, para ter cerca de 140 metros ou mais. As duas condições precisam ser verdadeiras. A maioria desses asteroides não vai chegar perto da Terra por séculos, porque a Terra e o asteroide raramente estão nesse ponto das órbitas ao mesmo tempo.',
      ],
      [
        'Objetos próximos da Terra',
        'Qualquer asteroide ou cometa cuja órbita o leve a menos de 1,3 ua do Sol, um pouco além da órbita da Terra. Já se conhecem mais de 40.000 asteroides próximos da Terra. Acredita-se que quase todos os de 1 km ou mais, que poderiam causar danos no mundo inteiro, já foram encontrados; a maioria dos de 140 metros, que poderiam destruir uma região, ainda não.',
      ],
      [
        'Como funciona o Sentry, da NASA',
        'Cada vez que um objeto próximo da Terra é observado, o Sentry calcula a gama de órbitas compatíveis com todas as observações até agora, acompanha essas órbitas por 100 anos e lista as que cruzam com a Terra, com a probabilidade de cada uma. A ESA tem o próprio sistema, o Aegis, e as duas listas são comparadas. Um objeto sai da lista quando novas observações descartam qualquer impacto possível.',
      ],
      [
        'As cores da escala de Turim',
        'Branco é 0, verde é 1, amarelo vai de 2 a 4 (merece a atenção dos astrônomos), laranja de 5 a 7 (ameaçador) e vermelho de 8 a 10 (colisão certa). A maior classificação que um objeto já teve foi 4, para o Apophis em dezembro de 2004, antes que imagens mais antigas, encontradas depois, descartassem um impacto em 2029.',
      ],
    ],
  },
  defense: {
    heading: 'Defesa planetária: algo vai bater na Terra?',
    loading: 'Carregando a lista de risco de impacto da NASA…',
    failed: ['A lista de risco de impacto da NASA não carregou. Ela também está na ', 'página Sentry do JPL (em inglês)', '.'],
    noThreat: 'Nenhum asteroide conhecido é uma ameaça real nos próximos 100 anos.',
    rated: (n) => (n === 1 ? '1 objeto conhecido tem nota acima de 0 na escala de Turim de risco de impacto.' : `${n} objetos conhecidos têm nota acima de 0 na escala de Turim de risco de impacto.`),
    tracks: ({ count, allZero, over140, over1km }) =>
      `O sistema Sentry da NASA acompanha ${count} objetos cuja órbita ainda não permite descartar uma colisão. ${allZero ? 'Todos têm nota 0 na escala de Turim, ou seja, nenhum perigo fora do comum. ' : ''}${over140} têm 140 metros ou mais, o tamanho que a NASA tem a missão de encontrar, e ${over1km === 1 ? '1 tem' : `${over1km} têm`} 1 km ou mais. A maioria tem poucos metros e sai da lista quando novas observações definem melhor a órbita.`,
    highest: 'Maior risco da lista',
    highestNote: 'Em ordem pela escala de Palermo, que pesa a chance de colisão, o tamanho do objeto e quão distante está a data.',
    highestCaption: 'Objetos de maior risco na lista Sentry da NASA',
    largest: 'Os maiores da lista',
    largestCaption: 'Maiores objetos na lista Sentry da NASA',
    soonest: 'Datas possíveis mais próximas',
    soonestNote:
      'Objetos com pelo menos 1 chance em um milhão, em ordem pelo primeiro ano em que não se pode descartar uma colisão. A maioria foi vista só por alguns dias, anos atrás.',
    soonestCaption: 'Objetos da lista Sentry da NASA com as datas possíveis mais próximas',
    scrollable: (c) => `${c}, com rolagem`,
    cols: { object: 'Objeto', size: 'Tamanho', years: 'Anos possíveis', chance: 'Chance total de colisão', torino: 'Turim', palermo: 'Palermo' },
    details: ' (detalhes do JPL numa nova aba, em inglês)',
    lastSeen: (y) => `visto pela última vez em ${y}`,
    notRated: 'sem nota',
    size: (km) => sizeIn('pt', km, 'cerca de', 'tamanho desconhecido'),
    years: (a, b) => yearsIn(a, b, 'a', 'desconhecidos'),
    odds: (ip) => oddsIn('pt', ip, { none: 'nenhuma conhecida', oneIn: (n) => `1 em ${n}`, million: 'milhões', billion: 'bilhões' }),
    terms: [
      [
        'A escala de Turim',
        'Uma nota de 0 a 10 para o público. 0 quer dizer nenhum perigo fora do comum; 1, normal e provavelmente cairá para 0 com mais observações; de 8 a 10, uma colisão certa. Objetos cujas possíveis colisões estão a mais de 100 anos não recebem nota.',
      ],
      [
        'A escala de Palermo',
        'Para especialistas. Compara o risco de um objeto com a chance de fundo de um impacto daquele tamanho antes da data. Abaixo de −2 não há motivo de preocupação; 0 quer dizer tanto risco quanto o de fundo; acima de 0 merece atenção cuidadosa.',
      ],
      [
        'Por que os riscos caem para zero',
        'A órbita de um asteroide recém-descoberto é uma faixa difusa. Se a Terra está dentro da faixa, há uma pequena chance. Novas observações estreitam a faixa, a Terra fica de fora e o objeto sai da lista. Foi o que aconteceu com Apófis: temido para 2029, foi descartado em 2021 e vai passar a cerca de 32.000 km em 13 de abril de 2029.',
      ],
      [
        'Dá para desviar um?',
        'Sim, com anos de aviso. Em 2022 a sonda DART da NASA atingiu a pequena lua Dimorphos e encurtou em cerca de 32 minutos sua órbita em volta do asteroide Didymos, o primeiro teste de mover um asteroide. Veja o que um impacto de qualquer tamanho faria no [simulador de impacto de asteroide](/pt/simulador-impacto-asteroide).',
      ],
    ],
  },
};

const de: AsteroidsMessages = {
  path: '/de/erdnahe-asteroiden',
  home: 'Startseite',
  crumb: 'Asteroiden',
  metaTitle: 'Erdnahe Asteroiden: die nächsten Vorbeiflüge an der Erde',
  description:
    'Asteroiden und Kometen, die in den nächsten 60 Tagen nahe an der Erde vorbeifliegen, und die Einschlagrisiko-Liste der NASA mit Wahrscheinlichkeit und Turiner Skala.',
  title: 'Asteroiden, die an der Erde vorbeifliegen',
  lede: 'Alle bekannten Asteroiden und Kometen, die nach Berechnung des Jet Propulsion Laboratory (JPL) der NASA in den nächsten 60 Tagen näher als 0,05 AE (etwa 19,5 Mondentfernungen) an der Erde vorbeifliegen.',
  loading: 'Vorbeiflüge werden geladen…',
  unavailable: 'Die Daten zu Vorbeiflügen sind nicht verfügbar',
  unreadable: 'Die Daten zu Vorbeiflügen konnten nicht gelesen werden',
  retry: 'Die Daten konnten nicht geladen werden. Bitte versuchen Sie es in ein paar Minuten erneut.',
  size: ({ measuredKm, estimatedM }) =>
    measuredKm !== null
      ? measuredKm >= 1
        ? `${nf('de', measuredKm, 1)} km (gemessen)`
        : `${Math.round(measuredKm * 1000)} m (gemessen)`
      : !estimatedM
        ? 'Unbekannt'
        : `Etwa ${nf('de', r(estimatedM[0]))} bis ${nf('de', r(estimatedM[1]))} m`,
  chartLabel: 'Diagramm der Vorbeiflüge nach Datum und Entfernung. Dieselben Daten stehen in der Tabelle darunter.',
  moonDistance: 'Mondentfernung',
  now: 'jetzt',
  dotTitle: (n, ld, w) => `${n}: ${ld} Mondentfernungen, ${w}`,
  chartCaption: (km) =>
    `Die Höhe ist die Entfernung von der Erde in Mondentfernungen (1 = mittlere Entfernung des Mondes, ${km} km). Größere Punkte sind größere Objekte. Hohle Punkte sind schon vorbei.`,
  summaryHeading: 'Zusammenfassung',
  summary: ({ count, inside, closest }) =>
    `${count === 1 ? 'In den nächsten 60 Tagen wird 1 naher Vorbeiflug erwartet' : `In den nächsten 60 Tagen werden ${count} nahe Vorbeiflüge erwartet`}${inside > 0 ? `, ${inside} davon näher als der Mond` : ''}.${closest ? ` Am nächsten kommt ${closest.name} am ${closest.day}, mit ${closest.ld} Mondentfernungen.` : ''}`,
  notImpact: [
    'Keiner davon ist ein Einschlag. Ein naher Vorbeiflug ist ein knappes Verfehlen in einer Entfernung, die das JPL schon berechnet hat. Das Einschlagrisiko verfolgt die NASA getrennt mit dem ',
    'Sentry-System',
    '.',
  ],
  sourceName: 'NASA/JPL Center for Near Earth Object Studies',
  copyNote: (a) => `Unsere Kopie wird alle 6 Stunden vom JPL aktualisiert, zuletzt ${a}.`,
  chartHeading: 'Wann und wie nah',
  listHeading: 'Alle Vorbeiflüge',
  tableRegion: 'Tabelle der Vorbeiflüge, scrollbar',
  tableCaption: 'Nahe Vorbeiflüge von Asteroiden und Kometen an der Erde',
  cols: { date: 'Datum (Ihre Zeit)', object: 'Objekt', distance: 'Entfernung', speed: 'Geschwindigkeit', size: 'Größe' },
  jplLink: ' (öffnet die JPL-Seite in einem neuen Tab, auf Englisch)',
  ld: 'LD',
  readHeading: 'So lesen Sie die Daten',
  read: [
    ['Mondentfernung (LD)', 'Die mittlere Entfernung des Mondes von der Erde, etwa 384.400 km. 0,5 LD ist der halbe Weg zum Mond.'],
    [
      'Warum Größen als Spanne',
      'Die meisten dieser Objekte wurden nur als Lichtpunkte gesehen. Ihre Größe wird aus der Helligkeit berechnet, und die hängt davon ab, wie dunkel oder hell die Oberfläche ist; ehrlich angeben lässt sich deshalb nur eine Spanne.',
    ],
    [
      'Klein und nah ist häufig',
      'Objekte von wenigen Metern fliegen viele Male im Jahr näher als der Mond vorbei. Die meisten werden erst Tage vorher entdeckt, deshalb wächst die Liste.',
    ],
    ['Zeiten', 'Das JPL gibt die Zeiten in TDB an, etwa eine Minute vor UTC. Hier in Ihrer Zeitzone, auf die Minute gerundet.'],
  ],
  dataLabel: 'Daten:',
  dataApi: 'NASA/JPL SBDB Close Approach Data API',
  newTab: '(öffnet in einem neuen Tab)',
  dataNote: '. Die Größenspannen werden hier aus den Helligkeitswerten des JPL berechnet, bei einem Rückstrahlvermögen der Oberfläche zwischen 5 % und 25 %.',
  close: {
    heading: 'Wie nah ist nah?',
    intro: (km) =>
      `Die Entfernungen hier gelten vom Erdmittelpunkt aus, in Mondentfernungen (LD, von englisch „lunar distance“): Eine LD ist die mittlere Entfernung des Mondes, ${km} km. Die Liste endet bei 0,05 AE (Astronomischen Einheiten), einem Zwanzigstel der Entfernung zwischen Erde und Sonne, denn das ist die Grenze, die Astronomen für „potenziell gefährlich“ verwenden.`,
    caption: 'Entfernungen von der Erde im Vergleich, in Kilometern und Mondentfernungen',
    cols: ['Was', 'Vom Erdmittelpunkt', 'Mondentfernungen'],
    rows: [
      'Asteroid 2020 VT4 am 13. November 2020, einer der knappsten bekannten Vorbeiflüge (etwa 400 km hoch)',
      'Geostationäre Satelliten (35.786 km hoch)',
      'Apophis am 13. April 2029 (etwa 32.000 km hoch)',
      'Der Mond, im Mittel',
      '0,05 AE: die Grenze dieser Liste und die Linie für „potenziell gefährlich“',
      'Die Sonne (1 AE)',
    ],
    terms: [
      [
        'Was „potenziell gefährlich“ bedeutet',
        'Eine Angabe über die Bahn, keine Warnung. Ein Asteroid gilt als potenziell gefährlich, wenn seine Bahn der Erdbahn an irgendeiner Stelle näher als 0,05 AE kommt (der minimale Bahnabstand, englisch MOID) und er hell genug ist, mit einer absoluten Helligkeit von 22 mag oder weniger, um etwa 140 Meter oder größer zu sein. Beides muss zutreffen. Die meisten solchen Asteroiden kommen der Erde jahrhundertelang nicht nahe, weil Erde und Asteroid selten gleichzeitig an dieser Stelle ihrer Bahnen sind.',
      ],
      [
        'Erdnahe Objekte',
        'Jeder Asteroid und jeder Komet, dessen Bahn ihn der Sonne näher als 1,3 AE bringt, also bis knapp außerhalb der Erdbahn. Über 40.000 erdnahe Asteroiden sind bekannt. Die mit 1 km und mehr, die weltweit Schäden anrichten könnten, gelten als fast vollständig entdeckt; die meisten 140-Meter-Objekte, die eine ganze Region zerstören könnten, noch nicht.',
      ],
      [
        'Wie Sentry der NASA arbeitet',
        'Jedes Mal, wenn ein erdnahes Objekt beobachtet wird, berechnet Sentry die Bandbreite der Bahnen, die zu allen bisherigen Beobachtungen passen, verfolgt sie 100 Jahre in die Zukunft und listet alle auf, die die Erde treffen, jeweils mit ihrer Wahrscheinlichkeit. Die ESA betreibt ein eigenes System, Aegis, und beide Listen werden abgeglichen. Ein Objekt wird gestrichen, sobald neue Beobachtungen jeden möglichen Einschlag ausschließen.',
      ],
      [
        'Die Farben der Turiner Skala',
        'Weiß ist 0, Grün 1, Gelb 2 bis 4 (verdient die Aufmerksamkeit von Astronomen), Orange 5 bis 7 (bedrohlich) und Rot 8 bis 10 (sicherer Zusammenstoß). Die höchste Einstufung, die ein Objekt je hatte, war 4, für Apophis im Dezember 2004, bevor später gefundene ältere Aufnahmen einen Einschlag im Jahr 2029 ausschlossen.',
      ],
    ],
  },
  defense: {
    heading: 'Planetare Verteidigung: Trifft uns etwas?',
    loading: 'Die Einschlagrisiko-Liste der NASA wird geladen…',
    failed: ['Die Einschlagrisiko-Liste der NASA wurde nicht geladen. Sie steht auch auf der ', 'Sentry-Seite des JPL (auf Englisch)', '.'],
    noThreat: 'Kein bekannter Asteroid ist in den nächsten 100 Jahren eine echte Gefahr.',
    rated: (n) => (n === 1 ? '1 bekanntes Objekt liegt auf der Turiner Skala für Einschlaggefahr über 0.' : `${n} bekannte Objekte liegen auf der Turiner Skala für Einschlaggefahr über 0.`),
    tracks: ({ count, allZero, over140, over1km }) =>
      `Das Sentry-System der NASA verfolgt ${count} Objekte, deren Bahn einen Einschlag noch nicht ausschließt. ${allZero ? 'Alle stehen auf der Turiner Skala bei 0, also keine ungewöhnliche Gefahr. ' : ''}${over140} sind 140 Meter groß oder größer, die Größe, nach der die NASA suchen soll, und ${over1km === 1 ? '1 ist' : `${over1km} sind`} 1 km groß oder größer. Die meisten Einträge messen wenige Meter und fallen von der Liste, sobald weitere Beobachtungen ihre Bahn festlegen.`,
    highest: 'Höchstes Risiko auf der Liste',
    highestNote: 'Geordnet nach der Palermo-Skala, die Einschlagwahrscheinlichkeit, Größe des Objekts und zeitlichen Abstand zum Datum gewichtet.',
    highestCaption: 'Objekte mit dem höchsten Risiko auf der Sentry-Liste der NASA',
    largest: 'Die größten auf der Liste',
    largestCaption: 'Die größten Objekte auf der Sentry-Liste der NASA',
    soonest: 'Früheste mögliche Termine',
    soonestNote:
      'Objekte mit mindestens 1 zu einer Million Wahrscheinlichkeit, geordnet nach dem ersten Jahr, in dem ein Einschlag nicht auszuschließen ist. Die meisten wurden vor Jahren nur wenige Tage lang gesehen.',
    soonestCaption: 'Objekte auf der Sentry-Liste der NASA mit den frühesten möglichen Terminen',
    scrollable: (c) => `${c}, scrollbar`,
    cols: { object: 'Objekt', size: 'Größe', years: 'Mögliche Jahre', chance: 'Gesamtwahrscheinlichkeit eines Einschlags', torino: 'Turin', palermo: 'Palermo' },
    details: ' (Details beim JPL, öffnet in einem neuen Tab, auf Englisch)',
    lastSeen: (y) => `zuletzt gesehen ${y}`,
    notRated: 'nicht bewertet',
    size: (km) => sizeIn('de', km, 'etwa', 'Größe unbekannt'),
    years: (a, b) => yearsIn(a, b, 'bis', 'unbekannt'),
    odds: (ip) => oddsIn('de', ip, { none: 'keine bekannt', oneIn: (n) => `1 zu ${n}`, million: 'Millionen', billion: 'Milliarden' }),
    terms: [
      [
        'Die Turiner Skala',
        'Eine Bewertung von 0 bis 10 für die Öffentlichkeit. 0 heißt keine ungewöhnliche Gefahr, 1 normal und wahrscheinlich bald wieder 0 nach weiteren Beobachtungen, 8 bis 10 ein sicherer Zusammenstoß. Objekte, deren mögliche Einschläge mehr als 100 Jahre entfernt sind, werden nicht bewertet.',
      ],
      [
        'Die Palermo-Skala',
        'Für Fachleute. Sie vergleicht das Risiko eines Objekts mit der Grundwahrscheinlichkeit eines Einschlags dieser Größe bis zu dem Datum. Unter −2 kein Anlass zur Sorge; 0 so riskant wie der Hintergrund; über 0 verdient genaue Beobachtung.',
      ],
      [
        'Warum Risiken auf null fallen',
        'Die Bahn eines neu entdeckten Asteroiden ist ein unscharfes Band. Liegt die Erde in diesem Band, gibt es eine kleine Wahrscheinlichkeit. Weitere Beobachtungen verengen das Band, die Erde liegt außerhalb, und das Objekt verschwindet von der Liste. So war es bei Apophis: Einst für 2029 gefürchtet, wurde er 2021 entwarnt und fliegt am 13. April 2029 in etwa 32.000 km Entfernung vorbei.',
      ],
      [
        'Kann man einen ablenken?',
        'Ja, mit jahrelanger Vorwarnung. 2022 traf die NASA-Sonde DART den kleinen Mond Dimorphos und verkürzte seine Umlaufzeit um den Asteroiden Didymos um etwa 32 Minuten, der erste Test, einen Asteroiden zu bewegen. Was ein Einschlag jeder Größe anrichten würde, zeigt der [Asteroideneinschlag-Rechner](/de/asteroideneinschlag-rechner).',
      ],
    ],
  },
};

const fr: AsteroidsMessages = {
  path: '/fr/asteroides-proches-de-la-terre',
  home: 'Accueil',
  crumb: 'Astéroïdes',
  metaTitle: 'Astéroïdes proches de la Terre : les prochains passages',
  description:
    'Les astéroïdes et comètes qui passeront près de la Terre dans les 60 prochains jours, et la liste des risques d’impact de la NASA avec l’échelle de Turin.',
  title: 'Astéroïdes qui passent près de la Terre',
  lede: 'Tous les astéroïdes et comètes connus dont le Jet Propulsion Laboratory (JPL) de la NASA prévoit le passage à moins de 0,05 ua de la Terre (environ 19,5 distances lunaires) dans les 60 prochains jours.',
  loading: 'Chargement des passages…',
  unavailable: 'Les données de passages ne sont pas disponibles',
  unreadable: 'Les données de passages n’ont pas pu être lues',
  retry: 'Les données n’ont pas pu être chargées. Réessayez dans quelques minutes.',
  size: ({ measuredKm, estimatedM }) =>
    measuredKm !== null
      ? measuredKm >= 1
        ? `${nf('fr', measuredKm, 1)} km (mesuré)`
        : `${Math.round(measuredKm * 1000)} m (mesuré)`
      : !estimatedM
        ? 'Inconnue'
        : `Environ ${nf('fr', r(estimatedM[0]))} à ${nf('fr', r(estimatedM[1]))} m`,
  chartLabel: 'Graphique des passages par date et par distance. Les mêmes données figurent dans le tableau ci-dessous.',
  moonDistance: 'Distance de la Lune',
  now: 'maintenant',
  dotTitle: (n, ld, w) => `${n} : ${ld} distances lunaires, ${w}`,
  chartCaption: (km) =>
    `La hauteur est la distance à la Terre en distances lunaires (1 = la distance moyenne de la Lune, ${km} km). Les gros points sont les gros objets. Les points creux sont déjà passés.`,
  summaryHeading: 'Résumé',
  summary: ({ count, inside, closest }) =>
    `${count === 1 ? '1 passage rapproché est attendu' : `${count} passages rapprochés sont attendus`} dans les 60 prochains jours${inside > 0 ? `, dont ${inside} plus près que la Lune` : ''}.${closest ? ` Le plus proche est ${closest.name}, le ${closest.day}, à ${closest.ld} distances lunaires.` : ''}`,
  notImpact: [
    'Aucun n’est un impact. Un passage rapproché est un frôlement à une distance que le JPL a déjà calculée. Le risque d’impact est suivi à part par le ',
    'système Sentry de la NASA',
    '.',
  ],
  sourceName: 'NASA/JPL Center for Near Earth Object Studies',
  copyNote: (a) => `Notre copie est mise à jour depuis le JPL toutes les 6 heures ; dernière mise à jour ${a}.`,
  chartHeading: 'Quand et à quelle distance',
  listHeading: 'Tous les passages',
  tableRegion: 'Tableau des passages, défilant',
  tableCaption: 'Passages rapprochés d’astéroïdes et de comètes près de la Terre',
  cols: { date: 'Date (votre heure)', object: 'Objet', distance: 'Distance', speed: 'Vitesse', size: 'Taille' },
  jplLink: ' (ouvre la page du JPL dans un nouvel onglet, en anglais)',
  ld: 'DL',
  readHeading: 'Comment lire ces données',
  read: [
    ['Distance lunaire (DL)', 'La distance moyenne entre la Lune et la Terre, environ 384 400 km. 0,5 DL, c’est la moitié du chemin jusqu’à la Lune.'],
    [
      'Pourquoi des fourchettes de taille',
      'La plupart de ces objets n’ont été vus que comme des points lumineux. Leur taille se déduit de leur éclat, qui dépend de la couleur plus ou moins sombre de leur surface : la réponse honnête est donc une fourchette.',
    ],
    [
      'Petit et proche, c’est courant',
      'Des objets de quelques mètres passent plus près que la Lune de nombreuses fois par an. La plupart ne sont découverts que quelques jours avant, d’où la liste qui s’allonge.',
    ],
    ['Heures', 'Le JPL donne les heures en TDB, environ une minute d’avance sur UTC. Elles sont affichées ici dans votre fuseau horaire, à la minute près.'],
  ],
  dataLabel: 'Données :',
  dataApi: 'NASA/JPL SBDB Close Approach Data API',
  newTab: '(ouvre dans un nouvel onglet)',
  dataNote: '. Les fourchettes de taille sont calculées ici d’après les valeurs d’éclat du JPL, en supposant que la surface réfléchit entre 5 % et 25 % de la lumière.',
  close: {
    heading: 'Proche, c’est-à-dire ?',
    intro: (km) =>
      `Les distances sont mesurées ici depuis le centre de la Terre, en distances lunaires (DL) : une DL est la distance moyenne de la Lune, ${km} km. La liste s’arrête à 0,05 ua (unité astronomique), un vingtième de la distance Terre–Soleil, car c’est la limite qu’utilisent les astronomes pour parler d’objet « potentiellement dangereux ».`,
    caption: 'Distances depuis la Terre comparées, en kilomètres et en distances lunaires',
    cols: ['Quoi', 'Depuis le centre de la Terre', 'Distances lunaires'],
    rows: [
      'L’astéroïde 2020 VT4 le 13 novembre 2020, l’un des passages les plus proches connus (à environ 400 km d’altitude)',
      'Satellites géostationnaires (à 35 786 km d’altitude)',
      'Apophis le 13 avril 2029 (à environ 32 000 km d’altitude)',
      'La Lune, en moyenne',
      '0,05 ua : la limite de cette liste et le seuil « potentiellement dangereux »',
      'Le Soleil (1 ua)',
    ],
    terms: [
      [
        'Ce que veut dire « potentiellement dangereux »',
        'Une étiquette qui décrit l’orbite, pas une alerte. Un astéroïde est potentiellement dangereux quand son orbite passe, en un point, à moins de 0,05 ua de celle de la Terre (la distance minimale d’intersection des orbites) et qu’il est assez brillant, de magnitude absolue 22 ou moins, pour mesurer environ 140 mètres ou plus. Les deux conditions doivent être réunies. La plupart de ces astéroïdes ne s’approcheront pas de la Terre avant des siècles, car la Terre et l’astéroïde se trouvent rarement en même temps à ce point de leurs orbites.',
      ],
      [
        'Géocroiseurs',
        'Tout astéroïde ou comète dont l’orbite l’amène à moins de 1,3 ua du Soleil, un peu au-delà de l’orbite terrestre. On connaît plus de 40 000 astéroïdes géocroiseurs. On pense avoir trouvé presque tous ceux de 1 km et plus, qui pourraient causer des dégâts à l’échelle mondiale ; la plupart de ceux de 140 mètres, qui pourraient détruire une région, restent à découvrir.',
      ],
      [
        'Comment fonctionne Sentry, de la NASA',
        'Chaque fois qu’un géocroiseur est observé, Sentry calcule l’éventail des orbites compatibles avec toutes les observations disponibles, les suit sur 100 ans et liste celles qui croisent la Terre, avec la probabilité de chacune. L’ESA a son propre système, Aegis, et les deux listes sont comparées. Un objet est retiré de la liste dès que de nouvelles observations écartent tout impact possible.',
      ],
      [
        'Les couleurs de l’échelle de Turin',
        'Blanc pour 0, vert pour 1, jaune de 2 à 4 (mérite l’attention des astronomes), orange de 5 à 7 (menaçant) et rouge de 8 à 10 (collision certaine). La note la plus élevée jamais attribuée à un objet est 4, pour Apophis en décembre 2004, avant que des images plus anciennes retrouvées ensuite n’écartent un impact en 2029.',
      ],
    ],
  },
  defense: {
    heading: 'Défense planétaire : quelque chose va-t-il nous percuter ?',
    loading: 'Chargement de la liste des risques d’impact de la NASA…',
    failed: ['La liste des risques d’impact de la NASA n’a pas pu être chargée. Elle figure aussi sur la ', 'page Sentry du JPL (en anglais)', '.'],
    noThreat: 'Aucun astéroïde connu ne représente une vraie menace dans les 100 prochaines années.',
    rated: (n) => (n === 1 ? '1 objet connu est classé au-dessus de 0 sur l’échelle de Turin du risque d’impact.' : `${n} objets connus sont classés au-dessus de 0 sur l’échelle de Turin du risque d’impact.`),
    tracks: ({ count, allZero, over140, over1km }) =>
      `Le système Sentry de la NASA suit ${count} objets dont l’orbite ne permet pas encore d’exclure une collision. ${allZero ? 'Tous sont à 0 sur l’échelle de Turin, c’est-à-dire sans danger particulier. ' : ''}${over140} mesurent 140 mètres ou plus, la taille que la NASA a pour mission de repérer, et ${over1km <= 1 ? `${over1km} mesure` : `${over1km} mesurent`} 1 km ou plus. La plupart ne font que quelques mètres et sortent de la liste dès que de nouvelles observations précisent leur orbite.`,
    highest: 'Les plus risqués de la liste',
    highestNote: 'Classés selon l’échelle de Palerme, qui pondère la probabilité d’impact, la taille de l’objet et l’éloignement de la date.',
    highestCaption: 'Objets les plus risqués de la liste Sentry de la NASA',
    largest: 'Les plus gros de la liste',
    largestCaption: 'Plus gros objets de la liste Sentry de la NASA',
    soonest: 'Dates possibles les plus proches',
    soonestNote:
      'Objets ayant au moins 1 chance sur un million, classés selon la première année où une collision ne peut être exclue. La plupart n’ont été observés que quelques jours, il y a des années.',
    soonestCaption: 'Objets de la liste Sentry de la NASA aux dates possibles les plus proches',
    scrollable: (c) => `${c}, défilant`,
    cols: { object: 'Objet', size: 'Taille', years: 'Années possibles', chance: 'Probabilité totale de collision', torino: 'Turin', palermo: 'Palerme' },
    details: ' (détails du JPL, nouvel onglet, en anglais)',
    lastSeen: (y) => `vu pour la dernière fois en ${y}`,
    notRated: 'non classé',
    size: (km) => sizeIn('fr', km, 'environ', 'taille inconnue'),
    years: (a, b) => yearsIn(a, b, 'à', 'inconnues'),
    odds: (ip) => oddsIn('fr', ip, { none: 'aucune connue', oneIn: (n) => `1 sur ${n}`, million: 'millions', billion: 'milliards' }),
    terms: [
      [
        'L’échelle de Turin',
        'Une note de 0 à 10 destinée au grand public. 0 signifie aucun danger particulier, 1 une situation normale qui repassera sans doute à 0 avec de nouvelles observations, et 8 à 10 une collision certaine. Les objets dont les impacts possibles sont à plus de 100 ans ne sont pas classés.',
      ],
      [
        'L’échelle de Palerme',
        'Pour les spécialistes. Elle compare le risque d’un objet à la probabilité de fond d’un impact de cette taille d’ici la date. En dessous de −2, aucune inquiétude ; 0 signifie autant de risque que le fond ; au-dessus de 0, l’objet mérite une attention particulière.',
      ],
      [
        'Pourquoi les risques retombent à zéro',
        'L’orbite d’un astéroïde tout juste découvert est une bande floue. Si la Terre se trouve dans cette bande, il y a une petite probabilité. De nouvelles observations resserrent la bande, la Terre en sort, et l’objet quitte la liste. C’est ce qui s’est passé avec Apophis : redouté pour 2029, il a été écarté en 2021 et passera à environ 32 000 km le 13 avril 2029.',
      ],
      [
        'Peut-on en dévier un ?',
        'Oui, avec des années d’avance. En 2022, la sonde DART de la NASA a percuté la petite lune Dimorphos et raccourci d’environ 32 minutes son orbite autour de l’astéroïde Didymos : le premier essai de déviation d’un astéroïde. Voyez ce que ferait un impact de n’importe quelle taille avec le [simulateur d’impact d’astéroïde](/fr/simulateur-impact-asteroide).',
      ],
    ],
  },
};

export const ASTEROIDS_MESSAGES: Record<Locale, AsteroidsMessages> = { en, es, pt, de, fr };
