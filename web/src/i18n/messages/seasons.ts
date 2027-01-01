/** Solstices and equinoxes (/seasons and twins), worked out in the browser. */
import type { Locale } from '../locales';

type EventKey = 'marchEquinox' | 'juneSolstice' | 'septemberEquinox' | 'decemberSolstice';
type Season = 'spring' | 'summer' | 'autumn' | 'winter';

export interface SeasonsMessages {
  path: string;
  metaTitle: string;
  description: string;
  home: string;
  crumb: string;
  title: string;
  lede: string;
  next: string;
  event: Record<EventKey, string>;
  at: (time: string) => string;
  about: { december: string; june: string; equinox: string };
  countdown: (days: number, hours: number) => string;
  nowHeading: (place: string) => string;
  seasonNow: (season: Season, start: string, end: string, daysIn: number, daysLeft: number, met: Season) => string;
  daylight: (len: string, change: { seconds: number } | { minutes: string } | null, more: boolean) => string;
  polarDay: string;
  polarNight: string;
  chartLabel: (place: string, min: string, max: string) => string;
  chartNote: string;
  datesHeading: (y1: number, y2: number) => string;
  timesIn: (place: string | null) => string;
  tableRegion: string;
  caption: string;
  eventCol: string;
  lengthHeading: (place: string | null) => string;
  calculating: string;
  allDay: string;
  noSunrise: string;
  riseSet: (rise: string, set: string) => string;
  noonSun: (deg: number, below: boolean) => string;
  whyHeading: string;
  why: string;
  darkHeading: string;
  dark: string;
  darkest: (place: string, early: string, earlyTime: string, late: string, lateTime: string) => string;
  equalHeading: string;
  equal: string;
  equilux: (place: string, dates: string) => string;
  credit: string;
}

const en: SeasonsMessages = {
  path: '/seasons',
  metaTitle: 'Solstices and equinoxes',
  description:
    'When the next solstice and equinox are, to the minute in your time zone, which season you are in, how the daylight is changing and how long the day is on each one.',
  home: 'Home',
  crumb: 'Solstices and equinoxes',
  title: 'Solstices and equinoxes',
  lede: 'When the seasons turn, to the minute, in your time zone, which season you are in and how many days are left, how the daylight is changing, and how long the day is where you are on each one.',
  next: 'Next',
  event: {
    marchEquinox: 'March equinox',
    juneSolstice: 'June solstice',
    septemberEquinox: 'September equinox',
    decemberSolstice: 'December solstice',
  },
  at: (t) => `At ${t}.`,
  about: {
    december: 'The shortest day of the year in the Northern Hemisphere and the longest in the Southern.',
    june: 'The longest day of the year in the Northern Hemisphere and the shortest in the Southern.',
    equinox: 'The Sun is overhead at the equator, and day and night are close to equal everywhere.',
  },
  countdown: (d, h) => `In ${d} days and ${h} hours.`,
  nowHeading: (p) => `The season in ${p} now`,
  seasonNow: (s, a, b, i, l, met) =>
    `Astronomical ${s}, from ${a} to ${b}: ${i} days in, ${l} to go. Weather services count meteorological ${met} by whole months instead.`,
  daylight: (len, ch, more) =>
    `Today has ${len} of daylight${
      ch ? `, ${'seconds' in ch ? `${ch.seconds} seconds` : `${ch.minutes} minutes`} ${more ? 'more' : 'less'} than yesterday` : ', about the same as yesterday'
    }.`,
  polarDay: 'The Sun does not set today.',
  polarNight: 'The Sun does not rise today.',
  chartLabel: (p, a, b) => `Chart of day length through the year in ${p}: from about ${a} in the shortest days to ${b} in the longest.`,
  chartNote: 'Hours from sunrise to sunset; the dark line is today. Lines at 6, 12 and 18 hours.',
  datesHeading: (a, b) => `Dates and times, ${a} and ${b}`,
  timesIn: (p) => `Times in ${p ? `${p}’s time zone` : 'UTC'}.`,
  tableRegion: 'Solstice and equinox dates, scrolls sideways on small screens',
  caption: 'Solstice and equinox dates and times for two years',
  eventCol: 'Event',
  lengthHeading: (p) => `Day length in ${p ?? 'your place'}`,
  calculating: 'Calculating for your place…',
  allDay: '24 h of daylight',
  noSunrise: 'No sunrise',
  riseSet: (r, s) => `Sunrise ${r}, sunset ${s}`,
  noonSun: (d, below) => `Sun at noon: ${d}° up${below ? ' (below the horizon)' : ''}`,
  whyHeading: 'What the solstices and equinoxes are',
  why: 'Earth’s axis is tilted about 23.4° to its orbit. At a solstice one pole leans as far toward the Sun as it gets, so the Sun reaches its highest or lowest noon point of the year and the day is longest or shortest. At an equinox neither pole leans toward the Sun and it stands overhead at the equator.',
  darkHeading: 'Why the darkest evenings come before the shortest day',
  dark: 'Earth moves fastest in its orbit in early January, which shifts solar noon a little later each day around the December solstice. So the earliest sunset comes weeks before the solstice and the latest sunrise weeks after it, even though the day is shortest on the solstice.',
  darkest: (p, e, et, l, lt) =>
    `In ${p}, the earliest sunsets come around ${e} (${et}) and the latest sunrises around ${l} (${lt}), not on the solstice itself.`,
  equalHeading: 'Equal day and night is not quite on the equinox',
  equal: 'The air bends sunlight over the horizon, and sunrise is counted from the Sun’s top edge, so on the equinox the day is several minutes longer than the night. The day when they are closest to equal comes a few days before the March equinox and a few days after the September one.',
  equilux: (p, d) => `In ${p}, day and night are closest to equal around ${d}.`,
  credit:
    'Calculated with astronomy-engine, matching the times published by the US Naval Observatory to the minute. See also [today’s sunrise and sunset](/sky-tonight), [golden hour](/golden-hour) and [full moons](/full-moons).',
};

const ES_SEASON: Record<Season, [string, boolean]> = {
  spring: ['primavera', true],
  summer: ['verano', false],
  autumn: ['otoño', false],
  winter: ['invierno', false],
};
const es: SeasonsMessages = {
  path: '/es/solsticios-y-equinoccios',
  metaTitle: 'Solsticios y equinoccios: fechas y horas en tu zona horaria',
  description:
    'Cuándo son el próximo solsticio y el próximo equinoccio, al minuto en tu zona horaria, en qué estación estás y cuánto dura el día donde vives en cada uno.',
  home: 'Inicio',
  crumb: 'Solsticios y equinoccios',
  title: 'Solsticios y equinoccios',
  lede: 'Cuándo cambian las estaciones, al minuto y en tu zona horaria, en qué estación estás y cuántos días le quedan, cómo cambia la luz del día y cuánto dura el día donde estás en cada solsticio y equinoccio.',
  next: 'El próximo',
  event: {
    marchEquinox: 'Equinoccio de marzo',
    juneSolstice: 'Solsticio de junio',
    septemberEquinox: 'Equinoccio de septiembre',
    decemberSolstice: 'Solsticio de diciembre',
  },
  at: (t) => `A las ${t}.`,
  about: {
    december: 'El día más corto del año en el hemisferio norte y el más largo en el hemisferio sur.',
    june: 'El día más largo del año en el hemisferio norte y el más corto en el hemisferio sur.',
    equinox: 'El Sol está en el cenit sobre el ecuador, y el día y la noche duran casi lo mismo en todo el mundo.',
  },
  countdown: (d, h) => `Dentro de ${d} ${d === 1 ? 'día' : 'días'} y ${h} ${h === 1 ? 'hora' : 'horas'}.`,
  nowHeading: (p) => `La estación ahora en ${p}`,
  seasonNow: (s, a, b, i, l, met) => {
    const [n, fem] = ES_SEASON[s];
    const [mn, mfem] = ES_SEASON[met];
    return `${n.charAt(0).toUpperCase() + n.slice(1)} ${fem ? 'astronómica' : 'astronómico'}, del ${a} al ${b}: ${i === 1 ? 'lleva 1 día' : `lleva ${i} días`} y ${
      l === 1 ? 'queda 1' : `quedan ${l}`
    }. Los servicios meteorológicos cuentan, en cambio, ${mfem ? 'la' : 'el'} ${mn} ${mfem ? 'meteorológica' : 'meteorológico'} por meses completos.`;
  },
  daylight: (len, ch, more) =>
    `Hoy hay ${len} de luz${
      ch
        ? `, ${'seconds' in ch ? `${ch.seconds} ${ch.seconds === 1 ? 'segundo' : 'segundos'}` : `${ch.minutes} minutos`} ${more ? 'más' : 'menos'} que ayer`
        : ', más o menos lo mismo que ayer'
    }.`,
  polarDay: 'Hoy el Sol no se pone.',
  polarNight: 'Hoy el Sol no sale.',
  chartLabel: (p, a, b) => `Gráfico de la duración del día a lo largo del año en ${p}: de unas ${a} en los días más cortos a ${b} en los más largos.`,
  chartNote: 'Horas entre la salida y la puesta del Sol; la línea oscura es hoy. Líneas a las 6, 12 y 18 horas.',
  datesHeading: (a, b) => `Fechas y horas, ${a} y ${b}`,
  timesIn: (p) => (p ? `Horas en la zona horaria de ${p}.` : 'Horas en UTC.'),
  tableRegion: 'Fechas de solsticios y equinoccios; en pantallas pequeñas se desplaza hacia los lados',
  caption: 'Fechas y horas de los solsticios y equinoccios de dos años',
  eventCol: 'Fenómeno',
  lengthHeading: (p) => `Duración del día en ${p ?? 'tu lugar'}`,
  calculating: 'Calculando para tu lugar…',
  allDay: '24 h de luz',
  noSunrise: 'El Sol no sale',
  riseSet: (r, s) => `Salida del Sol ${r}, puesta ${s}`,
  noonSun: (d, below) => `Sol al mediodía: ${d}° de altura${below ? ' (bajo el horizonte)' : ''}`,
  whyHeading: 'Qué son los solsticios y los equinoccios',
  why: 'El eje de la Tierra está inclinado unos 23,4° respecto a su órbita. En un solsticio, uno de los polos se inclina hacia el Sol lo máximo posible, así que el Sol alcanza su punto más alto o más bajo del año al mediodía y el día es el más largo o el más corto. En un equinoccio ningún polo se inclina hacia el Sol, que queda en el cenit sobre el ecuador.',
  darkHeading: 'Por qué las tardes más oscuras llegan antes del día más corto',
  dark: 'La Tierra se mueve más deprisa en su órbita a principios de enero, y eso retrasa un poco cada día el mediodía solar en torno al solsticio de diciembre. Por eso la puesta de sol más temprana llega semanas antes del solsticio y la salida más tardía semanas después, aunque el día más corto sea el del solsticio.',
  darkest: (p, e, et, l, lt) =>
    `En ${p}, las puestas de sol más tempranas llegan hacia el ${e} (${et}) y las salidas más tardías hacia el ${l} (${lt}), no el mismo día del solsticio.`,
  equalHeading: 'El día y la noche no duran lo mismo justo en el equinoccio',
  equal: 'El aire curva la luz del Sol por encima del horizonte, y la salida se cuenta desde el borde superior del Sol, así que en el equinoccio el día dura varios minutos más que la noche. El día en que más se igualan llega unos días antes del equinoccio de marzo y unos días después del de septiembre.',
  equilux: (p, d) => `En ${p}, el día y la noche duran casi lo mismo hacia el ${d}.`,
  credit:
    'Calculado con astronomy-engine; coincide al minuto con las horas que publica el Observatorio Naval de Estados Unidos. Mira también la [salida y puesta del Sol](/es/amanecer-y-atardecer), la [hora dorada](/golden-hour) (en inglés) y las [lunas llenas](/es/luna).',
};

const PT_SEASON: Record<Season, [string, boolean]> = {
  spring: ['primavera', true],
  summer: ['verão', false],
  autumn: ['outono', false],
  winter: ['inverno', false],
};
const pt: SeasonsMessages = {
  path: '/pt/solsticios-e-equinocios',
  metaTitle: 'Solstícios e equinócios: datas e horários no seu fuso',
  description:
    'Quando são o próximo solstício e o próximo equinócio, ao minuto no seu fuso horário, em que estação você está, como a luz do dia muda e quanto dura o dia em cada um.',
  home: 'Início',
  crumb: 'Solstícios e equinócios',
  title: 'Solstícios e equinócios',
  lede: 'Quando as estações mudam, ao minuto e no seu fuso horário, em que estação você está e quantos dias faltam, como a luz do dia está mudando e quanto dura o dia onde você está em cada solstício e equinócio.',
  next: 'O próximo',
  event: {
    marchEquinox: 'Equinócio de março',
    juneSolstice: 'Solstício de junho',
    septemberEquinox: 'Equinócio de setembro',
    decemberSolstice: 'Solstício de dezembro',
  },
  at: (t) => `Às ${t}.`,
  about: {
    december: 'O dia mais curto do ano no Hemisfério Norte e o mais longo no Hemisfério Sul.',
    june: 'O dia mais longo do ano no Hemisfério Norte e o mais curto no Hemisfério Sul.',
    equinox: 'O Sol fica a pino sobre o equador, e o dia e a noite têm quase a mesma duração no mundo todo.',
  },
  countdown: (d, h) => `Daqui a ${d} ${d === 1 ? 'dia' : 'dias'} e ${h} ${h === 1 ? 'hora' : 'horas'}.`,
  nowHeading: (p) => `A estação do ano agora: ${p}`,
  seasonNow: (s, a, b, i, l, met) => {
    const [n, fem] = PT_SEASON[s];
    const [mn, mfem] = PT_SEASON[met];
    return `${n.charAt(0).toUpperCase() + n.slice(1)} ${fem ? 'astronômica' : 'astronômico'}, de ${a} a ${b}: ${i === 1 ? '1 dia já passou' : `${i} dias já passaram`} e ${
      l === 1 ? 'falta 1' : `faltam ${l}`
    }. Os serviços de meteorologia contam ${mfem ? 'a' : 'o'} ${mn} ${mfem ? 'meteorológica' : 'meteorológico'} por meses inteiros.`;
  },
  daylight: (len, ch, more) =>
    `Hoje tem ${len} de luz do dia${
      ch
        ? `, ${'seconds' in ch ? `${ch.seconds} ${ch.seconds === 1 ? 'segundo' : 'segundos'}` : `${ch.minutes} minutos`} a ${more ? 'mais' : 'menos'} que ontem`
        : ', mais ou menos o mesmo que ontem'
    }.`,
  polarDay: 'Hoje o Sol não se põe.',
  polarNight: 'Hoje o Sol não nasce.',
  chartLabel: (p, a, b) => `Gráfico da duração do dia ao longo do ano (${p}): de cerca de ${a} nos dias mais curtos a ${b} nos mais longos.`,
  chartNote: 'Horas entre o nascer e o pôr do sol; a linha escura é hoje. Linhas em 6, 12 e 18 horas.',
  datesHeading: (a, b) => `Datas e horários, ${a} e ${b}`,
  timesIn: (p) => (p ? `Horários no fuso horário local (${p}).` : 'Horários em UTC.'),
  tableRegion: 'Datas de solstícios e equinócios; em telas pequenas, rola para os lados',
  caption: 'Datas e horários dos solstícios e equinócios de dois anos',
  eventCol: 'Evento',
  lengthHeading: (p) => (p ? `Duração do dia: ${p}` : 'Duração do dia no seu local'),
  calculating: 'Calculando para o seu local…',
  allDay: '24 h de luz',
  noSunrise: 'O Sol não nasce',
  riseSet: (r, s) => `Nascer do sol ${r}, pôr do sol ${s}`,
  noonSun: (d, below) => `Sol ao meio-dia: ${d}° de altura${below ? ' (abaixo do horizonte)' : ''}`,
  whyHeading: 'O que são os solstícios e os equinócios',
  why: 'O eixo da Terra é inclinado cerca de 23,4° em relação à sua órbita. Num solstício, um dos polos fica o mais inclinado possível na direção do Sol, então o Sol chega ao ponto mais alto ou mais baixo do ano ao meio-dia e o dia é o mais longo ou o mais curto. Num equinócio nenhum polo se inclina para o Sol, que fica a pino sobre o equador.',
  darkHeading: 'Por que as tardes mais escuras vêm antes do dia mais curto',
  dark: 'A Terra anda mais rápido na sua órbita no começo de janeiro, o que atrasa um pouco o meio-dia solar a cada dia perto do solstício de dezembro. Por isso o pôr do sol mais cedo acontece semanas antes do solstício e o nascer do sol mais tarde semanas depois, embora o dia mais curto seja o do solstício.',
  darkest: (p, e, et, l, lt) =>
    `${p}: o pôr do sol mais cedo acontece por volta de ${e} (${et}) e o nascer do sol mais tarde por volta de ${l} (${lt}), e não no próprio solstício.`,
  equalHeading: 'Dia e noite iguais não caem exatamente no equinócio',
  equal: 'O ar curva a luz do Sol acima do horizonte, e o nascer do sol é contado a partir da borda de cima do Sol, então no equinócio o dia dura alguns minutos a mais que a noite. O dia em que eles ficam mais parecidos chega alguns dias antes do equinócio de março e alguns dias depois do de setembro.',
  equilux: (p, d) => `${p}: dia e noite têm quase a mesma duração por volta de ${d}.`,
  credit:
    'Calculado com astronomy-engine; confere ao minuto com os horários publicados pelo Observatório Naval dos Estados Unidos. Veja também o [nascer e pôr do sol](/pt/nascer-e-por-do-sol), a [hora dourada](/golden-hour) (em inglês) e as [luas cheias](/pt/fases-da-lua).',
};

const DE_SEASON: Record<Season, string> = { spring: 'Frühling', summer: 'Sommer', autumn: 'Herbst', winter: 'Winter' };
const de: SeasonsMessages = {
  path: '/de/sonnenwende-und-tagundnachtgleiche',
  metaTitle: 'Sonnenwende und Tagundnachtgleiche: Termine und Uhrzeiten',
  description:
    'Wann die nächste Sonnenwende und Tagundnachtgleiche ist, minutengenau in Ihrer Zeitzone, welche Jahreszeit gerade ist und wie lang der Tag an Ihrem Ort ist.',
  home: 'Startseite',
  crumb: 'Sonnenwende und Tagundnachtgleiche',
  title: 'Sonnenwenden und Tagundnachtgleichen',
  lede: 'Wann die Jahreszeiten wechseln, minutengenau in Ihrer Zeitzone, in welcher Jahreszeit Sie sind und wie viele Tage sie noch dauert, wie sich das Tageslicht ändert und wie lang der Tag an Ihrem Ort an jedem dieser Termine ist.',
  next: 'Als Nächstes',
  event: {
    marchEquinox: 'Tagundnachtgleiche im März',
    juneSolstice: 'Sonnenwende im Juni',
    septemberEquinox: 'Tagundnachtgleiche im September',
    decemberSolstice: 'Sonnenwende im Dezember',
  },
  at: (t) => `Um ${t}.`,
  about: {
    december: 'Der kürzeste Tag des Jahres auf der Nordhalbkugel und der längste auf der Südhalbkugel.',
    june: 'Der längste Tag des Jahres auf der Nordhalbkugel und der kürzeste auf der Südhalbkugel.',
    equinox: 'Die Sonne steht senkrecht über dem Äquator, und Tag und Nacht sind überall fast gleich lang.',
  },
  countdown: (d, h) => `In ${d} ${d === 1 ? 'Tag' : 'Tagen'} und ${h} ${h === 1 ? 'Stunde' : 'Stunden'}.`,
  nowHeading: (p) => `Die Jahreszeit in ${p}`,
  seasonNow: (s, a, b, i, l, met) =>
    `Astronomischer ${DE_SEASON[s]}, vom ${a} bis zum ${b}: ${i === 1 ? 'seit 1 Tag' : `seit ${i} Tagen`}, ${
      l === 1 ? 'noch 1 Tag' : `noch ${l} Tage`
    }. Wetterdienste zählen den meteorologischen ${DE_SEASON[met]} dagegen nach ganzen Monaten.`,
  daylight: (len, ch, more) =>
    `Heute gibt es ${len} Tageslicht${
      ch
        ? `, ${'seconds' in ch ? `${ch.seconds} ${ch.seconds === 1 ? 'Sekunde' : 'Sekunden'}` : `${ch.minutes} Minuten`} ${more ? 'mehr' : 'weniger'} als gestern`
        : ', etwa so viel wie gestern'
    }.`,
  polarDay: 'Die Sonne geht heute nicht unter.',
  polarNight: 'Die Sonne geht heute nicht auf.',
  chartLabel: (p, a, b) => `Diagramm der Tageslänge im Lauf des Jahres in ${p}: von etwa ${a} an den kürzesten Tagen bis ${b} an den längsten.`,
  chartNote: 'Stunden von Sonnenaufgang bis Sonnenuntergang; die dunkle Linie ist heute. Linien bei 6, 12 und 18 Stunden.',
  datesHeading: (a, b) => `Termine und Uhrzeiten, ${a} und ${b}`,
  timesIn: (p) => (p ? `Zeiten in der Zeitzone von ${p}.` : 'Zeiten in UTC.'),
  tableRegion: 'Termine der Sonnenwenden und Tagundnachtgleichen, auf kleinen Bildschirmen seitlich scrollbar',
  caption: 'Termine und Uhrzeiten der Sonnenwenden und Tagundnachtgleichen für zwei Jahre',
  eventCol: 'Ereignis',
  lengthHeading: (p) => (p ? `Tageslänge in ${p}` : 'Tageslänge an Ihrem Ort'),
  calculating: 'Wird für Ihren Ort berechnet …',
  allDay: '24 h Tageslicht',
  noSunrise: 'Kein Sonnenaufgang',
  riseSet: (r, s) => `Sonnenaufgang ${r}, Sonnenuntergang ${s}`,
  noonSun: (d, below) => `Sonne am Mittag: ${d}° hoch${below ? ' (unter dem Horizont)' : ''}`,
  whyHeading: 'Was Sonnenwenden und Tagundnachtgleichen sind',
  why: 'Die Erdachse ist um etwa 23,4° gegen die Bahnebene geneigt. Zur Sonnenwende neigt sich ein Pol so weit wie möglich zur Sonne, also erreicht die Sonne mittags ihren höchsten oder tiefsten Stand des Jahres, und der Tag ist am längsten oder am kürzesten. Zur Tagundnachtgleiche neigt sich kein Pol zur Sonne, und sie steht senkrecht über dem Äquator.',
  darkHeading: 'Warum die dunkelsten Abende vor dem kürzesten Tag kommen',
  dark: 'Die Erde läuft Anfang Januar am schnellsten auf ihrer Bahn, deshalb verschiebt sich der wahre Mittag rund um die Dezember-Sonnenwende jeden Tag ein wenig nach hinten. So kommt der früheste Sonnenuntergang Wochen vor der Sonnenwende und der späteste Sonnenaufgang Wochen danach, obwohl der Tag zur Sonnenwende am kürzesten ist.',
  darkest: (p, e, et, l, lt) =>
    `In ${p} kommen die frühesten Sonnenuntergänge um den ${e} (${et}) und die spätesten Sonnenaufgänge um den ${l} (${lt}), nicht am Tag der Sonnenwende selbst.`,
  equalHeading: 'Tag und Nacht sind nicht genau zur Tagundnachtgleiche gleich lang',
  equal: 'Die Luft bricht das Sonnenlicht über den Horizont, und der Sonnenaufgang zählt ab dem oberen Sonnenrand, darum ist der Tag zur Tagundnachtgleiche einige Minuten länger als die Nacht. Am gleichsten sind sie einige Tage vor der März-Tagundnachtgleiche und einige Tage nach der im September.',
  equilux: (p, d) => `In ${p} sind Tag und Nacht um den ${d} am ehesten gleich lang.`,
  credit:
    'Mit astronomy-engine berechnet, minutengenau übereinstimmend mit den Zeiten des U.S. Naval Observatory. Siehe auch [Sonnenaufgang und Sonnenuntergang](/de/sonnenaufgang), die [goldene Stunde](/golden-hour) (auf Englisch) und die [Vollmonde](/de/mondphasen).',
};

const FR_SEASON: Record<Season, [string, string]> = {
  spring: ['printemps', 'le printemps'],
  summer: ['été', 'l’été'],
  autumn: ['automne', 'l’automne'],
  winter: ['hiver', 'l’hiver'],
};
const fr: SeasonsMessages = {
  path: '/fr/solstices-et-equinoxes',
  metaTitle: 'Solstices et équinoxes : dates et heures dans votre fuseau',
  description:
    'Quand ont lieu le prochain solstice et le prochain équinoxe, à la minute dans votre fuseau horaire, la saison en cours et la durée du jour chez vous.',
  home: 'Accueil',
  crumb: 'Solstices et équinoxes',
  title: 'Solstices et équinoxes',
  lede: 'Quand les saisons changent, à la minute près dans votre fuseau horaire, dans quelle saison vous êtes et combien de jours il lui reste, comment évolue la lumière du jour et combien de temps dure le jour chez vous à chacune de ces dates.',
  next: 'Prochain rendez-vous',
  event: {
    marchEquinox: 'Équinoxe de mars',
    juneSolstice: 'Solstice de juin',
    septemberEquinox: 'Équinoxe de septembre',
    decemberSolstice: 'Solstice de décembre',
  },
  at: (t) => `À ${t}.`,
  about: {
    december: 'Le jour le plus court de l’année dans l’hémisphère Nord et le plus long dans l’hémisphère Sud.',
    june: 'Le jour le plus long de l’année dans l’hémisphère Nord et le plus court dans l’hémisphère Sud.',
    equinox: 'Le Soleil est au zénith à l’équateur, et le jour et la nuit sont presque égaux partout.',
  },
  countdown: (d, h) => `Dans ${d} ${d === 1 ? 'jour' : 'jours'} et ${h} ${h === 1 ? 'heure' : 'heures'}.`,
  nowHeading: (p) => `La saison en ce moment (${p})`,
  seasonNow: (s, a, b, i, l, met) => {
    const n = FR_SEASON[s][0];
    return `${n.charAt(0).toUpperCase() + n.slice(1)} astronomique, du ${a} au ${b} : ${i === 1 ? '1 jour écoulé' : `${i} jours écoulés`}, ${
      l === 1 ? 'encore 1' : `encore ${l}`
    }. Les services météorologiques comptent plutôt ${FR_SEASON[met][1]} météorologique en mois entiers.`;
  },
  daylight: (len, ch, more) =>
    `Aujourd’hui, ${len} de jour${
      ch
        ? `, soit ${'seconds' in ch ? `${ch.seconds} ${ch.seconds === 1 ? 'seconde' : 'secondes'}` : `${ch.minutes} minutes`} de ${more ? 'plus' : 'moins'} qu’hier`
        : ', à peu près comme hier'
    }.`,
  polarDay: 'Le Soleil ne se couche pas aujourd’hui.',
  polarNight: 'Le Soleil ne se lève pas aujourd’hui.',
  chartLabel: (p, a, b) => `Graphique de la durée du jour au fil de l’année (${p}) : d’environ ${a} les jours les plus courts à ${b} les plus longs.`,
  chartNote: 'Heures entre le lever et le coucher du Soleil ; la ligne sombre indique aujourd’hui. Lignes à 6, 12 et 18 heures.',
  datesHeading: (a, b) => `Dates et heures, ${a} et ${b}`,
  timesIn: (p) => (p ? `Heures dans le fuseau horaire du lieu (${p}).` : 'Heures en UTC.'),
  tableRegion: 'Dates des solstices et équinoxes, défile sur le côté sur petit écran',
  caption: 'Dates et heures des solstices et équinoxes sur deux ans',
  eventCol: 'Événement',
  lengthHeading: (p) => (p ? `Durée du jour (${p})` : 'Durée du jour chez vous'),
  calculating: 'Calcul pour votre lieu…',
  allDay: '24 h de jour',
  noSunrise: 'Pas de lever du Soleil',
  riseSet: (r, s) => `Lever du Soleil ${r}, coucher ${s}`,
  noonSun: (d, below) => `Soleil à midi : ${d}° de hauteur${below ? ' (sous l’horizon)' : ''}`,
  whyHeading: 'Ce que sont les solstices et les équinoxes',
  why: 'L’axe de la Terre est incliné d’environ 23,4° par rapport à son orbite. À un solstice, l’un des pôles penche au maximum vers le Soleil : le Soleil atteint à midi son point le plus haut ou le plus bas de l’année, et le jour est le plus long ou le plus court. À un équinoxe, aucun pôle ne penche vers le Soleil, qui est au zénith à l’équateur.',
  darkHeading: 'Pourquoi les soirées les plus sombres arrivent avant le jour le plus court',
  dark: 'La Terre va le plus vite sur son orbite début janvier, ce qui décale un peu le midi solaire chaque jour autour du solstice de décembre. Le coucher du Soleil le plus précoce arrive donc des semaines avant le solstice et le lever le plus tardif des semaines après, même si le jour le plus court est bien celui du solstice.',
  darkest: (p, e, et, l, lt) =>
    `${p} : les couchers du Soleil les plus précoces arrivent vers le ${e} (${et}) et les levers les plus tardifs vers le ${l} (${lt}), et non le jour même du solstice.`,
  equalHeading: 'Le jour et la nuit ne sont pas tout à fait égaux à l’équinoxe',
  equal: 'L’air courbe la lumière du Soleil au-dessus de l’horizon, et le lever se compte à partir du bord supérieur du Soleil : à l’équinoxe, le jour dure donc quelques minutes de plus que la nuit. Le jour où ils sont le plus proches arrive quelques jours avant l’équinoxe de mars et quelques jours après celui de septembre.',
  equilux: (p, d) => `${p} : le jour et la nuit sont presque égaux vers le ${d}.`,
  credit:
    'Calculé avec astronomy-engine, en accord à la minute près avec les heures publiées par l’Observatoire naval des États-Unis. Voir aussi le [lever et coucher du Soleil](/fr/lever-et-coucher-du-soleil), l’[heure dorée](/golden-hour) (en anglais) et les [pleines lunes](/fr/phases-de-la-lune).',
};

export const SEASONS_MESSAGES: Record<Locale, SeasonsMessages> = { en, es, pt, de, fr };
