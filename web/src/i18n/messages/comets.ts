/** Comets (/comets and twins): the brightest now, when to look, and which will brighten this year. */
import type { Locale } from '../locales';
import type { Faq } from '../../lib/faqs';

/** What a comet of a given magnitude needs (the page's "Needs" column). */
export type CometGear = 'eye' | 'eyeDark' | 'binoculars' | 'small' | 'large';

export interface CometsMessages {
  path: string;
  metaTitle: string;
  description: string;
  pageTitle: string;
  crumb: string;
  title: string;
  lede: string;
  loading: string;
  errorTitle: string;
  errorText: string;
  brightestNow: string;
  /** By the English words of cometBrightnessWords(). */
  brightness: Record<string, string>;
  predicted: (mag: string, words: string, constellation: string, au: string) => string;
  noneVisible: string;
  source: string;
  listHeading: (place: string | null) => string;
  tableRegion: string;
  tableCaption: string;
  cols: [string, string, string, string, string];
  gear: Record<CometGear, string>;
  tooClose: string;
  bestAt: (when: string, alt: number, dir: string) => string;
  notUp: string;
  magNote: string;
  /** Shown without the live list too (so in the prerendered page): how to read the table. */
  readHeading: string;
  read: string;
  comingHeading: string;
  comingNone: string;
  comingRow: (mag: string, month: string, constellation: string, lowInTwilight: boolean) => string;
  whatHeading: string;
  what: string;
  seeHeading: string;
  /** [before, Moon link, after] */
  see: [string, string, string];
  credit: [string, string, string];
  faq: Faq[];
}

const en: CometsMessages = {
  path: '/comets',
  metaTitle: 'Comets visible now: brightness and where to look',
  description:
    'The brightest comets right now with predicted brightness, the best time and direction to look from your location, and comets expected to brighten this year.',
  pageTitle: 'Comets',
  crumb: 'Comets',
  title: 'Comets visible now',
  lede: 'Which comets are brightest right now, whether you can see them from where you are, and which are expected to brighten over the next year.',
  loading: 'Loading comets…',
  errorTitle: 'The comet list is unavailable',
  errorText: '',
  brightestNow: 'Brightest comet now',
  brightness: {},
  predicted: (m, w, c, au) => `Predicted magnitude ${m}: ${w.toLowerCase()}. In ${c}, ${au} AU from Earth.`,
  noneVisible:
    'No comet is bright enough to see without a telescope or binoculars right now. Bright comets are rare and often found only weeks ahead; this page updates daily.',
  source: 'NASA/JPL Small-Body Database (copied daily)',
  listHeading: (p) => `The 10 brightest, and when to look from ${p ?? 'your place'}`,
  tableRegion: 'Brightest comets, scrolls sideways on small screens',
  tableCaption: 'Comets ranked by predicted brightness, with where they are and the best time to look tonight',
  cols: ['Comet', 'Magnitude', 'Needs', 'Constellation', 'Best time in the next 24 h'],
  gear: {
    eye: 'Naked eye',
    eyeDark: 'Naked eye (dark sky) or binoculars',
    binoculars: 'Binoculars',
    small: 'Small telescope',
    large: 'Large telescope',
  },
  tooClose: 'Too close to the Sun',
  bestAt: (w, a, d) => `${w}, ${a}° up in the ${d}`,
  notUp: 'Not up in darkness',
  magNote:
    'Magnitude is brightness on the astronomers’ scale: smaller is brighter, and the faintest stars you can see from a dark place are about 6. Comets are spread out, so they look fainter than a star of the same number. Predictions use JPL’s brightness formula and can be off by a magnitude or more.',
  readHeading: 'Reading the list',
  read:
    'The table ranks the known comets by the brightness JPL’s formula predicts for today. “Needs” says what it takes to see each one: the naked eye down to about magnitude 4, a dark sky or binoculars to 6, binoculars to 9, a small telescope to 12 and a large telescope beyond. “Best time” is the moment in the next 24 hours when the comet stands highest, at least 8° up, while the Sun is more than 12° below your horizon. A comet less than 20° from the Sun is lost in its glare, and the table says so. The list of comets expected to brighten checks every known comet every five days for the next 12 months.',
  comingHeading: 'Expected to brighten in the next year',
  comingNone:
    'None of the known comets is predicted to get brighter than magnitude 11 in the next 12 months. A newly found comet can change that at any time.',
  comingRow: (m, mo, c, low) => `about magnitude ${m} around ${mo}, in ${c}${low ? ' (low in twilight)' : ''}`,
  whatHeading: 'What a comet is',
  what: 'A comet is a lump of ice and dust a few kilometres across, left over from the birth of the planets. Most of the time it is frozen and dark, far from the Sun. As it comes closer, sunlight turns the ice to gas, which carries dust off with it: the glowing cloud around it is the coma, and the Sun’s light and the solar wind push out the tails, which always point away from the Sun.',
  seeHeading: 'How to see one',
  see: [
    'Use the best time and direction from the table, from somewhere dark and away from lights, with the Moon out of the way if you can (see ',
    'tonight’s Moon',
    '). A comet looks like a small fuzzy smudge, not a moving streak: it moves against the stars only from night to night. Binoculars help with anything fainter than about magnitude 5.',
  ],
  credit: ['Orbits and brightness parameters from the ', 'NASA/JPL Small-Body Database', '. Positions calculated in your browser.'],
  faq: [],
};

const es: CometsMessages = {
  path: '/es/cometas',
  metaTitle: 'Cometas visibles hoy: brillo y hacia dónde mirar',
  description:
    'Los cometas más brillantes ahora, con su brillo previsto, la mejor hora y dirección para verlos desde tu ciudad y los que se espera que brillen más este año.',
  pageTitle: 'Cometas visibles hoy: brillo y hacia dónde mirar',
  crumb: 'Cometas',
  title: 'Cometas visibles hoy',
  lede: 'Qué cometas brillan más ahora, si puedes verlos desde donde estás y cuáles se espera que ganen brillo durante el próximo año.',
  loading: 'Cargando los cometas…',
  errorTitle: 'La lista de cometas no está disponible',
  errorText: 'No se pudo cargar la lista de cometas. Inténtalo de nuevo en unos minutos.',
  brightestNow: 'El cometa más brillante ahora',
  brightness: {
    'Brightness not predicted': 'Sin previsión de brillo',
    'Easy to see with the naked eye from a dark place': 'Fácil de ver a simple vista desde un lugar oscuro',
    'At the limit of the naked eye in a dark sky; easy in binoculars': 'En el límite de la vista con cielo oscuro; fácil con prismáticos',
    'Binoculars or a small telescope': 'Con prismáticos o un telescopio pequeño',
    'A small telescope': 'Con un telescopio pequeño',
    'A large telescope': 'Con un telescopio grande',
  },
  predicted: (m, w, c, au) => `Magnitud prevista ${m}: ${w.toLowerCase()}. En la constelación de ${c}, a ${au} UA de la Tierra.`,
  noneVisible:
    'Ahora mismo ningún cometa es lo bastante brillante para verlo sin telescopio o prismáticos. Los cometas brillantes son raros y a menudo se descubren solo unas semanas antes; esta página se actualiza a diario.',
  source: 'NASA/JPL Small-Body Database (copia diaria)',
  listHeading: (p) => (p ? `Los 10 más brillantes y cuándo mirar desde ${p}` : 'Los 10 más brillantes y cuándo mirar desde tu lugar'),
  tableRegion: 'Cometas más brillantes; en pantallas pequeñas se desplaza de lado',
  tableCaption: 'Cometas ordenados por brillo previsto, con su posición y la mejor hora para mirar esta noche',
  cols: ['Cometa', 'Magnitud', 'Qué hace falta', 'Constelación', 'Mejor momento en las próximas 24 h'],
  gear: {
    eye: 'A simple vista',
    eyeDark: 'A simple vista (cielo oscuro) o prismáticos',
    binoculars: 'Prismáticos',
    small: 'Telescopio pequeño',
    large: 'Telescopio grande',
  },
  tooClose: 'Demasiado cerca del Sol',
  bestAt: (w, a, d) => `${w}, a ${a}° de altura hacia el ${d}`,
  notUp: 'No está alto de noche',
  magNote:
    'La magnitud es el brillo en la escala de los astrónomos: cuanto menor, más brillante, y las estrellas más débiles que se ven desde un lugar oscuro son de magnitud 6, más o menos. Los cometas son objetos extensos, así que parecen más débiles que una estrella de la misma magnitud. Las previsiones usan la fórmula de brillo del JPL y pueden fallar en una magnitud o más.',
  readHeading: 'Cómo leer la lista',
  read:
    'La tabla ordena los cometas conocidos por el brillo que la fórmula del JPL prevé para hoy. «Qué hace falta» indica lo necesario para ver cada uno: a simple vista hasta la magnitud 4, más o menos; cielo oscuro o prismáticos hasta la 6; prismáticos hasta la 9; un telescopio pequeño hasta la 12, y uno grande más allá. «Mejor momento» es el instante de las próximas 24 horas en que el cometa está más alto, a 8° como mínimo, con el Sol a más de 12° bajo tu horizonte. Un cometa a menos de 20° del Sol se pierde en su resplandor, y la tabla lo dice. La lista de cometas que ganarán brillo revisa cada cometa conocido cada cinco días durante los próximos 12 meses.',
  comingHeading: 'Los que ganarán brillo en el próximo año',
  comingNone:
    'No se prevé que ningún cometa conocido brille más que la magnitud 11 en los próximos 12 meses. Un cometa recién descubierto puede cambiarlo en cualquier momento.',
  comingRow: (m, mo, c, low) => `magnitud ${m} hacia ${mo}, en la constelación de ${c}${low ? ' (bajo, en el crepúsculo)' : ''}`,
  whatHeading: 'Qué es un cometa',
  what: 'Un cometa es un bloque de hielo y polvo de unos pocos kilómetros, resto del nacimiento de los planetas. Casi siempre está congelado y oscuro, lejos del Sol. Al acercarse, la luz solar convierte el hielo en gas, que arrastra polvo consigo: la nube luminosa que lo rodea es la coma, y la luz del Sol y el viento solar empujan las colas, que siempre apuntan en dirección contraria al Sol.',
  seeHeading: 'Cómo ver uno',
  see: [
    'Usa la mejor hora y dirección de la tabla, desde un lugar oscuro y lejos de luces, y con la Luna fuera del cielo si puedes (consulta ',
    'la fase lunar de hoy',
    '). Un cometa parece una pequeña mancha difusa, no un trazo que se mueve: solo se desplaza entre las estrellas de una noche a otra. Con prismáticos verás mejor cualquiera más débil que la magnitud 5, aproximadamente.',
  ],
  credit: ['Órbitas y parámetros de brillo de la ', 'NASA/JPL Small-Body Database', '. Posiciones calculadas en tu navegador.'],
  faq: [
    {
      q: '¿Hay algún cometa visible ahora?',
      a: 'La lista muestra los cometas que hoy brillan lo suficiente para verlos con prismáticos o telescopio, y hacia dónde mirar. Los cometas brillantes a simple vista son raros: aparecen cada pocos años y su brillo es difícil de prever.',
    },
    {
      q: '¿Cuándo volverá el cometa Halley?',
      a: 'En 2061. Vuelve cada 76 años, más o menos; su última visita fue en 1986.',
    },
  ],
};

const pt: CometsMessages = {
  path: '/pt/cometas',
  metaTitle: 'Cometas visíveis hoje: brilho e para onde olhar',
  description:
    'Os cometas mais brilhantes agora, com o brilho previsto, o melhor horário e direção para vê-los da sua cidade e os que devem ficar mais brilhantes este ano.',
  pageTitle: 'Cometas visíveis hoje: brilho e para onde olhar',
  crumb: 'Cometas',
  title: 'Cometas visíveis hoje',
  lede: 'Quais cometas estão mais brilhantes agora, se dá para vê-los de onde você está e quais devem ganhar brilho ao longo do próximo ano.',
  loading: 'Carregando os cometas…',
  errorTitle: 'A lista de cometas não está disponível',
  errorText: 'Não foi possível carregar a lista de cometas. Tente de novo em alguns minutos.',
  brightestNow: 'O cometa mais brilhante agora',
  brightness: {
    'Brightness not predicted': 'Brilho sem previsão',
    'Easy to see with the naked eye from a dark place': 'Fácil de ver a olho nu de um lugar escuro',
    'At the limit of the naked eye in a dark sky; easy in binoculars': 'No limite do olho nu com céu escuro; fácil com binóculos',
    'Binoculars or a small telescope': 'Com binóculos ou um telescópio pequeno',
    'A small telescope': 'Com um telescópio pequeno',
    'A large telescope': 'Com um telescópio grande',
  },
  predicted: (m, w, c, au) => `Magnitude prevista ${m}: ${w.toLowerCase()}. Na constelação de ${c}, a ${au} UA da Terra.`,
  noneVisible:
    'Nenhum cometa está brilhante o bastante para ser visto sem telescópio ou binóculos agora. Cometas brilhantes são raros e muitas vezes só são descobertos algumas semanas antes; esta página é atualizada todo dia.',
  source: 'NASA/JPL Small-Body Database (cópia diária)',
  listHeading: (p) => (p ? `Os 10 mais brilhantes e quando olhar (${p})` : 'Os 10 mais brilhantes e quando olhar do seu lugar'),
  tableRegion: 'Cometas mais brilhantes; em telas pequenas rola para o lado',
  tableCaption: 'Cometas por ordem de brilho previsto, com a posição e o melhor horário para olhar esta noite',
  cols: ['Cometa', 'Magnitude', 'O que é preciso', 'Constelação', 'Melhor horário nas próximas 24 h'],
  gear: {
    eye: 'A olho nu',
    eyeDark: 'A olho nu (céu escuro) ou binóculos',
    binoculars: 'Binóculos',
    small: 'Telescópio pequeno',
    large: 'Telescópio grande',
  },
  tooClose: 'Perto demais do Sol',
  bestAt: (w, a, d) => `${w}, a ${a}° de altura, para o ${d}`,
  notUp: 'Não está alto à noite',
  magNote:
    'A magnitude é o brilho na escala dos astrônomos: quanto menor, mais brilhante, e as estrelas mais fracas que se veem de um lugar escuro têm magnitude 6, mais ou menos. Os cometas são espalhados, por isso parecem mais fracos que uma estrela de mesma magnitude. As previsões usam a fórmula de brilho do JPL e podem errar por uma magnitude ou mais.',
  readHeading: 'Como ler a lista',
  read:
    'A tabela ordena os cometas conhecidos pelo brilho que a fórmula do JPL prevê para hoje. “O que é preciso” diz o que é necessário para ver cada um: a olho nu até a magnitude 4, mais ou menos; céu escuro ou binóculos até 6; binóculos até 9; um telescópio pequeno até 12 e um grande além disso. “Melhor horário” é o momento das próximas 24 horas em que o cometa fica mais alto, a pelo menos 8°, com o Sol mais de 12° abaixo do seu horizonte. Um cometa a menos de 20° do Sol se perde no brilho dele, e a tabela avisa. A lista de cometas que devem ganhar brilho verifica cada cometa conhecido a cada cinco dias nos próximos 12 meses.',
  comingHeading: 'Os que devem ganhar brilho no próximo ano',
  comingNone:
    'Nenhum cometa conhecido deve ficar mais brilhante que a magnitude 11 nos próximos 12 meses. Um cometa recém-descoberto pode mudar isso a qualquer momento.',
  comingRow: (m, mo, c, low) => `cerca de magnitude ${m} por volta de ${mo}, na constelação de ${c}${low ? ' (baixo, no crepúsculo)' : ''}`,
  whatHeading: 'O que é um cometa',
  what: 'Um cometa é um bloco de gelo e poeira de alguns quilômetros, sobra do nascimento dos planetas. Quase sempre fica congelado e escuro, longe do Sol. Quando se aproxima, a luz do Sol transforma o gelo em gás, que leva a poeira junto: a nuvem brilhante em volta é a coma, e a luz do Sol e o vento solar empurram as caudas, que sempre apontam para longe do Sol.',
  seeHeading: 'Como ver um',
  see: [
    'Use o melhor horário e a direção da tabela, de um lugar escuro e longe de luzes, com a Lua fora do céu se possível (veja ',
    'a fase da Lua hoje',
    '). Um cometa parece uma manchinha difusa, não um risco em movimento: ele só se desloca entre as estrelas de uma noite para outra. Binóculos ajudam com qualquer um mais fraco que a magnitude 5, mais ou menos.',
  ],
  credit: ['Órbitas e parâmetros de brilho da ', 'NASA/JPL Small-Body Database', '. Posições calculadas no seu navegador.'],
  faq: [
    {
      q: 'Tem algum cometa visível agora?',
      a: 'A lista mostra os cometas que estão brilhantes o bastante para binóculos ou telescópio, e para onde olhar. Cometas brilhantes a olho nu são raros, aparecem a cada poucos anos, e o brilho deles é difícil de prever.',
    },
    {
      q: 'Quando o cometa Halley vai voltar?',
      a: 'Em 2061. Ele volta a cada 76 anos, mais ou menos; a última passagem foi em 1986.',
    },
  ],
};

const de: CometsMessages = {
  path: '/de/kometen',
  metaTitle: 'Kometen heute sichtbar: Helligkeit und wohin Sie schauen',
  description:
    'Die hellsten Kometen jetzt mit vorhergesagter Helligkeit, der besten Zeit und Richtung für Ihren Ort und den Kometen, die in diesem Jahr heller werden sollen.',
  pageTitle: 'Kometen heute sichtbar: Helligkeit und wohin Sie schauen',
  crumb: 'Kometen',
  title: 'Sichtbare Kometen',
  lede: 'Welche Kometen gerade am hellsten sind, ob Sie sie von Ihrem Ort aus sehen können und welche im nächsten Jahr heller werden sollen.',
  loading: 'Kometen werden geladen…',
  errorTitle: 'Die Kometenliste ist nicht verfügbar',
  errorText: 'Die Kometenliste ließ sich nicht laden. Versuchen Sie es in ein paar Minuten noch einmal.',
  brightestNow: 'Der hellste Komet jetzt',
  brightness: {
    'Brightness not predicted': 'Helligkeit nicht vorhergesagt',
    'Easy to see with the naked eye from a dark place': 'An einem dunklen Ort leicht mit bloßem Auge zu sehen',
    'At the limit of the naked eye in a dark sky; easy in binoculars': 'Bei dunklem Himmel an der Grenze des bloßen Auges; im Fernglas leicht',
    'Binoculars or a small telescope': 'Im Fernglas oder kleinen Teleskop',
    'A small telescope': 'Im kleinen Teleskop',
    'A large telescope': 'Im großen Teleskop',
  },
  predicted: (m, w, c, au) => `Vorhergesagte Helligkeit ${m} mag: ${w.charAt(0).toLowerCase() + w.slice(1)}. Im Sternbild ${c}, ${au} AE von der Erde.`,
  noneVisible:
    'Derzeit ist kein Komet hell genug, um ihn ohne Teleskop oder Fernglas zu sehen. Helle Kometen sind selten und werden oft erst wenige Wochen vorher entdeckt; diese Seite wird täglich aktualisiert.',
  source: 'NASA/JPL Small-Body Database (tägliche Kopie)',
  listHeading: (p) => (p ? `Die 10 hellsten und wann Sie in ${p} schauen` : 'Die 10 hellsten und wann Sie an Ihrem Ort schauen'),
  tableRegion: 'Hellste Kometen, auf kleinen Bildschirmen seitlich scrollbar',
  tableCaption: 'Kometen nach vorhergesagter Helligkeit, mit Position und der besten Zeit für heute Nacht',
  cols: ['Komet', 'Helligkeit', 'Benötigt', 'Sternbild', 'Beste Zeit in den nächsten 24 Std.'],
  gear: {
    eye: 'Bloßes Auge',
    eyeDark: 'Bloßes Auge (dunkler Himmel) oder Fernglas',
    binoculars: 'Fernglas',
    small: 'Kleines Teleskop',
    large: 'Großes Teleskop',
  },
  tooClose: 'Zu nah an der Sonne',
  bestAt: (w, a, d) => `${w}, ${a}° hoch im ${d}`,
  notUp: 'Nachts nicht über dem Horizont',
  magNote:
    'Die Magnitude (mag) ist die Helligkeit auf der Skala der Astronomen: Kleinere Zahlen sind heller, und die schwächsten Sterne, die Sie an einem dunklen Ort sehen, haben etwa 6 mag. Kometen sind flächig, daher wirken sie schwächer als ein Stern gleicher Helligkeit. Die Vorhersagen beruhen auf der Helligkeitsformel des JPL und können um eine Größenklasse oder mehr danebenliegen.',
  readHeading: 'So lesen Sie die Liste',
  read:
    'Die Tabelle ordnet die bekannten Kometen nach der Helligkeit, die die Formel des JPL für heute vorhersagt. „Benötigt“ sagt, was Sie brauchen, um jeden zu sehen: das bloße Auge bis etwa 4 mag, einen dunklen Himmel oder ein Fernglas bis 6, ein Fernglas bis 9, ein kleines Teleskop bis 12 und darüber hinaus ein großes. „Beste Zeit“ ist der Moment in den nächsten 24 Stunden, in dem der Komet am höchsten steht, mindestens 8° hoch, während die Sonne mehr als 12° unter Ihrem Horizont ist. Ein Komet, der weniger als 20° von der Sonne entfernt ist, geht in ihrem Glanz unter; die Tabelle sagt das. Die Liste der Kometen, die heller werden sollen, prüft jeden bekannten Kometen alle fünf Tage für die nächsten 12 Monate.',
  comingHeading: 'Werden im nächsten Jahr heller',
  comingNone:
    'Für keinen bekannten Kometen wird in den nächsten 12 Monaten eine Helligkeit über 11 mag vorhergesagt. Ein neu entdeckter Komet kann das jederzeit ändern.',
  comingRow: (m, mo, c, low) => `etwa ${m} mag um ${mo}, im Sternbild ${c}${low ? ' (tief in der Dämmerung)' : ''}`,
  whatHeading: 'Was ein Komet ist',
  what: 'Ein Komet ist ein Brocken aus Eis und Staub von wenigen Kilometern Größe, übrig geblieben von der Entstehung der Planeten. Meist ist er gefroren und dunkel, weit weg von der Sonne. Kommt er ihr näher, verwandelt das Sonnenlicht das Eis in Gas, das Staub mitreißt: Die leuchtende Wolke um ihn ist die Koma, und Sonnenlicht und Sonnenwind treiben die Schweife hinaus, die stets von der Sonne weg zeigen.',
  seeHeading: 'So sehen Sie einen',
  see: [
    'Nutzen Sie die beste Zeit und Richtung aus der Tabelle, an einem dunklen Ort fern von Lichtern und möglichst ohne Mond am Himmel (siehe ',
    'Mondphase heute',
    '). Ein Komet sieht aus wie ein kleiner, verwaschener Fleck, nicht wie ein bewegter Strich: Vor den Sternen wandert er nur von Nacht zu Nacht. Ab etwa 5 mag und schwächer hilft ein Fernglas.',
  ],
  credit: ['Bahnen und Helligkeitsparameter aus der ', 'NASA/JPL Small-Body Database', '. Positionen in Ihrem Browser berechnet.'],
  faq: [
    {
      q: 'Ist gerade ein Komet zu sehen?',
      a: 'Die Liste zeigt die Kometen, die derzeit hell genug für Fernglas oder Teleskop sind, und wohin Sie schauen müssen. Helle Kometen für das bloße Auge sind selten, erscheinen alle paar Jahre, und ihre Helligkeit ist schwer vorherzusagen.',
    },
    {
      q: 'Wann kommt der Halleysche Komet wieder?',
      a: 'Im Jahr 2061. Er kehrt etwa alle 76 Jahre zurück; zuletzt war er 1986 zu sehen.',
    },
  ],
};

const fr: CometsMessages = {
  path: '/fr/cometes',
  metaTitle: 'Comètes visibles en ce moment : éclat et où regarder',
  description:
    'Les comètes les plus brillantes en ce moment, leur éclat prévu, quand et où regarder depuis chez vous, et celles qui devraient briller davantage cette année.',
  pageTitle: 'Comètes visibles en ce moment : éclat et où regarder',
  crumb: 'Comètes',
  title: 'Comètes visibles en ce moment',
  lede: 'Quelles comètes sont les plus brillantes en ce moment, si vous pouvez les voir depuis chez vous et lesquelles devraient gagner en éclat au cours de l’année à venir.',
  loading: 'Chargement des comètes…',
  errorTitle: 'La liste des comètes n’est pas disponible',
  errorText: 'Impossible de charger la liste des comètes. Réessayez dans quelques minutes.',
  brightestNow: 'La comète la plus brillante en ce moment',
  brightness: {
    'Brightness not predicted': 'Éclat non prévu',
    'Easy to see with the naked eye from a dark place': 'Facile à voir à l’œil nu depuis un lieu sombre',
    'At the limit of the naked eye in a dark sky; easy in binoculars': 'À la limite de l’œil nu sous un ciel noir ; facile aux jumelles',
    'Binoculars or a small telescope': 'Aux jumelles ou avec un petit télescope',
    'A small telescope': 'Avec un petit télescope',
    'A large telescope': 'Avec un grand télescope',
  },
  predicted: (m, w, c, au) => `Magnitude prévue ${m} : ${w.toLowerCase()}. Constellation : ${c}, à ${au} UA de la Terre.`,
  noneVisible:
    'Aucune comète n’est assez brillante pour être vue sans télescope ni jumelles en ce moment. Les comètes brillantes sont rares et souvent découvertes quelques semaines à l’avance seulement ; cette page est mise à jour chaque jour.',
  source: 'NASA/JPL Small-Body Database (copie quotidienne)',
  listHeading: (p) => (p ? `Les 10 plus brillantes, et quand regarder (${p})` : 'Les 10 plus brillantes, et quand regarder depuis chez vous'),
  tableRegion: 'Comètes les plus brillantes, défilement horizontal sur petit écran',
  tableCaption: 'Comètes classées par éclat prévu, avec leur position et la meilleure heure pour les observer ce soir',
  cols: ['Comète', 'Magnitude', 'Matériel', 'Constellation', 'Meilleur moment dans les 24 h'],
  gear: {
    eye: 'À l’œil nu',
    eyeDark: 'À l’œil nu (ciel noir) ou aux jumelles',
    binoculars: 'Jumelles',
    small: 'Petit télescope',
    large: 'Grand télescope',
  },
  tooClose: 'Trop près du Soleil',
  bestAt: (w, a, d) => `${w}, à ${a}° de hauteur vers ${/^[eo]/.test(d) ? 'l’' : 'le '}${d}`,
  notUp: 'Pas levée de nuit',
  magNote:
    'La magnitude mesure l’éclat sur l’échelle des astronomes : plus elle est petite, plus l’astre est brillant, et les étoiles les plus faibles visibles depuis un lieu sombre sont de magnitude 6 environ. Les comètes sont diffuses : elles paraissent plus faibles qu’une étoile de même magnitude. Les prévisions utilisent la formule d’éclat du JPL et peuvent se tromper d’une magnitude ou plus.',
  readHeading: 'Lire la liste',
  read:
    'Le tableau classe les comètes connues selon l’éclat que la formule du JPL prévoit pour aujourd’hui. « Matériel » indique ce qu’il vous faut pour voir chacune : l’œil nu jusqu’à la magnitude 4 environ, un ciel noir ou des jumelles jusqu’à 6, des jumelles jusqu’à 9, un petit télescope jusqu’à 12 et un grand au-delà. « Meilleur moment » est l’instant des prochaines 24 heures où la comète est la plus haute, à 8° au moins, pendant que le Soleil est à plus de 12° sous votre horizon. Une comète à moins de 20° du Soleil se perd dans son éclat, et le tableau le signale. La liste des comètes qui devraient gagner en éclat vérifie chaque comète connue tous les cinq jours sur les 12 prochains mois.',
  comingHeading: 'Celles qui devraient s’éclaircir dans l’année',
  comingNone:
    'Aucune comète connue ne devrait devenir plus brillante que la magnitude 11 dans les 12 prochains mois. Une comète tout juste découverte peut changer la donne à tout moment.',
  comingRow: (m, mo, c, low) => `magnitude ${m} environ vers ${mo} (constellation : ${c})${low ? ', basse dans le crépuscule' : ''}`,
  whatHeading: 'Qu’est-ce qu’une comète ?',
  what: 'Une comète est un bloc de glace et de poussière de quelques kilomètres, vestige de la naissance des planètes. La plupart du temps, elle est gelée et sombre, loin du Soleil. En s’en approchant, la lumière du Soleil transforme la glace en gaz, qui emporte de la poussière : le nuage lumineux qui l’entoure est la chevelure, et la lumière du Soleil et le vent solaire repoussent les queues, toujours dirigées à l’opposé du Soleil.',
  seeHeading: 'Comment en observer une',
  see: [
    'Servez-vous de la meilleure heure et de la direction du tableau, depuis un lieu sombre loin des lumières, si possible sans la Lune dans le ciel (voir ',
    'la phase de la Lune aujourd’hui',
    '). Une comète ressemble à une petite tache floue, pas à un trait qui file : elle ne se déplace parmi les étoiles que d’une nuit à l’autre. Des jumelles aident pour tout objet plus faible que la magnitude 5 environ.',
  ],
  credit: ['Orbites et paramètres d’éclat : ', 'NASA/JPL Small-Body Database', '. Positions calculées dans votre navigateur.'],
  faq: [
    {
      q: 'Y a-t-il une comète visible en ce moment ?',
      a: 'La liste indique les comètes assez brillantes en ce moment pour des jumelles ou un télescope, et où regarder. Les comètes brillantes à l’œil nu sont rares, apparaissent tous les quelques ans, et leur éclat est difficile à prévoir.',
    },
    {
      q: 'Quand la comète de Halley reviendra-t-elle ?',
      a: 'En 2061. Elle revient tous les 76 ans environ ; son dernier passage date de 1986.',
    },
  ],
};

export const COMETS_MESSAGES: Record<Locale, CometsMessages> = { en, es, pt, de, fr };
