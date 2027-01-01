/** Daylight saving time dates by country (/daylight-saving-time and twins), from the browser's tz rules. */
import type { Locale } from '../locales';

export interface DstMessages {
  path: string;
  home: string;
  crumb: string;
  metaTitle: string;
  description: string;
  title: string;
  lede: string;
  country: string;
  none: (country: string) => string;
  forward: (date: string, from: string, to: string) => string;
  back: (date: string, from: string, to: string) => string;
  nextChange: (days: number) => string;
  yours: (zone: string) => string;
  yourNone: string;
  yourShift: (place: string, r1: string, r2: string, s1: string, s2: string) => string;
  today: string;
  year: (y: number) => string;
  zone: string;
  sameRules: (n: number) => string;
  /** Zones of a country whose clocks stay the same all year, when other zones change. */
  noChangeZones: (zones: string) => string;
  hour: (h: number) => string;
  noteHeading: string;
  notes: string[];
  credit: string;
}

// The year searchers type ("daylight saving time 2027"); like routeMeta's Y, it turns over two weeks before New Year.
const Y = new Date(Date.now() + 14 * 86_400_000).getUTCFullYear();

const en: DstMessages = {
  path: '/daylight-saving-time',
  home: 'Home',
  crumb: 'Daylight saving time',
  metaTitle: `Daylight saving time ${Y}: when do the clocks change?`,
  description:
    'The dates and times the clocks go forward and back this year and next, for every country, including the ones that no longer change their clocks.',
  title: 'When do the clocks change?',
  lede: 'The dates and times the clocks go forward and back, this year and next, for any country.',
  country: 'Country',
  none: (c) => `${c} does not change its clocks: the time stays the same all year.`,
  forward: (d, a, b) => `Clocks go forward on ${d}, at ${a} (to ${b})`,
  back: (d, a, b) => `Clocks go back on ${d}, at ${a} (to ${b})`,
  nextChange: (n) => (n === 1 ? 'Tomorrow' : `In ${n} days`),
  yours: (z) => `Your clocks (${z})`,
  yourNone: 'Your time zone does not change its clocks: the time stays the same all year.',
  yourShift: (p, r1, r2, s1, s2) => `In ${p}, sunrise moves from ${r1} the day before to ${r2}, and sunset from ${s1} to ${s2}.`,
  today: 'Today',
  year: (y) => `${y}`,
  zone: 'Time zone',
  sameRules: (n) => `${n} time zones with the same changes`,
  noChangeZones: (z) => `No clock changes, the time stays the same all year: ${z}.`,
  hour: (h) => `${h} hour${h === 1 ? '' : 's'}`,
  noteHeading: 'Good to know',
  notes: [
    'Dates come from the time zone rules built into your browser and device, which follow the international tz database. Governments sometimes change these rules at short notice; a browser update brings the change.',
    'In the southern hemisphere the clocks go forward in spring (around October) and back in autumn (around April).',
    'Phones and computers change their clocks by themselves. Ovens, cars and some watches need changing by hand.',
  ],
  credit: 'Rules: IANA tz database, via your browser. Country time zones: countries-and-timezones (MIT).',
};

const es: DstMessages = {
  path: '/es/cambio-de-hora',
  home: 'Inicio',
  crumb: 'Cambio de hora',
  metaTitle: `Cambio de hora ${Y}: cuándo se adelantan y atrasan los relojes`,
  description:
    'Las fechas y horas en que se adelantan y se atrasan los relojes este año y el próximo, en cada país, incluidos los que ya no cambian la hora.',
  title: '¿Cuándo cambia la hora?',
  lede: 'Las fechas y horas en que se adelantan y se atrasan los relojes, este año y el próximo, en cualquier país.',
  country: 'País',
  none: (c) => `${c}: no se cambia la hora, es la misma todo el año.`,
  forward: (d, a, b) => `Los relojes se adelantan el ${d}, a las ${a} (pasan a ser las ${b})`,
  back: (d, a, b) => `Los relojes se atrasan el ${d}, a las ${a} (pasan a ser las ${b})`,
  nextChange: (n) => (n === 1 ? 'Mañana' : `Dentro de ${n} días`),
  yours: (z) => `Tus relojes (${z})`,
  yourNone: 'Tu zona horaria no cambia la hora: es la misma todo el año.',
  yourShift: (p, r1, r2, s1, s2) => `En ${p}, el amanecer pasa de las ${r1} del día anterior a las ${r2}, y el atardecer de las ${s1} a las ${s2}.`,
  today: 'Hoy',
  year: (y) => `${y}`,
  zone: 'Zona horaria',
  sameRules: (n) => `${n} zonas horarias con los mismos cambios`,
  noChangeZones: (z) => `Sin cambio de hora, la misma todo el año: ${z}.`,
  hour: (h) => `${h} hora${h === 1 ? '' : 's'}`,
  noteHeading: 'Conviene saber',
  notes: [
    'Las fechas salen de las reglas de zonas horarias incluidas en tu navegador y tu dispositivo, que siguen la base de datos internacional tz. Los gobiernos a veces cambian estas reglas con poca antelación; una actualización del navegador incorpora el cambio.',
    'En el hemisferio sur los relojes se adelantan en primavera (hacia octubre) y se atrasan en otoño (hacia abril).',
    'Los móviles y los ordenadores cambian la hora solos. Hornos, coches y algunos relojes hay que cambiarlos a mano.',
  ],
  credit: 'Reglas: base de datos tz de IANA, a través de tu navegador. Zonas por país: countries-and-timezones (MIT).',
};

const pt: DstMessages = {
  path: '/pt/horario-de-verao',
  home: 'Início',
  crumb: 'Horário de verão',
  metaTitle: `Horário de verão ${Y}: quando os relógios adiantam e atrasam`,
  description:
    'As datas e horários em que os relógios adiantam e atrasam este ano e no próximo, em cada país, inclusive os que não mudam mais a hora, como o Brasil.',
  title: 'Quando muda a hora?',
  lede: 'As datas e horários em que os relógios adiantam e atrasam, este ano e no próximo, em qualquer país.',
  country: 'País',
  none: (c) => `${c}: não há horário de verão, a hora é a mesma o ano todo.`,
  forward: (d, a, b) => `Os relógios adiantam em ${d}, às ${a} (passam para ${b})`,
  back: (d, a, b) => `Os relógios atrasam em ${d}, às ${a} (passam para ${b})`,
  nextChange: (n) => (n === 1 ? 'Amanhã' : `Daqui a ${n} dias`),
  yours: (z) => `Seus relógios (${z})`,
  yourNone: 'Seu fuso horário não muda a hora: ela é a mesma o ano todo.',
  yourShift: (p, r1, r2, s1, s2) => `Em ${p}, o nascer do sol passa de ${r1} na véspera para ${r2}, e o pôr do sol de ${s1} para ${s2}.`,
  today: 'Hoje',
  year: (y) => `${y}`,
  zone: 'Fuso horário',
  sameRules: (n) => `${n} fusos horários com as mesmas mudanças`,
  noChangeZones: (z) => `Sem mudança de horário, o mesmo o ano todo: ${z}.`,
  hour: (h) => `${h} hora${h === 1 ? '' : 's'}`,
  noteHeading: 'Bom saber',
  notes: [
    'As datas vêm das regras de fusos horários do seu navegador e aparelho, que seguem a base de dados internacional tz. Os governos às vezes mudam essas regras em cima da hora; uma atualização do navegador traz a mudança.',
    'No Hemisfério Sul, os relógios adiantam na primavera (por volta de outubro) e atrasam no outono (por volta de abril). O Brasil não tem horário de verão desde 2019.',
    'Celulares e computadores mudam a hora sozinhos. Fornos, carros e alguns relógios precisam ser ajustados à mão.',
  ],
  credit: 'Regras: base de dados tz da IANA, pelo seu navegador. Fusos por país: countries-and-timezones (MIT).',
};

const de: DstMessages = {
  path: '/de/zeitumstellung',
  home: 'Startseite',
  crumb: 'Zeitumstellung',
  metaTitle: `Zeitumstellung ${Y}: wann werden die Uhren umgestellt?`,
  description:
    'Wann die Uhren in diesem und im nächsten Jahr vor- und zurückgestellt werden, für jedes Land, auch für die Länder, die nicht mehr umstellen.',
  title: 'Wann ist Zeitumstellung?',
  lede: 'Wann die Uhren vor- und zurückgestellt werden, in diesem und im nächsten Jahr, für jedes Land.',
  country: 'Land',
  none: (c) => `${c}: keine Zeitumstellung, die Uhrzeit bleibt das ganze Jahr gleich.`,
  forward: (d, a, b) => `Die Uhren werden am ${d} um ${a} vorgestellt (auf ${b})`,
  back: (d, a, b) => `Die Uhren werden am ${d} um ${a} zurückgestellt (auf ${b})`,
  nextChange: (n) => (n === 1 ? 'Morgen' : `In ${n} Tagen`),
  yours: (z) => `Ihre Uhren (${z})`,
  yourNone: 'Ihre Zeitzone stellt die Uhren nicht um: Die Zeit bleibt das ganze Jahr gleich.',
  yourShift: (p, r1, r2, s1, s2) => `In ${p} geht die Sonne an diesem Tag um ${r2} statt um ${r1} auf und um ${s2} statt um ${s1} unter.`,
  today: 'Heute',
  year: (y) => `${y}`,
  zone: 'Zeitzone',
  sameRules: (n) => `${n} Zeitzonen mit denselben Umstellungen`,
  noChangeZones: (z) => `Keine Zeitumstellung, die Uhrzeit bleibt das ganze Jahr gleich: ${z}.`,
  hour: (h) => `${h} Stunde${h === 1 ? '' : 'n'}`,
  noteHeading: 'Gut zu wissen',
  notes: [
    'Die Termine stammen aus den Zeitzonenregeln Ihres Browsers und Geräts, die der internationalen tz-Datenbank folgen. Regierungen ändern diese Regeln manchmal kurzfristig; ein Browser-Update bringt die Änderung.',
    'Auf der Südhalbkugel werden die Uhren im Frühling (um Oktober) vor- und im Herbst (um April) zurückgestellt.',
    'Handys und Computer stellen sich selbst um. Backöfen, Autos und manche Uhren muss man von Hand umstellen.',
  ],
  credit: 'Regeln: IANA-tz-Datenbank über Ihren Browser. Zeitzonen je Land: countries-and-timezones (MIT).',
};

const fr: DstMessages = {
  path: '/fr/changement-heure',
  home: 'Accueil',
  crumb: 'Changement d’heure',
  metaTitle: `Changement d’heure ${Y} : quand avancer et reculer les horloges`,
  description:
    'Les dates et heures du passage à l’heure d’été et à l’heure d’hiver cette année et l’an prochain, pour chaque pays, y compris ceux qui ne changent plus.',
  title: 'Quand change-t-on d’heure ?',
  lede: 'Les dates et heures où l’on avance et recule les horloges, cette année et l’an prochain, pour n’importe quel pays.',
  country: 'Pays',
  none: (c) => `${c} : pas de changement d’heure, l’heure reste la même toute l’année.`,
  forward: (d, a, b) => `On avance les horloges le ${d}, à ${a} (il sera ${b})`,
  back: (d, a, b) => `On recule les horloges le ${d}, à ${a} (il sera ${b})`,
  nextChange: (n) => (n === 1 ? 'Demain' : `Dans ${n} jours`),
  yours: (z) => `Vos horloges (${z})`,
  yourNone: 'Votre fuseau horaire ne change pas d’heure : elle reste la même toute l’année.',
  yourShift: (p, r1, r2, s1, s2) => `À ${p}, le soleil se lève ce jour-là à ${r2} au lieu de ${r1} la veille, et se couche à ${s2} au lieu de ${s1}.`,
  today: 'Aujourd’hui',
  year: (y) => `${y}`,
  zone: 'Fuseau horaire',
  sameRules: (n) => `${n} fuseaux horaires aux mêmes changements`,
  noChangeZones: (z) => `Pas de changement d’heure, la même toute l’année : ${z}.`,
  hour: (h) => `${h} heure${h === 1 ? '' : 's'}`,
  noteHeading: 'Bon à savoir',
  notes: [
    'Les dates viennent des règles de fuseaux horaires intégrées à votre navigateur et à votre appareil, qui suivent la base de données internationale tz. Les gouvernements modifient parfois ces règles au dernier moment ; une mise à jour du navigateur apporte le changement.',
    'Dans l’hémisphère Sud, on avance les horloges au printemps (vers octobre) et on les recule en automne (vers avril).',
    'Les téléphones et les ordinateurs changent d’heure tout seuls. Fours, voitures et certaines montres se règlent à la main.',
  ],
  credit: 'Règles : base de données tz de l’IANA, via votre navigateur. Fuseaux par pays : countries-and-timezones (MIT).',
};

export const DST_MESSAGES: Record<Locale, DstMessages> = { en, es, pt, de, fr };
