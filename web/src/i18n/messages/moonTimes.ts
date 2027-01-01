/** Moonrise and moonset times (/moonrise-moonset and twins), worked out in the browser. */
import type { Locale } from '../locales';
import type { CompassPoint } from '../../lib/moonTimes';

export interface MoonTimesMessages {
  path: string;
  home: string;
  crumb: string;
  metaTitle: string;
  description: string;
  title: string;
  lede: string;
  working: string;
  yourPlace: string;
  monthIn: (month: string, place: string) => string;
  caption: (month: string, place: string) => string;
  tableRegion: string;
  chooseMonth: string;
  prevMonth: string;
  nextMonth: string;
  cols: { day: string; rise: string; set: string; high: string; phase: string; lit: string };
  noRise: string;
  noSet: string;
  today: (rise: string | null, set: string | null) => string;
  next: (up: boolean, rise: string | null, high: string | null, set: string | null) => string;
  compass: Record<CompassPoint, string>;
  compassNote: string;
  howHeading: string;
  how: string;
  credit: string;
}

const en: MoonTimesMessages = {
  path: '/moonrise-moonset',
  home: 'Home',
  crumb: 'Moonrise and moonset',
  metaTitle: 'Moonrise and moonset times for any place, month by month',
  description:
    'What time the Moon rises and sets each day of the month for any place, with the direction it rises and sets and how much of it is lit.',
  title: 'Moonrise and moonset',
  lede: 'When the Moon rises and sets each day of the month, where on the horizon to look, and how full it is.',
  working: 'Working out the times for your place…',
  yourPlace: 'your place',
  monthIn: (mo, p) => `${mo} in ${p}`,
  caption: (mo, p) => `Moonrise, moonset and phase for each day of ${mo} in ${p}`,
  tableRegion: 'Moonrise and moonset table',
  chooseMonth: 'Choose a month',
  prevMonth: 'Previous month',
  nextMonth: 'Next month',
  cols: { day: 'Day', rise: 'Moonrise', set: 'Moonset', high: 'Highest', phase: 'Phase', lit: 'Lit' },
  noRise: 'No moonrise this day',
  noSet: 'No moonset this day',
  today: (r, s) => `Today the Moon ${r ? `rises at ${r}` : 'does not rise'} and ${s ? `sets at ${s}` : 'does not set'}.`,
  next: (up, r, h, s) =>
    up
      ? `The Moon is up now${h ? `, highest at ${h}` : ''}${s ? `, and sets at ${s}` : ''}.`
      : `Next the Moon rises at ${r ?? '—'}${h ? `, is highest at ${h}` : ''}${s ? ` and sets at ${s}` : ''}.`,
  compass: { N: 'N', NE: 'NE', E: 'E', SE: 'SE', S: 'S', SW: 'SW', W: 'W', NW: 'NW' },
  compassNote: 'The letters after each time show where on the horizon the Moon rises or sets.',
  howHeading: 'Why the times move',
  how: 'The Moon travels around Earth once a month, so it rises about 50 minutes later each day. About once a month the rise slips past midnight, so one date has no moonrise at all, and another has no moonset. Where it rises swings north and south of east over the month, more widely than the Sun does over a year. Times are for the top edge of the Moon on a flat horizon; hills and buildings make them a few minutes later.',
  credit: 'Calculated with Astronomy Engine (MIT licence), to within about a minute.',
};

const es: MoonTimesMessages = {
  path: '/es/salida-y-puesta-de-la-luna',
  home: 'Inicio',
  crumb: 'Salida y puesta de la Luna',
  metaTitle: 'Salida y puesta de la Luna: horarios para cualquier lugar',
  description:
    'A qué hora sale y se pone la Luna cada día del mes en cualquier lugar, por dónde aparece y se oculta en el horizonte y qué parte está iluminada.',
  title: 'Salida y puesta de la Luna',
  lede: 'Cuándo sale y se pone la Luna cada día del mes, hacia dónde mirar en el horizonte y cuánto está iluminada.',
  working: 'Calculando los horarios para tu lugar…',
  yourPlace: 'tu lugar',
  monthIn: (mo, p) => `${mo} en ${p}`,
  caption: (mo, p) => `Salida, puesta y fase de la Luna cada día de ${mo} en ${p}`,
  tableRegion: 'Tabla de salida y puesta de la Luna',
  chooseMonth: 'Elige un mes',
  prevMonth: 'Mes anterior',
  nextMonth: 'Mes siguiente',
  cols: { day: 'Día', rise: 'Salida', set: 'Puesta', high: 'Más alta', phase: 'Fase', lit: 'Iluminada' },
  noRise: 'La Luna no sale este día',
  noSet: 'La Luna no se pone este día',
  today: (r, s) => `Hoy la Luna ${r ? `sale a las ${r}` : 'no sale'} y ${s ? `se pone a las ${s}` : 'no se pone'}.`,
  next: (up, r, h, s) =>
    up
      ? `La Luna está sobre el horizonte${h ? `, alcanza su punto más alto a las ${h}` : ''}${s ? ` y se pone a las ${s}` : ''}.`
      : `La Luna sale a las ${r ?? '—'}${h ? `, alcanza su punto más alto a las ${h}` : ''}${s ? ` y se pone a las ${s}` : ''}.`,
  compass: { N: 'N', NE: 'NE', E: 'E', SE: 'SE', S: 'S', SW: 'SO', W: 'O', NW: 'NO' },
  compassNote: 'Las letras tras cada hora indican por qué punto del horizonte sale o se pone la Luna.',
  howHeading: 'Por qué cambian los horarios',
  how: 'La Luna da una vuelta a la Tierra cada mes, así que sale unos 50 minutos más tarde cada día. Más o menos una vez al mes la salida pasa de la medianoche, así que una fecha no tiene salida de la Luna, y otra no tiene puesta. El punto por donde sale oscila al norte y al sur del este a lo largo del mes, más que el Sol en todo un año. Los horarios son para el borde superior de la Luna sobre un horizonte llano; las montañas y los edificios los retrasan unos minutos.',
  credit: 'Calculado con Astronomy Engine (licencia MIT), con un margen de un minuto aproximadamente.',
};

const pt: MoonTimesMessages = {
  path: '/pt/nascer-e-por-da-lua',
  home: 'Início',
  crumb: 'Nascer e pôr da Lua',
  metaTitle: 'Nascer e pôr da Lua: horários para qualquer lugar',
  description:
    'A que horas a Lua nasce e se põe em cada dia do mês em qualquer lugar, em que ponto do horizonte ela aparece e some e quanto dela está iluminado.',
  title: 'Nascer e pôr da Lua',
  lede: 'Quando a Lua nasce e se põe em cada dia do mês, para onde olhar no horizonte e quanto ela está cheia.',
  working: 'Calculando os horários para o seu lugar…',
  yourPlace: 'o seu lugar',
  monthIn: (mo, p) => `${mo} em ${p}`,
  caption: (mo, p) => `Nascer, pôr e fase da Lua em cada dia de ${mo} em ${p}`,
  tableRegion: 'Tabela de nascer e pôr da Lua',
  chooseMonth: 'Escolha um mês',
  prevMonth: 'Mês anterior',
  nextMonth: 'Próximo mês',
  cols: { day: 'Dia', rise: 'Nascer', set: 'Pôr', high: 'Mais alta', phase: 'Fase', lit: 'Iluminada' },
  noRise: 'A Lua não nasce neste dia',
  noSet: 'A Lua não se põe neste dia',
  today: (r, s) => `Hoje a Lua ${r ? `nasce às ${r}` : 'não nasce'} e ${s ? `se põe às ${s}` : 'não se põe'}.`,
  next: (up, r, h, s) =>
    up
      ? `A Lua está acima do horizonte${h ? `, mais alta às ${h}` : ''}${s ? `, e se põe às ${s}` : ''}.`
      : `A Lua nasce às ${r ?? '—'}${h ? `, fica mais alta às ${h}` : ''}${s ? ` e se põe às ${s}` : ''}.`,
  compass: { N: 'N', NE: 'NE', E: 'L', SE: 'SE', S: 'S', SW: 'SO', W: 'O', NW: 'NO' },
  compassNote: 'As letras depois de cada horário mostram em que ponto do horizonte a Lua nasce ou se põe.',
  howHeading: 'Por que os horários mudam',
  how: 'A Lua dá uma volta na Terra a cada mês, então nasce uns 50 minutos mais tarde a cada dia. Mais ou menos uma vez por mês o nascer passa da meia-noite, então uma data fica sem nascer da Lua, e outra fica sem ocaso. O ponto onde ela nasce oscila ao norte e ao sul do leste ao longo do mês, mais do que o Sol em um ano inteiro. Os horários são para a borda de cima da Lua num horizonte plano; morros e prédios os atrasam alguns minutos.',
  credit: 'Calculado com o Astronomy Engine (licença MIT), com margem de cerca de um minuto.',
};

const de: MoonTimesMessages = {
  path: '/de/mondaufgang',
  home: 'Startseite',
  crumb: 'Mondaufgang und Monduntergang',
  metaTitle: 'Mondaufgang und Monduntergang: Zeiten für jeden Ort',
  description:
    'Wann der Mond an jedem Tag des Monats an Ihrem Ort auf- und untergeht, in welcher Himmelsrichtung, und wie viel von ihm beleuchtet ist.',
  title: 'Mondaufgang und Monduntergang',
  lede: 'Wann der Mond an jedem Tag des Monats auf- und untergeht, wohin Sie am Horizont schauen müssen und wie voll er ist.',
  working: 'Die Zeiten für Ihren Ort werden berechnet…',
  yourPlace: 'Ihrem Ort',
  monthIn: (mo, p) => `${mo} in ${p}`,
  caption: (mo, p) => `Mondaufgang, Monduntergang und Mondphase für jeden Tag im ${mo} in ${p}`,
  tableRegion: 'Tabelle Mondaufgang und Monduntergang',
  chooseMonth: 'Monat wählen',
  prevMonth: 'Voriger Monat',
  nextMonth: 'Nächster Monat',
  cols: { day: 'Tag', rise: 'Aufgang', set: 'Untergang', high: 'Höchststand', phase: 'Phase', lit: 'Beleuchtet' },
  noRise: 'An diesem Tag kein Mondaufgang',
  noSet: 'An diesem Tag kein Monduntergang',
  today: (r, s) => `Heute ${r ? `geht der Mond um ${r} auf` : 'geht der Mond nicht auf'} und ${s ? `um ${s} unter` : 'nicht unter'}.`,
  next: (up, r, h, s) =>
    up
      ? `Der Mond steht jetzt am Himmel${h ? `, am höchsten um ${h}` : ''}${s ? `, und geht um ${s} unter` : ''}.`
      : `Der Mond geht als Nächstes um ${r ?? '—'} auf${h ? `, steht um ${h} am höchsten` : ''}${s ? ` und geht um ${s} unter` : ''}.`,
  compass: { N: 'N', NE: 'NO', E: 'O', SE: 'SO', S: 'S', SW: 'SW', W: 'W', NW: 'NW' },
  compassNote: 'Die Buchstaben hinter jeder Zeit zeigen, wo am Horizont der Mond auf- oder untergeht.',
  howHeading: 'Warum sich die Zeiten verschieben',
  how: 'Der Mond umkreist die Erde einmal im Monat, deshalb geht er jeden Tag etwa 50 Minuten später auf. Etwa einmal im Monat rutscht der Aufgang über Mitternacht, sodass ein Datum gar keinen Mondaufgang hat und ein anderes keinen Monduntergang. Der Ort seines Aufgangs pendelt im Lauf des Monats nördlich und südlich von Osten, weiter als die Sonne in einem ganzen Jahr. Die Zeiten gelten für den oberen Mondrand über einem flachen Horizont; Berge und Gebäude verschieben sie um einige Minuten.',
  credit: 'Berechnet mit Astronomy Engine (MIT-Lizenz), auf etwa eine Minute genau.',
};

const fr: MoonTimesMessages = {
  path: '/fr/lever-et-coucher-de-la-lune',
  home: 'Accueil',
  crumb: 'Lever et coucher de la Lune',
  metaTitle: 'Lever et coucher de la Lune : horaires pour tout lieu',
  description:
    'À quelle heure la Lune se lève et se couche chaque jour du mois, où que vous soyez, de quel côté de l’horizon, et quelle part de son disque est éclairée.',
  title: 'Lever et coucher de la Lune',
  lede: 'Quand la Lune se lève et se couche chaque jour du mois, où regarder sur l’horizon et à quel point elle est pleine.',
  working: 'Calcul des horaires pour votre lieu…',
  yourPlace: 'votre lieu',
  monthIn: (mo, p) => `${mo} à ${p}`,
  caption: (mo, p) => `Lever, coucher et phase de la Lune chaque jour de ${mo} à ${p}`,
  tableRegion: 'Tableau des levers et couchers de la Lune',
  chooseMonth: 'Choisir un mois',
  prevMonth: 'Mois précédent',
  nextMonth: 'Mois suivant',
  cols: { day: 'Jour', rise: 'Lever', set: 'Coucher', high: 'Plus haute', phase: 'Phase', lit: 'Éclairée' },
  noRise: 'Pas de lever de Lune ce jour-là',
  noSet: 'Pas de coucher de Lune ce jour-là',
  today: (r, s) => `Aujourd’hui, la Lune ${r ? `se lève à ${r}` : 'ne se lève pas'} et ${s ? `se couche à ${s}` : 'ne se couche pas'}.`,
  next: (up, r, h, s) =>
    up
      ? `La Lune est levée${h ? `, au plus haut à ${h}` : ''}${s ? `, et se couche à ${s}` : ''}.`
      : `La Lune se lève à ${r ?? '—'}${h ? `, est au plus haut à ${h}` : ''}${s ? ` et se couche à ${s}` : ''}.`,
  compass: { N: 'N', NE: 'NE', E: 'E', SE: 'SE', S: 'S', SW: 'SO', W: 'O', NW: 'NO' },
  compassNote: 'Les lettres après chaque heure indiquent de quel côté de l’horizon la Lune se lève ou se couche.',
  howHeading: 'Pourquoi les horaires changent',
  how: 'La Lune fait le tour de la Terre en un mois : elle se lève donc environ 50 minutes plus tard chaque jour. Environ une fois par mois, le lever passe après minuit : une date n’a alors aucun lever de Lune, et une autre aucun coucher. Son point de lever oscille au nord et au sud de l’est au fil du mois, plus largement que le Soleil en une année. Les horaires valent pour le bord supérieur de la Lune sur un horizon dégagé ; collines et bâtiments les décalent de quelques minutes.',
  credit: 'Calculé avec Astronomy Engine (licence MIT), à une minute près environ.',
};

export const MOON_TIMES_MESSAGES: Record<Locale, MoonTimesMessages> = { en, es, pt, de, fr };
