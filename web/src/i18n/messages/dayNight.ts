/** Day and night world map (/day-night-map and twins). */
import type { Locale } from '../locales';
import type { Faq } from '../../lib/faqs';
import type { LightPhase } from '../../lib/dayNight';

/** live: now; past / future: a picked moment before or after now. */
export type Tense = 'live' | 'past' | 'future';

export interface DayNightMessages {
  path: string;
  metaTitle: string;
  description: string;
  pageTitle: string;
  sunCrumb: string;
  crumb: string;
  title: string;
  lede: string;
  showingNow: string;
  showing: (when: string, place: string) => string;
  date: string;
  timeIn: (place: string) => string;
  earlier: string;
  later: string;
  now: string;
  /** Before the solstice and equinox buttons; year null before the page has mounted. */
  jumpTo: (year: string | null) => string;
  /** By the English label from lib/dayNight.ts turningPoints(). */
  seasons: Record<string, string>;
  mapLabel: (utc: string, lat: string, ns: 'N' | 'S', lon: string, ew: 'E' | 'W') => string;
  caption: (place: string) => string;
  /** Summary heading: where the place is, in daylight, a twilight or darkness. */
  state: (place: string, tense: Tense, phase: LightPhase) => string;
  sunLine: (live: boolean, alt: string, above: boolean, utc: string, lat: string, north: boolean, lon: string, east: boolean) => string;
  citiesHeading: string;
  sunUp: (lit: number, of: number, live: boolean) => string;
  tableRegion: string;
  tableCaption: string;
  cols: [string, string, string, string];
  phases: Record<LightPhase, string>;
  heightNote: string;
  readHeading: string;
  read1: string;
  read2: string;
  /** [before, sunrise link, between, seasons link, after] */
  read3: [string, string, string, string, string];
  credit: string;
  faq: Faq[];
}

const en: DayNightMessages = {
  path: '/day-night-map',
  metaTitle: 'Day and night world map: where the Sun is up right now',
  description:
    'A live world map of day, twilight and night right now or at any date and time, the point where the Sun is overhead, and day or night in world cities.',
  pageTitle: 'Day and night world map: where the Sun is up right now',
  sunCrumb: 'Sunrise and sunset',
  crumb: 'Day and night map',
  title: 'Day and night world map',
  lede: 'Where on Earth it is day, twilight and night at this moment, and the point where the Sun is straight overhead, updated every minute. Pick any date and time to see it then.',
  showingNow: 'Showing now',
  showing: (w, p) => `Showing ${w} in ${p}`,
  date: 'Date',
  timeIn: (p) => `Time in ${p}`,
  earlier: '1 hour earlier',
  later: '1 hour later',
  now: 'Now',
  jumpTo: (y) => `Jump to ${y ? `${y}’s` : 'this year’s'}`,
  seasons: {},
  mapLabel: (u, la, ns, lo, ew) => `World map at ${u}. The Sun is overhead at ${la}° ${ns}, ${lo}° ${ew}.`,
  caption: (p) =>
    `Yellow dot: the Sun straight overhead. White dot: ${p}. Four shades of darkness: the lightest is civil twilight (Sun up to 6° below the horizon), then nautical (to 12°), astronomical (to 18°), and the darkest is full night. Map is equirectangular, so the far north and south are stretched.`,
  state: (p, t, ph) =>
    `${p} ${t === 'live' ? 'is' : t === 'past' ? 'was' : 'will be'} ${{ day: 'in daylight', civil: 'in civil twilight', nautical: 'in nautical twilight', astronomical: 'in astronomical twilight', night: 'in full darkness' }[ph]}`,
  sunLine: (live, alt, above, u, la, n, lo, e) =>
    `The Sun ${live ? 'is' : 'is then'} ${alt}° ${above ? 'above' : 'below'} the horizon there. ${live ? 'Right now' : 'At that moment'} (${u}) it is directly overhead at ${la}° ${n ? 'north' : 'south'}, ${lo}° ${e ? 'east' : 'west'}.`,
  citiesHeading: 'Day or night around the world',
  sunUp: (l, o, live) => `${l} of ${o} cities below have the Sun up ${live ? 'now' : 'at that moment'}.`,
  tableRegion: 'Cities table, scrolls sideways on small screens',
  tableCaption: 'Local time, light and Sun height in world cities, west to east',
  cols: ['City', 'Local time', 'Light', 'Sun height'],
  phases: { day: 'Daylight', civil: 'Civil twilight', nautical: 'Nautical twilight', astronomical: 'Astronomical twilight', night: 'Night' },
  heightNote: 'Sun height is above (or, with a minus sign, below) the horizon, with the usual allowance for the air bending light near the horizon.',
  readHeading: 'Reading the map',
  read1:
    'The edge of the shading is the terminator, the line between day and night, which sweeps west at about 1,040 mph at the equator. Its curve changes with the seasons: around the June solstice the far north gets midnight sun while Antarctica is dark, and at the equinoxes the line runs straight from pole to pole. The Sun’s overhead point drifts between the Tropic of Cancer and the Tropic of Capricorn through the year; use the solstice and equinox buttons to see it.',
  read2:
    'Twilight is the band beside the terminator. It is narrow near the equator, where the Sun drops steeply, and wide near the poles, where it slides along the horizon; around midsummer in places like London, the Sun never gets 18° down, so astronomical twilight lasts all night.',
  read3: ['For exact times where you are see ', 'sunrise and sunset', ', and for the year’s turning points ', 'the seasons', '.'],
  credit:
    'Sun position computed in your browser with astronomy-engine. Land outlines: Natural Earth 1:110m (public domain). The lines shown are where the Sun’s centre is on the horizon, and 6°, 12° and 18° below it.',
  faq: [],
};

const es: DayNightMessages = {
  path: '/es/mapa-dia-y-noche',
  metaTitle: 'Mapa del día y la noche: dónde es de día ahora en el mundo',
  description:
    'Mapa del mundo en directo con las zonas de día, crepúsculo y noche ahora o en cualquier fecha y hora, el punto con el Sol en el cénit y la luz en grandes ciudades.',
  pageTitle: 'Mapa del día y la noche: dónde es de día ahora en el mundo',
  sunCrumb: 'Amanecer y atardecer',
  crumb: 'Mapa día y noche',
  title: 'Mapa del mundo con el día y la noche',
  lede: 'Dónde es de día, de noche o hay crepúsculo en la Tierra en este momento, y el punto en el que el Sol está justo encima, actualizado cada minuto. Elige cualquier fecha y hora para verlo entonces.',
  showingNow: 'Ahora mismo',
  showing: (w, p) => `Mostrando ${w} (hora de ${p})`,
  date: 'Fecha',
  timeIn: (p) => `Hora en ${p}`,
  earlier: '1 hora antes',
  later: '1 hora después',
  now: 'Ahora',
  jumpTo: (y) => (y ? `Equinoccios y solsticios de ${y}:` : 'Equinoccios y solsticios de este año:'),
  seasons: {
    'March equinox': 'Equinoccio de marzo',
    'June solstice': 'Solsticio de junio',
    'September equinox': 'Equinoccio de septiembre',
    'December solstice': 'Solsticio de diciembre',
  },
  mapLabel: (u, la, ns, lo, ew) => `Mapa del mundo a las ${u}. El Sol está en el cénit a ${la}° ${ns}, ${lo}° ${ew === 'E' ? 'E' : 'O'}.`,
  caption: (p) =>
    `Punto amarillo: el lugar con el Sol justo encima. Punto blanco: ${p}. Cuatro tonos de oscuridad: el más claro es el crepúsculo civil (Sol hasta 6° bajo el horizonte), luego el náutico (hasta 12°), el astronómico (hasta 18°) y el más oscuro, la noche cerrada. El mapa es equirrectangular, así que el extremo norte y el extremo sur aparecen estirados.`,
  state: (p, t, ph) => {
    const v = (live: string, past: string, fut: string) => (t === 'live' ? live : t === 'past' ? past : fut);
    if (ph === 'day') return `En ${p} ${v('es', 'era', 'será')} de día`;
    if (ph === 'night') return `En ${p} ${v('es', 'era', 'será')} noche cerrada`;
    return `En ${p} ${v('hay', 'había', 'habrá')} crepúsculo ${{ civil: 'civil', nautical: 'náutico', astronomical: 'astronómico' }[ph]}`;
  },
  sunLine: (live, alt, above, u, la, n, lo, e) =>
    `Allí el Sol ${live ? 'está' : 'estaba en ese momento'} a ${alt}° ${above ? 'sobre' : 'bajo'} el horizonte. ${live ? 'Ahora mismo' : 'En ese momento'} (${u}) está en el cénit a ${la}° ${n ? 'norte' : 'sur'}, ${lo}° ${e ? 'este' : 'oeste'}.`,
  citiesHeading: 'Día o noche en el mundo',
  sunUp: (l, o, live) => `${l} de las ${o} ciudades de la tabla tienen el Sol sobre el horizonte ${live ? 'ahora' : 'en ese momento'}.`,
  tableRegion: 'Tabla de ciudades; en pantallas pequeñas se desplaza de lado',
  tableCaption: 'Hora local, luz y altura del Sol en ciudades del mundo, de oeste a este',
  cols: ['Ciudad', 'Hora local', 'Luz', 'Altura del Sol'],
  phases: { day: 'De día', civil: 'Crepúsculo civil', nautical: 'Crepúsculo náutico', astronomical: 'Crepúsculo astronómico', night: 'Noche' },
  heightNote:
    'La altura del Sol es sobre el horizonte (o bajo él, con signo menos), con la corrección habitual por la refracción del aire cerca del horizonte.',
  readHeading: 'Cómo leer el mapa',
  read1:
    'El borde de la sombra es el terminador, la línea entre el día y la noche, que avanza hacia el oeste a unos 1670 km/h en el ecuador. Su curva cambia con las estaciones: en torno al solsticio de junio, el extremo norte tiene sol de medianoche mientras la Antártida está a oscuras, y en los equinoccios la línea va recta de polo a polo. El punto con el Sol en el cénit se desplaza durante el año entre el trópico de Cáncer y el de Capricornio; usa los botones de solsticios y equinoccios para verlo.',
  read2:
    'El crepúsculo es la franja junto al terminador. Es estrecha cerca del ecuador, donde el Sol baja casi en vertical, y ancha cerca de los polos, donde se desliza a lo largo del horizonte; en pleno verano, en lugares como Londres, el Sol nunca baja 18°, así que el crepúsculo astronómico dura toda la noche.',
  read3: ['Para las horas exactas donde estás, consulta ', 'el amanecer y el atardecer', '; para los momentos clave del año, ', 'las estaciones (en inglés)', '.'],
  credit:
    'Posición del Sol calculada en tu navegador con astronomy-engine. Contornos de tierra: Natural Earth 1:110m (dominio público). Las líneas marcan dónde el centro del Sol está en el horizonte y a 6°, 12° y 18° por debajo.',
  faq: [
    {
      q: '¿En qué partes del mundo es de día ahora?',
      a: 'El mapa sombrea la cara nocturna de la Tierra en este momento, con la franja del crepúsculo y el punto en el que el Sol está justo encima.',
    },
    {
      q: '¿Por qué la línea entre el día y la noche es curva?',
      a: 'El terminador es un círculo máximo del globo, inclinado según la estación. En un mapa plano aparece como una onda; solo en los equinoccios va recto de polo a polo.',
    },
    {
      q: '¿Puedo ver el día y la noche en otra fecha u hora?',
      a: 'Sí. Elige una fecha y una hora en la zona horaria de tu lugar, avanza de hora en hora o salta a los solsticios y equinoccios de este año; el mapa y la tabla de ciudades se actualizan.',
    },
  ],
};

const pt: DayNightMessages = {
  path: '/pt/mapa-dia-e-noite',
  metaTitle: 'Mapa dia e noite: onde é dia agora no mundo',
  description:
    'Mapa-múndi ao vivo com as regiões de dia, crepúsculo e noite agora ou em qualquer data e horário, o ponto com o Sol a pino e a luz em grandes cidades.',
  pageTitle: 'Mapa dia e noite: onde é dia agora no mundo',
  sunCrumb: 'Nascer e pôr do sol',
  crumb: 'Mapa dia e noite',
  title: 'Mapa-múndi do dia e da noite',
  lede: 'Onde é dia, noite ou crepúsculo na Terra neste momento, e o ponto onde o Sol está bem a pino, atualizado a cada minuto. Escolha qualquer data e horário para ver como era ou como vai ser.',
  showingNow: 'Agora',
  showing: (w, p) => `Mostrando ${w} (horário de ${p})`,
  date: 'Data',
  timeIn: (p) => `Horário (${p})`,
  earlier: '1 hora antes',
  later: '1 hora depois',
  now: 'Agora',
  jumpTo: (y) => (y ? `Equinócios e solstícios de ${y}:` : 'Equinócios e solstícios deste ano:'),
  seasons: {
    'March equinox': 'Equinócio de março',
    'June solstice': 'Solstício de junho',
    'September equinox': 'Equinócio de setembro',
    'December solstice': 'Solstício de dezembro',
  },
  mapLabel: (u, la, ns, lo, ew) => `Mapa-múndi às ${u}. O Sol está a pino em ${la}° ${ns}, ${lo}° ${ew === 'E' ? 'L' : 'O'}.`,
  caption: (p) =>
    `Ponto amarelo: o lugar com o Sol a pino. Ponto branco: ${p}. Quatro tons de escuridão: o mais claro é o crepúsculo civil (Sol até 6° abaixo do horizonte), depois o náutico (até 12°), o astronômico (até 18°) e o mais escuro, a noite fechada. O mapa é equirretangular, por isso o extremo norte e o extremo sul aparecem esticados.`,
  state: (p, t, ph) => {
    const v = (live: string, past: string, fut: string) => (t === 'live' ? live : t === 'past' ? past : fut);
    if (ph === 'day') return `${p}: ${v('é', 'era', 'será')} dia`;
    if (ph === 'night') return `${p}: ${v('é', 'era', 'será')} noite fechada`;
    return `${p}: ${v('é', 'era', 'será')} crepúsculo ${{ civil: 'civil', nautical: 'náutico', astronomical: 'astronômico' }[ph]}`;
  },
  sunLine: (live, alt, above, u, la, n, lo, e) =>
    `Lá o Sol ${live ? 'está' : 'estava naquele momento'} ${alt}° ${above ? 'acima' : 'abaixo'} do horizonte. ${live ? 'Agora' : 'Naquele momento'} (${u}) ele está a pino em ${la}° ${n ? 'norte' : 'sul'}, ${lo}° ${e ? 'leste' : 'oeste'}.`,
  citiesHeading: 'Dia ou noite pelo mundo',
  sunUp: (l, o, live) => `${l} das ${o} cidades da tabela estão com o Sol acima do horizonte ${live ? 'agora' : 'naquele momento'}.`,
  tableRegion: 'Tabela de cidades; em telas pequenas rola para o lado',
  tableCaption: 'Hora local, luz e altura do Sol em cidades do mundo, de oeste para leste',
  cols: ['Cidade', 'Hora local', 'Luz', 'Altura do Sol'],
  phases: { day: 'Dia', civil: 'Crepúsculo civil', nautical: 'Crepúsculo náutico', astronomical: 'Crepúsculo astronômico', night: 'Noite' },
  heightNote:
    'A altura do Sol é acima do horizonte (ou abaixo, com sinal de menos), com a correção usual pela refração do ar perto do horizonte.',
  readHeading: 'Como ler o mapa',
  read1:
    'A borda da sombra é o terminador, a linha entre o dia e a noite, que avança para o oeste a cerca de 1.670 km/h no equador. A curva muda com as estações: perto do solstício de junho, o extremo norte tem sol da meia-noite enquanto a Antártida fica no escuro, e nos equinócios a linha vai reta de polo a polo. O ponto com o Sol a pino se desloca ao longo do ano entre o trópico de Câncer e o de Capricórnio; use os botões de solstícios e equinócios para ver.',
  read2:
    'O crepúsculo é a faixa ao lado do terminador. É estreita perto do equador, onde o Sol desce quase na vertical, e larga perto dos polos, onde ele desliza ao longo do horizonte; no auge do verão, em lugares como Londres, o Sol nunca desce 18°, então o crepúsculo astronômico dura a noite toda.',
  read3: ['Para os horários exatos onde você está, veja ', 'o nascer e o pôr do sol', '; para os marcos do ano, ', 'as estações (em inglês)', '.'],
  credit:
    'Posição do Sol calculada no seu navegador com a biblioteca astronomy-engine. Contornos dos continentes: Natural Earth 1:110m (domínio público). As linhas marcam onde o centro do Sol está no horizonte e 6°, 12° e 18° abaixo dele.',
  faq: [
    {
      q: 'Em que lugares do mundo é dia agora?',
      a: 'O mapa escurece o lado noturno da Terra neste momento, com a faixa do crepúsculo e o ponto onde o Sol está a pino.',
    },
    {
      q: 'Por que a linha entre o dia e a noite é curva?',
      a: 'O terminador é um círculo máximo do globo, inclinado conforme a estação. Num mapa plano ele aparece como uma onda; só nos equinócios vai reto de polo a polo.',
    },
    {
      q: 'Dá para ver o dia e a noite em outra data ou horário?',
      a: 'Sim. Escolha uma data e um horário no fuso do seu lugar, avance de hora em hora ou pule para os solstícios e equinócios deste ano; o mapa e a tabela de cidades acompanham.',
    },
  ],
};

const de: DayNightMessages = {
  path: '/de/tag-nacht-karte',
  metaTitle: 'Tag-Nacht-Karte: Wo auf der Welt gerade die Sonne scheint',
  description:
    'Live-Weltkarte von Tag, Dämmerung und Nacht, jetzt oder zu jeder Zeit, mit dem Punkt, über dem die Sonne im Zenit steht, und Tag oder Nacht in Weltstädten.',
  pageTitle: 'Tag-Nacht-Karte: Wo auf der Welt gerade die Sonne scheint',
  sunCrumb: 'Sonnenaufgang und -untergang',
  crumb: 'Tag-Nacht-Karte',
  title: 'Tag-Nacht-Karte der Welt',
  lede: 'Wo auf der Erde in diesem Moment Tag, Dämmerung oder Nacht ist und über welchem Punkt die Sonne senkrecht steht, jede Minute aktualisiert. Wählen Sie ein beliebiges Datum und eine Uhrzeit, um die Lage dann zu sehen.',
  showingNow: 'Jetzt',
  showing: (w, p) => `Anzeige für ${w} (Ortszeit ${p})`,
  date: 'Datum',
  timeIn: (p) => `Uhrzeit (${p})`,
  earlier: '1 Stunde früher',
  later: '1 Stunde später',
  now: 'Jetzt',
  jumpTo: (y) => (y ? `Tagundnachtgleichen und Sonnenwenden ${y}:` : 'Tagundnachtgleichen und Sonnenwenden dieses Jahres:'),
  seasons: {
    'March equinox': 'März-Tagundnachtgleiche',
    'June solstice': 'Juni-Sonnenwende',
    'September equinox': 'September-Tagundnachtgleiche',
    'December solstice': 'Dezember-Sonnenwende',
  },
  mapLabel: (u, la, ns, lo, ew) => `Weltkarte um ${u}. Die Sonne steht im Zenit über ${la}° ${ns}, ${lo}° ${ew === 'E' ? 'O' : 'W'}.`,
  caption: (p) =>
    `Gelber Punkt: die Sonne steht senkrecht darüber. Weißer Punkt: ${p}. Vier Stufen der Dunkelheit: die hellste ist die bürgerliche Dämmerung (Sonne bis 6° unter dem Horizont), dann die nautische (bis 12°), die astronomische (bis 18°), und die dunkelste ist die volle Nacht. Die Karte ist eine Plattkarte, daher wirken der hohe Norden und der tiefe Süden gestreckt.`,
  state: (p, t, ph) => {
    if (ph === 'day') return `In ${p} ${t === 'live' ? 'ist es Tag' : t === 'past' ? 'war es Tag' : 'ist es dann Tag'}`;
    if (ph === 'night') return `In ${p} ${t === 'live' ? 'ist es tiefe Nacht' : t === 'past' ? 'war es tiefe Nacht' : 'ist es dann tiefe Nacht'}`;
    const d = { civil: 'bürgerliche', nautical: 'nautische', astronomical: 'astronomische' }[ph];
    return `In ${p} ${t === 'live' ? 'herrscht' : t === 'past' ? 'herrschte' : 'herrscht dann'} ${d} Dämmerung`;
  },
  sunLine: (live, alt, above, u, la, n, lo, e) =>
    `Die Sonne steht dort ${live ? '' : 'zu diesem Zeitpunkt '}${alt}° ${above ? 'über' : 'unter'} dem Horizont. ${live ? 'Gerade' : 'In diesem Moment'} (${u}) steht sie senkrecht über ${la}° ${n ? 'Nord' : 'Süd'}, ${lo}° ${e ? 'Ost' : 'West'}.`,
  citiesHeading: 'Tag oder Nacht rund um die Welt',
  sunUp: (l, o, live) => `In ${l} von ${o} Städten unten steht die Sonne ${live ? 'jetzt' : 'zu diesem Zeitpunkt'} über dem Horizont.`,
  tableRegion: 'Städtetabelle, auf kleinen Bildschirmen seitlich scrollbar',
  tableCaption: 'Ortszeit, Licht und Sonnenhöhe in Weltstädten, von West nach Ost',
  cols: ['Stadt', 'Ortszeit', 'Licht', 'Sonnenhöhe'],
  phases: { day: 'Tag', civil: 'Bürgerliche Dämmerung', nautical: 'Nautische Dämmerung', astronomical: 'Astronomische Dämmerung', night: 'Nacht' },
  heightNote:
    'Die Sonnenhöhe gilt über dem Horizont (mit Minuszeichen darunter), mit der üblichen Korrektur für die Lichtbrechung der Luft in Horizontnähe.',
  readHeading: 'So lesen Sie die Karte',
  read1:
    'Der Rand der Schattierung ist der Terminator, die Tag-Nacht-Grenze, die am Äquator mit etwa 1670 km/h nach Westen wandert. Ihre Krümmung ändert sich mit den Jahreszeiten: Um die Juni-Sonnenwende hat der hohe Norden Mitternachtssonne, während die Antarktis im Dunkeln liegt, und zu den Tagundnachtgleichen verläuft die Linie gerade von Pol zu Pol. Der Punkt, über dem die Sonne senkrecht steht, wandert im Lauf des Jahres zwischen dem nördlichen und dem südlichen Wendekreis; mit den Knöpfen für Sonnenwenden und Tagundnachtgleichen können Sie es sehen.',
  read2:
    'Die Dämmerung ist das Band neben dem Terminator. Nahe dem Äquator, wo die Sonne steil sinkt, ist es schmal, nahe den Polen, wo sie am Horizont entlanggleitet, breit. Um Mittsommer sinkt die Sonne etwa in London oder Hamburg nie 18° tief, sodass die astronomische Dämmerung die ganze Nacht dauert.',
  read3: ['Die genauen Zeiten für Ihren Ort finden Sie unter ', 'Sonnenaufgang und -untergang', ', die Wendepunkte des Jahres unter ', 'Jahreszeiten (auf Englisch)', '.'],
  credit:
    'Sonnenstand in Ihrem Browser berechnet mit astronomy-engine. Küstenlinien: Natural Earth 1:110m (gemeinfrei). Die Linien zeigen, wo der Sonnenmittelpunkt auf dem Horizont steht und 6°, 12° und 18° darunter.',
  faq: [
    {
      q: 'Wo auf der Welt ist gerade Tag?',
      a: 'Die Karte schattiert die Nachtseite der Erde in diesem Moment, mit dem Dämmerungsband und dem Punkt, über dem die Sonne senkrecht steht.',
    },
    {
      q: 'Warum ist die Tag-Nacht-Grenze gekrümmt?',
      a: 'Der Terminator ist ein Großkreis auf dem Globus, der je nach Jahreszeit geneigt ist. Auf einer flachen Karte erscheint er als Welle; nur zu den Tagundnachtgleichen verläuft er gerade von Pol zu Pol.',
    },
    {
      q: 'Kann ich Tag und Nacht für ein anderes Datum oder eine andere Uhrzeit sehen?',
      a: 'Ja. Wählen Sie ein Datum und eine Uhrzeit in der Zeitzone Ihres Ortes, gehen Sie stundenweise vor oder zurück oder springen Sie zu den Sonnenwenden und Tagundnachtgleichen dieses Jahres; Karte und Städtetabelle folgen.',
    },
  ],
};

const fr: DayNightMessages = {
  path: '/fr/carte-jour-nuit',
  metaTitle: 'Carte jour-nuit du monde : où fait-il jour en ce moment ?',
  description:
    'Carte du monde en direct du jour, du crépuscule et de la nuit, maintenant ou à toute heure, avec le point où le Soleil est au zénith et les grandes villes.',
  pageTitle: 'Carte jour-nuit du monde : où fait-il jour en ce moment ?',
  sunCrumb: 'Lever et coucher du soleil',
  crumb: 'Carte jour-nuit',
  title: 'Carte du monde jour et nuit',
  lede: 'Où il fait jour, nuit ou crépuscule sur Terre en ce moment, et le point où le Soleil est exactement au zénith, mis à jour chaque minute. Choisissez une date et une heure pour voir la situation à ce moment-là.',
  showingNow: 'En ce moment',
  showing: (w, p) => `Affichage du ${w} (heure de ${p})`,
  date: 'Date',
  timeIn: (p) => `Heure (${p})`,
  earlier: '1 heure plus tôt',
  later: '1 heure plus tard',
  now: 'Maintenant',
  jumpTo: (y) => (y ? `Équinoxes et solstices de ${y} :` : 'Équinoxes et solstices de cette année :'),
  seasons: {
    'March equinox': 'Équinoxe de mars',
    'June solstice': 'Solstice de juin',
    'September equinox': 'Équinoxe de septembre',
    'December solstice': 'Solstice de décembre',
  },
  mapLabel: (u, la, ns, lo, ew) => `Carte du monde à ${u}. Le Soleil est au zénith à ${la}° ${ns}, ${lo}° ${ew === 'E' ? 'E' : 'O'}.`,
  caption: (p) =>
    `Point jaune : le lieu où le Soleil est au zénith. Point blanc : ${p}. Quatre nuances d’obscurité : la plus claire est le crépuscule civil (Soleil jusqu’à 6° sous l’horizon), puis le nautique (jusqu’à 12°), l’astronomique (jusqu’à 18°), et la plus sombre la nuit noire. La carte est équirectangulaire : l’extrême nord et l’extrême sud y sont étirés.`,
  state: (p, t, ph) => {
    const v = (live: string, past: string, fut: string) => (t === 'live' ? live : t === 'past' ? past : fut);
    if (ph === 'day') return `${p} : ${v('il fait jour', 'il faisait jour', 'il fera jour')}`;
    if (ph === 'night') return `${p} : ${v('il fait nuit noire', 'il faisait nuit noire', 'il fera nuit noire')}`;
    return `${p} : ${v('c’est le', 'c’était le', 'ce sera le')} crépuscule ${{ civil: 'civil', nautical: 'nautique', astronomical: 'astronomique' }[ph]}`;
  },
  sunLine: (live, alt, above, u, la, n, lo, e) =>
    `Le Soleil y ${live ? 'est' : 'est alors'} à ${alt}° ${above ? 'au-dessus' : 'au-dessous'} de l’horizon. ${live ? 'En ce moment' : 'À cet instant'} (${u}), il est au zénith à ${la}° ${n ? 'nord' : 'sud'}, ${lo}° ${e ? 'est' : 'ouest'}.`,
  citiesHeading: 'Jour ou nuit autour du monde',
  sunUp: (l, o, live) =>
    `${l} des ${o} villes ci-dessous ${l > 1 ? 'ont' : 'a'} le Soleil au-dessus de l’horizon ${live ? 'en ce moment' : 'à cet instant'}.`,
  tableRegion: 'Tableau des villes, défilement horizontal sur petit écran',
  tableCaption: 'Heure locale, lumière et hauteur du Soleil dans des villes du monde, d’ouest en est',
  cols: ['Ville', 'Heure locale', 'Lumière', 'Hauteur du Soleil'],
  phases: { day: 'Jour', civil: 'Crépuscule civil', nautical: 'Crépuscule nautique', astronomical: 'Crépuscule astronomique', night: 'Nuit' },
  heightNote:
    'La hauteur du Soleil est comptée au-dessus de l’horizon (ou au-dessous, avec un signe moins), avec la correction habituelle de la réfraction de l’air près de l’horizon.',
  readHeading: 'Lire la carte',
  read1:
    'Le bord de l’ombre est le terminateur, la limite entre le jour et la nuit, qui file vers l’ouest à environ 1 670 km/h à l’équateur. Sa courbe change avec les saisons : vers le solstice de juin, l’extrême nord connaît le soleil de minuit pendant que l’Antarctique est plongé dans le noir, et aux équinoxes la ligne va tout droit d’un pôle à l’autre. Le point où le Soleil est au zénith se déplace au fil de l’année entre le tropique du Cancer et celui du Capricorne ; utilisez les boutons des solstices et des équinoxes pour le voir.',
  read2:
    'Le crépuscule est la bande qui longe le terminateur. Elle est étroite près de l’équateur, où le Soleil plonge presque à la verticale, et large près des pôles, où il glisse le long de l’horizon ; autour du solstice d’été, à Londres ou à Lille, le Soleil ne descend jamais à 18° sous l’horizon, si bien que le crépuscule astronomique dure toute la nuit.',
  read3: ['Pour les heures exactes chez vous, voir ', 'le lever et le coucher du soleil', ', et pour les grandes étapes de l’année, ', 'les saisons (en anglais)', '.'],
  credit:
    'Position du Soleil calculée dans votre navigateur avec astronomy-engine. Contours des terres : Natural Earth 1:110m (domaine public). Les lignes montrent où le centre du Soleil est sur l’horizon, puis à 6°, 12° et 18° au-dessous.',
  faq: [
    {
      q: 'Où fait-il jour dans le monde en ce moment ?',
      a: 'La carte assombrit la face nocturne de la Terre en ce moment, avec la bande du crépuscule et le point où le Soleil est exactement au zénith.',
    },
    {
      q: 'Pourquoi la limite entre le jour et la nuit est-elle courbe ?',
      a: 'Le terminateur est un grand cercle du globe, incliné selon la saison. Sur une carte plate, il prend la forme d’une vague ; il ne va tout droit d’un pôle à l’autre qu’aux équinoxes.',
    },
    {
      q: 'Peut-on voir le jour et la nuit à une autre date ou heure ?',
      a: 'Oui. Choisissez une date et une heure dans le fuseau horaire de votre lieu, avancez heure par heure ou passez directement aux solstices et équinoxes de l’année : la carte et le tableau des villes suivent.',
    },
  ],
};

export const DAY_NIGHT_MESSAGES: Record<Locale, DayNightMessages> = { en, es, pt, de, fr };
