/** One page per month's full moon (/full-moons/january and twins). Names follow North American almanacs. */
import type { Locale } from '../locales';

type Name =
  | 'Wolf Moon'
  | 'Snow Moon'
  | 'Worm Moon'
  | 'Pink Moon'
  | 'Flower Moon'
  | 'Strawberry Moon'
  | 'Buck Moon'
  | 'Sturgeon Moon'
  | 'Corn Moon'
  | 'Harvest Moon'
  | "Hunter's Moon"
  | 'Beaver Moon'
  | 'Cold Moon'
  | 'Blue Moon';

export interface FullMoonMonthMessages {
  metaTitle: (month: string, year: number, name: string) => string;
  description: (month: string, year: number, name: string) => string;
  title: (month: string, year: number) => string;
  lede: (name: string, date: string) => string;
  names: Record<string, string>;
  meanings: Record<Name, string>;
  facts: { when: string; distance: string; constellation: string };
  supermoon: string;
  micromoon: string;
  blue: (date: string) => string;
  eclipse: string;
  yourHeading: (place: string) => string;
  riseSet: (rise: string, set: string) => string;
  noRise: string;
  meaningHeading: (name: string) => string;
  yearsHeading: (month: string) => string;
  yearsCols: { year: string; date: string; name: string };
  otherMonths: string;
  byMonth: string;
  loading: string;
}

const en: FullMoonMonthMessages = {
  metaTitle: (m, y, n) => `Full moon ${m} ${y}: ${n}, date and time`,
  description: (m, y, n) =>
    `When the ${m} ${y} full moon (the ${n}) is where you are, when it rises and sets, how close it comes, and where the name comes from.`,
  title: (m, y) => `Full moon in ${m} ${y}`,
  lede: (n, d) => `The ${n} is full on ${d}. Here is the exact time where you are, when it rises and sets, and what the name means.`,
  names: {},
  meanings: {
    'Wolf Moon': 'Named for the wolves heard howling in the long nights of midwinter.',
    'Snow Moon': 'February often brings the heaviest snow of the year across much of North America.',
    'Worm Moon': 'As the ground thaws in March, earthworms come back to the surface.',
    'Pink Moon': 'Named for a pink wildflower, creeping phlox, that blooms early in spring. The Moon itself looks no pinker than usual.',
    'Flower Moon': 'May is when flowers are at their most plentiful in much of the northern hemisphere.',
    'Strawberry Moon': 'Wild strawberries ripen in June in North America.',
    'Buck Moon': 'In July male deer are growing new antlers.',
    'Sturgeon Moon': 'Sturgeon were easy to catch in the Great Lakes in late summer.',
    'Corn Moon': 'September is when corn is gathered in.',
    'Harvest Moon':
      'The full moon nearest the September equinox. For several evenings it rises soon after sunset, giving farmers extra light to bring in crops.',
    "Hunter's Moon": 'The full moon after the Harvest Moon, when fields are cleared and the hunting season begins.',
    'Beaver Moon': 'Beavers are busy building their winter lodges, and it was the time to set traps before the water froze.',
    'Cold Moon': 'December brings the longest, coldest nights near the winter solstice.',
    'Blue Moon': 'A second full moon in the same calendar month, which happens about every two and a half years. It is not blue.',
  },
  facts: { when: 'Full', distance: 'Distance from Earth', constellation: 'In the constellation' },
  supermoon: 'Close enough to count as a supermoon.',
  micromoon: 'Far enough to count as a micromoon.',
  blue: (d) => `A second full moon, a Blue Moon, follows on ${d}.`,
  eclipse: 'There is a lunar eclipse on this full moon.',
  yourHeading: (p) => `The night of the full moon in ${p}`,
  riseSet: (r, s) => `It rises ${r} and sets ${s}.`,
  noRise: 'From here the Moon stays up or stays down all day around the full moon.',
  meaningHeading: (n) => `Why it is called the ${n}`,
  yearsHeading: (m) => `${m} full moons in the coming years`,
  yearsCols: { year: 'Year', date: 'Date', name: 'Name' },
  byMonth: 'Full moon by month',
  otherMonths: 'Other months',
  loading: 'Working out the times…',
};

const es: FullMoonMonthMessages = {
  metaTitle: (m, y, n) => `Luna llena de ${m} de ${y}: ${n}`,
  description: (m, y, n) =>
    `Cuándo es la luna llena de ${m} de ${y} (la ${n}) donde estás, a qué hora sale y se pone, lo cerca que está y de dónde viene el nombre.`,
  title: (m, y) => `Luna llena de ${m} de ${y}`,
  lede: (n, d) => `La ${n} es el ${d}. Aquí tienes la hora exacta donde estás, cuándo sale y se pone y qué significa el nombre.`,
  names: {
    'Wolf Moon': 'Luna del Lobo',
    'Snow Moon': 'Luna de Nieve',
    'Worm Moon': 'Luna del Gusano',
    'Pink Moon': 'Luna Rosa',
    'Flower Moon': 'Luna de las Flores',
    'Strawberry Moon': 'Luna de Fresa',
    'Buck Moon': 'Luna del Ciervo',
    'Sturgeon Moon': 'Luna del Esturión',
    'Corn Moon': 'Luna del Maíz',
    'Harvest Moon': 'Luna de la Cosecha',
    "Hunter's Moon": 'Luna del Cazador',
    'Beaver Moon': 'Luna del Castor',
    'Cold Moon': 'Luna Fría',
    'Blue Moon': 'Luna Azul',
  },
  meanings: {
    'Wolf Moon': 'Por los lobos que se oían aullar en las largas noches de pleno invierno.',
    'Snow Moon': 'Febrero suele traer las mayores nevadas del año en gran parte de Norteamérica.',
    'Worm Moon': 'Al deshelarse la tierra en marzo, las lombrices vuelven a la superficie.',
    'Pink Moon': 'Por una flor silvestre rosa, el flox, que florece a principios de primavera. La Luna no se ve más rosa de lo normal.',
    'Flower Moon': 'En mayo las flores están en su momento de mayor abundancia en gran parte del hemisferio norte.',
    'Strawberry Moon': 'Las fresas silvestres maduran en junio en Norteamérica.',
    'Buck Moon': 'En julio a los ciervos machos les crecen las astas nuevas.',
    'Sturgeon Moon': 'Los esturiones eran fáciles de pescar en los Grandes Lagos a finales del verano.',
    'Corn Moon': 'Septiembre es el mes de recoger el maíz.',
    'Harvest Moon':
      'La luna llena más cercana al equinoccio de septiembre. Durante varias tardes sale poco después de la puesta de sol y daba a los agricultores luz extra para la cosecha.',
    "Hunter's Moon": 'La luna llena que sigue a la de la Cosecha, con los campos ya despejados y la temporada de caza empezando.',
    'Beaver Moon': 'Los castores construyen sus refugios de invierno, y era el momento de poner trampas antes de que se helara el agua.',
    'Cold Moon': 'Diciembre trae las noches más largas y frías, cerca del solsticio de invierno.',
    'Blue Moon': 'Una segunda luna llena en el mismo mes, algo que ocurre más o menos cada dos años y medio. No es azul.',
  },
  facts: { when: 'Llena', distance: 'Distancia a la Tierra', constellation: 'En la constelación de' },
  supermoon: 'Lo bastante cerca para considerarse superluna.',
  micromoon: 'Lo bastante lejos para considerarse microluna.',
  blue: (d) => `Le sigue una segunda luna llena, una Luna Azul, el ${d}.`,
  eclipse: 'En esta luna llena hay un eclipse lunar.',
  yourHeading: (p) => `La noche de luna llena en ${p}`,
  riseSet: (r, s) => `Sale ${r} y se pone ${s}.`,
  noRise: 'Desde aquí la Luna no sale o no se pone en torno a la luna llena.',
  meaningHeading: (n) => `Por qué se llama ${n}`,
  yearsHeading: (m) => `Lunas llenas de ${m} en los próximos años`,
  yearsCols: { year: 'Año', date: 'Fecha', name: 'Nombre' },
  byMonth: 'Luna llena por meses',
  otherMonths: 'Otros meses',
  loading: 'Calculando las horas…',
};

const pt: FullMoonMonthMessages = {
  metaTitle: (m, y, n) => `Lua cheia de ${m} de ${y}: ${n}, data e hora`,
  description: (m, y, n) =>
    `Quando é a lua cheia de ${m} de ${y} (a ${n}) onde você está, quando nasce e se põe, o quanto chega perto e de onde vem o nome.`,
  title: (m, y) => `Lua cheia de ${m} de ${y}`,
  lede: (n, d) => `A ${n} acontece em ${d}. Veja a hora exata onde você está, quando ela nasce e se põe e o que o nome significa.`,
  names: {
    'Wolf Moon': 'Lua do Lobo',
    'Snow Moon': 'Lua da Neve',
    'Worm Moon': 'Lua da Minhoca',
    'Pink Moon': 'Lua Rosa',
    'Flower Moon': 'Lua das Flores',
    'Strawberry Moon': 'Lua do Morango',
    'Buck Moon': 'Lua do Cervo',
    'Sturgeon Moon': 'Lua do Esturjão',
    'Corn Moon': 'Lua do Milho',
    'Harvest Moon': 'Lua da Colheita',
    "Hunter's Moon": 'Lua do Caçador',
    'Beaver Moon': 'Lua do Castor',
    'Cold Moon': 'Lua Fria',
    'Blue Moon': 'Lua Azul',
  },
  meanings: {
    'Wolf Moon': 'Pelos lobos ouvidos uivando nas longas noites do auge do inverno.',
    'Snow Moon': 'Fevereiro costuma trazer as maiores nevascas do ano em grande parte da América do Norte.',
    'Worm Moon': 'Com o degelo em março, as minhocas voltam à superfície.',
    'Pink Moon': 'Por uma flor silvestre rosa, o flox, que floresce no início da primavera. A Lua não fica mais rosada que o normal.',
    'Flower Moon': 'Maio é quando as flores estão mais abundantes em grande parte do hemisfério norte.',
    'Strawberry Moon': 'Os morangos silvestres amadurecem em junho na América do Norte.',
    'Buck Moon': 'Em julho os cervos machos estão com chifres novos crescendo.',
    'Sturgeon Moon': 'Os esturjões eram fáceis de pescar nos Grandes Lagos no fim do verão.',
    'Corn Moon': 'Setembro é a época de colher o milho.',
    'Harvest Moon':
      'A lua cheia mais próxima do equinócio de setembro. Por várias noites ela nasce logo depois do pôr do sol e dava aos agricultores luz extra para a colheita.',
    "Hunter's Moon": 'A lua cheia depois da Lua da Colheita, com os campos limpos e o início da temporada de caça.',
    'Beaver Moon': 'Os castores constroem suas tocas de inverno, e era hora de armar armadilhas antes de a água congelar.',
    'Cold Moon': 'Dezembro traz as noites mais longas e frias, perto do solstício de inverno.',
    'Blue Moon': 'Uma segunda lua cheia no mesmo mês, o que acontece mais ou menos a cada dois anos e meio. Ela não é azul.',
  },
  facts: { when: 'Cheia', distance: 'Distância da Terra', constellation: 'Na constelação de' },
  supermoon: 'Perto o bastante para contar como superlua.',
  micromoon: 'Longe o bastante para contar como microlua.',
  blue: (d) => `Uma segunda lua cheia, uma Lua Azul, vem em ${d}.`,
  eclipse: 'Há um eclipse lunar nesta lua cheia.',
  yourHeading: (p) => `A noite de lua cheia em ${p}`,
  riseSet: (r, s) => `Ela nasce ${r} e se põe ${s}.`,
  noRise: 'Daqui a Lua fica sempre acima ou sempre abaixo do horizonte perto da lua cheia.',
  meaningHeading: (n) => `Por que se chama ${n}`,
  yearsHeading: (m) => `Luas cheias de ${m} nos próximos anos`,
  yearsCols: { year: 'Ano', date: 'Data', name: 'Nome' },
  byMonth: 'Lua cheia por mês',
  otherMonths: 'Outros meses',
  loading: 'Calculando os horários…',
};

const de: FullMoonMonthMessages = {
  metaTitle: (m, y, n) => `Vollmond ${m} ${y}: ${n}, Datum und Uhrzeit`,
  description: (m, y, n) =>
    `Wann der Vollmond im ${m} ${y} (${n}) an Ihrem Ort ist, wann er auf- und untergeht, wie nah er kommt und woher der Name stammt.`,
  title: (m, y) => `Vollmond im ${m} ${y}`,
  lede: (n, d) =>
    `${n}: Vollmond am ${d}. Hier finden Sie die genaue Uhrzeit an Ihrem Ort, Mondaufgang und -untergang und die Bedeutung des Namens.`,
  names: {
    'Wolf Moon': 'Wolfsmond',
    'Snow Moon': 'Schneemond',
    'Worm Moon': 'Wurmmond',
    'Pink Moon': 'Rosa Mond',
    'Flower Moon': 'Blumenmond',
    'Strawberry Moon': 'Erdbeermond',
    'Buck Moon': 'Hirschmond',
    'Sturgeon Moon': 'Störmond',
    'Corn Moon': 'Maismond',
    'Harvest Moon': 'Erntemond',
    "Hunter's Moon": 'Jägermond',
    'Beaver Moon': 'Bibermond',
    'Cold Moon': 'Kalter Mond',
    'Blue Moon': 'Blauer Mond',
  },
  meanings: {
    'Wolf Moon': 'Nach den Wölfen, die man in den langen Nächten des Hochwinters heulen hörte.',
    'Snow Moon': 'Im Februar fällt in weiten Teilen Nordamerikas oft der meiste Schnee des Jahres.',
    'Worm Moon': 'Wenn der Boden im März auftaut, kommen die Regenwürmer wieder an die Oberfläche.',
    'Pink Moon': 'Nach einer rosa Wildblume, dem Polster-Phlox, der früh im Frühling blüht. Der Mond selbst ist nicht rosa.',
    'Flower Moon': 'Im Mai blühen in weiten Teilen der Nordhalbkugel die meisten Blumen.',
    'Strawberry Moon': 'Im Juni reifen in Nordamerika die wilden Erdbeeren.',
    'Buck Moon': 'Im Juli wachsen den Hirschen neue Geweihe.',
    'Sturgeon Moon': 'Störe ließen sich im Spätsommer in den Großen Seen leicht fangen.',
    'Corn Moon': 'Im September wird der Mais geerntet.',
    'Harvest Moon':
      'Der Vollmond, der der Tagundnachtgleiche im September am nächsten liegt. Mehrere Abende lang geht er kurz nach Sonnenuntergang auf und gab den Bauern zusätzliches Licht für die Ernte.',
    "Hunter's Moon": 'Der Vollmond nach dem Erntemond, wenn die Felder abgeerntet sind und die Jagdzeit beginnt.',
    'Beaver Moon': 'Die Biber bauen ihre Winterburgen, und es war Zeit, Fallen zu stellen, bevor das Wasser zufror.',
    'Cold Moon': 'Im Dezember kommen um die Wintersonnenwende die längsten, kältesten Nächte.',
    'Blue Moon': 'Ein zweiter Vollmond im selben Kalendermonat, etwa alle zweieinhalb Jahre. Er ist nicht blau.',
  },
  facts: { when: 'Vollmond', distance: 'Entfernung zur Erde', constellation: 'Im Sternbild' },
  supermoon: 'Nah genug, um als Supermond zu gelten.',
  micromoon: 'Weit genug, um als Minimond zu gelten.',
  blue: (d) => `Am ${d} folgt ein zweiter Vollmond, ein Blauer Mond.`,
  eclipse: 'Bei diesem Vollmond gibt es eine Mondfinsternis.',
  yourHeading: (p) => `Die Vollmondnacht in ${p}`,
  riseSet: (r, s) => `Er geht ${r} auf und ${s} unter.`,
  noRise: 'Von hier aus geht der Mond um den Vollmond herum nicht auf oder nicht unter.',
  meaningHeading: (n) => `Warum er ${n} heißt`,
  yearsHeading: (m) => `Vollmonde im ${m} der nächsten Jahre`,
  yearsCols: { year: 'Jahr', date: 'Datum', name: 'Name' },
  byMonth: 'Vollmond nach Monaten',
  otherMonths: 'Andere Monate',
  loading: 'Die Zeiten werden berechnet…',
};

/** "de mars", but "d’avril", "d’août", "d’octobre". */
const deFr = (m: string) => (/^[aeiouâéèêîôh]/i.test(m) ? `d’${m}` : `de ${m}`);

const fr: FullMoonMonthMessages = {
  // Under 60 characters: "date et heure" goes when the name is long (Lune des moissons).
  metaTitle: (m, y, n) => (`Pleine lune en ${m} ${y} : ${n}, date et heure`.length <= 60 ? `Pleine lune en ${m} ${y} : ${n}, date et heure` : `Pleine lune en ${m} ${y} : ${n}`),
  description: (m, y, n) =>
    `Quand a lieu la pleine lune ${deFr(m)} ${y} (la ${n}) chez vous, à quelle heure elle se lève et se couche, sa distance et l’origine du nom.`,
  title: (m, y) => `Pleine lune en ${m} ${y}`,
  lede: (n, d) => `La ${n} a lieu le ${d}. Voici l’heure exacte chez vous, son lever et son coucher, et ce que signifie son nom.`,
  names: {
    'Wolf Moon': 'Lune du loup',
    'Snow Moon': 'Lune des neiges',
    'Worm Moon': 'Lune du ver',
    'Pink Moon': 'Lune rose',
    'Flower Moon': 'Lune des fleurs',
    'Strawberry Moon': 'Lune des fraises',
    'Buck Moon': 'Lune du cerf',
    'Sturgeon Moon': 'Lune de l’esturgeon',
    'Corn Moon': 'Lune du maïs',
    'Harvest Moon': 'Lune des moissons',
    "Hunter's Moon": 'Lune du chasseur',
    'Beaver Moon': 'Lune du castor',
    'Cold Moon': 'Lune froide',
    'Blue Moon': 'Lune bleue',
  },
  meanings: {
    'Wolf Moon': 'Pour les loups qu’on entendait hurler pendant les longues nuits du cœur de l’hiver.',
    'Snow Moon': 'Février apporte souvent les plus fortes chutes de neige de l’année dans une grande partie de l’Amérique du Nord.',
    'Worm Moon': 'Quand le sol dégèle en mars, les vers de terre remontent à la surface.',
    'Pink Moon':
      'Pour une fleur sauvage rose, le phlox mousse, qui fleurit au début du printemps. La Lune n’est pas plus rose que d’habitude.',
    'Flower Moon': 'En mai, les fleurs sont les plus abondantes dans une grande partie de l’hémisphère nord.',
    'Strawberry Moon': 'Les fraises sauvages mûrissent en juin en Amérique du Nord.',
    'Buck Moon': 'En juillet, les bois des cerfs repoussent.',
    'Sturgeon Moon': 'Les esturgeons étaient faciles à pêcher dans les Grands Lacs à la fin de l’été.',
    'Corn Moon': 'Septembre est le mois de la récolte du maïs.',
    'Harvest Moon':
      'La pleine lune la plus proche de l’équinoxe de septembre. Plusieurs soirs de suite, elle se lève peu après le coucher du soleil et donnait aux agriculteurs plus de lumière pour les moissons.',
    "Hunter's Moon": 'La pleine lune qui suit la Lune des moissons, quand les champs sont dégagés et que la chasse commence.',
    'Beaver Moon': 'Les castors construisent leurs huttes d’hiver, et c’était le moment de poser les pièges avant le gel.',
    'Cold Moon': 'Décembre apporte les nuits les plus longues et les plus froides, près du solstice d’hiver.',
    'Blue Moon': 'Une deuxième pleine lune dans le même mois, ce qui arrive environ tous les deux ans et demi. Elle n’est pas bleue.',
  },
  facts: { when: 'Pleine', distance: 'Distance à la Terre', constellation: 'Dans la constellation' },
  supermoon: 'Assez proche pour compter comme une super lune.',
  micromoon: 'Assez lointaine pour compter comme une micro lune.',
  blue: (d) => `Une deuxième pleine lune, une Lune bleue, suit le ${d}.`,
  eclipse: 'Il y a une éclipse de Lune lors de cette pleine lune.',
  yourHeading: (p) => `La nuit de pleine lune à ${p}`,
  riseSet: (r, s) => `Elle se lève ${r} et se couche ${s}.`,
  noRise: 'D’ici, la Lune reste levée ou couchée toute la journée autour de la pleine lune.',
  meaningHeading: (n) => `Pourquoi on l’appelle ${n}`,
  yearsHeading: (m) => `Les pleines lunes ${deFr(m)} des prochaines années`,
  yearsCols: { year: 'Année', date: 'Date', name: 'Nom' },
  byMonth: 'Pleine lune par mois',
  otherMonths: 'Autres mois',
  loading: 'Calcul des horaires…',
};

export const FULL_MOON_MONTH_MESSAGES: Record<Locale, FullMoonMonthMessages> = { en, es, pt, de, fr };
