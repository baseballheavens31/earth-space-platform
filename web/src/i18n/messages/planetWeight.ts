/** Your weight and age on other planets (/planet-weight-age and twins). */
import type { Locale } from '../locales';

export type WorldId =
  | 'mercury'
  | 'venus'
  | 'earth'
  | 'moon'
  | 'mars'
  | 'jupiter'
  | 'saturn'
  | 'uranus'
  | 'neptune'
  | 'pluto'
  | 'sun'
  | 'io'
  | 'europa'
  | 'ganymede'
  | 'callisto'
  | 'titan'
  | 'triton'
  | 'ceres';
type Parent = 'Jupiter' | 'Saturn' | 'Neptune';

export interface PlanetWeightMessages {
  path: string;
  metaTitle: string;
  description: string;
  tab: string;
  home: string;
  planets: string;
  crumb: string;
  title: string;
  lede: string;
  weightLabel: string;
  unitsLabel: string;
  pounds: string;
  kilograms: string;
  birthLabel: string;
  moreLabel: string;
  privacy: string;
  /** Weights already formatted with their unit. */
  answer: (earth: string, moon: string, mars: string, jupiter: string) => string;
  marsAge: (years: string, date: string) => string;
  addBirthday: string;
  scrollLabel: string;
  caption: string;
  cols: { world: string; gravity: string; weigh: string; jump: (j: string) => string; age: string; next: string };
  names: Record<WorldId, string>;
  /** Gravity compared with Earth, number already formatted: "0.38× Earth". */
  timesEarth: (x: string) => string;
  sameAsEarth: string;
  sameAs: Record<Parent, string>;
  massHeading: string;
  mass: string;
  ageHeading: string;
  age: string;
  jumpHeading: string;
  jump: (j: string) => string;
  sumsHeading: string;
  sums: string;
  mapBefore: string;
  mapLink: string;
  mapAfter: string;
  sources: string;
}

const en: PlanetWeightMessages = {
  path: '/planet-weight-age',
  metaTitle: 'Your weight and age on other planets: calculator',
  description:
    'What you would weigh on the Moon, Mars, the Sun and every planet, how high you could jump, your age in each planet\u2019s years and your next birthday there.',
  tab: 'Your weight and age on other planets',
  home: 'Home',
  planets: 'The planets',
  crumb: 'Weight and age on other planets',
  title: 'Your weight and age on other planets',
  lede: 'What a bathroom scale would say on the Moon, Mars or Jupiter, how old you would be in each planet’s years, and when your next birthday there falls.',
  weightLabel: 'Your weight on Earth',
  unitsLabel: 'Units',
  pounds: 'pounds',
  kilograms: 'kilograms',
  birthLabel: 'Your birthday (optional)',
  moreLabel: 'Add the Sun, Jupiter’s and Saturn’s big moons, Triton and Ceres',
  privacy: 'Nothing you enter leaves your browser; it only appears in this page’s address so you can share the result.',
  answer: (e, mo, ma, j) => `${e} on Earth is ${mo} on the Moon, ${ma} on Mars and ${j} on Jupiter`,
  marsAge: (y, d) => `You are ${y} in Mars years; your next Mars birthday is ${d}.`,
  addBirthday: 'Add your birthday to see your age in each planet’s years and when your next birthday there falls.',
  scrollLabel: 'Results, scrolls sideways on small screens',
  caption: 'Gravity, weight, jump height, age and next birthday on each world',
  cols: {
    world: 'World',
    gravity: 'Gravity',
    weigh: 'You would weigh',
    jump: (j) => `A ${j} jump reaches`,
    age: 'Your age there',
    next: 'Next birthday there',
  },
  names: {
    mercury: 'Mercury',
    venus: 'Venus',
    earth: 'Earth',
    moon: 'The Moon',
    mars: 'Mars',
    jupiter: 'Jupiter',
    saturn: 'Saturn',
    uranus: 'Uranus',
    neptune: 'Neptune',
    pluto: 'Pluto (dwarf planet)',
    sun: 'The Sun',
    io: 'Io (moon of Jupiter)',
    europa: 'Europa (moon of Jupiter)',
    ganymede: 'Ganymede (moon of Jupiter)',
    callisto: 'Callisto (moon of Jupiter)',
    titan: 'Titan (moon of Saturn)',
    triton: 'Triton (moon of Neptune)',
    ceres: 'Ceres (dwarf planet)',
  },
  timesEarth: (x) => `${x}× Earth`,
  sameAsEarth: 'Same as Earth',
  sameAs: { Jupiter: 'Same as Jupiter', Saturn: 'Same as Saturn', Neptune: 'Same as Neptune' },
  massHeading: 'Why your weight changes but not your mass',
  mass: 'Your mass, the amount of you, is the same everywhere. Weight is how hard gravity pulls on that mass, and gravity depends on a world’s mass and size. The Moon has about a sixth of Earth’s pull, so a 150-pound person would read about 24 pounds there. Mars and Mercury pull about 38% as hard as Earth. Jupiter pulls more than twice as hard, though with no surface you would be weighed at the cloud tops.',
  ageHeading: 'Why your age changes',
  age: 'A year is one trip around the Sun. Mercury makes the trip in 88 days, so you would have a birthday every three months. Neptune takes almost 165 Earth years, so nobody alive has turned one there. The Moon travels round the Sun with Earth, so its year is ours, and Jupiter’s moons share Jupiter’s year.',
  jumpHeading: 'How high could you jump?',
  jump: (j) =>
    `Your legs push off at the same speed anywhere, so the height of a jump grows as gravity weakens: six times higher on the Moon, about two and a half times on Mars, and less than half as high at Jupiter’s cloud tops. The jump column assumes a typical standing jump of ${j} on Earth, no air, and no spacesuit; Apollo astronauts, carrying suits about as heavy as themselves, managed far less.`,
  sumsHeading: 'Work it out yourself',
  sums: 'Multiply your Earth weight by the planet’s gravity compared with Earth: 0.38 for Mars, about 0.16 (a sixth) for the Moon, 2.36 for Jupiter. For your age, divide the days you have been alive by the planet’s year in days: 687 for Mars, 4,331 for Jupiter.',
  mapBefore: 'See where each planet is on its orbit today on the ',
  mapLink: 'solar system map',
  mapAfter: '.',
  sources:
    'Gravity, year and day lengths from NASA’s Planetary Fact Sheet and Sun Fact Sheet; moons from NASA and JPL physical data. Weights rounded; local gravity varies slightly across each world. The Sun and the giant planets have no surface: their figures are for the visible surface or cloud tops.',
};

const es: PlanetWeightMessages = {
  path: '/es/peso-en-otros-planetas',
  metaTitle: 'Peso en otros planetas y tu edad en ellos: calculadora',
  description:
    'Cuánto pesarías en la Luna, Marte, el Sol y cada planeta, lo alto que saltarías, tu edad en años de cada planeta y cuándo cae allí tu próximo cumpleaños.',
  tab: 'Peso en otros planetas y tu edad en ellos',
  home: 'Inicio',
  planets: 'Los planetas',
  crumb: 'Peso y edad en otros planetas',
  title: 'Tu peso y tu edad en otros planetas',
  lede: 'Lo que marcaría una báscula en la Luna, en Marte o en Júpiter, cuántos años tendrías contando los años de cada planeta y cuándo sería allí tu próximo cumpleaños.',
  weightLabel: 'Tu peso en la Tierra',
  unitsLabel: 'Unidades',
  pounds: 'libras',
  kilograms: 'kilos',
  birthLabel: 'Tu fecha de nacimiento (opcional)',
  moreLabel: 'Añadir el Sol, las grandes lunas de Júpiter y Saturno, Tritón y Ceres',
  privacy:
    'Nada de lo que escribes sale de tu navegador; solo aparece en la dirección de esta página para que puedas compartir el resultado.',
  answer: (e, mo, ma, j) => `${e} en la Tierra son ${mo} en la Luna, ${ma} en Marte y ${j} en Júpiter`,
  marsAge: (y, d) => `Tienes ${y} años marcianos; tu próximo cumpleaños en Marte será el ${d}.`,
  addBirthday: 'Añade tu fecha de nacimiento para ver tu edad en años de cada planeta y cuándo sería allí tu próximo cumpleaños.',
  scrollLabel: 'Resultados; en pantallas pequeñas se desplazan hacia los lados',
  caption: 'Gravedad, peso, altura de un salto, edad y próximo cumpleaños en cada mundo',
  cols: {
    world: 'Mundo',
    gravity: 'Gravedad',
    weigh: 'Pesarías',
    jump: (j) => `Un salto de ${j} llega a`,
    age: 'Tu edad allí',
    next: 'Próximo cumpleaños allí',
  },
  names: {
    mercury: 'Mercurio',
    venus: 'Venus',
    earth: 'La Tierra',
    moon: 'La Luna',
    mars: 'Marte',
    jupiter: 'Júpiter',
    saturn: 'Saturno',
    uranus: 'Urano',
    neptune: 'Neptuno',
    pluto: 'Plutón (planeta enano)',
    sun: 'El Sol',
    io: 'Ío (luna de Júpiter)',
    europa: 'Europa (luna de Júpiter)',
    ganymede: 'Ganímedes (luna de Júpiter)',
    callisto: 'Calisto (luna de Júpiter)',
    titan: 'Titán (luna de Saturno)',
    triton: 'Tritón (luna de Neptuno)',
    ceres: 'Ceres (planeta enano)',
  },
  timesEarth: (x) => `${x} × la Tierra`,
  sameAsEarth: 'La misma que en la Tierra',
  sameAs: { Jupiter: 'La misma que en Júpiter', Saturn: 'La misma que en Saturno', Neptune: 'La misma que en Neptuno' },
  massHeading: 'Por qué cambia tu peso pero no tu masa',
  mass: 'Tu masa, la cantidad de materia que hay en ti, es la misma en todas partes. El peso es la fuerza con que la gravedad tira de esa masa, y la gravedad depende de la masa y el tamaño de cada mundo. La Luna atrae con una sexta parte de la fuerza de la Tierra, así que una báscula que marca 70 kilos aquí marcaría unos 11 allí. Marte y Mercurio atraen con un 38 % de la fuerza terrestre. Júpiter atrae con más del doble, aunque, como no tiene superficie, te pesarían en lo alto de sus nubes.',
  ageHeading: 'Por qué cambia tu edad',
  age: 'Un año es una vuelta alrededor del Sol. Mercurio la da en 88 días, así que cumplirías años cada tres meses. Neptuno tarda casi 165 años terrestres, de modo que nadie vivo ha cumplido allí ni un año. La Luna gira alrededor del Sol junto con la Tierra, así que su año es el nuestro, y las lunas de Júpiter comparten el año de Júpiter.',
  jumpHeading: '¿A qué altura saltarías?',
  jump: (j) =>
    `Tus piernas te impulsan a la misma velocidad en cualquier sitio, así que un salto es más alto cuanto más débil es la gravedad: seis veces más en la Luna, unas dos veces y media en Marte y menos de la mitad en lo alto de las nubes de Júpiter. La columna del salto supone un salto típico sin carrera de ${j} en la Tierra, sin aire y sin traje espacial; los astronautas del Apolo, con trajes que pesaban casi tanto como ellos, saltaban mucho menos.`,
  sumsHeading: 'Haz tú mismo la cuenta',
  sums: 'Multiplica tu peso en la Tierra por la gravedad del planeta comparada con la terrestre: 0,38 para Marte, unos 0,16 (una sexta parte) para la Luna y 2,36 para Júpiter. Para tu edad, divide los días que has vivido entre la duración del año del planeta en días: 687 para Marte y 4331 para Júpiter.',
  mapBefore: 'Mira en qué punto de su órbita está hoy cada planeta en el ',
  mapLink: 'mapa del sistema solar',
  mapAfter: '.',
  sources:
    'Gravedad y duración del año y del día: fichas de datos planetarios y del Sol de la NASA; lunas: datos físicos de la NASA y del JPL. Pesos redondeados; la gravedad varía un poco de un lugar a otro de cada mundo. El Sol y los planetas gigantes no tienen superficie: sus cifras son para la superficie visible o lo alto de las nubes.',
};

const pt: PlanetWeightMessages = {
  path: '/pt/peso-em-outros-planetas',
  metaTitle: 'Peso em outros planetas e sua idade neles: calculadora',
  description:
    'Quanto você pesaria na Lua, em Marte, no Sol e em cada planeta, a altura do seu pulo, sua idade nos anos de cada planeta e quando cai lá seu próximo aniversário.',
  tab: 'Peso em outros planetas e sua idade neles',
  home: 'Início',
  planets: 'Os planetas',
  crumb: 'Peso e idade em outros planetas',
  title: 'Seu peso e sua idade em outros planetas',
  lede: 'O que uma balança marcaria na Lua, em Marte ou em Júpiter, quantos anos você teria contando os anos de cada planeta e quando seria lá o seu próximo aniversário.',
  weightLabel: 'Seu peso na Terra',
  unitsLabel: 'Unidades',
  pounds: 'libras',
  kilograms: 'quilos',
  birthLabel: 'Sua data de nascimento (opcional)',
  moreLabel: 'Incluir o Sol, as grandes luas de Júpiter e Saturno, Tritão e Ceres',
  privacy: 'Nada do que você digita sai do seu navegador; só aparece no endereço desta página para você poder compartilhar o resultado.',
  answer: (e, mo, ma, j) => `${e} na Terra são ${mo} na Lua, ${ma} em Marte e ${j} em Júpiter`,
  marsAge: (y, d) => `Você tem ${y} anos marcianos; seu próximo aniversário em Marte será em ${d}.`,
  addBirthday: 'Informe sua data de nascimento para ver sua idade nos anos de cada planeta e quando seria lá o seu próximo aniversário.',
  scrollLabel: 'Resultados; em telas pequenas, role para o lado',
  caption: 'Gravidade, peso, altura de um pulo, idade e próximo aniversário em cada mundo',
  cols: {
    world: 'Mundo',
    gravity: 'Gravidade',
    weigh: 'Você pesaria',
    jump: (j) => `Um pulo de ${j} chega a`,
    age: 'Sua idade lá',
    next: 'Próximo aniversário lá',
  },
  names: {
    mercury: 'Mercúrio',
    venus: 'Vênus',
    earth: 'Terra',
    moon: 'Lua',
    mars: 'Marte',
    jupiter: 'Júpiter',
    saturn: 'Saturno',
    uranus: 'Urano',
    neptune: 'Netuno',
    pluto: 'Plutão (planeta anão)',
    sun: 'Sol',
    io: 'Io (lua de Júpiter)',
    europa: 'Europa (lua de Júpiter)',
    ganymede: 'Ganimedes (lua de Júpiter)',
    callisto: 'Calisto (lua de Júpiter)',
    titan: 'Titã (lua de Saturno)',
    triton: 'Tritão (lua de Netuno)',
    ceres: 'Ceres (planeta anão)',
  },
  timesEarth: (x) => `${x} × a Terra`,
  sameAsEarth: 'A mesma da Terra',
  sameAs: { Jupiter: 'A mesma de Júpiter', Saturn: 'A mesma de Saturno', Neptune: 'A mesma de Netuno' },
  massHeading: 'Por que seu peso muda, mas sua massa não',
  mass: 'Sua massa, a quantidade de matéria que há em você, é a mesma em qualquer lugar. O peso é a força com que a gravidade puxa essa massa, e a gravidade depende da massa e do tamanho de cada mundo. A Lua puxa com cerca de um sexto da força da Terra, então uma balança que marca 70 quilos aqui marcaria uns 11 lá. Marte e Mercúrio puxam com cerca de 38% da força da Terra. Júpiter puxa com mais do que o dobro, embora, sem superfície, você seria pesado no topo das nuvens.',
  ageHeading: 'Por que sua idade muda',
  age: 'Um ano é uma volta em torno do Sol. Mercúrio faz essa volta em 88 dias, então você faria aniversário a cada três meses. Netuno leva quase 165 anos terrestres, então ninguém vivo completou um ano lá. A Lua gira em torno do Sol junto com a Terra, então o ano dela é o nosso, e as luas de Júpiter têm o mesmo ano de Júpiter.',
  jumpHeading: 'Até que altura você pularia?',
  jump: (j) =>
    `Suas pernas dão o impulso com a mesma velocidade em qualquer lugar, então o pulo fica mais alto quanto mais fraca é a gravidade: seis vezes mais na Lua, cerca de duas vezes e meia em Marte e menos da metade no topo das nuvens de Júpiter. A coluna do pulo considera um pulo parado típico de ${j} na Terra, sem ar e sem traje espacial; os astronautas da Apollo, com trajes quase tão pesados quanto eles, pulavam bem menos.`,
  sumsHeading: 'Faça você mesmo a conta',
  sums: 'Multiplique seu peso na Terra pela gravidade do planeta comparada com a da Terra: 0,38 para Marte, cerca de 0,16 (um sexto) para a Lua e 2,36 para Júpiter. Para a idade, divida os dias que você já viveu pela duração do ano do planeta em dias: 687 para Marte e 4.331 para Júpiter.',
  mapBefore: 'Veja em que ponto da órbita cada planeta está hoje no ',
  mapLink: 'mapa do Sistema Solar',
  mapAfter: '.',
  sources:
    'Gravidade e duração do ano e do dia: fichas de dados planetários e do Sol da NASA; luas: dados físicos da NASA e do JPL. Pesos arredondados; a gravidade varia um pouco de um lugar para outro em cada mundo. O Sol e os planetas gigantes não têm superfície: os números são para a superfície visível ou o topo das nuvens.',
};

const de: PlanetWeightMessages = {
  path: '/de/gewicht-auf-anderen-planeten',
  metaTitle: 'Gewicht auf anderen Planeten und Ihr Alter dort: Rechner',
  description:
    'Wie viel Sie auf Mond, Mars, Sonne und jedem Planeten wiegen würden, wie hoch Sie springen könnten, Ihr Alter in Planetenjahren und Ihr Geburtstag dort.',
  tab: 'Gewicht auf anderen Planeten und Ihr Alter dort',
  home: 'Startseite',
  planets: 'Die Planeten',
  crumb: 'Gewicht und Alter auf anderen Planeten',
  title: 'Ihr Gewicht und Ihr Alter auf anderen Planeten',
  lede: 'Was eine Personenwaage auf dem Mond, dem Mars oder dem Jupiter anzeigen würde, wie alt Sie in den Jahren jedes Planeten wären und wann Ihr nächster Geburtstag dort ist.',
  weightLabel: 'Ihr Gewicht auf der Erde',
  unitsLabel: 'Einheit',
  pounds: 'Pfund (lb)',
  kilograms: 'Kilogramm',
  birthLabel: 'Ihr Geburtstag (freiwillig)',
  moreLabel: 'Sonne, die großen Monde von Jupiter und Saturn, Triton und Ceres hinzufügen',
  privacy: 'Ihre Eingaben verlassen Ihren Browser nicht; sie stehen nur in der Adresse dieser Seite, damit Sie das Ergebnis teilen können.',
  answer: (e, mo, ma, j) => `${e} auf der Erde sind ${mo} auf dem Mond, ${ma} auf dem Mars und ${j} auf dem Jupiter`,
  marsAge: (y, d) => `Sie sind ${y} Marsjahre alt; Ihr nächster Mars-Geburtstag ist am ${d}.`,
  addBirthday: 'Geben Sie Ihren Geburtstag ein, um Ihr Alter in den Jahren jedes Planeten und Ihren nächsten Geburtstag dort zu sehen.',
  scrollLabel: 'Ergebnisse, auf kleinen Bildschirmen seitlich scrollbar',
  caption: 'Schwerkraft, Gewicht, Sprunghöhe, Alter und nächster Geburtstag auf jeder Welt',
  cols: {
    world: 'Himmelskörper',
    gravity: 'Schwerkraft',
    weigh: 'Sie würden wiegen',
    jump: (j) => `Ein Sprung von ${j} erreicht`,
    age: 'Ihr Alter dort',
    next: 'Nächster Geburtstag dort',
  },
  names: {
    mercury: 'Merkur',
    venus: 'Venus',
    earth: 'Erde',
    moon: 'Mond',
    mars: 'Mars',
    jupiter: 'Jupiter',
    saturn: 'Saturn',
    uranus: 'Uranus',
    neptune: 'Neptun',
    pluto: 'Pluto (Zwergplanet)',
    sun: 'Sonne',
    io: 'Io (Jupitermond)',
    europa: 'Europa (Jupitermond)',
    ganymede: 'Ganymed (Jupitermond)',
    callisto: 'Kallisto (Jupitermond)',
    titan: 'Titan (Saturnmond)',
    triton: 'Triton (Neptunmond)',
    ceres: 'Ceres (Zwergplanet)',
  },
  timesEarth: (x) => `${x}-fache der Erde`,
  sameAsEarth: 'Wie auf der Erde',
  sameAs: { Jupiter: 'Wie auf dem Jupiter', Saturn: 'Wie auf dem Saturn', Neptune: 'Wie auf dem Neptun' },
  massHeading: 'Warum sich Ihr Gewicht ändert, Ihre Masse aber nicht',
  mass: 'Ihre Masse, also wie viel von Ihnen da ist, ist überall gleich. Das Gewicht ist die Kraft, mit der die Schwerkraft an dieser Masse zieht, und die Schwerkraft hängt von Masse und Größe eines Himmelskörpers ab. Der Mond zieht nur mit etwa einem Sechstel der Erdanziehung, eine Waage, die hier 70 kg zeigt, würde dort also etwa 11 kg anzeigen. Mars und Merkur ziehen mit etwa 38 % der Erdanziehung. Jupiter zieht mehr als doppelt so stark, allerdings hat er keine Oberfläche: Gewogen würden Sie an der Obergrenze der Wolken.',
  ageHeading: 'Warum sich Ihr Alter ändert',
  age: 'Ein Jahr ist ein Umlauf um die Sonne. Merkur schafft ihn in 88 Tagen, Sie hätten also alle drei Monate Geburtstag. Neptun braucht fast 165 Erdjahre, niemand, der heute lebt, ist dort schon ein Jahr alt geworden. Der Mond umrundet die Sonne zusammen mit der Erde, sein Jahr ist also unseres, und die Jupitermonde teilen sich das Jahr des Jupiter.',
  jumpHeading: 'Wie hoch könnten Sie springen?',
  jump: (j) =>
    `Ihre Beine drücken Sie überall mit derselben Geschwindigkeit ab, also wird ein Sprung umso höher, je schwächer die Schwerkraft ist: sechsmal so hoch auf dem Mond, etwa zweieinhalbmal auf dem Mars und weniger als halb so hoch an der Wolkenobergrenze des Jupiter. Die Sprungspalte geht von einem typischen Sprung aus dem Stand von ${j} auf der Erde aus, ohne Luft und ohne Raumanzug; die Apollo-Astronauten, deren Anzüge etwa so schwer waren wie sie selbst, kamen längst nicht so hoch.`,
  sumsHeading: 'Selbst ausrechnen',
  sums: 'Multiplizieren Sie Ihr Gewicht auf der Erde mit der Schwerkraft des Planeten im Vergleich zur Erde: 0,38 für den Mars, etwa 0,16 (ein Sechstel) für den Mond, 2,36 für den Jupiter. Für Ihr Alter teilen Sie die Zahl Ihrer Lebenstage durch die Länge des Planetenjahres in Tagen: 687 für den Mars, 4331 für den Jupiter.',
  mapBefore: 'Wo jeder Planet heute auf seiner Bahn steht, zeigt die ',
  mapLink: 'Karte des Sonnensystems',
  mapAfter: '.',
  sources:
    'Schwerkraft, Jahres- und Tageslängen aus den Planetary und Sun Fact Sheets der NASA; Monde nach physikalischen Daten von NASA und JPL. Gewichte gerundet; die Schwerkraft schwankt auf jedem Himmelskörper etwas von Ort zu Ort. Die Sonne und die Riesenplaneten haben keine Oberfläche: Ihre Werte gelten für die sichtbare Oberfläche oder die Wolkenobergrenze.',
};

const fr: PlanetWeightMessages = {
  path: '/fr/poids-sur-les-autres-planetes',
  metaTitle: 'Poids sur les autres planètes et votre âge : calculateur',
  description:
    'Combien vous pèseriez sur la Lune, Mars, le Soleil et chaque planète, la hauteur de vos sauts, votre âge en années de chaque planète et votre prochain anniversaire.',
  tab: 'Poids sur les autres planètes et votre âge',
  home: 'Accueil',
  planets: 'Les planètes',
  crumb: 'Poids et âge sur les autres planètes',
  title: 'Votre poids et votre âge sur les autres planètes',
  lede: 'Ce qu’afficherait un pèse-personne sur la Lune, sur Mars ou sur Jupiter, l’âge que vous auriez en années de chaque planète et la date de votre prochain anniversaire là-bas.',
  weightLabel: 'Votre poids sur Terre',
  unitsLabel: 'Unité',
  pounds: 'livres (lb)',
  kilograms: 'kilos',
  birthLabel: 'Votre date de naissance (facultatif)',
  moreLabel: 'Ajouter le Soleil, les grandes lunes de Jupiter et de Saturne, Triton et Cérès',
  privacy:
    'Rien de ce que vous saisissez ne quitte votre navigateur ; cela figure seulement dans l’adresse de cette page pour que vous puissiez partager le résultat.',
  answer: (e, mo, ma, j) => `${e} sur Terre, c’est ${mo} sur la Lune, ${ma} sur Mars et ${j} sur Jupiter`,
  marsAge: (y, d) => `Vous avez ${y} ans en années martiennes ; votre prochain anniversaire sur Mars tombe le ${d}.`,
  addBirthday:
    'Indiquez votre date de naissance pour voir votre âge en années de chaque planète et la date de votre prochain anniversaire là-bas.',
  scrollLabel: 'Résultats, défilement horizontal sur petit écran',
  caption: 'Gravité, poids, hauteur d’un saut, âge et prochain anniversaire sur chaque astre',
  cols: {
    world: 'Astre',
    gravity: 'Gravité',
    weigh: 'Vous pèseriez',
    jump: (j) => `Un saut de ${j} atteint`,
    age: 'Votre âge là-bas',
    next: 'Prochain anniversaire là-bas',
  },
  names: {
    mercury: 'Mercure',
    venus: 'Vénus',
    earth: 'Terre',
    moon: 'Lune',
    mars: 'Mars',
    jupiter: 'Jupiter',
    saturn: 'Saturne',
    uranus: 'Uranus',
    neptune: 'Neptune',
    pluto: 'Pluton (planète naine)',
    sun: 'Soleil',
    io: 'Io (lune de Jupiter)',
    europa: 'Europe (lune de Jupiter)',
    ganymede: 'Ganymède (lune de Jupiter)',
    callisto: 'Callisto (lune de Jupiter)',
    titan: 'Titan (lune de Saturne)',
    triton: 'Triton (lune de Neptune)',
    ceres: 'Cérès (planète naine)',
  },
  timesEarth: (x) => `${x} × la Terre`,
  sameAsEarth: 'Le même que sur Terre',
  sameAs: { Jupiter: 'Le même que sur Jupiter', Saturn: 'Le même que sur Saturne', Neptune: 'Le même que sur Neptune' },
  massHeading: 'Pourquoi votre poids change mais pas votre masse',
  mass: 'Votre masse, la quantité de matière qui vous compose, est la même partout. Le poids est la force avec laquelle la gravité tire sur cette masse, et la gravité dépend de la masse et de la taille de chaque astre. La Lune attire environ six fois moins que la Terre : un pèse-personne qui affiche 70 kg ici afficherait environ 11 kg là-bas. Mars et Mercure attirent à environ 38 % de la Terre. Jupiter attire plus de deux fois plus fort, mais comme il n’a pas de surface, vous seriez pesé au sommet des nuages.',
  ageHeading: 'Pourquoi votre âge change',
  age: 'Une année, c’est un tour autour du Soleil. Mercure le boucle en 88 jours : vous fêteriez votre anniversaire tous les trois mois. Neptune met presque 165 années terrestres, si bien que personne de vivant n’y a encore eu un an. La Lune tourne autour du Soleil avec la Terre, son année est donc la nôtre, et les lunes de Jupiter partagent l’année de Jupiter.',
  jumpHeading: 'À quelle hauteur pourriez-vous sauter ?',
  jump: (j) =>
    `Vos jambes vous propulsent à la même vitesse partout : plus la gravité est faible, plus le saut est haut. Six fois plus haut sur la Lune, environ deux fois et demie sur Mars, et moins de la moitié au sommet des nuages de Jupiter. La colonne du saut suppose un saut sans élan typique de ${j} sur Terre, sans air et sans scaphandre ; les astronautes d’Apollo, avec des combinaisons presque aussi lourdes qu’eux, sautaient bien moins haut.`,
  sumsHeading: 'Faire le calcul vous-même',
  sums: 'Multipliez votre poids sur Terre par la gravité de la planète rapportée à celle de la Terre : 0,38 pour Mars, environ 0,16 (un sixième) pour la Lune, 2,36 pour Jupiter. Pour votre âge, divisez le nombre de jours que vous avez vécus par la durée de l’année de la planète en jours : 687 pour Mars, 4 331 pour Jupiter.',
  mapBefore: 'Voyez où en est chaque planète sur son orbite aujourd’hui sur la ',
  mapLink: 'carte du système solaire',
  mapAfter: '.',
  sources:
    'Gravité, durées de l’année et du jour : fiches de données planétaires et solaires de la NASA ; lunes : données physiques de la NASA et du JPL. Poids arrondis ; la gravité varie légèrement d’un endroit à l’autre de chaque astre. Le Soleil et les planètes géantes n’ont pas de surface : leurs valeurs portent sur la surface visible ou le sommet des nuages.',
};

export const PLANET_WEIGHT_MESSAGES: Record<Locale, PlanetWeightMessages> = { en, es, pt, de, fr };
