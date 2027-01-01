/** Telescope calculator (/telescope-calculator and twins): magnification, field, exit pupil and limits. */
import type { Locale } from '../locales';
import type { Faq } from '../../lib/faqs';
import type { Use } from '../../lib/eyepieces';

export type FieldTarget = 'Andromeda Galaxy' | 'Pleiades' | 'Orion Nebula' | 'Full Moon' | 'Ring Nebula';
type Num = (n: number, d: number) => string;

export interface TelescopeMessages {
  path: string;
  home: string;
  crumb: string;
  metaTitle: string;
  description: string;
  title: string;
  lede: string;
  labels: { aperture: string; focal: string; eyepiece: string; afov: string; barlow: string; none: string };
  printedNote: string;
  results: string;
  cards: {
    mag: [string, (max: number) => string, string];
    fov: [string, (moons: string) => string, (pct: number) => string];
    pupil: [string, string, string, string];
    faint: [string, (mag: string) => string, string];
    detail: [string, string];
    ratio: [string, string, string, string, (fr: string) => string];
    grasp: [string, string];
    range: [string, (lo: number, hi: number) => string, string];
  };
  fitHeading: string;
  targets: Record<FieldTarget, string>;
  fitLine: (name: string, size: string, fits: boolean) => string;
  jupiter: (power: number, how: string) => string;
  jupiterTimes: (x: string) => string;
  jupiterSame: string;
  jupiterPct: (p: number) => string;
  setHeading: string;
  setNote: (afov: number, barlow: string | null) => string;
  caption: string;
  cols: { eyepiece: string; power: string; field: string; pupil: string; use: string };
  useButton: (mm: number) => string;
  uses: Record<Use, string>;
  apertureHeading: string;
  aperture: string;
  links: { text: string; to: string }[];
  rules: string;
  num?: Num;
  faq: Faq[];
}

const en: TelescopeMessages = {
  path: '/telescope-calculator',
  home: 'Home',
  crumb: 'Telescope calculator',
  metaTitle: 'Telescope calculator: magnification, field of view and limits',
  description:
    'Magnification, true field of view, exit pupil, faintest stars and finest detail for your telescope, eyepieces and Barlow, with what each eyepiece is good for.',
  title: 'Telescope calculator',
  lede: 'Enter your telescope and eyepiece to get the magnification, how much sky you will see, the faintest stars it can show and the most power worth using.',
  labels: {
    aperture: 'Aperture (mm)',
    focal: 'Telescope focal length (mm)',
    eyepiece: 'Eyepiece focal length (mm)',
    afov: 'Eyepiece apparent field (°)',
    barlow: 'Barlow lens',
    none: 'None',
  },
  printedNote: 'Both focal lengths are printed on the tube and eyepiece. Plössl eyepieces are usually about 50°; wide-field ones 68° to 82°.',
  results: 'Results',
  cards: {
    mag: ['Magnification', (max) => `More than this telescope can use (about ${max}× at best).`, 'The power with this eyepiece.'],
    fov: ['True field of view', (x) => `Fits ${x} full Moons across.`, (p) => `About ${p}% of the full Moon’s width.`],
    pupil: [
      'Exit pupil',
      'Wider than a dark-adapted pupil: some light is wasted.',
      'Very small: views will look dim and blurry.',
      '2 to 4 mm is ideal for most viewing.',
    ],
    faint: ['Faintest stars', (x) => `magnitude ${x}`, 'Under a dark sky; about 6 with the naked eye.'],
    detail: ['Finest detail', 'The Dawes limit: the closest double stars it can split in steady air.'],
    ratio: [
      'Focal ratio',
      'Fast: wide views, good for galaxies and clusters.',
      'Slow: narrow, high-power views of planets and the Moon.',
      'All-round.',
      (fr) => ` f/${fr} with the Barlow.`,
    ],
    grasp: ['Light grasp', 'As much light as that many dark-adapted eyes.'],
    range: ['Useful power range', (lo, hi) => `${lo}× to ${hi}×`, 'Below the lowest, light spills past your pupil; above the highest, views go soft.'],
  },
  fitHeading: 'What fits in the view',
  targets: { 'Andromeda Galaxy': 'Andromeda Galaxy', Pleiades: 'Pleiades', 'Orion Nebula': 'Orion Nebula', 'Full Moon': 'Full Moon', 'Ring Nebula': 'Ring Nebula' },
  fitLine: (_n, size, fits) => ` (about ${size} across): ${fits ? 'fits whole' : 'too big to see whole; you will look at part of it'}`,
  jupiter: (p, how) => `At ${p}×, Jupiter (about 45″ across at its closest) looks ${how} the full Moon does to your naked eye.`,
  jupiterTimes: (x) => `${x} times as wide as`,
  jupiterSame: 'about as wide as',
  jupiterPct: (p) => `${p}% as wide as`,
  setHeading: 'Every eyepiece on this telescope',
  setNote: (a, b) => `Common eyepiece sizes with a ${a}° apparent field${b ? ` and the ${b} Barlow` : ''}. Pick one to use it above.`,
  caption: 'Magnification, field and exit pupil for each eyepiece',
  cols: { eyepiece: 'Eyepiece', power: 'Power', field: 'True field', pupil: 'Exit pupil', use: 'Good for' },
  useButton: (mm) => `Use ${mm} mm eyepiece`,
  uses: {
    'Too little power': 'Too little power',
    'Finding, large clusters': 'Finding, large clusters',
    'Galaxies, nebulae': 'Galaxies, nebulae',
    'All-round, Moon': 'All-round, Moon',
    'Planets, double stars': 'Planets, double stars',
    'Steady nights only': 'Steady nights only',
    'Too much power': 'Too much power',
  },
  apertureHeading: 'Aperture matters most',
  aperture:
    'A telescope’s power to show faint things and fine detail comes from its aperture, the width of its main lens or mirror. Magnification only enlarges what the aperture collects, and the air above you rarely allows more than about 250×. Start with a low-power eyepiece to find objects, then switch up.',
  links: [],
  rules:
    'Rules of thumb: maximum useful power 2× aperture in mm, lowest useful power aperture ÷ 7; light grasp (aperture ÷ 7 mm)²; a Barlow multiplies the focal length; limiting magnitude 7.7 + 5 log₁₀(aperture in cm); Dawes limit 116 ÷ aperture in mm.',
  faq: [],
};

const es: TelescopeMessages = {
  path: '/es/calculadora-telescopio',
  home: 'Inicio',
  crumb: 'Calculadora de telescopio',
  metaTitle: 'Calculadora de telescopio: aumentos, campo de visión y límites',
  description:
    'Aumentos, campo real, pupila de salida, estrellas más débiles y detalle más fino de tu telescopio, oculares y lente Barlow, y para qué sirve cada ocular.',
  title: 'Calculadora de telescopio',
  lede: 'Introduce tu telescopio y tu ocular para saber los aumentos, cuánto cielo verás, las estrellas más débiles que puede mostrar y el máximo de aumentos que merece la pena usar.',
  labels: {
    aperture: 'Apertura (mm)',
    focal: 'Distancia focal del telescopio (mm)',
    eyepiece: 'Distancia focal del ocular (mm)',
    afov: 'Campo aparente del ocular (°)',
    barlow: 'Lente Barlow',
    none: 'Ninguna',
  },
  printedNote:
    'Las dos distancias focales vienen impresas en el tubo y en el ocular. Los oculares Plössl suelen tener unos 50°; los de gran campo, de 68° a 82°.',
  results: 'Resultados',
  cards: {
    mag: ['Aumentos', (max) => `Más de lo que este telescopio puede aprovechar (unos ${max}× como mucho).`, 'Los aumentos con este ocular.'],
    fov: ['Campo real', (x) => `Caben ${x} lunas llenas de lado a lado.`, (p) => `Alrededor del ${p} % del ancho de la luna llena.`],
    pupil: [
      'Pupila de salida',
      'Más ancha que una pupila adaptada a la oscuridad: se pierde algo de luz.',
      'Muy pequeña: la imagen se verá oscura y borrosa.',
      'Entre 2 y 4 mm es lo ideal para la mayoría de las observaciones.',
    ],
    faint: ['Estrellas más débiles', (x) => `magnitud ${x}`, 'Con cielo oscuro; a simple vista, unos 6.'],
    detail: ['Detalle más fino', 'El límite de Dawes: las estrellas dobles más cerradas que puede separar con aire estable.'],
    ratio: [
      'Relación focal',
      'Rápido: campos amplios, bueno para galaxias y cúmulos.',
      'Lento: campos estrechos y muchos aumentos para planetas y la Luna.',
      'Todoterreno.',
      (fr) => ` f/${fr} con la Barlow.`,
    ],
    grasp: ['Captación de luz', 'Tanta luz como ese número de ojos adaptados a la oscuridad.'],
    range: ['Aumentos útiles', (lo, hi) => `De ${lo}× a ${hi}×`, 'Por debajo del mínimo, la luz se sale de tu pupila; por encima del máximo, la imagen pierde nitidez.'],
  },
  fitHeading: 'Qué cabe en el campo',
  targets: {
    'Andromeda Galaxy': 'Galaxia de Andrómeda',
    Pleiades: 'Pléyades',
    'Orion Nebula': 'Nebulosa de Orión',
    'Full Moon': 'Luna llena',
    'Ring Nebula': 'Nebulosa del Anillo',
  },
  fitLine: (_n, size, fits) => ` (unos ${size} de ancho): ${fits ? 'el objeto entero cabe en el campo' : 'el objeto es demasiado grande para verlo entero; verás solo una parte'}`,
  jupiter: (p, how) => `A ${p}×, Júpiter (unos 45″ de diámetro en su máximo acercamiento) se ve ${how} a simple vista.`,
  jupiterTimes: (x) => `${x} veces más ancho que la luna llena`,
  jupiterSame: 'más o menos igual de ancho que la luna llena',
  jupiterPct: (p) => `con un ${p} % del ancho de la luna llena`,
  setHeading: 'Todos los oculares en este telescopio',
  setNote: (a, b) => `Tamaños de ocular habituales con un campo aparente de ${a}°${b ? ` y la Barlow de ${b}` : ''}. Elige uno para usarlo arriba.`,
  caption: 'Aumentos, campo y pupila de salida de cada ocular',
  cols: { eyepiece: 'Ocular', power: 'Aumentos', field: 'Campo real', pupil: 'Pupila de salida', use: 'Para' },
  useButton: (mm) => `Usar el ocular de ${mm} mm`,
  uses: {
    'Too little power': 'Pocos aumentos',
    'Finding, large clusters': 'Buscar objetos, cúmulos grandes',
    'Galaxies, nebulae': 'Galaxias, nebulosas',
    'All-round, Moon': 'Uso general, la Luna',
    'Planets, double stars': 'Planetas, estrellas dobles',
    'Steady nights only': 'Solo noches con aire estable',
    'Too much power': 'Demasiados aumentos',
  },
  apertureHeading: 'Lo que más importa es la apertura',
  aperture:
    'La capacidad de un telescopio para mostrar objetos débiles y detalles finos depende de su apertura, el diámetro de su lente o espejo principal. Los aumentos solo agrandan lo que la apertura recoge, y la atmósfera rara vez permite más de unos 250×. Empieza con un ocular de pocos aumentos para encontrar los objetos y luego sube.',
  links: [
    { text: 'Qué observar esta noche: ', to: '' },
    { text: 'constelaciones', to: '/es/constelaciones' },
    { text: ' y ', to: '' },
    { text: 'lluvias de estrellas', to: '/es/lluvias-de-estrellas' },
    { text: '.', to: '' },
  ],
  rules:
    'Reglas prácticas: aumento máximo útil 2× la apertura en mm; aumento mínimo útil, apertura ÷ 7; captación de luz (apertura ÷ 7 mm)²; una Barlow multiplica la distancia focal; magnitud límite 7,7 + 5 log₁₀(apertura en cm); límite de Dawes 116 ÷ apertura en mm.',
  faq: [
    {
      q: '¿Cómo se calculan los aumentos de un telescopio?',
      a: 'Divide la distancia focal del telescopio entre la del ocular. Un telescopio de 1000 mm con un ocular de 25 mm da 40 aumentos.',
    },
    {
      q: '¿Cuál es el aumento máximo útil?',
      a: 'Unas dos veces la apertura en milímetros, es decir, unos 200× para un telescopio de 100 mm. Por encima, la imagen se vuelve más oscura y borrosa, y de todos modos la atmósfera rara vez permite más de unos 250×.',
    },
    {
      q: '¿Para qué sirve una lente Barlow?',
      a: 'Multiplica la distancia focal del telescopio, por 2 en una Barlow 2×, así que cada ocular da el doble de aumentos y la mitad de campo. Es una forma barata de duplicar un juego de oculares, pero no eleva el aumento máximo útil que fija la apertura.',
    },
  ],
};

const pt: TelescopeMessages = {
  path: '/pt/calculadora-de-telescopio',
  home: 'Início',
  crumb: 'Calculadora de telescópio',
  metaTitle: 'Calculadora de telescópio: aumento, campo de visão e limites',
  description:
    'Aumento, campo real, pupila de saída, estrelas mais fracas e menor detalhe do seu telescópio, oculares e lente Barlow, e para que serve cada ocular.',
  title: 'Calculadora de telescópio',
  lede: 'Informe o seu telescópio e a ocular para saber o aumento, quanto céu você vai ver, as estrelas mais fracas que ele mostra e o maior aumento que vale a pena usar.',
  labels: {
    aperture: 'Abertura (mm)',
    focal: 'Distância focal do telescópio (mm)',
    eyepiece: 'Distância focal da ocular (mm)',
    afov: 'Campo aparente da ocular (°)',
    barlow: 'Lente Barlow',
    none: 'Nenhuma',
  },
  printedNote:
    'As duas distâncias focais vêm impressas no tubo e na ocular. Oculares Plössl costumam ter cerca de 50°; as de campo amplo, de 68° a 82°.',
  results: 'Resultados',
  cards: {
    mag: ['Aumento', (max) => `Mais do que este telescópio consegue aproveitar (cerca de ${max}× no máximo).`, 'O aumento com esta ocular.'],
    fov: ['Campo real', (x) => `Cabem ${x} luas cheias de um lado a outro.`, (p) => `Cerca de ${p}% da largura da lua cheia.`],
    pupil: [
      'Pupila de saída',
      'Maior que uma pupila adaptada ao escuro: parte da luz se perde.',
      'Muito pequena: a imagem fica escura e borrada.',
      'De 2 a 4 mm é o ideal para a maioria das observações.',
    ],
    faint: ['Estrelas mais fracas', (x) => `magnitude ${x}`, 'Com céu escuro; a olho nu, cerca de 6.'],
    detail: ['Menor detalhe', 'O limite de Dawes: as estrelas duplas mais próximas que ele separa com o ar estável.'],
    ratio: [
      'Razão focal',
      'Rápido: campos amplos, bom para galáxias e aglomerados.',
      'Lento: campos estreitos e muito aumento para planetas e a Lua.',
      'Versátil.',
      (fr) => ` f/${fr} com a Barlow.`,
    ],
    grasp: ['Captação de luz', 'Tanta luz quanto esse número de olhos adaptados ao escuro.'],
    range: ['Faixa de aumento útil', (lo, hi) => `De ${lo}× a ${hi}×`, 'Abaixo do mínimo, a luz sobra fora da sua pupila; acima do máximo, a imagem perde a nitidez.'],
  },
  fitHeading: 'O que cabe no campo',
  targets: {
    'Andromeda Galaxy': 'Galáxia de Andrômeda',
    Pleiades: 'Plêiades',
    'Orion Nebula': 'Nebulosa de Órion',
    'Full Moon': 'Lua cheia',
    'Ring Nebula': 'Nebulosa do Anel',
  },
  fitLine: (_n, size, fits) => ` (cerca de ${size} de largura): ${fits ? 'o objeto cabe inteiro no campo' : 'o objeto é grande demais para caber inteiro; você verá só uma parte'}`,
  jupiter: (p, how) => `Com ${p}×, Júpiter (cerca de 45″ de diâmetro na maior aproximação) parece ${how} a olho nu.`,
  jupiterTimes: (x) => `${x} vezes mais largo que a lua cheia`,
  jupiterSame: 'mais ou menos do tamanho da lua cheia',
  jupiterPct: (p) => `ter ${p}% da largura da lua cheia`,
  setHeading: 'Todas as oculares neste telescópio',
  setNote: (a, b) => `Tamanhos comuns de ocular com campo aparente de ${a}°${b ? ` e a Barlow de ${b}` : ''}. Escolha uma para usá-la acima.`,
  caption: 'Aumento, campo e pupila de saída de cada ocular',
  cols: { eyepiece: 'Ocular', power: 'Aumento', field: 'Campo real', pupil: 'Pupila de saída', use: 'Boa para' },
  useButton: (mm) => `Usar a ocular de ${mm} mm`,
  uses: {
    'Too little power': 'Aumento de menos',
    'Finding, large clusters': 'Localizar objetos, aglomerados grandes',
    'Galaxies, nebulae': 'Galáxias, nebulosas',
    'All-round, Moon': 'Uso geral, a Lua',
    'Planets, double stars': 'Planetas, estrelas duplas',
    'Steady nights only': 'Só em noites de ar estável',
    'Too much power': 'Aumento demais',
  },
  apertureHeading: 'O que mais importa é a abertura',
  aperture:
    'A capacidade de um telescópio de mostrar objetos fracos e detalhes finos vem da abertura, o diâmetro da lente ou do espelho principal. O aumento só amplia o que a abertura recolhe, e a atmosfera raramente permite mais de uns 250×. Comece com uma ocular de pouco aumento para achar os objetos e depois troque.',
  links: [
    { text: 'O que observar esta noite: ', to: '' },
    { text: 'constelações', to: '/pt/constelacoes' },
    { text: ' e ', to: '' },
    { text: 'chuvas de meteoros', to: '/pt/chuvas-de-meteoros' },
    { text: '.', to: '' },
  ],
  rules:
    'Regras práticas: aumento máximo útil 2× a abertura em mm; aumento mínimo útil, abertura ÷ 7; captação de luz (abertura ÷ 7 mm)²; a Barlow multiplica a distância focal; magnitude limite 7,7 + 5 log₁₀(abertura em cm); limite de Dawes 116 ÷ abertura em mm.',
  faq: [
    {
      q: 'Como calcular o aumento de um telescópio?',
      a: 'Divida a distância focal do telescópio pela da ocular. Um telescópio de 1.000 mm com uma ocular de 25 mm aumenta 40 vezes.',
    },
    {
      q: 'Qual é o aumento máximo útil?',
      a: 'Cerca de duas vezes a abertura em milímetros, ou seja, uns 200× para um telescópio de 100 mm. Acima disso a imagem fica mais escura e borrada, e a atmosfera raramente permite mais de uns 250× de qualquer forma.',
    },
    {
      q: 'Para que serve uma lente Barlow?',
      a: 'Ela multiplica a distância focal do telescópio, por 2 numa Barlow 2×, então cada ocular dá o dobro de aumento e metade do campo. É um jeito barato de dobrar um conjunto de oculares, mas não aumenta o limite de aumento útil definido pela abertura.',
    },
  ],
};

const de: TelescopeMessages = {
  path: '/de/teleskop-rechner',
  home: 'Startseite',
  crumb: 'Teleskop-Rechner',
  metaTitle: 'Teleskop-Rechner: Vergrößerung, Gesichtsfeld und Grenzen',
  description:
    'Vergrößerung, wahres Gesichtsfeld, Austrittspupille, schwächste Sterne und feinste Details für Teleskop, Okulare und Barlowlinse, und wofür jedes Okular taugt.',
  title: 'Teleskop-Rechner',
  lede: 'Geben Sie Teleskop und Okular ein und erfahren Sie die Vergrößerung, wie viel Himmel Sie sehen, die schwächsten Sterne, die es zeigt, und die höchste sinnvolle Vergrößerung.',
  labels: {
    aperture: 'Öffnung (mm)',
    focal: 'Brennweite des Teleskops (mm)',
    eyepiece: 'Brennweite des Okulars (mm)',
    afov: 'Scheinbares Gesichtsfeld des Okulars (°)',
    barlow: 'Barlowlinse',
    none: 'Keine',
  },
  printedNote:
    'Beide Brennweiten stehen auf Tubus und Okular. Plössl-Okulare haben meist etwa 50°, Weitwinkelokulare 68° bis 82°.',
  results: 'Ergebnisse',
  cards: {
    mag: ['Vergrößerung', (max) => `Mehr, als dieses Teleskop nutzen kann (höchstens etwa ${max}×).`, 'Die Vergrößerung mit diesem Okular.'],
    fov: ['Wahres Gesichtsfeld', (x) => `${x} Vollmonde passen nebeneinander hinein.`, (p) => `Etwa ${p} % der Breite des Vollmonds.`],
    pupil: [
      'Austrittspupille',
      'Größer als eine dunkeladaptierte Pupille: Ein Teil des Lichts geht verloren.',
      'Sehr klein: Das Bild wirkt dunkel und unscharf.',
      '2 bis 4 mm sind für die meisten Beobachtungen ideal.',
    ],
    faint: ['Schwächste Sterne', (x) => `Größenklasse ${x}`, 'Unter dunklem Himmel; mit bloßem Auge etwa 6.'],
    detail: ['Feinstes Detail', 'Die Dawes-Grenze: die engsten Doppelsterne, die es bei ruhiger Luft trennt.'],
    ratio: [
      'Öffnungsverhältnis',
      'Lichtstark: weite Felder, gut für Galaxien und Sternhaufen.',
      'Lichtschwach: enge Felder, hohe Vergrößerung für Planeten und den Mond.',
      'Allrounder.',
      (fr) => ` f/${fr} mit der Barlowlinse.`,
    ],
    grasp: ['Lichtsammelvermögen', 'So viel Licht wie diese Zahl dunkeladaptierter Augen.'],
    range: ['Sinnvolle Vergrößerung', (lo, hi) => `${lo}× bis ${hi}×`, 'Unterhalb fällt Licht an der Pupille vorbei, oberhalb wird das Bild weich.'],
  },
  fitHeading: 'Was ins Gesichtsfeld passt',
  targets: {
    'Andromeda Galaxy': 'Andromedagalaxie',
    Pleiades: 'Plejaden',
    'Orion Nebula': 'Orionnebel',
    'Full Moon': 'Vollmond',
    'Ring Nebula': 'Ringnebel',
  },
  fitLine: (_n, size, fits) => ` (etwa ${size} groß): ${fits ? 'das ganze Objekt passt ins Bild' : 'zu groß für das Gesichtsfeld; Sie sehen nur einen Ausschnitt'}`,
  jupiter: (p, how) => `Bei ${p}× erscheint Jupiter (in Erdnähe etwa 45″ groß) ${how} mit bloßem Auge.`,
  jupiterTimes: (x) => `${x}-mal so breit wie der Vollmond`,
  jupiterSame: 'etwa so breit wie der Vollmond',
  jupiterPct: (p) => `${p} % so breit wie der Vollmond`,
  setHeading: 'Alle Okulare an diesem Teleskop',
  setNote: (a, b) => `Übliche Okulargrößen mit ${a}° scheinbarem Gesichtsfeld${b ? ` und der ${b}-Barlowlinse` : ''}. Wählen Sie eines, um es oben zu verwenden.`,
  caption: 'Vergrößerung, Gesichtsfeld und Austrittspupille für jedes Okular',
  cols: { eyepiece: 'Okular', power: 'Vergrößerung', field: 'Wahres Feld', pupil: 'Austrittspupille', use: 'Gut für' },
  useButton: (mm) => `${mm}-mm-Okular verwenden`,
  uses: {
    'Too little power': 'Zu wenig Vergrößerung',
    'Finding, large clusters': 'Aufsuchen, große Sternhaufen',
    'Galaxies, nebulae': 'Galaxien, Nebel',
    'All-round, Moon': 'Allround, Mond',
    'Planets, double stars': 'Planeten, Doppelsterne',
    'Steady nights only': 'Nur bei ruhiger Luft',
    'Too much power': 'Zu viel Vergrößerung',
  },
  apertureHeading: 'Am wichtigsten ist die Öffnung',
  aperture:
    'Wie viel Schwaches und wie feine Details ein Teleskop zeigt, hängt von der Öffnung ab, dem Durchmesser der Hauptlinse oder des Hauptspiegels. Die Vergrößerung bläht nur auf, was die Öffnung sammelt, und die Luft über Ihnen lässt selten mehr als etwa 250× zu. Beginnen Sie mit einem schwach vergrößernden Okular, um Objekte zu finden, und wechseln Sie dann.',
  links: [
    { text: 'Was Sie heute Nacht beobachten können: ', to: '' },
    { text: 'Sternbilder', to: '/de/sternbilder' },
    { text: ' und ', to: '' },
    { text: 'Sternschnuppen', to: '/de/sternschnuppen' },
    { text: '.', to: '' },
  ],
  rules:
    'Faustregeln: höchste sinnvolle Vergrößerung 2× Öffnung in mm, niedrigste Öffnung ÷ 7; Lichtsammelvermögen (Öffnung ÷ 7 mm)²; eine Barlowlinse vervielfacht die Brennweite; Grenzgröße 7,7 + 5 log₁₀(Öffnung in cm); Dawes-Grenze 116 ÷ Öffnung in mm.',
  faq: [
    {
      q: 'Wie berechnet man die Vergrößerung eines Teleskops?',
      a: 'Teilen Sie die Brennweite des Teleskops durch die des Okulars. Ein Teleskop mit 1000 mm Brennweite und ein 25-mm-Okular ergeben 40-fache Vergrößerung.',
    },
    {
      q: 'Was ist die höchste sinnvolle Vergrößerung?',
      a: 'Etwa das Doppelte der Öffnung in Millimetern, also rund 200× bei einem 100-mm-Teleskop. Darüber wird das Bild dunkler und unschärfer, und die Luft lässt ohnehin selten mehr als etwa 250× zu.',
    },
    {
      q: 'Wofür ist eine Barlowlinse gut?',
      a: 'Sie vervielfacht die Brennweite des Teleskops, bei einer 2×-Barlow um das Doppelte, sodass jedes Okular doppelt so stark vergrößert und halb so viel Feld zeigt. So lässt sich ein Okularsatz günstig verdoppeln, die durch die Öffnung gesetzte Höchstvergrößerung steigt dadurch aber nicht.',
    },
  ],
};

const fr: TelescopeMessages = {
  path: '/fr/calculateur-telescope',
  home: 'Accueil',
  crumb: 'Calculateur de télescope',
  metaTitle: 'Calculateur de télescope : grossissement, champ et limites',
  description:
    'Grossissement, champ réel, pupille de sortie, étoiles les plus faibles et plus fins détails pour votre télescope, vos oculaires et votre Barlow, avec leur usage.',
  title: 'Calculateur de télescope',
  lede: 'Saisissez votre télescope et votre oculaire pour connaître le grossissement, la portion de ciel visible, les étoiles les plus faibles accessibles et le grossissement maximal utile.',
  labels: {
    aperture: 'Diamètre (mm)',
    focal: 'Focale du télescope (mm)',
    eyepiece: 'Focale de l’oculaire (mm)',
    afov: 'Champ apparent de l’oculaire (°)',
    barlow: 'Lentille de Barlow',
    none: 'Aucune',
  },
  printedNote:
    'Les deux focales sont inscrites sur le tube et sur l’oculaire. Les oculaires Plössl font en général environ 50° ; les grand-champ de 68° à 82°.',
  results: 'Résultats',
  cards: {
    mag: ['Grossissement', (max) => `Plus que ce que ce télescope peut exploiter (environ ${max}× au mieux).`, 'Le grossissement avec cet oculaire.'],
    fov: ['Champ réel', (x) => `On y aligne ${x} pleines lunes.`, (p) => `Environ ${p} % de la largeur de la pleine lune.`],
    pupil: [
      'Pupille de sortie',
      'Plus large qu’une pupille adaptée à l’obscurité : une partie de la lumière est perdue.',
      'Très petite : l’image paraîtra sombre et floue.',
      'De 2 à 4 mm, c’est l’idéal pour la plupart des observations.',
    ],
    faint: ['Étoiles les plus faibles', (x) => `magnitude ${x}`, 'Sous un ciel noir ; environ 6 à l’œil nu.'],
    detail: ['Plus fins détails', 'La limite de Dawes : les étoiles doubles les plus serrées qu’il sépare par air calme.'],
    ratio: [
      'Rapport focal',
      'Ouvert : grands champs, bien pour les galaxies et les amas.',
      'Fermé : champs étroits et forts grossissements pour les planètes et la Lune.',
      'Polyvalent.',
      (fr) => ` f/${fr} avec la Barlow.`,
    ],
    grasp: ['Pouvoir collecteur', 'Autant de lumière que ce nombre d’yeux adaptés à l’obscurité.'],
    range: ['Grossissements utiles', (lo, hi) => `De ${lo}× à ${hi}×`, 'En dessous, la lumière déborde de votre pupille ; au-dessus, l’image devient molle.'],
  },
  fitHeading: 'Ce qui tient dans le champ',
  targets: {
    'Andromeda Galaxy': 'Galaxie d’Andromède',
    Pleiades: 'Pléiades',
    'Orion Nebula': 'Nébuleuse d’Orion',
    'Full Moon': 'Pleine lune',
    'Ring Nebula': 'Nébuleuse de la Lyre',
  },
  fitLine: (_n, size, fits) => ` (environ ${size} de large) : ${fits ? 'l’objet tient en entier dans le champ' : 'l’objet est trop grand pour tenir en entier ; vous n’en verrez qu’une partie'}`,
  jupiter: (p, how) => `À ${p}×, Jupiter (environ 45″ de diamètre au plus près) paraît ${how} à l’œil nu.`,
  jupiterTimes: (x) => `${x} fois plus large que la pleine lune`,
  jupiterSame: 'à peu près aussi large que la pleine lune',
  jupiterPct: (p) => `faire ${p} % de la largeur de la pleine lune`,
  setHeading: 'Tous les oculaires sur ce télescope',
  setNote: (a, b) => `Focales d’oculaire courantes avec un champ apparent de ${a}°${b ? ` et la Barlow ${b}` : ''}. Choisissez-en une pour l’utiliser ci-dessus.`,
  caption: 'Grossissement, champ et pupille de sortie de chaque oculaire',
  cols: { eyepiece: 'Oculaire', power: 'Grossissement', field: 'Champ réel', pupil: 'Pupille de sortie', use: 'Idéal pour' },
  useButton: (mm) => `Utiliser l’oculaire de ${mm} mm`,
  uses: {
    'Too little power': 'Grossissement trop faible',
    'Finding, large clusters': 'Repérage, grands amas',
    'Galaxies, nebulae': 'Galaxies, nébuleuses',
    'All-round, Moon': 'Polyvalent, la Lune',
    'Planets, double stars': 'Planètes, étoiles doubles',
    'Steady nights only': 'Seulement par air très calme',
    'Too much power': 'Grossissement trop fort',
  },
  apertureHeading: 'Le diamètre compte avant tout',
  aperture:
    'La capacité d’un télescope à montrer des objets faibles et des détails fins dépend de son diamètre, celui de sa lentille ou de son miroir principal. Le grossissement ne fait qu’agrandir ce que le diamètre recueille, et l’atmosphère permet rarement plus de 250× environ. Commencez avec un oculaire à faible grossissement pour trouver les objets, puis montez.',
  links: [
    { text: 'Quoi observer ce soir : ', to: '' },
    { text: 'les constellations', to: '/fr/constellations' },
    { text: ' et ', to: '' },
    { text: 'les étoiles filantes', to: '/fr/etoiles-filantes' },
    { text: '.', to: '' },
  ],
  rules:
    'Règles pratiques : grossissement maximal utile 2× le diamètre en mm, minimal utile diamètre ÷ 7 ; pouvoir collecteur (diamètre ÷ 7 mm)² ; une Barlow multiplie la focale ; magnitude limite 7,7 + 5 log₁₀(diamètre en cm) ; limite de Dawes 116 ÷ diamètre en mm.',
  faq: [
    {
      q: 'Comment calculer le grossissement d’un télescope ?',
      a: 'Divisez la focale du télescope par celle de l’oculaire. Un télescope de 1 000 mm de focale avec un oculaire de 25 mm grossit 40 fois.',
    },
    {
      q: 'Quel est le grossissement maximal utile ?',
      a: 'Environ deux fois le diamètre en millimètres, soit environ 200× pour un télescope de 100 mm. Au-delà, l’image devient plus sombre et plus floue, et l’atmosphère permet de toute façon rarement plus de 250× environ.',
    },
    {
      q: 'À quoi sert une lentille de Barlow ?',
      a: 'Elle multiplie la focale du télescope, par 2 pour une Barlow 2×, si bien que chaque oculaire grossit deux fois plus et montre un champ deux fois plus petit. C’est un moyen économique de doubler une série d’oculaires, mais elle ne relève pas le grossissement maximal utile fixé par le diamètre.',
    },
  ],
};

export const TELESCOPE_MESSAGES: Record<Locale, TelescopeMessages> = { en, es, pt, de, fr };
