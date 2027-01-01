/** Planetary alignment and planet parades (/planetary-alignment and twins). */
import type { Locale } from '../locales';
import type { ParadePlanet } from '../../lib/planetParade';

type Session = 'evening' | 'morning';
/** Compass points in the order N, NE, E, SE, S, SW, W, NW. */
type Eight = [string, string, string, string, string, string, string, string];
/** The year two weeks from now, as the English title uses (pages are rebuilt on every deploy). */
const Y = new Date(Date.now() + 14 * 86_400_000).getUTCFullYear();

export interface AlignmentMessages {
  path: string;
  metaTitle: string;
  description: string;
  tab: string;
  home: string;
  planets: string;
  crumb: string;
  title: string;
  lede: string;
  names: Record<ParadePlanet, string>;
  /** Compass point on its own (sky view labels). */
  points: Eight;
  /** "in the west", "al oeste": where to look. */
  toward: Eight;
  defaultWhere: string;
  heading: (happening: boolean, where: string) => string;
  /** Planet count, session, first and last day. */
  headline: (n: number, session: Session, from: string, to: string) => string;
  /** Best date, session, time and the planets. */
  best: (date: string, session: Session, time: string, planets: string) => string;
  /** The bright planets (low ones marked) and the faint ones that need optics. */
  describe: (bright: { name: string; low: boolean }[], faint: string[]) => string;
  skyLabel: (time: string, date: string, planets: { name: string; alt: number; dir: number }[]) => string;
  figcaption: string;
  none: (where: string) => string;
  listHeading: string;
  listIntro: (where: string) => string;
  biggest: (n: number, session: Session, date: string) => string;
  sessionLabel: Record<Session, string>;
  upTo: (n: number) => string;
  rowBest: (day: string, time: string, planets: string) => string;
  look: (planets: { name: string; dir: number }[]) => string;
  whyHeading: string;
  why: [string, string];
  tipsHeading: string;
  tips: string[];
  seeBefore: string;
  positionsLink: string;
  seeMid: string;
  tonightLink: string;
  seeMid2: string;
  conjunctionsLink: string;
  seeEnd: string;
  credit: string;
}

const en: AlignmentMessages = {
  path: '/planetary-alignment',
  metaTitle: `Planetary alignment ${Y}: next planet parade dates`,
  description:
    'Every planet parade in the next three years for your place: which planets line up, what time and where to look, and which need binoculars.',
  tab: 'Planetary alignment and planet parades: next dates',
  home: 'Home',
  planets: 'The planets',
  crumb: 'Planetary alignment',
  title: 'Planetary alignment and planet parades',
  lede: 'Every evening and morning in the next three years when four or more planets are in the sky at once, worked out from the planets’ real positions for your place: which planets, where to look, what time, and which need binoculars.',
  names: { Mercury: 'Mercury', Venus: 'Venus', Mars: 'Mars', Jupiter: 'Jupiter', Saturn: 'Saturn', Uranus: 'Uranus', Neptune: 'Neptune' },
  points: ['north', 'northeast', 'east', 'southeast', 'south', 'southwest', 'west', 'northwest'],
  toward: ['north', 'northeast', 'east', 'southeast', 'south', 'southwest', 'west', 'northwest'],
  defaultWhere: 'mid-northern latitudes (40°N)',
  heading: (h, w) => `${h ? 'Happening now' : 'Next planet parade'} from ${w}`,
  headline: (n, s, a, b) => `${n} planets in the ${s} sky, ${a} to ${b}`,
  best: (d, s, t, p) => `Best around ${d}: look ${s === 'evening' ? 'after sunset' : 'before sunrise'}, about ${t}, for ${p}.`,
  describe: (b, f) =>
    `${b.map((x) => `${x.name}${x.low ? ' (low)' : ''}`).join(', ')}${f.length ? `, plus ${f.join(' and ')} with binoculars or a telescope` : ''}`,
  skyLabel: (t, d, ps) =>
    `Sky at ${t} on ${d}: ${ps.map((p) => `${p.name} ${Math.round(p.alt)}° up in the ${en.points[p.dir]}`).join(', ')}.`,
  figcaption: 'Facing the middle of the line-up; height above the horizon is stretched to fit.',
  none: (w) => `No line-up of four or more planets with three bright ones is visible from ${w} in the next three years.`,
  listHeading: 'Every planet parade in the next three years',
  listIntro: (w) =>
    `For ${w}. A parade here means at least four planets 3° or more above the horizon 45 minutes after sunset or before sunrise, three of them bright enough to see without binoculars.`,
  biggest: (n, s, d) => ` The biggest: ${n} planets in the ${s} sky around ${d}.`,
  sessionLabel: { evening: 'Evening sky', morning: 'Morning sky' },
  upTo: (n) => `up to ${n} planets`,
  rowBest: (d, t, p) => `Best around ${d}, ${t}: ${p}.`,
  look: (ps) => `Look ${ps.map((x) => `${x.name} ${en.toward[x.dir]}`).join(', ')}.`,
  whyHeading: 'Do the planets really line up?',
  why: [
    'Not in space. The planets all orbit in nearly the same flat plane, so from Earth they always appear along one path across the sky, the ecliptic. A “planetary alignment” or “planet parade” is simply a time when several of them are on the same side of the Sun as seen from Earth, so they are above the horizon together, strung out along that path. They never form a straight line in space, and a parade has no effect on Earth, tides or people.',
    'Mercury and Venus never stray far from the Sun, so they only show up low in the evening or morning twilight. Uranus is at the edge of what the eye can see in a very dark sky, and Neptune always needs a telescope; news stories that count six or seven planets include them. All seven planets are almost never visible at once with the naked eye.',
  ],
  tipsHeading: 'Tips for seeing a parade',
  tips: [
    'Find a spot with a low, clear horizon in the direction of the line-up: west after sunset, east before sunrise.',
    'Start looking 30 to 60 minutes after sunset; the lowest planets set soon after.',
    'Venus and Jupiter are the brightest points; Saturn is steady and yellowish, Mars orange-red.',
    'Planets shine steadily while stars twinkle. Binoculars show Jupiter’s moons and find Uranus.',
  ],
  seeBefore: 'See where each planet is today on ',
  positionsLink: 'planetary positions',
  seeMid: ', which planets are up tonight on ',
  tonightLink: 'tonight’s sky',
  seeMid2: ', and when two planets pass close together on ',
  conjunctionsLink: 'planet conjunctions',
  seeEnd: '.',
  credit: 'Calculated with astronomy-engine from the planets’ orbits, for the place chosen above. Times are rounded to the minute.',
};

const list = (intl: string, xs: string[]) => new Intl.ListFormat(intl, { style: 'long', type: 'conjunction' }).format(xs);

const es: AlignmentMessages = {
  path: '/es/alineacion-planetaria',
  metaTitle: `Alineación planetaria ${Y}: próximos desfiles de planetas`,
  description:
    'Cada desfile de planetas de los próximos tres años para tu lugar: qué planetas se alinean, a qué hora y hacia dónde mirar, y cuáles necesitan prismáticos.',
  tab: 'Alineación planetaria y desfiles de planetas: próximas fechas',
  home: 'Inicio',
  planets: 'Los planetas',
  crumb: 'Alineación planetaria',
  title: 'Alineación planetaria y desfiles de planetas',
  lede: 'Cada anochecer y cada amanecer de los próximos tres años en que hay cuatro planetas o más a la vez en el cielo, calculados con sus posiciones reales para tu lugar: qué planetas, hacia dónde mirar, a qué hora y cuáles necesitan prismáticos.',
  names: { Mercury: 'Mercurio', Venus: 'Venus', Mars: 'Marte', Jupiter: 'Júpiter', Saturn: 'Saturno', Uranus: 'Urano', Neptune: 'Neptuno' },
  points: ['norte', 'noreste', 'este', 'sureste', 'sur', 'suroeste', 'oeste', 'noroeste'],
  toward: ['al norte', 'al noreste', 'al este', 'al sureste', 'al sur', 'al suroeste', 'al oeste', 'al noroeste'],
  defaultWhere: 'latitudes medias del norte (40° N)',
  heading: (h, w) => `${h ? 'Ahora mismo' : 'Próximo desfile de planetas'}: ${w}`,
  headline: (n, s, a, b) => `${n} planetas en el cielo ${s === 'evening' ? 'del anochecer' : 'del amanecer'}, del ${a} al ${b}`,
  best: (d, s, t, p) =>
    `Mejor hacia el ${d}: mira ${s === 'evening' ? 'después de la puesta de sol' : 'antes de la salida del sol'}, hacia las ${t}, y busca ${p}.`,
  describe: (b, f) =>
    `${list(
      'es',
      b.map((x) => `${x.name}${x.low ? ' (bajo)' : ''}`),
    )}${f.length ? `, y además ${list('es', f)} con prismáticos o telescopio` : ''}`,
  skyLabel: (t, d, ps) =>
    `El cielo a las ${t} del ${d}: ${ps.map((p) => `${p.name} a ${Math.round(p.alt)}° de altura ${es.toward[p.dir]}`).join(', ')}.`,
  figcaption: 'Mirando hacia el centro de la fila; la altura sobre el horizonte está estirada para que quepa.',
  none: (w) => `Desde ${w} no se ve en los próximos tres años ninguna fila de cuatro planetas o más con tres brillantes.`,
  listHeading: 'Todos los desfiles de planetas de los próximos tres años',
  listIntro: (w) =>
    `Para ${w}. Aquí un desfile significa al menos cuatro planetas a 3° o más sobre el horizonte 45 minutos después de la puesta de sol o antes de la salida, tres de ellos lo bastante brillantes para verlos sin prismáticos.`,
  biggest: (n, s, d) => ` El mayor: ${n} planetas en el cielo ${s === 'evening' ? 'del anochecer' : 'del amanecer'} hacia el ${d}.`,
  sessionLabel: { evening: 'Cielo del anochecer', morning: 'Cielo del amanecer' },
  upTo: (n) => `hasta ${n} planetas`,
  rowBest: (d, t, p) => `Mejor hacia el ${d}, a las ${t}: ${p}.`,
  look: (ps) => `Dónde mirar: ${ps.map((x) => `${x.name} ${es.toward[x.dir]}`).join(', ')}.`,
  whyHeading: '¿De verdad se alinean los planetas?',
  why: [
    'En el espacio, no. Todos los planetas giran casi en el mismo plano, así que desde la Tierra siempre aparecen a lo largo de un mismo camino por el cielo, la eclíptica. Una «alineación planetaria» o «desfile de planetas» es simplemente un momento en que varios están del mismo lado del Sol vistos desde la Tierra, de modo que están a la vez sobre el horizonte, repartidos a lo largo de ese camino. Nunca forman una línea recta en el espacio, y un desfile no tiene ningún efecto sobre la Tierra, las mareas ni las personas.',
    'Mercurio y Venus nunca se alejan mucho del Sol, así que solo aparecen bajos en el crepúsculo del anochecer o del amanecer. Urano está en el límite de lo que el ojo puede ver en un cielo muy oscuro, y Neptuno siempre necesita telescopio; las noticias que cuentan seis o siete planetas los incluyen. Casi nunca se ven los siete planetas a la vez a simple vista.',
  ],
  tipsHeading: 'Consejos para ver un desfile',
  tips: [
    'Busca un sitio con el horizonte bajo y despejado hacia donde está la fila: al oeste tras la puesta de sol, al este antes de la salida.',
    'Empieza a mirar entre 30 y 60 minutos después de la puesta de sol; los planetas más bajos se ponen poco después.',
    'Venus y Júpiter son los puntos más brillantes; Saturno tiene una luz fija y amarillenta, y Marte, rojo anaranjada.',
    'Los planetas brillan fijos y las estrellas titilan. Con prismáticos se ven las lunas de Júpiter y se encuentra Urano.',
  ],
  seeBefore: 'Mira dónde está hoy cada planeta en ',
  positionsLink: 'posiciones de los planetas',
  seeMid: ', qué planetas se ven esta noche en ',
  tonightLink: 'el cielo de esta noche',
  seeMid2: ' y cuándo pasan dos planetas muy juntos en ',
  conjunctionsLink: 'conjunciones de planetas',
  seeEnd: '.',
  credit:
    'Calculado con astronomy-engine a partir de las órbitas de los planetas, para el lugar elegido arriba. Las horas están redondeadas al minuto.',
};

const pt: AlignmentMessages = {
  path: '/pt/alinhamento-planetario',
  metaTitle: `Alinhamento planetário ${Y}: próximos desfiles de planetas`,
  description:
    'Cada desfile de planetas dos próximos três anos para o seu lugar: quais planetas se alinham, a que horas e para onde olhar, e quais precisam de binóculos.',
  tab: 'Alinhamento planetário e desfiles de planetas: próximas datas',
  home: 'Início',
  planets: 'Os planetas',
  crumb: 'Alinhamento planetário',
  title: 'Alinhamento planetário e desfiles de planetas',
  lede: 'Todo anoitecer e amanhecer dos próximos três anos em que há quatro planetas ou mais ao mesmo tempo no céu, calculados pelas posições reais dos planetas para o seu lugar: quais planetas, para onde olhar, a que horas e quais precisam de binóculos.',
  names: { Mercury: 'Mercúrio', Venus: 'Vênus', Mars: 'Marte', Jupiter: 'Júpiter', Saturn: 'Saturno', Uranus: 'Urano', Neptune: 'Netuno' },
  points: ['norte', 'nordeste', 'leste', 'sudeste', 'sul', 'sudoeste', 'oeste', 'noroeste'],
  toward: ['ao norte', 'a nordeste', 'a leste', 'a sudeste', 'ao sul', 'a sudoeste', 'a oeste', 'a noroeste'],
  defaultWhere: 'latitudes médias do norte (40° N)',
  heading: (h, w) => `${h ? 'Acontecendo agora' : 'Próximo desfile de planetas'}: ${w}`,
  headline: (n, s, a, b) => `${n} planetas no céu ${s === 'evening' ? 'do anoitecer' : 'do amanhecer'}, de ${a} a ${b}`,
  best: (d, s, t, p) =>
    `Melhor por volta de ${d}: olhe ${s === 'evening' ? 'depois do pôr do sol' : 'antes do nascer do sol'}, por volta das ${t}, e procure ${p}.`,
  describe: (b, f) =>
    `${list(
      'pt-BR',
      b.map((x) => `${x.name}${x.low ? ' (baixo)' : ''}`),
    )}${f.length ? `, e também ${list('pt-BR', f)} com binóculos ou telescópio` : ''}`,
  skyLabel: (t, d, ps) =>
    `O céu às ${t} de ${d}: ${ps.map((p) => `${p.name} a ${Math.round(p.alt)}° de altura ${pt.toward[p.dir]}`).join(', ')}.`,
  figcaption: 'Olhando para o meio da fila; a altura acima do horizonte foi esticada para caber.',
  none: (w) => `Nos próximos três anos não há, vista de ${w}, nenhuma fila de quatro planetas ou mais com três brilhantes.`,
  listHeading: 'Todos os desfiles de planetas dos próximos três anos',
  listIntro: (w) =>
    `Para ${w}. Aqui, desfile quer dizer pelo menos quatro planetas a 3° ou mais acima do horizonte 45 minutos depois do pôr do sol ou antes do nascer do sol, três deles brilhantes o bastante para ver sem binóculos.`,
  biggest: (n, s, d) => ` O maior: ${n} planetas no céu ${s === 'evening' ? 'do anoitecer' : 'do amanhecer'} por volta de ${d}.`,
  sessionLabel: { evening: 'Céu do anoitecer', morning: 'Céu do amanhecer' },
  upTo: (n) => `até ${n} planetas`,
  rowBest: (d, t, p) => `Melhor por volta de ${d}, às ${t}: ${p}.`,
  look: (ps) => `Onde olhar: ${ps.map((x) => `${x.name} ${pt.toward[x.dir]}`).join(', ')}.`,
  whyHeading: 'Os planetas se alinham mesmo?',
  why: [
    'No espaço, não. Todos os planetas giram quase no mesmo plano, então, vistos da Terra, sempre aparecem ao longo de um mesmo caminho no céu, a eclíptica. Um “alinhamento planetário” ou “desfile de planetas” é só um momento em que vários deles estão do mesmo lado do Sol vistos da Terra, e por isso ficam juntos acima do horizonte, espalhados por esse caminho. Eles nunca formam uma linha reta no espaço, e um desfile não tem nenhum efeito sobre a Terra, as marés ou as pessoas.',
    'Mercúrio e Vênus nunca se afastam muito do Sol, então só aparecem baixos no crepúsculo do anoitecer ou do amanhecer. Urano está no limite do que o olho consegue ver num céu muito escuro, e Netuno sempre precisa de telescópio; as notícias que falam em seis ou sete planetas incluem os dois. Quase nunca dá para ver os sete planetas ao mesmo tempo a olho nu.',
  ],
  tipsHeading: 'Dicas para ver um desfile',
  tips: [
    'Procure um lugar com o horizonte baixo e livre na direção da fila: a oeste depois do pôr do sol, a leste antes do nascer do sol.',
    'Comece a olhar de 30 a 60 minutos depois do pôr do sol; os planetas mais baixos se põem logo depois.',
    'Vênus e Júpiter são os pontos mais brilhantes; Saturno tem luz fixa e amarelada, e Marte, vermelho-alaranjada.',
    'Os planetas brilham sem piscar, e as estrelas cintilam. Com binóculos dá para ver as luas de Júpiter e achar Urano.',
  ],
  seeBefore: 'Veja onde cada planeta está hoje em ',
  positionsLink: 'posição dos planetas',
  seeMid: ', quais planetas aparecem esta noite em ',
  tonightLink: 'o céu desta noite',
  seeMid2: ' e quando dois planetas passam bem perto um do outro em ',
  conjunctionsLink: 'conjunções de planetas',
  seeEnd: '.',
  credit:
    'Calculado com astronomy-engine a partir das órbitas dos planetas, para o lugar escolhido acima. Horários arredondados ao minuto.',
};

const de: AlignmentMessages = {
  path: '/de/planetenparade',
  metaTitle: `Planetenparade ${Y}: die nächsten Termine für Ihren Ort`,
  description:
    'Jede Planetenparade der nächsten drei Jahre für Ihren Ort: welche Planeten in einer Reihe stehen, wann und wohin Sie schauen und welche ein Fernglas brauchen.',
  tab: 'Planetenparade und Planetenkonstellation: nächste Termine',
  home: 'Startseite',
  planets: 'Die Planeten',
  crumb: 'Planetenparade',
  title: 'Planetenparade: wenn mehrere Planeten in einer Reihe stehen',
  lede: 'Jeder Abend und jeder Morgen der nächsten drei Jahre, an dem vier oder mehr Planeten zugleich am Himmel stehen, berechnet aus ihren tatsächlichen Positionen für Ihren Ort: welche Planeten, wohin Sie schauen, um wie viel Uhr und welche ein Fernglas brauchen.',
  names: { Mercury: 'Merkur', Venus: 'Venus', Mars: 'Mars', Jupiter: 'Jupiter', Saturn: 'Saturn', Uranus: 'Uranus', Neptune: 'Neptun' },
  points: ['Norden', 'Nordosten', 'Osten', 'Südosten', 'Süden', 'Südwesten', 'Westen', 'Nordwesten'],
  toward: ['im Norden', 'im Nordosten', 'im Osten', 'im Südosten', 'im Süden', 'im Südwesten', 'im Westen', 'im Nordwesten'],
  defaultWhere: 'mittlere nördliche Breiten (40° N)',
  heading: (h, w) => `${h ? 'Gerade zu sehen' : 'Nächste Planetenparade'}: ${w}`,
  headline: (n, s, a, b) => `${n} Planeten am ${s === 'evening' ? 'Abendhimmel' : 'Morgenhimmel'}, ${a} bis ${b}`,
  best: (d, s, t, p) => `Am besten um den ${d}, ${s === 'evening' ? 'nach Sonnenuntergang' : 'vor Sonnenaufgang'} gegen ${t} Uhr: ${p}.`,
  describe: (b, f) =>
    `${list(
      'de-DE',
      b.map((x) => `${x.name}${x.low ? ' (tief)' : ''}`),
    )}${f.length ? `, dazu ${list('de-DE', f)} mit Fernglas oder Teleskop` : ''}`,
  skyLabel: (t, d, ps) =>
    `Der Himmel um ${t} Uhr am ${d}: ${ps.map((p) => `${p.name} ${Math.round(p.alt)}° hoch ${de.toward[p.dir]}`).join(', ')}.`,
  figcaption: 'Blick zur Mitte der Reihe; die Höhe über dem Horizont ist gestreckt, damit alles passt.',
  none: (w) => `Für ${w} ist in den nächsten drei Jahren keine Reihe aus vier oder mehr Planeten mit drei hellen zu sehen.`,
  listHeading: 'Jede Planetenparade der nächsten drei Jahre',
  listIntro: (w) =>
    `Für ${w}. Eine Parade heißt hier: mindestens vier Planeten 3° oder mehr über dem Horizont, 45 Minuten nach Sonnenuntergang oder vor Sonnenaufgang, drei davon hell genug für das bloße Auge.`,
  biggest: (n, s, d) => ` Die größte: ${n} Planeten am ${s === 'evening' ? 'Abendhimmel' : 'Morgenhimmel'} um den ${d}.`,
  sessionLabel: { evening: 'Abendhimmel', morning: 'Morgenhimmel' },
  upTo: (n) => `bis zu ${n} Planeten`,
  rowBest: (d, t, p) => `Am besten um den ${d}, ${t} Uhr: ${p}.`,
  look: (ps) => `Wo: ${ps.map((x) => `${x.name} ${de.toward[x.dir]}`).join(', ')}.`,
  whyHeading: 'Stehen die Planeten wirklich in einer Reihe?',
  why: [
    'Im Weltraum nicht. Alle Planeten umkreisen die Sonne fast in derselben flachen Ebene, deshalb erscheinen sie von der Erde aus immer entlang derselben Bahn über den Himmel, der Ekliptik. Eine „Planetenparade“ oder „Planetenkonstellation“ ist einfach eine Zeit, in der mehrere von ihnen, von der Erde aus gesehen, auf derselben Seite der Sonne stehen und deshalb gemeinsam über dem Horizont sind, aufgereiht entlang dieser Bahn. Eine gerade Linie im Raum bilden sie nie, und eine Parade hat keinerlei Wirkung auf die Erde, die Gezeiten oder den Menschen.',
    'Merkur und Venus entfernen sich nie weit von der Sonne und zeigen sich deshalb nur tief in der Abend- oder Morgendämmerung. Uranus liegt an der Grenze dessen, was das Auge unter sehr dunklem Himmel sieht, und Neptun braucht immer ein Teleskop; Meldungen über sechs oder sieben Planeten zählen die beiden mit. Alle sieben Planeten zugleich mit bloßem Auge zu sehen, gelingt fast nie.',
  ],
  tipsHeading: 'Tipps zum Beobachten',
  tips: [
    'Suchen Sie sich einen Platz mit freiem, niedrigem Horizont in Richtung der Reihe: nach Sonnenuntergang im Westen, vor Sonnenaufgang im Osten.',
    'Fangen Sie 30 bis 60 Minuten nach Sonnenuntergang an; die tiefsten Planeten gehen bald danach unter.',
    'Venus und Jupiter sind die hellsten Punkte; Saturn leuchtet ruhig und gelblich, Mars orangerot.',
    'Planeten leuchten ruhig, Sterne funkeln. Ein Fernglas zeigt die Jupitermonde und findet Uranus.',
  ],
  seeBefore: 'Wo jeder Planet heute steht, zeigen die ',
  positionsLink: 'Planetenpositionen',
  seeMid: ', welche Planeten heute Nacht zu sehen sind, ',
  tonightLink: 'der Himmel heute Nacht',
  seeMid2: ', und wann zwei Planeten dicht aneinander vorbeiziehen, die ',
  conjunctionsLink: 'Planetenkonjunktionen',
  seeEnd: '.',
  credit: 'Berechnet mit astronomy-engine aus den Bahnen der Planeten, für den oben gewählten Ort. Uhrzeiten auf die Minute gerundet.',
};

const fr: AlignmentMessages = {
  path: '/fr/alignement-des-planetes',
  metaTitle: `Alignement des planètes ${Y} : prochaines dates près de chez vous`,
  description:
    'Chaque alignement de planètes des trois prochaines années chez vous : quelles planètes, à quelle heure, où regarder, et lesquelles demandent des jumelles.',
  tab: 'Alignement des planètes et parades planétaires : prochaines dates',
  home: 'Accueil',
  planets: 'Les planètes',
  crumb: 'Alignement des planètes',
  title: 'Alignement des planètes et parades planétaires',
  lede: 'Chaque soir et chaque matin des trois prochaines années où quatre planètes ou plus sont ensemble dans le ciel, calculés à partir de leurs vraies positions pour votre lieu : quelles planètes, où regarder, à quelle heure, et lesquelles demandent des jumelles.',
  names: { Mercury: 'Mercure', Venus: 'Vénus', Mars: 'Mars', Jupiter: 'Jupiter', Saturn: 'Saturne', Uranus: 'Uranus', Neptune: 'Neptune' },
  points: ['nord', 'nord-est', 'est', 'sud-est', 'sud', 'sud-ouest', 'ouest', 'nord-ouest'],
  toward: ['au nord', 'au nord-est', 'à l’est', 'au sud-est', 'au sud', 'au sud-ouest', 'à l’ouest', 'au nord-ouest'],
  defaultWhere: 'les latitudes moyennes nord (40° N)',
  heading: (h, w) => `${h ? 'En ce moment' : 'Prochain alignement de planètes'} : ${w}`,
  headline: (n, s, a, b) => `${n} planètes dans le ciel ${s === 'evening' ? 'du soir' : 'du matin'}, du ${a} au ${b}`,
  best: (d, s, t, p) =>
    `Idéal vers le ${d} : regardez ${s === 'evening' ? 'après le coucher du Soleil' : 'avant le lever du Soleil'}, vers ${t}, et cherchez ${p}.`,
  describe: (b, f) =>
    `${list(
      'fr-FR',
      b.map((x) => `${x.name}${x.low ? ' (basse)' : ''}`),
    )}${f.length ? `, ainsi ${/^[AEIOUÉ]/.test(f[0]!) ? 'qu’' : 'que '}${list('fr-FR', f)} aux jumelles ou au télescope` : ''}`,
  skyLabel: (t, d, ps) =>
    `Le ciel à ${t} le ${d} : ${ps.map((p) => `${p.name} à ${Math.round(p.alt)}° de hauteur ${fr.toward[p.dir]}`).join(', ')}.`,
  figcaption: 'Face au milieu de l’alignement ; la hauteur au-dessus de l’horizon est étirée pour tenir dans l’image.',
  none: (w) =>
    `Aucun alignement de quatre planètes ou plus, dont trois brillantes, n’est visible depuis ${w} dans les trois prochaines années.`,
  listHeading: 'Tous les alignements de planètes des trois prochaines années',
  listIntro: (w) =>
    `Pour ${w}. Ici, un alignement signifie au moins quatre planètes à 3° ou plus au-dessus de l’horizon 45 minutes après le coucher ou avant le lever du Soleil, dont trois assez brillantes pour être vues sans jumelles.`,
  biggest: (n, s, d) => ` Le plus important : ${n} planètes dans le ciel ${s === 'evening' ? 'du soir' : 'du matin'} vers le ${d}.`,
  sessionLabel: { evening: 'Ciel du soir', morning: 'Ciel du matin' },
  upTo: (n) => `jusqu’à ${n} planètes`,
  rowBest: (d, t, p) => `Idéal vers le ${d}, à ${t} : ${p}.`,
  look: (ps) => `Où regarder : ${ps.map((x) => `${x.name} ${fr.toward[x.dir]}`).join(', ')}.`,
  whyHeading: 'Les planètes s’alignent-elles vraiment ?',
  why: [
    'Pas dans l’espace. Toutes les planètes tournent presque dans le même plan : vues de la Terre, elles apparaissent donc toujours le long d’un même chemin dans le ciel, l’écliptique. Un « alignement des planètes » ou une « parade planétaire », c’est simplement un moment où plusieurs d’entre elles se trouvent du même côté du Soleil vues de la Terre, si bien qu’elles sont ensemble au-dessus de l’horizon, égrenées le long de ce chemin. Elles ne forment jamais une ligne droite dans l’espace, et un alignement n’a aucun effet sur la Terre, les marées ou les gens.',
    'Mercure et Vénus ne s’éloignent jamais beaucoup du Soleil : on ne les voit que bas dans le crépuscule du soir ou du matin. Uranus est à la limite de ce que l’œil perçoit sous un ciel très noir, et Neptune demande toujours un télescope ; les articles qui comptent six ou sept planètes les incluent. Il est presque impossible de voir les sept planètes en même temps à l’œil nu.',
  ],
  tipsHeading: 'Conseils pour observer un alignement',
  tips: [
    'Trouvez un endroit avec un horizon bas et dégagé du côté de l’alignement : à l’ouest après le coucher du Soleil, à l’est avant son lever.',
    'Commencez à regarder 30 à 60 minutes après le coucher du Soleil ; les planètes les plus basses se couchent peu après.',
    'Vénus et Jupiter sont les points les plus brillants ; Saturne a un éclat fixe et jaunâtre, Mars rouge orangé.',
    'Les planètes brillent d’un éclat fixe, les étoiles scintillent. Des jumelles montrent les lunes de Jupiter et permettent de trouver Uranus.',
  ],
  seeBefore: 'Voyez où est chaque planète aujourd’hui sur ',
  positionsLink: 'la position des planètes',
  seeMid: ', quelles planètes sont visibles ce soir sur ',
  tonightLink: 'le ciel de ce soir',
  seeMid2: ', et quand deux planètes se croisent de près sur ',
  conjunctionsLink: 'les conjonctions de planètes',
  seeEnd: '.',
  credit: 'Calculé avec astronomy-engine à partir des orbites des planètes, pour le lieu choisi ci-dessus. Heures arrondies à la minute.',
};

export const ALIGNMENT_MESSAGES: Record<Locale, AlignmentMessages> = { en, es, pt, de, fr };
