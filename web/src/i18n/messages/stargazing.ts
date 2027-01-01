/** Stargazing forecast (/stargazing-forecast and twins). Times, percentages and numbers come in already formatted. */
import type { Locale } from '../locales';

export type NightLabel = 'Excellent' | 'Good' | 'Fair' | 'Poor';

export interface StargazingMessages {
  path: string;
  metaTitle: string;
  description: string;
  home: string;
  sky: string;
  crumb: string;
  title: string;
  lede: string;
  working: string;
  /** Prerendered page only: above the nights, which show darkness and the Moon but no cloud or score yet. */
  darkOnly: string;
  bestHeading: string;
  bestLine: (day: string, label: string, score: number) => string;
  darkLine: (from: string, to: string, cloud: string | null, lit: string, upShare: string | null) => string;
  bestHours: (from: string, to: string) => string;
  dew: string;
  loadingCloud: string;
  cloudFailed: (place: string) => string;
  weekHeading: string;
  labels: Record<NightLabel, string>;
  noDark: string;
  row: (score: number, darkHours: string, cloud: string | null, lit: string, up: string) => string;
  rowBest: (from: string, to: string) => string;
  hourByHour: string;
  hourAria: (night: string) => string;
  cols: { hour: string; cloud: string; layers: string; moon: string; dew: string; wind: string };
  up: string;
  down: string;
  likely: string;
  unlikely: string;
  wind: (kmh: number) => string;
  note: string;
  /** The line under the week: where the cloud comes from. */
  source: string;
  /** "How cloud, Moon and darkness combine". */
  how: {
    heading: string;
    intro: string;
    caption: string;
    cols: [string, string, string];
    /** The worked examples, in the page's order. */
    examples: [string, string, string, string, string, string];
    terms: [term: string, text: string][];
    /** The last term; its text is split around the light pollution and dark sky place links. */
    leftOut: { term: string; text: [string, string, string, string, string] };
  };
  lookFor: string;
  links: { tonight: string; chart: string; meteors: string; iss: string };
}

const en: StargazingMessages = {
  path: '/stargazing-forecast',
  metaTitle: 'Stargazing forecast: the best night this week',
  description:
    'The best night and hours this week to see stars from anywhere, with hourly low, mid and high cloud, the Moon, dew on optics and true darkness.',
  home: 'Home',
  sky: 'Sky',
  crumb: 'Stargazing',
  title: 'Stargazing forecast',
  lede: 'The best night this week to see the stars from your place, anywhere in the world, and the best hours in it, from the cloud forecast, the Moon and how long it is truly dark.',
  working: 'Working out the nights…',
  darkOnly: 'Darkness and the Moon for each night. The cloud forecast, and the score that depends on it, load in your browser.',
  bestHeading: 'Best night this week',
  bestLine: (d, l, s) => `${d}: ${l} (${s}/100)`,
  darkLine: (a, b, c, lit, up) =>
    `Dark from ${a} to ${b}${c !== null ? `, about ${c} cloud` : ''}, Moon ${lit} lit${up !== null ? ` and up for ${up} of the dark hours` : ' and below the horizon'}.`,
  bestHours: (a, b) => `Best hours: ${a} to ${b}, dark, mostly clear and with the Moon down.`,
  dew: 'Dew is likely on lenses and eyepieces: bring a dew heater or keep optics covered between looks.',
  loadingCloud: 'Loading the cloud forecast…',
  cloudFailed: (p) =>
    `The cloud forecast for ${p} could not be loaded, so the scores use darkness and moonlight only. Check your local cloud forecast too.`,
  weekHeading: 'The next 7 nights',
  labels: { Excellent: 'Excellent', Good: 'Good', Fair: 'Fair', Poor: 'Poor' },
  noDark: 'No full darkness (the Sun stays within 18° of the horizon).',
  row: (s, h, c, lit, up) => `${s}/100 · ${h} h dark · ${c !== null ? `${c} cloud` : 'cloud unknown'} · Moon ${lit} lit, up ${up} of the dark`,
  rowBest: (a, b) => ` · best ${a}–${b}`,
  hourByHour: 'Hour by hour',
  hourAria: (n) => `Hour-by-hour sky for the night of ${n}, scrolls sideways`,
  cols: { hour: 'Hour', cloud: 'Cloud', layers: 'Low / mid / high', moon: 'Moon', dew: 'Dew on optics', wind: 'Wind' },
  up: 'Up',
  down: 'Down',
  likely: 'Likely',
  unlikely: 'Unlikely',
  wind: (k) => `${Math.round(k)} km/h (${Math.round(k / 1.609)} mph)`,
  note: 'Cloud from Open-Meteo’s forecast models, for any place in the world. High thin cloud dims faint stars less than low cloud, but still washes out the Milky Way. Score out of 100: the share of clear sky, reduced by moonlight (a full Moon up all night takes off 70%, because it hides all but the brightest stars; the Moon and planets are still worth a look). “Dark” means the Sun is more than 18° below the horizon, when the faintest stars show. City lights matter too: get as far from them as you can.',
  source: 'Cloud from Open-Meteo’s forecast models, for any place in the world. How the score is worked out is explained below.',
  how: {
    heading: 'How cloud, Moon and darkness combine',
    intro:
      'Each night gets a score out of 100: the share of clear sky during the fully dark hours, reduced by moonlight. The Moon’s effect is its lit fraction times the share of the dark hours it is above the horizon, and a full Moon up all night takes off 70%, because it hides all but the brightest stars. The two multiply, so a clear sky under a full Moon still scores low, and no Moon helps under thick cloud. 75 and above is Excellent, 55 Good, 35 Fair, anything lower Poor.',
    caption: 'Examples of the stargazing score',
    cols: ['Night', 'Score', 'Rating'],
    examples: [
      'Clear, no Moon',
      'Clear, half-lit Moon up for half the dark hours',
      '30% cloud, no Moon',
      '50% cloud, half-lit Moon up for half the dark hours',
      'Clear, full Moon up all night',
      '80% cloud, no Moon',
    ],
    terms: [
      [
        'When it is truly dark',
        'After sunset come three stages of twilight: civil (the Sun up to 6° below the horizon), nautical (to 12°) and astronomical (to 18°). Only when the Sun is more than 18° down do the faintest stars show, and only those hours count here. Poleward of about 48.5° there are weeks around the summer solstice when the Sun never gets that low; those nights show a dash.',
      ],
      [
        'Where the Moon is',
        'The Moon rises about 50 minutes later each night. Around first quarter it sets near midnight, so the hours before dawn are dark; around last quarter it rises near midnight, so the evening is dark; in the days around new Moon the whole night is. A bright Moon is still the best time to look at the Moon itself and the planets.',
      ],
      [
        'Low, mid and high cloud',
        'The hour-by-hour table splits cloud by height. Low cloud, below about 2 km, blocks the sky completely. High, thin cloud above about 6 km lets bright stars and planets through but washes out the Milky Way and faint galaxies, so a night of “clear” high cloud can disappoint.',
      ],
      [
        'Best hours and dew',
        'The best hours are the longest run of forecast hours that are fully dark, under 30% cloud and with the Moon down. Dew is flagged when the air is within 2.5 °C of its dew point, when lenses and eyepieces start to mist over.',
      ],
    ],
    leftOut: {
      term: 'What the score leaves out',
      text: [
        'Light pollution, which does not change from night to night: under a city sky only a few dozen stars show even on an Excellent night. See how dark your sky is on the ',
        'light pollution map',
        ', or find a ',
        'dark sky place',
        '.',
      ],
    },
  },
  lookFor: 'What to look for:',
  links: { tonight: 'planets tonight', chart: 'the star chart', meteors: 'meteor showers', iss: 'the space station' },
};

const es: StargazingMessages = {
  path: '/es/prevision-astronomica',
  metaTitle: 'Previsión astronómica: la mejor noche para ver estrellas',
  description:
    'La mejor noche y las mejores horas de la semana para ver las estrellas desde cualquier lugar, con nubes bajas, medias y altas por horas, la Luna y el rocío.',
  home: 'Inicio',
  sky: 'Cielo esta noche',
  crumb: 'Previsión astronómica',
  title: 'Previsión para observar las estrellas',
  lede: 'La mejor noche de la semana para ver las estrellas desde tu lugar, en cualquier parte del mundo, y sus mejores horas, según la previsión de nubes, la Luna y cuánto tiempo hay oscuridad total.',
  working: 'Calculando las noches…',
  darkOnly: 'Oscuridad y Luna de cada noche. La previsión de nubes, y la puntuación que depende de ella, se cargan en su navegador.',
  bestHeading: 'La mejor noche de la semana',
  bestLine: (d, l, s) => `${d}: ${l} (${s}/100)`,
  darkLine: (a, b, c, lit, up) =>
    `Oscuridad total de ${a} a ${b}${c !== null ? `, con un ${c} de nubes aproximadamente` : ''}, Luna iluminada al ${lit}${up !== null ? ` y sobre el horizonte durante el ${up} de las horas oscuras` : ' y bajo el horizonte'}.`,
  bestHours: (a, b) => `Mejores horas: de ${a} a ${b}, con oscuridad total, cielo casi despejado y la Luna bajo el horizonte.`,
  dew: 'Es probable que se forme rocío en lentes y oculares: lleva una resistencia antirrocío o tapa la óptica entre observación y observación.',
  loadingCloud: 'Cargando la previsión de nubes…',
  cloudFailed: (p) =>
    `No se pudo cargar la previsión de nubes de ${p}, así que la puntuación solo tiene en cuenta la oscuridad y la luz de la Luna. Consulta también la previsión de nubes local.`,
  weekHeading: 'Las próximas 7 noches',
  labels: { Excellent: 'Excelente', Good: 'Buena', Fair: 'Regular', Poor: 'Mala' },
  noDark: 'Sin oscuridad total (el Sol no baja más de 18° bajo el horizonte).',
  row: (s, h, c, lit, up) =>
    `${s}/100 · ${h} h de oscuridad · ${c !== null ? `${c} de nubes` : 'nubes desconocidas'} · Luna iluminada al ${lit}, sobre el horizonte el ${up} de la noche oscura`,
  rowBest: (a, b) => ` · mejor de ${a} a ${b}`,
  hourByHour: 'Hora a hora',
  hourAria: (n) => `El cielo hora a hora en la noche del ${n}, se desplaza en horizontal`,
  cols: { hour: 'Hora', cloud: 'Nubes', layers: 'Bajas / medias / altas', moon: 'Luna', dew: 'Rocío en la óptica', wind: 'Viento' },
  up: 'Sobre el horizonte',
  down: 'Bajo el horizonte',
  likely: 'Probable',
  unlikely: 'Poco probable',
  wind: (k) => `${Math.round(k)} km/h`,
  note: 'Nubes según los modelos de previsión de Open-Meteo, para cualquier lugar del mundo. Las nubes altas y finas apagan menos las estrellas débiles que las bajas, pero aun así ocultan la Vía Láctea. Puntuación sobre 100: la parte de cielo despejado, reducida por la luz de la Luna (una luna llena sobre el horizonte toda la noche resta un 70 %, porque oculta todo salvo las estrellas más brillantes; la Luna y los planetas siguen mereciendo la pena). «Oscuridad total» significa que el Sol está a más de 18° bajo el horizonte, cuando aparecen las estrellas más débiles. Las luces de las ciudades también cuentan: aléjate de ellas todo lo que puedas.',
  source: 'Nubes según los modelos de previsión de Open-Meteo, para cualquier lugar del mundo. Más abajo se explica cómo se calcula la puntuación.',
  how: {
    heading: 'Cómo se combinan las nubes, la Luna y la oscuridad',
    intro:
      'Cada noche recibe una puntuación sobre 100: la parte de cielo despejado durante las horas de oscuridad total, reducida por la luz de la Luna. El efecto de la Luna es su fracción iluminada multiplicada por la parte de las horas oscuras que pasa sobre el horizonte, y una luna llena que está arriba toda la noche resta un 70 %, porque oculta todo salvo las estrellas más brillantes. Los dos factores se multiplican: un cielo despejado con luna llena sigue puntuando bajo, y una noche sin Luna no salva un cielo muy nublado. 75 o más es Excelente; 55, Buena; 35, Regular, y cualquier valor inferior, Mala.',
    caption: 'Ejemplos de la puntuación para observar estrellas',
    cols: ['Noche', 'Puntuación', 'Valoración'],
    examples: [
      'Despejado, sin Luna',
      'Despejado, Luna iluminada a medias sobre el horizonte la mitad de las horas oscuras',
      '30 % de nubes, sin Luna',
      '50 % de nubes, Luna iluminada a medias sobre el horizonte la mitad de las horas oscuras',
      'Despejado, luna llena toda la noche',
      '80 % de nubes, sin Luna',
    ],
    terms: [
      [
        'Cuándo es noche cerrada',
        'Tras la puesta de sol llegan tres fases de crepúsculo: civil (el Sol hasta 6° bajo el horizonte), náutico (hasta 12°) y astronómico (hasta 18°). Solo cuando el Sol está a más de 18° bajo el horizonte aparecen las estrellas más débiles, y solo esas horas cuentan aquí. Más allá de unos 48,5° de latitud, hacia los polos, hay semanas en torno al solsticio de verano en que el Sol nunca baja tanto; esas noches aparecen con una raya.',
      ],
      [
        'Dónde está la Luna',
        'La Luna sale unos 50 minutos más tarde cada noche. Hacia el cuarto creciente se pone cerca de la medianoche, así que las horas antes del amanecer son oscuras; hacia el cuarto menguante sale cerca de la medianoche, así que lo oscuro es el principio de la noche; en los días en torno a la luna nueva, toda la noche es oscura. Una Luna brillante sigue siendo el mejor momento para observar la propia Luna y los planetas.',
      ],
      [
        'Nubes bajas, medias y altas',
        'La tabla hora a hora divide las nubes por altura. Las nubes bajas, por debajo de unos 2 km, tapan el cielo por completo. Las nubes altas y finas, por encima de unos 6 km, dejan pasar las estrellas brillantes y los planetas, pero apagan la Vía Láctea y las galaxias débiles, así que una noche «despejada» con nubes altas puede decepcionar.',
      ],
      [
        'Mejores horas y rocío',
        'Las mejores horas son el tramo más largo de horas previstas con oscuridad total, menos de un 30 % de nubes y la Luna bajo el horizonte. Se avisa de rocío cuando el aire está a menos de 2,5 °C de su punto de rocío, que es cuando lentes y oculares empiezan a empañarse.',
      ],
    ],
    leftOut: {
      term: 'Lo que la puntuación no tiene en cuenta',
      text: [
        'La contaminación lumínica, que no cambia de una noche a otra: bajo el cielo de una ciudad solo se ven unas pocas decenas de estrellas incluso en una noche Excelente. Mira lo oscuro que es tu cielo en el ',
        'mapa de contaminación lumínica',
        ' o busca una ',
        'reserva de cielo oscuro',
        '.',
      ],
    },
  },
  lookFor: 'Qué mirar:',
  links: { tonight: 'los planetas esta noche', chart: 'el mapa estelar', meteors: 'las lluvias de estrellas', iss: 'la estación espacial' },
};

const pt: StargazingMessages = {
  path: '/pt/previsao-astronomica',
  metaTitle: 'Previsão astronômica: a melhor noite para ver estrelas',
  description:
    'A melhor noite e os melhores horários da semana para ver as estrelas de qualquer lugar, com nuvens baixas, médias e altas hora a hora, a Lua e o orvalho.',
  home: 'Início',
  sky: 'Céu esta noite',
  crumb: 'Previsão astronômica',
  title: 'Previsão para observar as estrelas',
  lede: 'A melhor noite da semana para ver as estrelas de onde você está, em qualquer lugar do mundo, e os melhores horários dela, pela previsão de nuvens, pela Lua e por quanto tempo o céu fica realmente escuro.',
  working: 'Calculando as noites…',
  darkOnly: 'Escuridão e Lua de cada noite. A previsão de nuvens, e a nota que depende dela, carregam no seu navegador.',
  bestHeading: 'A melhor noite da semana',
  bestLine: (d, l, s) => `${d}: ${l} (${s}/100)`,
  darkLine: (a, b, c, lit, up) =>
    `Escuro das ${a} às ${b}${c !== null ? `, com cerca de ${c} de nuvens` : ''}, Lua ${lit} iluminada${up !== null ? ` e acima do horizonte em ${up} das horas escuras` : ' e abaixo do horizonte'}.`,
  bestHours: (a, b) => `Melhores horários: das ${a} às ${b}, com céu escuro, quase limpo e a Lua abaixo do horizonte.`,
  dew: 'É provável que se forme orvalho em lentes e oculares: leve um aquecedor antiorvalho ou mantenha a óptica tampada entre uma observação e outra.',
  loadingCloud: 'Carregando a previsão de nuvens…',
  cloudFailed: (p) =>
    `Não foi possível carregar a previsão de nuvens (${p}), então a nota considera só a escuridão e o luar. Confira também a previsão de nuvens local.`,
  weekHeading: 'As próximas 7 noites',
  labels: { Excellent: 'Excelente', Good: 'Boa', Fair: 'Regular', Poor: 'Ruim' },
  noDark: 'Sem escuridão total (o Sol fica a menos de 18° abaixo do horizonte).',
  row: (s, h, c, lit, up) =>
    `${s}/100 · ${h} h de escuro · ${c !== null ? `${c} de nuvens` : 'nuvens desconhecidas'} · Lua ${lit} iluminada, acima do horizonte em ${up} do escuro`,
  rowBest: (a, b) => ` · melhor das ${a} às ${b}`,
  hourByHour: 'Hora a hora',
  hourAria: (n) => `O céu hora a hora na noite de ${n}, rola para o lado`,
  cols: { hour: 'Hora', cloud: 'Nuvens', layers: 'Baixas / médias / altas', moon: 'Lua', dew: 'Orvalho na óptica', wind: 'Vento' },
  up: 'Acima do horizonte',
  down: 'Abaixo do horizonte',
  likely: 'Provável',
  unlikely: 'Pouco provável',
  wind: (k) => `${Math.round(k)} km/h`,
  note: 'Nuvens pelos modelos de previsão do Open-Meteo, para qualquer lugar do mundo. Nuvens altas e finas apagam menos as estrelas fracas do que as baixas, mas ainda escondem a Via Láctea. Nota de 0 a 100: a parte de céu limpo, reduzida pelo luar (uma lua cheia acima do horizonte a noite toda tira 70%, porque esconde tudo menos as estrelas mais brilhantes; a Lua e os planetas continuam valendo a pena). “Escuro” quer dizer que o Sol está a mais de 18° abaixo do horizonte, quando aparecem as estrelas mais fracas. As luzes da cidade também contam: fique o mais longe delas que puder.',
  source: 'Nuvens pelos modelos de previsão do Open-Meteo, para qualquer lugar do mundo. Mais abaixo explicamos como a nota é calculada.',
  how: {
    heading: 'Como nuvens, Lua e escuridão se combinam',
    intro:
      'Cada noite recebe uma nota de 0 a 100: a parte de céu limpo durante as horas totalmente escuras, reduzida pelo luar. O efeito da Lua é a fração iluminada vezes a parte das horas escuras em que ela fica acima do horizonte, e uma lua cheia no céu a noite toda tira 70%, porque esconde tudo menos as estrelas mais brilhantes. Os dois fatores se multiplicam: um céu limpo com lua cheia ainda tem nota baixa, e uma noite sem Lua não salva um céu muito nublado. De 75 para cima é Excelente; a partir de 55, Boa; a partir de 35, Regular; abaixo disso, Ruim.',
    caption: 'Exemplos da nota para observar estrelas',
    cols: ['Noite', 'Nota', 'Avaliação'],
    examples: [
      'Céu limpo, sem Lua',
      'Céu limpo, Lua meio iluminada acima do horizonte durante metade das horas escuras',
      '30% de nuvens, sem Lua',
      '50% de nuvens, Lua meio iluminada acima do horizonte durante metade das horas escuras',
      'Céu limpo, lua cheia a noite toda',
      '80% de nuvens, sem Lua',
    ],
    terms: [
      [
        'Quando fica escuro de verdade',
        'Depois do pôr do sol vêm três fases do crepúsculo: civil (o Sol até 6° abaixo do horizonte), náutico (até 12°) e astronômico (até 18°). Só quando o Sol está mais de 18° abaixo do horizonte aparecem as estrelas mais fracas, e só essas horas contam aqui. Além de cerca de 48,5° de latitude, em direção aos polos, há semanas perto do solstício de verão em que o Sol nunca desce tanto; essas noites aparecem com um traço.',
      ],
      [
        'Onde está a Lua',
        'A Lua nasce cerca de 50 minutos mais tarde a cada noite. Perto do quarto crescente ela se põe por volta da meia-noite, então as horas antes do amanhecer ficam escuras; perto do quarto minguante ela nasce por volta da meia-noite, então o começo da noite fica escuro; nos dias perto da lua nova, a noite toda fica escura. Uma Lua brilhante continua sendo a melhor hora para observar a própria Lua e os planetas.',
      ],
      [
        'Nuvens baixas, médias e altas',
        'A tabela hora a hora separa as nuvens por altura. Nuvens baixas, abaixo de cerca de 2 km, bloqueiam o céu por completo. Nuvens altas e finas, acima de cerca de 6 km, deixam passar estrelas brilhantes e planetas, mas apagam a Via Láctea e as galáxias fracas, então uma noite “limpa” com nuvens altas pode decepcionar.',
      ],
      [
        'Melhores horas e orvalho',
        'As melhores horas são a sequência mais longa de horas previstas totalmente escuras, com menos de 30% de nuvens e com a Lua abaixo do horizonte. O orvalho é indicado quando o ar está a menos de 2,5 °C do ponto de orvalho, quando lentes e oculares começam a embaçar.',
      ],
    ],
    leftOut: {
      term: 'O que a nota não leva em conta',
      text: [
        'A poluição luminosa, que não muda de uma noite para outra: sob o céu de uma cidade aparecem só algumas dezenas de estrelas, mesmo numa noite Excelente. Veja o quanto o seu céu é escuro no ',
        'mapa de poluição luminosa',
        ' ou encontre uma ',
        'reserva de céu escuro',
        '.',
      ],
    },
  },
  lookFor: 'O que observar:',
  links: { tonight: 'os planetas esta noite', chart: 'o mapa celeste', meteors: 'as chuvas de meteoros', iss: 'a estação espacial' },
};

const de: StargazingMessages = {
  path: '/de/astrowetter',
  metaTitle: 'Astrowetter: die beste Nacht der Woche zum Sterne beobachten',
  description:
    'Die beste Nacht und die besten Stunden dieser Woche zum Sterne beobachten, weltweit, mit tiefen, mittleren und hohen Wolken pro Stunde, Mond und Tau.',
  home: 'Startseite',
  sky: 'Sternenhimmel heute',
  crumb: 'Astrowetter',
  title: 'Astrowetter: Sterne beobachten',
  lede: 'Die beste Nacht dieser Woche, um von Ihrem Ort aus die Sterne zu sehen, überall auf der Welt, und ihre besten Stunden, nach Wolkenvorhersage, Mond und der Dauer der echten Dunkelheit.',
  working: 'Die Nächte werden berechnet…',
  darkOnly: 'Dunkelheit und Mond für jede Nacht. Die Wolkenvorhersage und die davon abhängige Bewertung lädt Ihr Browser.',
  bestHeading: 'Die beste Nacht dieser Woche',
  bestLine: (d, l, s) => `${d}: ${l} (${s}/100)`,
  darkLine: (a, b, c, lit, up) =>
    `Dunkel von ${a} bis ${b}${c !== null ? `, etwa ${c} Bewölkung` : ''}, Mond zu ${lit} beleuchtet${up !== null ? ` und während ${up} der dunklen Stunden über dem Horizont` : ' und unter dem Horizont'}.`,
  bestHours: (a, b) => `Beste Stunden: ${a} bis ${b}, dunkel, weitgehend klar und ohne Mond.`,
  dew: 'Tau auf Linsen und Okularen ist wahrscheinlich: Nehmen Sie eine Taukappe oder Heizmanschette mit, oder decken Sie die Optik zwischendurch ab.',
  loadingCloud: 'Die Wolkenvorhersage wird geladen…',
  cloudFailed: (p) =>
    `Die Wolkenvorhersage für ${p} konnte nicht geladen werden, daher beruhen die Werte nur auf Dunkelheit und Mondlicht. Prüfen Sie auch Ihre örtliche Wolkenvorhersage.`,
  weekHeading: 'Die nächsten 7 Nächte',
  labels: { Excellent: 'Ausgezeichnet', Good: 'Gut', Fair: 'Mäßig', Poor: 'Schlecht' },
  noDark: 'Keine volle Dunkelheit (die Sonne sinkt nicht mehr als 18° unter den Horizont).',
  row: (s, h, c, lit, up) =>
    `${s}/100 · ${h} h dunkel · ${c !== null ? `${c} Bewölkung` : 'Bewölkung unbekannt'} · Mond zu ${lit} beleuchtet, ${up} der Dunkelheit über dem Horizont`,
  rowBest: (a, b) => ` · am besten ${a}–${b}`,
  hourByHour: 'Stunde für Stunde',
  hourAria: (n) => `Der Himmel Stunde für Stunde in der Nacht von ${n}, seitlich scrollbar`,
  cols: { hour: 'Uhrzeit', cloud: 'Wolken', layers: 'Tief / mittel / hoch', moon: 'Mond', dew: 'Tau auf der Optik', wind: 'Wind' },
  up: 'Über dem Horizont',
  down: 'Unter dem Horizont',
  likely: 'Wahrscheinlich',
  unlikely: 'Unwahrscheinlich',
  wind: (k) => `${Math.round(k)} km/h`,
  note: 'Wolken aus den Vorhersagemodellen von Open-Meteo, für jeden Ort der Welt. Hohe, dünne Wolken dämpfen schwache Sterne weniger als tiefe, lassen die Milchstraße aber trotzdem verschwinden. Wert von 0 bis 100: der Anteil klaren Himmels, vermindert durch Mondlicht (ein Vollmond, der die ganze Nacht am Himmel steht, zieht 70 % ab, weil er alle außer den hellsten Sternen überstrahlt; Mond und Planeten lohnen trotzdem einen Blick). „Dunkel“ heißt, die Sonne steht mehr als 18° unter dem Horizont, wenn die schwächsten Sterne sichtbar werden. Auch Stadtlicht zählt: Gehen Sie so weit weg davon wie möglich.',
  source: 'Wolken aus den Vorhersagemodellen von Open-Meteo, für jeden Ort der Welt. Wie der Wert berechnet wird, steht weiter unten.',
  how: {
    heading: 'Wie Wolken, Mond und Dunkelheit zusammenwirken',
    intro:
      'Jede Nacht bekommt einen Wert von 0 bis 100: den Anteil klaren Himmels in den völlig dunklen Stunden, vermindert durch Mondlicht. Der Einfluss des Mondes ist sein beleuchteter Anteil mal dem Anteil der dunklen Stunden, in denen er über dem Horizont steht; ein Vollmond, der die ganze Nacht am Himmel steht, zieht 70 % ab, weil er alle außer den hellsten Sternen überstrahlt. Beides wird multipliziert: Ein klarer Himmel bei Vollmond schneidet trotzdem schlecht ab, und eine mondlose Nacht rettet keinen dicht bewölkten Himmel. Ab 75 heißt es Ausgezeichnet, ab 55 Gut, ab 35 Mäßig, darunter Schlecht.',
    caption: 'Beispiele für den Wert zur Sternbeobachtung',
    cols: ['Nacht', 'Wert', 'Bewertung'],
    examples: [
      'Klar, kein Mond',
      'Klar, halb beleuchteter Mond während der Hälfte der dunklen Stunden am Himmel',
      '30 % Bewölkung, kein Mond',
      '50 % Bewölkung, halb beleuchteter Mond während der Hälfte der dunklen Stunden am Himmel',
      'Klar, Vollmond die ganze Nacht',
      '80 % Bewölkung, kein Mond',
    ],
    terms: [
      [
        'Wann es wirklich dunkel ist',
        'Nach Sonnenuntergang folgen drei Stufen der Dämmerung: die bürgerliche (die Sonne bis 6° unter dem Horizont), die nautische (bis 12°) und die astronomische (bis 18°). Erst wenn die Sonne mehr als 18° unter dem Horizont steht, werden die schwächsten Sterne sichtbar, und nur diese Stunden zählen hier. Polwärts von etwa 48,5° Breite gibt es um die Sommersonnenwende Wochen, in denen die Sonne nie so tief sinkt; diese Nächte zeigen einen Strich.',
      ],
      [
        'Wo der Mond steht',
        'Der Mond geht jede Nacht etwa 50 Minuten später auf. Um das erste Viertel geht er gegen Mitternacht unter, sodass die Stunden vor der Morgendämmerung dunkel sind; um das letzte Viertel geht er gegen Mitternacht auf, sodass der Abend dunkel ist; in den Tagen um Neumond ist die ganze Nacht dunkel. Ein heller Mond ist trotzdem die beste Zeit, um den Mond selbst und die Planeten anzuschauen.',
      ],
      [
        'Tiefe, mittelhohe und hohe Wolken',
        'Die Stundentabelle teilt die Bewölkung nach Höhe auf. Tiefe Wolken unter etwa 2 km verdecken den Himmel völlig. Hohe, dünne Wolken über etwa 6 km lassen helle Sterne und Planeten durch, lassen aber die Milchstraße und schwache Galaxien verblassen; eine „klare“ Nacht mit hohen Wolken kann deshalb enttäuschen.',
      ],
      [
        'Beste Stunden und Tau',
        'Die besten Stunden sind die längste Folge vorhergesagter Stunden, die völlig dunkel sind, unter 30 % Bewölkung haben und in denen der Mond untergegangen ist. Tau wird angezeigt, wenn die Luft weniger als 2,5 °C vom Taupunkt entfernt ist; dann beschlagen Objektive und Okulare.',
      ],
    ],
    leftOut: {
      term: 'Was der Wert nicht berücksichtigt',
      text: [
        'Lichtverschmutzung, die sich von Nacht zu Nacht nicht ändert: Unter einem Stadthimmel sind selbst in einer ausgezeichneten Nacht nur ein paar Dutzend Sterne zu sehen. Wie dunkel Ihr Himmel ist, sehen Sie auf der ',
        'Karte der Lichtverschmutzung',
        '; dunkle Orte finden Sie unter ',
        'Sternenparks',
        '.',
      ],
    },
  },
  lookFor: 'Was es zu sehen gibt:',
  links: { tonight: 'Planeten heute Nacht', chart: 'die Sternkarte', meteors: 'Sternschnuppen', iss: 'die Raumstation' },
};

const fr: StargazingMessages = {
  path: '/fr/meteo-astronomique',
  metaTitle: 'Météo astronomique : la meilleure nuit pour voir les étoiles',
  description:
    'La meilleure nuit et les meilleures heures de la semaine pour observer les étoiles partout dans le monde, avec nuages bas, moyens et hauts, Lune et rosée.',
  home: 'Accueil',
  sky: 'Ciel ce soir',
  crumb: 'Météo astronomique',
  title: 'Météo pour observer les étoiles',
  lede: 'La meilleure nuit de la semaine pour voir les étoiles depuis chez vous, partout dans le monde, et ses meilleures heures, d’après la prévision des nuages, la Lune et la durée de la vraie nuit noire.',
  working: 'Calcul des nuits…',
  darkOnly: 'Obscurité et Lune pour chaque nuit. La prévision des nuages, et la note qui en dépend, se chargent dans votre navigateur.',
  bestHeading: 'La meilleure nuit de la semaine',
  bestLine: (d, l, s) => `${d} : ${l} (${s}/100)`,
  darkLine: (a, b, c, lit, up) =>
    `Nuit noire de ${a} à ${b}${c !== null ? `, environ ${c} de nuages` : ''}, Lune éclairée à ${lit}${up !== null ? ` et levée pendant ${up} des heures sombres` : ' et sous l’horizon'}.`,
  bestHours: (a, b) => `Meilleures heures : de ${a} à ${b}, nuit noire, ciel plutôt dégagé et Lune couchée.`,
  dew: 'De la rosée risque de se former sur les objectifs et les oculaires : prévoyez une résistance chauffante ou couvrez les optiques entre deux observations.',
  loadingCloud: 'Chargement de la prévision des nuages…',
  cloudFailed: (p) =>
    `La prévision des nuages pour ${p} n’a pas pu être chargée : les notes ne tiennent compte que de l’obscurité et du clair de lune. Consultez aussi la prévision des nuages locale.`,
  weekHeading: 'Les 7 prochaines nuits',
  labels: { Excellent: 'Excellente', Good: 'Bonne', Fair: 'Moyenne', Poor: 'Mauvaise' },
  noDark: 'Pas de nuit noire (le Soleil reste à moins de 18° sous l’horizon).',
  row: (s, h, c, lit, up) =>
    `${s}/100 · ${h} h de nuit noire · ${c !== null ? `${c} de nuages` : 'nuages inconnus'} · Lune éclairée à ${lit}, levée ${up} de la nuit noire`,
  rowBest: (a, b) => ` · au mieux de ${a} à ${b}`,
  hourByHour: 'Heure par heure',
  hourAria: (n) => `Le ciel heure par heure dans la nuit du ${n}, défilement horizontal`,
  cols: { hour: 'Heure', cloud: 'Nuages', layers: 'Bas / moyens / hauts', moon: 'Lune', dew: 'Rosée sur les optiques', wind: 'Vent' },
  up: 'Levée',
  down: 'Couchée',
  likely: 'Probable',
  unlikely: 'Peu probable',
  wind: (k) => `${Math.round(k)} km/h`,
  note: 'Nuages d’après les modèles de prévision d’Open-Meteo, pour n’importe quel lieu du monde. Les nuages hauts et fins atténuent moins les étoiles faibles que les nuages bas, mais masquent quand même la Voie lactée. Note sur 100 : la part de ciel dégagé, réduite par le clair de lune (une pleine lune levée toute la nuit retire 70 %, car elle cache tout sauf les étoiles les plus brillantes ; la Lune et les planètes valent quand même le coup d’œil). « Nuit noire » signifie que le Soleil est à plus de 18° sous l’horizon, quand les étoiles les plus faibles apparaissent. Les lumières des villes comptent aussi : éloignez-vous-en le plus possible.',
  source: 'Nuages d’après les modèles de prévision d’Open-Meteo, pour n’importe quel lieu du monde. Le calcul de la note est expliqué plus bas.',
  how: {
    heading: 'Comment se combinent nuages, Lune et obscurité',
    intro:
      'Chaque nuit reçoit une note sur 100 : la part de ciel dégagé pendant les heures de nuit noire, réduite par le clair de lune. L’effet de la Lune, c’est sa fraction éclairée multipliée par la part des heures noires où elle est au-dessus de l’horizon ; une pleine lune levée toute la nuit retire 70 %, car elle cache tout sauf les étoiles les plus brillantes. Les deux se multiplient : un ciel dégagé sous la pleine lune reste mal noté, et une nuit sans Lune ne sauve pas un ciel très nuageux. À partir de 75, c’est Excellente ; de 55, Bonne ; de 35, Moyenne ; en dessous, Mauvaise.',
    caption: 'Exemples de la note d’observation du ciel',
    cols: ['Nuit', 'Note', 'Appréciation'],
    examples: [
      'Dégagé, sans Lune',
      'Dégagé, Lune à moitié éclairée levée pendant la moitié des heures noires',
      '30 % de nuages, sans Lune',
      '50 % de nuages, Lune à moitié éclairée levée pendant la moitié des heures noires',
      'Dégagé, pleine lune toute la nuit',
      '80 % de nuages, sans Lune',
    ],
    terms: [
      [
        'Quand il fait vraiment nuit',
        'Après le coucher du soleil viennent trois étapes du crépuscule : civil (le Soleil jusqu’à 6° sous l’horizon), nautique (jusqu’à 12°) et astronomique (jusqu’à 18°). Ce n’est que lorsque le Soleil est à plus de 18° sous l’horizon que les étoiles les plus faibles apparaissent, et seules ces heures comptent ici. Au-delà d’environ 48,5° de latitude, vers les pôles, il y a des semaines autour du solstice d’été où le Soleil ne descend jamais aussi bas ; ces nuits affichent un tiret.',
      ],
      [
        'Où est la Lune',
        'La Lune se lève environ 50 minutes plus tard chaque nuit. Vers le premier quartier, elle se couche vers minuit : les heures avant l’aube sont noires. Vers le dernier quartier, elle se lève vers minuit : c’est la soirée qui est noire. Dans les jours autour de la nouvelle lune, toute la nuit l’est. Une Lune brillante reste le meilleur moment pour observer la Lune elle-même et les planètes.',
      ],
      [
        'Nuages bas, moyens et hauts',
        'Le tableau heure par heure sépare les nuages selon leur altitude. Les nuages bas, sous environ 2 km, bouchent complètement le ciel. Les nuages hauts et fins, au-dessus d’environ 6 km, laissent passer les étoiles brillantes et les planètes mais effacent la Voie lactée et les galaxies faibles : une nuit « dégagée » avec des nuages hauts peut décevoir.',
      ],
      [
        'Meilleures heures et rosée',
        'Les meilleures heures sont la plus longue suite d’heures prévues en nuit noire, avec moins de 30 % de nuages et la Lune couchée. La rosée est signalée quand l’air est à moins de 2,5 °C de son point de rosée, moment où lentilles et oculaires commencent à s’embuer.',
      ],
    ],
    leftOut: {
      term: 'Ce que la note ne prend pas en compte',
      text: [
        'La pollution lumineuse, qui ne change pas d’une nuit à l’autre : sous un ciel de ville, seules quelques dizaines d’étoiles se voient, même par une nuit Excellente. Voyez à quel point votre ciel est noir sur la ',
        'carte de la pollution lumineuse',
        ', ou trouvez une ',
        'réserve de ciel étoilé',
        '.',
      ],
    },
  },
  lookFor: 'Quoi observer :',
  links: { tonight: 'les planètes ce soir', chart: 'la carte du ciel', meteors: 'les étoiles filantes', iss: 'la station spatiale' },
};

export const STARGAZING_MESSAGES: Record<Locale, StargazingMessages> = { en, es, pt, de, fr };
