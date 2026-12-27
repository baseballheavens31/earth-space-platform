/** "What's that bright light in the sky?" (/whats-that-light and twins), worked out in the browser. */
import type { Locale } from '../locales';
import type { Direction, SkyLight, StarColour } from '../../lib/brightLights';

type Named = 'Moon' | 'Venus' | 'Jupiter' | 'Mars' | 'Saturn' | 'Mercury' | 'AlphaCentauri';

export interface BrightLightsMessages {
  path: string;
  home: string;
  crumb: string;
  metaTitle: string;
  description: string;
  title: string;
  lede: string;
  working: string;
  whenLabel: string;
  whenOptions: (hours: number) => string;
  directionLabel: string;
  anyDirection: string;
  directions: Record<Direction, string>;
  sky: Record<SkyLight, string>;
  listHeading: (n: number) => string;
  nothingThere: string;
  names: Record<Named, string>;
  where: (dir: string, alt: string) => string;
  overhead: string;
  brightness: (mag: string) => string;
  kinds: { moon: string; planet: string; star: (colour: string) => string };
  colours: Record<StarColour, string>;
  tips: Record<Exclude<Named, 'AlphaCentauri'>, string>;
  notListedHeading: string;
  notListed: string[];
  satellitesLink: string;
  howHeading: string;
  how: string;
  credit: string;
}

const en: BrightLightsMessages = {
  path: '/whats-that-light',
  home: 'Home',
  crumb: 'What’s that light?',
  metaTitle: 'What’s that bright light in the sky? Planet, star or satellite',
  description:
    'Find out what the bright light in the sky is: the planets, the Moon and the brightest stars above your horizon now, with where to look and how bright each one is.',
  title: 'What’s that bright light in the sky?',
  lede: 'Pick the direction you are looking. The brightest things above your horizon are listed first, so the light you see is probably near the top.',
  working: 'Working out the sky for your place…',
  whenLabel: 'When',
  whenOptions: (h) => (h === 0 ? 'Now' : `In ${h} hour${h > 1 ? 's' : ''}`),
  directionLabel: 'Looking towards',
  anyDirection: 'Anywhere',
  directions: { N: 'North', NE: 'North-east', E: 'East', SE: 'South-east', S: 'South', SW: 'South-west', W: 'West', NW: 'North-west' },
  sky: {
    day: 'It is daytime here, so only the Moon and sometimes Venus can be seen.',
    twilight: 'It is twilight here: the planets and the brightest stars come out first.',
    dark: 'It is dark here, so everything listed can be seen if the sky is clear.',
  },
  listHeading: (n) => `${n} bright light${n === 1 ? '' : 's'} above the horizon`,
  nothingThere: 'None of the brightest planets or stars is in that direction now. Try a neighbouring direction, or see below.',
  names: {
    Moon: 'The Moon',
    Venus: 'Venus',
    Jupiter: 'Jupiter',
    Mars: 'Mars',
    Saturn: 'Saturn',
    Mercury: 'Mercury',
    AlphaCentauri: 'Alpha Centauri',
  },
  where: (d, a) => `${d}, ${a} up`,
  overhead: 'almost overhead',
  brightness: (m) => `magnitude ${m}`,
  kinds: { moon: 'Our Moon', planet: 'Planet', star: (c) => `${c} star in` },
  colours: { blueWhite: 'Blue-white', white: 'White', yellow: 'Yellowish', orange: 'Orange', red: 'Reddish' },
  tips: {
    Moon: 'Easy to spot, even in daylight.',
    Venus: 'The brightest light after the Moon. Dazzling and steady, and only ever seen in the evening or morning sky, never at midnight.',
    Jupiter: 'Very bright, steady and cream-coloured. Binoculars show up to four of its moons as tiny dots in a line.',
    Mars: 'A steady orange-red point, much brighter in the months around its closest approach.',
    Saturn: 'A steady yellowish point, not as bright as Jupiter. A small telescope shows the rings.',
    Mercury: 'Always low near the horizon in twilight, soon after sunset or before sunrise.',
  },
  notListedHeading: 'Not on the list?',
  notListed: [
    'A steady light gliding across the sky in a few minutes, with no blinking, is almost always a satellite, often the International Space Station.',
    'Flashing white, red or green lights are an aircraft.',
    'A line of dots moving together is a train of newly launched Starlink satellites.',
    'Twinkling is normal for stars, especially low down. Planets usually shine steadily.',
  ],
  satellitesLink: 'When to see the space station',
  howHeading: 'How this works',
  how: 'Positions of the Moon, Mercury, Venus, Mars, Jupiter and Saturn and the 21 brightest stars are worked out for your place and time in your browser. Height is in degrees above the horizon: a fist at arm’s length is about 10 degrees. Magnitude measures brightness; lower is brighter, and below zero is very bright.',
  credit: 'Calculated with Astronomy Engine (MIT licence). Star positions and brightness from the Yale Bright Star Catalogue.',
};

const es: BrightLightsMessages = {
  path: '/es/que-es-esa-luz-en-el-cielo',
  home: 'Inicio',
  crumb: '¿Qué es esa luz?',
  metaTitle: '¿Qué es esa luz en el cielo? Planeta, estrella o satélite',
  description:
    'Descubre qué es esa luz brillante en el cielo: los planetas, la Luna y las estrellas más brillantes sobre tu horizonte ahora, dónde mirar y cuánto brilla cada una.',
  title: '¿Qué es esa luz brillante en el cielo?',
  lede: 'Elige hacia dónde miras. Lo más brillante sobre tu horizonte aparece primero, así que la luz que ves probablemente esté arriba de la lista.',
  working: 'Calculando el cielo para tu lugar…',
  whenLabel: 'Cuándo',
  whenOptions: (h) => (h === 0 ? 'Ahora' : `Dentro de ${h} hora${h > 1 ? 's' : ''}`),
  directionLabel: 'Mirando hacia',
  anyDirection: 'Cualquier dirección',
  directions: { N: 'Norte', NE: 'Noreste', E: 'Este', SE: 'Sureste', S: 'Sur', SW: 'Suroeste', W: 'Oeste', NW: 'Noroeste' },
  sky: {
    day: 'Aquí es de día, así que solo se ven la Luna y, a veces, Venus.',
    twilight: 'Aquí está anocheciendo o amaneciendo: los planetas y las estrellas más brillantes son los primeros en aparecer.',
    dark: 'Aquí es de noche, así que todo lo de la lista se ve si el cielo está despejado.',
  },
  listHeading: (n) => `${n} luz${n === 1 ? '' : 'ces'} brillante${n === 1 ? '' : 's'} sobre el horizonte`,
  nothingThere:
    'Ahora no hay ningún planeta ni estrella de los más brillantes en esa dirección. Prueba una dirección vecina o mira más abajo.',
  names: {
    Moon: 'La Luna',
    Venus: 'Venus',
    Jupiter: 'Júpiter',
    Mars: 'Marte',
    Saturn: 'Saturno',
    Mercury: 'Mercurio',
    AlphaCentauri: 'Alfa Centauri',
  },
  where: (d, a) => `${d}, a ${a} de altura`,
  overhead: 'casi en el cenit',
  brightness: (m) => `magnitud ${m}`,
  kinds: { moon: 'Nuestra Luna', planet: 'Planeta', star: (c) => `Estrella ${c} en` },
  colours: { blueWhite: 'blanco azulada', white: 'blanca', yellow: 'amarillenta', orange: 'anaranjada', red: 'rojiza' },
  tips: {
    Moon: 'Fácil de ver, incluso de día.',
    Venus: 'La luz más brillante después de la Luna. Deslumbrante y fija, y solo se ve al anochecer o al amanecer, nunca a medianoche.',
    Jupiter: 'Muy brillante, fija y de color crema. Con prismáticos se ven hasta cuatro de sus lunas como puntitos en fila.',
    Mars: 'Un punto fijo rojo anaranjado, mucho más brillante en los meses en que está más cerca.',
    Saturn: 'Un punto fijo amarillento, menos brillante que Júpiter. Con un telescopio pequeño se ven los anillos.',
    Mercury: 'Siempre bajo, cerca del horizonte en el crepúsculo, poco después de la puesta de sol o antes del amanecer.',
  },
  notListedHeading: '¿No está en la lista?',
  notListed: [
    'Una luz fija que cruza el cielo en pocos minutos, sin parpadear, es casi siempre un satélite, a menudo la Estación Espacial Internacional.',
    'Las luces que destellan en blanco, rojo o verde son de un avión.',
    'Una fila de puntos que se mueven juntos es un tren de satélites Starlink recién lanzados.',
    'Que una estrella titile es normal, sobre todo cerca del horizonte. Los planetas suelen brillar fijos.',
  ],
  satellitesLink: 'Cuándo ver la estación espacial (en inglés)',
  howHeading: 'Cómo funciona',
  how: 'Las posiciones de la Luna, Mercurio, Venus, Marte, Júpiter y Saturno y de las 21 estrellas más brillantes se calculan para tu lugar y hora en tu navegador. La altura se da en grados sobre el horizonte: un puño con el brazo extendido mide unos 10 grados. La magnitud mide el brillo; cuanto más baja, más brillante, y por debajo de cero es muy brillante.',
  credit: 'Calculado con Astronomy Engine (licencia MIT). Posiciones y brillo de las estrellas del catálogo Yale Bright Star.',
};

const pt: BrightLightsMessages = {
  path: '/pt/que-luz-e-essa-no-ceu',
  home: 'Início',
  crumb: 'Que luz é essa?',
  metaTitle: 'Que luz brilhante é essa no céu? Planeta, estrela ou satélite',
  description:
    'Descubra que luz brilhante é essa no céu: os planetas, a Lua e as estrelas mais brilhantes acima do seu horizonte agora, para onde olhar e quanto cada uma brilha.',
  title: 'Que luz brilhante é essa no céu?',
  lede: 'Escolha para onde você está olhando. O que há de mais brilhante acima do horizonte vem primeiro, então a luz que você vê deve estar no topo da lista.',
  working: 'Calculando o céu para o seu lugar…',
  whenLabel: 'Quando',
  whenOptions: (h) => (h === 0 ? 'Agora' : `Daqui a ${h} hora${h > 1 ? 's' : ''}`),
  directionLabel: 'Olhando para',
  anyDirection: 'Qualquer direção',
  directions: { N: 'Norte', NE: 'Nordeste', E: 'Leste', SE: 'Sudeste', S: 'Sul', SW: 'Sudoeste', W: 'Oeste', NW: 'Noroeste' },
  sky: {
    day: 'Aqui é dia, então só dá para ver a Lua e, às vezes, Vênus.',
    twilight: 'Aqui é crepúsculo: os planetas e as estrelas mais brilhantes aparecem primeiro.',
    dark: 'Aqui é noite, então tudo o que está na lista pode ser visto se o céu estiver limpo.',
  },
  listHeading: (n) => `${n} luz${n === 1 ? '' : 'es'} brilhante${n === 1 ? '' : 's'} acima do horizonte`,
  nothingThere: 'Nenhum dos planetas ou estrelas mais brilhantes está nessa direção agora. Tente uma direção vizinha ou veja abaixo.',
  names: {
    Moon: 'A Lua',
    Venus: 'Vênus',
    Jupiter: 'Júpiter',
    Mars: 'Marte',
    Saturn: 'Saturno',
    Mercury: 'Mercúrio',
    AlphaCentauri: 'Alfa Centauri',
  },
  where: (d, a) => `${d}, a ${a} de altura`,
  overhead: 'quase no zênite',
  brightness: (m) => `magnitude ${m}`,
  kinds: { moon: 'A nossa Lua', planet: 'Planeta', star: (c) => `Estrela ${c} em` },
  colours: { blueWhite: 'branco-azulada', white: 'branca', yellow: 'amarelada', orange: 'alaranjada', red: 'avermelhada' },
  tips: {
    Moon: 'Fácil de ver, até de dia.',
    Venus: 'A luz mais brilhante depois da Lua. Ofuscante e fixa, e só aparece no fim da tarde ou de madrugada, nunca à meia-noite.',
    Jupiter: 'Muito brilhante, fixo e cor de creme. Com binóculos dá para ver até quatro das suas luas como pontinhos em fila.',
    Mars: 'Um ponto fixo vermelho-alaranjado, muito mais brilhante nos meses em que está mais perto.',
    Saturn: 'Um ponto fixo amarelado, menos brilhante que Júpiter. Um telescópio pequeno mostra os anéis.',
    Mercury: 'Sempre baixo perto do horizonte no crepúsculo, logo depois do pôr do sol ou antes do nascer.',
  },
  notListedHeading: 'Não está na lista?',
  notListed: [
    'Uma luz fixa que atravessa o céu em poucos minutos, sem piscar, é quase sempre um satélite, muitas vezes a Estação Espacial Internacional.',
    'Luzes que piscam em branco, vermelho ou verde são de um avião.',
    'Uma fila de pontos andando juntos é um trem de satélites Starlink recém-lançados.',
    'É normal que as estrelas cintilem, principalmente perto do horizonte. Os planetas costumam brilhar fixos.',
  ],
  satellitesLink: 'Quando ver a estação espacial (em inglês)',
  howHeading: 'Como funciona',
  how: 'As posições da Lua, de Mercúrio, Vênus, Marte, Júpiter e Saturno e das 21 estrelas mais brilhantes são calculadas para o seu lugar e horário no seu navegador. A altura é dada em graus acima do horizonte: um punho com o braço esticado mede uns 10 graus. A magnitude mede o brilho; quanto menor, mais brilhante, e abaixo de zero é muito brilhante.',
  credit: 'Calculado com o Astronomy Engine (licença MIT). Posições e brilho das estrelas do catálogo Yale Bright Star.',
};

const de: BrightLightsMessages = {
  path: '/de/was-ist-das-licht-am-himmel',
  home: 'Startseite',
  crumb: 'Was ist das für ein Licht?',
  metaTitle: 'Was ist das helle Licht am Himmel? Planet, Stern oder Satellit',
  description:
    'Was ist das helle Licht am Himmel? Die Planeten, der Mond und die hellsten Sterne über Ihrem Horizont, mit Blickrichtung und Helligkeit.',
  title: 'Was ist das helle Licht am Himmel?',
  lede: 'Wählen Sie die Richtung, in die Sie schauen. Das Hellste über Ihrem Horizont steht oben, das Licht, das Sie sehen, ist also wahrscheinlich weit oben in der Liste.',
  working: 'Der Himmel für Ihren Ort wird berechnet…',
  whenLabel: 'Wann',
  whenOptions: (h) => (h === 0 ? 'Jetzt' : `In ${h} Stunde${h > 1 ? 'n' : ''}`),
  directionLabel: 'Blickrichtung',
  anyDirection: 'Überall',
  directions: { N: 'Norden', NE: 'Nordosten', E: 'Osten', SE: 'Südosten', S: 'Süden', SW: 'Südwesten', W: 'Westen', NW: 'Nordwesten' },
  sky: {
    day: 'Hier ist es Tag, daher sind nur der Mond und manchmal die Venus zu sehen.',
    twilight: 'Hier herrscht Dämmerung: Die Planeten und die hellsten Sterne erscheinen zuerst.',
    dark: 'Hier ist es dunkel, alles in der Liste ist bei klarem Himmel zu sehen.',
  },
  listHeading: (n) => `${n} helle${n === 1 ? 's' : ''} Licht${n === 1 ? '' : 'er'} über dem Horizont`,
  nothingThere:
    'In dieser Richtung steht gerade keiner der hellsten Planeten oder Sterne. Versuchen Sie eine benachbarte Richtung oder lesen Sie unten weiter.',
  names: {
    Moon: 'Der Mond',
    Venus: 'Venus',
    Jupiter: 'Jupiter',
    Mars: 'Mars',
    Saturn: 'Saturn',
    Mercury: 'Merkur',
    AlphaCentauri: 'Alpha Centauri',
  },
  where: (d, a) => `${d}, ${a} hoch`,
  overhead: 'fast im Zenit',
  brightness: (m) => `Helligkeit ${m} mag`,
  kinds: { moon: 'Unser Mond', planet: 'Planet', star: (c) => `${c} Stern im Sternbild` },
  colours: { blueWhite: 'Bläulich-weißer', white: 'Weißer', yellow: 'Gelblicher', orange: 'Oranger', red: 'Rötlicher' },
  tips: {
    Moon: 'Leicht zu finden, sogar am Tag.',
    Venus: 'Das hellste Licht nach dem Mond. Blendend hell und ruhig, nur am Abend- oder Morgenhimmel zu sehen, nie um Mitternacht.',
    Jupiter:
      'Sehr hell, ruhig leuchtend und cremefarben. Im Fernglas sieht man bis zu vier seiner Monde als winzige Punkte in einer Reihe.',
    Mars: 'Ein ruhiger orangeroter Punkt, in den Monaten um seine größte Erdnähe viel heller.',
    Saturn: 'Ein ruhiger gelblicher Punkt, nicht so hell wie Jupiter. Ein kleines Teleskop zeigt die Ringe.',
    Mercury: 'Immer tief am Horizont in der Dämmerung, kurz nach Sonnenuntergang oder vor Sonnenaufgang.',
  },
  notListedHeading: 'Nicht in der Liste?',
  notListed: [
    'Ein ruhiges Licht, das in wenigen Minuten über den Himmel zieht, ohne zu blinken, ist fast immer ein Satellit, oft die Internationale Raumstation.',
    'Weiß, rot oder grün blinkende Lichter sind ein Flugzeug.',
    'Eine Reihe von Punkten, die gemeinsam ziehen, ist eine Kette frisch gestarteter Starlink-Satelliten.',
    'Sterne funkeln, besonders tief am Horizont. Planeten leuchten meist ruhig.',
  ],
  satellitesLink: 'Wann die Raumstation zu sehen ist (auf Englisch)',
  howHeading: 'So funktioniert es',
  how: 'Die Positionen von Mond, Merkur, Venus, Mars, Jupiter und Saturn und der 21 hellsten Sterne werden für Ihren Ort und Ihre Uhrzeit in Ihrem Browser berechnet. Die Höhe ist in Grad über dem Horizont angegeben: Eine Faust am ausgestreckten Arm misst etwa 10 Grad. Die Helligkeit wird in Größenklassen (mag) gemessen; je kleiner, desto heller, unter null ist sehr hell.',
  credit: 'Berechnet mit Astronomy Engine (MIT-Lizenz). Sternpositionen und Helligkeiten aus dem Yale Bright Star Catalogue.',
};

const fr: BrightLightsMessages = {
  path: '/fr/quelle-est-cette-lumiere-dans-le-ciel',
  home: 'Accueil',
  crumb: 'Quelle est cette lumière ?',
  metaTitle: 'Cette lumière dans le ciel : planète, étoile ou satellite ?',
  description:
    'Quelle est cette lumière brillante dans le ciel ? Les planètes, la Lune et les étoiles les plus brillantes au-dessus de votre horizon, où regarder et leur éclat.',
  title: 'Quelle est cette lumière brillante dans le ciel ?',
  lede: 'Choisissez la direction vers laquelle vous regardez. Les astres les plus brillants au-dessus de votre horizon sont en tête, donc la lumière que vous voyez est sans doute en haut de la liste.',
  working: 'Calcul du ciel pour votre lieu…',
  whenLabel: 'Quand',
  whenOptions: (h) => (h === 0 ? 'Maintenant' : `Dans ${h} heure${h > 1 ? 's' : ''}`),
  directionLabel: 'En regardant vers',
  anyDirection: 'Partout',
  directions: { N: 'Nord', NE: 'Nord-est', E: 'Est', SE: 'Sud-est', S: 'Sud', SW: 'Sud-ouest', W: 'Ouest', NW: 'Nord-ouest' },
  sky: {
    day: 'Il fait jour ici : seules la Lune et parfois Vénus sont visibles.',
    twilight: 'C’est le crépuscule ici : les planètes et les étoiles les plus brillantes apparaissent en premier.',
    dark: 'Il fait nuit ici : tout ce qui est listé se voit si le ciel est dégagé.',
  },
  listHeading: (n) => `${n} lumière${n === 1 ? '' : 's'} brillante${n === 1 ? '' : 's'} au-dessus de l’horizon`,
  nothingThere:
    'Aucune des planètes ou étoiles les plus brillantes ne se trouve dans cette direction en ce moment. Essayez une direction voisine, ou lisez plus bas.',
  names: {
    Moon: 'La Lune',
    Venus: 'Vénus',
    Jupiter: 'Jupiter',
    Mars: 'Mars',
    Saturn: 'Saturne',
    Mercury: 'Mercure',
    AlphaCentauri: 'Alpha du Centaure',
  },
  where: (d, a) => `${d}, à ${a} de hauteur`,
  overhead: 'presque au zénith',
  brightness: (m) => `magnitude ${m}`,
  kinds: { moon: 'Notre Lune', planet: 'Planète', star: (c) => `Étoile ${c} dans` },
  colours: { blueWhite: 'blanc bleuté', white: 'blanche', yellow: 'jaunâtre', orange: 'orangée', red: 'rougeâtre' },
  tips: {
    Moon: 'Facile à repérer, même en plein jour.',
    Venus: 'La lumière la plus brillante après la Lune. Éblouissante et fixe, visible seulement le soir ou le matin, jamais à minuit.',
    Jupiter: 'Très brillante, fixe et de couleur crème. Aux jumelles, on voit jusqu’à quatre de ses lunes, petits points alignés.',
    Mars: 'Un point fixe rouge orangé, bien plus brillant dans les mois où il est au plus près.',
    Saturn: 'Un point fixe jaunâtre, moins brillant que Jupiter. Une petite lunette montre les anneaux.',
    Mercury: 'Toujours bas sur l’horizon au crépuscule, peu après le coucher du soleil ou avant son lever.',
  },
  notListedHeading: 'Pas dans la liste ?',
  notListed: [
    'Une lumière fixe qui traverse le ciel en quelques minutes, sans clignoter, est presque toujours un satellite, souvent la Station spatiale internationale.',
    'Des feux qui clignotent en blanc, rouge ou vert sont ceux d’un avion.',
    'Une file de points qui avancent ensemble est un train de satellites Starlink fraîchement lancés.',
    'Les étoiles scintillent, surtout près de l’horizon. Les planètes brillent en général de façon fixe.',
  ],
  satellitesLink: 'Quand voir la station spatiale (en anglais)',
  howHeading: 'Comment ça marche',
  how: 'Les positions de la Lune, de Mercure, Vénus, Mars, Jupiter et Saturne et des 21 étoiles les plus brillantes sont calculées pour votre lieu et votre heure dans votre navigateur. La hauteur est donnée en degrés au-dessus de l’horizon : un poing à bout de bras fait environ 10 degrés. La magnitude mesure l’éclat ; plus elle est basse, plus l’astre est brillant, et en dessous de zéro il l’est beaucoup.',
  credit: 'Calculé avec Astronomy Engine (licence MIT). Positions et éclat des étoiles d’après le Yale Bright Star Catalogue.',
};

export const BRIGHT_LIGHTS_MESSAGES: Record<Locale, BrightLightsMessages> = { en, es, pt, de, fr };
