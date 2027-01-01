/**
 * Planetary mnemonic (/planetary-mnemonic and twins). Each language has its own mnemonics, the ones native speakers
 * learn at school, and its own word bank, because the planets' initials differ (Erde in German gives MVEMJSUN).
 */
import type { Locale } from '../locales';
import { CLASSICS, PLANETS, WORD_BANK } from '../../lib/mnemonic';

export interface MnemonicMessages {
  path: string;
  metaTitle: string;
  description: string;
  tab: string;
  home: string;
  planets: string;
  crumb: string;
  title: string;
  lede: string;
  /** The eight planets in order from the Sun, in this language. */
  names: string[];
  /** Words per planet for the maker and "Surprise me"; each starts with that planet's initial. */
  bank: string[][];
  /** Well-known mnemonics; the first is the one most people learn. `pluto` marks the old nine-word ones. */
  classics: { text: string; note: string; pluto?: boolean }[];
  classicHeading: string;
  classicExplain: string;
  wordsHeading: string;
  wordsScroll: string;
  cols: { word: string; planet: string; distance: string };
  /** Distance in AU, number already formatted; Earth gets its everyday distance too. */
  au: (au: string, earth: boolean) => string;
  moreHeading: string;
  dwarfBefore: string;
  dwarf: string;
  dwarfAfter: string;
  makerHeading: string;
  makerIntro: string;
  needsLetter: (letter: string) => string;
  incomplete: string;
  /** The sentence in this language's quotation marks. */
  quote: (s: string) => string;
  surprise: string;
  copy: string;
  copied: string;
  quizHeading: string;
  quizIntro: string;
  yourOrder: string;
  allRight: string;
  notQuite: (order: string) => string;
  startAgain: string;
  whyHeading: string;
  why: string;
  seeBefore: string;
  positionsLink: string;
  seeMid: string;
  alignmentLink: string;
  seeMid2: string;
  planetsLink: string;
  seeEnd: string;
}

const en: MnemonicMessages = {
  path: '/planetary-mnemonic',
  metaTitle: 'Planetary mnemonic: remember the planets in order',
  description:
    'My Very Educated Mother Just Served Us Nachos and other planet mnemonics, the planet behind each word, a maker for your own, and a quick quiz.',
  tab: 'Planetary mnemonic: remember the planets in order',
  home: 'Home',
  planets: 'The planets',
  crumb: 'Planetary mnemonic',
  title: 'Planetary mnemonic',
  lede: 'Sentences that help you remember the eight planets in order from the Sun, what each word stands for, a maker for your own, and a quick test.',
  names: [...PLANETS],
  bank: WORD_BANK,
  classics: CLASSICS.map((c) => ({ ...c, ...(/Pizzas/.test(c.text) ? { pluto: true } : {}) })),
  classicHeading: 'The one most people learn',
  classicExplain:
    'Mercury, Venus, Earth, Mars, Jupiter, Saturn, Uranus, Neptune. The first letter of each word is the first letter of a planet, in order from the Sun.',
  wordsHeading: 'The words in the mnemonic and their planets',
  wordsScroll: 'Mnemonic words and planets, scrolls sideways',
  cols: { word: 'Word', planet: 'Planet', distance: 'Distance from the Sun' },
  au: (au, earth) => `${au} AU${earth ? ' (about 93 million miles)' : ''}`,
  moreHeading: 'Other planet mnemonics',
  dwarfBefore:
    'With the dwarf planets as well, in order from the Sun (Mercury, Venus, Earth, Mars, Ceres, Jupiter, Saturn, Uranus, Neptune, Pluto, Haumea, Makemake, Eris), try: ',
  dwarf: 'My Very Eager Mouse Chased Juicy Strawberries Under Noisy Purple Hats Making Echoes',
  dwarfAfter: '.',
  makerHeading: 'Make your own planet mnemonic',
  makerIntro:
    'Type a word for each planet, starting with its letter, or press “Surprise me” for a random one. Silly ones are easier to remember.',
  needsLetter: (l) => `Needs to start with ${l}`,
  incomplete: 'Every word needs the right first letter.',
  quote: (s) => `“${s}”`,
  surprise: 'Surprise me',
  copy: 'Copy',
  copied: 'Copied',
  quizHeading: 'Test yourself',
  quizIntro: 'Tap the planets in order, starting with the one nearest the Sun.',
  yourOrder: 'Your order',
  allRight: 'All eight in the right order.',
  notQuite: (o) => `Not quite: the order is ${o}.`,
  startAgain: 'Start again',
  whyHeading: 'Why there is no Pluto any more',
  why: 'In 2006 the International Astronomical Union defined a planet as a body that orbits the Sun, is round, and has cleared other objects from its path. Pluto shares its zone with many other icy bodies, so it became a dwarf planet, and “nine pizzas” became “nachos”.',
  seeBefore: 'See where the planets are today on ',
  positionsLink: 'planetary positions',
  seeMid: ', when several line up on ',
  alignmentLink: 'planetary alignment',
  seeMid2: ', and facts about each on ',
  planetsLink: 'the planets',
  seeEnd: '.',
};

const es: MnemonicMessages = {
  path: '/es/regla-mnemotecnica-planetas',
  metaTitle: 'Regla mnemotécnica de los planetas: recuérdalos en orden',
  description:
    '«Mi Vieja Tía Marta Jamás Supo Usar Nada» y otras frases para recordar los planetas en orden, qué planeta hay tras cada palabra, crea la tuya y ponte a prueba.',
  tab: 'Regla mnemotécnica de los planetas: recuérdalos en orden',
  home: 'Inicio',
  planets: 'Los planetas',
  crumb: 'Regla mnemotécnica de los planetas',
  title: 'Regla mnemotécnica de los planetas',
  lede: 'Frases para recordar los ocho planetas en orden desde el Sol, qué planeta representa cada palabra, un creador para inventar la tuya y un test rápido.',
  names: ['Mercurio', 'Venus', 'Tierra', 'Marte', 'Júpiter', 'Saturno', 'Urano', 'Neptuno'],
  bank: [
    ['Mi'],
    ['Vieja', 'Valiente', 'Veloz', 'Viajera', 'Vanidosa', 'Vistosa'],
    ['Tía', 'Tortuga', 'Tigresa', 'Trompetista', 'Tejedora', 'Tatarabuela'],
    ['Marta', 'María', 'Mercedes', 'Manuela', 'Matilde', 'Marisa'],
    ['Jamás'],
    ['Supo', 'Sabía', 'Sabrá', 'Solía'],
    ['Usar', 'Untar', 'Unir', 'Ubicar'],
    ['Nada', 'Naranjas', 'Nueces', 'Nata', 'Nabos', 'Nudos'],
  ],
  classics: [
    { text: 'Mi Vieja Tía Marta Jamás Supo Usar Nada', note: 'La más conocida desde que Plutón pasó a ser planeta enano, en 2006.' },
    {
      text: 'Mi Viejo Tío Manolo Jamás Supo Usar Números Primos',
      note: 'Una versión de antes de 2006, con Plutón como noveno planeta.',
      pluto: true,
    },
    { text: 'Mi Valiente Tortuga Marisa Jamás Sabrá Untar Nata', note: 'Una de las nuestras: crea la tuya más abajo.' },
  ],
  classicHeading: 'La que aprende casi todo el mundo',
  classicExplain:
    'Mercurio, Venus, Tierra, Marte, Júpiter, Saturno, Urano y Neptuno. La primera letra de cada palabra es la primera letra de un planeta, en orden desde el Sol.',
  wordsHeading: 'Las palabras de la frase y sus planetas',
  wordsScroll: 'Palabras de la frase y planetas; se desplaza hacia los lados',
  cols: { word: 'Palabra', planet: 'Planeta', distance: 'Distancia al Sol' },
  au: (au, earth) => `${au} UA${earth ? ' (unos 150 millones de km)' : ''}`,
  moreHeading: 'Otras frases para recordar los planetas',
  dwarfBefore:
    'Con los planetas enanos también, en orden desde el Sol (Mercurio, Venus, Tierra, Marte, Ceres, Júpiter, Saturno, Urano, Neptuno, Plutón, Haumea, Makemake y Eris), prueba con esta, que es nuestra: ',
  dwarf: 'Mi Vieja Tía Marta Cocina Jamón Sin Usar Nada, Pero Hoy Mejor Espera',
  dwarfAfter: '.',
  makerHeading: 'Crea tu propia frase de los planetas',
  makerIntro:
    'Escribe una palabra para cada planeta que empiece por su letra, o pulsa «Sorpréndeme» para obtener una al azar. Las frases disparatadas se recuerdan mejor.',
  needsLetter: (l) => `Tiene que empezar por ${l}`,
  incomplete: 'Cada palabra tiene que empezar por la letra correcta.',
  quote: (s) => `«${s}»`,
  surprise: 'Sorpréndeme',
  copy: 'Copiar',
  copied: 'Copiada',
  quizHeading: 'Ponte a prueba',
  quizIntro: 'Toca los planetas en orden, empezando por el más cercano al Sol.',
  yourOrder: 'Tu orden',
  allRight: 'Los ocho en el orden correcto.',
  notQuite: (o) => `Casi: el orden es ${o}.`,
  startAgain: 'Empezar de nuevo',
  whyHeading: 'Por qué ya no está Plutón',
  why: 'En 2006 la Unión Astronómica Internacional definió un planeta como un cuerpo que gira alrededor del Sol, es redondo y ha despejado su órbita de otros objetos. Plutón comparte su zona con muchos otros cuerpos helados, así que pasó a ser planeta enano, y las frases perdieron su novena palabra: los «números primos» del tío Manolo se quedaron en «nada».',
  seeBefore: 'Mira dónde están hoy los planetas en ',
  positionsLink: 'posiciones de los planetas',
  seeMid: ', cuándo se alinean varios en ',
  alignmentLink: 'alineación planetaria',
  seeMid2: ' y datos de cada uno en ',
  planetsLink: 'los planetas',
  seeEnd: '.',
};

const pt: MnemonicMessages = {
  path: '/pt/frase-para-decorar-os-planetas',
  metaTitle: 'Frase para decorar os planetas em ordem',
  description:
    '“Minha Velha Traga Meu Jantar: Sopa, Uva, Nozes” e outras frases para decorar a ordem dos planetas, o planeta de cada palavra, crie a sua e faça o teste.',
  tab: 'Frase para decorar os planetas em ordem',
  home: 'Início',
  planets: 'Os planetas',
  crumb: 'Frase para decorar os planetas',
  title: 'Frase para decorar os planetas',
  lede: 'Frases que ajudam a lembrar os oito planetas em ordem a partir do Sol, o que cada palavra representa, um criador para inventar a sua e um teste rápido.',
  names: ['Mercúrio', 'Vênus', 'Terra', 'Marte', 'Júpiter', 'Saturno', 'Urano', 'Netuno'],
  bank: [
    ['Minha'],
    ['Velha', 'Vizinha', 'Vovó', 'Vaca', 'Veterinária'],
    ['Traga', 'Tempere', 'Troque', 'Tire', 'Tranque'],
    ['Meu'],
    ['Jantar', 'Jornal', 'Jipe', 'Jogo', 'Jardim', 'Jaleco'],
    ['Sopa', 'Suco', 'Sorvete', 'Salada', 'Sushi', 'Sanduíche'],
    ['Uva', 'Umbu', 'Uvaia', 'Urucum'],
    ['Nozes', 'Nhoque', 'Nachos', 'Nabo', 'Nata', 'Nêspera'],
  ],
  classics: [
    { text: 'Minha Velha Traga Meu Jantar: Sopa, Uva, Nozes', note: 'A mais conhecida desde que Plutão virou planeta anão, em 2006.' },
    { text: 'Minha Velha Traga Meu Jantar: Sopa, Uva, Nozes e Pão', note: 'A versão antiga, com Plutão como nono planeta.', pluto: true },
    { text: 'Meu Velho Tio Marcos Já Sabe Usar Notebook', note: 'Uma versão mais nova, também com os oito planetas.' },
    { text: 'Minha Vizinha Troque Meu Jornal: Sorvete, Umbu, Nhoque', note: 'Uma das nossas: crie a sua logo abaixo.' },
  ],
  classicHeading: 'A que quase todo mundo aprende',
  classicExplain:
    'Mercúrio, Vênus, Terra, Marte, Júpiter, Saturno, Urano e Netuno. A primeira letra de cada palavra é a primeira letra de um planeta, em ordem a partir do Sol.',
  wordsHeading: 'As palavras da frase e seus planetas',
  wordsScroll: 'Palavras da frase e planetas; role para o lado',
  cols: { word: 'Palavra', planet: 'Planeta', distance: 'Distância do Sol' },
  au: (au, earth) => `${au} UA${earth ? ' (cerca de 150 milhões de km)' : ''}`,
  moreHeading: 'Outras frases para decorar os planetas',
  dwarfBefore:
    'Com os planetas anões também, em ordem a partir do Sol (Mercúrio, Vênus, Terra, Marte, Ceres, Júpiter, Saturno, Urano, Netuno, Plutão, Haumea, Makemake e Éris), experimente esta, que é nossa: ',
  dwarf: 'Minha Velha Tia Maria Cozinha Jantar Sem Usar Nada; Por Hoje, Melhor Esperar',
  dwarfAfter: '.',
  makerHeading: 'Crie sua própria frase dos planetas',
  makerIntro:
    'Digite uma palavra para cada planeta, começando com a letra dele, ou toque em “Me surpreenda” para uma frase ao acaso. As mais bobas são as mais fáceis de lembrar.',
  needsLetter: (l) => `Precisa começar com ${l}`,
  incomplete: 'Cada palavra precisa começar com a letra certa.',
  quote: (s) => `“${s}”`,
  surprise: 'Me surpreenda',
  copy: 'Copiar',
  copied: 'Copiada',
  quizHeading: 'Teste seus conhecimentos',
  quizIntro: 'Toque nos planetas em ordem, começando pelo mais próximo do Sol.',
  yourOrder: 'Sua ordem',
  allRight: 'Os oito na ordem certa.',
  notQuite: (o) => `Quase: a ordem é ${o}.`,
  startAgain: 'Recomeçar',
  whyHeading: 'Por que Plutão não está mais na lista',
  why: 'Em 2006 a União Astronômica Internacional definiu planeta como um corpo que gira em torno do Sol, é redondo e limpou sua órbita de outros objetos. Plutão divide sua região com muitos outros corpos gelados, então virou planeta anão, e o “pão” saiu do jantar da frase.',
  seeBefore: 'Veja onde os planetas estão hoje em ',
  positionsLink: 'posição dos planetas',
  seeMid: ', quando vários se alinham em ',
  alignmentLink: 'alinhamento planetário',
  seeMid2: ' e informações sobre cada um em ',
  planetsLink: 'os planetas',
  seeEnd: '.',
};

const de: MnemonicMessages = {
  path: '/de/merksatz-planeten',
  metaTitle: 'Merksatz Planeten: die Reihenfolge der Planeten merken',
  description:
    '„Mein Vater erklärt mir jeden Sonntag unseren Nachthimmel“ und andere Merksätze für die Planeten, der Planet hinter jedem Wort, eigener Merksatz und ein Quiz.',
  tab: 'Merksatz Planeten: die Reihenfolge der Planeten merken',
  home: 'Startseite',
  planets: 'Die Planeten',
  crumb: 'Merksatz Planeten',
  title: 'Merksätze für die Planeten',
  lede: 'Sätze, mit denen Sie sich die acht Planeten in ihrer Reihenfolge von der Sonne aus merken, welcher Planet hinter jedem Wort steckt, ein Baukasten für Ihren eigenen und ein kurzer Test.',
  names: ['Merkur', 'Venus', 'Erde', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptun'],
  bank: [
    ['Muntere', 'Müde', 'Mutige', 'Mürrische', 'Musikalische', 'Moderne'],
    ['verrückte', 'vergnügte', 'verschlafene', 'vornehme', 'violette', 'verliebte'],
    ['Elefanten', 'Esel', 'Eulen', 'Enten', 'Eichhörnchen', 'Erdmännchen'],
    ['malen', 'mögen', 'messen', 'mischen', 'mampfen', 'melken'],
    ['jeden'],
    ['Sonntag', 'Samstag', 'Sommer', 'Schultag', 'Sonnabend', 'Spieltag'],
    ['ulkige', 'unsere', 'uralte', 'ungesalzene', 'unglaubliche', 'ungeduldige'],
    ['Nudeln', 'Nüsse', 'Nachbarn', 'Nashörner', 'Nilpferde', 'Nougatkekse'],
  ],
  classics: [
    {
      text: 'Mein Vater erklärt mir jeden Sonntag unseren Nachthimmel',
      note: 'Der bekannteste Merksatz, seit Pluto 2006 zum Zwergplaneten wurde.',
    },
    {
      text: 'Mein Vater erklärt mir jeden Sonntag unsere neun Planeten',
      note: 'Der alte Merksatz, mit Pluto als neuntem Planeten.',
      pluto: true,
    },
    { text: 'Muntere vergnügte Elefanten malen jeden Samstag ulkige Nilpferde', note: 'Einer von uns: Bauen Sie unten Ihren eigenen.' },
  ],
  classicHeading: 'Der Merksatz, den fast alle lernen',
  classicExplain:
    'Merkur, Venus, Erde, Mars, Jupiter, Saturn, Uranus, Neptun. Der Anfangsbuchstabe jedes Wortes ist der Anfangsbuchstabe eines Planeten, in der Reihenfolge von der Sonne aus.',
  wordsHeading: 'Die Wörter des Merksatzes und ihre Planeten',
  wordsScroll: 'Wörter des Merksatzes und Planeten, seitlich scrollbar',
  cols: { word: 'Wort', planet: 'Planet', distance: 'Abstand zur Sonne' },
  au: (au, earth) => `${au} AE${earth ? ' (etwa 150 Millionen km)' : ''}`,
  moreHeading: 'Weitere Merksätze für die Planeten',
  dwarfBefore:
    'Mit den Zwergplaneten, in der Reihenfolge von der Sonne aus (Merkur, Venus, Erde, Mars, Ceres, Jupiter, Saturn, Uranus, Neptun, Pluto, Haumea, Makemake, Eris), probieren Sie unseren: ',
  dwarf: 'Mein Vater erklärt mir charmant jeden Sonntag unseren Nachthimmel, präzise, humorvoll, mit Eifer',
  dwarfAfter: '.',
  makerHeading: 'Ihr eigener Merksatz für die Planeten',
  makerIntro:
    'Tippen Sie für jeden Planeten ein Wort mit seinem Anfangsbuchstaben ein, oder drücken Sie „Überraschen Sie mich“ für einen zufälligen Satz. Alberne Sätze merkt man sich leichter.',
  needsLetter: (l) => `Muss mit ${l} anfangen`,
  incomplete: 'Jedes Wort braucht den richtigen Anfangsbuchstaben.',
  quote: (s) => `„${s}“`,
  surprise: 'Überraschen Sie mich',
  copy: 'Kopieren',
  copied: 'Kopiert',
  quizHeading: 'Testen Sie sich',
  quizIntro: 'Tippen Sie die Planeten der Reihe nach an, angefangen mit dem sonnennächsten.',
  yourOrder: 'Ihre Reihenfolge',
  allRight: 'Alle acht in der richtigen Reihenfolge.',
  notQuite: (o) => `Nicht ganz: Die Reihenfolge ist ${o}.`,
  startAgain: 'Noch einmal',
  whyHeading: 'Warum Pluto nicht mehr dabei ist',
  why: '2006 legte die Internationale Astronomische Union fest, dass ein Planet die Sonne umkreist, rund ist und seine Bahn von anderen Körpern freigeräumt hat. Pluto teilt sich seine Zone mit vielen anderen eisigen Körpern und wurde deshalb zum Zwergplaneten, und aus „unsere neun Planeten“ wurde „unseren Nachthimmel“.',
  seeBefore: 'Wo die Planeten heute stehen, sehen Sie unter ',
  positionsLink: 'Planetenpositionen',
  seeMid: ', wann mehrere in einer Reihe stehen, unter ',
  alignmentLink: 'Planetenparade',
  seeMid2: ', und Fakten zu jedem unter ',
  planetsLink: 'Die Planeten',
  seeEnd: '.',
};

const fr: MnemonicMessages = {
  path: '/fr/phrase-mnemotechnique-planetes',
  metaTitle: 'Phrase mnémotechnique des planètes : retenir leur ordre',
  description:
    '« Me Voici Tout Mouillé, Je Suivais Un Nuage » et d’autres moyens mnémotechniques pour l’ordre des planètes, le sens de chaque mot, votre phrase et un quiz.',
  tab: 'Phrase mnémotechnique des planètes : retenir leur ordre',
  home: 'Accueil',
  planets: 'Les planètes',
  crumb: 'Phrase mnémotechnique des planètes',
  title: 'Phrase mnémotechnique des planètes',
  lede: 'Des phrases pour retenir les huit planètes dans l’ordre à partir du Soleil, la planète derrière chaque mot, un outil pour inventer la vôtre et un petit test.',
  names: ['Mercure', 'Vénus', 'Terre', 'Mars', 'Jupiter', 'Saturne', 'Uranus', 'Neptune'],
  bank: [
    ['Mon'],
    ['Vieux', 'Vilain', 'Vaillant', 'Vrai'],
    ['Tonton', 'Toutou', 'Toucan', 'Tigre', 'Tapir', 'Têtard'],
    ['Marcel', 'Maurice', 'Michel', 'Martin', 'Mathis', 'Max'],
    ['Jongle', 'Joue', 'Jardine', 'Jubile', 'Jase', 'Jeûne'],
    ['Sous', 'Sur'],
    ['Un'],
    ['Nuage', 'Noyer', 'Navire', 'Nénuphar', 'Nid', 'Narval'],
  ],
  classics: [
    {
      text: 'Me Voici Tout Mouillé, Je Suivais Un Nuage',
      note: 'La plus répandue depuis que Pluton est devenue une planète naine, en 2006.',
    },
    {
      text: 'Mon Vieux, Tu M’as Jeté Sur Une Nouvelle Planète',
      note: 'L’ancienne version, avec Pluton comme neuvième planète.',
      pluto: true,
    },
    { text: 'Mon Vieux Toucan Michel Jongle Sur Un Nénuphar', note: 'Une des nôtres : inventez la vôtre ci-dessous.' },
  ],
  classicHeading: 'Celle que presque tout le monde apprend',
  classicExplain:
    'Mercure, Vénus, Terre, Mars, Jupiter, Saturne, Uranus, Neptune. La première lettre de chaque mot est la première lettre d’une planète, dans l’ordre à partir du Soleil.',
  wordsHeading: 'Les mots de la phrase et leurs planètes',
  wordsScroll: 'Mots de la phrase et planètes, défilement horizontal',
  cols: { word: 'Mot', planet: 'Planète', distance: 'Distance au Soleil' },
  au: (au, earth) => `${au} ua${earth ? ' (environ 150 millions de km)' : ''}`,
  moreHeading: 'Autres phrases pour retenir les planètes',
  dwarfBefore:
    'Avec les planètes naines aussi, dans l’ordre à partir du Soleil (Mercure, Vénus, Terre, Mars, Cérès, Jupiter, Saturne, Uranus, Neptune, Pluton, Hauméa, Makémaké, Éris), essayez la nôtre : ',
  dwarf: 'Me Voici Tout Mouillé, Comme Je Suivais Un Nuage, Pressé, Heureux, Mais Égaré',
  dwarfAfter: '.',
  makerHeading: 'Inventez votre phrase mnémotechnique',
  makerIntro:
    'Tapez un mot pour chaque planète, qui commence par sa lettre, ou appuyez sur « Surprenez-moi » pour une phrase au hasard. Les plus loufoques se retiennent le mieux.',
  needsLetter: (l) => `Doit commencer par ${l}`,
  incomplete: 'Chaque mot doit commencer par la bonne lettre.',
  quote: (s) => `« ${s} »`,
  surprise: 'Surprenez-moi',
  copy: 'Copier',
  copied: 'Copiée',
  quizHeading: 'Testez-vous',
  quizIntro: 'Touchez les planètes dans l’ordre, en commençant par la plus proche du Soleil.',
  yourOrder: 'Votre ordre',
  allRight: 'Les huit dans le bon ordre.',
  notQuite: (o) => `Presque : l’ordre est ${o}.`,
  startAgain: 'Recommencer',
  whyHeading: 'Pourquoi Pluton n’y est plus',
  why: 'En 2006, l’Union astronomique internationale a défini une planète comme un corps qui tourne autour du Soleil, qui est rond et qui a fait le ménage sur son orbite. Pluton partage sa région avec beaucoup d’autres corps glacés : elle est devenue une planète naine, et la « nouvelle planète » a disparu des phrases.',
  seeBefore: 'Voyez où sont les planètes aujourd’hui sur ',
  positionsLink: 'la position des planètes',
  seeMid: ', quand plusieurs s’alignent sur ',
  alignmentLink: 'l’alignement des planètes',
  seeMid2: ', et des faits sur chacune sur ',
  planetsLink: 'les planètes',
  seeEnd: '.',
};

export const MNEMONIC_MESSAGES: Record<Locale, MnemonicMessages> = { en, es, pt, de, fr };
