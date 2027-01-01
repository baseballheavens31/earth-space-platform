/** Fossils near me (/fossils-near-me and twins). Distances outside English are in kilometres. */
import type { Faq } from '../../lib/faqs';
import type { Locale } from '../locales';

/** lib/deepTime PERIODS names, youngest first. */
export const PERIOD_NAMES = [
  'Quaternary',
  'Neogene',
  'Paleogene',
  'Cretaceous',
  'Jurassic',
  'Triassic',
  'Permian',
  'Carboniferous',
  'Devonian',
  'Silurian',
  'Ordovician',
  'Cambrian',
  'Precambrian',
] as const;
export type PeriodName = (typeof PERIOD_NAMES)[number];
/** Epochs and subperiods that the Paleobiology Database often names. */
type EpochName = 'Holocene' | 'Pleistocene' | 'Pliocene' | 'Miocene' | 'Oligocene' | 'Eocene' | 'Paleocene' | 'Mississippian' | 'Pennsylvanian';

export interface FossilMessages {
  path: string;
  metaTitle: string;
  description: string;
  home: string;
  crumbParent: string;
  crumb: string;
  title: string;
  lede: string;
  loading: string;
  unavailable: string;
  none: (place: string) => string;
  sumHeading: (n: string, over: boolean) => string;
  oldest: (taxon: string, age: string, interval: string | null) => string;
  age: { unknown: string; billion: (n: string) => string; million: (n: string) => string; years: (n: string) => string };
  /** Plain words for the commonest phyla; others keep their Latin name. */
  plain: Record<string, string>;
  periods: Record<PeriodName, { name: string; life: string }>;
  epochs: Record<EpochName, string>;
  /** "Late Cretaceous" and the like, from a translated base name. */
  part: (which: 'Early' | 'Middle' | 'Late', base: string) => string;
  groupsHeading: string;
  agesHeading: string;
  timeHeading: string;
  timeNote: string;
  records: (n: number, s: string) => string;
  nearHeading: string;
  away: (km: number) => string;
  rulesHeading: string;
  rules: { where: string; text: string }[];
  rulesNote: string;
  aboutHeading: string;
  about: string[];
  credit: string;
  faq: Faq[];
}

const en: FossilMessages = {
  path: '/fossils-near-me',
  metaTitle: 'Fossils found near me: what lived here and when',
  description:
    'Fossils recorded within about 35 miles of you in the Paleobiology Database: the kinds of life, their ages and the nearest finds.',
  home: 'Home',
  crumbParent: 'Rocks under me',
  crumb: 'Fossils near me',
  title: 'Fossils found near me',
  lede: 'Fossils scientists have found and recorded within about 35 miles of you, from the Paleobiology Database: what kinds of life, how old, and the nearest finds.',
  loading: 'Searching fossil records…',
  unavailable: 'Fossil records are unavailable',
  none: (p) => `No fossils are recorded within about 35 miles of ${p}. That usually means no one has published finds here, not that there are none.`,
  sumHeading: (n, o) => `${o ? 'Over 2,000' : n} fossil records within about 35 miles`,
  oldest: (t, a, i) => `The oldest: ${t}, ${a}${i ? ` (${i})` : ''}.`,
  age: {
    unknown: 'of unknown age',
    billion: (n) => `about ${n} billion years old`,
    million: (n) => `about ${n} million years old`,
    years: (n) => `about ${n} years old`,
  },
  plain: {
    Mollusca: 'molluscs (clams, snails, ammonites)',
    Brachiopoda: 'brachiopods (lamp shells)',
    Arthropoda: 'arthropods (trilobites, crabs, insects)',
    Chordata: 'vertebrates (fish, reptiles, mammals)',
    Echinodermata: 'echinoderms (crinoids, sea urchins)',
    Cnidaria: 'corals and relatives',
    Bryozoa: 'bryozoans (moss animals)',
    Foraminifera: 'forams (tiny shelled plankton)',
    Tracheophyta: 'land plants',
    Porifera: 'sponges',
  },
  periods: {
    Quaternary: { name: 'Quaternary', life: 'Ice ages; mammoths, then modern humans.' },
    Neogene: { name: 'Neogene', life: 'Grasslands spread; early apes and the first human relatives.' },
    Paleogene: { name: 'Paleogene', life: 'Mammals and birds fill the world the dinosaurs left; the first whales.' },
    Cretaceous: { name: 'Cretaceous', life: 'Warm shallow seas over the continents; dinosaurs, ammonites and the first flowering plants.' },
    Jurassic: { name: 'Jurassic', life: 'Giant long-necked dinosaurs, the first birds, marine reptiles in the seas.' },
    Triassic: { name: 'Triassic', life: 'Life recovers from the great extinction; the first dinosaurs and mammals.' },
    Permian: { name: 'Permian', life: 'One supercontinent, Pangaea; ended in the largest mass extinction.' },
    Carboniferous: { name: 'Carboniferous', life: 'Swamp forests that became coal; giant insects; the first reptiles.' },
    Devonian: { name: 'Devonian', life: 'The age of fishes; the first forests and four-legged animals.' },
    Silurian: { name: 'Silurian', life: 'Reefs spread; the first plants and animals on land.' },
    Ordovician: { name: 'Ordovician', life: 'Seas full of trilobites, brachiopods and the first reefs.' },
    Cambrian: { name: 'Cambrian', life: 'Animals with shells and skeletons appear in an evolutionary burst.' },
    Precambrian: { name: 'Precambrian', life: 'Almost all life is microbial; soft-bodied animals only at the very end.' },
  },
  epochs: {
    Holocene: 'Holocene',
    Pleistocene: 'Pleistocene',
    Pliocene: 'Pliocene',
    Miocene: 'Miocene',
    Oligocene: 'Oligocene',
    Eocene: 'Eocene',
    Paleocene: 'Paleocene',
    Mississippian: 'Mississippian',
    Pennsylvanian: 'Pennsylvanian',
  },
  part: (w, b) => `${w} ${b}`,
  groupsHeading: 'What lived here',
  agesHeading: 'From which ages',
  timeHeading: 'Through time: what the world was like',
  timeNote: 'Records by geologic period, youngest at the top.',
  records: (n, s) => `${s} ${n === 1 ? 'record' : 'records'}`,
  nearHeading: 'Nearest finds',
  away: (km) => `${Math.round(km * 0.621371)} miles away`,
  rulesHeading: 'Can I collect fossils? The rules in the US',
  rules: [
    { where: 'National parks and monuments:', text: 'no collecting at all; look, photograph and leave them.' },
    {
      where: 'Bureau of Land Management land and national forests:',
      text: 'you may usually pick up a reasonable amount of common invertebrate fossils (shells, trilobites) and plant fossils for your own collection without a permit. Bones, teeth and other vertebrate fossils need a research permit.',
    },
    { where: 'State parks and state land:', text: 'rules differ by state, and many ban collecting.' },
    { where: 'Private land:', text: 'only with the owner’s permission; fossils belong to the landowner.' },
  ],
  rulesNote: 'Federal rules come from the Paleontological Resources Preservation Act of 2009. Outside the US, ask the local geological survey or landowner.',
  aboutHeading: 'About these records',
  about: [
    'Each record is a fossil reported in a scientific paper and entered by researchers. Many come from road cuts, quarries and stream banks rather than places you can visit, and collecting is restricted on most public land, so check the rules before you dig. Exact sites are often rounded to protect them.',
    'See the rock layers they come from on [rocks under me](/rocks-under-me), and where they sit in Earth’s history on the [cosmic timeline](/cosmic-timeline).',
  ],
  credit: 'Data: the Paleobiology Database (CC BY 4.0), occurrences within ±0.5° of latitude and longitude.',
  faq: [],
};

const es: FossilMessages = {
  path: '/es/fosiles-cerca-de-mi',
  metaTitle: 'Fósiles cerca de mí: qué vivió aquí y cuándo',
  description:
    'Los fósiles registrados a unos 55 km de ti en la Paleobiology Database: qué formas de vida había, de qué época son y los hallazgos más cercanos.',
  home: 'Inicio',
  crumbParent: 'Rocas bajo mis pies',
  crumb: 'Fósiles cerca de mí',
  title: 'Fósiles encontrados cerca de mí',
  lede: 'Los fósiles que los científicos han encontrado y registrado a unos 55 km de ti, según la Paleobiology Database: qué formas de vida, de qué edad y los hallazgos más cercanos.',
  loading: 'Buscando registros de fósiles…',
  unavailable: 'Los registros de fósiles no están disponibles',
  none: (p) =>
    `No hay fósiles registrados a unos 55 km de ${p}. Normalmente significa que nadie ha publicado hallazgos aquí, no que no los haya.`,
  sumHeading: (n, o) => `${o ? 'Más de 2000' : n} registros de fósiles a unos 55 km`,
  oldest: (t, a, i) => `El más antiguo: ${t}, ${a}${i ? ` (${i})` : ''}.`,
  age: {
    unknown: 'de edad desconocida',
    billion: (n) => `de unos ${n} mil millones de años`,
    million: (n) => `de unos ${n} millones de años`,
    years: (n) => `de unos ${n} años`,
  },
  plain: {
    Mollusca: 'moluscos (almejas, caracoles, amonites)',
    Brachiopoda: 'braquiópodos',
    Arthropoda: 'artrópodos (trilobites, cangrejos, insectos)',
    Chordata: 'vertebrados (peces, reptiles, mamíferos)',
    Echinodermata: 'equinodermos (crinoideos, erizos de mar)',
    Cnidaria: 'corales y parientes',
    Bryozoa: 'briozoos',
    Foraminifera: 'foraminíferos (diminuto plancton con concha)',
    Tracheophyta: 'plantas terrestres',
    Porifera: 'esponjas',
  },
  periods: {
    Quaternary: { name: 'Cuaternario', life: 'Glaciaciones; mamuts y, después, los humanos modernos.' },
    Neogene: { name: 'Neógeno', life: 'Se extienden las praderas; primeros simios y primeros parientes de los humanos.' },
    Paleogene: { name: 'Paleógeno', life: 'Mamíferos y aves ocupan el mundo que dejaron los dinosaurios; las primeras ballenas.' },
    Cretaceous: { name: 'Cretácico', life: 'Mares cálidos y poco profundos sobre los continentes; dinosaurios, amonites y las primeras plantas con flor.' },
    Jurassic: { name: 'Jurásico', life: 'Dinosaurios gigantes de cuello largo, las primeras aves, reptiles marinos en los mares.' },
    Triassic: { name: 'Triásico', life: 'La vida se recupera de la gran extinción; los primeros dinosaurios y mamíferos.' },
    Permian: { name: 'Pérmico', life: 'Un solo supercontinente, Pangea; terminó con la mayor extinción masiva.' },
    Carboniferous: { name: 'Carbonífero', life: 'Bosques pantanosos que se convirtieron en carbón; insectos gigantes; los primeros reptiles.' },
    Devonian: { name: 'Devónico', life: 'La edad de los peces; los primeros bosques y animales de cuatro patas.' },
    Silurian: { name: 'Silúrico', life: 'Se extienden los arrecifes; las primeras plantas y animales en tierra firme.' },
    Ordovician: { name: 'Ordovícico', life: 'Mares llenos de trilobites, braquiópodos y los primeros arrecifes.' },
    Cambrian: { name: 'Cámbrico', life: 'Aparecen animales con concha y esqueleto en una explosión evolutiva.' },
    Precambrian: { name: 'Precámbrico', life: 'Casi toda la vida es microbiana; animales de cuerpo blando solo al final.' },
  },
  epochs: {
    Holocene: 'Holoceno',
    Pleistocene: 'Pleistoceno',
    Pliocene: 'Plioceno',
    Miocene: 'Mioceno',
    Oligocene: 'Oligoceno',
    Eocene: 'Eoceno',
    Paleocene: 'Paleoceno',
    Mississippian: 'Misisípico',
    Pennsylvanian: 'Pensilvánico',
  },
  part: (w, b) => `${b} ${w === 'Early' ? 'Inferior' : w === 'Middle' ? 'Medio' : 'Superior'}`,
  groupsHeading: 'Qué vivió aquí',
  agesHeading: 'De qué épocas',
  timeHeading: 'A través del tiempo: cómo era el mundo',
  timeNote: 'Registros por periodo geológico, los más recientes arriba.',
  records: (n, s) => `${s} ${n === 1 ? 'registro' : 'registros'}`,
  nearHeading: 'Los hallazgos más cercanos',
  away: (km) => `a ${Math.round(km)} km`,
  rulesHeading: '¿Puedo recoger fósiles? Las normas en EE. UU.',
  rules: [
    { where: 'Parques y monumentos nacionales:', text: 'prohibido recoger nada; mira, fotografía y déjalos donde están.' },
    {
      where: 'Tierras de la Bureau of Land Management y bosques nacionales:',
      text: 'normalmente puedes recoger sin permiso una cantidad razonable de fósiles comunes de invertebrados (conchas, trilobites) y de plantas para tu colección personal. Los huesos, dientes y otros fósiles de vertebrados necesitan un permiso de investigación.',
    },
    { where: 'Parques y terrenos estatales:', text: 'las normas cambian según el estado, y muchos prohíben recoger fósiles.' },
    { where: 'Terrenos privados:', text: 'solo con permiso del propietario; los fósiles pertenecen al dueño del terreno.' },
  ],
  rulesNote:
    'Las normas federales vienen de la Paleontological Resources Preservation Act de 2009. Fuera de EE. UU., consulta al servicio geológico local o al propietario del terreno.',
  aboutHeading: 'Sobre estos registros',
  about: [
    'Cada registro es un fósil descrito en un artículo científico e introducido por investigadores. Muchos proceden de taludes de carreteras, canteras y orillas de arroyos, no de lugares que se puedan visitar, y la recogida está restringida en la mayoría de los terrenos públicos, así que consulta las normas antes de excavar. La ubicación exacta suele redondearse para proteger los yacimientos.',
    'Mira las capas de roca de las que proceden en [rocas bajo mis pies](/rocks-under-me), y su lugar en la historia de la Tierra en la [línea del tiempo cósmica](/cosmic-timeline).',
  ],
  credit: 'Datos: Paleobiology Database (CC BY 4.0), hallazgos a ±0,5° de latitud y longitud.',
  faq: [
    {
      q: '¿Dónde puedo encontrar fósiles cerca de mí?',
      a: 'La lista muestra los fósiles registrados cerca de tu ubicación en la Paleobiology Database, con las rocas de las que proceden. Las rocas sedimentarias, como la caliza y la lutita, son donde se encuentra la mayoría de los fósiles. Las normas de recogida varían: a menudo está prohibida en parques y en terrenos privados hace falta permiso del propietario.',
    },
    {
      q: '¿Qué antigüedad tienen los fósiles?',
      a: 'La mayoría de los fósiles que se pueden encontrar son de los últimos 540 millones de años, desde que se hicieron comunes los animales con concha y huesos. Los indicios de vida más antiguos tienen unos 3500 millones de años.',
    },
    {
      q: '¿Es legal recoger fósiles?',
      a: 'En EE. UU. depende de quién sea el dueño del terreno. Está prohibido en los parques nacionales. En tierras de la Bureau of Land Management y en bosques nacionales se suele poder llevar una cantidad razonable de conchas comunes y fósiles de plantas para uno mismo, pero los huesos y dientes requieren permiso. En terrenos privados hace falta permiso del propietario.',
    },
  ],
};

const pt: FossilMessages = {
  path: '/pt/fosseis-perto-de-mim',
  metaTitle: 'Fósseis perto de mim: o que viveu aqui e quando',
  description:
    'Os fósseis registrados a cerca de 55 km de você na Paleobiology Database: que formas de vida havia, de que idade são e os achados mais próximos.',
  home: 'Início',
  crumbParent: 'Rochas sob meus pés',
  crumb: 'Fósseis perto de mim',
  title: 'Fósseis encontrados perto de mim',
  lede: 'Os fósseis que cientistas encontraram e registraram a cerca de 55 km de você, segundo a Paleobiology Database: que formas de vida, de que idade e os achados mais próximos.',
  loading: 'Procurando registros de fósseis…',
  unavailable: 'Os registros de fósseis estão indisponíveis',
  none: (p) =>
    `Não há fósseis registrados a cerca de 55 km deste local: ${p}. Em geral isso quer dizer que ninguém publicou achados aqui, não que eles não existam.`,
  sumHeading: (n, o) => `${o ? 'Mais de 2.000' : n} registros de fósseis a cerca de 55 km`,
  oldest: (t, a, i) => `O mais antigo: ${t}, ${a}${i ? ` (${i})` : ''}.`,
  age: {
    unknown: 'de idade desconhecida',
    billion: (n) => `com cerca de ${n} ${Number(n.replace(',', '.')) < 2 ? 'bilhão' : 'bilhões'} de anos`,
    million: (n) => `com cerca de ${n} milhões de anos`,
    years: (n) => `com cerca de ${n} anos`,
  },
  plain: {
    Mollusca: 'moluscos (mariscos, caramujos, amonites)',
    Brachiopoda: 'braquiópodes',
    Arthropoda: 'artrópodes (trilobitas, caranguejos, insetos)',
    Chordata: 'vertebrados (peixes, répteis, mamíferos)',
    Echinodermata: 'equinodermos (crinoides, ouriços-do-mar)',
    Cnidaria: 'corais e parentes',
    Bryozoa: 'briozoários',
    Foraminifera: 'foraminíferos (minúsculo plâncton com concha)',
    Tracheophyta: 'plantas terrestres',
    Porifera: 'esponjas',
  },
  periods: {
    Quaternary: { name: 'Quaternário', life: 'Eras glaciais; mamutes e, depois, os humanos modernos.' },
    Neogene: { name: 'Neógeno', life: 'Os campos se espalham; primeiros macacos antropoides e primeiros parentes humanos.' },
    Paleogene: { name: 'Paleógeno', life: 'Mamíferos e aves ocupam o mundo que os dinossauros deixaram; as primeiras baleias.' },
    Cretaceous: { name: 'Cretáceo', life: 'Mares rasos e quentes sobre os continentes; dinossauros, amonites e as primeiras plantas com flores.' },
    Jurassic: { name: 'Jurássico', life: 'Dinossauros gigantes de pescoço longo, as primeiras aves, répteis marinhos nos mares.' },
    Triassic: { name: 'Triássico', life: 'A vida se recupera da grande extinção; os primeiros dinossauros e mamíferos.' },
    Permian: { name: 'Permiano', life: 'Um único supercontinente, a Pangeia; terminou na maior extinção em massa.' },
    Carboniferous: { name: 'Carbonífero', life: 'Florestas pantanosas que viraram carvão; insetos gigantes; os primeiros répteis.' },
    Devonian: { name: 'Devoniano', life: 'A era dos peixes; as primeiras florestas e os primeiros animais de quatro patas.' },
    Silurian: { name: 'Siluriano', life: 'Os recifes se espalham; as primeiras plantas e animais em terra firme.' },
    Ordovician: { name: 'Ordoviciano', life: 'Mares cheios de trilobitas, braquiópodes e os primeiros recifes.' },
    Cambrian: { name: 'Cambriano', life: 'Animais com concha e esqueleto surgem numa explosão evolutiva.' },
    Precambrian: { name: 'Pré-Cambriano', life: 'Quase toda a vida é microbiana; animais de corpo mole só no finalzinho.' },
  },
  epochs: {
    Holocene: 'Holoceno',
    Pleistocene: 'Pleistoceno',
    Pliocene: 'Plioceno',
    Miocene: 'Mioceno',
    Oligocene: 'Oligoceno',
    Eocene: 'Eoceno',
    Paleocene: 'Paleoceno',
    Mississippian: 'Mississippiano',
    Pennsylvanian: 'Pensilvaniano',
  },
  part: (w, b) => `${b} ${w === 'Early' ? 'Inferior' : w === 'Middle' ? 'Médio' : 'Superior'}`,
  groupsHeading: 'O que viveu aqui',
  agesHeading: 'De que épocas',
  timeHeading: 'Ao longo do tempo: como era o mundo',
  timeNote: 'Registros por período geológico, os mais recentes no alto.',
  records: (n, s) => `${s} ${n === 1 ? 'registro' : 'registros'}`,
  nearHeading: 'Os achados mais próximos',
  away: (km) => `a ${Math.round(km)} km`,
  rulesHeading: 'Posso coletar fósseis? As regras nos EUA',
  rules: [
    { where: 'Parques e monumentos nacionais:', text: 'proibido coletar qualquer coisa; olhe, fotografe e deixe onde está.' },
    {
      where: 'Terras do Bureau of Land Management e florestas nacionais:',
      text: 'em geral você pode pegar sem licença uma quantidade razoável de fósseis comuns de invertebrados (conchas, trilobitas) e de plantas para a sua coleção. Ossos, dentes e outros fósseis de vertebrados exigem licença de pesquisa.',
    },
    { where: 'Parques e terras estaduais:', text: 'as regras mudam de estado para estado, e muitos proíbem a coleta.' },
    { where: 'Terras particulares:', text: 'só com permissão do dono; os fósseis pertencem ao proprietário do terreno.' },
  ],
  rulesNote:
    'As regras federais vêm da Paleontological Resources Preservation Act, de 2009. Fora dos EUA, consulte o serviço geológico local ou o dono do terreno.',
  aboutHeading: 'Sobre estes registros',
  about: [
    'Cada registro é um fóssil descrito num artigo científico e cadastrado por pesquisadores. Muitos vêm de cortes de estrada, pedreiras e barrancos de rios, e não de lugares que dá para visitar, e a coleta é restrita na maior parte das terras públicas, então confira as regras antes de cavar. Os locais exatos costumam ser arredondados para protegê-los.',
    'Veja as camadas de rocha de onde eles vêm em [rochas sob meus pés](/rocks-under-me), e o lugar deles na história da Terra na [linha do tempo cósmica](/cosmic-timeline).',
  ],
  credit: 'Dados: Paleobiology Database (CC BY 4.0), ocorrências a ±0,5° de latitude e longitude.',
  faq: [
    {
      q: 'Onde posso encontrar fósseis perto de mim?',
      a: 'A lista mostra os fósseis registrados perto do seu local na Paleobiology Database, com as rochas de onde vieram. Rochas sedimentares, como calcário e folhelho, são onde fica a maioria dos fósseis. As regras de coleta variam: muitas vezes ela é proibida em parques, e em terras particulares é preciso permissão do dono.',
    },
    {
      q: 'Qual é a idade dos fósseis?',
      a: 'A maioria dos fósseis que dá para encontrar é dos últimos 540 milhões de anos, desde que animais com concha e ossos ficaram comuns. Os sinais de vida mais antigos têm cerca de 3,5 bilhões de anos.',
    },
    {
      q: 'É permitido coletar fósseis?',
      a: 'Nos EUA, depende de quem é o dono da terra. A coleta é proibida nos parques nacionais. Em terras do Bureau of Land Management e em florestas nacionais, em geral é possível levar uma quantidade razoável de conchas comuns e fósseis de plantas para si, mas ossos e dentes exigem licença. Em terras particulares é preciso permissão do dono.',
    },
  ],
};

const de: FossilMessages = {
  path: '/de/fossilien-in-der-naehe',
  metaTitle: 'Fossilien in meiner Nähe: was hier lebte und wann',
  description:
    'Fossilien, die im Umkreis von etwa 55 km in der Paleobiology Database verzeichnet sind: welche Lebewesen, wie alt und die nächstgelegenen Funde.',
  home: 'Startseite',
  crumbParent: 'Gestein unter mir',
  crumb: 'Fossilien in der Nähe',
  title: 'Fossilien in meiner Nähe',
  lede: 'Fossilien, die Wissenschaftler im Umkreis von etwa 55 km gefunden und verzeichnet haben, aus der Paleobiology Database: welche Lebewesen, wie alt und die nächstgelegenen Funde.',
  loading: 'Fossilfunde werden gesucht …',
  unavailable: 'Die Fossilfunde sind nicht verfügbar',
  none: (p) =>
    `Im Umkreis von etwa 55 km um ${p} sind keine Fossilien verzeichnet. Meist heißt das, dass hier niemand Funde veröffentlicht hat, nicht, dass es keine gibt.`,
  sumHeading: (n, o) => `${o ? 'Über 2000' : n} Fossilfunde im Umkreis von etwa 55 km`,
  oldest: (t, a, i) => `Der älteste: ${t}, ${a}${i ? ` (${i})` : ''}.`,
  age: {
    unknown: 'unbekannten Alters',
    billion: (n) => `etwa ${n} Milliarden Jahre alt`,
    million: (n) => `etwa ${n} Millionen Jahre alt`,
    years: (n) => `etwa ${n} Jahre alt`,
  },
  plain: {
    Mollusca: 'Weichtiere (Muscheln, Schnecken, Ammoniten)',
    Brachiopoda: 'Armfüßer',
    Arthropoda: 'Gliederfüßer (Trilobiten, Krebse, Insekten)',
    Chordata: 'Wirbeltiere (Fische, Reptilien, Säugetiere)',
    Echinodermata: 'Stachelhäuter (Seelilien, Seeigel)',
    Cnidaria: 'Korallen und Verwandte',
    Bryozoa: 'Moostierchen',
    Foraminifera: 'Foraminiferen (winziges Schalenplankton)',
    Tracheophyta: 'Landpflanzen',
    Porifera: 'Schwämme',
  },
  periods: {
    Quaternary: { name: 'Quartär', life: 'Eiszeiten; Mammuts, dann der moderne Mensch.' },
    Neogene: { name: 'Neogen', life: 'Graslandschaften breiten sich aus; frühe Menschenaffen und die ersten Verwandten des Menschen.' },
    Paleogene: { name: 'Paläogen', life: 'Säugetiere und Vögel besiedeln die Welt, die die Dinosaurier hinterlassen haben; die ersten Wale.' },
    Cretaceous: { name: 'Kreide', life: 'Warme Flachmeere über den Kontinenten; Dinosaurier, Ammoniten und die ersten Blütenpflanzen.' },
    Jurassic: { name: 'Jura', life: 'Riesige langhalsige Dinosaurier, die ersten Vögel, Meeresreptilien in den Ozeanen.' },
    Triassic: { name: 'Trias', life: 'Das Leben erholt sich vom großen Artensterben; die ersten Dinosaurier und Säugetiere.' },
    Permian: { name: 'Perm', life: 'Ein einziger Superkontinent, Pangaea; endete mit dem größten Massenaussterben.' },
    Carboniferous: { name: 'Karbon', life: 'Sumpfwälder, aus denen Kohle wurde; Rieseninsekten; die ersten Reptilien.' },
    Devonian: { name: 'Devon', life: 'Das Zeitalter der Fische; die ersten Wälder und Vierbeiner.' },
    Silurian: { name: 'Silur', life: 'Riffe breiten sich aus; die ersten Pflanzen und Tiere an Land.' },
    Ordovician: { name: 'Ordovizium', life: 'Meere voller Trilobiten, Armfüßer und die ersten Riffe.' },
    Cambrian: { name: 'Kambrium', life: 'Tiere mit Schalen und Skeletten erscheinen in einer Explosion der Evolution.' },
    Precambrian: { name: 'Präkambrium', life: 'Fast alles Leben ist mikrobiell; Weichtiere ohne Schale erst ganz am Ende.' },
  },
  epochs: {
    Holocene: 'Holozän',
    Pleistocene: 'Pleistozän',
    Pliocene: 'Pliozän',
    Miocene: 'Miozän',
    Oligocene: 'Oligozän',
    Eocene: 'Eozän',
    Paleocene: 'Paläozän',
    Mississippian: 'Mississippium',
    Pennsylvanian: 'Pennsylvanium',
  },
  part: (w, b) => `${w === 'Early' ? 'Früh' : w === 'Middle' ? 'Mittel' : 'Spät'}${b.charAt(0).toLowerCase()}${b.slice(1)}`,
  groupsHeading: 'Was hier lebte',
  agesHeading: 'Aus welchen Zeitaltern',
  timeHeading: 'Durch die Zeit: wie die Welt damals aussah',
  timeNote: 'Funde nach Erdzeitalter, die jüngsten oben.',
  records: (n, s) => `${s} ${n === 1 ? 'Fund' : 'Funde'}`,
  nearHeading: 'Die nächsten Funde',
  away: (km) => `${Math.round(km)} km entfernt`,
  rulesHeading: 'Darf ich Fossilien sammeln? Die Regeln in den USA',
  rules: [
    { where: 'Nationalparks und Nationalmonumente:', text: 'Sammeln ist ganz verboten; anschauen, fotografieren und liegen lassen.' },
    {
      where: 'Land des Bureau of Land Management und Nationalforste:',
      text: 'Meist dürfen Sie ohne Genehmigung eine vernünftige Menge häufiger Fossilien wirbelloser Tiere (Muscheln, Trilobiten) und Pflanzenfossilien für die eigene Sammlung aufheben. Für Knochen, Zähne und andere Wirbeltierfossilien braucht es eine Forschungsgenehmigung.',
    },
    { where: 'Staatsparks und Land der Bundesstaaten:', text: 'Die Regeln sind je nach Bundesstaat verschieden, viele verbieten das Sammeln.' },
    { where: 'Privatgrund:', text: 'Nur mit Erlaubnis des Eigentümers; die Fossilien gehören dem Grundbesitzer.' },
  ],
  rulesNote:
    'Die Bundesregeln stammen aus dem Paleontological Resources Preservation Act von 2009. Außerhalb der USA fragen Sie den örtlichen geologischen Dienst oder den Grundbesitzer.',
  aboutHeading: 'Über diese Funde',
  about: [
    'Jeder Eintrag ist ein Fossil, das in einer wissenschaftlichen Arbeit beschrieben und von Forschenden erfasst wurde. Viele stammen aus Straßenanschnitten, Steinbrüchen und Bachufern statt von Orten, die man besuchen kann, und auf den meisten öffentlichen Flächen ist das Sammeln eingeschränkt; prüfen Sie also die Regeln, bevor Sie graben. Genaue Fundorte werden oft gerundet, um sie zu schützen.',
    'Die Gesteinsschichten, aus denen sie stammen, zeigt [Gestein unter mir](/rocks-under-me), ihren Platz in der Erdgeschichte die [kosmische Zeitleiste](/cosmic-timeline).',
  ],
  credit: 'Daten: Paleobiology Database (CC BY 4.0), Funde innerhalb von ±0,5° Breite und Länge.',
  faq: [
    {
      q: 'Wo finde ich Fossilien in meiner Nähe?',
      a: 'Die Liste zeigt die Fossilien, die in der Paleobiology Database in der Nähe Ihres Ortes verzeichnet sind, mit den Gesteinen, aus denen sie stammen. Die meisten Fossilien findet man in Sedimentgesteinen wie Kalkstein und Schiefer. Die Sammelregeln sind verschieden: In Parks ist es oft verboten, auf Privatgrund braucht es die Erlaubnis des Eigentümers.',
    },
    {
      q: 'Wie alt sind Fossilien?',
      a: 'Die meisten Fossilien, die man finden kann, stammen aus den letzten 540 Millionen Jahren, seit Tiere mit Schalen und Knochen häufig wurden. Die ältesten Lebensspuren sind etwa 3,5 Milliarden Jahre alt.',
    },
    {
      q: 'Ist das Sammeln von Fossilien erlaubt?',
      a: 'In den USA hängt es davon ab, wem das Land gehört. In Nationalparks ist das Sammeln verboten. Auf Land des Bureau of Land Management und in Nationalforsten dürfen Sie meist eine vernünftige Menge häufiger Muscheln und Pflanzenfossilien für sich mitnehmen, für Knochen und Zähne braucht es eine Genehmigung. Auf Privatgrund brauchen Sie die Erlaubnis des Eigentümers.',
    },
  ],
};

const fr: FossilMessages = {
  path: '/fr/fossiles-pres-de-chez-moi',
  metaTitle: 'Fossiles près de chez moi : ce qui vivait ici et quand',
  description:
    'Les fossiles recensés à environ 55 km de chez vous dans la Paleobiology Database : quelles formes de vie, de quel âge et les découvertes les plus proches.',
  home: 'Accueil',
  crumbParent: 'Les roches sous mes pieds',
  crumb: 'Fossiles près de chez moi',
  title: 'Fossiles trouvés près de chez moi',
  lede: 'Les fossiles que des scientifiques ont trouvés et recensés à environ 55 km de chez vous, d’après la Paleobiology Database : quelles formes de vie, de quel âge et les découvertes les plus proches.',
  loading: 'Recherche des fossiles recensés…',
  unavailable: 'Les fossiles recensés sont indisponibles',
  none: (p) =>
    `Aucun fossile n’est recensé à environ 55 km de ${p}. Cela veut en général dire que personne n’a publié de découverte ici, pas qu’il n’y en a pas.`,
  sumHeading: (n, o) => `${o ? 'Plus de 2 000' : n} fossiles recensés à environ 55 km`,
  oldest: (t, a, i) => `Le plus ancien : ${t}, ${a}${i ? ` (${i})` : ''}.`,
  age: {
    unknown: 'd’âge inconnu',
    billion: (n) => `vieux d’environ ${n} ${Number(n.replace(',', '.')) < 2 ? 'milliard' : 'milliards'} d’années`,
    million: (n) => `vieux d’environ ${n} millions d’années`,
    years: (n) => `vieux d’environ ${n} ans`,
  },
  plain: {
    Mollusca: 'mollusques (palourdes, escargots, ammonites)',
    Brachiopoda: 'brachiopodes',
    Arthropoda: 'arthropodes (trilobites, crabes, insectes)',
    Chordata: 'vertébrés (poissons, reptiles, mammifères)',
    Echinodermata: 'échinodermes (crinoïdes, oursins)',
    Cnidaria: 'coraux et apparentés',
    Bryozoa: 'bryozoaires',
    Foraminifera: 'foraminifères (minuscule plancton à coquille)',
    Tracheophyta: 'plantes terrestres',
    Porifera: 'éponges',
  },
  periods: {
    Quaternary: { name: 'Quaternaire', life: 'Glaciations ; mammouths, puis humains modernes.' },
    Neogene: { name: 'Néogène', life: 'Les prairies s’étendent ; premiers grands singes et premiers parents de l’humain.' },
    Paleogene: { name: 'Paléogène', life: 'Mammifères et oiseaux occupent le monde laissé par les dinosaures ; les premières baleines.' },
    Cretaceous: { name: 'Crétacé', life: 'Mers chaudes et peu profondes sur les continents ; dinosaures, ammonites et premières plantes à fleurs.' },
    Jurassic: { name: 'Jurassique', life: 'Dinosaures géants au long cou, premiers oiseaux, reptiles marins dans les mers.' },
    Triassic: { name: 'Trias', life: 'La vie se remet de la grande extinction ; premiers dinosaures et premiers mammifères.' },
    Permian: { name: 'Permien', life: 'Un seul supercontinent, la Pangée ; s’acheva sur la plus grande extinction de masse.' },
    Carboniferous: { name: 'Carbonifère', life: 'Forêts marécageuses devenues charbon ; insectes géants ; premiers reptiles.' },
    Devonian: { name: 'Dévonien', life: 'L’âge des poissons ; premières forêts et premiers animaux à quatre pattes.' },
    Silurian: { name: 'Silurien', life: 'Les récifs s’étendent ; premières plantes et premiers animaux sur la terre ferme.' },
    Ordovician: { name: 'Ordovicien', life: 'Mers pleines de trilobites, de brachiopodes et des premiers récifs.' },
    Cambrian: { name: 'Cambrien', life: 'Des animaux à coquille et à squelette apparaissent lors d’une explosion de l’évolution.' },
    Precambrian: { name: 'Précambrien', life: 'Presque toute la vie est microbienne ; des animaux au corps mou seulement à la toute fin.' },
  },
  epochs: {
    Holocene: 'Holocène',
    Pleistocene: 'Pléistocène',
    Pliocene: 'Pliocène',
    Miocene: 'Miocène',
    Oligocene: 'Oligocène',
    Eocene: 'Éocène',
    Paleocene: 'Paléocène',
    Mississippian: 'Mississippien',
    Pennsylvanian: 'Pennsylvanien',
  },
  part: (w, b) => `${b} ${w === 'Early' ? 'inférieur' : w === 'Middle' ? 'moyen' : 'supérieur'}`,
  groupsHeading: 'Ce qui vivait ici',
  agesHeading: 'De quelles époques',
  timeHeading: 'À travers le temps : à quoi ressemblait le monde',
  timeNote: 'Fossiles par période géologique, les plus récents en haut.',
  records: (n, s) => `${s} ${n <= 1 ? 'fossile' : 'fossiles'}`,
  nearHeading: 'Les découvertes les plus proches',
  away: (km) => `à ${Math.round(km)} km`,
  rulesHeading: 'Puis-je ramasser des fossiles ? Les règles aux États-Unis',
  rules: [
    { where: 'Parcs et monuments nationaux :', text: 'aucun ramassage ; regardez, photographiez et laissez-les sur place.' },
    {
      where: 'Terres du Bureau of Land Management et forêts nationales :',
      text: 'vous pouvez en général ramasser sans permis une quantité raisonnable de fossiles courants d’invertébrés (coquillages, trilobites) et de plantes pour votre collection. Les os, les dents et les autres fossiles de vertébrés demandent un permis de recherche.',
    },
    { where: 'Parcs et terrains des États :', text: 'les règles varient selon l’État, et beaucoup interdisent le ramassage.' },
    { where: 'Terrains privés :', text: 'seulement avec l’accord du propriétaire ; les fossiles appartiennent au propriétaire du terrain.' },
  ],
  rulesNote:
    'Les règles fédérales viennent du Paleontological Resources Preservation Act de 2009. Hors des États-Unis, renseignez-vous auprès du service géologique local ou du propriétaire.',
  aboutHeading: 'À propos de ces fossiles',
  about: [
    'Chaque entrée est un fossile décrit dans un article scientifique et saisi par des chercheurs. Beaucoup proviennent de talus routiers, de carrières et de berges plutôt que de lieux que l’on peut visiter, et le ramassage est restreint sur la plupart des terrains publics : vérifiez les règles avant de creuser. Les emplacements exacts sont souvent arrondis pour protéger les gisements.',
    'Voyez les couches de roche d’où ils viennent sur [les roches sous mes pieds](/rocks-under-me), et leur place dans l’histoire de la Terre sur la [frise chronologique cosmique](/cosmic-timeline).',
  ],
  credit: 'Données : Paleobiology Database (CC BY 4.0), occurrences à ±0,5° de latitude et de longitude.',
  faq: [
    {
      q: 'Où trouver des fossiles près de chez moi ?',
      a: 'La liste montre les fossiles recensés près de chez vous dans la Paleobiology Database, avec les roches d’où ils viennent. La plupart des fossiles se trouvent dans des roches sédimentaires comme le calcaire et le schiste argileux. Les règles de ramassage varient : c’est souvent interdit dans les parcs, et il faut l’accord du propriétaire sur un terrain privé.',
    },
    {
      q: 'Quel âge ont les fossiles ?',
      a: 'La plupart des fossiles que l’on peut trouver datent des 540 derniers millions d’années, depuis que les animaux à coquille et à os sont devenus courants. Les plus anciennes traces de vie ont environ 3,5 milliards d’années.',
    },
    {
      q: 'A-t-on le droit de ramasser des fossiles ?',
      a: 'Aux États-Unis, cela dépend du propriétaire du terrain. C’est interdit dans les parcs nationaux. Sur les terres du Bureau of Land Management et dans les forêts nationales, on peut en général emporter une quantité raisonnable de coquillages courants et de fossiles de plantes pour soi, mais les os et les dents demandent un permis. Sur un terrain privé, il faut l’accord du propriétaire.',
    },
  ],
};

export const FOSSIL_MESSAGES: Record<Locale, FossilMessages> = { en, es, pt, de, fr };
