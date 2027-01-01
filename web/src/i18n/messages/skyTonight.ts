/** Sun, Moon and planets tonight (/sky-tonight and twins). Times and numbers come in already formatted. */
import type { Locale } from '../locales';
import { frDe } from './t10Shared';

export type Quarter = 'new' | 'first' | 'full' | 'last';

export interface SkyTonightMessages {
  path: string;
  metaTitle: string;
  description: string;
  home: string;
  crumb: string;
  title: string;
  lede: string;
  moreGuides: string;
  guides: { nightSky: string; moonCalendar: string; sunTable: string; starChart: string };
  calculating: (place: string) => string;
  quarters: Record<Quarter, string>;
  moonHeading: (phase: string, pct: string) => string;
  moonAge: (days: string, waxing: boolean) => string;
  riseSet: (rise: string | null, set: string | null) => string;
  southern: string;
  sunHeading: string;
  sunrise: string;
  sunset: string;
  daylight: string;
  highest: string;
  hm: (h: number, m: number) => string;
  polarNight: string;
  midnightSun: string;
  twilight: (cd: string, ck: string, nd: string, nk: string, ad: string, ak: string) => string;
  chart: { horizon: string; sun: string; moon: string; night: string; now: string };
  tonightHeading: string;
  notDark: (place: string) => string;
  window: (dusk: string, dawn: string, place: string) => string;
  cols: { planet: string; visible: string; best: string; brightness: string; in: string };
  range: (from: string, until: string) => string;
  notTonight: string;
  bestAt: (time: string, alt: number, dirIn: string) => string;
  atHeading: (time: string) => string;
  slider: string;
  magNote: string;
  visibleWord: string;
  visibleRest: (alt: number, dir: string, dirIn: string, mag: string) => string;
  below: (rise: string | null) => string;
  tooLow: (alt: number, dirIn: string) => string;
  nearSun: (deg: number) => string;
  comingHeading: string;
  coming: {
    meteors: [string, (place: string) => string];
    eclipses: [string, (place: string) => string];
    fullMoons: [string, string];
    seasons: [string, (place: string) => string];
    planets: [string, string];
    iss: [string, (place: string) => string];
  };
  credit: string;
}

const en: SkyTonightMessages = {
  path: '/sky-tonight',
  metaTitle: "What's in the sky tonight: planets, Moon and space station",
  description:
    "Which planets you can see tonight from your place and when, the Moon's phase and moonrise, sunset and twilight, and space station passes.",
  home: 'Home',
  crumb: 'Sun, Moon and planets',
  title: 'What’s in the sky tonight: Sun, Moon and planets',
  lede: "Today's Moon phase, sunrise, sunset and twilight, and which planets you can see tonight. Calculated from the positions of the Sun, Moon and planets, not fetched from a service.",
  moreGuides: 'More sky guides',
  guides: { nightSky: 'Night sky this month', moonCalendar: 'Moon calendar', sunTable: 'Sunrise and sunset table', starChart: 'Star chart' },
  calculating: (p) => `Calculating for ${p}…`,
  quarters: { new: 'New Moon', first: 'First quarter', full: 'Full Moon', last: 'Last quarter' },
  moonHeading: (ph, pct) => `${ph}, ${pct} lit`,
  moonAge: (d, w) => `The Moon is ${d} days past new and ${w ? 'growing' : 'shrinking'}.`,
  riseSet: (r, s) => (r || s ? `Today it rises at ${r ?? 'none'} and sets at ${s ?? 'none'}.` : 'It does not rise or set here today.'),
  southern: 'Drawn as it looks from the Southern Hemisphere, where the lit side is reversed.',
  sunHeading: 'The Sun today',
  sunrise: 'Sunrise',
  sunset: 'Sunset',
  daylight: 'Daylight',
  highest: 'Highest at',
  hm: (h, m) => `${h} h ${m} min`,
  polarNight: 'Polar night: the Sun stays below the horizon all day here.',
  midnightSun: 'Midnight sun: the Sun stays above the horizon all day here.',
  twilight: (cd, ck, nd, nk, ad, ak) =>
    `Twilight: civil ${cd} to ${ck}, nautical ${nd} to ${nk}, astronomical ${ad} to ${ak}. The sky is fully dark between the end of astronomical twilight and the start of the next one.`,
  chart: { horizon: 'horizon', sun: 'Sun', moon: 'Moon', night: 'Night (Sun more than 6° below the horizon)', now: 'Dotted line: now.' },
  tonightHeading: 'Planets tonight',
  notDark: (p) =>
    `The sky in ${p} does not get dark enough tonight to see the planets well (the Sun stays less than 6° below the horizon).`,
  window: (a, b, p) => `When each planet is at least 5° up between dusk (${a}) and dawn (${b}) in ${p}.`,
  cols: { planet: 'Planet', visible: 'Visible', best: 'Best', brightness: 'Brightness', in: 'In' },
  range: (a, b) => `${a} to ${b}`,
  notTonight: 'Not tonight',
  bestAt: (t, alt, d) => `${t}, ${alt}° up ${d}`,
  atHeading: (t) => `Planets at ${t}`,
  slider: 'Move through the night, from dusk to dawn',
  magNote:
    'Brightness is a magnitude: lower numbers are brighter, and anything below about 1 stands out even in a city. A planet close to the Sun in the sky is lost in its glare.',
  visibleWord: 'Visible',
  visibleRest: (alt, d, _i, mag) => `, ${alt}° above the ${d} horizon, brightness ${mag}.`,
  below: (r) => `Below the horizon at this time. Rises ${r ?? 'not in the next day'}.`,
  tooLow: (alt, d) => `Too low or the sky is too bright (${alt}° up, ${d}).`,
  nearSun: (deg) => `It is only ${deg}° from the Sun, so it is hard to see this week.`,
  comingHeading: 'Coming up in the sky',
  coming: {
    meteors: ['Meteor showers', (p) => `: the next peaks, moonlight, and the best time to look from ${p}.`],
    eclipses: ['Eclipses', (p) => `: every solar and lunar eclipse in the next five years, and what each looks like from ${p}.`],
    fullMoons: ['Full moons', ': every full moon of the next year, with names and supermoons.'],
    seasons: ['Solstices and equinoxes', (p) => `: when the seasons turn, and how long the day is in ${p}.`],
    planets: ['The planets', ": distances now and each planet's next best viewing date."],
    iss: ['Space station passes', (p) => ` over ${p}.`],
  },
  credit:
    'Calculated with the open-source Astronomy Engine library (VSOP87 planetary theory and NOVAS-derived methods). Checked against U.S. Naval Observatory Moon phase times and published sunrise tables: phases agree within a minute, sunrise and sunset within about two minutes. Hills, buildings and weather are not taken into account.',
};

const es: SkyTonightMessages = {
  path: '/es/cielo-esta-noche',
  metaTitle: 'Cielo esta noche: planetas visibles, Luna y crepúsculo',
  description:
    'Qué planetas se ven esta noche desde tu lugar y a qué hora, la fase de la Luna, su salida y puesta, la puesta de sol y el crepúsculo.',
  home: 'Inicio',
  crumb: 'Cielo esta noche',
  title: 'El Sol, la Luna y los planetas esta noche',
  lede: 'La fase de la Luna de hoy, la salida y la puesta del Sol, el crepúsculo y qué planetas puedes ver esta noche. Calculado a partir de las posiciones del Sol, la Luna y los planetas, sin consultar ningún servicio externo.',
  moreGuides: 'Más guías del cielo',
  guides: { nightSky: 'El cielo este mes', moonCalendar: 'Calendario lunar', sunTable: 'Tabla de salida y puesta del sol', starChart: 'Mapa estelar' },
  calculating: (p) => `Calculando para ${p}…`,
  quarters: { new: 'Luna nueva', first: 'Cuarto creciente', full: 'Luna llena', last: 'Cuarto menguante' },
  moonHeading: (ph, pct) => `${ph}, iluminada al ${pct}`,
  moonAge: (d, w) => `Han pasado ${d} días desde la luna nueva y la Luna está ${w ? 'creciendo' : 'menguando'}.`,
  riseSet: (r, s) =>
    r && s
      ? `Hoy sale a las ${r} y se pone a las ${s}.`
      : r
        ? `Hoy sale a las ${r} y no se pone.`
        : s
          ? `Hoy se pone a las ${s} y no sale.`
          : 'Hoy no sale ni se pone aquí.',
  southern: 'Dibujada como se ve desde el hemisferio sur, donde el lado iluminado está invertido.',
  sunHeading: 'El Sol hoy',
  sunrise: 'Salida del sol',
  sunset: 'Puesta del sol',
  daylight: 'Horas de luz',
  highest: 'Punto más alto',
  hm: (h, m) => `${h} h ${m} min`,
  polarNight: 'Noche polar: aquí el Sol se queda bajo el horizonte todo el día.',
  midnightSun: 'Sol de medianoche: aquí el Sol se queda sobre el horizonte todo el día.',
  twilight: (cd, ck, nd, nk, ad, ak) =>
    `Crepúsculo civil de ${cd} a ${ck}, náutico de ${nd} a ${nk} y astronómico de ${ad} a ${ak}. El cielo está completamente oscuro entre el final del crepúsculo astronómico y el comienzo del siguiente.`,
  chart: {
    horizon: 'horizonte',
    sun: 'Sol',
    moon: 'Luna',
    night: 'Noche (el Sol a más de 6° bajo el horizonte)',
    now: 'Línea de puntos: ahora.',
  },
  tonightHeading: 'Planetas esta noche',
  notDark: (p) =>
    `Esta noche el cielo de ${p} no se oscurece lo suficiente para ver bien los planetas (el Sol no baja más de 6° bajo el horizonte).`,
  window: (a, b, p) => `Cuándo está cada planeta al menos a 5° de altura entre el anochecer (${a}) y el amanecer (${b}) en ${p}.`,
  cols: { planet: 'Planeta', visible: 'Visible', best: 'Mejor momento', brightness: 'Brillo', in: 'Constelación' },
  range: (a, b) => `de ${a} a ${b}`,
  notTonight: 'No esta noche',
  bestAt: (t, alt, d) => `${t}, a ${alt}° de altura ${d}`,
  atHeading: (t) => `Los planetas a las ${t}`,
  slider: 'Recorre la noche, del anochecer al amanecer',
  magNote:
    'El brillo es una magnitud: cuanto más bajo el número, más brillante, y todo lo que esté por debajo de 1 aproximadamente destaca incluso en una ciudad. Un planeta cercano al Sol en el cielo se pierde en su resplandor.',
  visibleWord: 'Visible',
  visibleRest: (alt, _d, d, mag) => `, a ${alt}° de altura ${d}, brillo ${mag}.`,
  below: (r) => (r ? `Bajo el horizonte a esta hora. Sale: ${r}.` : 'Bajo el horizonte a esta hora. No sale en las próximas 24 horas.'),
  tooLow: (alt, d) => `Demasiado bajo o con el cielo demasiado claro (a ${alt}° de altura, ${d}).`,
  nearSun: (deg) => `Está a solo ${deg}° del Sol: esta semana es difícil de ver.`,
  comingHeading: 'Próximamente en el cielo',
  coming: {
    meteors: ['Lluvias de estrellas', (p) => `: los próximos máximos, la luz de la Luna y la mejor hora para mirar desde ${p}.`],
    eclipses: ['Eclipses', (p) => `: todos los eclipses de Sol y de Luna de los próximos cinco años, y cómo se ve cada uno desde ${p}.`],
    fullMoons: ['Lunas llenas', ': todas las lunas llenas del próximo año, con sus nombres y las superlunas.'],
    seasons: ['Solsticios y equinoccios', (p) => `: cuándo cambian las estaciones y cuánto dura el día en ${p}.`],
    planets: ['Los planetas', ': a qué distancia están ahora y la próxima fecha buena para ver cada uno.'],
    iss: ['Pasos de la estación espacial', (p) => ` sobre ${p}.`],
  },
  credit:
    'Calculado con la biblioteca de código abierto Astronomy Engine (teoría planetaria VSOP87 y métodos derivados de NOVAS). Comprobado con las horas de las fases lunares del Observatorio Naval de EE. UU. y con tablas de salida del sol publicadas: las fases coinciden con un margen de un minuto, y la salida y la puesta del sol con unos dos minutos. No se tienen en cuenta montañas, edificios ni el tiempo.',
};

const pt: SkyTonightMessages = {
  path: '/pt/ceu-esta-noite',
  metaTitle: 'Céu esta noite: planetas visíveis, Lua e crepúsculo',
  description:
    'Quais planetas dá para ver esta noite de onde você está e em que horário, a fase da Lua, o nascer e o pôr da Lua e do Sol, e o crepúsculo.',
  home: 'Início',
  crumb: 'Céu esta noite',
  title: 'O Sol, a Lua e os planetas esta noite',
  lede: 'A fase da Lua hoje, o nascer e o pôr do sol, o crepúsculo e quais planetas você pode ver esta noite. Calculado a partir das posições do Sol, da Lua e dos planetas, sem consultar nenhum serviço externo.',
  moreGuides: 'Mais guias do céu',
  guides: { nightSky: 'O céu deste mês', moonCalendar: 'Calendário lunar', sunTable: 'Tabela de nascer e pôr do sol', starChart: 'Mapa celeste' },
  calculating: (p) => `Calculando: ${p}…`,
  quarters: { new: 'Lua nova', first: 'Quarto crescente', full: 'Lua cheia', last: 'Quarto minguante' },
  moonHeading: (ph, pct) => `${ph}, ${pct} iluminada`,
  moonAge: (d, w) => `Faz ${d} dias desde a lua nova, e a Lua está ${w ? 'crescendo' : 'minguando'}.`,
  riseSet: (r, s) =>
    r && s
      ? `Hoje ela nasce às ${r} e se põe às ${s}.`
      : r
        ? `Hoje ela nasce às ${r} e não se põe.`
        : s
          ? `Hoje ela se põe às ${s} e não nasce.`
          : 'Hoje ela não nasce nem se põe aqui.',
  southern: 'Desenhada como é vista do Hemisfério Sul, onde o lado iluminado fica invertido.',
  sunHeading: 'O Sol hoje',
  sunrise: 'Nascer do sol',
  sunset: 'Pôr do sol',
  daylight: 'Duração do dia',
  highest: 'Ponto mais alto',
  hm: (h, m) => `${h} h ${m} min`,
  polarNight: 'Noite polar: aqui o Sol fica abaixo do horizonte o dia todo.',
  midnightSun: 'Sol da meia-noite: aqui o Sol fica acima do horizonte o dia todo.',
  twilight: (cd, ck, nd, nk, ad, ak) =>
    `Crepúsculo civil: ${cd} a ${ck}; náutico: ${nd} a ${nk}; astronômico: ${ad} a ${ak}. O céu fica totalmente escuro entre o fim do crepúsculo astronômico e o começo do seguinte.`,
  chart: {
    horizon: 'horizonte',
    sun: 'Sol',
    moon: 'Lua',
    night: 'Noite (Sol mais de 6° abaixo do horizonte)',
    now: 'Linha pontilhada: agora.',
  },
  tonightHeading: 'Planetas esta noite',
  notDark: (p) =>
    `${p}: esta noite o céu não fica escuro o bastante para ver bem os planetas (o Sol fica menos de 6° abaixo do horizonte).`,
  window: (a, b, p) => `${p}: quando cada planeta fica a pelo menos 5° de altura entre o anoitecer (${a}) e o amanhecer (${b}).`,
  cols: { planet: 'Planeta', visible: 'Visível', best: 'Melhor horário', brightness: 'Brilho', in: 'Constelação' },
  range: (a, b) => `${a} a ${b}`,
  notTonight: 'Não esta noite',
  bestAt: (t, alt, d) => `${t}, a ${alt}° de altura ${d}`,
  atHeading: (t) => `Os planetas às ${t}`,
  slider: 'Percorra a noite, do anoitecer ao amanhecer',
  magNote:
    'O brilho é uma magnitude: quanto menor o número, mais brilhante, e tudo abaixo de mais ou menos 1 se destaca até numa cidade. Um planeta perto do Sol no céu se perde no clarão.',
  visibleWord: 'Visível',
  visibleRest: (alt, _d, d, mag) => `, a ${alt}° de altura ${d}, brilho ${mag}.`,
  below: (r) => (r ? `Abaixo do horizonte neste horário. Nasce: ${r}.` : 'Abaixo do horizonte neste horário. Não nasce nas próximas 24 horas.'),
  tooLow: (alt, d) => `Baixo demais ou com o céu claro demais (a ${alt}° de altura, ${d}).`,
  nearSun: (deg) => `Está a apenas ${deg}° do Sol: nesta semana é difícil de ver.`,
  comingHeading: 'Em breve no céu',
  coming: {
    meteors: ['Chuvas de meteoros', (p) => `: os próximos picos, o luar e o melhor horário para observar. Local: ${p}.`],
    eclipses: ['Eclipses', (p) => `: todos os eclipses do Sol e da Lua dos próximos cinco anos, e como cada um aparece. Local: ${p}.`],
    fullMoons: ['Luas cheias', ': todas as luas cheias do próximo ano, com nomes e superluas.'],
    seasons: ['Solstícios e equinócios', (p) => `: quando mudam as estações e quanto dura o dia. Local: ${p}.`],
    planets: ['Os planetas', ': a distância de cada um agora e a próxima data boa para observá-lo.'],
    iss: ['Passagens da estação espacial', (p) => ` (${p}).`],
  },
  credit:
    'Calculado com a biblioteca de código aberto Astronomy Engine (teoria planetária VSOP87 e métodos derivados do NOVAS). Conferido com os horários das fases da Lua do Observatório Naval dos EUA e com tabelas publicadas de nascer do sol: as fases batem com margem de um minuto, e o nascer e o pôr do sol com cerca de dois minutos. Morros, prédios e o tempo não são levados em conta.',
};

const de: SkyTonightMessages = {
  path: '/de/sternenhimmel-heute',
  metaTitle: 'Sternenhimmel heute: sichtbare Planeten, Mond und Dämmerung',
  description:
    'Welche Planeten Sie heute Nacht von Ihrem Ort aus sehen und wann, dazu Mondphase, Mondaufgang, Sonnenuntergang und Dämmerung, für jeden Ort berechnet.',
  home: 'Startseite',
  crumb: 'Sternenhimmel heute',
  title: 'Sonne, Mond und Planeten heute Nacht',
  lede: 'Die Mondphase heute, Sonnenaufgang, Sonnenuntergang und Dämmerung, und welche Planeten Sie heute Nacht sehen können. Berechnet aus den Positionen von Sonne, Mond und Planeten, nicht von einem Dienst abgerufen.',
  moreGuides: 'Weitere Himmelsseiten',
  guides: { nightSky: 'Der Himmel in diesem Monat', moonCalendar: 'Mondkalender', sunTable: 'Tabelle für Sonnenaufgang und -untergang', starChart: 'Sternkarte' },
  calculating: (p) => `Berechnung für ${p}…`,
  quarters: { new: 'Neumond', first: 'Erstes Viertel', full: 'Vollmond', last: 'Letztes Viertel' },
  moonHeading: (ph, pct) => `${ph}, zu ${pct} beleuchtet`,
  moonAge: (d, w) => `Seit Neumond sind ${d} Tage vergangen, der Mond ${w ? 'nimmt zu' : 'nimmt ab'}.`,
  riseSet: (r, s) =>
    r && s
      ? `Heute geht er um ${r} auf und um ${s} unter.`
      : r
        ? `Heute geht er um ${r} auf und nicht unter.`
        : s
          ? `Heute geht er um ${s} unter und nicht auf.`
          : 'Heute geht er hier weder auf noch unter.',
  southern: 'So gezeichnet, wie er von der Südhalbkugel aus aussieht, wo die beleuchtete Seite vertauscht ist.',
  sunHeading: 'Die Sonne heute',
  sunrise: 'Sonnenaufgang',
  sunset: 'Sonnenuntergang',
  daylight: 'Tageslänge',
  highest: 'Höchststand',
  hm: (h, m) => `${h} h ${m} min`,
  polarNight: 'Polarnacht: Die Sonne bleibt hier den ganzen Tag unter dem Horizont.',
  midnightSun: 'Mitternachtssonne: Die Sonne bleibt hier den ganzen Tag über dem Horizont.',
  twilight: (cd, ck, nd, nk, ad, ak) =>
    `Dämmerung: bürgerlich ${cd} bis ${ck}, nautisch ${nd} bis ${nk}, astronomisch ${ad} bis ${ak}. Ganz dunkel ist der Himmel zwischen dem Ende der astronomischen Dämmerung und dem Beginn der nächsten.`,
  chart: {
    horizon: 'Horizont',
    sun: 'Sonne',
    moon: 'Mond',
    night: 'Nacht (Sonne mehr als 6° unter dem Horizont)',
    now: 'Gepunktete Linie: jetzt.',
  },
  tonightHeading: 'Planeten heute Nacht',
  notDark: (p) =>
    `Der Himmel über ${p} wird heute Nacht nicht dunkel genug, um die Planeten gut zu sehen (die Sonne sinkt nicht mehr als 6° unter den Horizont).`,
  window: (a, b, p) =>
    `Wann jeder Planet zwischen Abenddämmerung (${a}) und Morgendämmerung (${b}) in ${p} mindestens 5° hoch steht.`,
  cols: { planet: 'Planet', visible: 'Sichtbar', best: 'Am besten', brightness: 'Helligkeit', in: 'Sternbild' },
  range: (a, b) => `${a} bis ${b}`,
  notTonight: 'Heute Nacht nicht',
  bestAt: (t, alt, d) => `${t}, ${alt}° hoch ${d}`,
  atHeading: (t) => `Die Planeten um ${t}`,
  slider: 'Durch die Nacht gehen, von der Abend- bis zur Morgendämmerung',
  magNote:
    'Die Helligkeit wird in Größenklassen (Magnituden) angegeben: Kleinere Zahlen sind heller, und alles unter etwa 1 fällt selbst in der Stadt auf. Ein Planet nahe der Sonne geht in ihrem Glanz unter.',
  visibleWord: 'Sichtbar',
  visibleRest: (alt, _d, d, mag) => `, ${alt}° hoch ${d}, Helligkeit ${mag}.`,
  below: (r) => (r ? `Zu dieser Zeit unter dem Horizont. Aufgang: ${r}.` : 'Zu dieser Zeit unter dem Horizont. Kein Aufgang in den nächsten 24 Stunden.'),
  tooLow: (alt, d) => `Zu tief oder der Himmel ist zu hell (${alt}° hoch, ${d}).`,
  nearSun: (deg) => `Nur ${deg}° von der Sonne entfernt, daher diese Woche schwer zu sehen.`,
  comingHeading: 'Demnächst am Himmel',
  coming: {
    meteors: ['Sternschnuppen', (p) => `: die nächsten Maxima, das Mondlicht und die beste Beobachtungszeit von ${p} aus.`],
    eclipses: ['Finsternisse', (p) => `: alle Sonnen- und Mondfinsternisse der nächsten fünf Jahre und wie jede von ${p} aus aussieht.`],
    fullMoons: ['Vollmonde', ': alle Vollmonde des nächsten Jahres, mit Namen und Supermonden.'],
    seasons: ['Sonnenwenden und Tagundnachtgleichen', (p) => `: wann die Jahreszeiten wechseln und wie lang der Tag in ${p} ist.`],
    planets: ['Die Planeten', ': ihre Entfernung jetzt und der nächste gute Beobachtungstermin für jeden.'],
    iss: ['Überflüge der Raumstation', (p) => ` über ${p}.`],
  },
  credit:
    'Berechnet mit der Open-Source-Bibliothek Astronomy Engine (Planetentheorie VSOP87 und von NOVAS abgeleitete Verfahren). Geprüft an den Mondphasenzeiten des U.S. Naval Observatory und an veröffentlichten Sonnenaufgangstabellen: Die Phasen stimmen auf eine Minute, Auf- und Untergang der Sonne auf etwa zwei Minuten. Berge, Gebäude und Wetter werden nicht berücksichtigt.',
};

const fr: SkyTonightMessages = {
  path: '/fr/ciel-ce-soir',
  metaTitle: 'Ciel ce soir : planètes visibles, Lune et crépuscule',
  description:
    'Quelles planètes vous pouvez voir ce soir depuis chez vous et à quelle heure, la phase de la Lune, son lever, le coucher du Soleil et le crépuscule.',
  home: 'Accueil',
  crumb: 'Ciel ce soir',
  title: 'Le Soleil, la Lune et les planètes ce soir',
  lede: 'La phase de la Lune aujourd’hui, le lever et le coucher du Soleil, le crépuscule et les planètes visibles ce soir. Calculé à partir des positions du Soleil, de la Lune et des planètes, sans interroger de service extérieur.',
  moreGuides: 'Autres guides du ciel',
  guides: { nightSky: 'Le ciel ce mois-ci', moonCalendar: 'Calendrier lunaire', sunTable: 'Tableau des levers et couchers du Soleil', starChart: 'Carte du ciel' },
  calculating: (p) => `Calcul en cours pour ${p}…`,
  quarters: { new: 'Nouvelle lune', first: 'Premier quartier', full: 'Pleine lune', last: 'Dernier quartier' },
  moonHeading: (ph, pct) => `${ph}, éclairée à ${pct}`,
  moonAge: (d, w) => `${d} jours depuis la nouvelle lune ; la Lune est ${w ? 'croissante' : 'décroissante'}.`,
  riseSet: (r, s) =>
    r && s
      ? `Aujourd’hui, elle se lève à ${r} et se couche à ${s}.`
      : r
        ? `Aujourd’hui, elle se lève à ${r} et ne se couche pas.`
        : s
          ? `Aujourd’hui, elle se couche à ${s} et ne se lève pas.`
          : 'Aujourd’hui, elle ne se lève ni ne se couche ici.',
  southern: 'Dessinée telle qu’on la voit depuis l’hémisphère Sud, où le côté éclairé est inversé.',
  sunHeading: 'Le Soleil aujourd’hui',
  sunrise: 'Lever du Soleil',
  sunset: 'Coucher du Soleil',
  daylight: 'Durée du jour',
  highest: 'Au plus haut à',
  hm: (h, m) => `${h} h ${m} min`,
  polarNight: 'Nuit polaire : le Soleil reste sous l’horizon toute la journée ici.',
  midnightSun: 'Soleil de minuit : le Soleil reste au-dessus de l’horizon toute la journée ici.',
  twilight: (cd, ck, nd, nk, ad, ak) =>
    `Crépuscule civil de ${cd} à ${ck}, nautique de ${nd} à ${nk}, astronomique de ${ad} à ${ak}. Le ciel est complètement noir entre la fin du crépuscule astronomique et le début du suivant.`,
  chart: {
    horizon: 'horizon',
    sun: 'Soleil',
    moon: 'Lune',
    night: 'Nuit (Soleil à plus de 6° sous l’horizon)',
    now: 'Ligne pointillée : maintenant.',
  },
  tonightHeading: 'Les planètes ce soir',
  notDark: (p) =>
    `Ce soir, le ciel ${frDe(p)} ne devient pas assez sombre pour bien voir les planètes (le Soleil ne descend pas à plus de 6° sous l’horizon).`,
  window: (a, b, p) =>
    `Quand chaque planète est à au moins 5° de hauteur entre la tombée de la nuit (${a}) et l’aube (${b}), pour ${p}.`,
  cols: { planet: 'Planète', visible: 'Visible', best: 'Meilleur moment', brightness: 'Magnitude', in: 'Constellation' },
  range: (a, b) => `de ${a} à ${b}`,
  notTonight: 'Pas ce soir',
  bestAt: (t, alt, d) => `${t}, à ${alt}° de hauteur ${d}`,
  atHeading: (t) => `Les planètes à ${t}`,
  slider: 'Parcourir la nuit, du crépuscule à l’aube',
  magNote:
    'La luminosité se mesure en magnitude : plus le nombre est petit, plus l’astre est brillant, et tout ce qui est en dessous d’environ 1 se voit même en ville. Une planète proche du Soleil dans le ciel se perd dans son éclat.',
  visibleWord: 'Visible',
  visibleRest: (alt, _d, d, mag) => `, à ${alt}° de hauteur ${d}, magnitude ${mag}.`,
  below: (r) => (r ? `Sous l’horizon à cette heure. Lever : ${r}.` : 'Sous l’horizon à cette heure. Pas de lever dans les prochaines 24 heures.'),
  tooLow: (alt, d) => `Trop bas ou ciel trop clair (à ${alt}° de hauteur, ${d}).`,
  nearSun: (deg) => `À seulement ${deg}° du Soleil : difficile à voir cette semaine.`,
  comingHeading: 'Bientôt dans le ciel',
  coming: {
    meteors: ['Étoiles filantes', (p) => ` : les prochains pics, le clair de lune et la meilleure heure pour observer depuis ${p}.`],
    eclipses: ['Éclipses', (p) => ` : toutes les éclipses de Soleil et de Lune des cinq prochaines années, et leur aspect depuis ${p}.`],
    fullMoons: ['Pleines lunes', ' : toutes les pleines lunes de l’année à venir, avec leurs noms et les super lunes.'],
    seasons: ['Solstices et équinoxes', (p) => ` : quand les saisons changent et la durée du jour pour ${p}.`],
    planets: ['Les planètes', ' : leur distance actuelle et la prochaine bonne date pour observer chacune.'],
    iss: ['Passages de la station spatiale', (p) => ` au-dessus ${frDe(p)}.`],
  },
  credit:
    'Calculé avec la bibliothèque libre Astronomy Engine (théorie planétaire VSOP87 et méthodes dérivées de NOVAS). Vérifié avec les heures des phases de la Lune de l’U.S. Naval Observatory et des tables de lever du Soleil publiées : les phases concordent à une minute près, le lever et le coucher du Soleil à environ deux minutes. Le relief, les bâtiments et la météo ne sont pas pris en compte.',
};

export const SKY_TONIGHT_MESSAGES: Record<Locale, SkyTonightMessages> = { en, es, pt, de, fr };
