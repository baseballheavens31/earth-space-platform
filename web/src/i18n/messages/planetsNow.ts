/** The planets now (/planets and twins): distance, light time, brightness, constellation and best viewing dates. */
import type { Locale } from '../locales';
import type { BestViewing, PlanetName } from '@esi/core/solarsystem';

type Kind = BestViewing['kind'];
type Bright = 'brilliant' | 'veryBright' | 'bright' | 'faint' | 'optics';

export interface PlanetsNowMessages {
  path: string;
  metaTitle: string;
  description: string;
  tab: string;
  home: string;
  sky: string;
  crumb: string;
  title: string;
  lede: string;
  names: Record<PlanetName, string>;
  /** "Next best view: Mars, at opposition on …" (planet, kind, date). */
  nextBest: (planet: string, kind: Kind, date: string) => string;
  /** "Up tonight from New York": the five bright planets above the horizon after dusk, for the visitor's place. */
  upHeading: (place: string) => string;
  /** One planet: its name and the first and last times it is at least 5° up between dusk and dawn. */
  upRow: (planet: string, from: string, until: string) => string;
  /** The bright planets not up in the dark tonight, as a list. */
  upNot: (planets: string) => string;
  upNone: (place: string) => string;
  upNoDark: (place: string) => string;
  /** What "up" means here (dusk: Sun 6° below the horizon; at least 5° up). */
  upNote: string;
  nowHeading: string;
  calculating: string;
  scrollLabel: string;
  caption: string;
  cols: { planet: string; distance: string; light: string; brightness: string; constellation: string };
  /** Millions of km, already formatted. */
  millionKm: (n: string) => string;
  /** Light time: minutes (formatted) under an hour, else hours and minutes. */
  lightMin: (min: string) => string;
  lightHours: (h: number, min: number) => string;
  glare: string;
  brightness: Record<Bright, string>;
  magnitude: (mag: string) => string;
  linksBefore: string;
  tonightLink: string;
  linksMid: string;
  mnemonicLink: string;
  linksMid2: string;
  scienceLink: string;
  linksEnd: string;
  bestHeading: string;
  view: Record<Kind, string>;
  /** ", 26° from the Sun" (degrees already rounded). */
  fromSun: (deg: number) => string;
  termsHeading: string;
  terms: { term: string; text: string }[];
  credit: string;
}

const en: PlanetsNowMessages = {
  path: '/planets',
  metaTitle: 'Planets now: how far each one is from Earth today',
  description:
    'How far each planet is from Earth right now, how long its light takes to reach us, how bright it is, and its next best viewing date.',
  tab: 'The planets now: distances and best viewing dates',
  home: 'Home',
  sky: 'Sky',
  crumb: 'The planets',
  title: 'The planets now',
  lede: 'Where each planet is, how far away it is, how long its light takes to reach us, and the next date it is best placed for viewing.',
  names: { Mercury: 'Mercury', Venus: 'Venus', Mars: 'Mars', Jupiter: 'Jupiter', Saturn: 'Saturn', Uranus: 'Uranus', Neptune: 'Neptune' },
  nextBest: (p, k, d) => `Next best view: ${p}, ${k === 'opposition' ? 'at opposition' : `at greatest ${k}`} on ${d}.`,
  upHeading: (p) => `Up tonight from ${p}`,
  upRow: (n, a, b) => `${n}: from ${a} to ${b}`,
  upNot: (l) => `Not up in the dark tonight: ${l}.`,
  upNone: (p) => `None of the five bright planets is up in the dark tonight from ${p}.`,
  upNoDark: (p) => `The sky does not get dark tonight in ${p}, so no planet is up in the dark.`,
  upNote: 'The five planets you can see without a telescope, between dusk (the Sun 6° below the horizon) and dawn, while at least 5° above the horizon. Times are local.',
  nowHeading: 'Right now',
  calculating: 'Calculating planet positions…',
  scrollLabel: 'Planets now, scrolls sideways on small screens',
  caption: 'Distance, light travel time, brightness and constellation of each planet now',
  cols: {
    planet: 'Planet',
    distance: 'Distance from Earth',
    light: 'Light takes',
    brightness: 'Brightness',
    constellation: 'In the constellation',
  },
  millionKm: (n) => `${n} million km`,
  lightMin: (n) => `${n} minutes`,
  lightHours: (h, mi) => `${h} h ${mi} min`,
  glare: "Lost in the Sun's glare",
  brightness: {
    brilliant: 'Brilliant',
    veryBright: 'Very bright',
    bright: 'Bright',
    faint: 'Faint; dark sky needed',
    optics: 'Binoculars or telescope',
  },
  magnitude: (x) => `(magnitude ${x})`,
  linksBefore: 'Whether a planet is above your horizon tonight depends on where you are: see ',
  tonightLink: "tonight's sky",
  linksMid: '. To remember them in order from the Sun, try a ',
  mnemonicLink: 'planetary mnemonic',
  linksMid2: '. Everything about the planets on this site is gathered on ',
  scienceLink: 'planetary science',
  linksEnd: '.',
  bestHeading: 'Next best viewing dates',
  view: {
    opposition: 'Opposition: up all night and at its brightest',
    'evening elongation': 'Greatest evening elongation: best after sunset',
    'morning elongation': 'Greatest morning elongation: best before sunrise',
  },
  fromSun: (d) => `, ${d}° from the Sun`,
  termsHeading: 'When to look for each planet',
  terms: [
    {
      term: 'Opposition (Mars to Neptune)',
      text: 'Earth passes between the Sun and the planet. The planet rises at sunset, is highest around midnight and is at its brightest. The weeks around opposition are the best time to look.',
    },
    {
      term: 'Greatest elongation (Mercury and Venus)',
      text: 'The inner planets never stray far from the Sun. They are easiest to see when furthest from it: after sunset at an evening elongation, before sunrise at a morning one.',
    },
    {
      term: 'Magnitude',
      text: "Astronomers' brightness scale runs backwards: smaller numbers are brighter. Venus can reach about −4.6; the faintest stars visible from a dark site are about 6.",
    },
    {
      term: 'Light travel time',
      text: 'Light from Neptune left more than four hours ago, so you see each planet as it was a little while back. It is also why signals to spacecraft take so long.',
    },
  ],
  credit:
    "Calculated in your browser with astronomy-engine. Opposition times are checked against the National Astronomical Observatory of Japan's almanac and agree within 30 minutes.",
};

const es: PlanetsNowMessages = {
  path: '/es/planetas',
  metaTitle: 'Planetas hoy: distancia a la Tierra y mejores fechas para verlos',
  description:
    'A qué distancia está cada planeta de la Tierra ahora, cuánto tarda su luz en llegarnos, cuánto brilla, en qué constelación está y su próxima mejor fecha para verlo.',
  tab: 'Los planetas hoy: distancias y mejores fechas para verlos',
  home: 'Inicio',
  sky: 'Cielo',
  crumb: 'Los planetas',
  title: 'Los planetas hoy',
  lede: 'Dónde está cada planeta, a qué distancia, cuánto tarda su luz en llegarnos y la próxima fecha en que estará mejor situado para observarlo.',
  names: { Mercury: 'Mercurio', Venus: 'Venus', Mars: 'Marte', Jupiter: 'Júpiter', Saturn: 'Saturno', Uranus: 'Urano', Neptune: 'Neptuno' },
  nextBest: (p, k, d) =>
    `Próxima mejor ocasión: ${p}, ${k === 'opposition' ? 'en oposición' : `en su máxima elongación ${k === 'evening elongation' ? 'vespertina' : 'matutina'}`}, el ${d}.`,
  upHeading: (p) => `Sobre el horizonte esta noche desde ${p}`,
  upRow: (n, a, b) => `${n}: de ${a} a ${b}`,
  upNot: (l) => `No se ven de noche hoy: ${l}.`,
  upNone: (p) => `Ninguno de los cinco planetas brillantes está sobre el horizonte esta noche desde ${p}.`,
  upNoDark: (p) => `Esta noche no llega a oscurecer en ${p}, así que ningún planeta se ve de noche.`,
  upNote: 'Los cinco planetas que se ven sin telescopio, entre el anochecer (el Sol 6° bajo el horizonte) y el amanecer, mientras están al menos 5° sobre el horizonte. Horas locales.',
  nowHeading: 'Ahora mismo',
  calculating: 'Calculando las posiciones de los planetas…',
  scrollLabel: 'Los planetas ahora; en pantallas pequeñas se desplaza hacia los lados',
  caption: 'Distancia, tiempo que tarda la luz, brillo y constelación de cada planeta ahora',
  cols: {
    planet: 'Planeta',
    distance: 'Distancia a la Tierra',
    light: 'La luz tarda',
    brightness: 'Brillo',
    constellation: 'En la constelación',
  },
  millionKm: (n) => `${n} millones de km`,
  lightMin: (n) => `${n} minutos`,
  lightHours: (h, mi) => `${h} h ${mi} min`,
  glare: 'Perdido en el resplandor del Sol',
  brightness: {
    brilliant: 'Brillantísimo',
    veryBright: 'Muy brillante',
    bright: 'Brillante',
    faint: 'Débil; hace falta cielo oscuro',
    optics: 'Con prismáticos o telescopio',
  },
  magnitude: (x) => `(magnitud ${x})`,
  linksBefore: 'Que un planeta esté sobre tu horizonte esta noche depende de dónde estés: mira ',
  tonightLink: 'el cielo de esta noche',
  linksMid: '. Para recordarlos en orden desde el Sol, prueba una ',
  mnemonicLink: 'regla mnemotécnica de los planetas',
  linksMid2: '. Todo lo que hay en este sitio sobre los planetas está reunido en ',
  scienceLink: 'ciencia planetaria',
  linksEnd: '.',
  bestHeading: 'Próximas mejores fechas para verlos',
  view: {
    opposition: 'Oposición: visible toda la noche y en su máximo brillo',
    'evening elongation': 'Máxima elongación vespertina: mejor después de la puesta de sol',
    'morning elongation': 'Máxima elongación matutina: mejor antes de la salida del sol',
  },
  fromSun: (d) => `, a ${d}° del Sol`,
  termsHeading: 'Cuándo buscar cada planeta',
  terms: [
    {
      term: 'Oposición (de Marte a Neptuno)',
      text: 'La Tierra pasa entre el Sol y el planeta. El planeta sale al ponerse el Sol, está en lo más alto hacia la medianoche y brilla al máximo. Las semanas alrededor de la oposición son el mejor momento para observarlo.',
    },
    {
      term: 'Máxima elongación (Mercurio y Venus)',
      text: 'Los planetas interiores nunca se alejan mucho del Sol. Se ven mejor cuando están más separados de él: después de la puesta de sol en una elongación vespertina y antes de la salida en una matutina.',
    },
    {
      term: 'Magnitud',
      text: 'La escala de brillo de los astrónomos va al revés: cuanto menor es el número, más brillante es el astro. Venus puede llegar a −4,6; las estrellas más débiles que se ven desde un lugar oscuro rondan la magnitud 6.',
    },
    {
      term: 'Tiempo que tarda la luz',
      text: 'La luz de Neptuno salió hace más de cuatro horas, así que ves cada planeta como era hace un rato. Por eso también tardan tanto las señales que se envían a las sondas espaciales.',
    },
  ],
  credit:
    'Calculado en tu navegador con astronomy-engine. Las horas de oposición se han comprobado con el almanaque del Observatorio Astronómico Nacional de Japón y coinciden con un margen de 30 minutos.',
};

const pt: PlanetsNowMessages = {
  path: '/pt/planetas',
  metaTitle: 'Planetas hoje: distância da Terra e melhores datas para ver',
  description:
    'A que distância cada planeta está da Terra agora, quanto sua luz leva para chegar, quanto brilha, em que constelação está e a melhor data para vê-lo.',
  tab: 'Os planetas hoje: distâncias e melhores datas para ver',
  home: 'Início',
  sky: 'Céu',
  crumb: 'Os planetas',
  title: 'Os planetas hoje',
  lede: 'Onde cada planeta está, a que distância, quanto tempo sua luz leva para chegar até nós e a próxima data em que estará mais bem posicionado para observação.',
  names: { Mercury: 'Mercúrio', Venus: 'Vênus', Mars: 'Marte', Jupiter: 'Júpiter', Saturn: 'Saturno', Uranus: 'Urano', Neptune: 'Netuno' },
  nextBest: (p, k, d) =>
    `Próxima melhor chance: ${p}, ${k === 'opposition' ? 'em oposição' : `na máxima elongação ${k === 'evening elongation' ? 'vespertina' : 'matutina'}`}, em ${d}.`,
  upHeading: (p) => `Acima do horizonte esta noite em ${p}`,
  upRow: (n, a, b) => `${n}: das ${a} às ${b}`,
  upNot: (l) => `Não aparecem no céu escuro hoje: ${l}.`,
  upNone: (p) => `Nenhum dos cinco planetas brilhantes está acima do horizonte esta noite em ${p}.`,
  upNoDark: (p) => `O céu não escurece esta noite em ${p}, então nenhum planeta aparece no escuro.`,
  upNote: 'Os cinco planetas visíveis sem telescópio, entre o anoitecer (o Sol 6° abaixo do horizonte) e o amanhecer, enquanto estão pelo menos 5° acima do horizonte. Horários locais.',
  nowHeading: 'Agora',
  calculating: 'Calculando a posição dos planetas…',
  scrollLabel: 'Os planetas agora; em telas pequenas, role para o lado',
  caption: 'Distância, tempo de viagem da luz, brilho e constelação de cada planeta agora',
  cols: { planet: 'Planeta', distance: 'Distância da Terra', light: 'A luz leva', brightness: 'Brilho', constellation: 'Na constelação' },
  millionKm: (n) => `${n} milhões de km`,
  lightMin: (n) => `${n} minutos`,
  lightHours: (h, mi) => `${h} h ${mi} min`,
  glare: 'Escondido no brilho do Sol',
  brightness: {
    brilliant: 'Brilhantíssimo',
    veryBright: 'Muito brilhante',
    bright: 'Brilhante',
    faint: 'Fraco; precisa de céu escuro',
    optics: 'Com binóculos ou telescópio',
  },
  magnitude: (x) => `(magnitude ${x})`,
  linksBefore: 'Se um planeta está acima do seu horizonte esta noite depende de onde você está: veja ',
  tonightLink: 'o céu desta noite',
  linksMid: '. Para lembrar a ordem a partir do Sol, use uma ',
  mnemonicLink: 'frase para decorar os planetas',
  linksMid2: '. Tudo o que este site tem sobre os planetas está reunido em ',
  scienceLink: 'ciência planetária',
  linksEnd: '.',
  bestHeading: 'Próximas melhores datas para observar',
  view: {
    opposition: 'Oposição: visível a noite toda e no auge do brilho',
    'evening elongation': 'Máxima elongação vespertina: melhor depois do pôr do sol',
    'morning elongation': 'Máxima elongação matutina: melhor antes do nascer do sol',
  },
  fromSun: (d) => `, a ${d}° do Sol`,
  termsHeading: 'Quando procurar cada planeta',
  terms: [
    {
      term: 'Oposição (de Marte a Netuno)',
      text: 'A Terra passa entre o Sol e o planeta. O planeta nasce quando o Sol se põe, fica mais alto por volta da meia-noite e brilha ao máximo. As semanas em torno da oposição são a melhor época para observar.',
    },
    {
      term: 'Máxima elongação (Mercúrio e Vênus)',
      text: 'Os planetas internos nunca se afastam muito do Sol. São mais fáceis de ver quando estão mais longe dele: depois do pôr do sol numa elongação vespertina, antes do nascer do sol numa matutina.',
    },
    {
      term: 'Magnitude',
      text: 'A escala de brilho dos astrônomos é ao contrário: quanto menor o número, mais brilhante. Vênus pode chegar a cerca de −4,6; as estrelas mais fracas visíveis de um lugar escuro ficam por volta de 6.',
    },
    {
      term: 'Tempo de viagem da luz',
      text: 'A luz de Netuno saiu de lá há mais de quatro horas, então você vê cada planeta como ele era um pouco antes. É também por isso que os sinais para as sondas espaciais demoram tanto.',
    },
  ],
  credit:
    'Calculado no seu navegador com astronomy-engine. Os horários de oposição foram conferidos com o almanaque do Observatório Astronômico Nacional do Japão e batem com diferença de até 30 minutos.',
};

const de: PlanetsNowMessages = {
  path: '/de/planeten',
  metaTitle: 'Planeten heute: Entfernung zur Erde und beste Sichtbarkeit',
  description:
    'Wie weit jeder Planet gerade von der Erde entfernt ist, wie lange sein Licht braucht, wie hell er ist, sein Sternbild und wann er am besten zu sehen ist.',
  tab: 'Die Planeten heute: Entfernungen und beste Beobachtungstermine',
  home: 'Startseite',
  sky: 'Himmel',
  crumb: 'Die Planeten',
  title: 'Die Planeten heute',
  lede: 'Wo jeder Planet steht, wie weit er entfernt ist, wie lange sein Licht zu uns braucht und wann er als Nächstes am besten zu beobachten ist.',
  names: { Mercury: 'Merkur', Venus: 'Venus', Mars: 'Mars', Jupiter: 'Jupiter', Saturn: 'Saturn', Uranus: 'Uranus', Neptune: 'Neptun' },
  nextBest: (p, k, d) =>
    `Nächste beste Gelegenheit: ${p}, ${k === 'opposition' ? 'in Opposition' : `in größter ${k === 'evening elongation' ? 'östlicher Elongation (Abendsichtbarkeit)' : 'westlicher Elongation (Morgensichtbarkeit)'}`}, am ${d}.`,
  upHeading: (p) => `Heute Nacht am Himmel über ${p}`,
  upRow: (n, a, b) => `${n}: von ${a} bis ${b}`,
  upNot: (l) => `Heute Nacht nicht im Dunkeln zu sehen: ${l}.`,
  upNone: (p) => `Keiner der fünf hellen Planeten steht heute Nacht in ${p} im Dunkeln über dem Horizont.`,
  upNoDark: (p) => `In ${p} wird es heute Nacht nicht dunkel, daher steht kein Planet im Dunkeln am Himmel.`,
  upNote: 'Die fünf Planeten, die Sie ohne Teleskop sehen, zwischen Abenddämmerung (Sonne 6° unter dem Horizont) und Morgendämmerung, solange sie mindestens 5° hoch stehen. Ortszeit.',
  nowHeading: 'Gerade jetzt',
  calculating: 'Die Planetenpositionen werden berechnet…',
  scrollLabel: 'Die Planeten jetzt, auf kleinen Bildschirmen seitlich scrollbar',
  caption: 'Entfernung, Lichtlaufzeit, Helligkeit und Sternbild jedes Planeten jetzt',
  cols: {
    planet: 'Planet',
    distance: 'Entfernung zur Erde',
    light: 'Das Licht braucht',
    brightness: 'Helligkeit',
    constellation: 'Im Sternbild',
  },
  millionKm: (n) => `${n} Mio. km`,
  lightMin: (n) => `${n} Minuten`,
  lightHours: (h, mi) => `${h} Std. ${mi} Min.`,
  glare: 'Im Sonnenlicht verborgen',
  brightness: {
    brilliant: 'Strahlend hell',
    veryBright: 'Sehr hell',
    bright: 'Hell',
    faint: 'Schwach; dunkler Himmel nötig',
    optics: 'Fernglas oder Teleskop',
  },
  magnitude: (x) => `(${x} mag)`,
  linksBefore: 'Ob ein Planet heute Nacht über Ihrem Horizont steht, hängt von Ihrem Ort ab; das zeigt ',
  tonightLink: 'der Himmel heute Nacht',
  linksMid: '. Um sich die Reihenfolge von der Sonne aus zu merken, hilft ein ',
  mnemonicLink: 'Merksatz für die Planeten',
  linksMid2: '. Alles über die Planeten auf dieser Website ist unter ',
  scienceLink: 'Planetenforschung',
  linksEnd: ' gesammelt.',
  bestHeading: 'Die nächsten besten Beobachtungstermine',
  view: {
    opposition: 'Opposition: die ganze Nacht sichtbar und am hellsten',
    'evening elongation': 'Größte östliche Elongation: am besten nach Sonnenuntergang',
    'morning elongation': 'Größte westliche Elongation: am besten vor Sonnenaufgang',
  },
  fromSun: (d) => `, ${d}° von der Sonne entfernt`,
  termsHeading: 'Wann Sie nach welchem Planeten Ausschau halten',
  terms: [
    {
      term: 'Opposition (Mars bis Neptun)',
      text: 'Die Erde zieht zwischen Sonne und Planet hindurch. Der Planet geht bei Sonnenuntergang auf, steht um Mitternacht am höchsten und ist am hellsten. Die Wochen um die Opposition sind die beste Beobachtungszeit.',
    },
    {
      term: 'Größte Elongation (Merkur und Venus)',
      text: 'Die inneren Planeten entfernen sich nie weit von der Sonne. Am leichtesten sind sie zu sehen, wenn sie ihren größten Abstand erreichen: nach Sonnenuntergang bei einer östlichen, vor Sonnenaufgang bei einer westlichen Elongation.',
    },
    {
      term: 'Helligkeit (Magnitude)',
      text: 'Die Helligkeitsskala der Astronomen läuft rückwärts: Kleinere Zahlen bedeuten heller. Venus erreicht etwa −4,6; die schwächsten Sterne, die man an einem dunklen Ort sieht, liegen bei etwa 6.',
    },
    {
      term: 'Lichtlaufzeit',
      text: 'Das Licht von Neptun war mehr als vier Stunden unterwegs, Sie sehen also jeden Planeten so, wie er vor einer Weile war. Deshalb brauchen auch Funksignale zu Raumsonden so lange.',
    },
  ],
  credit:
    'In Ihrem Browser mit astronomy-engine berechnet. Die Oppositionszeiten wurden mit dem Almanach des Nationalen Astronomischen Observatoriums Japans verglichen und stimmen auf 30 Minuten überein.',
};

const fr: PlanetsNowMessages = {
  path: '/fr/planetes',
  metaTitle: 'Planètes aujourd’hui : distance à la Terre et dates d’observation',
  description:
    'À quelle distance est chaque planète en ce moment, le temps que met sa lumière, son éclat, sa constellation et sa prochaine meilleure date d’observation.',
  tab: 'Les planètes aujourd’hui : distances et meilleures dates d’observation',
  home: 'Accueil',
  sky: 'Ciel',
  crumb: 'Les planètes',
  title: 'Les planètes aujourd’hui',
  lede: 'Où se trouve chaque planète, à quelle distance, combien de temps sa lumière met à nous parvenir, et la prochaine date où elle sera le mieux placée pour l’observer.',
  names: { Mercury: 'Mercure', Venus: 'Vénus', Mars: 'Mars', Jupiter: 'Jupiter', Saturn: 'Saturne', Uranus: 'Uranus', Neptune: 'Neptune' },
  nextBest: (p, k, d) =>
    `Prochaine meilleure occasion : ${p}, ${k === 'opposition' ? 'à l’opposition' : `à sa plus grande élongation ${k === 'evening elongation' ? 'du soir' : 'du matin'}`}, le ${d}.`,
  upHeading: (p) => `Au-dessus de l’horizon ce soir depuis ${p}`,
  upRow: (n, a, b) => `${n} : de ${a} à ${b}`,
  upNot: (l) => `Pas visibles de nuit ce soir : ${l}.`,
  upNone: (p) => `Aucune des cinq planètes brillantes n’est au-dessus de l’horizon de nuit ce soir depuis ${p}.`,
  upNoDark: (p) => `La nuit ne tombe pas ce soir à ${p} : aucune planète n’est visible dans le noir.`,
  upNote: 'Les cinq planètes visibles sans télescope, entre le crépuscule (le Soleil 6° sous l’horizon) et l’aube, tant qu’elles sont à 5° au moins au-dessus de l’horizon. Heures locales.',
  nowHeading: 'En ce moment',
  calculating: 'Calcul de la position des planètes…',
  scrollLabel: 'Les planètes en ce moment, défilement horizontal sur petit écran',
  caption: 'Distance, temps de trajet de la lumière, éclat et constellation de chaque planète en ce moment',
  cols: {
    planet: 'Planète',
    distance: 'Distance à la Terre',
    light: 'La lumière met',
    brightness: 'Éclat',
    constellation: 'Dans la constellation',
  },
  millionKm: (n) => `${n} millions de km`,
  lightMin: (n) => `${n} minutes`,
  lightHours: (h, mi) => `${h} h ${mi} min`,
  glare: 'Noyée dans l’éclat du Soleil',
  brightness: {
    brilliant: 'Éblouissante',
    veryBright: 'Très brillante',
    bright: 'Brillante',
    faint: 'Faible ; ciel noir nécessaire',
    optics: 'Jumelles ou télescope',
  },
  magnitude: (x) => `(magnitude ${x})`,
  linksBefore: 'Qu’une planète soit au-dessus de votre horizon ce soir dépend de l’endroit où vous êtes : voyez ',
  tonightLink: 'le ciel de ce soir',
  linksMid: '. Pour les retenir dans l’ordre à partir du Soleil, essayez une ',
  mnemonicLink: 'phrase mnémotechnique',
  linksMid2: '. Tout ce que ce site propose sur les planètes est réuni sur ',
  scienceLink: 'planétologie',
  linksEnd: '.',
  bestHeading: 'Prochaines meilleures dates d’observation',
  view: {
    opposition: 'Opposition : visible toute la nuit et au plus brillant',
    'evening elongation': 'Plus grande élongation du soir : idéale après le coucher du Soleil',
    'morning elongation': 'Plus grande élongation du matin : idéale avant le lever du Soleil',
  },
  fromSun: (d) => `, à ${d}° du Soleil`,
  termsHeading: 'Quand chercher chaque planète',
  terms: [
    {
      term: 'Opposition (de Mars à Neptune)',
      text: 'La Terre passe entre le Soleil et la planète. La planète se lève au coucher du Soleil, culmine vers minuit et brille au maximum. Les semaines autour de l’opposition sont le meilleur moment pour l’observer.',
    },
    {
      term: 'Plus grande élongation (Mercure et Vénus)',
      text: 'Les planètes intérieures ne s’éloignent jamais beaucoup du Soleil. On les voit le mieux quand elles en sont le plus écartées : après le coucher du Soleil lors d’une élongation du soir, avant son lever lors d’une élongation du matin.',
    },
    {
      term: 'Magnitude',
      text: 'L’échelle d’éclat des astronomes fonctionne à l’envers : plus le nombre est petit, plus l’astre est brillant. Vénus peut atteindre environ −4,6 ; les étoiles les plus faibles visibles depuis un site sombre sont vers 6.',
    },
    {
      term: 'Temps de trajet de la lumière',
      text: 'La lumière de Neptune est partie il y a plus de quatre heures : vous voyez chaque planète telle qu’elle était un peu plus tôt. C’est aussi pour cela que les signaux envoyés aux sondes mettent si longtemps.',
    },
  ],
  credit:
    'Calculé dans votre navigateur avec astronomy-engine. Les heures d’opposition ont été comparées à l’almanach de l’Observatoire astronomique national du Japon et concordent à 30 minutes près.',
};

export const PLANETS_NOW_MESSAGES: Record<Locale, PlanetsNowMessages> = { en, es, pt, de, fr };
