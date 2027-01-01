/** Space junk (/space-junk and twins). Numbers come in already formatted. Keeps the order of ESA_SIZES, LIFETIMES and BREAKUPS in lib/spaceJunk. */
import type { Locale } from '../locales';

export interface SpaceJunkMessages {
  path: string;
  metaTitle: string;
  description: string;
  home: string;
  parent: string | null;
  crumb: string;
  title: string;
  lede: string;
  loading: string;
  unavailable: string;
  parts: { working: string; dead: string; rocket: string; debris: string; unknown: string };
  sumHeading: (n: string) => string;
  sum: (working: string, pct: string, decayed: string, beyond: string) => string;
  mixHeading: string;
  orbitHeading: string;
  orbits: { leo: string; meo: string; geo: string; heo: string };
  ownHeading: string;
  owners: Record<string, string>;
  ownNote: string;
  sizeHeading: string;
  size: (perTracked: string | null) => string;
  tableRegion: string;
  tableCaption: string;
  cols: { size: string; count: string; meaning: string };
  sizes: { size: string; note: string }[];
  million: (n: string) => string;
  esaNote: (date: string, tonnes: string, breakups: string) => string;
  lifeHeading: string;
  lifeIntro: string;
  lifetimes: { height: string; stays: string }[];
  lifeNote: string;
  breakHeading: string;
  breakups: { what: string; pieces: string }[];
  leaving: (what: string, pieces: string) => string;
  breakNote: string;
  whyHeading: string;
  why: string;
  more: [before: string, catalog: string, middle: string, starlink: string, after: string];
  credit: string;
}

const en: SpaceJunkMessages = {
  path: '/space-junk',
  metaTitle: 'Space junk: how many objects are in orbit around Earth',
  description:
    'How many tracked objects circle Earth today: working and dead satellites, rocket stages and debris, by orbit and owner, plus the millions too small to track.',
  home: 'Home',
  parent: 'Spaceflight',
  crumb: 'Space junk',
  title: 'Space junk: how crowded is Earth’s orbit?',
  lede: 'Every tracked object circling Earth, counted each day from the public catalog: working satellites, dead ones, spent rocket stages and fragments of debris.',
  loading: 'Counting objects in orbit…',
  unavailable: 'Satellite counts are unavailable',
  parts: { working: 'Working satellites', dead: 'Dead satellites', rocket: 'Rocket bodies', debris: 'Debris', unknown: 'Unknown' },
  sumHeading: (n) => `${n} tracked objects in orbit`,
  sum: (w, p, d, b) =>
    `Only ${w} of them (${p}) are working satellites. The rest are dead satellites, spent rocket stages and debris. Another ${d} objects have already fallen back and burned up, and ${b} are in orbit around the Sun, the Moon or other worlds.`,
  mixHeading: 'What is up there',
  orbitHeading: 'By orbit',
  orbits: {
    leo: 'Low Earth orbit, below 2,000 km',
    meo: 'Medium orbits, including GPS',
    geo: 'Geostationary ring, about 35,786 km up',
    heo: 'Long, stretched orbits',
  },
  ownHeading: 'Who owns them',
  owners: {},
  ownNote: 'Counts include debris from each country’s launches and broken-up satellites.',
  sizeHeading: 'Including what is too small to track',
  size: (k) =>
    `Radar and telescopes can follow objects down to about 10 cm in low orbit. The European Space Agency estimates the rest with a statistical model of every known launch, break-up and collision${k ? `: about ${k} objects of 1 cm or more for every object counted above` : ''}.`,
  tableRegion: 'Estimated debris by size, scrollable',
  tableCaption: 'Estimated number of objects in Earth orbit by size, from ESA',
  cols: { size: 'Size', count: 'Estimated number', meaning: 'What it means' },
  sizes: [],
  million: (n) => `${n} million`,
  esaNote: (d, t, b) =>
    `ESA Space Debris Office, figures updated ${d}. ESA also puts the total mass in orbit at more than ${t} tonnes, from more than ${b} break-ups, explosions and collisions so far. Its count of working satellites uses a different definition from the catalog above.`,
  lifeHeading: 'How long it stays up',
  lifeIntro: 'The thin upper air slowly drags objects down, faster when the Sun is active. Height decides almost everything:',
  lifetimes: [],
  lifeNote:
    'Figures from NASA’s Orbital Debris Program Office. Satellites in the geostationary ring never come down; at the end of their lives they are pushed a few hundred kilometres higher, out of the way.',
  breakHeading: 'The worst single events',
  breakups: [],
  leaving: (w, p) => `${w}, leaving ${p} tracked pieces.`,
  breakNote: 'Many of those pieces are still in orbit, and the 2007 cloud, at around 850 km, will take decades to centuries to clear.',
  whyHeading: 'Why it matters',
  why: 'At orbital speed, about 28,000 km/h in low orbit, even a paint fleck can pit a window, and a bolt can wreck a satellite. Every collision or explosion makes more fragments, which is why operators now steer satellites out of the way of debris and lower old ones so they burn up. Pieces smaller than about 10 cm are too small to track and are not counted in the catalog figures above.',
  more: ['Look up any object in the ', 'satellite catalog', ', or see ', 'Starlink trains', ' tonight.'],
  credit:
    'Data: CelesTrak satellite catalog (SATCAT), based on US Space Force tracking; counted daily on our server. Classified objects are not listed.',
};

const es: SpaceJunkMessages = {
  path: '/es/basura-espacial',
  metaTitle: 'Basura espacial: cuántos objetos hay en órbita de la Tierra',
  description:
    'Cuántos objetos seguidos giran hoy alrededor de la Tierra: satélites activos y muertos, etapas de cohetes y restos, por órbita y país, y los millones sin rastrear.',
  home: 'Inicio',
  parent: null,
  crumb: 'Basura espacial',
  title: '¿Cuánta basura hay en la órbita de la Tierra?',
  lede: 'Todos los objetos seguidos que giran alrededor de la Tierra, contados cada día a partir del catálogo público: satélites activos, satélites muertos, etapas de cohetes usadas y fragmentos de restos.',
  loading: 'Contando los objetos en órbita…',
  unavailable: 'El recuento de satélites no está disponible',
  parts: { working: 'Satélites activos', dead: 'Satélites muertos', rocket: 'Etapas de cohetes', debris: 'Restos', unknown: 'Desconocido' },
  sumHeading: (n) => `${n} objetos seguidos en órbita`,
  sum: (w, p, d, b) =>
    `Solo ${w} de ellos (${p}) son satélites activos. El resto son satélites muertos, etapas de cohetes usadas y restos. Otros ${d} objetos ya han vuelto a caer y se han desintegrado, y ${b} están en órbita alrededor del Sol, de la Luna o de otros mundos.`,
  mixHeading: 'Qué hay ahí arriba',
  orbitHeading: 'Por órbita',
  orbits: {
    leo: 'Órbita baja, por debajo de 2000 km',
    meo: 'Órbitas medias, incluido el GPS',
    geo: 'Anillo geoestacionario, a unos 35 786 km',
    heo: 'Órbitas largas y alargadas',
  },
  ownHeading: 'De quién son',
  owners: {
    US: 'Estados Unidos',
    CIS: 'Rusia y la antigua Unión Soviética',
    PRC: 'China',
    UK: 'Reino Unido',
    FR: 'Francia',
    JPN: 'Japón',
    IND: 'India',
    ESA: 'Agencia Espacial Europea',
    TBD: 'Propietario aún desconocido',
    GER: 'Alemania',
    CA: 'Canadá',
    IT: 'Italia',
  },
  ownNote: 'Los recuentos incluyen los restos de los lanzamientos de cada país y de sus satélites fragmentados.',
  sizeHeading: 'Contando lo que es demasiado pequeño para seguirlo',
  size: (k) =>
    `Los radares y telescopios pueden seguir objetos de hasta unos 10 cm en órbita baja. La Agencia Espacial Europea estima el resto con un modelo estadístico de todos los lanzamientos, fragmentaciones y choques conocidos${k ? `: unos ${k} objetos de 1 cm o más por cada objeto contado arriba` : ''}.`,
  tableRegion: 'Restos estimados por tamaño, se puede desplazar',
  tableCaption: 'Número estimado de objetos en órbita de la Tierra por tamaño, según la ESA',
  cols: { size: 'Tamaño', count: 'Número estimado', meaning: 'Qué significa' },
  sizes: [
    { size: 'Más de 10 cm', note: 'del tamaño de un pomelo o más; la mayoría están seguidos' },
    { size: 'De 1 a 10 cm', note: 'demasiado pequeños para seguirlos, lo bastante grandes para destruir un satélite' },
    { size: 'De 1 mm a 1 cm', note: 'pueden picar ventanas y dañar sensores' },
  ],
  million: (n) => `${n} millones`,
  esaNote: (d, t, b) =>
    `Oficina de Desechos Espaciales de la ESA, cifras actualizadas el ${d}. La ESA calcula además que la masa total en órbita supera las ${t} toneladas, fruto de más de ${b} fragmentaciones, explosiones y choques hasta ahora. Su recuento de satélites activos usa una definición distinta de la del catálogo de arriba.`,
  lifeHeading: 'Cuánto tiempo sigue arriba',
  lifeIntro: 'El aire tenue de las capas altas frena poco a poco los objetos y los hace bajar, más deprisa cuando el Sol está activo. La altura lo decide casi todo:',
  lifetimes: [
    { height: 'Por debajo de 600 km', stays: 'suele caer en pocos años' },
    { height: 'Hacia 800 km', stays: 'a menudo siglos' },
    { height: 'Por encima de 1000 km', stays: 'normalmente 1000 años o más' },
  ],
  lifeNote:
    'Cifras de la Oficina del Programa de Desechos Orbitales de la NASA. Los satélites del anillo geoestacionario nunca bajan; al final de su vida se empujan unos cientos de kilómetros más arriba, fuera del camino.',
  breakHeading: 'Los peores sucesos',
  breakups: [
    { what: 'China destruyó con un misil su antiguo satélite meteorológico Fengyun-1C', pieces: 'más de 3000' },
    { what: 'El Iridium 33, en funcionamiento, y el Kosmos 2251, ya muerto, chocaron por accidente', pieces: 'más de 2000' },
    { what: 'Rusia destruyó con un misil su satélite muerto Kosmos 1408', pieces: 'más de 1500' },
  ],
  leaving: (w, p) => `${w}: quedaron ${p} fragmentos seguidos.`,
  breakNote: 'Muchos de esos fragmentos siguen en órbita, y la nube de 2007, a unos 850 km, tardará de décadas a siglos en desaparecer.',
  whyHeading: 'Por qué importa',
  why: 'A velocidad orbital, unos 28 000 km/h en órbita baja, hasta una escama de pintura puede picar una ventana, y un tornillo puede destrozar un satélite. Cada choque o explosión crea más fragmentos; por eso los operadores apartan ahora sus satélites de la trayectoria de los restos y hacen bajar los viejos para que se desintegren. Los trozos de menos de unos 10 cm son demasiado pequeños para seguirlos y no cuentan en las cifras del catálogo de arriba.',
  more: ['Busca cualquier objeto en el ', 'catálogo de satélites', ', o mira los ', 'trenes de Starlink', ' de esta noche.'],
  credit:
    'Datos: catálogo de satélites de CelesTrak (SATCAT), basado en el seguimiento de la Fuerza Espacial de EE. UU.; contados cada día en nuestro servidor. Los objetos secretos no aparecen.',
};

const pt: SpaceJunkMessages = {
  path: '/pt/lixo-espacial',
  metaTitle: 'Lixo espacial: quantos objetos estão na órbita da Terra',
  description:
    'Quantos objetos rastreados giram hoje em volta da Terra: satélites ativos e mortos, estágios de foguetes e detritos, por órbita e país, e milhões pequenos demais.',
  home: 'Início',
  parent: null,
  crumb: 'Lixo espacial',
  title: 'Quanto lixo há na órbita da Terra?',
  lede: 'Todos os objetos rastreados em volta da Terra, contados todo dia a partir do catálogo público: satélites ativos, satélites mortos, estágios de foguetes usados e fragmentos de detritos.',
  loading: 'Contando os objetos em órbita…',
  unavailable: 'A contagem de satélites não está disponível',
  parts: { working: 'Satélites ativos', dead: 'Satélites mortos', rocket: 'Estágios de foguetes', debris: 'Detritos', unknown: 'Desconhecido' },
  sumHeading: (n) => `${n} objetos rastreados em órbita`,
  sum: (w, p, d, b) =>
    `Só ${w} deles (${p}) são satélites ativos. O resto são satélites mortos, estágios de foguetes usados e detritos. Outros ${d} objetos já caíram e se desintegraram, e ${b} estão em órbita em volta do Sol, da Lua ou de outros mundos.`,
  mixHeading: 'O que há lá em cima',
  orbitHeading: 'Por órbita',
  orbits: {
    leo: 'Órbita baixa, abaixo de 2.000 km',
    meo: 'Órbitas médias, incluindo o GPS',
    geo: 'Anel geoestacionário, a cerca de 35.786 km',
    heo: 'Órbitas longas e alongadas',
  },
  ownHeading: 'De quem são',
  owners: {
    US: 'Estados Unidos',
    CIS: 'Rússia e a antiga União Soviética',
    PRC: 'China',
    UK: 'Reino Unido',
    FR: 'França',
    JPN: 'Japão',
    IND: 'Índia',
    ESA: 'Agência Espacial Europeia',
    TBD: 'Dono ainda desconhecido',
    GER: 'Alemanha',
    CA: 'Canadá',
    IT: 'Itália',
  },
  ownNote: 'As contagens incluem os detritos dos lançamentos de cada país e dos seus satélites fragmentados.',
  sizeHeading: 'Contando o que é pequeno demais para rastrear',
  size: (k) =>
    `Radares e telescópios conseguem acompanhar objetos de até cerca de 10 cm em órbita baixa. A Agência Espacial Europeia estima o resto com um modelo estatístico de todos os lançamentos, fragmentações e colisões conhecidos${k ? `: cerca de ${k} objetos de 1 cm ou mais para cada objeto contado acima` : ''}.`,
  tableRegion: 'Detritos estimados por tamanho, rolável',
  tableCaption: 'Número estimado de objetos na órbita da Terra por tamanho, segundo a ESA',
  cols: { size: 'Tamanho', count: 'Número estimado', meaning: 'O que significa' },
  sizes: [
    { size: 'Mais de 10 cm', note: 'do tamanho de uma toranja ou maiores; a maioria é rastreada' },
    { size: 'De 1 a 10 cm', note: 'pequenos demais para rastrear, grandes o bastante para destruir um satélite' },
    { size: 'De 1 mm a 1 cm', note: 'podem marcar janelas e danificar sensores' },
  ],
  million: (n) => `${n} milhões`,
  esaNote: (d, t, b) =>
    `Escritório de Detritos Espaciais da ESA, números atualizados em ${d}. A ESA também calcula que a massa total em órbita passa de ${t} toneladas, resultado de mais de ${b} fragmentações, explosões e colisões até agora. A contagem de satélites ativos dela usa uma definição diferente da do catálogo acima.`,
  lifeHeading: 'Quanto tempo fica lá em cima',
  lifeIntro: 'O ar rarefeito das camadas altas freia os objetos aos poucos e os faz descer, mais rápido quando o Sol está ativo. A altitude decide quase tudo:',
  lifetimes: [
    { height: 'Abaixo de 600 km', stays: 'costuma cair em alguns anos' },
    { height: 'Por volta de 800 km', stays: 'muitas vezes séculos' },
    { height: 'Acima de 1.000 km', stays: 'geralmente 1.000 anos ou mais' },
  ],
  lifeNote:
    'Números do Escritório do Programa de Detritos Orbitais da NASA. Os satélites do anel geoestacionário nunca descem; no fim da vida são empurrados algumas centenas de quilômetros mais para cima, para sair do caminho.',
  breakHeading: 'Os piores acontecimentos',
  breakups: [
    { what: 'A China destruiu com um míssil o seu antigo satélite meteorológico Fengyun-1C', pieces: 'mais de 3.000' },
    { what: 'O Iridium 33, em funcionamento, e o Kosmos 2251, já morto, colidiram por acidente', pieces: 'mais de 2.000' },
    { what: 'A Rússia destruiu com um míssil o seu satélite morto Kosmos 1408', pieces: 'mais de 1.500' },
  ],
  leaving: (w, p) => `${w}, deixando ${p} fragmentos rastreados.`,
  breakNote: 'Muitos desses fragmentos continuam em órbita, e a nuvem de 2007, a cerca de 850 km, vai levar de décadas a séculos para sumir.',
  whyHeading: 'Por que isso importa',
  why: 'Na velocidade orbital, cerca de 28.000 km/h em órbita baixa, até uma lasca de tinta pode marcar uma janela, e um parafuso pode destruir um satélite. Cada colisão ou explosão cria mais fragmentos; por isso os operadores agora desviam os satélites do caminho dos detritos e fazem os antigos descer para que se desintegrem. Pedaços menores que cerca de 10 cm são pequenos demais para rastrear e não entram nos números do catálogo acima.',
  more: ['Procure qualquer objeto no ', 'catálogo de satélites', ' ou veja os ', 'trens da Starlink', ' desta noite.'],
  credit:
    'Dados: catálogo de satélites do CelesTrak (SATCAT), com base no rastreamento da Força Espacial dos EUA; contados diariamente no nosso servidor. Objetos secretos não aparecem.',
};

const de: SpaceJunkMessages = {
  path: '/de/weltraumschrott',
  metaTitle: 'Weltraumschrott: wie viele Objekte die Erde umkreisen',
  description:
    'Wie viele erfasste Objekte heute die Erde umkreisen: aktive und ausgediente Satelliten, Raketenstufen und Trümmer, nach Bahn und Land, dazu Millionen kleinere.',
  home: 'Startseite',
  parent: null,
  crumb: 'Weltraumschrott',
  title: 'Wie voll ist die Erdumlaufbahn?',
  lede: 'Jedes erfasste Objekt, das die Erde umkreist, täglich aus dem öffentlichen Katalog gezählt: aktive Satelliten, ausgediente, ausgebrannte Raketenstufen und Trümmerteile.',
  loading: 'Objekte im Orbit werden gezählt…',
  unavailable: 'Die Satellitenzahlen sind nicht verfügbar',
  parts: { working: 'Aktive Satelliten', dead: 'Ausgediente Satelliten', rocket: 'Raketenstufen', debris: 'Trümmer', unknown: 'Unbekannt' },
  sumHeading: (n) => `${n} erfasste Objekte im Orbit`,
  sum: (w, p, d, b) =>
    `Nur ${w} davon (${p}) sind aktive Satelliten. Der Rest sind ausgediente Satelliten, ausgebrannte Raketenstufen und Trümmer. Weitere ${d} Objekte sind bereits abgestürzt und verglüht, und ${b} umkreisen die Sonne, den Mond oder andere Himmelskörper.`,
  mixHeading: 'Was dort oben ist',
  orbitHeading: 'Nach Umlaufbahn',
  orbits: {
    leo: 'Niedrige Erdumlaufbahn, unter 2000 km',
    meo: 'Mittlere Bahnen, auch GPS',
    geo: 'Geostationärer Ring, etwa 35.786 km hoch',
    heo: 'Lange, gestreckte Bahnen',
  },
  ownHeading: 'Wem sie gehören',
  owners: {
    US: 'Vereinigte Staaten',
    CIS: 'Russland und die frühere Sowjetunion',
    PRC: 'China',
    UK: 'Vereinigtes Königreich',
    FR: 'Frankreich',
    JPN: 'Japan',
    IND: 'Indien',
    ESA: 'Europäische Weltraumorganisation',
    TBD: 'Eigentümer noch unbekannt',
    GER: 'Deutschland',
    CA: 'Kanada',
    IT: 'Italien',
  },
  ownNote: 'Die Zahlen enthalten Trümmer aus den Starts jedes Landes und aus zerbrochenen Satelliten.',
  sizeHeading: 'Mit allem, was zu klein zum Verfolgen ist',
  size: (k) =>
    `Radar und Teleskope können Objekte in niedriger Bahn bis hinab zu etwa 10 cm verfolgen. Die Europäische Weltraumorganisation schätzt den Rest mit einem statistischen Modell aller bekannten Starts, Zerlegungen und Kollisionen${k ? `: etwa ${k} Objekte ab 1 cm auf jedes oben gezählte Objekt` : ''}.`,
  tableRegion: 'Geschätzte Trümmer nach Größe, scrollbar',
  tableCaption: 'Geschätzte Zahl der Objekte in der Erdumlaufbahn nach Größe, laut ESA',
  cols: { size: 'Größe', count: 'Geschätzte Zahl', meaning: 'Was das bedeutet' },
  sizes: [
    { size: 'Größer als 10 cm', note: 'ab etwa Grapefruitgröße; die meisten davon werden verfolgt' },
    { size: '1 cm bis 10 cm', note: 'zu klein zum Verfolgen, groß genug, um einen Satelliten zu zerstören' },
    { size: '1 mm bis 1 cm', note: 'können Fenster beschädigen und Sensoren zerstören' },
  ],
  million: (n) => `${n} Millionen`,
  esaNote: (d, t, b) =>
    `ESA Space Debris Office, Zahlen vom ${d}. Die ESA beziffert die Gesamtmasse im Orbit außerdem auf mehr als ${t} Tonnen, aus bisher mehr als ${b} Zerlegungen, Explosionen und Kollisionen. Ihre Zählung aktiver Satelliten folgt einer anderen Definition als der Katalog oben.`,
  lifeHeading: 'Wie lange es oben bleibt',
  lifeIntro: 'Die dünne obere Atmosphäre bremst Objekte langsam ab und zieht sie nach unten, schneller, wenn die Sonne aktiv ist. Die Höhe entscheidet fast alles:',
  lifetimes: [
    { height: 'Unter 600 km', stays: 'stürzt meist innerhalb einiger Jahre ab' },
    { height: 'Um 800 km', stays: 'oft Jahrhunderte' },
    { height: 'Über 1000 km', stays: 'meist 1000 Jahre oder mehr' },
  ],
  lifeNote:
    'Zahlen des Orbital Debris Program Office der NASA. Satelliten im geostationären Ring kommen nie herunter; am Ende ihrer Lebensdauer werden sie einige hundert Kilometer höher geschoben, aus dem Weg.',
  breakHeading: 'Die schlimmsten Einzelereignisse',
  breakups: [
    { what: 'China zerstörte seinen alten Wettersatelliten Fengyun-1C mit einer Rakete', pieces: 'mehr als 3000' },
    { what: 'Der aktive Iridium 33 und der ausgediente Kosmos 2251 stießen versehentlich zusammen', pieces: 'mehr als 2000' },
    { what: 'Russland zerstörte seinen ausgedienten Satelliten Kosmos 1408 mit einer Rakete', pieces: 'mehr als 1500' },
  ],
  leaving: (w, p) => `${w}; es blieben ${p} erfasste Teile zurück.`,
  breakNote: 'Viele dieser Teile sind noch im Orbit, und die Wolke von 2007 in etwa 850 km Höhe braucht Jahrzehnte bis Jahrhunderte, um sich aufzulösen.',
  whyHeading: 'Warum das wichtig ist',
  why: 'Bei Bahngeschwindigkeit, etwa 28.000 km/h in niedriger Bahn, kann schon ein Lacksplitter ein Fenster beschädigen und eine Schraube einen Satelliten zerstören. Jede Kollision oder Explosion erzeugt mehr Bruchstücke; deshalb weichen Betreiber heute Trümmern aus und senken alte Satelliten ab, damit sie verglühen. Teile unter etwa 10 cm sind zu klein zum Verfolgen und fehlen in den Katalogzahlen oben.',
  more: ['Suchen Sie jedes Objekt im ', 'Satellitenkatalog', ' oder sehen Sie sich die ', 'Starlink-Ketten', ' heute Nacht an.'],
  credit:
    'Daten: Satellitenkatalog von CelesTrak (SATCAT), auf Grundlage der Bahnverfolgung der US Space Force; täglich auf unserem Server gezählt. Geheime Objekte sind nicht aufgeführt.',
};

const fr: SpaceJunkMessages = {
  path: '/fr/debris-spatiaux',
  metaTitle: 'Débris spatiaux : combien d’objets tournent autour de la Terre',
  description:
    'Combien d’objets suivis tournent autour de la Terre : satellites actifs et morts, étages de fusées et débris, par orbite et pays, et les millions trop petits.',
  home: 'Accueil',
  parent: null,
  crumb: 'Débris spatiaux',
  title: 'L’orbite terrestre est-elle encombrée ?',
  lede: 'Tous les objets suivis en orbite autour de la Terre, comptés chaque jour à partir du catalogue public : satellites actifs, satellites morts, étages de fusées usagés et fragments de débris.',
  loading: 'Comptage des objets en orbite…',
  unavailable: 'Le décompte des satellites n’est pas disponible',
  parts: { working: 'Satellites actifs', dead: 'Satellites morts', rocket: 'Étages de fusées', debris: 'Débris', unknown: 'Inconnu' },
  sumHeading: (n) => `${n} objets suivis en orbite`,
  sum: (w, p, d, b) =>
    `Seuls ${w} d’entre eux (${p}) sont des satellites actifs. Le reste : satellites morts, étages de fusées usagés et débris. ${d} autres objets sont déjà retombés et se sont désintégrés, et ${b} sont en orbite autour du Soleil, de la Lune ou d’autres mondes.`,
  mixHeading: 'Ce qu’il y a là-haut',
  orbitHeading: 'Par orbite',
  orbits: {
    leo: 'Orbite basse, sous 2 000 km',
    meo: 'Orbites moyennes, dont le GPS',
    geo: 'Anneau géostationnaire, à environ 35 786 km',
    heo: 'Orbites longues et étirées',
  },
  ownHeading: 'À qui ils appartiennent',
  owners: {
    US: 'États-Unis',
    CIS: 'Russie et ex-Union soviétique',
    PRC: 'Chine',
    UK: 'Royaume-Uni',
    FR: 'France',
    JPN: 'Japon',
    IND: 'Inde',
    ESA: 'Agence spatiale européenne',
    TBD: 'Propriétaire encore inconnu',
    GER: 'Allemagne',
    CA: 'Canada',
    IT: 'Italie',
  },
  ownNote: 'Les décomptes incluent les débris des lancements de chaque pays et de ses satellites fragmentés.',
  sizeHeading: 'En comptant ce qui est trop petit pour être suivi',
  size: (k) =>
    `Radars et télescopes peuvent suivre des objets jusqu’à environ 10 cm en orbite basse. L’Agence spatiale européenne estime le reste avec un modèle statistique de tous les lancements, fragmentations et collisions connus${k ? ` : environ ${k} objets de 1 cm ou plus pour chaque objet compté plus haut` : ''}.`,
  tableRegion: 'Débris estimés par taille, défilement possible',
  tableCaption: 'Nombre estimé d’objets en orbite terrestre par taille, d’après l’ESA',
  cols: { size: 'Taille', count: 'Nombre estimé', meaning: 'Ce que cela signifie' },
  sizes: [
    { size: 'Plus de 10 cm', note: 'de la taille d’un pamplemousse ou plus ; la plupart sont suivis' },
    { size: 'De 1 à 10 cm', note: 'trop petits pour être suivis, assez gros pour détruire un satellite' },
    { size: 'De 1 mm à 1 cm', note: 'peuvent piquer des hublots et abîmer des capteurs' },
  ],
  million: (n) => `${n} millions`,
  esaNote: (d, t, b) =>
    `Bureau des débris spatiaux de l’ESA, chiffres mis à jour le ${d}. L’ESA estime aussi la masse totale en orbite à plus de ${t} tonnes, issues de plus de ${b} fragmentations, explosions et collisions à ce jour. Son décompte des satellites actifs suit une autre définition que le catalogue ci-dessus.`,
  lifeHeading: 'Combien de temps ils restent là-haut',
  lifeIntro: 'L’air ténu de la haute atmosphère freine lentement les objets et les fait descendre, plus vite quand le Soleil est actif. L’altitude décide presque tout :',
  lifetimes: [
    { height: 'Sous 600 km', stays: 'retombe en général en quelques années' },
    { height: 'Vers 800 km', stays: 'souvent des siècles' },
    { height: 'Au-dessus de 1 000 km', stays: 'en général 1 000 ans ou plus' },
  ],
  lifeNote:
    'Chiffres de l’Orbital Debris Program Office de la NASA. Les satellites de l’anneau géostationnaire ne redescendent jamais : en fin de vie, on les pousse quelques centaines de kilomètres plus haut, hors du passage.',
  breakHeading: 'Les pires événements',
  breakups: [
    { what: 'La Chine a détruit au missile son ancien satellite météo Fengyun-1C', pieces: 'plus de 3 000' },
    { what: 'Le satellite actif Iridium 33 et le satellite mort Kosmos 2251 sont entrés en collision par accident', pieces: 'plus de 2 000' },
    { what: 'La Russie a détruit au missile son satellite mort Kosmos 1408', pieces: 'plus de 1 500' },
  ],
  leaving: (w, p) => `${w}, laissant ${p} morceaux suivis.`,
  breakNote: 'Beaucoup de ces morceaux sont encore en orbite, et le nuage de 2007, vers 850 km, mettra des décennies, voire des siècles, à disparaître.',
  whyHeading: 'Pourquoi c’est important',
  why: 'À la vitesse orbitale, environ 28 000 km/h en orbite basse, un simple éclat de peinture peut piquer un hublot et un boulon peut détruire un satellite. Chaque collision ou explosion crée de nouveaux fragments : c’est pourquoi les opérateurs écartent désormais leurs satellites des débris et font redescendre les anciens pour qu’ils se désintègrent. Les morceaux de moins de 10 cm environ sont trop petits pour être suivis et ne figurent pas dans les chiffres du catalogue ci-dessus.',
  more: ['Cherchez n’importe quel objet dans le ', 'catalogue des satellites', ', ou voyez les ', 'trains Starlink', ' ce soir.'],
  credit:
    'Données : catalogue des satellites de CelesTrak (SATCAT), fondé sur le suivi de l’US Space Force ; décompte quotidien sur notre serveur. Les objets classés secrets ne figurent pas.',
};

export const SPACE_JUNK_MESSAGES: Record<Locale, SpaceJunkMessages> = { en, es, pt, de, fr };
