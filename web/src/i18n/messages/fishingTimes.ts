/** Solunar fishing and hunting times (/fishing-times and twins). */
import type { Faq } from '../../lib/faqs';
import type { Locale } from '../locales';
import type { DayRating, SunEdge } from '../../lib/fishingDay';

/** solunar() in lib/batch9 gives these reasons. */
export type SolunarWhy = 'Moon overhead' | 'Moon underfoot' | 'Moonrise' | 'Moonset';

export interface FishingMessages {
  path: string;
  metaTitle: string;
  description: string;
  home: string;
  crumbParent: string;
  crumb: string;
  title: string;
  lede: string;
  /** "Today: best day". */
  today: (rating: DayRating) => string;
  rating: Record<DayRating, string>;
  sunLine: (rise: string, set: string) => string;
  noSun: string;
  lit: (pct: string) => string;
  major: string;
  minor: string;
  span: (from: string, to: string) => string;
  why: Record<SolunarWhy, string>;
  peak: (edge: SunEdge) => string;
  weekPeak: (edge: SunEdge) => string;
  weather: (line: string) => string;
  weatherLine: (sky: string, high: string, low: string, wind: string, rain: string | null) => string;
  weatherFailed: string;
  weatherLoading: string;
  weekHeading: string;
  aboutHeading: string;
  about: string[];
  credit: string;
  faq: Faq[];
}

const en: FishingMessages = {
  path: '/fishing-times',
  metaTitle: 'Solunar fishing and hunting times for the week',
  description:
    'The traditional best times to fish and hunt today and for the next week, from when the Moon is overhead, underfoot, rising and setting where you are.',
  home: 'Home',
  crumbParent: 'Moon calendar',
  crumb: 'Solunar times',
  title: 'Solunar fishing and hunting times',
  lede: 'The traditional best times to fish and hunt each day, worked out from when the Moon is overhead, underfoot, rising and setting where you are, for the next seven days.',
  today: (r) => `Today: ${r.toLowerCase()} day`,
  rating: { Best: 'Best', Good: 'Good', Average: 'Average', Poor: 'Poor' },
  sunLine: (r, s) => `Sunrise ${r}, sunset ${s}`,
  noSun: 'No sunrise or sunset today',
  lit: (p) => `${p} lit`,
  major: 'Major',
  minor: 'Minor',
  span: (a, b) => `${a} to ${b}`,
  why: { 'Moon overhead': 'moon overhead', 'Moon underfoot': 'moon underfoot', Moonrise: 'moonrise', Moonset: 'moonset' },
  peak: (e) => ` · at ${e}, the best of all`,
  weekPeak: (e) => ` (at ${e})`,
  weather: (l) => `Weather: ${l}.`,
  weatherLine: (sky, hi, lo, w, r) => `${sky}, ${hi} / ${lo}, wind up to ${w}${r ? `, ${r} chance of rain or snow` : ''}`,
  weatherFailed: 'The weather forecast could not be loaded; the times above do not depend on it.',
  weatherLoading: 'Loading the weather…',
  weekHeading: 'The week ahead',
  aboutHeading: 'About solunar tables',
  about: [
    'The solunar theory was put forward by John Alden Knight in 1926: fish and game are said to be most active when the Moon is overhead or underfoot (major periods, about two hours) and when it rises or sets (minor periods, about an hour), especially near new and full Moon. Many anglers swear by it, but scientific support is mixed; water temperature, light, weather and tides usually matter more.',
    'How the days are rated: best within about three days of new or full Moon, good a little further out, poor around the quarter Moons and average in between. A period that falls within half an hour of sunrise or sunset, when fish feed most anyway, lifts the day one step. The weather comes from the Open-Meteo forecast; a stable barometer and light wind usually beat any table.',
    'On the coast, check [tide times](/tide-times); for conditions, the [wind forecast](/wind-forecast) and [barometer](/barometric-pressure).',
  ],
  credit:
    'Moon positions computed in your browser with astronomy-engine. Days run midnight to midnight in the place’s time zone; some days have only one major or minor period.',
  faq: [],
};

const es: FishingMessages = {
  path: '/es/tabla-solunar-pesca',
  metaTitle: 'Tabla solunar: mejores horas para pescar y cazar esta semana',
  description:
    'Las mejores horas tradicionales para pescar y cazar hoy y durante la semana, según cuándo la Luna está en lo alto, bajo tus pies, sale y se pone donde estás.',
  home: 'Inicio',
  crumbParent: 'Calendario lunar',
  crumb: 'Tabla solunar',
  title: 'Tabla solunar de pesca y caza',
  lede: 'Las mejores horas tradicionales para pescar y cazar cada día de los próximos siete, calculadas a partir de cuándo la Luna pasa por lo más alto, por debajo de tus pies, sale y se pone donde estás.',
  today: (r) => `Hoy: día ${({ Best: 'excelente', Good: 'bueno', Average: 'normal', Poor: 'flojo' } as const)[r]}`,
  rating: { Best: 'Excelente', Good: 'Bueno', Average: 'Normal', Poor: 'Flojo' },
  sunLine: (r, s) => `Salida del sol ${r}, puesta ${s}`,
  noSun: 'Hoy el sol no sale ni se pone',
  lit: (p) => `iluminada al ${p}`,
  major: 'Mayor',
  minor: 'Menor',
  span: (a, b) => `de ${a} a ${b}`,
  why: { 'Moon overhead': 'Luna en lo más alto', 'Moon underfoot': 'Luna bajo tus pies', Moonrise: 'salida de la Luna', Moonset: 'puesta de la Luna' },
  peak: (e) => ` · coincide con la ${e === 'sunrise' ? 'salida' : 'puesta'} del sol, el mejor momento`,
  weekPeak: (e) => ` (con la ${e === 'sunrise' ? 'salida' : 'puesta'} del sol)`,
  weather: (l) => `Tiempo: ${l}.`,
  weatherLine: (sky, hi, lo, w, r) => `${sky}, ${hi} / ${lo}, viento de hasta ${w}${r ? `, ${r} de probabilidad de lluvia o nieve` : ''}`,
  weatherFailed: 'No se pudo cargar la previsión del tiempo; las horas de arriba no dependen de ella.',
  weatherLoading: 'Cargando el tiempo…',
  weekHeading: 'La semana que viene',
  aboutHeading: 'Sobre las tablas solunares',
  about: [
    'La teoría solunar la propuso John Alden Knight en 1926: según ella, peces y animales de caza están más activos cuando la Luna está en lo más alto o bajo nuestros pies (periodos mayores, de unas dos horas) y cuando sale o se pone (periodos menores, de una hora más o menos), sobre todo cerca de la luna nueva y la luna llena. Muchos pescadores confían en ella, pero las pruebas científicas son dispares; la temperatura del agua, la luz, el tiempo y las mareas suelen pesar más.',
    'Cómo se puntúan los días: excelentes a unos tres días de la luna nueva o llena, buenos un poco más lejos, flojos en torno a los cuartos y normales entre medias. Un periodo que cae a menos de media hora de la salida o la puesta del sol, cuando los peces comen más de todos modos, sube el día un escalón. El tiempo viene de la previsión de Open-Meteo; un barómetro estable y poco viento suelen valer más que cualquier tabla.',
    'En la costa, consulta las [mareas](/tide-times); para las condiciones, la [previsión del viento](/wind-forecast) y el [barómetro](/barometric-pressure).',
  ],
  credit:
    'Posiciones de la Luna calculadas en tu navegador con astronomy-engine. Los días van de medianoche a medianoche en la zona horaria del lugar; algunos días solo tienen un periodo mayor o menor.',
  faq: [
    {
      q: '¿Qué son las horas solunares?',
      a: 'Periodos en que, según se dice, peces y animales de caza están más activos, basados en la Luna: periodos mayores cuando la Luna está más alta (en lo alto) y más baja (bajo tus pies), y menores en torno a su salida y su puesta. La teoría es de John Alden Knight, de los años veinte; las pruebas a favor son dispares, pero muchos pescadores la usan.',
    },
    {
      q: '¿Cuál es la mejor hora del día para pescar?',
      a: 'El amanecer y el atardecer suelen ser buenos para la mayoría de las especies, con poca luz y muchos peces comiendo. El tiempo, la temperatura del agua y las mareas a menudo importan más que la Luna.',
    },
  ],
};

const pt: FishingMessages = {
  path: '/pt/tabua-solunar-pesca',
  metaTitle: 'Tábua solunar: melhores horários para pescar e caçar na semana',
  description:
    'Os melhores horários tradicionais para pescar e caçar hoje e na semana, pelo momento em que a Lua está no alto, sob os seus pés, nasce e se põe onde você está.',
  home: 'Início',
  crumbParent: 'Calendário lunar',
  crumb: 'Tábua solunar',
  title: 'Tábua solunar de pesca e caça',
  lede: 'Os melhores horários tradicionais para pescar e caçar em cada um dos próximos sete dias, calculados pelo momento em que a Lua passa no ponto mais alto, sob os seus pés, nasce e se põe onde você está.',
  today: (r) => `Hoje: dia ${({ Best: 'ótimo', Good: 'bom', Average: 'regular', Poor: 'fraco' } as const)[r]}`,
  rating: { Best: 'Ótimo', Good: 'Bom', Average: 'Regular', Poor: 'Fraco' },
  sunLine: (r, s) => `Nascer do sol ${r}, pôr do sol ${s}`,
  noSun: 'Hoje o sol não nasce nem se põe',
  lit: (p) => `${p} iluminada`,
  major: 'Principal',
  minor: 'Secundário',
  span: (a, b) => `das ${a} às ${b}`,
  why: { 'Moon overhead': 'Lua no ponto mais alto', 'Moon underfoot': 'Lua sob os pés', Moonrise: 'nascer da Lua', Moonset: 'pôr da Lua' },
  peak: (e) => ` · junto com o ${e === 'sunrise' ? 'nascer' : 'pôr'} do sol, o melhor de todos`,
  weekPeak: (e) => ` (no ${e === 'sunrise' ? 'nascer' : 'pôr'} do sol)`,
  weather: (l) => `Tempo: ${l}.`,
  weatherLine: (sky, hi, lo, w, r) => `${sky}, ${hi} / ${lo}, vento de até ${w}${r ? `, ${r} de chance de chuva ou neve` : ''}`,
  weatherFailed: 'Não foi possível carregar a previsão do tempo; os horários acima não dependem dela.',
  weatherLoading: 'Carregando o tempo…',
  weekHeading: 'A próxima semana',
  aboutHeading: 'Sobre as tábuas solunares',
  about: [
    'A teoria solunar foi proposta por John Alden Knight em 1926: peixes e animais de caça estariam mais ativos quando a Lua está no alto ou sob os nossos pés (períodos principais, de cerca de duas horas) e quando ela nasce ou se põe (períodos secundários, de cerca de uma hora), principalmente perto da lua nova e da lua cheia. Muitos pescadores juram por ela, mas o apoio científico é dividido; temperatura da água, luz, tempo e marés costumam pesar mais.',
    'Como os dias são avaliados: ótimos até uns três dias da lua nova ou cheia, bons um pouco mais longe, fracos perto dos quartos e regulares entre eles. Um período que cai a menos de meia hora do nascer ou do pôr do sol, quando os peixes comem mais de qualquer jeito, sobe o dia um degrau. O tempo vem da previsão do Open-Meteo; barômetro estável e pouco vento costumam valer mais que qualquer tábua.',
    'No litoral, veja a [tábua de marés](/tide-times); para as condições, a [previsão do vento](/wind-forecast) e o [barômetro](/barometric-pressure).',
  ],
  credit:
    'Posições da Lua calculadas no seu navegador com astronomy-engine. Os dias vão de meia-noite a meia-noite no fuso horário do local; alguns dias têm só um período principal ou secundário.',
  faq: [
    {
      q: 'O que são os horários solunares?',
      a: 'Períodos em que peixes e animais de caça estariam mais ativos, com base na Lua: períodos principais quando a Lua está no ponto mais alto (no alto) e mais baixo (sob os pés), e secundários perto do nascer e do pôr da Lua. A teoria é de John Alden Knight, dos anos 1920; as evidências são divididas, mas muitos pescadores a usam.',
    },
    {
      q: 'Qual é o melhor horário do dia para pescar?',
      a: 'O amanhecer e o entardecer costumam ser bons para a maioria das espécies, com pouca luz e muitos peixes se alimentando. O tempo, a temperatura da água e as marés muitas vezes importam mais que a Lua.',
    },
  ],
};

const de: FishingMessages = {
  path: '/de/beisszeiten-angeln',
  metaTitle: 'Beißzeiten: Solunar-Tabelle fürs Angeln und Jagen diese Woche',
  description:
    'Die traditionell besten Zeiten zum Angeln und Jagen heute und die ganze Woche, danach, wann der Mond an Ihrem Ort am höchsten und tiefsten steht, auf- und untergeht.',
  home: 'Startseite',
  crumbParent: 'Mondkalender',
  crumb: 'Beißzeiten',
  title: 'Beißzeiten zum Angeln und Jagen',
  lede: 'Die traditionell besten Zeiten zum Angeln und Jagen an jedem der nächsten sieben Tage, berechnet danach, wann der Mond an Ihrem Ort am höchsten steht, unter Ihren Füßen durchgeht, aufgeht und untergeht.',
  today: (r) => `Heute: ${({ Best: 'sehr guter', Good: 'guter', Average: 'mittlerer', Poor: 'schwacher' } as const)[r]} Tag`,
  rating: { Best: 'Sehr gut', Good: 'Gut', Average: 'Mittel', Poor: 'Schwach' },
  sunLine: (r, s) => `Sonnenaufgang ${r}, Sonnenuntergang ${s}`,
  noSun: 'Heute kein Sonnenauf- oder -untergang',
  lit: (p) => `${p} beleuchtet`,
  major: 'Hauptzeit',
  minor: 'Nebenzeit',
  span: (a, b) => `${a} bis ${b}`,
  why: { 'Moon overhead': 'Mond am höchsten', 'Moon underfoot': 'Mond unter den Füßen', Moonrise: 'Mondaufgang', Moonset: 'Monduntergang' },
  peak: (e) => ` · zum ${e === 'sunrise' ? 'Sonnenaufgang' : 'Sonnenuntergang'}, die beste von allen`,
  weekPeak: (e) => ` (zum ${e === 'sunrise' ? 'Sonnenaufgang' : 'Sonnenuntergang'})`,
  weather: (l) => `Wetter: ${l}.`,
  weatherLine: (sky, hi, lo, w, r) => `${sky}, ${hi} / ${lo}, Wind bis ${w}${r ? `, ${r} Regen- oder Schneerisiko` : ''}`,
  weatherFailed: 'Die Wettervorhersage konnte nicht geladen werden; die Zeiten oben hängen nicht davon ab.',
  weatherLoading: 'Das Wetter wird geladen …',
  weekHeading: 'Die kommende Woche',
  aboutHeading: 'Über Solunar-Tabellen',
  about: [
    'Die Solunar-Theorie stellte John Alden Knight 1926 auf: Fische und Wild seien am aktivsten, wenn der Mond am höchsten steht oder unter unseren Füßen durchgeht (Hauptzeiten, etwa zwei Stunden), und wenn er auf- oder untergeht (Nebenzeiten, etwa eine Stunde), besonders um Neu- und Vollmond. Viele Angler schwören darauf, die Wissenschaft ist gespalten; Wassertemperatur, Licht, Wetter und Gezeiten zählen meist mehr.',
    'So werden die Tage bewertet: sehr gut bis etwa drei Tage um Neu- oder Vollmond, gut etwas weiter davon entfernt, schwach um die Halbmonde und mittel dazwischen. Fällt eine Zeit in die halbe Stunde um Sonnenauf- oder -untergang, wenn Fische ohnehin am meisten fressen, steigt der Tag eine Stufe. Das Wetter stammt aus der Open-Meteo-Vorhersage; ein stabiles Barometer und wenig Wind schlagen meist jede Tabelle.',
    'An der Küste lohnt ein Blick auf die [Gezeiten](/tide-times); für die Bedingungen auf die [Windvorhersage](/wind-forecast) und das [Barometer](/barometric-pressure).',
  ],
  credit:
    'Mondpositionen berechnet in Ihrem Browser mit astronomy-engine. Die Tage laufen von Mitternacht bis Mitternacht in der Zeitzone des Ortes; manche Tage haben nur eine Haupt- oder Nebenzeit.',
  faq: [
    {
      q: 'Was sind Solunar-Zeiten?',
      a: 'Zeiten, in denen Fische und Wild angeblich am aktivsten sind, abgeleitet vom Mond: Hauptzeiten, wenn der Mond am höchsten (über Ihnen) und am tiefsten (unter Ihren Füßen) steht, und Nebenzeiten um Mondauf- und -untergang. Die Theorie stammt von John Alden Knight aus den 1920er-Jahren; die Belege sind gemischt, doch viele Angler nutzen sie.',
    },
    {
      q: 'Wann ist die beste Tageszeit zum Angeln?',
      a: 'Morgen- und Abenddämmerung sind für die meisten Arten verlässlich gut, wenn das Licht schwach ist und viele Fische fressen. Wetter, Wassertemperatur und Gezeiten zählen oft mehr als der Mond.',
    },
  ],
};

const fr: FishingMessages = {
  path: '/fr/table-solunaire-peche',
  metaTitle: 'Table solunaire : meilleures heures de pêche et de chasse',
  description:
    'Les meilleures heures pour pêcher et chasser aujourd’hui et cette semaine, selon le passage de la Lune au plus haut, au plus bas, à son lever et à son coucher.',
  home: 'Accueil',
  crumbParent: 'Calendrier lunaire',
  crumb: 'Table solunaire',
  title: 'Table solunaire de pêche et de chasse',
  lede: 'Les meilleures heures traditionnelles pour pêcher et chasser chacun des sept prochains jours, calculées d’après le moment où la Lune passe au plus haut, sous vos pieds, se lève et se couche là où vous êtes.',
  today: (r) => `Aujourd’hui : journée ${({ Best: 'excellente', Good: 'bonne', Average: 'moyenne', Poor: 'faible' } as const)[r]}`,
  rating: { Best: 'Excellente', Good: 'Bonne', Average: 'Moyenne', Poor: 'Faible' },
  sunLine: (r, s) => `Lever du soleil ${r}, coucher ${s}`,
  noSun: 'Pas de lever ni de coucher du soleil aujourd’hui',
  lit: (p) => `éclairée à ${p}`,
  major: 'Majeure',
  minor: 'Mineure',
  span: (a, b) => `de ${a} à ${b}`,
  why: { 'Moon overhead': 'Lune au plus haut', 'Moon underfoot': 'Lune sous vos pieds', Moonrise: 'lever de la Lune', Moonset: 'coucher de la Lune' },
  peak: (e) => ` · au ${e === 'sunrise' ? 'lever' : 'coucher'} du soleil, la meilleure de toutes`,
  weekPeak: (e) => ` (au ${e === 'sunrise' ? 'lever' : 'coucher'} du soleil)`,
  weather: (l) => `Météo : ${l}.`,
  weatherLine: (sky, hi, lo, w, r) => `${sky}, ${hi} / ${lo}, vent jusqu’à ${w}${r ? `, ${r} de risque de pluie ou de neige` : ''}`,
  weatherFailed: 'La prévision météo n’a pas pu être chargée ; les horaires ci-dessus n’en dépendent pas.',
  weatherLoading: 'Chargement de la météo…',
  weekHeading: 'La semaine à venir',
  aboutHeading: 'À propos des tables solunaires',
  about: [
    'La théorie solunaire a été proposée par John Alden Knight en 1926 : poissons et gibier seraient plus actifs quand la Lune passe au plus haut ou sous nos pieds (périodes majeures, environ deux heures) et quand elle se lève ou se couche (périodes mineures, environ une heure), surtout près de la nouvelle et de la pleine Lune. Beaucoup de pêcheurs ne jurent que par elle, mais les preuves scientifiques sont partagées ; la température de l’eau, la lumière, la météo et les marées comptent en général davantage.',
    'Comment les journées sont notées : excellentes à environ trois jours de la nouvelle ou de la pleine Lune, bonnes un peu plus loin, faibles autour des quartiers et moyennes entre les deux. Une période qui tombe à moins d’une demi-heure du lever ou du coucher du soleil, quand les poissons mangent de toute façon le plus, fait monter la journée d’un cran. La météo vient de la prévision Open-Meteo ; un baromètre stable et peu de vent valent souvent mieux que n’importe quelle table.',
    'Sur la côte, consultez les [horaires des marées](/tide-times) ; pour les conditions, la [prévision du vent](/wind-forecast) et le [baromètre](/barometric-pressure).',
  ],
  credit:
    'Positions de la Lune calculées dans votre navigateur avec astronomy-engine. Les journées vont de minuit à minuit dans le fuseau horaire du lieu ; certains jours n’ont qu’une période majeure ou mineure.',
  faq: [
    {
      q: 'Que sont les heures solunaires ?',
      a: 'Des périodes où poissons et gibier seraient les plus actifs, d’après la Lune : périodes majeures quand la Lune est au plus haut (au-dessus de vous) et au plus bas (sous vos pieds), et mineures autour de son lever et de son coucher. La théorie vient de John Alden Knight, dans les années 1920 ; les preuves sont mitigées, mais beaucoup de pêcheurs l’utilisent.',
    },
    {
      q: 'Quelle est la meilleure heure de la journée pour pêcher ?',
      a: 'L’aube et le crépuscule sont de bons moments pour la plupart des espèces, quand la lumière est faible et que beaucoup de poissons se nourrissent. La météo, la température de l’eau et les marées comptent souvent plus que la Lune.',
    },
  ],
};

export const FISHING_MESSAGES: Record<Locale, FishingMessages> = { en, es, pt, de, fr };
