/** The night sky on your birthday (/night-sky-on-my-birthday and twins), worked out in the browser. */
import type { Locale } from '../locales';
import { faqFor, type Faq } from '../../lib/faqs';
import { atTime } from '../batches/t07Format';

export interface BirthdaySkyMessages {
  path: string;
  metaTitle: string;
  description: string;
  home: string;
  chartCrumb: string;
  crumb: string;
  title: string;
  lede: string;
  dateLabel: string;
  timeLabel: string;
  note: string;
  heading: (date: string, time: string, place: string) => string;
  twilight: string;
  /** `where` is moonUp(...) or moonDown. */
  moon: (phase: string, pct: string, where: string) => string;
  moonUp: (alt: number, dir: string) => string;
  moonDown: string;
  /** One planet in the list: name, direction (abbreviated), height. */
  planetUp: (name: string, dir: string, alt: number) => string;
  planetsUp: (list: string) => string;
  noPlanets: string;
  laterOne: (name: string, time: string) => string;
  later: (list: string) => string;
  overhead: string;
  sunMoonBefore: string;
  sunMoonMiddle: string;
  sunMoonAfter: string;
  night: (sunset: string, sunrise: string) => string;
  chartLink: string;
  movesHeading: string;
  moves: string;
  movesLinkBefore: string;
  movesLink: string;
  signHeading: string;
  sign: string;
  credit: string;
  faqHeading: string;
  faq: Faq[];
}

const en: BirthdaySkyMessages = {
  path: '/night-sky-on-my-birthday',
  metaTitle: 'The night sky on your birthday',
  description:
    'The sky on any night from 1800 to 2100 where you choose: the Moon, the planets up, the constellation behind the Sun and the stars overhead, with a star chart.',
  home: 'Home',
  chartCrumb: 'Star chart',
  crumb: 'Sky on your birthday',
  title: 'The night sky on your birthday',
  lede: 'Pick any date from 1800 to 2100 and a place to see what was in the sky that night: the Moon, which planets were up, the constellation behind the Sun and the constellations overhead, then open the full star chart for that moment.',
  dateLabel: 'Date',
  timeLabel: 'Local time',
  note: 'Times use the place’s present-day time zone rules. Nothing you enter leaves your browser.',
  heading: (d, t, p) => `${d} at ${t}, ${p}`,
  twilight: 'The Sun was up or it was still twilight. ',
  moon: (ph, p, w) => `The Moon was ${ph.toLowerCase()}, ${p} lit, and ${w}.`,
  moonUp: (a, d) => `${a}° up in the ${d}`,
  moonDown: 'below the horizon',
  planetUp: (n, d, a) => `${n} (${d}, ${a}° up)`,
  planetsUp: (l) => `Planets up: ${l}.`,
  noPlanets: 'No bright planets were above the horizon.',
  laterOne: (n, t) => `${n} at ${t}`,
  later: (l) => `Rising later that night, before dawn: ${l}.`,
  overhead: 'High overhead: ',
  sunMoonBefore: 'The Sun was in front of ',
  sunMoonMiddle: ' that day, and the Moon in front of ',
  sunMoonAfter: '.',
  night: (s, r) => ` The Sun set at ${s} and rose again at ${r}.`,
  chartLink: 'Open the full star chart for this moment →',
  movesHeading: 'The sky moves on',
  moves:
    'The stars on your birthday evening are the same every year, because Earth is at the same point in its orbit. The planets and the Moon are not: they shift from year to year, so the sky on the night you were born is unique. ',
  movesLinkBefore: 'See the phase alone on ',
  movesLink: 'Moon on your birthday',
  signHeading: 'The Sun’s constellation is not your star sign',
  sign: 'Astrology signs keep the dates set about 2,000 years ago. Since then Earth’s axis has slowly swung round, so on any birthday the Sun now stands in front of the constellation about one sign earlier, and its path also crosses Ophiuchus for a couple of weeks in late November and December. The constellation given above is where the Sun really was, by the official boundaries astronomers use.',
  credit: 'Positions computed in your browser with astronomy-engine; atmospheric refraction included.',
  faqHeading: 'Questions people ask',
  faq: faqFor('/night-sky-on-my-birthday'),
};

const es: BirthdaySkyMessages = {
  path: '/es/cielo-el-dia-que-naci',
  metaTitle: 'El cielo el día que naciste: planetas, Luna y estrellas',
  description:
    'El cielo de cualquier noche entre 1800 y 2100 donde elijas: la Luna, los planetas visibles, la constelación detrás del Sol y las estrellas en lo alto.',
  home: 'Inicio',
  chartCrumb: 'Mapa del cielo',
  crumb: 'El cielo de tu cumpleaños',
  title: 'El cielo nocturno el día de tu cumpleaños',
  lede: 'Elige una fecha entre 1800 y 2100 y un lugar para ver qué había en el cielo esa noche: la Luna, los planetas visibles, la constelación detrás del Sol y las constelaciones en lo alto; después abre el mapa del cielo completo de ese momento.',
  dateLabel: 'Fecha',
  timeLabel: 'Hora local',
  note: 'Las horas siguen las reglas actuales de la zona horaria del lugar. Lo que escribes no sale de tu navegador.',
  heading: (d, t, p) => `${p}, ${d}, ${atTime(t, 'es')}`,
  twilight: 'El Sol estaba sobre el horizonte o aún había luz del crepúsculo. ',
  moon: (ph, p, w) => `La Luna estaba en fase de ${ph.toLowerCase()}, iluminada al ${p}, y ${w}.`,
  moonUp: (a, d) => `a ${a}° de altura ${d}`,
  moonDown: 'bajo el horizonte',
  planetUp: (n, d, a) => `${n} (${d}, a ${a}° de altura)`,
  planetsUp: (l) => `Planetas sobre el horizonte: ${l}.`,
  noPlanets: 'No había ningún planeta brillante sobre el horizonte.',
  laterOne: (n, t) => `${n} ${atTime(t, 'es')}`,
  later: (l) => `Salieron más tarde esa noche, antes del amanecer: ${l}.`,
  overhead: 'En lo alto del cielo: ',
  sunMoonBefore: 'Ese día el Sol estaba delante de la constelación de ',
  sunMoonMiddle: ' y la Luna delante de la de ',
  sunMoonAfter: '.',
  night: (s, r) => ` El Sol se puso ${atTime(s, 'es')} y volvió a salir ${atTime(r, 'es')}.`,
  chartLink: 'Abrir el mapa del cielo completo de este momento (en inglés) →',
  movesHeading: 'El cielo sigue girando',
  moves:
    'Las estrellas de la noche de tu cumpleaños son las mismas cada año, porque la Tierra está en el mismo punto de su órbita. Los planetas y la Luna no: cambian de un año a otro, así que el cielo de la noche en que naciste es único. ',
  movesLinkBefore: 'Para ver solo la fase, consulta ',
  movesLink: 'la Luna de tu cumpleaños',
  signHeading: 'La constelación del Sol no es tu signo del zodíaco',
  sign: 'Los signos de la astrología conservan las fechas fijadas hace unos 2.000 años. Desde entonces el eje de la Tierra ha girado lentamente, así que en cualquier cumpleaños el Sol está ahora delante de la constelación de aproximadamente un signo antes, y su camino cruza también Ofiuco durante un par de semanas a finales de noviembre y en diciembre. La constelación que aparece arriba es donde estaba de verdad el Sol, según los límites oficiales que usan los astrónomos.',
  credit: 'Posiciones calculadas en tu navegador con astronomy-engine, con la refracción atmosférica incluida.',
  faqHeading: 'Preguntas frecuentes',
  faq: [
    {
      q: '¿Cómo era el cielo cuando nací?',
      a: 'Escribe arriba tu fecha, hora y lugar de nacimiento para ver los planetas, la Luna y las estrellas tal como estaban en ese momento.',
    },
    {
      q: '¿En qué constelación estaba el Sol el día de mi cumpleaños?',
      a: 'Escribe arriba tu fecha de nacimiento para ver la constelación que había detrás del Sol, según los límites oficiales. Como el eje de la Tierra gira lentamente, suele ser la constelación de un signo antes de tu signo del zodíaco, y del 30 de noviembre al 17 de diciembre aproximadamente es Ofiuco, que la astrología deja fuera.',
    },
  ],
};

const pt: BirthdaySkyMessages = {
  path: '/pt/ceu-do-dia-que-nasci',
  metaTitle: 'Céu do dia que nasci: planetas, Lua e estrelas',
  description:
    'O céu de qualquer noite entre 1800 e 2100 no lugar que você escolher: a Lua, os planetas visíveis, a constelação atrás do Sol e as estrelas lá no alto.',
  home: 'Início',
  chartCrumb: 'Mapa do céu',
  crumb: 'O céu do seu aniversário',
  title: 'O céu noturno no dia do seu aniversário',
  lede: 'Escolha uma data entre 1800 e 2100 e um lugar para ver o que havia no céu naquela noite: a Lua, os planetas visíveis, a constelação atrás do Sol e as constelações lá no alto; depois abra o mapa do céu completo desse momento.',
  dateLabel: 'Data',
  timeLabel: 'Hora local',
  note: 'Os horários seguem as regras atuais do fuso horário do lugar. Nada do que você digita sai do seu navegador.',
  heading: (d, t, p) => `${p}, ${d}, ${atTime(t, 'pt')}`,
  twilight: 'O Sol estava acima do horizonte ou ainda era crepúsculo. ',
  moon: (ph, p, w) => `A Lua estava na fase de ${ph.toLowerCase()}, ${p} iluminada, e ${w}.`,
  moonUp: (a, d) => `a ${a}° de altura ${d}`,
  moonDown: 'abaixo do horizonte',
  planetUp: (n, d, a) => `${n} (${d}, a ${a}° de altura)`,
  planetsUp: (l) => `Planetas acima do horizonte: ${l}.`,
  noPlanets: 'Nenhum planeta brilhante estava acima do horizonte.',
  laterOne: (n, t) => `${n} ${atTime(t, 'pt')}`,
  later: (l) => `Nasceram mais tarde naquela noite, antes do amanhecer: ${l}.`,
  overhead: 'Lá no alto: ',
  sunMoonBefore: 'Naquele dia o Sol estava na frente da constelação de ',
  sunMoonMiddle: ' e a Lua na frente da de ',
  sunMoonAfter: '.',
  night: (s, r) => ` O Sol se pôs ${atTime(s, 'pt')} e nasceu de novo ${atTime(r, 'pt')}.`,
  chartLink: 'Abrir o mapa do céu completo deste momento (em inglês) →',
  movesHeading: 'O céu não para',
  moves:
    'As estrelas da noite do seu aniversário são as mesmas todo ano, porque a Terra está no mesmo ponto da órbita. Os planetas e a Lua não: eles mudam de um ano para outro, então o céu da noite em que você nasceu é único. ',
  movesLinkBefore: 'Para ver só a fase, abra ',
  movesLink: 'a Lua do seu aniversário',
  signHeading: 'A constelação do Sol não é o seu signo',
  sign: 'Os signos da astrologia mantêm as datas fixadas há cerca de 2.000 anos. Desde então o eixo da Terra girou lentamente, e hoje, em qualquer aniversário, o Sol está na frente da constelação de mais ou menos um signo antes; o caminho dele também cruza Ofiúco por umas duas semanas no fim de novembro e em dezembro. A constelação indicada acima é onde o Sol estava de verdade, pelos limites oficiais usados pelos astrônomos.',
  credit: 'Posições calculadas no seu navegador com astronomy-engine, com a refração atmosférica incluída.',
  faqHeading: 'Perguntas frequentes',
  faq: [
    {
      q: 'Como estava o céu quando eu nasci?',
      a: 'Digite acima a data, a hora e o lugar do seu nascimento para ver os planetas, a Lua e as estrelas como estavam naquele momento.',
    },
    {
      q: 'Em que constelação estava o Sol no dia do meu aniversário?',
      a: 'Digite acima sua data de nascimento para ver a constelação que estava atrás do Sol, pelos limites oficiais. Como o eixo da Terra gira devagar, em geral é a constelação de um signo antes do seu signo astrológico, e de mais ou menos 30 de novembro a 17 de dezembro é Ofiúco, que a astrologia deixa de fora.',
    },
  ],
};

const de: BirthdaySkyMessages = {
  path: '/de/sternenhimmel-geburtstag',
  metaTitle: 'Sternenhimmel am Geburtstag: Planeten, Mond und Sterne',
  description:
    'Der Himmel in jeder Nacht von 1800 bis 2100 an einem Ort Ihrer Wahl: der Mond, die sichtbaren Planeten, das Sternbild hinter der Sonne und die Sterne im Zenit.',
  home: 'Startseite',
  chartCrumb: 'Sternkarte',
  crumb: 'Himmel am Geburtstag',
  title: 'Der Sternenhimmel an Ihrem Geburtstag',
  lede: 'Wählen Sie ein Datum von 1800 bis 2100 und einen Ort: Sie sehen, was in dieser Nacht am Himmel stand, also den Mond, die Planeten über dem Horizont, das Sternbild hinter der Sonne und die Sternbilder hoch oben, und können danach die ganze Sternkarte für diesen Moment öffnen.',
  dateLabel: 'Datum',
  timeLabel: 'Ortszeit',
  note: 'Die Zeiten folgen den heutigen Zeitzonenregeln des Ortes. Ihre Eingaben verlassen Ihren Browser nicht.',
  heading: (d, t, p) => `${p}, ${d}, ${t} Uhr`,
  twilight: 'Die Sonne stand noch über dem Horizont, oder es war noch Dämmerung. ',
  moon: (ph, p, w) => `Mondphase: ${ph}, ${p} beleuchtet; ${w}.`,
  moonUp: (a, d) => `der Mond stand ${a}° hoch ${d}`,
  moonDown: 'der Mond stand unter dem Horizont',
  planetUp: (n, d, a) => `${n} (${d}, ${a}° hoch)`,
  planetsUp: (l) => `Planeten über dem Horizont: ${l}.`,
  noPlanets: 'Kein heller Planet stand über dem Horizont.',
  laterOne: (n, t) => `${n} um ${t} Uhr`,
  later: (l) => `Später in der Nacht, vor der Morgendämmerung, gingen auf: ${l}.`,
  overhead: 'Hoch am Himmel: ',
  sunMoonBefore: 'Die Sonne stand an diesem Tag vor dem Sternbild ',
  sunMoonMiddle: ', der Mond vor dem Sternbild ',
  sunMoonAfter: '.',
  night: (s, r) => ` Die Sonne ging um ${s} Uhr unter und um ${r} Uhr wieder auf.`,
  chartLink: 'Die ganze Sternkarte für diesen Moment öffnen (auf Englisch) →',
  movesHeading: 'Der Himmel verändert sich',
  moves:
    'Die Sterne am Abend Ihres Geburtstags sind jedes Jahr dieselben, weil die Erde an derselben Stelle ihrer Bahn steht. Planeten und Mond dagegen wandern von Jahr zu Jahr weiter, deshalb ist der Himmel in der Nacht Ihrer Geburt einmalig. ',
  movesLinkBefore: 'Nur die Mondphase zeigt die Seite ',
  movesLink: 'Mond am Geburtstag',
  signHeading: 'Das Sternbild der Sonne ist nicht Ihr Sternzeichen',
  sign: 'Die Sternzeichen der Astrologie behalten die Daten, die vor rund 2.000 Jahren festgelegt wurden. Seitdem hat sich die Erdachse langsam verschoben, sodass die Sonne an jedem Geburtstag heute vor dem Sternbild etwa ein Zeichen früher steht; ihr Weg führt außerdem Ende November und im Dezember gut zwei Wochen durch den Schlangenträger. Das oben genannte Sternbild ist das, vor dem die Sonne wirklich stand, nach den offiziellen Grenzen der Astronomie.',
  credit: 'Positionen in Ihrem Browser mit astronomy-engine berechnet, einschließlich der Lichtbrechung in der Atmosphäre.',
  faqHeading: 'Häufige Fragen',
  faq: [
    {
      q: 'Wie sah der Himmel bei meiner Geburt aus?',
      a: 'Geben Sie oben Geburtsdatum, Uhrzeit und Ort ein: Sie sehen die Planeten, den Mond und die Sterne so, wie sie in diesem Moment standen.',
    },
    {
      q: 'In welchem Sternbild stand die Sonne an meinem Geburtstag?',
      a: 'Geben Sie oben Ihr Geburtsdatum ein, um das Sternbild hinter der Sonne nach den offiziellen Grenzen zu sehen. Weil sich die Erdachse langsam verschiebt, ist es meist das Sternbild ein Zeichen vor Ihrem Sternzeichen, und von etwa 30. November bis 17. Dezember ist es der Schlangenträger, den die Astrologie auslässt.',
    },
  ],
};

const fr: BirthdaySkyMessages = {
  path: '/fr/ciel-de-ma-naissance',
  metaTitle: 'Ciel de ma naissance : planètes, Lune et étoiles ce soir-là',
  description:
    'Le ciel de toute nuit entre 1800 et 2100, au lieu de votre choix : la Lune, les planètes visibles, la constellation derrière le Soleil et les étoiles au zénith.',
  home: 'Accueil',
  chartCrumb: 'Carte du ciel',
  crumb: 'Le ciel de votre anniversaire',
  title: 'Le ciel nocturne le jour de votre anniversaire',
  lede: 'Choisissez une date entre 1800 et 2100 et un lieu pour voir ce qu’il y avait dans le ciel cette nuit-là : la Lune, les planètes levées, la constellation derrière le Soleil et les constellations au-dessus de vous, puis ouvrez la carte du ciel complète de ce moment.',
  dateLabel: 'Date',
  timeLabel: 'Heure locale',
  note: 'Les heures suivent les règles actuelles du fuseau horaire du lieu. Rien de ce que vous saisissez ne quitte votre navigateur.',
  heading: (d, t, p) => `${p}, ${d}, à ${t}`,
  twilight: 'Le Soleil était encore levé ou c’était le crépuscule. ',
  moon: (ph, p, w) => `Phase de la Lune : ${ph.toLowerCase()}, éclairée à ${p}, ${w}.`,
  moonUp: (a, d) => `à ${a}° de hauteur ${d}`,
  moonDown: 'sous l’horizon',
  planetUp: (n, d, a) => `${n} (${d}, à ${a}° de hauteur)`,
  planetsUp: (l) => `Planètes au-dessus de l’horizon : ${l}.`,
  noPlanets: 'Aucune planète brillante n’était au-dessus de l’horizon.',
  laterOne: (n, t) => `${n} à ${t}`,
  later: (l) => `Levées plus tard dans la nuit, avant l’aube : ${l}.`,
  overhead: 'Haut dans le ciel : ',
  sunMoonBefore: 'Constellation derrière le Soleil ce jour-là : ',
  sunMoonMiddle: ' ; derrière la Lune : ',
  sunMoonAfter: '.',
  night: (s, r) => ` Le Soleil s’est couché à ${s} et s’est levé de nouveau à ${r}.`,
  chartLink: 'Ouvrir la carte du ciel complète de ce moment (en anglais) →',
  movesHeading: 'Le ciel change',
  moves:
    'Les étoiles du soir de votre anniversaire sont les mêmes chaque année, car la Terre est au même point de son orbite. Les planètes et la Lune, elles, se déplacent d’une année à l’autre : le ciel de la nuit de votre naissance est donc unique. ',
  movesLinkBefore: 'Pour la phase seule, voyez ',
  movesLink: 'la Lune de votre anniversaire',
  signHeading: 'La constellation du Soleil n’est pas votre signe astrologique',
  sign: 'Les signes de l’astrologie gardent les dates fixées il y a environ 2 000 ans. Depuis, l’axe de la Terre a lentement tourné : à chaque anniversaire, le Soleil se trouve aujourd’hui devant la constellation d’environ un signe plus tôt, et sa route traverse aussi Ophiuchus pendant deux semaines environ, fin novembre et en décembre. La constellation indiquée plus haut est celle où se trouvait vraiment le Soleil, selon les limites officielles des astronomes.',
  credit: 'Positions calculées dans votre navigateur avec astronomy-engine, réfraction atmosphérique comprise.',
  faqHeading: 'Questions fréquentes',
  faq: [
    {
      q: 'À quoi ressemblait le ciel à ma naissance ?',
      a: 'Saisissez ci-dessus la date, l’heure et le lieu de votre naissance pour voir les planètes, la Lune et les étoiles telles qu’elles étaient à ce moment-là.',
    },
    {
      q: 'Dans quelle constellation était le Soleil le jour de mon anniversaire ?',
      a: 'Saisissez votre date de naissance ci-dessus pour voir la constellation derrière le Soleil, selon les limites officielles. Comme l’axe de la Terre tourne lentement, c’est en général la constellation d’un signe avant votre signe astrologique, et du 30 novembre au 17 décembre environ c’est Ophiuchus, que l’astrologie ignore.',
    },
  ],
};

export const BIRTHDAY_SKY_MESSAGES: Record<Locale, BirthdaySkyMessages> = { en, es, pt, de, fr };
