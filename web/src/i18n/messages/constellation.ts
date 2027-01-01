/**
 * Constellation pages (/constellations/orion and twins) and the list of all 88. Names come from
 * constellationNames.ts. Sentences say "the constellation" rather than repeating its name, so no article or
 * gender has to agree with it (la Grande Ourse, o Órion).
 */
import type { Locale } from '../locales';
import type { DsoType, Origin, Relative } from '../../lib/constellationGuide';
import type { StarColour } from '../../lib/starFacts';

export interface ConstellationMessages {
  base: string;
  home: string;
  crumb: string;
  /** `name` is the local name, `latin` the IAU one; titles at most 60 characters (else titleShort). */
  title: (name: string, latin: string) => string;
  titleShort: (name: string) => string;
  /** `star` is its brightest named star (null if unnamed), `mag` that star's magnitude (null if none reaches magnitude 5). */
  description: (name: string, latin: string, month: string, star: string | null, mag: string | null) => string;
  heading: (name: string, latin: string) => string;
  lede: string;
  chartLabel: (name: string) => string;
  glance: string;
  abbreviation: string;
  latinName: string;
  bestMonth: string;
  visibleFrom: string;
  everywhere: string;
  latRange: (north: string, south: string) => string;
  position: string;
  stars: string;
  brightest: string;
  magnitude: (m: string) => string;
  findingHeading: string;
  finding: (month: string, where: 'north' | 'south' | null) => string;
  chartLink: string;
  findingEnd: string;
  others: string;
  allLink: string;
  credit: string;
  n: string;
  s: string;
  // The list.
  listTitle: string;
  listDescription: string;
  listHeading: string;
  listLede: string;
  show: string;
  filters: { all: string; north: string; south: string; zodiac: string };
  bestIn: (month: string) => string;
  brightestStar: (name: string) => string;
  whatHeading: string;
  what: string;
  seeTonight: string;
  brightestStarsLink: string;
  and: string;
  listCredit: string;
  inEnglish: string;
  tonightHeading: (place: string) => string;
  tonightLede: (when: string, isNow: boolean) => string;
  height: (deg: number, dir: string) => string;
  sets: (time: string) => string;
  neverSets: string;
  overhead: string;
  tonightNone: string;
  dirs: Record<'N' | 'NE' | 'E' | 'SE' | 'S' | 'SW' | 'W' | 'NW', string>;
  tonightNote: string;
  // Constellation page, added in the search audit.
  areaLabel: string;
  areaValue: (sq: string, rank: number) => string;
  bordering: string;
  originLabel: string;
  /** Heading of the myth/naming story section (text in lib/constellationStories). */
  storyHeading: string;
  origins: Record<Origin, string>;
  colStar: string;
  colMag: string;
  colColour: string;
  colDistance: string;
  colours: Record<StarColour, string>;
  lightYears: (n: string, about: boolean) => string;
  starsCaption: (name: string) => string;
  starsNote: string;
  /** No named star: the brightest one's magnitude (null if none reaches magnitude 5) and how many reach magnitude 5. */
  noNamed: (mag: string | null, count: number) => string;
  dsoHeading: string;
  dsoLede: string;
  dsoCaption: (name: string) => string;
  colObject: string;
  colType: string;
  colNeed: string;
  dsoTypes: Record<DsoType, string>;
  gear: Record<'eyes' | 'binoculars' | 'telescope', string>;
  dsoMore: string;
  hereHeading: (place: string) => string;
  reachWhole: string;
  reachPart: (hidden: 'south' | 'north') => string;
  reachNever: (lat: string, side: 'south' | 'north') => string;
  circumpolarNote: string;
  risesLabel: string;
  highestLabel: string;
  setsLabel: string;
  bestDarkLabel: string;
  notInDark: (month: string) => string;
  noDark: string;
  centreNote: string;
  hopOwn: (star: string, mag: string) => string;
  hopFrom: (star: string, deg: string, fists: string) => string;
  hopTonight: (time: string, star: string, deg: number, dir: string, rel: Relative) => string;
}

const en: ConstellationMessages = {
  base: '/constellations',
  home: 'Home',
  crumb: 'Constellations',
  title: (_n, l) => `${l} constellation: how to find it and its brightest stars`,
  titleShort: (n) => `${n} constellation: how to find it`,
  description: (n, l, m, star, mag) =>
    `${l} constellation${n !== l ? `, the ${n}` : ''}: where it is tonight, how to find it and its stars. Best on ${m} evenings; ${star ? `brightest star ${star}, magnitude ${mag}` : mag ? `brightest star magnitude ${mag}` : 'no star brighter than magnitude 5'}.`,
  heading: (n, l) => `${l}${n !== l ? `, the ${n}` : ''}`,
  lede: 'Where to find it in the sky, when it is best placed, and its brightest stars.',
  chartLabel: (n) => `Star pattern of ${n}, with north up.`,
  glance: 'At a glance',
  abbreviation: 'Abbreviation',
  latinName: 'IAU name',
  bestMonth: 'Best evening month',
  visibleFrom: 'Fully visible from',
  everywhere: 'everywhere on Earth',
  latRange: (a, b) => `${a} to ${b}`,
  position: 'Position (centre)',
  stars: 'Stars to magnitude 5',
  brightest: 'Brightest named stars',
  magnitude: (m) => `magnitude ${m}`,
  findingHeading: 'Finding it',
  finding: (m, w) =>
    `It is best seen on ${m} evenings, when it is highest in the sky around 9 pm${w === 'north' ? ', high in the north for northern observers' : w === 'south' ? ', low in the south or out of sight from much of the northern hemisphere' : ''}. It rises about four minutes earlier each night, so a month later it is in the same place two hours earlier. Use the`,
  chartLink: 'star chart',
  findingEnd: 'to see exactly where it is from your location tonight.',
  others: 'Other constellations',
  allLink: 'All 88 constellations',
  credit:
    'Stars to magnitude 5 and stick figures from d3-celestial (BSD-3); boundaries from the IAU via astronomy-engine. Chart is a simple projection with north up and east to the left, as in the sky. Sizes and neighbours are worked out from those boundaries. Deep-sky objects: OpenNGC (CC BY-SA 4.0) and the Caldwell catalogue. Rise, set and heights are computed for your place with astronomy-engine.',
  n: 'N',
  s: 'S',
  listTitle: 'All 88 constellations: when and where to see each one',
  listDescription: 'Every IAU constellation with its brightest stars, the best month to see it in the evening and how far north or south it can be seen.',
  listHeading: 'The 88 constellations',
  listLede:
    'Every constellation recognized by the International Astronomical Union: what it is called, its brightest stars, the best month to see it in the evening and how far north or south you can see it from.',
  show: 'Show',
  filters: { all: 'All 88', north: 'Seen from mid-northern latitudes', south: 'Southern sky', zodiac: 'Along the Sun’s path (zodiac)' },
  bestIn: (m) => `Best in ${m} evenings`,
  brightestStar: (s) => `; brightest star ${s}`,
  whatHeading: 'What a constellation is',
  what: 'A constellation is an area of the sky, not just a star pattern. In 1922 the International Astronomical Union settled on 88, and in 1930 drew official borders so every point in the sky belongs to exactly one. Many come from ancient Greek and Babylonian star lore; the far-southern ones were named by European navigators and astronomers in the 1500s to 1700s. The stars in a constellation are usually at very different distances from us.',
  seeTonight: 'See tonight’s sky on the',
  brightestStarsLink: 'the brightest stars',
  and: 'and the stars themselves on',
  listCredit: 'Star and line data: d3-celestial (BSD-3), stars to magnitude 5. Boundaries from the IAU, via astronomy-engine.',
  inEnglish: '',
  tonightHeading: (p) => `Up tonight from ${p}`,
  tonightLede: (w, now) => (now ? `Constellations at least 20° above the horizon right now (${w}), highest first.` : `Constellations at least 20° above the horizon at ${w}, about an hour and a half after sunset, highest first.`),
  height: (d, dir) => `${d}° up in the ${dir}`,
  sets: (t) => `sets ${t}`,
  neverSets: 'never sets from here',
  overhead: 'almost overhead',
  tonightNone: 'No constellation centre is 20° up at that time from here.',
  dirs: { N: 'north', NE: 'north-east', E: 'east', SE: 'south-east', S: 'south', SW: 'south-west', W: 'west', NW: 'north-west' },
  tonightNote: 'Heights and directions are for the middle of each constellation; big ones such as Hydra or Eridanus spread far either side.',
  areaLabel: 'Size',
  areaValue: (sq, r) =>
    `${sq} square degrees, ${r === 1 ? 'the largest' : r === 88 ? 'the smallest' : `the ${r}${r % 10 === 1 && r !== 11 ? 'st' : r % 10 === 2 && r !== 12 ? 'nd' : r % 10 === 3 && r !== 13 ? 'rd' : 'th'} largest`} of the 88`,
  bordering: 'Bordering constellations',
  originLabel: 'Origin',
  storyHeading: 'The story behind the name',
  origins: {
    ptolemy: 'One of the 48 constellations in Ptolemy’s Almagest (2nd century AD), which drew on older Greek and Babylonian star lore.',
    argo: 'Once part of Argo Navis, the ship of the Argonauts in Ptolemy’s list; Nicolas-Louis de Lacaille split that huge figure into Carina, Puppis and Vela in the 1750s.',
    navigators:
      'Drawn from the observations of the Dutch navigators Pieter Dirkszoon Keyser and Frederick de Houtman on voyages to the East Indies in 1595–97, and first shown on a globe by Petrus Plancius.',
    plancius: 'Added by the Dutch astronomer and mapmaker Petrus Plancius, between 1592 and 1613.',
    hevelius: 'Added by Johannes Hevelius in his star atlas of 1690, to fill a gap between older constellations.',
    lacaille:
      'Added by Nicolas-Louis de Lacaille, who mapped the southern sky from the Cape of Good Hope in 1751–52 and named most of his new constellations after instruments of science and the arts.',
    crux: 'Its stars belonged to Centaurus in Ptolemy’s time; European navigators made the cross famous, and it became a constellation of its own around 1600.',
    coma: 'Its stars were known in antiquity as the hair of Queen Berenice of Egypt, at the tail of Leo; it became a constellation of its own in the 16th century, confirmed by Tycho Brahe.',
  },
  colStar: 'Star',
  colMag: 'Magnitude',
  colColour: 'Colour',
  colDistance: 'Distance',
  colours: { blueWhite: 'blue-white', white: 'white', yellowWhite: 'yellow-white', yellow: 'yellow', orange: 'orange', redOrange: 'red-orange' },
  lightYears: (n, about) => `${about ? 'about ' : ''}${n} light years`,
  starsCaption: (n) => `Brightest named stars of ${n}: magnitude, colour and distance`,
  starsNote: 'Smaller magnitudes are brighter; each step is about 2.5 times fainter. Distances are rounded from Hipparcos and Gaia measurements.',
  noNamed: (mag, count) =>
    mag === null
      ? 'None of its stars is brighter than magnitude 5, so you need a dark sky away from towns to see any of it.'
      : `None of its stars has a traditional name in our catalogue. The brightest shines at magnitude ${mag}, and ${count === 1 ? 'only one star is' : `${count} stars are`} brighter than magnitude 5.`,
  dsoHeading: 'Deep-sky objects',
  dsoLede: 'Star clusters, nebulae and galaxies in it from the Messier list and other well-known showpieces, brightest first.',
  dsoCaption: (n) => `Deep-sky objects in ${n}`,
  colObject: 'Object',
  colType: 'Type',
  colNeed: 'To see it',
  dsoTypes: {
    galaxy: 'Galaxy',
    globular: 'Globular cluster',
    open: 'Open cluster',
    nebula: 'Nebula',
    planetary: 'Planetary nebula',
    supernova: 'Supernova remnant',
    starCloud: 'Star cloud',
    doubleStar: 'Double star',
    clusterNebula: 'Cluster and nebula',
    asterism: 'Asterism',
    darkNebula: 'Dark nebula',
  },
  gear: { eyes: 'Naked eye, dark sky', binoculars: 'Binoculars', telescope: 'Telescope' },
  dsoMore: 'Which deep-sky objects are up tonight',
  hereHeading: (p) => `Tonight from ${p}`,
  reachWhole: 'All of it rises above the horizon from here.',
  reachPart: (h) => `Only part of it rises from here: its ${h === 'south' ? 'southernmost' : 'northernmost'} stars stay below the horizon.`,
  reachNever: (lat, side) => `None of it rises from here. It can be seen from ${side} of ${lat}.`,
  circumpolarNote: 'It never sets from here: it circles the pole all night.',
  risesLabel: 'Rises',
  highestLabel: 'Highest',
  setsLabel: 'Sets',
  bestDarkLabel: 'Best in the dark',
  notInDark: (m) => `Not tonight: it is above the horizon only in daylight or twilight. It is best on ${m} evenings.`,
  noDark: 'The sky does not get properly dark here tonight (the Sun stays less than 12° below the horizon).',
  centreNote: 'Times are for the middle of the constellation; big ones take an hour or more to rise or set completely.',
  hopOwn: (s, mag) => `Start from ${s}, its brightest star (magnitude ${mag}); the rest of the pattern is around it.`,
  hopFrom: (s, deg, fists) =>
    `Its middle is about ${deg}° from ${s}, the nearest of the bright stars: about ${fists} ${fists === '1' ? 'fist' : 'fists'} at arm’s length (a fist held out covers about 10°).`,
  hopTonight: (t, s, deg, dir, rel) =>
    `At ${t} tonight ${s} is ${deg}° up in the ${dir}; the constellation is ${{ above: 'above', upperRight: 'up and to the right of', right: 'to the right of', lowerRight: 'down and to the right of', below: 'below', lowerLeft: 'down and to the left of', left: 'to the left of', upperLeft: 'up and to the left of' }[rel]} it.`,
};

const es: ConstellationMessages = {
  base: '/es/constelaciones',
  home: 'Inicio',
  crumb: 'Constelaciones',
  title: (n) => `${n}: cómo encontrar la constelación y sus estrellas`,
  titleShort: (n) => `${n}: cómo encontrar la constelación`,
  description: (n, l, m, star, mag) =>
    `${n}${n !== l ? ` (${l})` : ''}: dónde está esta noche, cómo encontrarla y sus estrellas. Mejor en las noches de ${m}; ${star ? `estrella más brillante: ${star}, magnitud ${mag}` : mag ? `su estrella más brillante tiene magnitud ${mag}` : 'ninguna estrella supera la magnitud 5'}.`,
  heading: (n, l) => (n === l ? `${n}, la constelación` : `${n} (${l})`),
  lede: 'Dónde encontrarla en el cielo, cuándo se ve mejor y sus estrellas más brillantes.',
  chartLabel: (n) => `${n}: dibujo de sus estrellas, con el norte arriba.`,
  glance: 'En resumen',
  abbreviation: 'Abreviatura',
  latinName: 'Nombre oficial (UAI)',
  bestMonth: 'Mejor mes, por la noche',
  visibleFrom: 'Visible entera desde',
  everywhere: 'todo el planeta',
  latRange: (a, b) => `${a} hasta ${b}`,
  position: 'Posición (centro)',
  stars: 'Estrellas hasta magnitud 5',
  brightest: 'Estrellas con nombre más brillantes',
  magnitude: (m) => `magnitud ${m}`,
  findingHeading: 'Cómo encontrarla',
  finding: (m, w) =>
    `La constelación se ve mejor en las noches de ${m}, cuando está más alta en el cielo hacia las 21:00${w === 'north' ? ', alta hacia el norte para quien observa desde el hemisferio norte' : w === 'south' ? ', baja hacia el sur o fuera de la vista en gran parte del hemisferio norte' : ''}. Sale unos cuatro minutos antes cada noche, así que un mes después está en el mismo sitio dos horas antes. Usa el`,
  chartLink: 'mapa del cielo',
  findingEnd: 'para ver exactamente dónde está esta noche desde tu ubicación.',
  others: 'Otras constelaciones',
  allLink: 'Las 88 constelaciones',
  credit:
    'Estrellas hasta magnitud 5 y figuras de d3-celestial (BSD-3); límites de la UAI vía astronomy-engine. El mapa es una proyección sencilla con el norte arriba y el este a la izquierda, como en el cielo. Tamaños y vecinas se calculan a partir de esos límites. Objetos de cielo profundo: OpenNGC (CC BY-SA 4.0) y el catálogo Caldwell. Salida, puesta y alturas se calculan para tu lugar con astronomy-engine.',
  n: 'N',
  s: 'S',
  listTitle: 'Las 88 constelaciones: cuándo y dónde ver cada una',
  listDescription: 'Todas las constelaciones de la UAI con sus estrellas más brillantes, el mejor mes para verlas de noche y desde qué latitudes se ven.',
  listHeading: 'Las 88 constelaciones',
  listLede:
    'Todas las constelaciones reconocidas por la Unión Astronómica Internacional: cómo se llaman, sus estrellas más brillantes, el mejor mes para verlas por la noche y hasta qué latitud se ven.',
  show: 'Mostrar',
  filters: { all: 'Las 88', north: 'Visibles en latitudes medias del norte', south: 'Cielo austral', zodiac: 'En el camino del Sol (zodiaco)' },
  bestIn: (m) => `Mejor en las noches de ${m}`,
  brightestStar: (s) => `; estrella más brillante: ${s}`,
  whatHeading: 'Qué es una constelación',
  what: 'Una constelación es una zona del cielo, no solo un dibujo de estrellas. En 1922 la Unión Astronómica Internacional fijó 88, y en 1930 trazó límites oficiales para que cada punto del cielo pertenezca a una sola. Muchas vienen de la tradición griega y babilónica; las del extremo sur las nombraron navegantes y astrónomos europeos entre los siglos XVI y XVIII. Las estrellas de una constelación suelen estar a distancias muy diferentes de nosotros.',
  seeTonight: 'Mira el cielo de esta noche en el',
  brightestStarsLink: 'las estrellas más brillantes',
  and: 'y las estrellas en sí en',
  listCredit: 'Datos de estrellas y figuras: d3-celestial (BSD-3), estrellas hasta magnitud 5. Límites de la UAI, vía astronomy-engine.',
  inEnglish: ' (en inglés)',
  tonightHeading: (p) => `Visibles esta noche desde ${p}`,
  tonightLede: (w, now) => (now ? `Constelaciones a 20° o más sobre el horizonte ahora mismo (${w}), de la más alta a la más baja.` : `Constelaciones a 20° o más sobre el horizonte a las ${w}, una hora y media después de la puesta de sol, de la más alta a la más baja.`),
  height: (d, dir) => `a ${d}° de altura, hacia el ${dir}`,
  sets: (t) => `se pone a las ${t}`,
  neverSets: 'no se pone nunca desde aquí',
  overhead: 'casi en el cenit',
  tonightNone: 'A esa hora ningún centro de constelación está a 20° de altura desde aquí.',
  dirs: { N: 'norte', NE: 'noreste', E: 'este', SE: 'sureste', S: 'sur', SW: 'suroeste', W: 'oeste', NW: 'noroeste' },
  tonightNote: 'Alturas y direcciones del centro de cada constelación; las grandes, como Hidra o Erídano, se extienden mucho a ambos lados.',
  areaLabel: 'Tamaño',
  areaValue: (sq, r) => `${sq} grados cuadrados (${r === 1 ? 'la más grande de las 88' : r === 88 ? 'la más pequeña de las 88' : `puesto ${r} de 88 por tamaño`})`,
  bordering: 'Constelaciones vecinas',
  originLabel: 'Origen',
  storyHeading: 'La historia detrás del nombre',
  origins: {
    ptolemy: 'Una de las 48 constelaciones del Almagesto de Ptolomeo (siglo II), que recoge tradiciones griegas y babilónicas más antiguas.',
    argo: 'Formaba parte de Argo Navis, la nave de los argonautas en la lista de Ptolomeo; Nicolas-Louis de Lacaille dividió esa enorme figura en Carina, Puppis y Vela en la década de 1750.',
    navigators:
      'Viene de las observaciones de los navegantes neerlandeses Pieter Dirkszoon Keyser y Frederick de Houtman en sus viajes a las Indias Orientales (1595–1597); Petrus Plancius la dibujó por primera vez en un globo celeste.',
    plancius: 'La añadió el astrónomo y cartógrafo neerlandés Petrus Plancius, entre 1592 y 1613.',
    hevelius: 'La añadió Johannes Hevelius en su atlas estelar de 1690, para llenar un hueco entre constelaciones más antiguas.',
    lacaille:
      'La añadió Nicolas-Louis de Lacaille, que cartografió el cielo austral desde el cabo de Buena Esperanza en 1751–1752 y dio a casi todas sus constelaciones nuevas nombres de instrumentos de la ciencia y las artes.',
    crux: 'En tiempos de Ptolomeo sus estrellas formaban parte del Centauro; los navegantes europeos hicieron famosa la cruz, y se convirtió en constelación propia hacia 1600.',
    coma: 'En la Antigüedad sus estrellas eran la cabellera de la reina Berenice de Egipto, en la cola de Leo; se convirtió en constelación propia en el siglo XVI, y Tycho Brahe la confirmó.',
  },
  colStar: 'Estrella',
  colMag: 'Magnitud',
  colColour: 'Color',
  colDistance: 'Distancia',
  colours: { blueWhite: 'blanca azulada', white: 'blanca', yellowWhite: 'blanca amarillenta', yellow: 'amarilla', orange: 'naranja', redOrange: 'roja anaranjada' },
  lightYears: (n, about) => `${about ? 'unos ' : ''}${n} años luz`,
  starsCaption: (n) => `Estrellas con nombre más brillantes de ${n}: magnitud, color y distancia`,
  starsNote: 'Cuanto menor es la magnitud, más brilla la estrella; cada paso es unas 2,5 veces más débil. Distancias redondeadas de las mediciones de Hipparcos y Gaia.',
  noNamed: (mag, count) =>
    mag === null
      ? 'Ninguna de sus estrellas es más brillante que la magnitud 5: hace falta un cielo oscuro, lejos de las ciudades, para ver alguna.'
      : `Ninguna de sus estrellas tiene un nombre tradicional en nuestro catálogo. La más brillante tiene magnitud ${mag}, y ${count === 1 ? 'solo una estrella es más brillante' : `${count} estrellas son más brillantes`} que la magnitud 5.`,
  dsoHeading: 'Objetos de cielo profundo',
  dsoLede: 'Cúmulos, nebulosas y galaxias de la lista de Messier y otros objetos conocidos que están en ella, del más brillante al más débil.',
  dsoCaption: (n) => `Objetos de cielo profundo en ${n}`,
  colObject: 'Objeto',
  colType: 'Tipo',
  colNeed: 'Para verlo',
  dsoTypes: {
    galaxy: 'Galaxia',
    globular: 'Cúmulo globular',
    open: 'Cúmulo abierto',
    nebula: 'Nebulosa',
    planetary: 'Nebulosa planetaria',
    supernova: 'Resto de supernova',
    starCloud: 'Nube estelar',
    doubleStar: 'Estrella doble',
    clusterNebula: 'Cúmulo y nebulosa',
    asterism: 'Asterismo',
    darkNebula: 'Nebulosa oscura',
  },
  gear: { eyes: 'A simple vista, cielo oscuro', binoculars: 'Prismáticos', telescope: 'Telescopio' },
  dsoMore: 'Qué objetos de cielo profundo se ven esta noche',
  hereHeading: (p) => `Esta noche desde ${p}`,
  reachWhole: 'Desde aquí sale entera sobre el horizonte.',
  reachPart: (h) => `Desde aquí solo sale una parte: sus estrellas más ${h === 'south' ? 'australes' : 'boreales'} se quedan bajo el horizonte.`,
  reachNever: (lat, side) => `Desde aquí no sale nunca; se ve al ${side === 'south' ? 'sur' : 'norte'} de ${lat}.`,
  circumpolarNote: 'Desde aquí no se pone nunca: gira alrededor del polo toda la noche.',
  risesLabel: 'Sale',
  highestLabel: 'Punto más alto',
  setsLabel: 'Se pone',
  bestDarkLabel: 'Mejor momento de noche',
  notInDark: (m) => `Esta noche no: solo está sobre el horizonte de día o en el crepúsculo. Se ve mejor en las noches de ${m}.`,
  noDark: 'Esta noche el cielo no llega a oscurecer del todo aquí (el Sol no baja más de 12° bajo el horizonte).',
  centreNote: 'Horas para el centro de la constelación; las grandes tardan una hora o más en salir o ponerse del todo.',
  hopOwn: (s, mag) => `Empieza por ${s}, su estrella más brillante (magnitud ${mag}); el resto de la figura está a su alrededor.`,
  hopFrom: (s, deg, fists) =>
    `Su centro está a unos ${deg}° de ${s}, la más cercana de las estrellas brillantes: unos ${fists} ${fists === '1' ? 'puño' : 'puños'} con el brazo estirado (un puño cubre unos 10°).`,
  hopTonight: (t, s, deg, dir, rel) =>
    `Esta noche a las ${t}, ${s} está a ${deg}° de altura hacia el ${dir}; la constelación queda ${{ above: 'encima', upperRight: 'arriba a la derecha', right: 'a la derecha', lowerRight: 'abajo a la derecha', below: 'debajo', lowerLeft: 'abajo a la izquierda', left: 'a la izquierda', upperLeft: 'arriba a la izquierda' }[rel]} de ella.`,
};

const pt: ConstellationMessages = {
  base: '/pt/constelacoes',
  home: 'Início',
  crumb: 'Constelações',
  title: (n) => `${n}: como encontrar a constelação e suas estrelas`,
  titleShort: (n) => `${n}: como encontrar a constelação`,
  description: (n, l, m, star, mag) =>
    `${n}${n !== l ? ` (${l})` : ''}: onde está hoje à noite, como encontrar a constelação e suas estrelas. Melhor nas noites de ${m}; ${star ? `estrela mais brilhante: ${star}, magnitude ${mag}` : mag ? `a estrela mais brilhante tem magnitude ${mag}` : 'nenhuma estrela passa da magnitude 5'}.`,
  heading: (n, l) => (n === l ? `${n}, a constelação` : `${n} (${l})`),
  lede: 'Onde encontrá-la no céu, quando ela fica melhor posicionada e suas estrelas mais brilhantes.',
  chartLabel: (n) => `${n}: desenho das estrelas, com o norte para cima.`,
  glance: 'Resumo',
  abbreviation: 'Abreviação',
  latinName: 'Nome oficial (UAI)',
  bestMonth: 'Melhor mês, à noite',
  visibleFrom: 'Visível por inteiro de',
  everywhere: 'qualquer lugar da Terra',
  latRange: (a, b) => `${a} a ${b}`,
  position: 'Posição (centro)',
  stars: 'Estrelas até magnitude 5',
  brightest: 'Estrelas com nome mais brilhantes',
  magnitude: (m) => `magnitude ${m}`,
  findingHeading: 'Como encontrá-la',
  finding: (m, w) =>
    `A constelação fica melhor nas noites de ${m}, quando está no ponto mais alto do céu por volta das 21h${w === 'north' ? ', alta no norte para quem observa do Hemisfério Norte' : w === 'south' ? ', baixa no sul ou fora de vista em boa parte do Hemisfério Norte' : ''}. Ela nasce uns quatro minutos mais cedo a cada noite, então um mês depois está no mesmo lugar duas horas antes. Use o`,
  chartLink: 'mapa do céu',
  findingEnd: 'para ver exatamente onde ela está hoje à noite de onde você está.',
  others: 'Outras constelações',
  allLink: 'As 88 constelações',
  credit:
    'Estrelas até magnitude 5 e figuras do d3-celestial (BSD-3); limites da UAI via astronomy-engine. O mapa é uma projeção simples com o norte para cima e o leste à esquerda, como no céu. Tamanhos e vizinhas são calculados a partir desses limites. Objetos de céu profundo: OpenNGC (CC BY-SA 4.0) e o catálogo Caldwell. Nascer, ocaso e alturas são calculados para o seu lugar com astronomy-engine.',
  n: 'N',
  s: 'S',
  listTitle: 'As 88 constelações: quando e onde ver cada uma',
  listDescription: 'Todas as constelações da UAI com suas estrelas mais brilhantes, o melhor mês para vê-las à noite e de quais latitudes elas aparecem.',
  listHeading: 'As 88 constelações',
  listLede:
    'Todas as constelações reconhecidas pela União Astronômica Internacional: o nome, as estrelas mais brilhantes, o melhor mês para vê-las à noite e até que latitude elas aparecem.',
  show: 'Mostrar',
  filters: { all: 'Todas as 88', north: 'Vistas de latitudes médias do norte', south: 'Céu do sul', zodiac: 'No caminho do Sol (zodíaco)' },
  bestIn: (m) => `Melhor nas noites de ${m}`,
  brightestStar: (s) => `; estrela mais brilhante: ${s}`,
  whatHeading: 'O que é uma constelação',
  what: 'Uma constelação é uma região do céu, não apenas um desenho de estrelas. Em 1922 a União Astronômica Internacional fixou 88, e em 1930 traçou limites oficiais para que cada ponto do céu pertença a uma só. Muitas vêm da tradição grega e babilônica; as do extremo sul foram nomeadas por navegadores e astrônomos europeus entre os séculos XVI e XVIII. As estrelas de uma constelação costumam estar a distâncias muito diferentes de nós.',
  seeTonight: 'Veja o céu desta noite no',
  brightestStarsLink: 'as estrelas mais brilhantes',
  and: 'e as próprias estrelas em',
  listCredit: 'Dados de estrelas e figuras: d3-celestial (BSD-3), estrelas até magnitude 5. Limites da UAI, via astronomy-engine.',
  inEnglish: ' (em inglês)',
  tonightHeading: (p) => `Visíveis esta noite em ${p}`,
  tonightLede: (w, now) => (now ? `Constelações a 20° ou mais acima do horizonte agora (${w}), da mais alta para a mais baixa.` : `Constelações a 20° ou mais acima do horizonte às ${w}, cerca de uma hora e meia após o pôr do sol, da mais alta para a mais baixa.`),
  height: (d, dir) => `a ${d}° de altura, a ${dir}`,
  sets: (t) => `se põe às ${t}`,
  neverSets: 'nunca se põe daqui',
  overhead: 'quase no zênite',
  tonightNone: 'Nesse horário, nenhum centro de constelação está a 20° de altura daqui.',
  dirs: { N: 'norte', NE: 'nordeste', E: 'leste', SE: 'sudeste', S: 'sul', SW: 'sudoeste', W: 'oeste', NW: 'noroeste' },
  tonightNote: 'Alturas e direções do centro de cada constelação; as grandes, como Hidra ou Erídano, se estendem bastante para os dois lados.',
  areaLabel: 'Tamanho',
  areaValue: (sq, r) => `${sq} graus quadrados (${r === 1 ? 'a maior das 88' : r === 88 ? 'a menor das 88' : `posição ${r} de 88 em tamanho`})`,
  bordering: 'Constelações vizinhas',
  originLabel: 'Origem',
  storyHeading: 'A história por trás do nome',
  origins: {
    ptolemy: 'Uma das 48 constelações do Almagesto de Ptolomeu (século II), que reúne tradições gregas e babilônicas mais antigas.',
    argo: 'Fazia parte de Argo Navis, o navio dos argonautas na lista de Ptolomeu; Nicolas-Louis de Lacaille dividiu essa figura enorme em Carina, Puppis e Vela na década de 1750.',
    navigators:
      'Vem das observações dos navegadores holandeses Pieter Dirkszoon Keyser e Frederick de Houtman nas viagens às Índias Orientais (1595–1597); Petrus Plancius a desenhou pela primeira vez num globo celeste.',
    plancius: 'Foi criada pelo astrônomo e cartógrafo holandês Petrus Plancius, entre 1592 e 1613.',
    hevelius: 'Foi criada por Johannes Hevelius no seu atlas estelar de 1690, para preencher um vazio entre constelações mais antigas.',
    lacaille:
      'Foi criada por Nicolas-Louis de Lacaille, que mapeou o céu do sul a partir do Cabo da Boa Esperança em 1751–1752 e deu à maioria das suas novas constelações nomes de instrumentos da ciência e das artes.',
    crux: 'No tempo de Ptolomeu, suas estrelas faziam parte do Centauro; os navegadores europeus tornaram a cruz famosa, e ela virou uma constelação própria por volta de 1600.',
    coma: 'Na Antiguidade, suas estrelas eram a cabeleira da rainha Berenice do Egito, na cauda de Leão; virou uma constelação própria no século XVI, confirmada por Tycho Brahe.',
  },
  colStar: 'Estrela',
  colMag: 'Magnitude',
  colColour: 'Cor',
  colDistance: 'Distância',
  colours: { blueWhite: 'branco-azulada', white: 'branca', yellowWhite: 'branco-amarelada', yellow: 'amarela', orange: 'laranja', redOrange: 'vermelho-alaranjada' },
  lightYears: (n, about) => `${about ? 'cerca de ' : ''}${n} anos-luz`,
  starsCaption: (n) => `Estrelas com nome mais brilhantes de ${n}: magnitude, cor e distância`,
  starsNote: 'Quanto menor a magnitude, mais brilhante a estrela; cada passo é cerca de 2,5 vezes mais fraco. Distâncias arredondadas das medições do Hipparcos e do Gaia.',
  noNamed: (mag, count) =>
    mag === null
      ? 'Nenhuma das estrelas dela é mais brilhante que a magnitude 5: você precisa de um céu escuro, longe das cidades, para ver alguma.'
      : `Nenhuma das estrelas dela tem nome tradicional no nosso catálogo. A mais brilhante tem magnitude ${mag}, e ${count === 1 ? 'só uma estrela é mais brilhante' : `${count} estrelas são mais brilhantes`} que a magnitude 5.`,
  dsoHeading: 'Objetos de céu profundo',
  dsoLede: 'Aglomerados, nebulosas e galáxias da lista de Messier e outros objetos conhecidos que ficam nela, do mais brilhante ao mais fraco.',
  dsoCaption: (n) => `Objetos de céu profundo em ${n}`,
  colObject: 'Objeto',
  colType: 'Tipo',
  colNeed: 'Para ver',
  dsoTypes: {
    galaxy: 'Galáxia',
    globular: 'Aglomerado globular',
    open: 'Aglomerado aberto',
    nebula: 'Nebulosa',
    planetary: 'Nebulosa planetária',
    supernova: 'Remanescente de supernova',
    starCloud: 'Nuvem estelar',
    doubleStar: 'Estrela dupla',
    clusterNebula: 'Aglomerado e nebulosa',
    asterism: 'Asterismo',
    darkNebula: 'Nebulosa escura',
  },
  gear: { eyes: 'A olho nu, céu escuro', binoculars: 'Binóculo', telescope: 'Telescópio' },
  dsoMore: 'Quais objetos de céu profundo dá para ver hoje',
  hereHeading: (p) => `Hoje à noite em ${p}`,
  reachWhole: 'Daqui ela nasce inteira acima do horizonte.',
  reachPart: (h) => `Daqui só nasce uma parte: as estrelas mais ao ${h === 'south' ? 'sul' : 'norte'} ficam abaixo do horizonte.`,
  reachNever: (lat, side) => `Daqui ela nunca nasce; é vista ao ${side === 'south' ? 'sul' : 'norte'} de ${lat}.`,
  circumpolarNote: 'Daqui ela nunca se põe: gira em torno do polo a noite toda.',
  risesLabel: 'Nasce',
  highestLabel: 'Ponto mais alto',
  setsLabel: 'Se põe',
  bestDarkLabel: 'Melhor horário no escuro',
  notInDark: (m) => `Hoje não: ela só fica acima do horizonte de dia ou no crepúsculo. Fica melhor nas noites de ${m}.`,
  noDark: 'Hoje o céu não chega a escurecer de verdade aqui (o Sol não desce mais de 12° abaixo do horizonte).',
  centreNote: 'Horários do centro da constelação; as grandes levam uma hora ou mais para nascer ou se pôr por inteiro.',
  hopOwn: (s, mag) => `Comece por ${s}, a estrela mais brilhante dela (magnitude ${mag}); o resto do desenho fica ao redor.`,
  hopFrom: (s, deg, fists) =>
    `O centro dela fica a uns ${deg}° de ${s}, a mais próxima das estrelas brilhantes: cerca de ${fists} ${fists === '1' ? 'punho' : 'punhos'} com o braço esticado (um punho cobre uns 10°).`,
  hopTonight: (t, s, deg, dir, rel) =>
    `Hoje às ${t}, ${s} está a ${deg}° de altura, a ${dir}; a constelação fica ${{ above: 'acima', upperRight: 'acima e à direita', right: 'à direita', lowerRight: 'abaixo e à direita', below: 'abaixo', lowerLeft: 'abaixo e à esquerda', left: 'à esquerda', upperLeft: 'acima e à esquerda' }[rel]} dela.`,
};

const de: ConstellationMessages = {
  base: '/de/sternbilder',
  home: 'Startseite',
  crumb: 'Sternbilder',
  title: (n) => `Sternbild ${n}: so finden Sie es, seine hellsten Sterne`,
  titleShort: (n) => `Sternbild ${n}: so finden Sie es`,
  description: (n, l, m, star, mag) =>
    `Sternbild ${n}${n !== l ? ` (${l})` : ''}: wo es heute Nacht steht, wie Sie es finden, seine Sterne. Am besten an Abenden im ${m}; ${star ? `hellster Stern: ${star}, Größe ${mag}` : mag ? `der hellste Stern hat Größe ${mag}` : 'kein Stern ist heller als Größe 5'}.`,
  heading: (n, l) => (n === l ? `Sternbild ${n}` : `Sternbild ${n} (${l})`),
  lede: 'Wo es am Himmel steht, wann es am besten zu sehen ist und welches seine hellsten Sterne sind.',
  chartLabel: (n) => `Sternmuster von ${n}, Norden oben.`,
  glance: 'Auf einen Blick',
  abbreviation: 'Abkürzung',
  latinName: 'Offizieller Name (IAU)',
  bestMonth: 'Bester Monat am Abend',
  visibleFrom: 'Ganz sichtbar von',
  everywhere: 'überall auf der Erde',
  latRange: (a, b) => `${a} bis ${b}`,
  position: 'Position (Mitte)',
  stars: 'Sterne bis Größenklasse 5',
  brightest: 'Hellste Sterne mit Namen',
  magnitude: (m) => `Größe ${m}`,
  findingHeading: 'So finden Sie es',
  finding: (m, w) =>
    `Am besten ist das Sternbild an Abenden im ${m} zu sehen, dann steht es gegen 21 Uhr am höchsten${w === 'north' ? ', für Beobachter auf der Nordhalbkugel hoch im Norden' : w === 'south' ? ', tief im Süden oder von großen Teilen der Nordhalbkugel aus gar nicht' : ''}. Es geht jede Nacht etwa vier Minuten früher auf, einen Monat später steht es also zwei Stunden früher an derselben Stelle. Mit der`,
  chartLink: 'Sternkarte',
  findingEnd: 'sehen Sie genau, wo es heute Nacht von Ihrem Standort aus steht.',
  others: 'Andere Sternbilder',
  allLink: 'Alle 88 Sternbilder',
  credit:
    'Sterne bis Größenklasse 5 und Figuren aus d3-celestial (BSD-3); Grenzen der IAU über astronomy-engine. Die Karte ist eine einfache Projektion mit Norden oben und Osten links, wie am Himmel. Größe und Nachbarn sind aus diesen Grenzen berechnet. Deep-Sky-Objekte: OpenNGC (CC BY-SA 4.0) und der Caldwell-Katalog. Auf- und Untergang und Höhen werden mit astronomy-engine für Ihren Ort berechnet.',
  n: 'N',
  s: 'S',
  listTitle: 'Alle 88 Sternbilder: wann und wo man sie sieht',
  listDescription: 'Jedes Sternbild der IAU mit seinen hellsten Sternen, dem besten Monat für den Abendhimmel und den Breiten, von denen es zu sehen ist.',
  listHeading: 'Die 88 Sternbilder',
  listLede:
    'Alle von der Internationalen Astronomischen Union anerkannten Sternbilder: ihr Name, ihre hellsten Sterne, der beste Monat für den Abendhimmel und wie weit im Norden oder Süden man sie sieht.',
  show: 'Anzeigen',
  filters: { all: 'Alle 88', north: 'Von mittleren nördlichen Breiten aus', south: 'Südhimmel', zodiac: 'Auf der Bahn der Sonne (Tierkreis)' },
  bestIn: (m) => `Am besten an Abenden im ${m}`,
  brightestStar: (s) => `; hellster Stern ${s}`,
  whatHeading: 'Was ein Sternbild ist',
  what: 'Ein Sternbild ist ein Bereich des Himmels, nicht nur ein Sternmuster. 1922 legte die Internationale Astronomische Union 88 fest und zog 1930 offizielle Grenzen, sodass jeder Punkt des Himmels zu genau einem gehört. Viele stammen aus griechischer und babylonischer Sternkunde; die ganz südlichen benannten europäische Seefahrer und Astronomen im 16. bis 18. Jahrhundert. Die Sterne eines Sternbilds sind meist sehr unterschiedlich weit von uns entfernt.',
  seeTonight: 'Den Himmel von heute Nacht zeigt die',
  brightestStarsLink: 'die hellsten Sterne',
  and: 'die Sterne selbst zeigt die Seite über',
  listCredit: 'Stern- und Liniendaten: d3-celestial (BSD-3), Sterne bis Größenklasse 5. Grenzen der IAU, über astronomy-engine.',
  inEnglish: ' (auf Englisch)',
  tonightHeading: (p) => `Heute Nacht sichtbar von ${p}`,
  tonightLede: (w, now) => (now ? `Sternbilder mindestens 20° über dem Horizont, jetzt gerade (${w}), das höchste zuerst.` : `Sternbilder mindestens 20° über dem Horizont um ${w}, etwa anderthalb Stunden nach Sonnenuntergang, das höchste zuerst.`),
  height: (d, dir) => `${d}° hoch im ${dir}`,
  sets: (t) => `geht um ${t} unter`,
  neverSets: 'geht von hier nie unter',
  overhead: 'fast im Zenit',
  tonightNone: 'Zu dieser Zeit steht von hier kein Sternbildzentrum 20° hoch.',
  dirs: { N: 'Norden', NE: 'Nordosten', E: 'Osten', SE: 'Südosten', S: 'Süden', SW: 'Südwesten', W: 'Westen', NW: 'Nordwesten' },
  tonightNote: 'Höhe und Richtung gelten für die Mitte jedes Sternbilds; große wie Wasserschlange oder Eridanus reichen weit nach beiden Seiten.',
  areaLabel: 'Größe',
  areaValue: (sq, r) => `${sq} Quadratgrad (${r === 1 ? 'das größte der 88' : r === 88 ? 'das kleinste der 88' : `Platz ${r} von 88 nach Größe`})`,
  bordering: 'Benachbarte Sternbilder',
  originLabel: 'Herkunft',
  storyHeading: 'Die Geschichte hinter dem Namen',
  origins: {
    ptolemy: 'Eines der 48 Sternbilder im Almagest des Ptolemäus (2. Jahrhundert), der ältere griechische und babylonische Überlieferungen sammelt.',
    argo: 'Früher Teil von Argo Navis, dem Schiff der Argonauten in der Liste des Ptolemäus; Nicolas-Louis de Lacaille teilte die riesige Figur in den 1750er-Jahren in Carina, Puppis und Vela.',
    navigators:
      'Geht auf Beobachtungen der niederländischen Seefahrer Pieter Dirkszoon Keyser und Frederick de Houtman auf ihren Reisen nach Ostindien (1595–1597) zurück; Petrus Plancius zeigte es zuerst auf einem Himmelsglobus.',
    plancius: 'Eingeführt vom niederländischen Astronomen und Kartografen Petrus Plancius, zwischen 1592 und 1613.',
    hevelius: 'Eingeführt von Johannes Hevelius in seinem Sternatlas von 1690, um eine Lücke zwischen älteren Sternbildern zu füllen.',
    lacaille:
      'Eingeführt von Nicolas-Louis de Lacaille, der 1751–1752 vom Kap der Guten Hoffnung aus den Südhimmel kartierte und die meisten seiner neuen Sternbilder nach Instrumenten aus Wissenschaft und Kunst benannte.',
    crux: 'Zur Zeit des Ptolemäus gehörten seine Sterne zum Zentaur; europäische Seefahrer machten das Kreuz berühmt, um 1600 wurde es ein eigenes Sternbild.',
    coma: 'In der Antike galten seine Sterne als das Haar der ägyptischen Königin Berenike am Schwanz des Löwen; im 16. Jahrhundert wurde es ein eigenes Sternbild, bestätigt von Tycho Brahe.',
  },
  colStar: 'Stern',
  colMag: 'Größe',
  colColour: 'Farbe',
  colDistance: 'Entfernung',
  colours: { blueWhite: 'bläulich weiß', white: 'weiß', yellowWhite: 'gelblich weiß', yellow: 'gelb', orange: 'orange', redOrange: 'rötlich orange' },
  lightYears: (n, about) => `${about ? 'etwa ' : ''}${n} Lichtjahre`,
  starsCaption: (n) => `Hellste Sterne mit Namen im Sternbild ${n}: Größe, Farbe und Entfernung`,
  starsNote: 'Je kleiner die Größenklasse, desto heller der Stern; jede Stufe ist etwa 2,5-mal schwächer. Entfernungen gerundet nach Messungen von Hipparcos und Gaia.',
  noNamed: (mag, count) =>
    mag === null
      ? 'Keiner seiner Sterne ist heller als Größe 5: Sie brauchen einen dunklen Himmel fern von Ortschaften, um überhaupt einen zu sehen.'
      : `Keiner seiner Sterne hat in unserem Katalog einen traditionellen Namen. Der hellste hat die Größe ${mag}, und ${count === 1 ? 'nur ein Stern ist' : `${count} Sterne sind`} heller als Größe 5.`,
  dsoHeading: 'Deep-Sky-Objekte',
  dsoLede: 'Sternhaufen, Nebel und Galaxien aus dem Messier-Katalog und andere bekannte Objekte in diesem Sternbild, das hellste zuerst.',
  dsoCaption: (n) => `Deep-Sky-Objekte im Sternbild ${n}`,
  colObject: 'Objekt',
  colType: 'Art',
  colNeed: 'Zum Beobachten',
  dsoTypes: {
    galaxy: 'Galaxie',
    globular: 'Kugelsternhaufen',
    open: 'Offener Sternhaufen',
    nebula: 'Nebel',
    planetary: 'Planetarischer Nebel',
    supernova: 'Supernova-Überrest',
    starCloud: 'Sternwolke',
    doubleStar: 'Doppelstern',
    clusterNebula: 'Sternhaufen mit Nebel',
    asterism: 'Asterismus',
    darkNebula: 'Dunkelwolke',
  },
  gear: { eyes: 'Bloßes Auge, dunkler Himmel', binoculars: 'Fernglas', telescope: 'Teleskop' },
  dsoMore: 'Welche Deep-Sky-Objekte heute Nacht zu sehen sind',
  hereHeading: (p) => `Heute Nacht von ${p} aus`,
  reachWhole: 'Von hier aus geht es ganz über dem Horizont auf.',
  reachPart: (h) => `Von hier aus geht nur ein Teil auf: die ${h === 'south' ? 'südlichsten' : 'nördlichsten'} Sterne bleiben unter dem Horizont.`,
  reachNever: (lat, side) => `Von hier aus geht es nie auf; zu sehen ist es ${side === 'south' ? 'südlich' : 'nördlich'} von ${lat}.`,
  circumpolarNote: 'Von hier aus geht es nie unter, sondern kreist die ganze Nacht um den Pol.',
  risesLabel: 'Aufgang',
  highestLabel: 'Höchster Stand',
  setsLabel: 'Untergang',
  bestDarkLabel: 'Am besten bei Dunkelheit',
  notInDark: (m) => `Heute nicht: Es steht nur am Tag oder in der Dämmerung über dem Horizont. Am besten ist es an Abenden im ${m} zu sehen.`,
  noDark: 'Heute Nacht wird es hier nicht richtig dunkel (die Sonne sinkt nicht mehr als 12° unter den Horizont).',
  centreNote: 'Zeiten gelten für die Mitte des Sternbilds; große brauchen eine Stunde oder länger, bis sie ganz auf- oder untergegangen sind.',
  hopOwn: (s, mag) => `Beginnen Sie bei ${s}, seinem hellsten Stern (Größe ${mag}); der Rest der Figur liegt darum herum.`,
  hopFrom: (s, deg, fists) =>
    `Seine Mitte liegt etwa ${deg}° von ${s} entfernt, dem nächsten der hellen Sterne: etwa ${fists} ${fists === '1' ? 'Faustbreite' : 'Faustbreiten'} bei ausgestrecktem Arm (eine Faust deckt etwa 10° ab).`,
  hopTonight: (t, s, deg, dir, rel) =>
    `Heute um ${t} steht ${s} ${deg}° hoch im ${dir}; das Sternbild liegt ${{ above: 'oberhalb', upperRight: 'rechts oberhalb', right: 'rechts', lowerRight: 'rechts unterhalb', below: 'unterhalb', lowerLeft: 'links unterhalb', left: 'links', upperLeft: 'links oberhalb' }[rel]} davon.`,
};

/** "vers le nord", but "vers l’ouest". */
const frToward = (dir: string) => (/^[aeiou]/i.test(dir) ? `vers l’${dir}` : `vers le ${dir}`);

/** "de février", "d’octobre". */
const deFr = (m: string) => (/^[aeiouéâ]/i.test(m) ? `d’${m}` : `de ${m}`);

const fr: ConstellationMessages = {
  base: '/fr/constellations',
  home: 'Accueil',
  crumb: 'Constellations',
  title: (n) => `${n} : trouver la constellation et ses étoiles`,
  titleShort: (n) => `${n} : trouver la constellation`,
  description: (n, l, m, star, mag) =>
    `${n}${n !== l ? ` (${l})` : ''} : où voir la constellation cette nuit et comment la trouver. Au mieux les soirs ${deFr(m)} ; ${star ? `étoile la plus brillante : ${star}, magnitude ${mag}` : mag ? `la plus brillante est de magnitude ${mag}` : 'aucune étoile ne dépasse la magnitude 5'}.`,
  heading: (n, l) => (n === l ? `${n}, la constellation` : `${n} (${l})`),
  lede: 'Où la trouver dans le ciel, quand elle est le mieux placée et ses étoiles les plus brillantes.',
  chartLabel: (n) => `Figure des étoiles : ${n}, nord en haut.`,
  glance: 'En bref',
  abbreviation: 'Abréviation',
  latinName: 'Nom officiel (UAI)',
  bestMonth: 'Meilleur mois, en soirée',
  visibleFrom: 'Entièrement visible de',
  everywhere: 'partout sur Terre',
  latRange: (a, b) => `${a} à ${b}`,
  position: 'Position (centre)',
  stars: 'Étoiles jusqu’à la magnitude 5',
  brightest: 'Étoiles nommées les plus brillantes',
  magnitude: (m) => `magnitude ${m}`,
  findingHeading: 'La trouver',
  finding: (m, w) =>
    `La constellation se voit le mieux les soirs ${deFr(m)}, quand elle est au plus haut dans le ciel vers 21 h${w === 'north' ? ', haut vers le nord pour les observateurs de l’hémisphère Nord' : w === 'south' ? ', bas vers le sud ou invisible depuis une grande partie de l’hémisphère Nord' : ''}. Elle se lève environ quatre minutes plus tôt chaque nuit : un mois plus tard, elle est au même endroit deux heures plus tôt. Utilisez la`,
  chartLink: 'carte du ciel',
  findingEnd: 'pour voir exactement où elle se trouve ce soir depuis chez vous.',
  others: 'Autres constellations',
  allLink: 'Les 88 constellations',
  credit:
    'Étoiles jusqu’à la magnitude 5 et figures de d3-celestial (BSD-3) ; limites de l’UAI via astronomy-engine. La carte est une projection simple, nord en haut et est à gauche, comme dans le ciel. Taille et voisines sont calculées à partir de ces limites. Objets du ciel profond : OpenNGC (CC BY-SA 4.0) et le catalogue de Caldwell. Lever, coucher et hauteurs sont calculés pour votre lieu avec astronomy-engine.',
  n: 'N',
  s: 'S',
  listTitle: 'Les 88 constellations : quand et où voir chacune',
  listDescription: 'Toutes les constellations de l’UAI avec leurs étoiles les plus brillantes, le meilleur mois pour les voir le soir et les latitudes d’où on les voit.',
  listHeading: 'Les 88 constellations',
  listLede:
    'Toutes les constellations reconnues par l’Union astronomique internationale : leur nom, leurs étoiles les plus brillantes, le meilleur mois pour les voir le soir et jusqu’à quelle latitude on les voit.',
  show: 'Afficher',
  filters: { all: 'Les 88', north: 'Visibles des latitudes moyennes nord', south: 'Ciel austral', zodiac: 'Sur le chemin du Soleil (zodiaque)' },
  bestIn: (m) => `Au mieux les soirs ${deFr(m)}`,
  brightestStar: (s) => ` ; étoile la plus brillante : ${s}`,
  whatHeading: 'Qu’est-ce qu’une constellation ?',
  what: 'Une constellation est une région du ciel, pas seulement une figure d’étoiles. En 1922, l’Union astronomique internationale en a fixé 88, et en 1930 elle a tracé des limites officielles pour que chaque point du ciel appartienne à une seule. Beaucoup viennent des traditions grecque et babylonienne ; celles de l’extrême sud ont été nommées par des navigateurs et des astronomes européens entre le XVIe et le XVIIIe siècle. Les étoiles d’une constellation sont en général à des distances très différentes de nous.',
  seeTonight: 'Le ciel de ce soir est sur la',
  brightestStarsLink: 'les étoiles les plus brillantes',
  and: 'et les étoiles elles-mêmes sur',
  listCredit: 'Données des étoiles et des figures : d3-celestial (BSD-3), étoiles jusqu’à la magnitude 5. Limites de l’UAI, via astronomy-engine.',
  inEnglish: ' (en anglais)',
  tonightHeading: (p) => `Visibles cette nuit depuis ${p}`,
  tonightLede: (w, now) => (now ? `Constellations à 20° ou plus au-dessus de l’horizon en ce moment (${w}), de la plus haute à la plus basse.` : `Constellations à 20° ou plus au-dessus de l’horizon à ${w}, environ une heure et demie après le coucher du Soleil, de la plus haute à la plus basse.`),
  height: (d, dir) => `à ${d}° de hauteur, ${frToward(dir)}`,
  sets: (t) => `se couche à ${t}`,
  neverSets: 'ne se couche jamais d’ici',
  overhead: 'presque au zénith',
  tonightNone: 'À cette heure, aucun centre de constellation n’est à 20° de hauteur d’ici.',
  dirs: { N: 'nord', NE: 'nord-est', E: 'est', SE: 'sud-est', S: 'sud', SW: 'sud-ouest', W: 'ouest', NW: 'nord-ouest' },
  tonightNote: 'Hauteurs et directions du centre de chaque constellation ; les grandes, comme l’Hydre ou l’Éridan, s’étendent loin de part et d’autre.',
  areaLabel: 'Taille',
  areaValue: (sq, r) => `${sq} degrés carrés (${r === 1 ? 'la plus grande des 88' : r === 88 ? 'la plus petite des 88' : `${r}e sur 88 par la taille`})`,
  bordering: 'Constellations voisines',
  originLabel: 'Origine',
  storyHeading: 'L’histoire derrière le nom',
  origins: {
    ptolemy: 'L’une des 48 constellations de l’Almageste de Ptolémée (IIe siècle), qui reprend des traditions grecques et babyloniennes plus anciennes.',
    argo: 'Elle faisait partie d’Argo Navis, le navire des Argonautes dans la liste de Ptolémée ; Nicolas-Louis de Lacaille a divisé cette immense figure en trois dans les années 1750 : la Carène, la Poupe et les Voiles.',
    navigators:
      'Elle vient des observations des navigateurs néerlandais Pieter Dirkszoon Keyser et Frederick de Houtman lors de leurs voyages vers les Indes orientales (1595–1597) ; Petrus Plancius l’a dessinée le premier sur un globe céleste.',
    plancius: 'Ajoutée par l’astronome et cartographe néerlandais Petrus Plancius, entre 1592 et 1613.',
    hevelius: 'Ajoutée par Johannes Hevelius dans son atlas céleste de 1690, pour combler un vide entre des constellations plus anciennes.',
    lacaille:
      'Ajoutée par Nicolas-Louis de Lacaille, qui a cartographié le ciel austral depuis le cap de Bonne-Espérance en 1751–1752 et a donné à la plupart de ses nouvelles constellations des noms d’instruments des sciences et des arts.',
    crux: 'Au temps de Ptolémée, ses étoiles faisaient partie du Centaure ; les navigateurs européens ont rendu la croix célèbre, et elle est devenue une constellation à part entière vers 1600.',
    coma: 'Dans l’Antiquité, ses étoiles étaient la chevelure de la reine Bérénice d’Égypte, au bout de la queue du Lion ; elle est devenue une constellation à part entière au XVIe siècle, confirmée par Tycho Brahe.',
  },
  colStar: 'Étoile',
  colMag: 'Magnitude',
  colColour: 'Couleur',
  colDistance: 'Distance',
  colours: { blueWhite: 'blanc bleuté', white: 'blanche', yellowWhite: 'blanc jaunâtre', yellow: 'jaune', orange: 'orange', redOrange: 'rouge orangé' },
  lightYears: (n, about) => `${about ? 'environ ' : ''}${n} années-lumière`,
  starsCaption: (n) => `Étoiles nommées les plus brillantes (${n}) : magnitude, couleur et distance`,
  starsNote: 'Plus la magnitude est petite, plus l’étoile est brillante ; chaque pas est environ 2,5 fois plus faible. Distances arrondies d’après les mesures d’Hipparcos et de Gaia.',
  noNamed: (mag, count) =>
    mag === null
      ? 'Aucune de ses étoiles n’est plus brillante que la magnitude 5 : il faut un ciel noir, loin des villes, pour en voir une.'
      : `Aucune de ses étoiles n’a de nom traditionnel dans notre catalogue. La plus brillante est de magnitude ${mag}, et ${count === 1 ? 'une seule étoile est plus brillante' : `${count} étoiles sont plus brillantes`} que la magnitude 5.`,
  dsoHeading: 'Objets du ciel profond',
  dsoLede: 'Amas, nébuleuses et galaxies du catalogue de Messier et autres objets connus qui s’y trouvent, du plus brillant au plus faible.',
  dsoCaption: (n) => `Objets du ciel profond (${n})`,
  colObject: 'Objet',
  colType: 'Type',
  colNeed: 'Pour l’observer',
  dsoTypes: {
    galaxy: 'Galaxie',
    globular: 'Amas globulaire',
    open: 'Amas ouvert',
    nebula: 'Nébuleuse',
    planetary: 'Nébuleuse planétaire',
    supernova: 'Rémanent de supernova',
    starCloud: 'Nuage d’étoiles',
    doubleStar: 'Étoile double',
    clusterNebula: 'Amas et nébuleuse',
    asterism: 'Astérisme',
    darkNebula: 'Nébuleuse obscure',
  },
  gear: { eyes: 'À l’œil nu, ciel noir', binoculars: 'Jumelles', telescope: 'Télescope' },
  dsoMore: 'Quels objets du ciel profond voir ce soir',
  hereHeading: (p) => `Cette nuit depuis ${p}`,
  reachWhole: 'D’ici, elle se lève entièrement au-dessus de l’horizon.',
  reachPart: (h) => `D’ici, seule une partie se lève : ses étoiles les plus au ${h === 'south' ? 'sud' : 'nord'} restent sous l’horizon.`,
  reachNever: (lat, side) => `D’ici, elle ne se lève jamais ; on la voit au ${side === 'south' ? 'sud' : 'nord'} de ${lat}.`,
  circumpolarNote: 'D’ici, elle ne se couche jamais : elle tourne autour du pôle toute la nuit.',
  risesLabel: 'Lever',
  highestLabel: 'Au plus haut',
  setsLabel: 'Coucher',
  bestDarkLabel: 'Meilleur moment de nuit',
  notInDark: (m) => `Pas ce soir : elle n’est levée que de jour ou au crépuscule. Elle se voit le mieux les soirs ${deFr(m)}.`,
  noDark: 'Cette nuit, le ciel ne devient pas vraiment noir ici (le Soleil ne descend pas à plus de 12° sous l’horizon).',
  centreNote: 'Heures données pour le centre de la constellation ; les grandes mettent une heure ou plus à se lever ou à se coucher entièrement.',
  hopOwn: (s, mag) => `Commencez par ${s}, son étoile la plus brillante (magnitude ${mag}) ; le reste de la figure est autour.`,
  hopFrom: (s, deg, fists) =>
    `Son centre est à environ ${deg}° ${/^[aeiouyhâéèêîôAEIOUYHÂÉÈÊÎÔ]/.test(s) ? 'd’' : 'de '}${s}, la plus proche des étoiles brillantes : environ ${fists} ${fists === '1' ? 'poing' : 'poings'} à bout de bras (un poing tendu couvre environ 10°).`,
  hopTonight: (t, s, deg, dir, rel) =>
    `Ce soir à ${t}, ${s} est à ${deg}° de hauteur ${frToward(dir)} ; la constellation se trouve ${{ above: 'au-dessus', upperRight: 'en haut à droite', right: 'à droite', lowerRight: 'en bas à droite', below: 'en dessous', lowerLeft: 'en bas à gauche', left: 'à gauche', upperLeft: 'en haut à gauche' }[rel]} de l’étoile.`,
};

export const CONSTELLATION_MESSAGES: Record<Locale, ConstellationMessages> = { en, es, pt, de, fr };
