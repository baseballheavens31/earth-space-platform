/** Sun path chart and solar panel angle (/sun-path and twins). */
import type { Locale } from '../locales';

export type SunDay = 'june' | 'equinox' | 'december' | 'today';

export interface SunPathMessages {
  path: string;
  metaTitle: string;
  description: string;
  home: string;
  parent: string | null;
  crumb: string;
  title: string;
  lede: string;
  days: Record<SunDay, string>;
  aria: string;
  sunNow: string;
  panelHeading: (place: string) => string;
  fixed: [before: string, after: (south: boolean) => string];
  winter: (deg: number) => string;
  summer: (deg: number) => string;
  rules: string;
  noonHeading: string;
  on21st: string;
  readingHeading: string;
  reading1: string;
  reading2: [before: string, sunLink: string, middle: string, shadowLink: string, after: string];
  credit: string;
}

const en: SunPathMessages = {
  path: '/sun-path',
  metaTitle: 'Sun path chart and solar panel angle for your location',
  description:
    'Where the Sun rises, how high it climbs and where it sets through the year at your location, with the best tilt for solar panels.',
  home: 'Home',
  parent: 'Light and rainbows',
  crumb: 'Sun path and solar panels',
  title: 'Sun path chart and solar panel angle',
  lede: 'Where the Sun rises, how high it climbs and where it sets at your location through the year, and the best tilt for solar panels facing the Sun.',
  days: { june: 'June solstice', equinox: 'Equinoxes', december: 'December solstice', today: 'Today' },
  aria: "The Sun's path across the sky at the solstices, equinoxes and today.",
  sunNow: 'Yellow dot: the Sun now',
  panelHeading: (p) => `Solar panel tilt for ${p}`,
  fixed: ['Fixed all year: about ', (s) => ` from flat, facing ${s ? 'south' : 'north'}`],
  winter: (d) => `Adjusted for winter: about ${d}°`,
  summer: (d) => `Adjusted for summer: about ${d}°`,
  rules:
    'Rules of thumb (tilt equal to latitude, ±15° by season). Shade, roof pitch and local weather matter more than a few degrees; installers use tools like NREL’s PVWatts for exact yields.',
  noonHeading: 'How high the Sun gets at noon, month by month',
  on21st: 'On the 21st of each month.',
  readingHeading: 'Reading the chart',
  reading1:
    'Each line is the Sun’s path across your sky on one day, from sunrise on the left to sunset on the right. In summer it rises well north of east (in the northern hemisphere), climbs high and sets well north of west, which is why summer days are long. In winter it stays low and short in the south.',
  reading2: [
    'Gardeners can use the chart to see which walls get winter sun; photographers to plan where the Sun will set. For today’s times see ',
    'sunrise and sunset',
    ', and for shadows the ',
    'shadow length calculator',
    '.',
  ],
  credit: 'Sun positions computed in your browser with astronomy-engine.',
};

const es: SunPathMessages = {
  path: '/es/trayectoria-del-sol',
  metaTitle: 'Trayectoria del sol e inclinación de placas solares',
  description:
    'Por dónde sale el Sol, qué altura alcanza y por dónde se pone a lo largo del año en tu lugar, con la mejor inclinación para las placas solares.',
  home: 'Inicio',
  parent: null,
  crumb: 'Trayectoria del sol',
  title: 'Trayectoria del sol e inclinación de las placas solares',
  lede: 'Por dónde sale el Sol, qué altura alcanza y por dónde se pone en tu lugar a lo largo del año, y la mejor inclinación para unas placas solares orientadas hacia él.',
  days: { june: 'Solsticio de junio', equinox: 'Equinoccios', december: 'Solsticio de diciembre', today: 'Hoy' },
  aria: 'La trayectoria del Sol en el cielo en los solsticios, los equinoccios y hoy.',
  sunNow: 'Punto amarillo: el Sol ahora',
  panelHeading: (p) => `Inclinación de las placas solares en ${p}`,
  fixed: ['Fijas todo el año: unos ', (s) => ` respecto al suelo, orientadas al ${s ? 'sur' : 'norte'}`],
  winter: (d) => `Ajustadas para el invierno: unos ${d}°`,
  summer: (d) => `Ajustadas para el verano: unos ${d}°`,
  rules:
    'Reglas prácticas (inclinación igual a la latitud, ±15° según la estación). La sombra, la pendiente del tejado y el clima local importan más que unos pocos grados; los instaladores usan herramientas como PVWatts del NREL para calcular la producción exacta.',
  noonHeading: 'Qué altura alcanza el Sol al mediodía, mes a mes',
  on21st: 'El día 21 de cada mes.',
  readingHeading: 'Cómo leer el gráfico',
  reading1:
    'Cada línea es la trayectoria del Sol en tu cielo durante un día, desde la salida a la izquierda hasta la puesta a la derecha. En verano sale bastante al norte del este (en el hemisferio norte), sube mucho y se pone bastante al norte del oeste, y por eso los días de verano son largos. En invierno se queda bajo y hace un recorrido corto por el sur.',
  reading2: [
    'Quien tiene un huerto puede ver qué paredes reciben sol en invierno, y quien hace fotos, por dónde se pondrá el Sol. Para las horas de hoy, consulta ',
    'la salida y la puesta del sol',
    ', y para las sombras, la ',
    'calculadora de la longitud de la sombra',
    '.',
  ],
  credit: 'Posiciones del Sol calculadas en tu navegador con astronomy-engine.',
};

const pt: SunPathMessages = {
  path: '/pt/trajetoria-do-sol',
  metaTitle: 'Trajetória do sol e inclinação de placas solares',
  description:
    'Onde o Sol nasce, que altura alcança e onde se põe ao longo do ano onde você está, com a melhor inclinação para placas solares.',
  home: 'Início',
  parent: null,
  crumb: 'Trajetória do sol',
  title: 'Trajetória do sol e inclinação das placas solares',
  lede: 'Onde o Sol nasce, que altura alcança e onde se põe ao longo do ano onde você está, e a melhor inclinação para placas solares voltadas para ele.',
  days: { june: 'Solstício de junho', equinox: 'Equinócios', december: 'Solstício de dezembro', today: 'Hoje' },
  aria: 'A trajetória do Sol no céu nos solstícios, nos equinócios e hoje.',
  sunNow: 'Ponto amarelo: o Sol agora',
  panelHeading: (p) => `Inclinação das placas solares: ${p}`,
  fixed: ['Fixas o ano todo: cerca de ', (s) => ` em relação ao chão, voltadas para o ${s ? 'sul' : 'norte'}`],
  winter: (d) => `Ajustadas para o inverno: cerca de ${d}°`,
  summer: (d) => `Ajustadas para o verão: cerca de ${d}°`,
  rules:
    'Regras práticas (inclinação igual à latitude, ±15° conforme a estação). Sombra, caimento do telhado e o clima local importam mais do que alguns graus; os instaladores usam ferramentas como o PVWatts, do NREL, para calcular a geração exata.',
  noonHeading: 'Que altura o Sol alcança ao meio-dia, mês a mês',
  on21st: 'No dia 21 de cada mês.',
  readingHeading: 'Como ler o gráfico',
  reading1:
    'Cada linha é a trajetória do Sol no seu céu num dia, do nascer à esquerda ao pôr à direita. No verão ele nasce bem ao norte do leste (no Hemisfério Norte), sobe muito e se põe bem ao norte do oeste, e é por isso que os dias de verão são longos. No inverno ele fica baixo e faz um caminho curto pelo sul.',
  reading2: [
    'Quem cuida de uma horta pode ver quais paredes pegam sol no inverno, e quem fotografa, onde o Sol vai se pôr. Para os horários de hoje, veja ',
    'o nascer e o pôr do sol',
    ', e para as sombras, a ',
    'calculadora do comprimento da sombra',
    '.',
  ],
  credit: 'Posições do Sol calculadas no seu navegador com astronomy-engine.',
};

const de: SunPathMessages = {
  path: '/de/sonnenverlauf',
  metaTitle: 'Sonnenverlauf und Neigungswinkel für Solarmodule',
  description:
    'Wo die Sonne an Ihrem Ort im Lauf des Jahres aufgeht, wie hoch sie steigt und wo sie untergeht, dazu der beste Neigungswinkel für Solarmodule.',
  home: 'Startseite',
  parent: null,
  crumb: 'Sonnenverlauf',
  title: 'Sonnenverlauf und Neigungswinkel für Solarmodule',
  lede: 'Wo die Sonne an Ihrem Ort im Lauf des Jahres aufgeht, wie hoch sie steigt und wo sie untergeht, und der beste Neigungswinkel für Solarmodule, die zur Sonne zeigen.',
  days: { june: 'Junisonnenwende', equinox: 'Tagundnachtgleichen', december: 'Dezembersonnenwende', today: 'Heute' },
  aria: 'Der Weg der Sonne über den Himmel zu den Sonnenwenden, den Tagundnachtgleichen und heute.',
  sunNow: 'Gelber Punkt: die Sonne jetzt',
  panelHeading: (p) => `Neigungswinkel für Solarmodule in ${p}`,
  fixed: ['Fest das ganze Jahr: etwa ', (s) => ` gegenüber der Waagerechten, nach ${s ? 'Süden' : 'Norden'} ausgerichtet`],
  winter: (d) => `Für den Winter eingestellt: etwa ${d}°`,
  summer: (d) => `Für den Sommer eingestellt: etwa ${d}°`,
  rules:
    'Faustregeln (Neigung gleich Breitengrad, ±15° je nach Jahreszeit). Schatten, Dachneigung und das örtliche Wetter zählen mehr als ein paar Grad; Installateure nutzen Werkzeuge wie PVWatts des NREL für genaue Erträge.',
  noonHeading: 'Wie hoch die Sonne mittags steht, Monat für Monat',
  on21st: 'Jeweils am 21. des Monats.',
  readingHeading: 'So lesen Sie das Diagramm',
  reading1:
    'Jede Linie ist der Weg der Sonne über Ihren Himmel an einem Tag, vom Aufgang links bis zum Untergang rechts. Im Sommer geht sie deutlich nördlich von Osten auf (auf der Nordhalbkugel), steigt hoch und geht deutlich nördlich von Westen unter, deshalb sind Sommertage lang. Im Winter bleibt sie niedrig und zieht nur kurz durch den Süden.',
  reading2: [
    'Im Garten sehen Sie damit, welche Wände im Winter Sonne bekommen; beim Fotografieren, wo die Sonne untergehen wird. Die heutigen Zeiten finden Sie unter ',
    'Sonnenaufgang und Sonnenuntergang',
    ', Schatten berechnet der ',
    'Schattenlängen-Rechner',
    '.',
  ],
  credit: 'Sonnenpositionen in Ihrem Browser berechnet mit astronomy-engine.',
};

const fr: SunPathMessages = {
  path: '/fr/course-du-soleil',
  metaTitle: 'Course du soleil et inclinaison des panneaux solaires',
  description:
    'Où le Soleil se lève, à quelle hauteur il monte et où il se couche au fil de l’année chez vous, avec la meilleure inclinaison pour des panneaux solaires.',
  home: 'Accueil',
  parent: null,
  crumb: 'Course du soleil',
  title: 'Course du soleil et inclinaison des panneaux solaires',
  lede: 'Où le Soleil se lève, à quelle hauteur il monte et où il se couche chez vous au fil de l’année, et la meilleure inclinaison pour des panneaux solaires tournés vers lui.',
  days: { june: 'Solstice de juin', equinox: 'Équinoxes', december: 'Solstice de décembre', today: 'Aujourd’hui' },
  aria: 'La course du Soleil dans le ciel aux solstices, aux équinoxes et aujourd’hui.',
  sunNow: 'Point jaune : le Soleil maintenant',
  panelHeading: (p) => `Inclinaison des panneaux solaires pour ${p}`,
  fixed: ['Fixes toute l’année : environ ', (s) => ` par rapport à l’horizontale, orientés plein ${s ? 'sud' : 'nord'}`],
  winter: (d) => `Réglés pour l’hiver : environ ${d}°`,
  summer: (d) => `Réglés pour l’été : environ ${d}°`,
  rules:
    'Règles empiriques (inclinaison égale à la latitude, ±15° selon la saison). L’ombre, la pente du toit et la météo locale comptent davantage que quelques degrés ; les installateurs utilisent des outils comme PVWatts du NREL pour une production exacte.',
  noonHeading: 'La hauteur du Soleil à midi, mois par mois',
  on21st: 'Le 21 de chaque mois.',
  readingHeading: 'Lire le graphique',
  reading1:
    'Chaque ligne est la course du Soleil dans votre ciel pendant une journée, du lever à gauche au coucher à droite. En été, il se lève nettement au nord de l’est (dans l’hémisphère Nord), monte haut et se couche nettement au nord de l’ouest : c’est pourquoi les journées d’été sont longues. En hiver, il reste bas et fait un court trajet au sud.',
  reading2: [
    'Au jardin, le graphique montre quels murs reçoivent le soleil en hiver ; en photo, où le Soleil va se coucher. Pour les horaires du jour, voyez ',
    'le lever et le coucher du soleil',
    ', et pour les ombres, le ',
    'calculateur de longueur d’ombre',
    '.',
  ],
  credit: 'Positions du Soleil calculées dans votre navigateur avec astronomy-engine.',
};

export const SUN_PATH_MESSAGES: Record<Locale, SunPathMessages> = { en, es, pt, de, fr };
