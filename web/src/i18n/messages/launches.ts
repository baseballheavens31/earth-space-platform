/** Rocket launch schedule (/rocket-launch-schedule and twins), from Launch Library 2. */
import type { Locale } from '../locales';

type Light = 'day' | 'twilight' | 'night';

export interface LaunchesMessages {
  path: string;
  metaTitle: string;
  description: string;
  home: string;
  crumb: string;
  title: string;
  lede: string;
  loading: string;
  /** How to read the list: true without the live data, so it is in the prerendered HTML. */
  readHeading: string;
  read: string;
  error: string;
  errorText: string;
  retry: string;
  /** Freshness line for translated pages (English uses DataFreshness). */
  updated: (minutes: number) => string;
  source: string;
  stale: (hours: number) => string;
  refresh: string;
  refreshing: string;
  /** "No earlier than …": a day, or only a month when that is all that is known. */
  noEarlier: (when: string, midSentence: boolean, monthOnly: boolean) => string;
  instantWindow: string;
  window: (from: string, to: string, length: string) => string;
  hours: (h: string) => string;
  minutes: (m: number) => string;
  countdown: (ms: number) => string;
  icsTitle: (name: string) => string;
  icsNote: string;
  next: (name: string, when: string, from: string | null) => string;
  nearHeading: (place: string) => string;
  noneNear: (count: number, km: number) => string;
  someNear: (near: number, count: number, km: number) => string;
  nearLine: (when: string, km: number, mi: number, dir: string, far: boolean) => string;
  lightNote: Record<Light, string>;
  /** Compass words, keyed by lib/launchViewing's English ones. */
  compass: Record<string, string>;
  listHeading: string;
  filterLabel: string;
  all: string;
  /** Region names, keyed by lib/launchViewing's English ones (countries come from Intl). */
  regions: Record<string, string>;
  /** Launch status, keyed by Launch Library's short code. */
  status: Record<string, string>;
  /** Orbit names, keyed by Launch Library's English ones. */
  orbits: Record<string, string>;
  webcastLive: string;
  addToCalendar: string;
  twilightNote: string;
  weather: (pct: number, concerns: string | null) => string;
  attempt: (provider: string, n: number, year: number) => string;
  aboutMission: string;
  credit: string;
}

const enOrdinal = (n: number) => {
  const t = n % 100;
  return `${n}${t >= 11 && t <= 13 ? 'th' : (['th', 'st', 'nd', 'rd'][n % 10] ?? 'th')}`;
};

const en: LaunchesMessages = {
  path: '/rocket-launch-schedule',
  metaTitle: 'Rocket launches: what is going up next',
  description:
    'The next 50 rocket launches worldwide with countdowns, launch windows and calendar reminders, and which launches you can see from your place and where to look.',
  home: 'Home',
  crumb: 'Rocket launches',
  title: 'Rocket launch schedule',
  lede: 'The next 50 launches worldwide: who is flying, what they are carrying and when, with countdowns, launch windows, calendar reminders, and which launches you can see from your place and where to look.',
  loading: 'Loading the launch list…',
  readHeading: 'Reading the schedule',
  read: 'A date marked “no earlier than” is the earliest the launch provider is aiming for; dates slip often, for weather, the range or the rocket. The launch window is the span in which the rocket can lift off and still reach its orbit: a flight to a space station usually has an instantaneous window of about a second, while many satellite launches have an hour or more. Busy launch sites include Florida’s Space Coast, Vandenberg in California, China’s launch centres, Baikonur in Kazakhstan, Kourou in French Guiana and Rocket Lab’s site on New Zealand’s Mahia Peninsula.',
  error: 'The launch list is unavailable',
  errorText: '',
  retry: 'Try again',
  updated: (m) => `Updated ${m} min ago`,
  source: 'Source: Launch Library 2 by The Space Devs (copied hourly)',
  stale: (h) => `Our copy is ${h} hours old, later than planned; the source may have newer data`,
  refresh: 'Refresh',
  refreshing: 'Refreshing',
  noEarlier: (w, mid) => `${mid ? 'no' : 'No'} earlier than ${w}`,
  instantWindow: 'Instantaneous window: a delay means another day',
  window: (a, b, len) => `Window ${a} to ${b} (${len})`,
  hours: (h) => `${h} h`,
  minutes: (m) => `${m} min`,
  countdown: (ms) => {
    if (ms <= 0) return 'any moment';
    const m = Math.floor(ms / 60_000);
    const d = Math.floor(m / 1440);
    const h = Math.floor((m % 1440) / 60);
    return d > 0 ? `in ${d} d ${h} h` : h > 0 ? `in ${h} h ${m % 60} min` : `in ${m} min`;
  },
  icsTitle: (n) => `Launch: ${n}`,
  icsNote: 'Launch times often slip; check before you go.',
  next: (n, w, from) => `Next: ${n}, ${w}${from ? ` from ${from}` : ''}.`,
  nearHeading: (p) => `Launches you might see from ${p}`,
  noneNear: (c, km) =>
    `None of the next ${c} launches is from a site within ${km} km. Launches can be seen from several hundred kilometres away in clear skies, especially just before sunrise or after sunset.`,
  someNear: (n, c, km) =>
    `${n} of the next ${c} ${c === 1 ? 'launch' : 'launches'} ${n === 1 ? 'is' : 'are'} from a site within ${km} km. A rocket is easiest to spot in twilight, when its exhaust is still lit by the Sun.`,
  nearLine: (w, km, mi, dir, far) =>
    `${w}. The pad is about ${km} km (${mi} mi) to the ${dir}: look ${dir} and low; the rocket climbs into view ${far ? 'a minute or two after liftoff' : 'within seconds'}.`,
  lightNote: {
    twilight: ' Twilight launch: a glowing, spreading plume is likely if the sky is clear.',
    night: ' Night launch: a bright moving point, visible from far away.',
    day: ' Daytime launch: look for the white trail; harder to spot from far away.',
  },
  compass: {},
  listHeading: 'Coming up',
  filterLabel: 'Filter by launch region',
  all: 'All',
  regions: {},
  status: {},
  orbits: {},
  webcastLive: 'Webcast live now',
  addToCalendar: 'Add to calendar',
  twilightNote: 'Twilight launch: from far away, look for a glowing plume lit by the Sun.',
  weather: (p, c) => `Launch weather: ${p}% chance of acceptable conditions${c ? ` (concerns: ${c.replace(/\.$/, '')})` : ''}.`,
  attempt: (p, n, y) => `${p}${p.endsWith('s') ? '’' : '’s'} ${enOrdinal(n)} launch attempt of ${y}.`,
  aboutMission: 'About the mission',
  credit:
    'Launch data from [Launch Library 2 by The Space Devs](https://thespacedevs.com/llapi), copied once an hour. Launch times slip often: check the launch provider before travelling to watch. Satellites already in orbit are on [space stations](/iss-tracker).',
};

const es: LaunchesMessages = {
  path: '/es/lanzamientos-de-cohetes',
  metaTitle: 'Lanzamientos de cohetes: calendario de los próximos lanzamientos',
  description:
    'Los próximos 50 lanzamientos de cohetes del mundo con cuenta atrás, ventanas de lanzamiento y recordatorios, y cuáles puedes ver desde tu lugar y hacia dónde mirar.',
  home: 'Inicio',
  crumb: 'Lanzamientos de cohetes',
  title: 'Lanzamientos de cohetes',
  lede: 'Los próximos 50 lanzamientos del mundo: quién vuela, qué lleva y cuándo, con cuenta atrás, ventanas de lanzamiento, recordatorios para tu calendario, y qué lanzamientos puedes ver desde tu lugar y hacia dónde mirar.',
  loading: 'Cargando la lista de lanzamientos…',
  readHeading: 'Cómo leer el calendario',
  read: 'Una fecha marcada «no antes del» es la más temprana a la que apunta la empresa de lanzamiento; las fechas se retrasan a menudo por el tiempo, el campo de lanzamiento o el cohete. La ventana de lanzamiento es el intervalo en el que el cohete puede despegar y aún alcanzar su órbita: un vuelo a una estación espacial suele tener una ventana instantánea, de un segundo más o menos, mientras que muchos lanzamientos de satélites tienen una hora o más. Entre los lugares con más lanzamientos están la Costa Espacial de Florida, Vandenberg en California, los centros de lanzamiento de China, Baikonur en Kazajistán, Kourou en la Guayana Francesa y la base de Rocket Lab en la península de Mahia, en Nueva Zelanda.',
  error: 'La lista de lanzamientos no está disponible',
  errorText: 'No se pudo cargar la copia de Launch Library 2. Inténtalo de nuevo en unos momentos.',
  retry: 'Reintentar',
  updated: (m) => `Actualizado hace ${m} min`,
  source: 'Fuente: Launch Library 2, de The Space Devs (copia cada hora)',
  stale: (h) => `Nuestra copia tiene ${h} horas, más de lo previsto; puede que la fuente tenga datos más recientes`,
  refresh: 'Actualizar',
  refreshing: 'Actualizando',
  noEarlier: (w, mid, mo) => `${mid ? 'no' : 'No'} antes ${mo ? 'de' : 'del'} ${w}`,
  instantWindow: 'Ventana instantánea: un retraso significa otro día',
  window: (a, b, len) => `Ventana de ${a} a ${b} (${len})`,
  hours: (h) => `${h} h`,
  minutes: (m) => `${m} min`,
  countdown: (ms) => {
    if (ms <= 0) return 'en cualquier momento';
    const m = Math.floor(ms / 60_000);
    const d = Math.floor(m / 1440);
    const h = Math.floor((m % 1440) / 60);
    return d > 0 ? `dentro de ${d} d ${h} h` : h > 0 ? `dentro de ${h} h ${m % 60} min` : `dentro de ${m} min`;
  },
  icsTitle: (n) => `Lanzamiento: ${n}`,
  icsNote: 'Las horas de lanzamiento se retrasan a menudo; compruébalo antes de salir.',
  next: (n, w, from) => `Próximo: ${n}, ${w}${from ? `, desde ${from}` : ''}.`,
  nearHeading: (p) => `Lanzamientos que podrías ver desde ${p}`,
  noneNear: (c, km) =>
    `Ninguno de los próximos ${c} lanzamientos sale de una base a menos de ${km} km. Con el cielo despejado, un lanzamiento se ve desde varios cientos de kilómetros, sobre todo justo antes del amanecer o después del atardecer.`,
  someNear: (n, c, km) =>
    `${c === 1 ? 'El próximo lanzamiento sale' : `${n} de los próximos ${c} lanzamientos ${n === 1 ? 'sale' : 'salen'}`} de una base a menos de ${km} km. Un cohete se ve mejor en el crepúsculo, cuando el Sol todavía ilumina sus gases de escape.`,
  nearLine: (w, km, _mi, dir, far) =>
    `${w}. La plataforma está a unos ${km} km hacia el ${dir}: mira hacia el ${dir}, cerca del horizonte; el cohete aparece ${far ? 'uno o dos minutos después del despegue' : 'en pocos segundos'}.`,
  lightNote: {
    twilight: ' Lanzamiento en el crepúsculo: si el cielo está despejado, es probable ver una estela luminosa que se abre.',
    night: ' Lanzamiento de noche: un punto brillante en movimiento, visible desde muy lejos.',
    day: ' Lanzamiento de día: busca la estela blanca; desde lejos cuesta más verlo.',
  },
  compass: {
    north: 'norte',
    northeast: 'noreste',
    east: 'este',
    southeast: 'sureste',
    south: 'sur',
    southwest: 'suroeste',
    west: 'oeste',
    northwest: 'noroeste',
  },
  listHeading: 'Próximos lanzamientos',
  filterLabel: 'Filtrar por región de lanzamiento',
  all: 'Todos',
  regions: {
    Florida: 'Florida',
    California: 'California',
    Texas: 'Texas',
    Virginia: 'Virginia',
    'United States, other': 'Estados Unidos, otros',
    Other: 'Otros',
  },
  status: {
    Go: 'Confirmado',
    TBD: 'Por determinar',
    TBC: 'Por confirmar',
    Success: 'Lanzamiento con éxito',
    Failure: 'Lanzamiento fallido',
    'Partial Failure': 'Fallo parcial',
    Hold: 'En espera',
    'In Flight': 'En vuelo',
  },
  orbits: {
    'Low Earth Orbit': 'órbita baja',
    'Sun-Synchronous Orbit': 'órbita heliosíncrona',
    'Geostationary Transfer Orbit': 'órbita de transferencia geoestacionaria',
    'Geostationary Orbit': 'órbita geoestacionaria',
    'Geosynchronous Orbit': 'órbita geosíncrona',
    'Medium Earth Orbit': 'órbita media',
    'Polar Orbit': 'órbita polar',
    'Elliptical Orbit': 'órbita elíptica',
    Suborbital: 'suborbital',
    'Lunar Orbit': 'órbita lunar',
    Heliocentric: 'órbita heliocéntrica',
  },
  webcastLive: 'Transmisión en directo',
  addToCalendar: 'Añadir al calendario',
  twilightNote: 'Lanzamiento en el crepúsculo: desde lejos, busca una estela luminosa iluminada por el Sol.',
  weather: (p) => `Tiempo para el lanzamiento: ${p} % de probabilidad de condiciones aceptables.`,
  attempt: (p, n, y) => `${p}: ${n}.º intento de lanzamiento de ${y}.`,
  aboutMission: 'Sobre la misión (en inglés)',
  credit:
    'Datos de lanzamientos de [Launch Library 2, de The Space Devs](https://thespacedevs.com/llapi), copiados cada hora. Las horas de lanzamiento se retrasan a menudo: consulta a la empresa que lanza antes de desplazarte para verlo. Los satélites que ya están en órbita aparecen en [estaciones espaciales](/iss-tracker) (en inglés).',
};

const pt: LaunchesMessages = {
  path: '/pt/lancamentos-de-foguetes',
  metaTitle: 'Lançamentos de foguetes: calendário dos próximos lançamentos',
  description:
    'Os próximos 50 lançamentos de foguetes do mundo com contagem regressiva, janelas de lançamento e lembretes, e quais você pode ver do seu local e para onde olhar.',
  home: 'Início',
  crumb: 'Lançamentos de foguetes',
  title: 'Lançamentos de foguetes',
  lede: 'Os próximos 50 lançamentos do mundo: quem voa, o que leva e quando, com contagem regressiva, janelas de lançamento, lembretes para a sua agenda, e quais lançamentos você pode ver do seu local e para onde olhar.',
  loading: 'Carregando a lista de lançamentos…',
  readHeading: 'Como ler o calendário',
  read: 'Uma data marcada como “não antes de” é a mais cedo que a empresa de lançamento pretende; as datas mudam com frequência por causa do tempo, do centro de lançamento ou do foguete. A janela de lançamento é o intervalo em que o foguete pode decolar e ainda chegar à órbita: um voo para uma estação espacial costuma ter uma janela instantânea, de cerca de um segundo, enquanto muitos lançamentos de satélites têm uma hora ou mais. Entre os locais com mais lançamentos estão a Costa Espacial da Flórida, Vandenberg na Califórnia, os centros de lançamento da China, Baikonur no Cazaquistão, Kourou na Guiana Francesa e a base da Rocket Lab na península de Mahia, na Nova Zelândia.',
  error: 'A lista de lançamentos não está disponível',
  errorText: 'Não foi possível carregar a cópia do Launch Library 2. Tente de novo em instantes.',
  retry: 'Tentar de novo',
  updated: (m) => `Atualizado há ${m} min`,
  source: 'Fonte: Launch Library 2, da The Space Devs (cópia a cada hora)',
  stale: (h) => `Nossa cópia tem ${h} horas, mais que o previsto; a fonte pode ter dados mais novos`,
  refresh: 'Atualizar',
  refreshing: 'Atualizando',
  noEarlier: (w, mid) => `${mid ? 'não' : 'Não'} antes de ${w}`,
  instantWindow: 'Janela instantânea: um atraso significa outro dia',
  window: (a, b, len) => `Janela das ${a} às ${b} (${len})`,
  hours: (h) => `${h} h`,
  minutes: (m) => `${m} min`,
  countdown: (ms) => {
    if (ms <= 0) return 'a qualquer momento';
    const m = Math.floor(ms / 60_000);
    const d = Math.floor(m / 1440);
    const h = Math.floor((m % 1440) / 60);
    return d > 0 ? `em ${d} d ${h} h` : h > 0 ? `em ${h} h ${m % 60} min` : `em ${m} min`;
  },
  icsTitle: (n) => `Lançamento: ${n}`,
  icsNote: 'Os horários de lançamento costumam atrasar; confira antes de sair.',
  next: (n, w, from) => `Próximo: ${n}, ${w}${from ? `, de ${from}` : ''}.`,
  nearHeading: (p) => `Lançamentos que você pode ver daqui: ${p}`,
  noneNear: (c, km) =>
    `Nenhum dos próximos ${c} lançamentos sai de uma base a menos de ${km} km. Com céu limpo, um lançamento pode ser visto a várias centenas de quilômetros, principalmente logo antes do nascer ou depois do pôr do sol.`,
  someNear: (n, c, km) =>
    `${c === 1 ? 'O próximo lançamento sai' : `${n} dos próximos ${c} lançamentos ${n === 1 ? 'sai' : 'saem'}`} de uma base a menos de ${km} km. Um foguete é mais fácil de ver no crepúsculo, quando o Sol ainda ilumina os gases de escape.`,
  nearLine: (w, km, _mi, dir, far) =>
    `${w}. A plataforma fica a uns ${km} km, na direção ${dir}: olhe para o ${dir}, perto do horizonte; o foguete aparece ${far ? 'um ou dois minutos depois da decolagem' : 'em poucos segundos'}.`,
  lightNote: {
    twilight: ' Lançamento no crepúsculo: com céu limpo, é provável ver um rastro luminoso que se espalha.',
    night: ' Lançamento à noite: um ponto brilhante em movimento, visível de muito longe.',
    day: ' Lançamento de dia: procure o rastro branco; de longe é mais difícil de ver.',
  },
  compass: {
    north: 'norte',
    northeast: 'nordeste',
    east: 'leste',
    southeast: 'sudeste',
    south: 'sul',
    southwest: 'sudoeste',
    west: 'oeste',
    northwest: 'noroeste',
  },
  listHeading: 'Próximos lançamentos',
  filterLabel: 'Filtrar por região de lançamento',
  all: 'Todos',
  regions: {
    Florida: 'Flórida',
    California: 'Califórnia',
    Texas: 'Texas',
    Virginia: 'Virgínia',
    'United States, other': 'Estados Unidos, outros',
    Other: 'Outros',
  },
  status: {
    Go: 'Confirmado',
    TBD: 'A definir',
    TBC: 'A confirmar',
    Success: 'Lançamento bem-sucedido',
    Failure: 'Falha no lançamento',
    'Partial Failure': 'Falha parcial',
    Hold: 'Em espera',
    'In Flight': 'Em voo',
  },
  orbits: {
    'Low Earth Orbit': 'órbita baixa',
    'Sun-Synchronous Orbit': 'órbita heliossíncrona',
    'Geostationary Transfer Orbit': 'órbita de transferência geoestacionária',
    'Geostationary Orbit': 'órbita geoestacionária',
    'Geosynchronous Orbit': 'órbita geossíncrona',
    'Medium Earth Orbit': 'órbita média',
    'Polar Orbit': 'órbita polar',
    'Elliptical Orbit': 'órbita elíptica',
    Suborbital: 'suborbital',
    'Lunar Orbit': 'órbita lunar',
    Heliocentric: 'órbita heliocêntrica',
  },
  webcastLive: 'Transmissão ao vivo agora',
  addToCalendar: 'Adicionar à agenda',
  twilightNote: 'Lançamento no crepúsculo: de longe, procure um rastro luminoso iluminado pelo Sol.',
  weather: (p) => `Tempo para o lançamento: ${p}% de chance de condições aceitáveis.`,
  attempt: (p, n, y) => `${p}: ${n}ª tentativa de lançamento em ${y}.`,
  aboutMission: 'Sobre a missão (em inglês)',
  credit:
    'Dados de lançamentos do [Launch Library 2, da The Space Devs](https://thespacedevs.com/llapi), copiados a cada hora. Os horários de lançamento mudam com frequência: confira com a empresa responsável antes de se deslocar para assistir. Os satélites já em órbita estão em [estações espaciais](/iss-tracker) (em inglês).',
};

const de: LaunchesMessages = {
  path: '/de/raketenstarts',
  metaTitle: 'Raketenstarts: die nächsten Starts weltweit mit Countdown',
  description:
    'Die nächsten 50 Raketenstarts weltweit mit Countdown, Startfenster und Kalendererinnerung, und welche Starts Sie von Ihrem Ort aus sehen können.',
  home: 'Startseite',
  crumb: 'Raketenstarts',
  title: 'Raketenstarts',
  lede: 'Die nächsten 50 Starts weltweit: wer fliegt, was an Bord ist und wann, mit Countdown, Startfenster und Kalendererinnerung, und welche Starts Sie von Ihrem Ort aus sehen können und wohin Sie schauen müssen.',
  loading: 'Die Startliste wird geladen …',
  readHeading: 'So lesen Sie den Startplan',
  read: '„Frühestens“ nennt den frühesten Termin, den der Anbieter anstrebt; Termine verschieben sich oft, wegen des Wetters, des Startgeländes oder der Rakete. Das Startfenster ist die Zeitspanne, in der die Rakete abheben und ihre Umlaufbahn noch erreichen kann: Flüge zu einer Raumstation haben meist ein Sofortfenster von etwa einer Sekunde, viele Satellitenstarts dagegen eine Stunde oder mehr. Zu den meistgenutzten Startplätzen gehören Floridas Space Coast, Vandenberg in Kalifornien, Chinas Startzentren, Baikonur in Kasachstan, Kourou in Französisch-Guayana und der Startplatz von Rocket Lab auf der Mahia-Halbinsel in Neuseeland.',
  error: 'Die Startliste ist nicht verfügbar',
  errorText: 'Die Kopie von Launch Library 2 konnte nicht geladen werden. Bitte versuchen Sie es gleich noch einmal.',
  retry: 'Erneut versuchen',
  updated: (m) => `Vor ${m} Min. aktualisiert`,
  source: 'Quelle: Launch Library 2 von The Space Devs (stündlich kopiert)',
  stale: (h) => `Unsere Kopie ist ${h} Stunden alt, älter als geplant; die Quelle hat vielleicht neuere Daten`,
  refresh: 'Aktualisieren',
  refreshing: 'Wird aktualisiert',
  noEarlier: (w, mid, mo) => `${mid ? 'frühestens' : 'Frühestens'} ${mo ? 'im' : 'am'} ${w}`,
  instantWindow: 'Startfenster ohne Spielraum: Eine Verzögerung heißt ein anderer Tag',
  window: (a, b, len) => `Startfenster ${a} bis ${b} Uhr (${len})`,
  hours: (h) => `${h} Std.`,
  minutes: (m) => `${m} Min.`,
  countdown: (ms) => {
    if (ms <= 0) return 'jeden Moment';
    const m = Math.floor(ms / 60_000);
    const d = Math.floor(m / 1440);
    const h = Math.floor((m % 1440) / 60);
    return d > 0 ? `in ${d} Tg. ${h} Std.` : h > 0 ? `in ${h} Std. ${m % 60} Min.` : `in ${m} Min.`;
  },
  icsTitle: (n) => `Raketenstart: ${n}`,
  icsNote: 'Startzeiten verschieben sich oft; prüfen Sie sie, bevor Sie losfahren.',
  next: (n, w, from) => `Als Nächstes: ${n}, ${w}${from ? `, von ${from}` : ''}.`,
  nearHeading: (p) => `Starts, die Sie von ${p} aus sehen könnten`,
  noneNear: (c, km) =>
    `Keiner der nächsten ${c} Starts findet an einem Startplatz im Umkreis von ${km} km statt. Bei klarem Himmel ist ein Start noch aus mehreren hundert Kilometern zu sehen, vor allem kurz vor Sonnenaufgang oder nach Sonnenuntergang.`,
  someNear: (n, c, km) =>
    `${c === 1 ? 'Der nächste Start findet' : `${n} der nächsten ${c} Starts ${n === 1 ? 'findet' : 'finden'}`} an einem Startplatz im Umkreis von ${km} km statt. Eine Rakete ist in der Dämmerung am leichtesten zu sehen, wenn ihr Abgasstrahl noch von der Sonne beleuchtet wird.`,
  nearLine: (w, km, _mi, dir, far) =>
    `${w}. Die Startrampe liegt etwa ${km} km entfernt im ${dir}: Schauen Sie tief über den Horizont nach ${dir}; die Rakete taucht ${far ? 'ein bis zwei Minuten nach dem Abheben' : 'nach wenigen Sekunden'} auf.`,
  lightNote: {
    twilight: ' Start in der Dämmerung: Bei klarem Himmel ist wahrscheinlich eine leuchtende, sich ausbreitende Abgaswolke zu sehen.',
    night: ' Nachtstart: ein heller, wandernder Punkt, von weit her zu sehen.',
    day: ' Start bei Tag: Achten Sie auf die weiße Spur; aus der Ferne schwerer zu entdecken.',
  },
  compass: {
    north: 'Norden',
    northeast: 'Nordosten',
    east: 'Osten',
    southeast: 'Südosten',
    south: 'Süden',
    southwest: 'Südwesten',
    west: 'Westen',
    northwest: 'Nordwesten',
  },
  listHeading: 'Die nächsten Starts',
  filterLabel: 'Nach Startregion filtern',
  all: 'Alle',
  regions: {
    Florida: 'Florida',
    California: 'Kalifornien',
    Texas: 'Texas',
    Virginia: 'Virginia',
    'United States, other': 'USA, sonstige',
    Other: 'Sonstige',
  },
  status: {
    Go: 'Startbereit',
    TBD: 'Termin offen',
    TBC: 'Noch zu bestätigen',
    Success: 'Start erfolgreich',
    Failure: 'Fehlstart',
    'Partial Failure': 'Teilweise fehlgeschlagen',
    Hold: 'Angehalten',
    'In Flight': 'Im Flug',
  },
  orbits: {
    'Low Earth Orbit': 'niedrige Erdumlaufbahn',
    'Sun-Synchronous Orbit': 'sonnensynchrone Umlaufbahn',
    'Geostationary Transfer Orbit': 'geostationäre Transferbahn',
    'Geostationary Orbit': 'geostationäre Umlaufbahn',
    'Geosynchronous Orbit': 'geosynchrone Umlaufbahn',
    'Medium Earth Orbit': 'mittlere Erdumlaufbahn',
    'Polar Orbit': 'polare Umlaufbahn',
    'Elliptical Orbit': 'elliptische Umlaufbahn',
    Suborbital: 'suborbital',
    'Lunar Orbit': 'Mondumlaufbahn',
    Heliocentric: 'Sonnenumlaufbahn',
  },
  webcastLive: 'Jetzt live im Stream',
  addToCalendar: 'Zum Kalender hinzufügen',
  twilightNote: 'Start in der Dämmerung: Aus der Ferne nach einer leuchtenden, von der Sonne beschienenen Abgaswolke Ausschau halten.',
  weather: (p) => `Startwetter: ${p} % Wahrscheinlichkeit für geeignete Bedingungen.`,
  attempt: (p, n, y) => `${p}: ${n}. Startversuch im Jahr ${y}.`,
  aboutMission: 'Zur Mission (auf Englisch)',
  credit:
    'Startdaten von [Launch Library 2 von The Space Devs](https://thespacedevs.com/llapi), einmal pro Stunde kopiert. Startzeiten verschieben sich oft: Fragen Sie beim Startanbieter nach, bevor Sie zum Zuschauen anreisen. Satelliten, die schon im Orbit sind, finden Sie unter [Raumstationen](/iss-tracker) (auf Englisch).',
};

const fr: LaunchesMessages = {
  path: '/fr/lancements-de-fusees',
  metaTitle: 'Lancements de fusées : le calendrier des prochains lancements',
  description:
    'Les 50 prochains lancements de fusées dans le monde avec compte à rebours, fenêtres de tir et rappels, et ceux que vous pouvez voir de chez vous, avec où regarder.',
  home: 'Accueil',
  crumb: 'Lancements de fusées',
  title: 'Lancements de fusées',
  lede: 'Les 50 prochains lancements dans le monde : qui vole, ce qu’ils emportent et quand, avec compte à rebours, fenêtres de tir, rappels pour votre agenda, et quels lancements vous pouvez voir de chez vous et où regarder.',
  loading: 'Chargement de la liste des lancements…',
  readHeading: 'Comment lire le calendrier',
  read: 'Une date marquée « pas avant le » est la plus proche que vise l’opérateur ; les dates glissent souvent, à cause de la météo, du pas de tir ou de la fusée. La fenêtre de tir est l’intervalle pendant lequel la fusée peut décoller et atteindre encore son orbite : un vol vers une station spatiale a le plus souvent une fenêtre instantanée, d’une seconde environ, alors que beaucoup de lancements de satellites ont une heure ou plus. Parmi les sites les plus actifs : la Space Coast en Floride, Vandenberg en Californie, les centres de lancement chinois, Baïkonour au Kazakhstan, Kourou en Guyane et la base de Rocket Lab sur la péninsule de Mahia, en Nouvelle-Zélande.',
  error: 'La liste des lancements n’est pas disponible',
  errorText: 'Impossible de charger la copie de Launch Library 2. Réessayez dans quelques instants.',
  retry: 'Réessayer',
  updated: (m) => `Mis à jour il y a ${m} min`,
  source: 'Source : Launch Library 2, de The Space Devs (copie toutes les heures)',
  stale: (h) => `Notre copie date de ${h} heures, plus que prévu ; la source a peut-être des données plus récentes`,
  refresh: 'Actualiser',
  refreshing: 'Actualisation',
  noEarlier: (w, mid, mo) => `${mid ? 'pas' : 'Pas'} avant ${mo ? '' : 'le '}${w}`,
  instantWindow: 'Fenêtre instantanée : un retard signifie un autre jour',
  window: (a, b, len) => `Fenêtre de ${a} à ${b} (${len})`,
  hours: (h) => `${h} h`,
  minutes: (m) => `${m} min`,
  countdown: (ms) => {
    if (ms <= 0) return 'd’un instant à l’autre';
    const m = Math.floor(ms / 60_000);
    const d = Math.floor(m / 1440);
    const h = Math.floor((m % 1440) / 60);
    return d > 0 ? `dans ${d} j ${h} h` : h > 0 ? `dans ${h} h ${m % 60} min` : `dans ${m} min`;
  },
  icsTitle: (n) => `Lancement : ${n}`,
  icsNote: 'Les heures de lancement glissent souvent ; vérifiez avant de partir.',
  next: (n, w, from) => `Prochain : ${n}, ${w}${from ? `, depuis ${from}` : ''}.`,
  nearHeading: (p) => `Lancements visibles peut-être d’ici (${p})`,
  noneNear: (c, km) =>
    `Aucun des ${c} prochains lancements ne part d’un site à moins de ${km} km. Par ciel dégagé, un lancement se voit à plusieurs centaines de kilomètres, surtout juste avant le lever ou après le coucher du Soleil.`,
  someNear: (n, c, km) =>
    `${c === 1 ? 'Le prochain lancement part' : `${n} des ${c} prochains lancements ${n === 1 ? 'part' : 'partent'}`} d’un site à moins de ${km} km. Une fusée se repère le plus facilement au crépuscule, quand ses gaz d’échappement sont encore éclairés par le Soleil.`,
  nearLine: (w, km, _mi, dir, far) =>
    `${w}. Le pas de tir est à environ ${km} km ${/^[eo]/.test(dir) ? `à l’${dir}` : `au ${dir}`} : regardez vers ${/^[eo]/.test(dir) ? `l’${dir}` : `le ${dir}`}, bas sur l’horizon ; la fusée apparaît ${far ? 'une ou deux minutes après le décollage' : 'en quelques secondes'}.`,
  lightNote: {
    twilight: ' Lancement au crépuscule : par ciel dégagé, un panache lumineux qui s’étale est probable.',
    night: ' Lancement de nuit : un point brillant qui se déplace, visible de très loin.',
    day: ' Lancement de jour : cherchez la traînée blanche ; difficile à voir de loin.',
  },
  compass: {
    north: 'nord',
    northeast: 'nord-est',
    east: 'est',
    southeast: 'sud-est',
    south: 'sud',
    southwest: 'sud-ouest',
    west: 'ouest',
    northwest: 'nord-ouest',
  },
  listHeading: 'Prochains lancements',
  filterLabel: 'Filtrer par région de lancement',
  all: 'Tous',
  regions: {
    Florida: 'Floride',
    California: 'Californie',
    Texas: 'Texas',
    Virginia: 'Virginie',
    'United States, other': 'États-Unis, autres',
    Other: 'Autres',
  },
  status: {
    Go: 'Confirmé',
    TBD: 'À déterminer',
    TBC: 'À confirmer',
    Success: 'Lancement réussi',
    Failure: 'Échec du lancement',
    'Partial Failure': 'Échec partiel',
    Hold: 'En attente',
    'In Flight': 'En vol',
  },
  orbits: {
    'Low Earth Orbit': 'orbite basse',
    'Sun-Synchronous Orbit': 'orbite héliosynchrone',
    'Geostationary Transfer Orbit': 'orbite de transfert géostationnaire',
    'Geostationary Orbit': 'orbite géostationnaire',
    'Geosynchronous Orbit': 'orbite géosynchrone',
    'Medium Earth Orbit': 'orbite moyenne',
    'Polar Orbit': 'orbite polaire',
    'Elliptical Orbit': 'orbite elliptique',
    Suborbital: 'suborbital',
    'Lunar Orbit': 'orbite lunaire',
    Heliocentric: 'orbite héliocentrique',
  },
  webcastLive: 'Diffusion en direct',
  addToCalendar: 'Ajouter à l’agenda',
  twilightNote: 'Lancement au crépuscule : de loin, cherchez un panache lumineux éclairé par le Soleil.',
  weather: (p) => `Météo du lancement : ${p} % de chances de conditions acceptables.`,
  attempt: (p, n, y) => `${p} : ${n}e tentative de lancement en ${y}.`,
  aboutMission: 'À propos de la mission (en anglais)',
  credit:
    'Données de lancement de [Launch Library 2, de The Space Devs](https://thespacedevs.com/llapi), copiées toutes les heures. Les heures de lancement changent souvent : vérifiez auprès de l’opérateur avant de vous déplacer pour regarder. Les satellites déjà en orbite sont sur [stations spatiales](/iss-tracker) (en anglais).',
};

export const LAUNCHES_MESSAGES: Record<Locale, LaunchesMessages> = { en, es, pt, de, fr };
