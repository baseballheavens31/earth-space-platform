/** The history of the universe in one year (/cosmic-timeline and twins). Event facts in English live in lib/batch4.ts. */
import type { Locale } from '../locales';
import type { Faq } from '../../lib/faqs';

type Tr = Exclude<Locale, 'en'>;
type Unit = 'years' | 'thousand' | 'million' | 'billion' | 'yearCE';
/** [before, bold part, after] */
type Bold = [string, string, string];

export interface CosmicMessages {
  path: string;
  metaTitle: string;
  description: string;
  pageTitle: string;
  crumb: string;
  title: string;
  lede: string;
  showAs: string;
  onCalendar: string;
  inYearsAgo: string;
  /** Event labels by their English label (lib/batch4.ts COSMIC_EVENTS). */
  events: Record<string, string>;
  convertHeading: string;
  number: string;
  meaning: string;
  units: Record<Unit, string>;
  enterTime: string;
  /** "66 million years ago falls on December 30." */
  fallsOn: (ago: string, cal: string) => Bold;
  dayHeading: string;
  month: string;
  day: string;
  time: string;
  /** "December 25 at 12:00 is 57 million years ago." (date as "December 25", ago in the "… ago" form). */
  dayIs: (date: string, time: string, agoPhrase: string) => Bold;
  before: (label: string, cal: string) => string;
  after: (label: string, cal: string) => string;
  lifeHeading: string;
  ageLabel: string;
  agePrompt: string;
  life: (age: number, secs: string) => Bold;
  howHeading: string;
  how1: string;
  how2: string;
  /** [before, link text, after] */
  how3: [string, string, string];
  credit: string;
  faq: Faq[];
}

const en: CosmicMessages = {
  path: '/cosmic-timeline',
  metaTitle: 'Cosmic timeline: the history of the universe in one year',
  description:
    'The universe\u2019s 13.8 billion years squeezed into one calendar year, from the Big Bang to the Moon landing, with a date converter and your life in cosmic seconds.',
  pageTitle: 'Cosmic timeline: the history of the universe in one year',
  crumb: 'Cosmic timeline',
  title: 'The history of the universe in one year',
  lede: 'Squeeze all 13.8 billion years since the Big Bang into a single calendar year, and the Sun forms in September, dinosaurs vanish on December 30, and all of recorded history fits in the last 12 seconds.',
  showAs: 'Show times as',
  onCalendar: 'On a one-year calendar',
  inYearsAgo: 'In years ago',
  events: {},
  convertHeading: 'Put any moment on the calendar',
  number: 'Number',
  meaning: 'Meaning',
  units: {
    years: 'years ago',
    thousand: 'thousand years ago',
    million: 'million years ago',
    billion: 'billion years ago',
    yearCE: 'a year (use minus for BCE)',
  },
  enterTime: 'Enter a time between now and the Big Bang, 13.8 billion years ago.',
  fallsOn: (a, c) => [`${a} falls on `, c, '.'],
  dayHeading: 'What was happening on a calendar day?',
  month: 'Month',
  day: 'Day',
  time: 'Time',
  dayIs: (d, t, a) => [`${d} at ${t} is `, a, '.'],
  before: (l, c) => `Last thing on the list before it: ${l.charAt(0).toLowerCase() + l.slice(1)} (${c}).`,
  after: (l, c) => ` Next: ${l.charAt(0).toLowerCase() + l.slice(1)} (${c}).`,
  lifeHeading: 'Your life on the cosmic calendar',
  ageLabel: 'Your age in years',
  agePrompt: 'Enter an age between 1 and 129.',
  life: (a, s) => [`Your ${a} years take up the last `, `${s} seconds`, ' of December 31.'],
  howHeading: 'How the calendar works',
  how1: 'On this scale each day is about 38 million years, each hour 1.6 million years and each second about 440 years. Most of the year passes before Earth even exists: the Sun and planets do not form until early September. Complex animal life arrives in mid-December, and every human who has ever lived fits into the last few minutes of New Year’s Eve. Carl Sagan made the idea famous as the “cosmic calendar”.',
  how2: 'How do we know the ages? The age of the universe comes from the cosmic microwave background and the expansion of space; the age of the solar system from dating the oldest meteorites; and Earth’s history from radioactive dating of rocks and fossils.',
  how3: ['For distances rather than times, see ', 'light travel time', '.'],
  credit: 'Ages rounded from NASA and the scientific literature; early dates carry uncertainties of tens to hundreds of millions of years.',
  faq: [],
};

const es: CosmicMessages = {
  path: '/es/calendario-cosmico',
  metaTitle: 'Calendario cósmico: la historia del universo en un año',
  description:
    'Los 13.800 millones de años del universo comprimidos en un año, del Big Bang a la llegada a la Luna, con un conversor de fechas y tu vida en segundos cósmicos.',
  pageTitle: 'Calendario cósmico: la historia del universo en un año',
  crumb: 'Calendario cósmico',
  title: 'La historia del universo en un solo año',
  lede: 'Si comprimimos los 13.800 millones de años transcurridos desde el Big Bang en un único año, el Sol se forma en septiembre, los dinosaurios desaparecen el 30 de diciembre y toda la historia escrita cabe en los últimos 12 segundos.',
  showAs: 'Mostrar las fechas',
  onCalendar: 'En un calendario de un año',
  inYearsAgo: 'En años atrás',
  events: {
    'The Big Bang': 'El Big Bang',
    'The universe becomes transparent; the light we see as the cosmic microwave background sets out':
      'El universo se vuelve transparente; parte la luz que hoy vemos como fondo cósmico de microondas',
    'The first stars and galaxies shine': 'Brillan las primeras estrellas y galaxias',
    'The oldest stars in our Milky Way form': 'Se forman las estrellas más antiguas de nuestra Vía Láctea',
    'The Sun and planets form from a collapsing cloud': 'El Sol y los planetas se forman a partir de una nube que se contrae',
    'A Mars-sized body hits the young Earth; the Moon forms from the debris':
      'Un cuerpo del tamaño de Marte choca con la joven Tierra; la Luna se forma con los restos',
    'The oldest widely accepted fossils of life on Earth': 'Los fósiles de vida en la Tierra más antiguos que se aceptan de forma general',
    'Microbes start to harvest sunlight (early photosynthesis)': 'Los microbios empiezan a aprovechar la luz del Sol (primera fotosíntesis)',
    'The Great Oxidation Event: oxygen builds up in the air': 'La Gran Oxidación: el oxígeno se acumula en el aire',
    'Complex cells with a nucleus (eukaryotes) appear': 'Aparecen las células complejas con núcleo (eucariotas)',
    'The Cambrian explosion of animal life begins': 'Empieza la explosión cámbrica de la vida animal',
    'The first plants grow on land': 'Las primeras plantas crecen en tierra firme',
    'The first insects': 'Los primeros insectos',
    'The first animals with four limbs walk on land': 'Los primeros animales de cuatro patas caminan por tierra firme',
    'The Great Dying: the end-Permian extinction wipes out most species':
      'La Gran Mortandad: la extinción del final del Pérmico acaba con la mayoría de las especies',
    'The first dinosaurs': 'Los primeros dinosaurios',
    'The first mammals': 'Los primeros mamíferos',
    'The first birds, such as Archaeopteryx': 'Las primeras aves, como Archaeopteryx',
    'The first flowering plants': 'Las primeras plantas con flores',
    'An asteroid impact ends the age of dinosaurs': 'El impacto de un asteroide pone fin a la era de los dinosaurios',
    'The lines leading to humans and to chimpanzees split': 'Se separan los linajes que llevan a los humanos y a los chimpancés',
    'The oldest known stone tools': 'Las herramientas de piedra más antiguas que se conocen',
    'The first members of our genus, Homo': 'Los primeros miembros de nuestro género, Homo',
    'The oldest known fossils of modern humans': 'Los fósiles de humanos modernos más antiguos que se conocen',
    'Farming begins': 'Nace la agricultura',
    'The first writing': 'La primera escritura',
    'The Great Pyramid of Giza is built (about 2560 BCE)': 'Se construye la Gran Pirámide de Guiza (hacia el 2560 a. C.)',
    'Galileo turns a telescope to the sky (1609)': 'Galileo apunta un telescopio al cielo (1609)',
    'People walk on the Moon (1969)': 'El ser humano camina sobre la Luna (1969)',
  },
  convertHeading: 'Sitúa cualquier momento en el calendario',
  number: 'Número',
  meaning: 'Significado',
  units: {
    years: 'años atrás',
    thousand: 'miles de años atrás',
    million: 'millones de años atrás',
    billion: 'miles de millones de años atrás',
    yearCE: 'un año (en negativo, antes de Cristo)',
  },
  enterTime: 'Escribe un momento entre hoy y el Big Bang, hace 13.800 millones de años.',
  fallsOn: (a, c) => [`${cap(a)}, en el calendario cósmico, era el `, c, '.'],
  dayHeading: '¿Qué pasaba en un día del calendario?',
  month: 'Mes',
  day: 'Día',
  time: 'Hora',
  dayIs: (d, t, a) => [`El ${d} a las ${t} corresponde a `, a, '.'],
  before: (l, c) => `Lo anterior en la lista: ${low(l)} (${c}).`,
  after: (l, c) => ` Lo siguiente: ${low(l)} (${c}).`,
  lifeHeading: 'Tu vida en el calendario cósmico',
  ageLabel: 'Tu edad en años',
  agePrompt: 'Escribe una edad entre 1 y 129.',
  life: (a, s) =>
    a === 1 ? ['Tu año de vida ocupa los últimos ', `${s} segundos`, ' del 31 de diciembre.'] : [`Tus ${a} años ocupan los últimos `, `${s} segundos`, ' del 31 de diciembre.'],
  howHeading: 'Cómo funciona el calendario',
  how1: 'A esta escala, cada día equivale a unos 38 millones de años, cada hora a 1,6 millones y cada segundo a unos 440 años. Casi todo el año pasa antes de que exista la Tierra: el Sol y los planetas no se forman hasta principios de septiembre. La vida animal compleja llega a mediados de diciembre, y todos los seres humanos que han existido caben en los últimos minutos de Nochevieja. Carl Sagan popularizó la idea con el nombre de «calendario cósmico».',
  how2: '¿Cómo se conocen esas edades? La del universo se deduce del fondo cósmico de microondas y de la expansión del espacio; la del sistema solar, de la datación de los meteoritos más antiguos, y la historia de la Tierra, de la datación radiactiva de rocas y fósiles.',
  how3: ['Para distancias en lugar de tiempos, consulta ', 'el tiempo que tarda la luz (en inglés)', '.'],
  credit:
    'Edades redondeadas a partir de la NASA y la literatura científica; las fechas más antiguas tienen incertidumbres de decenas a cientos de millones de años.',
  faq: [
    {
      q: '¿Qué edad tiene el universo?',
      a: 'Unos 13.800 millones de años, según las mediciones del fondo cósmico de microondas. En un calendario de un año con toda la historia cósmica, los seres humanos aparecen en los últimos minutos del 31 de diciembre.',
    },
    {
      q: '¿Cuánto dura un segundo en el calendario cósmico?',
      a: 'Unos 440 años. Un minuto equivale a unos 26.000 años, una hora a unos 1,6 millones y un día a unos 38 millones, así que una vida de 80 años dura menos de una quinta parte de segundo.',
    },
    {
      q: '¿Cuándo vivieron los dinosaurios en el calendario cósmico?',
      a: 'Los primeros dinosaurios aparecen hacia Navidad (hace 230 millones de años), y el asteroide que acabó con su era cae el 30 de diciembre (hace 66 millones de años).',
    },
  ],
};

const pt: CosmicMessages = {
  path: '/pt/calendario-cosmico',
  metaTitle: 'Calendário cósmico: a história do universo em um ano',
  description:
    'Os 13,8 bilhões de anos do universo comprimidos num único ano, do Big Bang à chegada à Lua, com um conversor de datas e a sua vida em segundos cósmicos.',
  pageTitle: 'Calendário cósmico: a história do universo em um ano',
  crumb: 'Calendário cósmico',
  title: 'A história do universo em um só ano',
  lede: 'Se todos os 13,8 bilhões de anos desde o Big Bang fossem comprimidos num único ano, o Sol se formaria em setembro, os dinossauros sumiriam em 30 de dezembro e toda a história escrita caberia nos últimos 12 segundos.',
  showAs: 'Mostrar as datas',
  onCalendar: 'Num calendário de um ano',
  inYearsAgo: 'Em anos atrás',
  events: {
    'The Big Bang': 'O Big Bang',
    'The universe becomes transparent; the light we see as the cosmic microwave background sets out':
      'O universo fica transparente; parte a luz que hoje vemos como a radiação cósmica de fundo em micro-ondas',
    'The first stars and galaxies shine': 'Brilham as primeiras estrelas e galáxias',
    'The oldest stars in our Milky Way form': 'Formam-se as estrelas mais antigas da nossa Via Láctea',
    'The Sun and planets form from a collapsing cloud': 'O Sol e os planetas se formam a partir de uma nuvem que colapsa',
    'A Mars-sized body hits the young Earth; the Moon forms from the debris':
      'Um corpo do tamanho de Marte atinge a jovem Terra; a Lua se forma com os destroços',
    'The oldest widely accepted fossils of life on Earth': 'Os fósseis de vida na Terra mais antigos aceitos pela maioria dos cientistas',
    'Microbes start to harvest sunlight (early photosynthesis)': 'Micróbios começam a aproveitar a luz do Sol (a primeira fotossíntese)',
    'The Great Oxidation Event: oxygen builds up in the air': 'O Grande Evento de Oxidação: o oxigênio se acumula no ar',
    'Complex cells with a nucleus (eukaryotes) appear': 'Surgem as células complexas com núcleo (eucariontes)',
    'The Cambrian explosion of animal life begins': 'Começa a explosão cambriana da vida animal',
    'The first plants grow on land': 'As primeiras plantas crescem em terra firme',
    'The first insects': 'Os primeiros insetos',
    'The first animals with four limbs walk on land': 'Os primeiros animais de quatro patas andam em terra firme',
    'The Great Dying: the end-Permian extinction wipes out most species':
      'A Grande Morte: a extinção do fim do Permiano elimina a maioria das espécies',
    'The first dinosaurs': 'Os primeiros dinossauros',
    'The first mammals': 'Os primeiros mamíferos',
    'The first birds, such as Archaeopteryx': 'As primeiras aves, como o Archaeopteryx',
    'The first flowering plants': 'As primeiras plantas com flores',
    'An asteroid impact ends the age of dinosaurs': 'O impacto de um asteroide põe fim à era dos dinossauros',
    'The lines leading to humans and to chimpanzees split': 'Separam-se as linhagens que levam aos humanos e aos chimpanzés',
    'The oldest known stone tools': 'As ferramentas de pedra mais antigas que se conhecem',
    'The first members of our genus, Homo': 'Os primeiros membros do nosso gênero, Homo',
    'The oldest known fossils of modern humans': 'Os fósseis de humanos modernos mais antigos que se conhecem',
    'Farming begins': 'Começa a agricultura',
    'The first writing': 'A primeira escrita',
    'The Great Pyramid of Giza is built (about 2560 BCE)': 'É construída a Grande Pirâmide de Gizé (por volta de 2560 a.C.)',
    'Galileo turns a telescope to the sky (1609)': 'Galileu aponta uma luneta para o céu (1609)',
    'People walk on the Moon (1969)': 'O ser humano pisa na Lua (1969)',
  },
  convertHeading: 'Coloque qualquer momento no calendário',
  number: 'Número',
  meaning: 'Significado',
  units: {
    years: 'anos atrás',
    thousand: 'mil anos atrás',
    million: 'milhões de anos atrás',
    billion: 'bilhões de anos atrás',
    yearCE: 'um ano (negativo para antes de Cristo)',
  },
  enterTime: 'Digite um momento entre hoje e o Big Bang, há 13,8 bilhões de anos.',
  fallsOn: (a, c) => [`${cap(a)}, no calendário cósmico, era `, c, '.'],
  dayHeading: 'O que acontecia num dia do calendário?',
  month: 'Mês',
  day: 'Dia',
  time: 'Hora',
  dayIs: (d, t, a) => [`${cap(d)} às ${t} corresponde a `, a, '.'],
  before: (l, c) => `O item anterior da lista: ${low(l)} (${c}).`,
  after: (l, c) => ` O próximo: ${low(l)} (${c}).`,
  lifeHeading: 'A sua vida no calendário cósmico',
  ageLabel: 'Sua idade em anos',
  agePrompt: 'Digite uma idade entre 1 e 129.',
  life: (a, s) =>
    a === 1 ? ['O seu ano de vida ocupa os últimos ', `${s} segundos`, ' de 31 de dezembro.'] : [`Os seus ${a} anos ocupam os últimos `, `${s} segundos`, ' de 31 de dezembro.'],
  howHeading: 'Como funciona o calendário',
  how1: 'Nesta escala, cada dia equivale a cerca de 38 milhões de anos, cada hora a 1,6 milhão de anos e cada segundo a uns 440 anos. Quase o ano todo passa antes de a Terra existir: o Sol e os planetas só se formam no começo de setembro. A vida animal complexa chega em meados de dezembro, e todos os seres humanos que já viveram cabem nos últimos minutos da noite de Réveillon. Carl Sagan tornou a ideia famosa com o nome de “calendário cósmico”.',
  how2: 'Como se sabe essas idades? A idade do universo vem da radiação cósmica de fundo e da expansão do espaço; a do Sistema Solar, da datação dos meteoritos mais antigos; e a história da Terra, da datação radioativa de rochas e fósseis.',
  how3: ['Para distâncias em vez de tempos, veja ', 'o tempo que a luz leva (em inglês)', '.'],
  credit:
    'Idades arredondadas a partir da NASA e da literatura científica; as datas mais antigas têm incertezas de dezenas a centenas de milhões de anos.',
  faq: [
    {
      q: 'Qual é a idade do universo?',
      a: 'Cerca de 13,8 bilhões de anos, segundo as medições da radiação cósmica de fundo. Num calendário de um ano com toda a história cósmica, os seres humanos aparecem nos últimos minutos de 31 de dezembro.',
    },
    {
      q: 'Quanto dura um segundo no calendário cósmico?',
      a: 'Cerca de 440 anos. Um minuto equivale a uns 26 mil anos, uma hora a uns 1,6 milhão de anos e um dia a uns 38 milhões de anos; uma vida de 80 anos dura menos de um quinto de segundo.',
    },
    {
      q: 'Quando viveram os dinossauros no calendário cósmico?',
      a: 'Os primeiros dinossauros aparecem perto do Natal (há 230 milhões de anos), e o asteroide que encerrou a era deles cai em 30 de dezembro (há 66 milhões de anos).',
    },
  ],
};

const de: CosmicMessages = {
  path: '/de/kosmischer-kalender',
  metaTitle: 'Kosmischer Kalender: die Geschichte des Universums in einem Jahr',
  description:
    'Die 13,8 Milliarden Jahre des Universums in ein Kalenderjahr gepresst, vom Urknall bis zur Mondlandung, mit Datumsrechner und Ihrem Leben in kosmischen Sekunden.',
  pageTitle: 'Kosmischer Kalender: die Geschichte des Universums in einem Jahr',
  crumb: 'Kosmischer Kalender',
  title: 'Die Geschichte des Universums in einem Jahr',
  lede: 'Presst man die 13,8 Milliarden Jahre seit dem Urknall in ein einziges Kalenderjahr, entsteht die Sonne im September, die Dinosaurier verschwinden am 30. Dezember, und die gesamte überlieferte Geschichte passt in die letzten 12 Sekunden.',
  showAs: 'Zeiten anzeigen',
  onCalendar: 'Im Kalenderjahr',
  inYearsAgo: 'In Jahren vor heute',
  events: {
    'The Big Bang': 'Der Urknall',
    'The universe becomes transparent; the light we see as the cosmic microwave background sets out':
      'Das Universum wird durchsichtig; das Licht, das wir heute als kosmische Hintergrundstrahlung sehen, macht sich auf den Weg',
    'The first stars and galaxies shine': 'Die ersten Sterne und Galaxien leuchten',
    'The oldest stars in our Milky Way form': 'Die ältesten Sterne unserer Milchstraße entstehen',
    'The Sun and planets form from a collapsing cloud': 'Sonne und Planeten entstehen aus einer kollabierenden Wolke',
    'A Mars-sized body hits the young Earth; the Moon forms from the debris':
      'Ein marsgroßer Körper trifft die junge Erde; aus den Trümmern entsteht der Mond',
    'The oldest widely accepted fossils of life on Earth': 'Die ältesten allgemein anerkannten Fossilien von Leben auf der Erde',
    'Microbes start to harvest sunlight (early photosynthesis)': 'Mikroben beginnen, Sonnenlicht zu nutzen (frühe Photosynthese)',
    'The Great Oxidation Event: oxygen builds up in the air': 'Die Große Sauerstoffkatastrophe: Sauerstoff reichert sich in der Luft an',
    'Complex cells with a nucleus (eukaryotes) appear': 'Komplexe Zellen mit Zellkern (Eukaryoten) entstehen',
    'The Cambrian explosion of animal life begins': 'Die kambrische Explosion des tierischen Lebens beginnt',
    'The first plants grow on land': 'Die ersten Pflanzen wachsen an Land',
    'The first insects': 'Die ersten Insekten',
    'The first animals with four limbs walk on land': 'Die ersten Vierbeiner gehen an Land',
    'The Great Dying: the end-Permian extinction wipes out most species':
      'Das große Sterben: Das Massenaussterben am Ende des Perm löscht die meisten Arten aus',
    'The first dinosaurs': 'Die ersten Dinosaurier',
    'The first mammals': 'Die ersten Säugetiere',
    'The first birds, such as Archaeopteryx': 'Die ersten Vögel, etwa Archaeopteryx',
    'The first flowering plants': 'Die ersten Blütenpflanzen',
    'An asteroid impact ends the age of dinosaurs': 'Ein Asteroideneinschlag beendet das Zeitalter der Dinosaurier',
    'The lines leading to humans and to chimpanzees split': 'Die Entwicklungslinien zum Menschen und zum Schimpansen trennen sich',
    'The oldest known stone tools': 'Die ältesten bekannten Steinwerkzeuge',
    'The first members of our genus, Homo': 'Die ersten Vertreter unserer Gattung Homo',
    'The oldest known fossils of modern humans': 'Die ältesten bekannten Fossilien des modernen Menschen',
    'Farming begins': 'Der Ackerbau beginnt',
    'The first writing': 'Die erste Schrift',
    'The Great Pyramid of Giza is built (about 2560 BCE)': 'Die Cheops-Pyramide von Gizeh wird gebaut (um 2560 v. Chr.)',
    'Galileo turns a telescope to the sky (1609)': 'Galilei richtet ein Fernrohr auf den Himmel (1609)',
    'People walk on the Moon (1969)': 'Menschen betreten den Mond (1969)',
  },
  convertHeading: 'Jeden Zeitpunkt in den Kalender eintragen',
  number: 'Zahl',
  meaning: 'Bedeutung',
  units: {
    years: 'Jahre vor heute',
    thousand: 'tausend Jahre vor heute',
    million: 'Millionen Jahre vor heute',
    billion: 'Milliarden Jahre vor heute',
    yearCE: 'ein Jahr (mit Minus für v. Chr.)',
  },
  enterTime: 'Geben Sie einen Zeitpunkt zwischen heute und dem Urknall vor 13,8 Milliarden Jahren ein.',
  fallsOn: (a, c) => [`${cap(a)}: Im kosmischen Kalender ist das der `, c, '.'],
  dayHeading: 'Was geschah an einem Kalendertag?',
  month: 'Monat',
  day: 'Tag',
  time: 'Uhrzeit',
  dayIs: (d, t, a) => [`Der ${d} um ${t} Uhr entspricht einem Zeitpunkt `, a, '.'],
  before: (l, c) => `Davor auf der Liste: ${l} (${c}).`,
  after: (l, c) => ` Danach: ${l} (${c}).`,
  lifeHeading: 'Ihr Leben im kosmischen Kalender',
  ageLabel: 'Ihr Alter in Jahren',
  agePrompt: 'Geben Sie ein Alter zwischen 1 und 129 ein.',
  life: (a, s) =>
    a === 1
      ? ['Ihr eines Lebensjahr füllt die letzten ', `${s} Sekunden`, ' des 31. Dezember.']
      : [`Ihre ${a} Jahre füllen die letzten `, `${s} Sekunden`, ' des 31. Dezember.'],
  howHeading: 'So funktioniert der Kalender',
  how1: 'In diesem Maßstab entspricht jeder Tag etwa 38 Millionen Jahren, jede Stunde 1,6 Millionen Jahren und jede Sekunde rund 440 Jahren. Der größte Teil des Jahres vergeht, bevor es die Erde überhaupt gibt: Sonne und Planeten entstehen erst Anfang September. Komplexes tierisches Leben kommt Mitte Dezember, und alle Menschen, die je gelebt haben, passen in die letzten Minuten vor Silvestermitternacht. Carl Sagan machte die Idee als „kosmischen Kalender“ bekannt.',
  how2: 'Woher kennt man diese Alter? Das Alter des Universums folgt aus der kosmischen Hintergrundstrahlung und der Ausdehnung des Raums, das des Sonnensystems aus der Datierung der ältesten Meteoriten und die Geschichte der Erde aus der radiometrischen Datierung von Gesteinen und Fossilien.',
  how3: ['Für Entfernungen statt Zeiten siehe ', 'Lichtlaufzeit (auf Englisch)', '.'],
  credit:
    'Alter gerundet nach Angaben der NASA und der Fachliteratur; frühe Daten sind um zehn bis hunderte Millionen Jahre unsicher.',
  faq: [
    {
      q: 'Wie alt ist das Universum?',
      a: 'Etwa 13,8 Milliarden Jahre, nach Messungen der kosmischen Hintergrundstrahlung. In einem Kalenderjahr der kosmischen Geschichte erscheint der Mensch erst in den letzten Minuten des 31. Dezember.',
    },
    {
      q: 'Wie lang ist eine Sekunde im kosmischen Kalender?',
      a: 'Etwa 440 Jahre. Eine Minute entspricht rund 26 000 Jahren, eine Stunde etwa 1,6 Millionen und ein Tag etwa 38 Millionen Jahren. Ein Leben von 80 Jahren dauert also weniger als eine Fünftelsekunde.',
    },
    {
      q: 'Wann lebten die Dinosaurier im kosmischen Kalender?',
      a: 'Die ersten Dinosaurier erscheinen um Weihnachten (vor 230 Millionen Jahren), und der Asteroid, der ihr Zeitalter beendete, schlägt am 30. Dezember ein (vor 66 Millionen Jahren).',
    },
  ],
};

const fr: CosmicMessages = {
  path: '/fr/calendrier-cosmique',
  metaTitle: 'Calendrier cosmique : l’histoire de l’Univers en un an',
  description:
    'Les 13,8 milliards d’années de l’Univers en une seule année, du Big Bang aux premiers pas sur la Lune, avec un convertisseur et votre vie en secondes cosmiques.',
  pageTitle: 'Calendrier cosmique : l’histoire de l’Univers en un an',
  crumb: 'Calendrier cosmique',
  title: 'L’histoire de l’Univers en une seule année',
  lede: 'Ramenez les 13,8 milliards d’années écoulées depuis le Big Bang à une seule année de calendrier : le Soleil naît en septembre, les dinosaures disparaissent le 30 décembre et toute l’histoire écrite tient dans les 12 dernières secondes.',
  showAs: 'Afficher les dates',
  onCalendar: 'Sur un calendrier d’un an',
  inYearsAgo: 'En années avant aujourd’hui',
  events: {
    'The Big Bang': 'Le Big Bang',
    'The universe becomes transparent; the light we see as the cosmic microwave background sets out':
      'L’Univers devient transparent ; la lumière que nous voyons aujourd’hui comme le fond diffus cosmologique se met en route',
    'The first stars and galaxies shine': 'Les premières étoiles et galaxies s’allument',
    'The oldest stars in our Milky Way form': 'Naissance des plus vieilles étoiles de notre Voie lactée',
    'The Sun and planets form from a collapsing cloud': 'Le Soleil et les planètes naissent d’un nuage qui s’effondre',
    'A Mars-sized body hits the young Earth; the Moon forms from the debris':
      'Un corps de la taille de Mars percute la jeune Terre ; la Lune se forme à partir des débris',
    'The oldest widely accepted fossils of life on Earth': 'Les plus anciens fossiles de vie sur Terre reconnus par la plupart des chercheurs',
    'Microbes start to harvest sunlight (early photosynthesis)': 'Des microbes commencent à exploiter la lumière du Soleil (première photosynthèse)',
    'The Great Oxidation Event: oxygen builds up in the air': 'La Grande Oxydation : l’oxygène s’accumule dans l’air',
    'Complex cells with a nucleus (eukaryotes) appear': 'Apparition des cellules complexes à noyau (eucaryotes)',
    'The Cambrian explosion of animal life begins': 'Début de l’explosion cambrienne de la vie animale',
    'The first plants grow on land': 'Les premières plantes poussent sur la terre ferme',
    'The first insects': 'Les premiers insectes',
    'The first animals with four limbs walk on land': 'Les premiers animaux à quatre membres marchent sur la terre ferme',
    'The Great Dying: the end-Permian extinction wipes out most species':
      'La Grande Extinction : la crise de la fin du Permien fait disparaître la plupart des espèces',
    'The first dinosaurs': 'Les premiers dinosaures',
    'The first mammals': 'Les premiers mammifères',
    'The first birds, such as Archaeopteryx': 'Les premiers oiseaux, comme l’archéoptéryx',
    'The first flowering plants': 'Les premières plantes à fleurs',
    'An asteroid impact ends the age of dinosaurs': 'L’impact d’un astéroïde met fin à l’ère des dinosaures',
    'The lines leading to humans and to chimpanzees split': 'Séparation des lignées qui mènent à l’humain et au chimpanzé',
    'The oldest known stone tools': 'Les plus anciens outils de pierre connus',
    'The first members of our genus, Homo': 'Les premiers représentants de notre genre, Homo',
    'The oldest known fossils of modern humans': 'Les plus anciens fossiles connus d’humains modernes',
    'Farming begins': 'Débuts de l’agriculture',
    'The first writing': 'La première écriture',
    'The Great Pyramid of Giza is built (about 2560 BCE)': 'Construction de la grande pyramide de Gizeh (vers 2560 av. J.-C.)',
    'Galileo turns a telescope to the sky (1609)': 'Galilée tourne une lunette vers le ciel (1609)',
    'People walk on the Moon (1969)': 'Les premiers pas sur la Lune (1969)',
  },
  convertHeading: 'Placez n’importe quel moment sur le calendrier',
  number: 'Nombre',
  meaning: 'Signification',
  units: {
    years: 'ans avant aujourd’hui',
    thousand: 'milliers d’années avant aujourd’hui',
    million: 'millions d’années avant aujourd’hui',
    billion: 'milliards d’années avant aujourd’hui',
    yearCE: 'une année (négative pour av. J.-C.)',
  },
  enterTime: 'Saisissez un moment entre aujourd’hui et le Big Bang, il y a 13,8 milliards d’années.',
  fallsOn: (a, c) => [`${cap(a)}, sur le calendrier cosmique, c’était le `, c, '.'],
  dayHeading: 'Que se passait-il un jour donné du calendrier ?',
  month: 'Mois',
  day: 'Jour',
  time: 'Heure',
  dayIs: (d, t, a) => [`Le ${d} à ${t} correspond à un moment situé `, a, '.'],
  before: (l, c) => `Juste avant sur la liste : ${low(l)} (${c}).`,
  after: (l, c) => ` Ensuite : ${low(l)} (${c}).`,
  lifeHeading: 'Votre vie sur le calendrier cosmique',
  ageLabel: 'Votre âge en années',
  agePrompt: 'Saisissez un âge entre 1 et 129 ans.',
  life: (a, s) =>
    a === 1
      ? ['Votre première année occupe les dernières ', `${s} secondes`, ' du 31 décembre.']
      : [`Vos ${a} ans occupent les dernières `, `${s} secondes`, ' du 31 décembre.'],
  howHeading: 'Comment fonctionne le calendrier',
  how1: 'À cette échelle, chaque jour vaut environ 38 millions d’années, chaque heure 1,6 million d’années et chaque seconde environ 440 ans. La plus grande partie de l’année s’écoule avant même que la Terre existe : le Soleil et les planètes ne se forment qu’au début de septembre. La vie animale complexe arrive à la mi-décembre, et tous les humains qui ont jamais vécu tiennent dans les dernières minutes du réveillon du Nouvel An. Carl Sagan a rendu l’idée célèbre sous le nom de « calendrier cosmique ».',
  how2: 'Comment connaît-on ces âges ? L’âge de l’Univers se déduit du fond diffus cosmologique et de l’expansion de l’espace ; celui du système solaire, de la datation des plus vieilles météorites ; et l’histoire de la Terre, de la datation radiométrique des roches et des fossiles.',
  how3: ['Pour des distances plutôt que des durées, voir ', 'le temps de trajet de la lumière (en anglais)', '.'],
  credit:
    'Âges arrondis d’après la NASA et la littérature scientifique ; les dates les plus anciennes sont incertaines de plusieurs dizaines à plusieurs centaines de millions d’années.',
  faq: [
    {
      q: 'Quel âge a l’Univers ?',
      a: 'Environ 13,8 milliards d’années, d’après les mesures du fond diffus cosmologique. Sur un calendrier d’un an de l’histoire cosmique, les humains apparaissent dans les dernières minutes du 31 décembre.',
    },
    {
      q: 'Combien dure une seconde sur le calendrier cosmique ?',
      a: 'Environ 440 ans. Une minute vaut environ 26 000 ans, une heure environ 1,6 million d’années et un jour environ 38 millions d’années : une vie de 80 ans y dure moins d’un cinquième de seconde.',
    },
    {
      q: 'Quand les dinosaures vivaient-ils sur le calendrier cosmique ?',
      a: 'Les premiers dinosaures apparaissent vers Noël (il y a 230 millions d’années), et l’astéroïde qui a mis fin à leur règne tombe le 30 décembre (il y a 66 millions d’années).',
    },
  ],
};

function cap(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}
function low(s: string): string {
  return s.charAt(0).toLowerCase() + s.slice(1);
}

export const COSMIC_MESSAGES: Record<Locale, CosmicMessages> = { en, es, pt, de, fr };

const INTL: Record<Tr, string> = { es: 'es', pt: 'pt-BR', de: 'de-DE', fr: 'fr-FR' };
const num = (l: Tr, n: number, digits = 0) =>
  new Intl.NumberFormat(INTL[l], { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(n);

/** "hace 66 millones de años", "vor 66 Millionen Jahren", "il y a 66 millions d’années", "há 66 milhões de anos". */
export function agoIn(l: Tr, y: number): string {
  return AGO_WRAP[l](amountIn(l, y));
}
/** The amount alone, in the "years ago" form each language uses after a verb: "66 millones de años atrás". */
export function agoAfterVerb(l: Tr, y: number): string {
  const a = amountIn(l, y);
  return { es: `${a} atrás`, pt: `${a} atrás`, de: `vor ${dative(a)}`, fr: `il y a ${a}` }[l];
}
const AGO_WRAP: Record<Tr, (a: string) => string> = {
  es: (a) => `hace ${a}`,
  pt: (a) => `há ${a}`,
  de: (a) => `vor ${dative(a)}`,
  fr: (a) => `il y a ${a}`,
};
/** German "vor" takes the dative: "Jahre" becomes "Jahren" (Millionen and Milliarden stay). */
const dative = (a: string) => a.replace(/ Jahre$/, ' Jahren').replace(/^1 Jahren$/, '1 Jahr');

function amountIn(l: Tr, y: number): string {
  // Spanish counts in millions ("13 800 millones"); the others in billions ("13,8 bilhões / Milliarden / milliards").
  if (l === 'es') {
    if (y >= 1e6) {
      const mm = y >= 10e6 ? Math.round(y / 1e6) : +(y / 1e6).toFixed(1);
      const s = y >= 10e6 ? num(l, mm) : num(l, mm, Number.isInteger(mm) ? 0 : 1);
      return mm === 1 ? 'un millón de años' : `${s} millones de años`;
    }
    const n = Math.round(y);
    return n === 1 ? '1 año' : `${num(l, n)} años`;
  }
  if (y >= 1e9) {
    const b = +(y / 1e9).toFixed(y % 1e9 === 0 ? 0 : 1);
    const s = num(l, b, Number.isInteger(b) ? 0 : 1);
    return {
      pt: b < 2 ? `${s} bilhão de anos` : `${s} bilhões de anos`,
      de: b === 1 ? `${s} Milliarde Jahre` : `${s} Milliarden Jahre`,
      fr: b < 2 ? `${s} milliard d’années` : `${s} milliards d’années`,
    }[l];
  }
  if (y >= 1e6) {
    const mm = y >= 10e6 ? Math.round(y / 1e6) : +(y / 1e6).toFixed(1);
    const s = num(l, mm, Number.isInteger(mm) ? 0 : 1);
    return {
      pt: mm < 2 ? `${s} milhão de anos` : `${s} milhões de anos`,
      de: mm === 1 ? `${s} Million Jahre` : `${s} Millionen Jahre`,
      fr: mm < 2 ? `${s} million d’années` : `${s} millions d’années`,
    }[l];
  }
  const n = Math.round(y);
  const s = num(l, n);
  return { pt: n === 1 ? '1 ano' : `${s} anos`, de: n === 1 ? '1 Jahr' : `${s} Jahre`, fr: n < 2 ? `${s} an` : `${s} ans` }[l];
}

/** "1 de septiembre", "1. September", "1er septembre"; UTC. */
export function dayIn(l: Tr, d: Date): string {
  const s = new Intl.DateTimeFormat(INTL[l], { month: 'long', day: 'numeric', timeZone: 'UTC' }).format(d);
  return l === 'fr' ? s.replace(/^1 /, '1er ') : s;
}

/** Where a moment falls on the cosmic calendar, like calendarLabel in lib/cosmicCalendar.ts. */
export function calendarIn(l: Tr, d: Date, secondsBefore: number): string {
  const dec31 = { es: '31 de diciembre', pt: '31 de dezembro', de: '31. Dezember', fr: '31 décembre' }[l];
  const s = secondsBefore;
  if (s < 60) {
    if (s < 0.1)
      return {
        es: `${dec31}, a una fracción de segundo de la medianoche`,
        pt: `${dec31}, a uma fração de segundo da meia-noite`,
        de: `${dec31}, einen Sekundenbruchteil vor Mitternacht`,
        fr: `${dec31}, une fraction de seconde avant minuit`,
      }[l];
    const whole = s >= 1;
    const v = whole ? Math.round(s) : +s.toFixed(1);
    const n = num(l, v, whole || Number.isInteger(v) ? 0 : 1);
    const one = v === 1;
    return {
      es: `${dec31}, a ${n} ${one ? 'segundo' : 'segundos'} de la medianoche`,
      pt: `${dec31}, a ${n} ${one ? 'segundo' : 'segundos'} da meia-noite`,
      de: `${dec31}, ${n} ${one ? 'Sekunde' : 'Sekunden'} vor Mitternacht`,
      fr: `${dec31}, ${n} ${v < 2 ? 'seconde' : 'secondes'} avant minuit`,
    }[l];
  }
  if (s < 86_400) {
    const t = new Intl.DateTimeFormat(INTL[l], { hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone: 'UTC' }).format(d);
    return { es: `${dec31} a las ${t}`, pt: `${dec31} às ${t}`, de: `${dec31} um ${t} Uhr`, fr: `${dec31} à ${t}` }[l];
  }
  return dayIn(l, d);
}

/** Seconds with two decimals in the page's language. */
export const secondsIn = (l: Tr, s: number) => num(l, s, 2);
