/** Cloud types guide and quiz (/cloud-types and twins). Cloud facts in English live in lib/batch9.ts (CLOUDS). */
import type { Locale } from '../locales';
import type { Faq } from '../../lib/faqs';
import type { CloudType } from '../../lib/batch9';

type CloudText = { name: string; height: string; looks: string; means: string };

export interface CloudTypesMessages {
  path: string;
  metaTitle: string;
  description: string;
  pageTitle: string;
  crumb: string;
  title: string;
  lede: string;
  guideHeading: string;
  /** "High clouds, above about 20,000 ft". */
  levelLine: (level: CloudType['level'], height: string) => string;
  weatherLabel: string;
  /** Per cloud id; English reads lib/batch9.ts. */
  clouds: Record<string, CloudText>;
  quizHeading: string;
  answers: string;
  right: (name: string, means: string) => string;
  wrong: (name: string, means: string) => string;
  next: string;
  score: (right: number, tries: number) => string;
  readHeading: string;
  read1: string;
  /** [before, forecast link, between, radar link, after]; the radar link is left out when empty. */
  read2: [string, string, string, string, string];
  credit: string;
  faq: Faq[];
}

const en: CloudTypesMessages = {
  path: '/cloud-types',
  metaTitle: 'Cloud types guide and quiz: name the clouds in your sky',
  description:
    'The ten main cloud types, how high each floats, how to recognize them and what weather they bring, with a quick quiz to test yourself.',
  pageTitle: 'Cloud types guide and quiz: name the clouds in your sky',
  crumb: 'Cloud types',
  title: 'Cloud types: a guide and a quiz',
  lede: 'The ten main kinds of cloud recognized by the World Meteorological Organization, how high each floats, how to spot it and what weather it usually brings. Then test yourself.',
  guideHeading: 'The ten cloud types',
  levelLine: (l, h) => `${l} clouds, ${h}`,
  weatherLabel: 'Weather:',
  clouds: {},
  quizHeading: 'Quiz: which cloud is this?',
  answers: 'Answers',
  right: (n, m) => `Right! ${n}: ${m}`,
  wrong: (n, m) => `It’s ${n}. ${m}`,
  next: 'Next question',
  score: (r, t) => `Score: ${r} of ${t}`,
  readHeading: 'Reading the sky',
  read1:
    'Cloud names combine a few Latin words: cirrus (curl of hair) for high wispy clouds, cumulus (heap) for puffy ones, stratus (layer) for sheets, and nimbus (rain) for rain clouds; alto means middle-level. Watching how clouds change over a few hours tells you more than any single look: high cirrus thickening into altostratus means a front is coming; cumulus building taller by midday warns of storms.',
  read2: ['Check what the clouds mean today on the ', 'forecast', ' and ', 'radar', '.'],
  credit: 'Cloud types from the WMO International Cloud Atlas. Drawings are simple sketches, not to scale.',
  faq: [],
};

const es: CloudTypesMessages = {
  path: '/es/tipos-de-nubes',
  metaTitle: 'Tipos de nubes: guía y test para reconocer las nubes',
  description:
    'Los diez tipos principales de nubes, a qué altura flota cada uno, cómo reconocerlos y qué tiempo suelen traer, con un test rápido para ponerte a prueba.',
  pageTitle: 'Tipos de nubes: guía y test para reconocer las nubes',
  crumb: 'Tipos de nubes',
  title: 'Tipos de nubes: guía y test',
  lede: 'Los diez géneros de nubes que reconoce la Organización Meteorológica Mundial, a qué altura flota cada uno, cómo distinguirlo y qué tiempo suele traer. Después, ponte a prueba.',
  guideHeading: 'Los diez tipos de nubes',
  levelLine: (l, h) => `${{ High: 'Nubes altas', Middle: 'Nubes medias', Low: 'Nubes bajas', Towering: 'Nubes de desarrollo vertical' }[l]}, ${h}`,
  weatherLabel: 'Tiempo:',
  clouds: {
    cirrus: {
      name: 'Cirro',
      height: 'a más de unos 6000 m',
      looks: 'Filamentos y mechones blancos y finos, como pinceladas o colas de caballo.',
      means: 'Buen tiempo por ahora; si se van espesando en un manto, puede llegar un frente cálido con lluvia en un día o así.',
    },
    cirrocumulus: {
      name: 'Cirrocúmulo',
      height: 'a más de unos 6000 m',
      looks: 'Hileras de ondulaciones o granitos blancos diminutos: el «cielo aborregado».',
      means: 'Suele indicar buen tiempo; a veces, un cambio de tiempo.',
    },
    cirrostratus: {
      name: 'Cirroestrato',
      height: 'a más de unos 6000 m',
      looks: 'Un velo fino y lechoso que forma un halo alrededor del Sol o de la Luna.',
      means: 'A menudo es la primera señal de un frente cálido que se acerca, con lluvia.',
    },
    altocumulus: {
      name: 'Altocúmulo',
      height: 'entre unos 2000 y 6000 m',
      looks: 'Manchas blancas o grises algodonosas en bancos o hileras, más grandes que los cirrocúmulos.',
      means: 'En una mañana cálida y húmeda, pueden anunciar tormentas por la tarde.',
    },
    altostratus: {
      name: 'Altoestrato',
      height: 'entre unos 2000 y 6000 m',
      looks: 'Un manto gris o azulado; el Sol se ve como detrás de un cristal esmerilado, sin halo.',
      means: 'Suelen seguirle lluvias o nevadas continuas.',
    },
    nimbostratus: {
      name: 'Nimboestrato',
      height: 'base por debajo de 2000 m, muy espeso',
      looks: 'Una capa gris oscura y uniforme que tapa el Sol.',
      means: 'Lluvia o nieve continua y duradera.',
    },
    stratocumulus: {
      name: 'Estratocúmulo',
      height: 'por debajo de unos 2000 m',
      looks: 'Manchas o rollos grises y blancos, con claros de cielo azul.',
      means: 'Casi siempre seco; a veces, llovizna débil.',
    },
    stratus: {
      name: 'Estrato',
      height: 'por debajo de unos 2000 m, a menudo casi a ras de suelo',
      looks: 'Una manta gris y plana, como una niebla que se ha levantado.',
      means: 'Llovizna o neblina; un día gris y apagado.',
    },
    cumulus: {
      name: 'Cúmulo',
      height: 'base por debajo de unos 2000 m',
      looks: 'Nubes algodonosas con la base plana y la cima brillante.',
      means: 'Buen tiempo, salvo que sigan creciendo en altura a lo largo del día.',
    },
    cumulonimbus: {
      name: 'Cumulonimbo',
      height: 'desde cerca del suelo hasta 12.000 m o más',
      looks: 'Torres enormes, a menudo con la cima plana y extendida en forma de yunque.',
      means: 'Tormentas: rayos, lluvia intensa, granizo, rachas de viento y a veces tornados.',
    },
  },
  quizHeading: 'Test: ¿qué nube es esta?',
  answers: 'Respuestas',
  right: (n, m) => `¡Correcto! ${n}: ${m}`,
  wrong: (n, m) => `Es un ${n.toLowerCase()}. ${m}`,
  next: 'Siguiente pregunta',
  score: (r, t) => `Aciertos: ${r} de ${t}`,
  readHeading: 'Cómo leer el cielo',
  read1:
    'Los nombres de las nubes combinan unas pocas palabras latinas: cirrus (rizo de cabello) para las nubes altas y deshilachadas, cumulus (montón) para las algodonosas, stratus (capa) para los mantos y nimbus (lluvia) para las que dan lluvia; alto significa de altura media. Ver cómo cambian las nubes durante unas horas dice más que un solo vistazo: si los cirros se espesan hasta convertirse en altoestratos, se acerca un frente; si los cúmulos crecen en altura hacia mediodía, avisan de tormentas.',
  read2: ['Mira qué tiempo anuncian hoy las nubes en ', 'la previsión del tiempo', '', '', '.'],
  credit: 'Tipos de nubes según el Atlas Internacional de Nubes de la OMM. Los dibujos son esquemas sencillos, no están a escala.',
  faq: [
    {
      q: '¿Cuáles son los principales tipos de nubes?',
      a: 'Diez, según su altura: nubes altas (cirros, cirrocúmulos y cirroestratos), nubes medias (altocúmulos y altoestratos), nubes bajas (nimboestratos, estratocúmulos, estratos y cúmulos) y el cumulonimbo, la nube de tormenta, que se eleva desde cerca del suelo hasta el techo de la troposfera. La OMM clasifica el nimboestrato entre las nubes medias, pero su gruesa capa de lluvia suele estar baja.',
    },
    {
      q: '¿Qué nubes anuncian lluvia?',
      a: 'Los nimboestratos traen lluvia o nieve continua; los cumulonimbos, chubascos, truenos y a veces granizo. Si los cirroestratos y los altoestratos se van espesando, suele llover en menos de un día.',
    },
  ],
};

const pt: CloudTypesMessages = {
  path: '/pt/tipos-de-nuvens',
  metaTitle: 'Tipos de nuvens: guia e quiz para reconhecer as nuvens',
  description:
    'Os dez tipos principais de nuvens, a que altura fica cada um, como reconhecê-los e que tempo costumam trazer, com um quiz rápido para testar o que você aprendeu.',
  pageTitle: 'Tipos de nuvens: guia e quiz para reconhecer as nuvens',
  crumb: 'Tipos de nuvens',
  title: 'Tipos de nuvens: guia e quiz',
  lede: 'Os dez gêneros de nuvens reconhecidos pela Organização Meteorológica Mundial, a que altura fica cada um, como identificá-lo e que tempo costuma trazer. Depois, teste você mesmo.',
  guideHeading: 'Os dez tipos de nuvens',
  levelLine: (l, h) => `${{ High: 'Nuvens altas', Middle: 'Nuvens médias', Low: 'Nuvens baixas', Towering: 'Nuvens de desenvolvimento vertical' }[l]}, ${h}`,
  weatherLabel: 'Tempo:',
  clouds: {
    cirrus: {
      name: 'Cirro',
      height: 'acima de uns 6.000 m',
      looks: 'Fios e tufos brancos e finos, como pinceladas ou rabos de cavalo.',
      means: 'Tempo bom por enquanto; se forem se adensando numa camada, pode vir uma frente quente com chuva em cerca de um dia.',
    },
    cirrocumulus: {
      name: 'Cirrocúmulo',
      height: 'acima de uns 6.000 m',
      looks: 'Fileiras de ondinhas ou grãozinhos brancos, o chamado “céu encarneirado”.',
      means: 'Em geral tempo bom, às vezes sinal de mudança no tempo.',
    },
    cirrostratus: {
      name: 'Cirrostrato',
      height: 'acima de uns 6.000 m',
      looks: 'Um véu fino e leitoso que forma um halo em volta do Sol ou da Lua.',
      means: 'Muitas vezes é o primeiro sinal de uma frente quente se aproximando, com chuva.',
    },
    altocumulus: {
      name: 'Altocúmulo',
      height: 'entre uns 2.000 e 6.000 m',
      looks: 'Manchas brancas ou cinzentas, fofas, em bancos ou fileiras, maiores que os cirrocúmulos.',
      means: 'Numa manhã quente e úmida, podem anunciar temporais à tarde.',
    },
    altostratus: {
      name: 'Altostrato',
      height: 'entre uns 2.000 e 6.000 m',
      looks: 'Uma camada cinzenta ou azulada; o Sol parece estar atrás de um vidro fosco, sem halo.',
      means: 'Muitas vezes vem depois chuva ou neve contínua.',
    },
    nimbostratus: {
      name: 'Nimbostrato',
      height: 'base abaixo de 2.000 m, muito espessa',
      looks: 'Uma camada cinza-escura e uniforme que encobre o Sol.',
      means: 'Chuva ou neve contínua e demorada.',
    },
    stratocumulus: {
      name: 'Estratocúmulo',
      height: 'abaixo de uns 2.000 m',
      looks: 'Manchas ou rolos cinzentos e brancos, com brechas de céu azul.',
      means: 'Quase sempre seco; às vezes, garoa fraca.',
    },
    stratus: {
      name: 'Estrato',
      height: 'abaixo de uns 2.000 m, muitas vezes rente ao chão',
      looks: 'Um cobertor cinza e liso, como uma neblina que subiu.',
      means: 'Garoa ou névoa; um dia cinzento e sem graça.',
    },
    cumulus: {
      name: 'Cúmulo',
      height: 'base abaixo de uns 2.000 m',
      looks: 'Nuvens fofas como algodão, com a base reta e o topo brilhante.',
      means: 'Tempo bom, a menos que continuem crescendo para cima ao longo do dia.',
    },
    cumulonimbus: {
      name: 'Cumulonimbo',
      height: 'de perto do chão até 12.000 m ou mais',
      looks: 'Torres enormes, muitas vezes com o topo achatado e espalhado como uma bigorna.',
      means: 'Temporais: raios, chuva forte, granizo, rajadas de vento e às vezes tornados.',
    },
  },
  quizHeading: 'Quiz: que nuvem é esta?',
  answers: 'Respostas',
  right: (n, m) => `Acertou! ${n}: ${m}`,
  wrong: (n, m) => `É um ${n.toLowerCase()}. ${m}`,
  next: 'Próxima pergunta',
  score: (r, t) => `Acertos: ${r} de ${t}`,
  readHeading: 'Como ler o céu',
  read1:
    'Os nomes das nuvens combinam algumas palavras latinas: cirrus (cacho de cabelo) para as nuvens altas e desfiadas, cumulus (monte) para as fofas, stratus (camada) para as que formam mantos e nimbus (chuva) para as de chuva; alto quer dizer de altura média. Observar como as nuvens mudam ao longo de algumas horas diz mais que uma olhada só: cirros que se adensam até virar altostratos indicam que uma frente está chegando; cúmulos que crescem para cima até o meio-dia avisam de temporais.',
  read2: ['Veja o que as nuvens anunciam hoje na ', 'previsão do tempo', '', '', '.'],
  credit: 'Tipos de nuvens segundo o Atlas Internacional de Nuvens da OMM. Os desenhos são esboços simples, fora de escala.',
  faq: [
    {
      q: 'Quais são os principais tipos de nuvens?',
      a: 'São dez, pela altura: nuvens altas (cirros, cirrocúmulos e cirrostratos), nuvens médias (altocúmulos e altostratos), nuvens baixas (nimbostratos, estratocúmulos, estratos e cúmulos) e o cumulonimbo, a nuvem de tempestade, que se ergue de perto do chão até o topo da troposfera. A OMM classifica o nimbostrato entre as nuvens médias, mas sua espessa camada de chuva costuma ficar baixa.',
    },
    {
      q: 'Quais nuvens indicam chuva?',
      a: 'Os nimbostratos trazem chuva ou neve contínua; os cumulonimbos, pancadas de chuva, trovoadas e às vezes granizo. Cirrostratos e altostratos que vão se adensando costumam indicar chuva em menos de um dia.',
    },
  ],
};

const de: CloudTypesMessages = {
  path: '/de/wolkenarten',
  metaTitle: 'Wolkenarten bestimmen: Übersicht und Quiz zu den 10 Gattungen',
  description:
    'Die zehn Wolkengattungen: wie hoch jede schwebt, woran man sie erkennt und welches Wetter sie meist bringt, mit einem kurzen Quiz zum Selbsttest.',
  pageTitle: 'Wolkenarten bestimmen: Übersicht und Quiz zu den 10 Gattungen',
  crumb: 'Wolkenarten',
  title: 'Wolkenarten: Übersicht und Quiz',
  lede: 'Die zehn Wolkengattungen der Weltorganisation für Meteorologie: wie hoch jede schwebt, woran Sie sie erkennen und welches Wetter sie meist bringt. Danach können Sie sich selbst testen.',
  guideHeading: 'Die zehn Wolkengattungen',
  levelLine: (l, h) => `${{ High: 'Hohe Wolken', Middle: 'Mittelhohe Wolken', Low: 'Tiefe Wolken', Towering: 'Hochreichende Wolken' }[l]}, ${h}`,
  weatherLabel: 'Wetter:',
  clouds: {
    cirrus: {
      name: 'Cirrus (Federwolke)',
      height: 'über etwa 6000 m',
      looks: 'Dünne weiße Fäden und Streifen, wie Pinselstriche oder Pferdeschwänze.',
      means: 'Vorerst schön; verdichten sie sich zu einer Schicht, kann eine Warmfront mit Regen in etwa einem Tag folgen.',
    },
    cirrocumulus: {
      name: 'Cirrocumulus (kleine Schäfchenwolke)',
      height: 'über etwa 6000 m',
      looks: 'Reihen winziger weißer Rippel oder Körnchen, der „Schäfchenhimmel“.',
      means: 'Meist schönes Wetter, manchmal ein Zeichen für einen Wetterwechsel.',
    },
    cirrostratus: {
      name: 'Cirrostratus (Schleierwolke)',
      height: 'über etwa 6000 m',
      looks: 'Ein dünner, milchiger Schleier; erzeugt einen Halo-Ring um Sonne oder Mond.',
      means: 'Oft das erste Zeichen einer herannahenden Warmfront mit Regen.',
    },
    altocumulus: {
      name: 'Altocumulus (grobe Schäfchenwolke)',
      height: 'etwa 2000 bis 6000 m',
      looks: 'Weiße oder graue Ballen in Feldern oder Reihen, größer als Cirrocumulus.',
      means: 'An einem warmen, feuchten Morgen können sie Gewitter am Nachmittag ankündigen.',
    },
    altostratus: {
      name: 'Altostratus (mittelhohe Schichtwolke)',
      height: 'etwa 2000 bis 6000 m',
      looks: 'Eine graue oder bläuliche Schicht; die Sonne scheint wie durch Milchglas, ohne Halo.',
      means: 'Oft folgt anhaltender Regen oder Schnee.',
    },
    nimbostratus: {
      name: 'Nimbostratus (Regenwolke)',
      height: 'Untergrenze unter 2000 m, sehr mächtig',
      looks: 'Eine dunkelgraue, gleichförmige Schicht, die die Sonne verdeckt.',
      means: 'Anhaltender, lang andauernder Regen oder Schnee.',
    },
    stratocumulus: {
      name: 'Stratocumulus (Haufenschichtwolke)',
      height: 'unter etwa 2000 m',
      looks: 'Klumpige graue und weiße Felder oder Walzen mit blauen Lücken.',
      means: 'Meist trocken, manchmal leichter Nieselregen.',
    },
    stratus: {
      name: 'Stratus (Schichtwolke)',
      height: 'unter etwa 2000 m, oft fast am Boden',
      looks: 'Eine flache graue Decke, wie Nebel, der sich gehoben hat.',
      means: 'Nieselregen oder Dunst; ein trüber, grauer Tag.',
    },
    cumulus: {
      name: 'Cumulus (Haufenwolke)',
      height: 'Untergrenze unter etwa 2000 m',
      looks: 'Watteartige Wolken mit flacher Unterseite und hellen Kuppen.',
      means: 'Schönes Wetter, solange sie im Lauf des Tages nicht immer höher wachsen.',
    },
    cumulonimbus: {
      name: 'Cumulonimbus (Gewitterwolke)',
      height: 'von nahe am Boden bis 12 000 m und höher',
      looks: 'Riesige Türme, oft mit einem flachen, ausladenden Amboss oben.',
      means: 'Gewitter: Blitz, Starkregen, Hagel, Sturmböen, manchmal Tornados.',
    },
  },
  quizHeading: 'Quiz: Welche Wolke ist das?',
  answers: 'Antworten',
  right: (n, m) => `Richtig! ${n}: ${m}`,
  wrong: (n, m) => `Die richtige Antwort: ${n}. ${m}`,
  next: 'Nächste Frage',
  score: (r, t) => `Punkte: ${r} von ${t}`,
  readHeading: 'Den Himmel lesen',
  read1:
    'Die Wolkennamen setzen sich aus wenigen lateinischen Wörtern zusammen: cirrus (Haarlocke) für hohe, fasrige Wolken, cumulus (Haufen) für bauschige, stratus (Schicht) für Decken und nimbus (Regen) für Regenwolken; alto bedeutet mittelhoch. Wer beobachtet, wie sich die Wolken über ein paar Stunden verändern, erfährt mehr als aus einem einzelnen Blick: Verdichten sich hohe Cirren zu Altostratus, naht eine Front; wachsen Cumuluswolken bis zum Mittag in die Höhe, drohen Gewitter.',
  read2: ['Was die Wolken heute bedeuten, zeigt die ', 'Wettervorhersage', '', '', '.'],
  credit: 'Wolkengattungen nach dem Internationalen Wolkenatlas der WMO. Die Zeichnungen sind einfache Skizzen, nicht maßstabsgetreu.',
  faq: [
    {
      q: 'Welche Wolkenarten gibt es?',
      a: 'Zehn Hauptgattungen, nach ihrer Höhe: hohe Wolken (Cirrus, Cirrocumulus, Cirrostratus), mittelhohe Wolken (Altocumulus, Altostratus), tiefe Wolken (Nimbostratus, Stratocumulus, Stratus, Cumulus) und Cumulonimbus, die Gewitterwolke, die von nahe am Boden bis an die Obergrenze der Troposphäre reicht. Die WMO zählt Nimbostratus zu den mittelhohen Wolken, doch seine dicke Regenschicht hängt meist tief.',
    },
    {
      q: 'Welche Wolken bringen Regen?',
      a: 'Nimbostratus bringt anhaltenden Regen oder Schnee, Cumulonimbus Schauer, Gewitter und manchmal Hagel. Verdichten sich Cirrostratus und Altostratus, regnet es oft innerhalb eines Tages.',
    },
  ],
};

const fr: CloudTypesMessages = {
  path: '/fr/types-de-nuages',
  metaTitle: 'Types de nuages : guide et quiz pour reconnaître les nuages',
  description:
    'Les dix genres de nuages, l’altitude de chacun, comment les reconnaître et le temps qu’ils annoncent, avec un petit quiz pour vous tester.',
  pageTitle: 'Types de nuages : guide et quiz pour reconnaître les nuages',
  crumb: 'Types de nuages',
  title: 'Types de nuages : guide et quiz',
  lede: 'Les dix genres de nuages reconnus par l’Organisation météorologique mondiale, l’altitude de chacun, comment le repérer et le temps qu’il annonce le plus souvent. Puis testez-vous.',
  guideHeading: 'Les dix genres de nuages',
  levelLine: (l, h) => `${{ High: 'Nuages de l’étage supérieur', Middle: 'Nuages de l’étage moyen', Low: 'Nuages de l’étage inférieur', Towering: 'Nuages à développement vertical' }[l]}, ${h}`,
  weatherLabel: 'Temps :',
  clouds: {
    cirrus: {
      name: 'Cirrus',
      height: 'au-dessus d’environ 6 000 m',
      looks: 'De fins filaments blancs, comme des coups de pinceau ou des queues de cheval.',
      means: 'Beau temps pour l’instant ; s’ils s’épaississent en voile, un front chaud et de la pluie peuvent arriver sous un jour ou deux.',
    },
    cirrocumulus: {
      name: 'Cirrocumulus',
      height: 'au-dessus d’environ 6 000 m',
      looks: 'Des rangées de minuscules ondulations ou grains blancs, le « ciel pommelé ».',
      means: 'Généralement beau temps, parfois signe d’un changement.',
    },
    cirrostratus: {
      name: 'Cirrostratus',
      height: 'au-dessus d’environ 6 000 m',
      looks: 'Un voile fin et laiteux qui forme un halo autour du Soleil ou de la Lune.',
      means: 'Souvent le premier signe d’un front chaud qui approche, avec de la pluie.',
    },
    altocumulus: {
      name: 'Altocumulus',
      height: 'environ 2 000 à 6 000 m',
      looks: 'Des bancs ou rangées de flocons blancs ou gris, plus gros que les cirrocumulus.',
      means: 'Par un matin chaud et humide, ils peuvent annoncer des orages l’après-midi.',
    },
    altostratus: {
      name: 'Altostratus',
      height: 'environ 2 000 à 6 000 m',
      looks: 'Une nappe grise ou bleutée ; le Soleil semble derrière un verre dépoli, sans halo.',
      means: 'Une pluie ou une neige continue suit souvent.',
    },
    nimbostratus: {
      name: 'Nimbostratus',
      height: 'base sous 2 000 m, très épais',
      looks: 'Une couche gris foncé, uniforme, qui masque le Soleil.',
      means: 'Pluie ou neige continue et durable.',
    },
    stratocumulus: {
      name: 'Stratocumulus',
      height: 'sous environ 2 000 m',
      looks: 'Des plaques ou rouleaux gris et blancs, avec des trouées de ciel bleu.',
      means: 'Le plus souvent sec ; parfois une faible bruine.',
    },
    stratus: {
      name: 'Stratus',
      height: 'sous environ 2 000 m, souvent près du sol',
      looks: 'Une couverture grise et plate, comme un brouillard qui s’est levé.',
      means: 'Bruine ou brume ; une journée grise et terne.',
    },
    cumulus: {
      name: 'Cumulus',
      height: 'base sous environ 2 000 m',
      looks: 'Des nuages cotonneux à la base plate et au sommet éclatant.',
      means: 'Beau temps, sauf s’ils ne cessent de grandir en hauteur au fil de la journée.',
    },
    cumulonimbus: {
      name: 'Cumulonimbus',
      height: 'de près du sol jusqu’à 12 000 m ou plus',
      looks: 'D’énormes tours, souvent coiffées d’une enclume plate qui s’étale.',
      means: 'Orages : foudre, fortes pluies, grêle, rafales, parfois des tornades.',
    },
  },
  quizHeading: 'Quiz : quel est ce nuage ?',
  answers: 'Réponses',
  right: (n, m) => `Bravo ! ${n} : ${m}`,
  wrong: (n, m) => `C’est un ${n.toLowerCase()}. ${m}`,
  next: 'Question suivante',
  score: (r, t) => `Score : ${r} sur ${t}`,
  readHeading: 'Lire le ciel',
  read1:
    'Les noms des nuages combinent quelques mots latins : cirrus (boucle de cheveux) pour les nuages hauts et effilochés, cumulus (amas) pour les nuages bourgeonnants, stratus (couche) pour les nappes et nimbus (pluie) pour les nuages de pluie ; alto signifie de l’étage moyen. Observer l’évolution des nuages sur quelques heures en dit plus qu’un simple coup d’œil : des cirrus qui s’épaississent en altostratus annoncent l’arrivée d’un front ; des cumulus qui montent de plus en plus haut vers midi préviennent d’orages.',
  read2: ['Voyez ce qu’annoncent les nuages aujourd’hui avec la ', 'météo', '', '', '.'],
  credit: 'Genres de nuages d’après l’Atlas international des nuages de l’OMM. Les dessins sont de simples croquis, pas à l’échelle.',
  faq: [
    {
      q: 'Quels sont les principaux types de nuages ?',
      a: 'Dix genres, selon leur altitude : les nuages de l’étage supérieur (cirrus, cirrocumulus, cirrostratus), de l’étage moyen (altocumulus, altostratus), de l’étage inférieur (nimbostratus, stratocumulus, stratus, cumulus) et le cumulonimbus, le nuage d’orage, qui s’élève de près du sol jusqu’au sommet de la troposphère. L’OMM range le nimbostratus dans l’étage moyen, mais son épaisse couche de pluie reste le plus souvent basse.',
    },
    {
      q: 'Quels nuages annoncent la pluie ?',
      a: 'Le nimbostratus apporte une pluie ou une neige continue ; le cumulonimbus, des averses, du tonnerre et parfois de la grêle. Des cirrostratus et altostratus qui s’épaississent annoncent souvent de la pluie dans la journée.',
    },
  ],
};

export const CLOUD_TYPES_MESSAGES: Record<Locale, CloudTypesMessages> = { en, es, pt, de, fr };
