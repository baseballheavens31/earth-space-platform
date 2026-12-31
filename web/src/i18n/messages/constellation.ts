/**
 * Constellation pages (/constellations/orion and twins) and the list of all 88. Names come from
 * constellationNames.ts. Sentences say "the constellation" rather than repeating its name, so no article or
 * gender has to agree with it (la Grande Ourse, o Órion).
 */
import type { Locale } from '../locales';

export interface ConstellationMessages {
  base: string;
  home: string;
  crumb: string;
  /** `name` is the local name, `latin` the IAU one; titles at most 65 characters. */
  title: (name: string, latin: string) => string;
  titleShort: (name: string) => string;
  description: (name: string, latin: string, month: string) => string;
  heading: (name: string, latin: string) => string;
  lede: string;
  chartLabel: (name: string) => string;
  glance: string;
  abbreviation: string;
  latinName: string;
  bestMonth: string;
  visibleFrom: string;
  everywhere: string;
  latRange: (north: string, south: string) => string;
  position: string;
  stars: string;
  brightest: string;
  magnitude: (m: string) => string;
  findingHeading: string;
  finding: (month: string, where: 'north' | 'south' | null) => string;
  chartLink: string;
  findingEnd: string;
  others: string;
  allLink: string;
  credit: string;
  n: string;
  s: string;
  // The list.
  listTitle: string;
  listDescription: string;
  listHeading: string;
  listLede: string;
  show: string;
  filters: { all: string; north: string; south: string; zodiac: string };
  bestIn: (month: string) => string;
  brightestStar: (name: string) => string;
  whatHeading: string;
  what: string;
  seeTonight: string;
  brightestStarsLink: string;
  and: string;
  listCredit: string;
  inEnglish: string;
  tonightHeading: (place: string) => string;
  tonightLede: (when: string, isNow: boolean) => string;
  height: (deg: number, dir: string) => string;
  sets: (time: string) => string;
  neverSets: string;
  overhead: string;
  tonightNone: string;
  dirs: Record<'N' | 'NE' | 'E' | 'SE' | 'S' | 'SW' | 'W' | 'NW', string>;
  tonightNote: string;
}

const en: ConstellationMessages = {
  base: '/constellations',
  home: 'Home',
  crumb: 'Constellations',
  title: (_n, l) => `${l} constellation: how to find it and its brightest stars`,
  titleShort: (n) => `${n} constellation: how to find it`,
  description: (n, l, m) => `Where and when to see ${l}${n !== l ? `, the ${n}` : ''}: best in ${m} evenings, its brightest stars and a star chart of its shape.`,
  heading: (n, l) => `${l}${n !== l ? `, the ${n}` : ''}`,
  lede: 'Where to find it in the sky, when it is best placed, and its brightest stars.',
  chartLabel: (n) => `Star pattern of ${n}, with north up.`,
  glance: 'At a glance',
  abbreviation: 'Abbreviation',
  latinName: 'IAU name',
  bestMonth: 'Best evening month',
  visibleFrom: 'Fully visible from',
  everywhere: 'everywhere on Earth',
  latRange: (a, b) => `${a} to ${b}`,
  position: 'Position (centre)',
  stars: 'Stars to magnitude 5',
  brightest: 'Brightest named stars',
  magnitude: (m) => `magnitude ${m}`,
  findingHeading: 'Finding it',
  finding: (m, w) =>
    `It is best seen on ${m} evenings, when it is highest in the sky around 9 pm${w === 'north' ? ', high in the north for northern observers' : w === 'south' ? ', low in the south or out of sight from much of the northern hemisphere' : ''}. It rises about four minutes earlier each night, so a month later it is in the same place two hours earlier. Use the`,
  chartLink: 'star chart',
  findingEnd: 'to see exactly where it is from your location tonight.',
  others: 'Other constellations',
  allLink: 'All 88 constellations',
  credit:
    'Stars to magnitude 5 and stick figures from d3-celestial (BSD-3); boundaries from the IAU via astronomy-engine. Chart is a simple projection with north up and east to the left, as in the sky.',
  n: 'N',
  s: 'S',
  listTitle: 'All 88 constellations: when and where to see each one',
  listDescription: 'Every IAU constellation with its brightest stars, the best month to see it in the evening and how far north or south it can be seen.',
  listHeading: 'The 88 constellations',
  listLede:
    'Every constellation recognized by the International Astronomical Union: what it is called, its brightest stars, the best month to see it in the evening and how far north or south you can see it from.',
  show: 'Show',
  filters: { all: 'All 88', north: 'Seen from mid-northern latitudes', south: 'Southern sky', zodiac: 'Along the Sun’s path (zodiac)' },
  bestIn: (m) => `Best in ${m} evenings`,
  brightestStar: (s) => `; brightest star ${s}`,
  whatHeading: 'What a constellation is',
  what: 'A constellation is an area of the sky, not just a star pattern. In 1922 the International Astronomical Union settled on 88, and in 1930 drew official borders so every point in the sky belongs to exactly one. Many come from ancient Greek and Babylonian star lore; the far-southern ones were named by European navigators and astronomers in the 1500s to 1700s. The stars in a constellation are usually at very different distances from us.',
  seeTonight: 'See tonight’s sky on the',
  brightestStarsLink: 'the brightest stars',
  and: 'and the stars themselves on',
  listCredit: 'Star and line data: d3-celestial (BSD-3), stars to magnitude 5. Boundaries from the IAU, via astronomy-engine.',
  inEnglish: '',
  tonightHeading: (p) => `Up tonight from ${p}`,
  tonightLede: (w, now) => (now ? `Constellations at least 20° above the horizon right now (${w}), highest first.` : `Constellations at least 20° above the horizon at ${w}, about an hour and a half after sunset, highest first.`),
  height: (d, dir) => `${d}° up in the ${dir}`,
  sets: (t) => `sets ${t}`,
  neverSets: 'never sets from here',
  overhead: 'almost overhead',
  tonightNone: 'No constellation centre is 20° up at that time from here.',
  dirs: { N: 'north', NE: 'north-east', E: 'east', SE: 'south-east', S: 'south', SW: 'south-west', W: 'west', NW: 'north-west' },
  tonightNote: 'Heights and directions are for the middle of each constellation; big ones such as Hydra or Eridanus spread far either side.',
};

const es: ConstellationMessages = {
  base: '/es/constelaciones',
  home: 'Inicio',
  crumb: 'Constelaciones',
  title: (n) => `${n}: cómo encontrar la constelación y sus estrellas`,
  titleShort: (n) => `${n}: cómo encontrar la constelación`,
  description: (n, l, m) =>
    `${n} (${l}): dónde y cuándo verla; se ve mejor en las noches de ${m}. Sus estrellas más brillantes y un mapa de su forma.`,
  heading: (n, l) => (n === l ? `${n}, la constelación` : `${n} (${l})`),
  lede: 'Dónde encontrarla en el cielo, cuándo se ve mejor y sus estrellas más brillantes.',
  chartLabel: (n) => `${n}: dibujo de sus estrellas, con el norte arriba.`,
  glance: 'En resumen',
  abbreviation: 'Abreviatura',
  latinName: 'Nombre oficial (UAI)',
  bestMonth: 'Mejor mes, por la noche',
  visibleFrom: 'Visible entera desde',
  everywhere: 'todo el planeta',
  latRange: (a, b) => `${a} hasta ${b}`,
  position: 'Posición (centro)',
  stars: 'Estrellas hasta magnitud 5',
  brightest: 'Estrellas con nombre más brillantes',
  magnitude: (m) => `magnitud ${m}`,
  findingHeading: 'Cómo encontrarla',
  finding: (m, w) =>
    `La constelación se ve mejor en las noches de ${m}, cuando está más alta en el cielo hacia las 21:00${w === 'north' ? ', alta hacia el norte para quien observa desde el hemisferio norte' : w === 'south' ? ', baja hacia el sur o fuera de la vista en gran parte del hemisferio norte' : ''}. Sale unos cuatro minutos antes cada noche, así que un mes después está en el mismo sitio dos horas antes. Usa el`,
  chartLink: 'mapa del cielo',
  findingEnd: 'para ver exactamente dónde está esta noche desde tu ubicación.',
  others: 'Otras constelaciones',
  allLink: 'Las 88 constelaciones',
  credit:
    'Estrellas hasta magnitud 5 y figuras de d3-celestial (BSD-3); límites de la UAI vía astronomy-engine. El mapa es una proyección sencilla con el norte arriba y el este a la izquierda, como en el cielo.',
  n: 'N',
  s: 'S',
  listTitle: 'Las 88 constelaciones: cuándo y dónde ver cada una',
  listDescription: 'Todas las constelaciones de la UAI con sus estrellas más brillantes, el mejor mes para verlas de noche y desde qué latitudes se ven.',
  listHeading: 'Las 88 constelaciones',
  listLede:
    'Todas las constelaciones reconocidas por la Unión Astronómica Internacional: cómo se llaman, sus estrellas más brillantes, el mejor mes para verlas por la noche y hasta qué latitud se ven.',
  show: 'Mostrar',
  filters: { all: 'Las 88', north: 'Visibles en latitudes medias del norte', south: 'Cielo austral', zodiac: 'En el camino del Sol (zodiaco)' },
  bestIn: (m) => `Mejor en las noches de ${m}`,
  brightestStar: (s) => `; estrella más brillante: ${s}`,
  whatHeading: 'Qué es una constelación',
  what: 'Una constelación es una zona del cielo, no solo un dibujo de estrellas. En 1922 la Unión Astronómica Internacional fijó 88, y en 1930 trazó límites oficiales para que cada punto del cielo pertenezca a una sola. Muchas vienen de la tradición griega y babilónica; las del extremo sur las nombraron navegantes y astrónomos europeos entre los siglos XVI y XVIII. Las estrellas de una constelación suelen estar a distancias muy diferentes de nosotros.',
  seeTonight: 'Mira el cielo de esta noche en el',
  brightestStarsLink: 'las estrellas más brillantes',
  and: 'y las estrellas en sí en',
  listCredit: 'Datos de estrellas y figuras: d3-celestial (BSD-3), estrellas hasta magnitud 5. Límites de la UAI, vía astronomy-engine.',
  inEnglish: ' (en inglés)',
  tonightHeading: (p) => `Visibles esta noche desde ${p}`,
  tonightLede: (w, now) => (now ? `Constelaciones a 20° o más sobre el horizonte ahora mismo (${w}), de la más alta a la más baja.` : `Constelaciones a 20° o más sobre el horizonte a las ${w}, una hora y media después de la puesta de sol, de la más alta a la más baja.`),
  height: (d, dir) => `a ${d}° de altura, hacia el ${dir}`,
  sets: (t) => `se pone a las ${t}`,
  neverSets: 'no se pone nunca desde aquí',
  overhead: 'casi en el cenit',
  tonightNone: 'A esa hora ningún centro de constelación está a 20° de altura desde aquí.',
  dirs: { N: 'norte', NE: 'noreste', E: 'este', SE: 'sureste', S: 'sur', SW: 'suroeste', W: 'oeste', NW: 'noroeste' },
  tonightNote: 'Alturas y direcciones del centro de cada constelación; las grandes, como Hidra o Erídano, se extienden mucho a ambos lados.',
};

const pt: ConstellationMessages = {
  base: '/pt/constelacoes',
  home: 'Início',
  crumb: 'Constelações',
  title: (n) => `${n}: como encontrar a constelação e suas estrelas`,
  titleShort: (n) => `${n}: como encontrar a constelação`,
  description: (n, l, m) =>
    `${n} (${l}): onde e quando ver esta constelação, melhor nas noites de ${m}. Suas estrelas mais brilhantes e um mapa do seu desenho.`,
  heading: (n, l) => (n === l ? `${n}, a constelação` : `${n} (${l})`),
  lede: 'Onde encontrá-la no céu, quando ela fica melhor posicionada e suas estrelas mais brilhantes.',
  chartLabel: (n) => `${n}: desenho das estrelas, com o norte para cima.`,
  glance: 'Resumo',
  abbreviation: 'Abreviação',
  latinName: 'Nome oficial (UAI)',
  bestMonth: 'Melhor mês, à noite',
  visibleFrom: 'Visível por inteiro de',
  everywhere: 'qualquer lugar da Terra',
  latRange: (a, b) => `${a} a ${b}`,
  position: 'Posição (centro)',
  stars: 'Estrelas até magnitude 5',
  brightest: 'Estrelas com nome mais brilhantes',
  magnitude: (m) => `magnitude ${m}`,
  findingHeading: 'Como encontrá-la',
  finding: (m, w) =>
    `A constelação fica melhor nas noites de ${m}, quando está no ponto mais alto do céu por volta das 21h${w === 'north' ? ', alta no norte para quem observa do Hemisfério Norte' : w === 'south' ? ', baixa no sul ou fora de vista em boa parte do Hemisfério Norte' : ''}. Ela nasce uns quatro minutos mais cedo a cada noite, então um mês depois está no mesmo lugar duas horas antes. Use o`,
  chartLink: 'mapa do céu',
  findingEnd: 'para ver exatamente onde ela está hoje à noite de onde você está.',
  others: 'Outras constelações',
  allLink: 'As 88 constelações',
  credit:
    'Estrelas até magnitude 5 e figuras do d3-celestial (BSD-3); limites da UAI via astronomy-engine. O mapa é uma projeção simples com o norte para cima e o leste à esquerda, como no céu.',
  n: 'N',
  s: 'S',
  listTitle: 'As 88 constelações: quando e onde ver cada uma',
  listDescription: 'Todas as constelações da UAI com suas estrelas mais brilhantes, o melhor mês para vê-las à noite e de quais latitudes elas aparecem.',
  listHeading: 'As 88 constelações',
  listLede:
    'Todas as constelações reconhecidas pela União Astronômica Internacional: o nome, as estrelas mais brilhantes, o melhor mês para vê-las à noite e até que latitude elas aparecem.',
  show: 'Mostrar',
  filters: { all: 'Todas as 88', north: 'Vistas de latitudes médias do norte', south: 'Céu do sul', zodiac: 'No caminho do Sol (zodíaco)' },
  bestIn: (m) => `Melhor nas noites de ${m}`,
  brightestStar: (s) => `; estrela mais brilhante: ${s}`,
  whatHeading: 'O que é uma constelação',
  what: 'Uma constelação é uma região do céu, não apenas um desenho de estrelas. Em 1922 a União Astronômica Internacional fixou 88, e em 1930 traçou limites oficiais para que cada ponto do céu pertença a uma só. Muitas vêm da tradição grega e babilônica; as do extremo sul foram nomeadas por navegadores e astrônomos europeus entre os séculos XVI e XVIII. As estrelas de uma constelação costumam estar a distâncias muito diferentes de nós.',
  seeTonight: 'Veja o céu desta noite no',
  brightestStarsLink: 'as estrelas mais brilhantes',
  and: 'e as próprias estrelas em',
  listCredit: 'Dados de estrelas e figuras: d3-celestial (BSD-3), estrelas até magnitude 5. Limites da UAI, via astronomy-engine.',
  inEnglish: ' (em inglês)',
  tonightHeading: (p) => `Visíveis esta noite em ${p}`,
  tonightLede: (w, now) => (now ? `Constelações a 20° ou mais acima do horizonte agora (${w}), da mais alta para a mais baixa.` : `Constelações a 20° ou mais acima do horizonte às ${w}, cerca de uma hora e meia após o pôr do sol, da mais alta para a mais baixa.`),
  height: (d, dir) => `a ${d}° de altura, a ${dir}`,
  sets: (t) => `se põe às ${t}`,
  neverSets: 'nunca se põe daqui',
  overhead: 'quase no zênite',
  tonightNone: 'Nesse horário, nenhum centro de constelação está a 20° de altura daqui.',
  dirs: { N: 'norte', NE: 'nordeste', E: 'leste', SE: 'sudeste', S: 'sul', SW: 'sudoeste', W: 'oeste', NW: 'noroeste' },
  tonightNote: 'Alturas e direções do centro de cada constelação; as grandes, como Hidra ou Erídano, se estendem bastante para os dois lados.',
};

const de: ConstellationMessages = {
  base: '/de/sternbilder',
  home: 'Startseite',
  crumb: 'Sternbilder',
  title: (n) => `Sternbild ${n}: so finden Sie es, seine hellsten Sterne`,
  titleShort: (n) => `Sternbild ${n}: so finden Sie es`,
  description: (n, l, m) =>
    `Wo und wann das Sternbild ${n} (${l}) zu sehen ist: am besten an Abenden im ${m}. Seine hellsten Sterne und eine Sternkarte seiner Form.`,
  heading: (n, l) => (n === l ? `Sternbild ${n}` : `Sternbild ${n} (${l})`),
  lede: 'Wo es am Himmel steht, wann es am besten zu sehen ist und welches seine hellsten Sterne sind.',
  chartLabel: (n) => `Sternmuster von ${n}, Norden oben.`,
  glance: 'Auf einen Blick',
  abbreviation: 'Abkürzung',
  latinName: 'Offizieller Name (IAU)',
  bestMonth: 'Bester Monat am Abend',
  visibleFrom: 'Ganz sichtbar von',
  everywhere: 'überall auf der Erde',
  latRange: (a, b) => `${a} bis ${b}`,
  position: 'Position (Mitte)',
  stars: 'Sterne bis Größenklasse 5',
  brightest: 'Hellste Sterne mit Namen',
  magnitude: (m) => `Größe ${m}`,
  findingHeading: 'So finden Sie es',
  finding: (m, w) =>
    `Am besten ist das Sternbild an Abenden im ${m} zu sehen, dann steht es gegen 21 Uhr am höchsten${w === 'north' ? ', für Beobachter auf der Nordhalbkugel hoch im Norden' : w === 'south' ? ', tief im Süden oder von großen Teilen der Nordhalbkugel aus gar nicht' : ''}. Es geht jede Nacht etwa vier Minuten früher auf, einen Monat später steht es also zwei Stunden früher an derselben Stelle. Mit der`,
  chartLink: 'Sternkarte',
  findingEnd: 'sehen Sie genau, wo es heute Nacht von Ihrem Standort aus steht.',
  others: 'Andere Sternbilder',
  allLink: 'Alle 88 Sternbilder',
  credit:
    'Sterne bis Größenklasse 5 und Figuren aus d3-celestial (BSD-3); Grenzen der IAU über astronomy-engine. Die Karte ist eine einfache Projektion mit Norden oben und Osten links, wie am Himmel.',
  n: 'N',
  s: 'S',
  listTitle: 'Alle 88 Sternbilder: wann und wo man sie sieht',
  listDescription: 'Jedes Sternbild der IAU mit seinen hellsten Sternen, dem besten Monat für den Abendhimmel und den Breiten, von denen es zu sehen ist.',
  listHeading: 'Die 88 Sternbilder',
  listLede:
    'Alle von der Internationalen Astronomischen Union anerkannten Sternbilder: ihr Name, ihre hellsten Sterne, der beste Monat für den Abendhimmel und wie weit im Norden oder Süden man sie sieht.',
  show: 'Anzeigen',
  filters: { all: 'Alle 88', north: 'Von mittleren nördlichen Breiten aus', south: 'Südhimmel', zodiac: 'Auf der Bahn der Sonne (Tierkreis)' },
  bestIn: (m) => `Am besten an Abenden im ${m}`,
  brightestStar: (s) => `; hellster Stern ${s}`,
  whatHeading: 'Was ein Sternbild ist',
  what: 'Ein Sternbild ist ein Bereich des Himmels, nicht nur ein Sternmuster. 1922 legte die Internationale Astronomische Union 88 fest und zog 1930 offizielle Grenzen, sodass jeder Punkt des Himmels zu genau einem gehört. Viele stammen aus griechischer und babylonischer Sternkunde; die ganz südlichen benannten europäische Seefahrer und Astronomen im 16. bis 18. Jahrhundert. Die Sterne eines Sternbilds sind meist sehr unterschiedlich weit von uns entfernt.',
  seeTonight: 'Den Himmel von heute Nacht zeigt die',
  brightestStarsLink: 'die hellsten Sterne',
  and: 'die Sterne selbst zeigt die Seite über',
  listCredit: 'Stern- und Liniendaten: d3-celestial (BSD-3), Sterne bis Größenklasse 5. Grenzen der IAU, über astronomy-engine.',
  inEnglish: ' (auf Englisch)',
  tonightHeading: (p) => `Heute Nacht sichtbar von ${p}`,
  tonightLede: (w, now) => (now ? `Sternbilder mindestens 20° über dem Horizont, jetzt gerade (${w}), das höchste zuerst.` : `Sternbilder mindestens 20° über dem Horizont um ${w}, etwa anderthalb Stunden nach Sonnenuntergang, das höchste zuerst.`),
  height: (d, dir) => `${d}° hoch im ${dir}`,
  sets: (t) => `geht um ${t} unter`,
  neverSets: 'geht von hier nie unter',
  overhead: 'fast im Zenit',
  tonightNone: 'Zu dieser Zeit steht von hier kein Sternbildzentrum 20° hoch.',
  dirs: { N: 'Norden', NE: 'Nordosten', E: 'Osten', SE: 'Südosten', S: 'Süden', SW: 'Südwesten', W: 'Westen', NW: 'Nordwesten' },
  tonightNote: 'Höhe und Richtung gelten für die Mitte jedes Sternbilds; große wie Wasserschlange oder Eridanus reichen weit nach beiden Seiten.',
};

/** "de février", "d’octobre". */
const deFr = (m: string) => (/^[aeiouéâ]/i.test(m) ? `d’${m}` : `de ${m}`);

const fr: ConstellationMessages = {
  base: '/fr/constellations',
  home: 'Accueil',
  crumb: 'Constellations',
  title: (n) => `${n} : trouver la constellation et ses étoiles`,
  titleShort: (n) => `${n} : trouver la constellation`,
  description: (n, l, m) =>
    `${n} (${l}) : où et quand la voir, au mieux les soirs ${deFr(m)}. Ses étoiles les plus brillantes et une carte de sa forme.`,
  heading: (n, l) => (n === l ? `${n}, la constellation` : `${n} (${l})`),
  lede: 'Où la trouver dans le ciel, quand elle est le mieux placée et ses étoiles les plus brillantes.',
  chartLabel: (n) => `Figure des étoiles : ${n}, nord en haut.`,
  glance: 'En bref',
  abbreviation: 'Abréviation',
  latinName: 'Nom officiel (UAI)',
  bestMonth: 'Meilleur mois, en soirée',
  visibleFrom: 'Entièrement visible de',
  everywhere: 'partout sur Terre',
  latRange: (a, b) => `${a} à ${b}`,
  position: 'Position (centre)',
  stars: 'Étoiles jusqu’à la magnitude 5',
  brightest: 'Étoiles nommées les plus brillantes',
  magnitude: (m) => `magnitude ${m}`,
  findingHeading: 'La trouver',
  finding: (m, w) =>
    `La constellation se voit le mieux les soirs ${deFr(m)}, quand elle est au plus haut dans le ciel vers 21 h${w === 'north' ? ', haut vers le nord pour les observateurs de l’hémisphère Nord' : w === 'south' ? ', bas vers le sud ou invisible depuis une grande partie de l’hémisphère Nord' : ''}. Elle se lève environ quatre minutes plus tôt chaque nuit : un mois plus tard, elle est au même endroit deux heures plus tôt. Utilisez la`,
  chartLink: 'carte du ciel',
  findingEnd: 'pour voir exactement où elle se trouve ce soir depuis chez vous.',
  others: 'Autres constellations',
  allLink: 'Les 88 constellations',
  credit:
    'Étoiles jusqu’à la magnitude 5 et figures de d3-celestial (BSD-3) ; limites de l’UAI via astronomy-engine. La carte est une projection simple, nord en haut et est à gauche, comme dans le ciel.',
  n: 'N',
  s: 'S',
  listTitle: 'Les 88 constellations : quand et où voir chacune',
  listDescription: 'Toutes les constellations de l’UAI avec leurs étoiles les plus brillantes, le meilleur mois pour les voir le soir et les latitudes d’où on les voit.',
  listHeading: 'Les 88 constellations',
  listLede:
    'Toutes les constellations reconnues par l’Union astronomique internationale : leur nom, leurs étoiles les plus brillantes, le meilleur mois pour les voir le soir et jusqu’à quelle latitude on les voit.',
  show: 'Afficher',
  filters: { all: 'Les 88', north: 'Visibles des latitudes moyennes nord', south: 'Ciel austral', zodiac: 'Sur le chemin du Soleil (zodiaque)' },
  bestIn: (m) => `Au mieux les soirs ${deFr(m)}`,
  brightestStar: (s) => ` ; étoile la plus brillante : ${s}`,
  whatHeading: 'Qu’est-ce qu’une constellation ?',
  what: 'Une constellation est une région du ciel, pas seulement une figure d’étoiles. En 1922, l’Union astronomique internationale en a fixé 88, et en 1930 elle a tracé des limites officielles pour que chaque point du ciel appartienne à une seule. Beaucoup viennent des traditions grecque et babylonienne ; celles de l’extrême sud ont été nommées par des navigateurs et des astronomes européens entre le XVIe et le XVIIIe siècle. Les étoiles d’une constellation sont en général à des distances très différentes de nous.',
  seeTonight: 'Le ciel de ce soir est sur la',
  brightestStarsLink: 'les étoiles les plus brillantes',
  and: 'et les étoiles elles-mêmes sur',
  listCredit: 'Données des étoiles et des figures : d3-celestial (BSD-3), étoiles jusqu’à la magnitude 5. Limites de l’UAI, via astronomy-engine.',
  inEnglish: ' (en anglais)',
  tonightHeading: (p) => `Visibles cette nuit depuis ${p}`,
  tonightLede: (w, now) => (now ? `Constellations à 20° ou plus au-dessus de l’horizon en ce moment (${w}), de la plus haute à la plus basse.` : `Constellations à 20° ou plus au-dessus de l’horizon à ${w}, environ une heure et demie après le coucher du Soleil, de la plus haute à la plus basse.`),
  height: (d, dir) => `à ${d}° de hauteur, vers le ${dir}`,
  sets: (t) => `se couche à ${t}`,
  neverSets: 'ne se couche jamais d’ici',
  overhead: 'presque au zénith',
  tonightNone: 'À cette heure, aucun centre de constellation n’est à 20° de hauteur d’ici.',
  dirs: { N: 'nord', NE: 'nord-est', E: 'est', SE: 'sud-est', S: 'sud', SW: 'sud-ouest', W: 'ouest', NW: 'nord-ouest' },
  tonightNote: 'Hauteurs et directions du centre de chaque constellation ; les grandes, comme l’Hydre ou l’Éridan, s’étendent loin de part et d’autre.',
};

export const CONSTELLATION_MESSAGES: Record<Locale, ConstellationMessages> = { en, es, pt, de, fr };
