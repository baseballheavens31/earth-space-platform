/**
 * City pages (/cities/london and its twins) and the city list. City names come from cityNames.ts.
 * Portuguese and French put the city name first or avoid it in sentences, since some cities take an article
 * there ("no Cairo", "au Caire"); Spanish and German use "en" / "in", which never change.
 */
import type { Locale } from '../locales';

type Hm = (min: number) => string;

export interface CityMessages {
  base: string;
  home: string;
  crumb: string;
  /** Search title for a city page, at most 65 characters; `aurora` for cities at 45° or more. */
  title: (name: string, aurora: boolean) => string;
  /** Used when `title` would be over 65 characters (long city names). */
  titleShort: (name: string) => string;
  description: (label: string, aurora: boolean, south: boolean) => string;
  heading: (name: string) => string;
  lede: (label: string, tz: string) => string;
  today: string;
  working: string;
  sunrise: string;
  sunset: string;
  dayLength: string;
  allDay: string;
  noSunrise: string;
  moon: string;
  lit: (pct: string) => string;
  moonRiseSet: (rise: string, set: string) => string;
  skyLink: string;
  lightLink: string;
  auroraHeading: (name: string, south: boolean) => string;
  auroraUnavailable: string;
  auroraChecking: string;
  daylight: (name: string) => string;
  auroraNote: string;
  auroraOutlook: string;
  auroraOr: string;
  auroraAlert: string;
  yearHeading: (year: number) => string;
  chartLabel: (name: string, min: string, max: string) => string;
  longest: string;
  shortest: string;
  solstice: (len: string, rise: string, set: string) => string;
  sunNeverSets: string;
  sunNeverRises: string;
  seasonsLink: string;
  eclipseHeading: (name: string) => string;
  solar: string;
  lunar: string;
  none: string;
  solarHere: (kind: 'total' | 'annular') => string;
  solarPartial: (pct: string) => string;
  greatestAt: (time: string) => string;
  lunarKind: Record<string, string>;
  lunarAll: string;
  lunarPart: string;
  moreHeading: (name: string) => string;
  more: {
    place: (name: string) => string;
    aurora: string;
    iss: string;
    fullMoons: string;
    meteors: string;
    tides: string;
    wildlife: string;
    alerts: (name: string) => string;
  };
  inEnglish: string;
  nearHeading: string;
  allCities: (n: number) => string;
  credit: (lat: string, lon: string) => string;
  hm: Hm;
  // The list of cities.
  listTitle: string;
  listDescription: (n: number) => string;
  listHeading: string;
  listLede: (n: number) => string;
  find: string;
  findPlaceholder: string;
  noMatch: string;
  listCredit: string;
  countryTitle: (country: string, n: number) => string;
  countryDescription: (country: string, n: number) => string;
  countryTitleShort: (country: string) => string;
  countryLede: (country: string, n: number) => string;
  countryCols: { city: string; sunrise: string; sunset: string; length: string };
  countryToday: string;
  countryMoon: (phase: string, pct: string) => string;
  countryOther: string;
  ownLocation: string;
}

const hmLatin: Hm = (min) => `${Math.floor(min / 60)} h ${Math.round(min % 60)} min`;

const en: CityMessages = {
  base: '/cities',
  home: 'Home',
  crumb: 'Cities',
  title: (n, a) => (a ? `Sunrise, sunset, moon and aurora in ${n}` : `Sunrise, sunset and moon phase in ${n}`),
  titleShort: (n) => `Sunrise and sunset in ${n}`,
  description: (l, a, south) =>
    a
      ? `Sunrise and sunset in ${l} today, the Moon, the chance of ${south ? 'southern' : 'northern'} lights now, and the next eclipses visible there.`
      : `Sunrise and sunset in ${l} today, the Moon, day length through the year and the next eclipses visible there.`,
  heading: (n) => `${n}: Sun, Moon and sky`,
  lede: (l, tz) =>
    `Sunrise, sunset and the Moon in ${l} today, how the day length changes through the year, and the next eclipses you can see from there. Times are local (${tz}).`,
  today: 'Today',
  working: 'Working out today’s times…',
  sunrise: 'Sunrise',
  sunset: 'Sunset',
  dayLength: 'Day length',
  allDay: '24 h',
  noSunrise: 'No sunrise',
  moon: 'Moon',
  lit: (p) => `${p} lit`,
  moonRiseSet: (r, s) => `Rises ${r}, sets ${s}`,
  skyLink: 'Twilight, planets tonight and the Moon in detail',
  lightLink: 'golden hour',
  auroraHeading: (n, s) => `${s ? 'Southern' : 'Northern'} lights in ${n}`,
  auroraUnavailable: 'The aurora forecast is unavailable right now.',
  auroraChecking: 'Checking the aurora forecast…',
  daylight: (n) => `It’s daytime in ${n} now, so any aurora would not be visible until after dark.`,
  auroraNote: 'NOAA’s forecast covers about the next hour. For the coming nights see the',
  auroraOutlook: '3-day aurora outlook',
  auroraOr: 'or get an',
  auroraAlert: 'aurora alert',
  yearHeading: (y) => `Day length through ${y}`,
  chartLabel: (n, a, b) => `Bar chart of day length on the 15th of each month in ${n}, from ${a} to ${b}.`,
  longest: 'Longest day',
  shortest: 'Shortest day',
  solstice: (len, r, s) => `${len} of daylight, sunrise ${r}, sunset ${s}`,
  sunNeverSets: 'The Sun does not set',
  sunNeverRises: 'The Sun does not rise',
  seasonsLink: 'Solstices and equinoxes, and the earliest sunset',
  eclipseHeading: (n) => `Next eclipses visible from ${n}`,
  solar: 'Solar',
  lunar: 'Lunar',
  none: 'None in the next few years.',
  solarHere: (k) => `${k} here`,
  solarPartial: (p) => `partial, ${p} of the Sun covered`,
  greatestAt: (t) => `greatest at ${t}`,
  lunarKind: { total: 'total', partial: 'partial', penumbral: 'penumbral' },
  lunarAll: 'the whole eclipse is visible',
  lunarPart: 'part of it is visible',
  moreHeading: (n) => `More for ${n}`,
  more: {
    place: (n) => `Everything for ${n} on one page`,
    aurora: 'Aurora chances tonight',
    iss: 'Space station passes',
    fullMoons: 'Full moon dates and moonrise',
    meteors: 'Meteor showers from here',
    tides: 'Tides (US coasts)',
    wildlife: 'Wildlife seen nearby',
    alerts: (n) => `Alerts for ${n}`,
  },
  inEnglish: '',
  nearHeading: 'Nearby cities',
  allCities: (n) => `All ${n} cities`,
  credit: (a, b) => `Calculated with astronomy-engine for ${a}°, ${b}°. City location and time zone from`,
  hm: hmLatin,
  listTitle: 'Sunrise, sunset and moon phase in 334 cities',
  listDescription: () =>
    'Sunrise and sunset, day length through the year, the Moon today and the next eclipses for the world’s biggest cities and every large US city.',
  listHeading: 'Sun, Moon and sky by city',
  listLede: (n) =>
    `Sunrise, sunset, day length through the year, the Moon and the next eclipses for ${n} cities. Not on the list? Every tool on this site also works for any place you choose.`,
  find: 'Find a city or country',
  findPlaceholder: 'e.g. Chicago, Japan',
  noMatch: 'No city matches. Try a country name.',
  listCredit: 'City locations from',
  ownLocation: 'use your own location',
  countryTitle: (c, n) => `${c}: sunrise, sunset and Moon in ${n === 1 ? 'one city' : `${n} cities`}`,
  countryDescription: (c, n) =>
    `Today’s sunrise, sunset and day length in ${n === 1 ? 'the city' : `all ${n} cities`} we cover in ${c}, with a Sun, Moon and sky page for each.`,
  countryTitleShort: (c) => `${c}: sunrise, sunset and Moon by city`,
  countryLede: (c, n) =>
    `Today’s sunrise, sunset and day length in ${n === 1 ? 'the city' : `the ${n} cities`} with their own sky page in ${c}. Pick a city for its month of times, Moon phase and night sky.`,
  countryCols: { city: 'City', sunrise: 'Sunrise', sunset: 'Sunset', length: 'Day length' },
  countryToday: 'Times are for today, in each city’s own time zone.',
  countryMoon: (p, pct) => `Tonight’s Moon, the same everywhere: ${p}, ${pct} lit.`,
  countryOther: 'Other countries',
};

const es: CityMessages = {
  base: '/es/ciudades',
  home: 'Inicio',
  crumb: 'Ciudades',
  title: (n, a) => (a ? `Amanecer, atardecer, Luna y auroras en ${n}` : `Amanecer, atardecer y fase lunar en ${n}`),
  titleShort: (n) => `Amanecer y atardecer en ${n}`,
  description: (l, a, south) =>
    a
      ? `Hora del amanecer y del atardecer hoy en ${l}, la Luna, la probabilidad de ver auroras ${south ? 'australes' : 'boreales'} y los próximos eclipses visibles.`
      : `Hora del amanecer y del atardecer hoy en ${l}, la Luna, la duración del día a lo largo del año y los próximos eclipses visibles.`,
  heading: (n) => `${n}: el Sol, la Luna y el cielo`,
  lede: (l, tz) =>
    `El amanecer, el atardecer y la Luna hoy en ${l}, cómo cambia la duración del día durante el año y los próximos eclipses que se ven desde allí. Horas locales (${tz}).`,
  today: 'Hoy',
  working: 'Calculando las horas de hoy…',
  sunrise: 'Amanecer',
  sunset: 'Atardecer',
  dayLength: 'Duración del día',
  allDay: '24 h',
  noSunrise: 'El Sol no sale',
  moon: 'Luna',
  lit: (p) => `iluminada al ${p}`,
  moonRiseSet: (r, s) => `Sale a las ${r}, se pone a las ${s}`,
  skyLink: 'Crepúsculo, planetas de esta noche y la Luna en detalle',
  lightLink: 'hora dorada',
  auroraHeading: (n, s) => `Auroras ${s ? 'australes' : 'boreales'} en ${n}`,
  auroraUnavailable: 'El pronóstico de auroras no está disponible ahora.',
  auroraChecking: 'Consultando el pronóstico de auroras…',
  daylight: (n) => `Ahora es de día en ${n}, así que una aurora no se vería hasta que oscurezca.`,
  auroraNote: 'El pronóstico de la NOAA cubre más o menos la próxima hora. Para las próximas noches, consulta el',
  auroraOutlook: 'pronóstico de auroras a 3 días',
  auroraOr: 'o activa una',
  auroraAlert: 'alerta de auroras',
  yearHeading: (y) => `La duración del día en ${y}`,
  chartLabel: (n, a, b) => `Gráfico de barras de la duración del día el 15 de cada mes en ${n}, de ${a} a ${b}.`,
  longest: 'Día más largo',
  shortest: 'Día más corto',
  solstice: (len, r, s) => `${len} de luz, amanecer a las ${r}, atardecer a las ${s}`,
  sunNeverSets: 'El Sol no se pone',
  sunNeverRises: 'El Sol no sale',
  seasonsLink: 'Solsticios, equinoccios y el atardecer más temprano',
  eclipseHeading: (n) => `Próximos eclipses visibles desde ${n}`,
  solar: 'Solares',
  lunar: 'Lunares',
  none: 'Ninguno en los próximos años.',
  solarHere: (k) => (k === 'total' ? 'total aquí' : 'anular aquí'),
  solarPartial: (p) => `parcial, ${p} del Sol cubierto`,
  greatestAt: (t) => `máximo a las ${t}`,
  lunarKind: { total: 'total', partial: 'parcial', penumbral: 'penumbral' },
  lunarAll: 'se ve el eclipse completo',
  lunarPart: 'se ve una parte',
  moreHeading: (n) => `Más para ${n}`,
  more: {
    place: (n) => `Todo para ${n} en una página`,
    aurora: 'Probabilidad de auroras esta noche',
    iss: 'Pasos de la Estación Espacial',
    fullMoons: 'Fechas de luna llena y salida de la Luna',
    meteors: 'Lluvias de estrellas desde aquí',
    tides: 'Mareas (costas de EE. UU.)',
    wildlife: 'Fauna vista cerca',
    alerts: (n) => `Alertas para ${n}`,
  },
  inEnglish: ' (en inglés)',
  nearHeading: 'Ciudades cercanas',
  allCities: (n) => `Las ${n} ciudades`,
  credit: (a, b) => `Calculado con astronomy-engine para ${a}°, ${b}°. Ubicación y zona horaria de la ciudad:`,
  hm: hmLatin,
  listTitle: 'Amanecer, atardecer y fase lunar en 334 ciudades',
  listDescription: (n) =>
    `Amanecer y atardecer, duración del día, la Luna de hoy y los próximos eclipses en ${n} ciudades: las más grandes del mundo y de EE. UU.`,
  listHeading: 'El Sol, la Luna y el cielo por ciudad',
  listLede: (n) =>
    `Amanecer, atardecer, duración del día durante el año, la Luna y los próximos eclipses en ${n} ciudades. ¿No está la tuya? Cada herramienta del sitio funciona también para cualquier lugar.`,
  find: 'Busca una ciudad o un país',
  findPlaceholder: 'p. ej. Lima, Japón',
  noMatch: 'Ninguna ciudad coincide. Prueba con el nombre de un país.',
  listCredit: 'Ubicación de las ciudades:',
  ownLocation: 'usa tu propia ubicación',
  countryTitle: (c, n) => `${c}: salida y puesta del sol y Luna en ${n === 1 ? 'una ciudad' : `${n} ciudades`}`,
  countryDescription: (c, n) =>
    `Salida y puesta del sol de hoy y duración del día en ${n === 1 ? 'la ciudad' : `las ${n} ciudades`} que cubrimos en ${c}, con una página de Sol, Luna y cielo para cada una.`,
  countryTitleShort: (c) => `${c}: Sol y Luna por ciudad`,
  countryLede: (c, n) =>
    `La salida y la puesta del sol de hoy y la duración del día en ${n === 1 ? 'la ciudad' : `las ${n} ciudades`} de ${c} con página propia. Elige una para ver su mes de horarios, la fase lunar y el cielo nocturno.`,
  countryCols: { city: 'Ciudad', sunrise: 'Salida', sunset: 'Puesta', length: 'Duración del día' },
  countryToday: 'Horas de hoy, en la zona horaria de cada ciudad.',
  countryMoon: (p, pct) => `La Luna de esta noche, igual en todas partes: ${p}, iluminada al ${pct}.`,
  countryOther: 'Otros países',
};

const pt: CityMessages = {
  base: '/pt/cidades',
  home: 'Início',
  crumb: 'Cidades',
  title: (n, a) => (a ? `${n}: nascer e pôr do sol, Lua e auroras` : `${n}: nascer e pôr do sol e fase da Lua`),
  titleShort: (n) => `${n}: nascer e pôr do sol`,
  description: (l, a, south) =>
    a
      ? `${l}: horário do nascer e do pôr do sol hoje, a Lua, a chance de ver auroras ${south ? 'austrais' : 'boreais'} e os próximos eclipses visíveis.`
      : `${l}: horário do nascer e do pôr do sol hoje, a Lua, a duração do dia ao longo do ano e os próximos eclipses visíveis.`,
  heading: (n) => `${n}: o Sol, a Lua e o céu`,
  lede: (l, tz) =>
    `${l}: o nascer e o pôr do sol e a Lua hoje, como a duração do dia muda ao longo do ano e os próximos eclipses visíveis de lá. Horários locais (${tz}).`,
  today: 'Hoje',
  working: 'Calculando os horários de hoje…',
  sunrise: 'Nascer do sol',
  sunset: 'Pôr do sol',
  dayLength: 'Duração do dia',
  allDay: '24 h',
  noSunrise: 'O Sol não nasce',
  moon: 'Lua',
  lit: (p) => `${p} iluminada`,
  moonRiseSet: (r, s) => `Nasce às ${r}, se põe às ${s}`,
  skyLink: 'Crepúsculo, planetas desta noite e a Lua em detalhe',
  lightLink: 'hora dourada',
  auroraHeading: (_n, s) => `Auroras ${s ? 'austrais' : 'boreais'} agora`,
  auroraUnavailable: 'A previsão de auroras não está disponível agora.',
  auroraChecking: 'Consultando a previsão de auroras…',
  daylight: () => 'Agora é dia nesta cidade, então uma aurora só seria visível depois que escurecer.',
  auroraNote: 'A previsão da NOAA cobre mais ou menos a próxima hora. Para as próximas noites, veja a',
  auroraOutlook: 'previsão de auroras para 3 dias',
  auroraOr: 'ou ative um',
  auroraAlert: 'alerta de auroras',
  yearHeading: (y) => `A duração do dia em ${y}`,
  chartLabel: (n, a, b) => `${n}: gráfico de barras da duração do dia no dia 15 de cada mês, de ${a} a ${b}.`,
  longest: 'Dia mais longo',
  shortest: 'Dia mais curto',
  solstice: (len, r, s) => `${len} de luz, nascer do sol às ${r}, pôr do sol às ${s}`,
  sunNeverSets: 'O Sol não se põe',
  sunNeverRises: 'O Sol não nasce',
  seasonsLink: 'Solstícios, equinócios e o pôr do sol mais cedo',
  eclipseHeading: () => 'Próximos eclipses visíveis daqui',
  solar: 'Solares',
  lunar: 'Lunares',
  none: 'Nenhum nos próximos anos.',
  solarHere: (k) => (k === 'total' ? 'total aqui' : 'anular aqui'),
  solarPartial: (p) => `parcial, ${p} do Sol coberto`,
  greatestAt: (t) => `máximo às ${t}`,
  lunarKind: { total: 'total', partial: 'parcial', penumbral: 'penumbral' },
  lunarAll: 'o eclipse inteiro é visível',
  lunarPart: 'uma parte é visível',
  moreHeading: () => 'Mais para esta cidade',
  more: {
    place: () => 'Tudo para esta cidade em uma página',
    aurora: 'Chance de auroras esta noite',
    iss: 'Passagens da Estação Espacial',
    fullMoons: 'Datas de lua cheia e nascer da Lua',
    meteors: 'Chuvas de meteoros daqui',
    tides: 'Marés (costas dos EUA)',
    wildlife: 'Animais vistos por perto',
    alerts: () => 'Alertas para esta cidade',
  },
  inEnglish: ' (em inglês)',
  nearHeading: 'Cidades próximas',
  allCities: (n) => `Todas as ${n} cidades`,
  credit: (a, b) => `Calculado com astronomy-engine para ${a}°, ${b}°. Localização e fuso horário da cidade:`,
  hm: hmLatin,
  listTitle: 'Nascer e pôr do sol e fase da Lua em 334 cidades',
  listDescription: (n) =>
    `Nascer e pôr do sol, duração do dia, a Lua de hoje e os próximos eclipses em ${n} cidades: as maiores do mundo e as grandes cidades dos EUA.`,
  listHeading: 'O Sol, a Lua e o céu por cidade',
  listLede: (n) =>
    `Nascer e pôr do sol, duração do dia ao longo do ano, a Lua e os próximos eclipses em ${n} cidades. Sua cidade não está na lista? Todas as ferramentas do site funcionam para qualquer lugar.`,
  find: 'Busque uma cidade ou um país',
  findPlaceholder: 'ex.: Recife, Japão',
  noMatch: 'Nenhuma cidade encontrada. Tente o nome de um país.',
  listCredit: 'Localização das cidades:',
  ownLocation: 'use a sua localização',
  countryTitle: (c, n) => `${c}: nascer e pôr do sol e Lua em ${n === 1 ? 'uma cidade' : `${n} cidades`}`,
  countryDescription: (c, n) =>
    `Nascer e pôr do sol de hoje e duração do dia ${n === 1 ? 'na cidade' : `nas ${n} cidades`} que cobrimos (${c}), com uma página de Sol, Lua e céu para cada uma.`,
  countryTitleShort: (c) => `${c}: Sol e Lua por cidade`,
  countryLede: (c, n) =>
    `O nascer e o pôr do sol de hoje e a duração do dia ${n === 1 ? 'na cidade' : `nas ${n} cidades`} de ${c} com página própria. Escolha uma para ver o mês de horários, a fase da Lua e o céu noturno.`,
  countryCols: { city: 'Cidade', sunrise: 'Nascer do sol', sunset: 'Pôr do sol', length: 'Duração do dia' },
  countryToday: 'Horários de hoje, no fuso horário de cada cidade.',
  countryMoon: (p, pct) => `A Lua desta noite, igual em todo lugar: ${p}, ${pct} iluminada.`,
  countryOther: 'Outros países',
};

const de: CityMessages = {
  base: '/de/staedte',
  home: 'Startseite',
  crumb: 'Städte',
  title: (n, a) => (a ? `Sonnenaufgang, Mond und Polarlicht in ${n}` : `Sonnenaufgang, Sonnenuntergang und Mond in ${n}`),
  titleShort: (n) => `Sonnenaufgang und -untergang in ${n}`,
  description: (l, a, south) =>
    a
      ? `Sonnenaufgang und -untergang heute in ${l}, der Mond, die Chance auf ${south ? 'Südlicht' : 'Nordlicht'} und die nächsten Finsternisse.`
      : `Sonnenaufgang und -untergang heute in ${l}, der Mond, die Tageslänge im Jahr und die nächsten sichtbaren Finsternisse.`,
  heading: (n) => `${n}: Sonne, Mond und Himmel`,
  lede: (l, tz) =>
    `Sonnenaufgang, Sonnenuntergang und Mond heute in ${l}, wie sich die Tageslänge im Jahr ändert und welche Finsternisse dort als Nächstes zu sehen sind. Ortszeit (${tz}).`,
  today: 'Heute',
  working: 'Die heutigen Zeiten werden berechnet…',
  sunrise: 'Sonnenaufgang',
  sunset: 'Sonnenuntergang',
  dayLength: 'Tageslänge',
  allDay: '24 Std.',
  noSunrise: 'Kein Sonnenaufgang',
  moon: 'Mond',
  lit: (p) => `${p} beleuchtet`,
  moonRiseSet: (r, s) => `Aufgang ${r}, Untergang ${s}`,
  skyLink: 'Dämmerung, Planeten heute Nacht und der Mond im Detail',
  lightLink: 'goldene Stunde',
  auroraHeading: (n, s) => `${s ? 'Südlicht' : 'Nordlicht'} in ${n}`,
  auroraUnavailable: 'Die Polarlicht-Vorhersage ist gerade nicht verfügbar.',
  auroraChecking: 'Polarlicht-Vorhersage wird abgefragt…',
  daylight: (n) => `In ${n} ist gerade Tag, Polarlicht wäre also erst nach Einbruch der Dunkelheit zu sehen.`,
  auroraNote: 'Die Vorhersage der NOAA reicht etwa eine Stunde. Für die nächsten Nächte gibt es die',
  auroraOutlook: 'Polarlicht-Aussichten für 3 Tage',
  auroraOr: 'oder einen',
  auroraAlert: 'Polarlicht-Alarm',
  yearHeading: (y) => `Tageslänge im Jahr ${y}`,
  chartLabel: (n, a, b) => `Balkendiagramm der Tageslänge am 15. jedes Monats in ${n}, von ${a} bis ${b}.`,
  longest: 'Längster Tag',
  shortest: 'Kürzester Tag',
  solstice: (len, r, s) => `${len} Tageslicht, Sonnenaufgang ${r}, Sonnenuntergang ${s}`,
  sunNeverSets: 'Die Sonne geht nicht unter',
  sunNeverRises: 'Die Sonne geht nicht auf',
  seasonsLink: 'Sonnenwenden, Tagundnachtgleichen und der früheste Sonnenuntergang',
  eclipseHeading: (n) => `Die nächsten Finsternisse, sichtbar in ${n}`,
  solar: 'Sonnenfinsternisse',
  lunar: 'Mondfinsternisse',
  none: 'Keine in den nächsten Jahren.',
  solarHere: (k) => (k === 'total' ? 'hier total' : 'hier ringförmig'),
  solarPartial: (p) => `partiell, ${p} der Sonne bedeckt`,
  greatestAt: (t) => `Maximum um ${t}`,
  lunarKind: { total: 'total', partial: 'partiell', penumbral: 'Halbschatten' },
  lunarAll: 'die ganze Finsternis ist zu sehen',
  lunarPart: 'ein Teil ist zu sehen',
  moreHeading: (n) => `Mehr für ${n}`,
  more: {
    place: (n) => `Alles für ${n} auf einer Seite`,
    aurora: 'Polarlicht-Chancen heute Nacht',
    iss: 'Überflüge der Raumstation',
    fullMoons: 'Vollmondtermine und Mondaufgang',
    meteors: 'Sternschnuppen von hier',
    tides: 'Gezeiten (US-Küsten)',
    wildlife: 'Tiere in der Nähe',
    alerts: (n) => `Alarme für ${n}`,
  },
  inEnglish: ' (auf Englisch)',
  nearHeading: 'Städte in der Nähe',
  allCities: (n) => `Alle ${n} Städte`,
  credit: (a, b) => `Berechnet mit astronomy-engine für ${a}°, ${b}°. Lage und Zeitzone der Stadt:`,
  hm: (min) => `${Math.floor(min / 60)} Std. ${Math.round(min % 60)} Min.`,
  listTitle: 'Sonnenaufgang, Sonnenuntergang und Mond in 334 Städten',
  listDescription: (n) =>
    `Sonnenaufgang und -untergang, Tageslänge im Jahr, der Mond heute und die nächsten Finsternisse für ${n} Städte: die größten der Welt und der USA.`,
  listHeading: 'Sonne, Mond und Himmel nach Stadt',
  listLede: (n) =>
    `Sonnenaufgang, Sonnenuntergang, Tageslänge im Jahresverlauf, der Mond und die nächsten Finsternisse für ${n} Städte. Ihre Stadt fehlt? Jedes Werkzeug der Website funktioniert auch für jeden anderen Ort.`,
  find: 'Stadt oder Land suchen',
  findPlaceholder: 'z. B. Hamburg, Japan',
  noMatch: 'Keine Stadt gefunden. Versuchen Sie es mit einem Land.',
  listCredit: 'Lage der Städte:',
  ownLocation: 'den eigenen Standort verwenden',
  countryTitle: (c, n) => `${c}: Sonnenaufgang, Sonnenuntergang und Mond in ${n === 1 ? 'einer Stadt' : `${n} Städten`}`,
  countryDescription: (c, n) =>
    `Sonnenaufgang, -untergang und Tageslänge heute in ${n === 1 ? 'der Stadt' : `allen ${n} Städten`} in ${c}, mit eigener Seite zu Sonne, Mond und Himmel.`,
  countryTitleShort: (c) => `${c}: Sonne und Mond nach Stadt`,
  countryLede: (c, n) =>
    `Sonnenaufgang, Sonnenuntergang und Tageslänge heute in ${n === 1 ? 'der Stadt' : `den ${n} Städten`} mit eigener Himmelsseite in ${c}. Wählen Sie eine Stadt für den ganzen Monat, die Mondphase und den Nachthimmel.`,
  countryCols: { city: 'Stadt', sunrise: 'Sonnenaufgang', sunset: 'Sonnenuntergang', length: 'Tageslänge' },
  countryToday: 'Zeiten für heute, in der Zeitzone der jeweiligen Stadt.',
  countryMoon: (p, pct) => `Der Mond heute Nacht, überall gleich: ${p}, zu ${pct} beleuchtet.`,
  countryOther: 'Andere Länder',
};

const fr: CityMessages = {
  base: '/fr/villes',
  home: 'Accueil',
  crumb: 'Villes',
  title: (n, a) => (a ? `${n} : lever et coucher du soleil, Lune et aurores` : `${n} : lever et coucher du soleil, phase de la Lune`),
  titleShort: (n) => `${n} : lever et coucher du soleil`,
  description: (l, a, south) =>
    a
      ? `${l} : heure du lever et du coucher du soleil aujourd’hui, la Lune, la chance de voir des aurores ${south ? 'australes' : 'boréales'} et les prochaines éclipses.`
      : `${l} : heure du lever et du coucher du soleil aujourd’hui, la Lune, la durée du jour au fil de l’année et les prochaines éclipses.`,
  heading: (n) => `${n} : le Soleil, la Lune et le ciel`,
  lede: (l, tz) =>
    `${l} : le lever et le coucher du soleil et la Lune aujourd’hui, l’évolution de la durée du jour au fil de l’année et les prochaines éclipses visibles. Heures locales (${tz}).`,
  today: 'Aujourd’hui',
  working: 'Calcul des heures du jour…',
  sunrise: 'Lever du soleil',
  sunset: 'Coucher du soleil',
  dayLength: 'Durée du jour',
  allDay: '24 h',
  noSunrise: 'Pas de lever du soleil',
  moon: 'Lune',
  lit: (p) => `éclairée à ${p}`,
  moonRiseSet: (r, s) => `Lever à ${r}, coucher à ${s}`,
  skyLink: 'Crépuscule, planètes de la nuit et la Lune en détail',
  lightLink: 'heure dorée',
  auroraHeading: (_n, s) => `Aurores ${s ? 'australes' : 'boréales'} en ce moment`,
  auroraUnavailable: 'La prévision des aurores n’est pas disponible pour l’instant.',
  auroraChecking: 'Consultation de la prévision des aurores…',
  daylight: () => 'Il fait jour dans cette ville en ce moment : une aurore ne serait visible qu’à la nuit tombée.',
  auroraNote: 'La prévision de la NOAA couvre environ l’heure qui vient. Pour les prochaines nuits, voir les',
  auroraOutlook: 'perspectives d’aurores sur 3 jours',
  auroraOr: 'ou recevoir une',
  auroraAlert: 'alerte aurores',
  yearHeading: (y) => `La durée du jour en ${y}`,
  chartLabel: (n, a, b) => `${n} : histogramme de la durée du jour le 15 de chaque mois, de ${a} à ${b}.`,
  longest: 'Jour le plus long',
  shortest: 'Jour le plus court',
  solstice: (len, r, s) => `${len} de jour, lever à ${r}, coucher à ${s}`,
  sunNeverSets: 'Le Soleil ne se couche pas',
  sunNeverRises: 'Le Soleil ne se lève pas',
  seasonsLink: 'Solstices, équinoxes et le coucher du soleil le plus précoce',
  eclipseHeading: () => 'Prochaines éclipses visibles d’ici',
  solar: 'Solaires',
  lunar: 'Lunaires',
  none: 'Aucune dans les prochaines années.',
  solarHere: (k) => (k === 'total' ? 'totale ici' : 'annulaire ici'),
  solarPartial: (p) => `partielle, ${p} du Soleil masqué`,
  greatestAt: (t) => `maximum à ${t}`,
  lunarKind: { total: 'totale', partial: 'partielle', penumbral: 'pénombrale' },
  lunarAll: 'l’éclipse entière est visible',
  lunarPart: 'une partie est visible',
  moreHeading: () => 'Plus pour cette ville',
  more: {
    place: () => 'Tout pour cette ville sur une page',
    aurora: 'Chances d’aurores cette nuit',
    iss: 'Passages de la Station spatiale',
    fullMoons: 'Dates de pleine lune et lever de la Lune',
    meteors: 'Étoiles filantes d’ici',
    tides: 'Marées (côtes des États-Unis)',
    wildlife: 'Animaux observés à proximité',
    alerts: () => 'Alertes pour cette ville',
  },
  inEnglish: ' (en anglais)',
  nearHeading: 'Villes proches',
  allCities: (n) => `Les ${n} villes`,
  credit: (a, b) => `Calculé avec astronomy-engine pour ${a}°, ${b}°. Position et fuseau horaire de la ville :`,
  hm: hmLatin,
  listTitle: 'Lever et coucher du soleil et phase de la Lune : 334 villes',
  listDescription: (n) =>
    `Lever et coucher du soleil, durée du jour, la Lune du jour et les prochaines éclipses pour ${n} villes : les plus grandes du monde et des États-Unis.`,
  listHeading: 'Le Soleil, la Lune et le ciel par ville',
  listLede: (n) =>
    `Lever et coucher du soleil, durée du jour au fil de l’année, la Lune et les prochaines éclipses pour ${n} villes. Votre ville n’y est pas ? Chaque outil du site fonctionne aussi pour n’importe quel lieu.`,
  find: 'Chercher une ville ou un pays',
  findPlaceholder: 'p. ex. Lyon, Japon',
  noMatch: 'Aucune ville ne correspond. Essayez un nom de pays.',
  listCredit: 'Position des villes :',
  ownLocation: 'utiliser votre position',
  countryTitle: (c, n) => `${c} : lever, coucher du soleil et Lune dans ${n === 1 ? 'une ville' : `${n} villes`}`,
  countryDescription: (c, n) =>
    `Lever et coucher du soleil d’aujourd’hui et durée du jour ${n === 1 ? 'dans la ville couverte' : `dans les ${n} villes couvertes`} (${c}), avec une page Soleil, Lune et ciel pour chacune.`,
  countryTitleShort: (c) => `${c} : Soleil et Lune par ville`,
  countryLede: (c, n) =>
    `${c} : le lever et le coucher du soleil d’aujourd’hui et la durée du jour ${n === 1 ? 'dans la ville' : `dans les ${n} villes`} qui ont leur page. Choisissez-en une pour son mois d’horaires, la phase de la Lune et le ciel nocturne.`,
  countryCols: { city: 'Ville', sunrise: 'Lever', sunset: 'Coucher', length: 'Durée du jour' },
  countryToday: 'Horaires d’aujourd’hui, à l’heure locale de chaque ville.',
  countryMoon: (p, pct) => `La Lune ce soir, la même partout : ${p}, éclairée à ${pct}.`,
  countryOther: 'Autres pays',
};

export const CITY_MESSAGES: Record<Locale, CityMessages> = { en, es, pt, de, fr };
