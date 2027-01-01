/** Asteroid impact calculator (/asteroid-impact-calculator and twins). */
import { everyWords } from '../../lib/impactEffects';
import { LOCALES, type Locale } from '../locales';

type TypeId = 'stony' | 'iron' | 'icy';
type Ratio = { kind: 'times' | 'pct' | 'same'; value: string };
type Energy = { unit: 't' | 'kt' | 'Mt' | 'MMt'; value: string; one: boolean };

export interface AsteroidImpactMessages {
  path: string;
  home: string;
  /** Parent crumb, pointing at the asteroids page in this language. */
  crumbParent: string;
  crumb: string;
  metaTitle: string;
  description: string;
  title: string;
  lede: string;
  types: Record<TypeId, string>;
  presets: [string, string, string, string];
  tryGroup: string;
  tryLabel: string;
  diameter: string;
  speed: string;
  madeOf: string;
  angle: string;
  speedHint: string;
  energy: (e: Energy) => string;
  /** "About 3 times the Hiroshima bomb." Benchmarks in the page's order. */
  compare: (r: Ratio, bench: number) => string;
  airburst: string;
  crater: (size: string) => string;
  often: (every: string) => string;
  /** "about once every 650 years" */
  every: (years: number) => string;
  effectsHeading: string;
  airburstEffects: string;
  fireball: string;
  fireballNote: string;
  shaking: string;
  magnitude: (m: string) => string;
  shakingNote: string;
  craterLabel: string;
  simpleCrater: string;
  complexCrater: string;
  blastHeading: string;
  blastCaption: string;
  outTo: string;
  damage: string;
  /** Damage levels, strongest first (lib/impactEffects BLAST_LEVELS). */
  blast: [string, string, string, string];
  blastNote: string;
  oftenHeading: string;
  /** "[text](/path)" becomes a link. */
  oftenText: string[];
  method: string;
}

const intl = (l: Locale) => LOCALES[l].intl;
const n0 = (l: Locale, x: number) => new Intl.NumberFormat(intl(l), { maximumFractionDigits: 0 }).format(x);
const n1 = (l: Locale, x: number, d: number) => new Intl.NumberFormat(intl(l), { minimumFractionDigits: d, maximumFractionDigits: d }).format(x);

/** The same steps as everyWords, in another language's words. */
function everyIn(l: Locale, years: number, w: { several: string; once: string; years: (n: string) => string; million: (n: string) => string; billion: (n: string) => string }): string {
  if (years < 1) return w.several;
  if (years < 1.5) return w.once;
  if (years < 1e6) {
    const r = years < 100 ? Math.round(years) : years < 10_000 ? Math.round(years / 10) * 10 : Math.round(years / 1000) * 1000;
    return w.years(n0(l, r));
  }
  if (years < 1e9) return w.million(n1(l, years / 1e6, years < 1e7 ? 1 : 0));
  return w.billion(n1(l, years / 1e9, 1));
}

const BENCH_EN = ['Hiroshima bomb', 'Chelyabinsk meteor, 2013', 'Tunguska, 1908', 'Largest nuclear test (Tsar Bomba)', 'Meteor Crater, Arizona', 'Dinosaur-ending Chicxulub impact'];

const en: AsteroidImpactMessages = {
  path: '/asteroid-impact-calculator',
  home: 'Home',
  crumbParent: 'Asteroids',
  crumb: 'Impact calculator',
  metaTitle: 'Asteroid impact calculator: energy and crater size',
  description:
    'Pick an asteroid’s size, speed and type to see its energy, air burst or crater, the quake, how far the blast reaches and how often such impacts happen.',
  title: 'Asteroid impact calculator',
  lede: 'Choose an asteroid’s size, speed and make-up to see how much energy it would release, whether it would explode in the air or reach the ground, and how big a crater it would leave.',
  types: { stony: 'Stony (most common)', iron: 'Iron', icy: 'Icy comet' },
  presets: ['Chelyabinsk, 2013', 'Meteor Crater maker', '1 km asteroid', 'Dinosaur-killer size'],
  tryGroup: 'Try a known impact',
  tryLabel: 'Try:',
  diameter: 'Diameter (meters)',
  speed: 'Speed (km per second)',
  madeOf: 'Made of',
  angle: 'Entry angle (°)',
  speedHint: 'Asteroids hit Earth at 11 to 72 km/s; about 17 km/s is typical. 45° is the most likely angle.',
  energy: ({ unit, value }) =>
    unit === 't' ? `${value} tons of TNT` : unit === 'kt' ? `${value} kilotons of TNT` : unit === 'Mt' ? `${value} megatons of TNT` : `${value} million megatons of TNT`,
  compare: ({ kind, value }, b) => `About ${kind === 'times' ? `${value} times` : kind === 'pct' ? `${value} of` : 'the same as'} the ${BENCH_EN[b]}.`,
  airburst:
    'An object this small and fragile would most likely break up and explode high in the air, like Chelyabinsk or Tunguska, causing a blast wave but no crater.',
  crater: (s) => `It would reach the ground and blast a crater about ${s} across.`,
  often: (e) => `Impacts this energetic hit somewhere on Earth ${e}.`,
  every: everyWords,
  effectsHeading: 'What it would do around the impact',
  airburstEffects:
    'An air burst does its damage with a blast wave, and how far that reaches depends on how high the rock explodes, which this calculator does not model. For scale: the Chelyabinsk blast in 2013 damaged about 7,000 buildings and injured some 1,500 people, almost all from flying glass, and the Tunguska blast of 1908 flattened around 80 million trees over more than 2,000 km² of Siberian forest.',
  fireball: 'Fireball',
  fireballNote: 'Radius of the glowing ball of vapor at its brightest.',
  shaking: 'Ground shaking',
  magnitude: (q) => `magnitude ${q}`,
  shakingNote: 'Like an earthquake of this size at the impact site, weakening with distance.',
  craterLabel: 'Crater',
  simpleCrater: 'A simple bowl, like Meteor Crater.',
  complexCrater: 'A complex crater with a flat floor and a central peak or ring.',
  blastHeading: 'How far the air blast does damage',
  blastCaption: 'Blast damage by distance from the impact',
  outTo: 'Out to',
  damage: 'Damage',
  blast: [
    'Steel-framed office buildings badly distorted, close to collapse',
    'Multistory brick and concrete buildings collapse',
    'Wood-frame houses almost completely collapse',
    'Windows shatter',
  ],
  blastNote:
    'Distances on open, flat land, before heat, flying debris and fires are counted. For the largest impacts, ejecta raining back down, global fires and years of cooling from dust and soot matter more than the blast.',
  oftenHeading: 'How often this happens',
  oftenText: [
    'Dust and pea-sized grains hit every second as meteors. Chelyabinsk-sized rocks (about 20 meters) arrive every few decades, Tunguska-sized ones (about 50 meters) every few centuries, and a 1-kilometer asteroid, big enough for global effects, roughly once in half a million years. NASA has found more than 90% of near-Earth asteroids a kilometer or larger, and none known threatens Earth for at least the next century.',
    'See today’s close approaches on [asteroids](/asteroids), and compare earthquake energies with the [earthquake size comparer](/earthquake-size-comparer).',
  ],
  method:
    'Energy from ½mv². Crater size, fireball, shaking, blast distances and how often, after Collins, Melosh and Marcus (2005), Earth Impact Effects Program, for impacts on rock; blast damage levels from their table after Glasstone and Dolan (1977). Airburst thresholds are rules of thumb. A teaching tool, not a hazard assessment.',
};

// Spanish: "de" + "el" contracts to "del".
const deEs = (s: string) => (s.startsWith('el ') ? `del ${s.slice(3)}` : `de ${s}`);
const BENCH_ES = [
  'la bomba de Hiroshima',
  'el meteoro de Cheliábinsk (2013)',
  'el evento de Tunguska (1908)',
  'la mayor prueba nuclear de la historia (la Bomba del Zar)',
  'el impacto que abrió el Meteor Crater (Arizona)',
  'el impacto de Chicxulub, que acabó con los dinosaurios',
];
const es: AsteroidImpactMessages = {
  path: '/es/simulador-impacto-asteroide',
  home: 'Inicio',
  crumbParent: 'Asteroides',
  crumb: 'Simulador de impacto',
  metaTitle: 'Simulador de impacto de asteroide: energía y tamaño del cráter',
  description:
    'Elige el tamaño, la velocidad y el tipo de un asteroide y verás su energía, si estalla en el aire o deja un cráter, el sismo y hasta dónde llega la onda expansiva.',
  title: 'Simulador de impacto de asteroide',
  lede: 'Elige el tamaño, la velocidad y la composición de un asteroide para ver cuánta energía liberaría, si estallaría en el aire o llegaría al suelo y qué tamaño tendría el cráter.',
  types: { stony: 'Rocoso (el más común)', iron: 'Metálico (hierro)', icy: 'Cometa de hielo' },
  presets: ['Cheliábinsk, 2013', 'El del Meteor Crater', 'Asteroide de 1 km', 'Como el de los dinosaurios'],
  tryGroup: 'Prueba un impacto conocido',
  tryLabel: 'Prueba:',
  diameter: 'Diámetro (metros)',
  speed: 'Velocidad (km por segundo)',
  madeOf: 'Composición',
  angle: 'Ángulo de entrada (°)',
  speedHint: 'Los asteroides chocan contra la Tierra a entre 11 y 72 km/s; lo habitual son unos 17 km/s. El ángulo más probable es 45°.',
  energy: ({ unit, value, one }) =>
    unit === 't'
      ? `${value} ${one ? 'tonelada' : 'toneladas'} de TNT`
      : unit === 'kt'
        ? `${value} ${one ? 'kilotón' : 'kilotones'} de TNT`
        : unit === 'Mt'
          ? `${value} megatones de TNT`
          : `${value} millones de megatones de TNT`,
  compare: ({ kind, value }, b) =>
    kind === 'times'
      ? `Unas ${value} veces la energía ${deEs(BENCH_ES[b]!)}.`
      : kind === 'pct'
        ? `Alrededor del ${value} de la energía ${deEs(BENCH_ES[b]!)}.`
        : `Más o menos la misma energía que ${BENCH_ES[b]}.`,
  airburst:
    'Un objeto tan pequeño y frágil lo más probable es que se rompiera y estallara a gran altura, como en Cheliábinsk o Tunguska: una onda expansiva, pero ningún cráter.',
  crater: (s) => `Llegaría al suelo y abriría un cráter de unos ${s} de diámetro.`,
  often: (e) => `Impactos de esta energía ocurren en algún lugar de la Tierra ${e}.`,
  every: (y) =>
    everyIn('es', y, {
      several: 'varias veces al año',
      once: 'más o menos una vez al año',
      years: (n) => `más o menos una vez cada ${n} años`,
      million: (n) => `más o menos una vez cada ${n} millones de años`,
      billion: (n) => `más o menos una vez cada ${n} mil millones de años`,
    }),
  effectsHeading: 'Qué haría alrededor del punto de impacto',
  airburstEffects:
    'Una explosión en el aire causa los daños con su onda expansiva, y su alcance depende de a qué altura estalla la roca, algo que este simulador no calcula. Para hacerse una idea: la explosión de Cheliábinsk en 2013 dañó unos 7000 edificios e hirió a unas 1500 personas, casi todas por cristales rotos, y la de Tunguska en 1908 derribó unos 80 millones de árboles en más de 2000 km² de bosque siberiano.',
  fireball: 'Bola de fuego',
  fireballNote: 'Radio de la bola de vapor incandescente en su momento más brillante.',
  shaking: 'Sacudida del suelo',
  magnitude: (q) => `magnitud ${q}`,
  shakingNote: 'Como un terremoto de esa magnitud en el punto de impacto, que se debilita con la distancia.',
  craterLabel: 'Cráter',
  simpleCrater: 'Un cráter simple en forma de cuenco, como el Meteor Crater.',
  complexCrater: 'Un cráter complejo, de fondo plano, con un pico o un anillo central.',
  blastHeading: 'Hasta dónde causa daños la onda expansiva',
  blastCaption: 'Daños de la onda expansiva según la distancia al impacto',
  outTo: 'Hasta',
  damage: 'Daños',
  blast: [
    'Edificios de oficinas con estructura de acero muy deformados, a punto de derrumbarse',
    'Se derrumban los edificios de varios pisos de ladrillo y hormigón',
    'Las casas de madera se derrumban casi por completo',
    'Estallan los cristales de las ventanas',
  ],
  blastNote:
    'Distancias en terreno llano y abierto, sin contar el calor, los escombros que salen despedidos ni los incendios. En los impactos más grandes importan más que la onda expansiva los materiales que vuelven a caer, los incendios en todo el planeta y los años de enfriamiento por el polvo y el hollín.',
  oftenHeading: 'Con qué frecuencia ocurre',
  oftenText: [
    'Cada segundo entran polvo y granos del tamaño de un guisante, que vemos como estrellas fugaces. Las rocas del tamaño de la de Cheliábinsk (unos 20 metros) llegan cada pocas décadas; las del tamaño de la de Tunguska (unos 50 metros), cada pocos siglos, y un asteroide de 1 kilómetro, capaz de tener efectos en todo el planeta, más o menos una vez cada medio millón de años. La NASA ha encontrado más del 90 % de los asteroides cercanos a la Tierra de un kilómetro o más, y ninguno de los conocidos amenaza la Tierra al menos durante el próximo siglo.',
    'Mira los acercamientos de estos días en [asteroides cerca de la Tierra](/es/asteroides-cerca-de-la-tierra) y compara la energía de los terremotos con el [comparador de terremotos (en inglés)](/earthquake-size-comparer).',
  ],
  method:
    'Energía a partir de ½mv². Tamaño del cráter, bola de fuego, sacudida, distancias de la onda expansiva y frecuencia según Collins, Melosh y Marcus (2005), Earth Impact Effects Program, para impactos sobre roca; niveles de daño de su tabla, basada en Glasstone y Dolan (1977). Los umbrales de explosión en el aire son aproximados. Es una herramienta didáctica, no una evaluación de riesgos.',
};

// Portuguese: "de" + article contracts ("da", "do").
const dePt = (s: string) => (s.startsWith('a ') ? `da ${s.slice(2)}` : s.startsWith('o ') ? `do ${s.slice(2)}` : `de ${s}`);
const BENCH_PT = [
  'a bomba de Hiroshima',
  'o meteoro de Tcheliabinsk (2013)',
  'o evento de Tunguska (1908)',
  'o maior teste nuclear da história (a Tsar Bomba)',
  'o impacto que abriu a Meteor Crater (Arizona)',
  'o impacto de Chicxulub, que extinguiu os dinossauros',
];
const pt: AsteroidImpactMessages = {
  path: '/pt/simulador-impacto-asteroide',
  home: 'Início',
  crumbParent: 'Asteroides',
  crumb: 'Simulador de impacto',
  metaTitle: 'Simulador de impacto de asteroide: energia e tamanho da cratera',
  description:
    'Escolha o tamanho, a velocidade e o tipo de um asteroide e veja a energia, se ele explode no ar ou abre uma cratera, o tremor e até onde vai a onda de choque.',
  title: 'Simulador de impacto de asteroide',
  lede: 'Escolha o tamanho, a velocidade e a composição de um asteroide para ver quanta energia ele liberaria, se explodiria no ar ou chegaria ao chão e o tamanho da cratera que deixaria.',
  types: { stony: 'Rochoso (o mais comum)', iron: 'Metálico (ferro)', icy: 'Cometa de gelo' },
  presets: ['Tcheliabinsk, 2013', 'O da Meteor Crater', 'Asteroide de 1 km', 'Como o dos dinossauros'],
  tryGroup: 'Teste um impacto conhecido',
  tryLabel: 'Teste:',
  diameter: 'Diâmetro (metros)',
  speed: 'Velocidade (km por segundo)',
  madeOf: 'Composição',
  angle: 'Ângulo de entrada (°)',
  speedHint: 'Os asteroides atingem a Terra a entre 11 e 72 km/s; o normal é cerca de 17 km/s. O ângulo mais provável é 45°.',
  energy: ({ unit, value, one }) =>
    unit === 't'
      ? `${value} ${one ? 'tonelada' : 'toneladas'} de TNT`
      : unit === 'kt'
        ? `${value} ${one ? 'quiloton' : 'quilotons'} de TNT`
        : unit === 'Mt'
          ? `${value} megatons de TNT`
          : `${value} milhões de megatons de TNT`,
  compare: ({ kind, value }, b) =>
    kind === 'times'
      ? `Cerca de ${value} vezes a energia ${dePt(BENCH_PT[b]!)}.`
      : kind === 'pct'
        ? `Cerca de ${value} da energia ${dePt(BENCH_PT[b]!)}.`
        : `Mais ou menos a mesma energia ${dePt(BENCH_PT[b]!)}.`,
  airburst:
    'Um objeto tão pequeno e frágil provavelmente se partiria e explodiria no alto da atmosfera, como em Tcheliabinsk ou Tunguska: uma onda de choque, mas nenhuma cratera.',
  crater: (s) => `Chegaria ao chão e abriria uma cratera de cerca de ${s} de diâmetro.`,
  often: (e) => `Impactos com essa energia acontecem em algum lugar da Terra ${e}.`,
  every: (y) =>
    everyIn('pt', y, {
      several: 'várias vezes por ano',
      once: 'mais ou menos uma vez por ano',
      years: (n) => `mais ou menos uma vez a cada ${n} anos`,
      million: (n) => `mais ou menos uma vez a cada ${n} milhões de anos`,
      billion: (n) => `mais ou menos uma vez a cada ${n} bilhões de anos`,
    }),
  effectsHeading: 'O que ele faria em volta do ponto de impacto',
  airburstEffects:
    'Uma explosão no ar causa estragos com a onda de choque, e o alcance dela depende da altura em que a rocha explode, algo que este simulador não calcula. Para ter uma ideia: a explosão de Tcheliabinsk em 2013 danificou cerca de 7.000 prédios e feriu umas 1.500 pessoas, quase todas por estilhaços de vidro, e a de Tunguska em 1908 derrubou cerca de 80 milhões de árvores em mais de 2.000 km² de floresta na Sibéria.',
  fireball: 'Bola de fogo',
  fireballNote: 'Raio da bola de vapor incandescente no momento mais brilhante.',
  shaking: 'Tremor do solo',
  magnitude: (q) => `magnitude ${q}`,
  shakingNote: 'Como um terremoto dessa magnitude no ponto de impacto, mais fraco com a distância.',
  craterLabel: 'Cratera',
  simpleCrater: 'Uma cratera simples, em forma de tigela, como a Meteor Crater.',
  complexCrater: 'Uma cratera complexa, de fundo plano, com um pico ou um anel central.',
  blastHeading: 'Até onde a onda de choque causa estragos',
  blastCaption: 'Estragos da onda de choque pela distância do impacto',
  outTo: 'Até',
  damage: 'Estragos',
  blast: [
    'Prédios comerciais com estrutura de aço muito deformados, perto de desabar',
    'Desabam prédios de vários andares de tijolo e concreto',
    'Casas de madeira desabam quase por completo',
    'Os vidros das janelas se estilhaçam',
  ],
  blastNote:
    'Distâncias em terreno plano e aberto, sem contar o calor, os destroços lançados e os incêndios. Nos maiores impactos, o material que volta a cair, os incêndios no planeta inteiro e os anos de resfriamento pela poeira e pela fuligem pesam mais que a onda de choque.',
  oftenHeading: 'Com que frequência isso acontece',
  oftenText: [
    'Poeira e grãos do tamanho de uma ervilha chegam a cada segundo, como estrelas cadentes. Rochas do tamanho da de Tcheliabinsk (cerca de 20 metros) chegam a cada poucas décadas; as do tamanho da de Tunguska (cerca de 50 metros), a cada poucos séculos; e um asteroide de 1 quilômetro, grande o bastante para efeitos no planeta inteiro, mais ou menos uma vez a cada meio milhão de anos. A NASA já encontrou mais de 90% dos asteroides próximos da Terra com um quilômetro ou mais, e nenhum dos conhecidos ameaça a Terra pelo menos no próximo século.',
    'Veja as passagens destes dias em [asteroides próximos da Terra](/pt/asteroides-proximos-da-terra) e compare a energia dos terremotos no [comparador de terremotos (em inglês)](/earthquake-size-comparer).',
  ],
  method:
    'Energia a partir de ½mv². Tamanho da cratera, bola de fogo, tremor, distâncias da onda de choque e frequência segundo Collins, Melosh e Marcus (2005), Earth Impact Effects Program, para impactos em rocha; níveis de estrago da tabela deles, baseada em Glasstone e Dolan (1977). Os limites de explosão no ar são aproximados. É uma ferramenta didática, não uma avaliação de risco.',
};

// German: benchmark names in the genitive ("der Energie der Hiroshima-Bombe").
const BENCH_DE = [
  'der Hiroshima-Bombe',
  'des Meteors von Tscheljabinsk (2013)',
  'des Tunguska-Ereignisses (1908)',
  'des größten Atomtests der Geschichte (Zar-Bombe)',
  'des Einschlags, der den Meteor Crater in Arizona schuf',
  'des Chicxulub-Einschlags, der die Dinosaurier auslöschte',
];
const de: AsteroidImpactMessages = {
  path: '/de/asteroideneinschlag-rechner',
  home: 'Startseite',
  crumbParent: 'Asteroiden',
  crumb: 'Einschlagrechner',
  metaTitle: 'Asteroideneinschlag-Rechner: Energie und Kratergröße',
  description:
    'Wählen Sie Größe, Tempo und Art eines Asteroiden: seine Energie, ob er in der Luft explodiert oder einen Krater schlägt und wie weit die Druckwelle reicht.',
  title: 'Asteroideneinschlag-Rechner',
  lede: 'Wählen Sie Größe, Geschwindigkeit und Zusammensetzung eines Asteroiden und sehen Sie, wie viel Energie er freisetzen würde, ob er in der Luft explodiert oder den Boden erreicht und wie groß der Krater wäre.',
  types: { stony: 'Steinig (am häufigsten)', iron: 'Eisen', icy: 'Eisiger Komet' },
  presets: ['Tscheljabinsk, 2013', 'Wie beim Meteor Crater', 'Asteroid mit 1 km', 'Wie bei den Dinosauriern'],
  tryGroup: 'Einen bekannten Einschlag ausprobieren',
  tryLabel: 'Beispiele:',
  diameter: 'Durchmesser (Meter)',
  speed: 'Geschwindigkeit (km pro Sekunde)',
  madeOf: 'Material',
  angle: 'Eintrittswinkel (°)',
  speedHint: 'Asteroiden treffen mit 11 bis 72 km/s auf die Erde; typisch sind etwa 17 km/s. Der wahrscheinlichste Winkel ist 45°.',
  energy: ({ unit, value, one }) =>
    unit === 't'
      ? `${value} ${one ? 'Tonne' : 'Tonnen'} TNT`
      : unit === 'kt'
        ? `${value} ${one ? 'Kilotonne' : 'Kilotonnen'} TNT`
        : unit === 'Mt'
          ? `${value} Megatonnen TNT`
          : `${value} Millionen Megatonnen TNT`,
  compare: ({ kind, value }, b) =>
    kind === 'times'
      ? `Etwa das ${value}-Fache der Energie ${BENCH_DE[b]}.`
      : kind === 'pct'
        ? `Etwa ${value} der Energie ${BENCH_DE[b]}.`
        : `Etwa genauso viel wie die Energie ${BENCH_DE[b]}.`,
  airburst:
    'Ein so kleiner und brüchiger Körper würde höchstwahrscheinlich hoch in der Luft zerbrechen und explodieren, wie bei Tscheljabinsk oder Tunguska: eine Druckwelle, aber kein Krater.',
  crater: (s) => `Er würde den Boden erreichen und einen Krater von etwa ${s} Durchmesser schlagen.`,
  often: (e) => `Einschläge mit dieser Energie treffen irgendwo auf der Erde ${e}.`,
  every: (y) =>
    everyIn('de', y, {
      several: 'mehrmals im Jahr',
      once: 'etwa einmal im Jahr',
      years: (n) => `etwa alle ${n} Jahre`,
      million: (n) => `etwa alle ${n} Millionen Jahre`,
      billion: (n) => `etwa alle ${n} Milliarden Jahre`,
    }),
  effectsHeading: 'Was er rund um den Einschlagort anrichten würde',
  airburstEffects:
    'Eine Explosion in der Luft richtet ihren Schaden mit der Druckwelle an, und wie weit diese reicht, hängt davon ab, in welcher Höhe der Brocken explodiert; das berechnet dieser Rechner nicht. Zum Vergleich: Die Explosion von Tscheljabinsk 2013 beschädigte rund 7000 Gebäude und verletzte etwa 1500 Menschen, fast alle durch Glassplitter, und die Explosion von Tunguska 1908 knickte rund 80 Millionen Bäume auf mehr als 2000 km² sibirischem Wald um.',
  fireball: 'Feuerball',
  fireballNote: 'Radius der glühenden Dampfkugel, wenn sie am hellsten ist.',
  shaking: 'Bodenerschütterung',
  magnitude: (q) => `Magnitude ${q}`,
  shakingNote: 'Wie ein Erdbeben dieser Stärke am Einschlagort, das mit der Entfernung schwächer wird.',
  craterLabel: 'Krater',
  simpleCrater: 'Eine einfache Schüssel, wie der Meteor Crater.',
  complexCrater: 'Ein komplexer Krater mit flachem Boden und einem Zentralberg oder Ring.',
  blastHeading: 'Wie weit die Druckwelle Schäden anrichtet',
  blastCaption: 'Schäden durch die Druckwelle nach Entfernung vom Einschlag',
  outTo: 'Bis',
  damage: 'Schaden',
  blast: [
    'Bürogebäude mit Stahlskelett stark verformt, kurz vor dem Einsturz',
    'Mehrstöckige Gebäude aus Ziegel und Beton stürzen ein',
    'Holzhäuser stürzen fast vollständig ein',
    'Fensterscheiben zerbersten',
  ],
  blastNote:
    'Entfernungen auf offenem, flachem Land, ohne Hitze, umherfliegende Trümmer und Brände. Bei den größten Einschlägen zählen herabregnendes Auswurfmaterial, weltweite Brände und jahrelange Abkühlung durch Staub und Ruß mehr als die Druckwelle.',
  oftenHeading: 'Wie oft das vorkommt',
  oftenText: [
    'Staub und erbsengroße Körnchen treffen jede Sekunde ein und leuchten als Sternschnuppen auf. Brocken in der Größe von Tscheljabinsk (etwa 20 Meter) kommen alle paar Jahrzehnte, solche wie bei Tunguska (etwa 50 Meter) alle paar Jahrhunderte, und ein Asteroid von 1 Kilometer, groß genug für weltweite Folgen, etwa einmal in einer halben Million Jahre. Die NASA hat mehr als 90 % der erdnahen Asteroiden ab einem Kilometer Größe gefunden, und keiner der bekannten bedroht die Erde mindestens im nächsten Jahrhundert.',
    'Die aktuellen Vorbeiflüge finden Sie unter [erdnahe Asteroiden](/de/erdnahe-asteroiden); die Energie von Erdbeben vergleichen Sie mit dem [Erdbeben-Größenvergleich (auf Englisch)](/earthquake-size-comparer).',
  ],
  method:
    'Energie aus ½mv². Kratergröße, Feuerball, Erschütterung, Reichweite der Druckwelle und Häufigkeit nach Collins, Melosh und Marcus (2005), Earth Impact Effects Program, für Einschläge auf Gestein; Schadensstufen aus deren Tabelle nach Glasstone und Dolan (1977). Die Schwellen für Explosionen in der Luft sind Faustregeln. Ein Lernwerkzeug, keine Gefahrenbewertung.',
};

// French: "de" + "le" contracts to "du".
const deFr = (s: string) => (s.startsWith('le ') ? `du ${s.slice(3)}` : s.startsWith('l’') ? `de ${s}` : `de ${s}`);
const BENCH_FR = [
  'la bombe d’Hiroshima',
  'le météore de Tcheliabinsk (2013)',
  'l’événement de la Toungouska (1908)',
  'le plus gros essai nucléaire de l’histoire (la Tsar Bomba)',
  'l’impact qui a creusé le Meteor Crater (Arizona)',
  'l’impact de Chicxulub, qui a mis fin aux dinosaures',
];
const fr: AsteroidImpactMessages = {
  path: '/fr/simulateur-impact-asteroide',
  home: 'Accueil',
  crumbParent: 'Astéroïdes',
  crumb: 'Simulateur d’impact',
  metaTitle: 'Simulateur d’impact d’astéroïde : énergie et taille du cratère',
  description:
    'Choisissez la taille, la vitesse et le type d’un astéroïde pour voir son énergie, s’il explose en l’air ou creuse un cratère, le séisme et la portée du souffle.',
  title: 'Simulateur d’impact d’astéroïde',
  lede: 'Choisissez la taille, la vitesse et la composition d’un astéroïde pour voir quelle énergie il libérerait, s’il exploserait en l’air ou atteindrait le sol, et la taille du cratère qu’il laisserait.',
  types: { stony: 'Rocheux (le plus courant)', iron: 'Métallique (fer)', icy: 'Comète glacée' },
  presets: ['Tcheliabinsk, 2013', 'Celui du Meteor Crater', 'Astéroïde de 1 km', 'Comme celui des dinosaures'],
  tryGroup: 'Essayer un impact connu',
  tryLabel: 'Essayez :',
  diameter: 'Diamètre (mètres)',
  speed: 'Vitesse (km par seconde)',
  madeOf: 'Composition',
  angle: 'Angle d’entrée (°)',
  speedHint: 'Les astéroïdes frappent la Terre entre 11 et 72 km/s ; 17 km/s environ est typique. L’angle le plus probable est 45°.',
  energy: ({ unit, value, one }) =>
    unit === 't'
      ? `${value} ${one ? 'tonne' : 'tonnes'} de TNT`
      : unit === 'kt'
        ? `${value} ${one ? 'kilotonne' : 'kilotonnes'} de TNT`
        : unit === 'Mt'
          ? `${value} mégatonnes de TNT`
          : `${value} millions de mégatonnes de TNT`,
  compare: ({ kind, value }, b) =>
    kind === 'times'
      ? `Environ ${value} fois l’énergie ${deFr(BENCH_FR[b]!)}.`
      : kind === 'pct'
        ? `Environ ${value} de l’énergie ${deFr(BENCH_FR[b]!)}.`
        : `À peu près la même énergie que ${BENCH_FR[b]}.`,
  airburst:
    'Un objet aussi petit et fragile se fragmenterait très probablement et exploserait à haute altitude, comme à Tcheliabinsk ou dans la Toungouska : une onde de choc, mais pas de cratère.',
  crater: (s) => `Il atteindrait le sol et creuserait un cratère d’environ ${s} de diamètre.`,
  often: (e) => `Des impacts de cette énergie se produisent quelque part sur Terre ${e}.`,
  every: (y) =>
    everyIn('fr', y, {
      several: 'plusieurs fois par an',
      once: 'environ une fois par an',
      years: (n) => `environ une fois tous les ${n} ans`,
      million: (n) => `environ une fois tous les ${n} millions d’années`,
      billion: (n) => `environ une fois tous les ${n} milliards d’années`,
    }),
  effectsHeading: 'Ce qu’il provoquerait autour du point d’impact',
  airburstEffects:
    'Une explosion aérienne fait ses dégâts par l’onde de choc, dont la portée dépend de l’altitude à laquelle la roche explose, ce que ce simulateur ne calcule pas. Pour donner un ordre d’idée : l’explosion de Tcheliabinsk en 2013 a endommagé environ 7 000 bâtiments et blessé quelque 1 500 personnes, presque toutes par des éclats de verre, et celle de la Toungouska en 1908 a couché environ 80 millions d’arbres sur plus de 2 000 km² de forêt sibérienne.',
  fireball: 'Boule de feu',
  fireballNote: 'Rayon de la boule de vapeur incandescente à son plus brillant.',
  shaking: 'Secousse du sol',
  magnitude: (q) => `magnitude ${q}`,
  shakingNote: 'Comme un séisme de cette magnitude au point d’impact, qui s’atténue avec la distance.',
  craterLabel: 'Cratère',
  simpleCrater: 'Un cratère simple en forme de cuvette, comme le Meteor Crater.',
  complexCrater: 'Un cratère complexe à fond plat, avec un pic ou un anneau central.',
  blastHeading: 'Jusqu’où le souffle fait des dégâts',
  blastCaption: 'Dégâts du souffle selon la distance au point d’impact',
  outTo: 'Jusqu’à',
  damage: 'Dégâts',
  blast: [
    'Immeubles de bureaux à ossature d’acier très déformés, près de s’effondrer',
    'Les immeubles de plusieurs étages en brique et en béton s’effondrent',
    'Les maisons à ossature bois s’effondrent presque entièrement',
    'Les vitres volent en éclats',
  ],
  blastNote:
    'Distances en terrain plat et dégagé, sans compter la chaleur, les débris projetés ni les incendies. Pour les plus gros impacts, les éjectas qui retombent, les incendies à l’échelle de la planète et les années de refroidissement dû aux poussières et à la suie comptent plus que le souffle.',
  oftenHeading: 'À quelle fréquence cela arrive',
  oftenText: [
    'Des poussières et des grains de la taille d’un petit pois arrivent chaque seconde sous forme d’étoiles filantes. Les roches de la taille de celle de Tcheliabinsk (environ 20 mètres) arrivent toutes les quelques décennies, celles de la taille de celle de la Toungouska (environ 50 mètres) tous les quelques siècles, et un astéroïde de 1 kilomètre, assez gros pour des effets planétaires, environ une fois tous les 500 000 ans. La NASA a trouvé plus de 90 % des astéroïdes géocroiseurs d’un kilomètre ou plus, et aucun de ceux que l’on connaît ne menace la Terre au moins pour le siècle à venir.',
    'Voyez les passages de ces jours-ci sur [astéroïdes proches de la Terre](/fr/asteroides-proches-de-la-terre), et comparez l’énergie des séismes avec le [comparateur de séismes (en anglais)](/earthquake-size-comparer).',
  ],
  method:
    'Énergie à partir de ½mv². Taille du cratère, boule de feu, secousse, portée du souffle et fréquence d’après Collins, Melosh et Marcus (2005), Earth Impact Effects Program, pour des impacts sur roche ; niveaux de dégâts tirés de leur tableau, d’après Glasstone et Dolan (1977). Les seuils d’explosion aérienne sont des ordres de grandeur. Un outil pédagogique, pas une évaluation des risques.',
};

export const ASTEROID_IMPACT_MESSAGES: Record<Locale, AsteroidImpactMessages> = { en, es, pt, de, fr };
