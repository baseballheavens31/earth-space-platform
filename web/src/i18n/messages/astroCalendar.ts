/**
 * Astronomy calendar (/astronomy-calendar and twins): page text and the words of every event, calendar file included.
 * English keeps the original wording exactly. The eclipse safety sentence is on the native-review list (batch t13).
 */
import { Y } from '../../lib/routeMeta';
import type { Locale } from '../locales';

export type CalTypeKey = 'moon' | 'eclipse' | 'meteors' | 'seasons' | 'planets' | 'conjunctions';
type SolarKind = 'partial' | 'annular' | 'total' | 'hybrid';
type LunarKind = 'penumbral' | 'partial' | 'total';
type Season = 'marchEquinox' | 'juneSolstice' | 'septemberEquinox' | 'decemberSolstice';
type Side = 'evening' | 'morning';
type Interference = 'little' | 'some' | 'strong';
/** Builds a link in the page's markup: "[text](/path)", plus the "(in English)" marker when there is no twin. */
type Href = (en: string, text: string) => string;

/** Words of the events themselves (titles, details, calendar file). */
export interface CalEventWords {
  types: Record<CalTypeKey, string>;
  fullMoon: (name: string, size: 'closest' | 'super' | 'micro' | null) => string;
  fullMoonDetail: (km: string, closest: boolean) => string;
  newMoon: string;
  newMoonDetail: string;
  /** Moon phase as it reads inside a sentence (English lower case). */
  phaseInline: (phase: string) => string;
  shower: (name: string) => string;
  showerDetail: (phase: string, pct: string, moon: Interference, zhr: number) => string;
  solar: (kind: SolarKind) => string;
  solarSeen: (cities: number, countries: string | null) => string;
  solarDetail: (seen: string) => string;
  lunar: (kind: LunarKind) => string;
  lunarSeenQuick: string;
  lunarSeen: (cities: number, countries: string | null) => string;
  lunarDetail: (penumbral: boolean, seen: string) => string;
  seasons: Record<Season, [title: string, detail: string]>;
  apsis: (perihelion: boolean) => string;
  apsisDetail: (km: string) => string;
  opposition: (planet: string) => string;
  oppositionDetail: (faint: boolean) => string;
  elongation: (planet: string, side: Side) => string;
  elongationDetail: (deg: number, side: Side) => string;
  retroStart: (planet: string) => string;
  retroStartDetail: (days: number, con: string) => string;
  retroEnd: (planet: string) => string;
  retroEndDetail: (deg: string) => string;
  conjunction: (a: string, b: string) => string;
  moonPass: (b: string) => string;
  moonPassDetail: (sep: string, side: Side) => string;
  /** Calendar file: the time of greatest eclipse for an event stored with its full length, and the link line. */
  greatestAt: (hhmm: string) => string;
  more: string;
}

export interface AstroCalendarMessages {
  path: string;
  metaTitle: string;
  description: string;
  home: string;
  sky: string;
  crumb: string;
  title: (year: number) => string;
  lede: string;
  nextUp: string;
  chooseYear: string;
  prevYear: (y: number) => string;
  nextYear: (y: number) => string;
  backTo: (y: number) => string;
  tzNote: (place: string, zone: string, name: string | null) => string;
  utcNote: string;
  changeNote: string;
  eventsIn: (year: number) => string;
  show: string;
  working: string;
  download: (n: number) => string;
  downloadYear: string;
  showing: (n: number, total: number) => string;
  finding: string;
  fileNote: string;
  monthHeading: (month: string, year: number) => string;
  add: string;
  addAria: (title: string, day: string) => string;
  empty: string;
  inEnglish: string;
  fromSolarNone: (place: string) => string;
  fromSolar: (place: string, kind: 'total' | 'annular' | 'hybrid' | null, pct: string, partBelow: boolean) => string;
  fromLunarNone: (place: string) => string;
  fromLunar: (place: string, all: boolean) => string;
  howHeading: string;
  how1: string;
  how2: (a: Href, superKm: string, pair: number, moon: number, glare: number) => string;
  how3: (a: Href) => string;
  fileName: (year: number) => string;
  words: CalEventWords;
}

const cap = (s: string) => s[0]!.toUpperCase() + s.slice(1);

const enWords: CalEventWords = {
  types: {
    moon: 'Full and new moons',
    eclipse: 'Eclipses',
    meteors: 'Meteor showers',
    seasons: 'Solstices, equinoxes and Earth’s orbit',
    planets: 'Planets: oppositions, elongations, retrograde',
    conjunctions: 'Conjunctions',
  },
  fullMoon: (n, s) =>
    `Full Moon: ${n}${s === 'closest' ? ', supermoon (closest of the year)' : s === 'super' ? ', supermoon' : s === 'micro' ? ', micromoon' : ''}`,
  fullMoonDetail: (km, c) => `${km} from Earth${c ? ', the nearest full Moon of the year' : ''}.`,
  newMoon: 'New Moon',
  newMoonDetail: 'The darkest nights of the month for stars, galaxies and meteors.',
  phaseInline: (p) => p.toLowerCase(),
  shower: (n) => `${n} meteor shower peaks`,
  showerDetail: (ph, pct, m, zhr) =>
    `Moon that night: ${ph}, ${pct} lit (${m} moonlight). Up to about ${zhr} meteors an hour in a perfectly dark sky with the radiant overhead.`,
  solar: (k) => `${cap(k)} solar eclipse`,
  solarSeen: (n, c) =>
    c
      ? ` Of the ${n} big cities the site checks, seen at least in part from ones in ${c}.`
      : ` Seen from none of the ${n} big cities the site checks.`,
  solarDetail: (seen) => `Time of greatest eclipse.${seen} Never look at the Sun without eclipse glasses.`,
  lunar: (k) => `${cap(k)} lunar eclipse`,
  lunarSeenQuick: ' Seen wherever the Moon is up at the time.',
  lunarSeen: (n, c) =>
    ` Seen wherever the Moon is up at the time, ${c ? `including cities in ${c}` : `but from none of the ${n} big cities the site checks`}.`,
  lunarDetail: (p, seen) => `Time of greatest eclipse${p ? '; a penumbral eclipse only dims the Moon slightly' : ''}.${seen}`,
  seasons: {
    marchEquinox: [
      'March equinox',
      'Day and night about equal everywhere: spring begins in the Northern Hemisphere, autumn in the Southern.',
    ],
    juneSolstice: ['June solstice', 'Longest day in the Northern Hemisphere, shortest in the Southern.'],
    septemberEquinox: [
      'September equinox',
      'Day and night about equal everywhere: autumn begins in the Northern Hemisphere, spring in the Southern.',
    ],
    decemberSolstice: ['December solstice', 'Shortest day in the Northern Hemisphere, longest in the Southern.'],
  },
  apsis: (p) => (p ? 'Earth at perihelion (closest to the Sun)' : 'Earth at aphelion (farthest from the Sun)'),
  apsisDetail: (km) => `${km} from the Sun. The distance is not what causes the seasons.`,
  opposition: (n) => `${n} at opposition`,
  oppositionDetail: (f) =>
    `Opposite the Sun: up all night and at its brightest for the year${f ? ' (binoculars or a telescope needed)' : ''}.`,
  elongation: (n, s) => `${n} at greatest ${s} elongation`,
  elongationDetail: (d, s) =>
    `${Math.round(d)}° from the Sun: best seen ${s === 'evening' ? 'low in the west after sunset' : 'low in the east before sunrise'}.`,
  retroStart: (n) => `${n} turns retrograde`,
  retroStartDetail: (d, c) => `It stops and seems to drift westward against the stars for ${d} days, in ${c}.`,
  retroEnd: (n) => `${n} ends retrograde`,
  retroEndDetail: (d) => `It stops again and resumes its usual eastward motion, ${d}° back from where it turned.`,
  conjunction: (a, b) => `${a} and ${b} in conjunction`,
  moonPass: (b) => `Moon passes ${b}`,
  moonPassDetail: (s, side) =>
    `${cap(s)} as seen from Earth’s centre (it can differ by about a degree from your place), in the ${side} sky.`,
  greatestAt: (t) => ` Greatest eclipse at ${t} UTC.`,
  more: 'More',
};

const en: AstroCalendarMessages = {
  path: '/astronomy-calendar',
  metaTitle: `Astronomy calendar ${Y}: every sky event, in your time zone`,
  description: `Every astronomy event of ${Y} in date order: full and new moons, meteor showers, eclipses, equinoxes, oppositions and conjunctions, with calendar files.`,
  home: 'Home',
  sky: 'Sky',
  crumb: 'Astronomy calendar',
  title: (y) => `Astronomy calendar ${y}`,
  lede: 'Every full and new moon, meteor shower, eclipse, solstice and equinox, planet opposition and close conjunction of the year, in date order and in your time zone, with a button to add any of them to your calendar.',
  nextUp: 'Next up',
  chooseYear: 'Choose the year',
  prevYear: (y) => `Previous year, ${y}`,
  nextYear: (y) => `Next year, ${y}`,
  backTo: (y) => `Back to ${y}`,
  tzNote: (p, z, n) => `Times are for ${p}, in the ${z} time zone${n ? ` (${n})` : ''}, and months and the year start at local midnight. `,
  utcNote: 'Times are in UTC (Coordinated Universal Time). ',
  changeNote: 'Change the place above to see them in another zone.',
  eventsIn: (y) => `Events in ${y}`,
  show: 'Show',
  working: 'working…',
  download: (n) => `Download these ${n} events as a calendar file (.ics)`,
  downloadYear: 'Download the year as a calendar file (.ics)',
  showing: (n, t) => `Showing ${n} of ${t} events.`,
  finding: 'Finding conjunctions and where each eclipse is seen…',
  fileNote:
    'The file works with Google Calendar, Apple Calendar and Outlook; events keep the same ID, so importing it again updates them instead of adding copies.',
  monthHeading: (m, y) => `${m} ${y}`,
  add: 'Add to calendar',
  addAria: (t, d) => `Add to calendar: ${t}, ${d}`,
  empty: 'Nothing to show: tick at least one kind of event above.',
  inEnglish: '',
  fromSolarNone: (p) => `Not seen from ${p}.`,
  fromSolar: (p, k, pct, part) =>
    `From ${p}: ${k ? `${k}, ` : ''}${pct} of the Sun covered at most${part ? ', with the Sun below the horizon for part of it' : ''}.`,
  fromLunarNone: (p) => `Not seen from ${p}: the Moon is below the horizon.`,
  fromLunar: (p, all) => `From ${p}: the Moon is up for ${all ? 'all' : 'part'} of it.`,
  howHeading: 'How the dates are worked out',
  how1: 'Every date and time here is calculated, not copied: the Moon’s phases, eclipses, solstices and equinoxes, Earth’s closest and farthest points from the Sun, oppositions, elongations and retrograde turns come from the astronomy-engine library, which matches the US Naval Observatory and NASA’s eclipse tables to within a minute or two. Meteor shower peaks come from the solar longitude the International Meteor Organization gives for each shower, so a peak can come some hours earlier or later in a given year.',
  how2: (a, km, pair, moon, glare) =>
    `Full moon names follow the site’s ${a('/full-moons', 'full moon calendar')}: a supermoon is a full Moon closer than ${km} km, and a second full Moon in one calendar month is a Blue Moon. Conjunctions use the same limits as the ${a('/planet-conjunctions', 'planet conjunctions calendar')}: two planets within ${pair}°, or the Moon within ${moon}° of a planet, and at least ${glare}° from the Sun so they are not lost in the glare.`,
  how3: (a) =>
    `For what to look for this month from your place, see the ${a('/night-sky', 'night sky this month')}; for one day at a time, the ${a('/moon-calendar', 'Moon calendar')}. Each eclipse has its own page with local times, listed on ${a('/eclipses', 'eclipses')}, and each shower its viewing hours on ${a('/meteor-showers', 'meteor showers')}. Solstices and day length are on ${a('/seasons', 'solstices and equinoxes')}, and the turns backwards on ${a('/retrograde', 'planet retrograde dates')}.`,
  fileName: (y) => `Astronomy calendar ${y}`,
  words: enWords,
};

const esWords: CalEventWords = {
  types: {
    moon: 'Lunas llenas y nuevas',
    eclipse: 'Eclipses',
    meteors: 'Lluvias de estrellas',
    seasons: 'Solsticios, equinoccios y órbita de la Tierra',
    planets: 'Planetas: oposiciones, elongaciones, retrogradación',
    conjunctions: 'Conjunciones',
  },
  fullMoon: (n, s) =>
    `Luna llena: ${n}${s === 'closest' ? ', superluna (la más cercana del año)' : s === 'super' ? ', superluna' : s === 'micro' ? ', microluna' : ''}`,
  fullMoonDetail: (km, c) => `A ${km} de la Tierra${c ? ', la luna llena más cercana del año' : ''}.`,
  newMoon: 'Luna nueva',
  newMoonDetail: 'Las noches más oscuras del mes para ver estrellas, galaxias y meteoros.',
  phaseInline: (p) => p.toLowerCase(),
  shower: (n) => `Lluvia de estrellas: máximo de las ${n}`,
  showerDetail: (ph, pct, m, zhr) =>
    `La Luna esa noche: ${ph}, iluminada al ${pct} (${{ little: 'poca', some: 'algo de', strong: 'mucha' }[m]} luz de luna). Hasta unos ${zhr} meteoros por hora con un cielo perfectamente oscuro y el radiante en el cenit.`,
  solar: (k) => `Eclipse ${{ total: 'total', annular: 'anular', hybrid: 'híbrido', partial: 'parcial' }[k]} de Sol`,
  solarSeen: (n, c) =>
    c
      ? ` De las ${n} grandes ciudades que comprueba el sitio, se ve al menos en parte desde algunas de ${c}.`
      : ` No se ve desde ninguna de las ${n} grandes ciudades que comprueba el sitio.`,
  solarDetail: (seen) => `Momento del máximo del eclipse.${seen} Nunca mires al Sol sin gafas de eclipse homologadas.`,
  lunar: (k) => `Eclipse ${{ total: 'total', partial: 'parcial', penumbral: 'penumbral' }[k]} de Luna`,
  lunarSeenQuick: ' Se ve desde donde la Luna esté sobre el horizonte en ese momento.',
  lunarSeen: (n, c) =>
    ` Se ve desde donde la Luna esté sobre el horizonte en ese momento, ${c ? `incluidas ciudades de ${c}` : `pero desde ninguna de las ${n} grandes ciudades que comprueba el sitio`}.`,
  lunarDetail: (p, seen) => `Momento del máximo del eclipse${p ? '; un eclipse penumbral solo oscurece un poco la Luna' : ''}.${seen}`,
  seasons: {
    marchEquinox: [
      'Equinoccio de marzo',
      'El día y la noche duran casi lo mismo en todo el planeta: empieza la primavera en el hemisferio norte y el otoño en el sur.',
    ],
    juneSolstice: ['Solsticio de junio', 'El día más largo en el hemisferio norte y el más corto en el sur.'],
    septemberEquinox: [
      'Equinoccio de septiembre',
      'El día y la noche duran casi lo mismo en todo el planeta: empieza el otoño en el hemisferio norte y la primavera en el sur.',
    ],
    decemberSolstice: ['Solsticio de diciembre', 'El día más corto en el hemisferio norte y el más largo en el sur.'],
  },
  apsis: (p) => (p ? 'La Tierra en el perihelio (lo más cerca del Sol)' : 'La Tierra en el afelio (lo más lejos del Sol)'),
  apsisDetail: (km) => `A ${km} del Sol. La distancia no es lo que causa las estaciones.`,
  opposition: (n) => `${n} en oposición`,
  oppositionDetail: (f) =>
    `En el lado opuesto al Sol: visible toda la noche y con su mayor brillo del año${f ? ' (hacen falta prismáticos o un telescopio)' : ''}.`,
  elongation: (n, s) => `${n} en su máxima elongación ${s === 'evening' ? 'vespertina' : 'matutina'}`,
  elongationDetail: (d, s) =>
    `A ${Math.round(d)}° del Sol: se ve mejor ${s === 'evening' ? 'bajo por el oeste después de la puesta de sol' : 'bajo por el este antes del amanecer'}.`,
  retroStart: (n) => `${n} empieza su movimiento retrógrado`,
  retroStartDetail: (d, c) => `Se detiene y parece desplazarse hacia el oeste entre las estrellas durante ${d} días, en ${c}.`,
  retroEnd: (n) => `${n} termina su movimiento retrógrado`,
  retroEndDetail: (d) => `Se detiene de nuevo y retoma su movimiento habitual hacia el este, ${d}° por detrás de donde dio la vuelta.`,
  conjunction: (a, b) => `${a} y ${b} en conjunción`,
  moonPass: (b) => `La Luna pasa cerca de ${b}`,
  moonPassDetail: (s, side) =>
    `${cap(s)} vista desde el centro de la Tierra (desde tu lugar puede variar alrededor de un grado), en el cielo ${side === 'evening' ? 'del anochecer' : 'del amanecer'}.`,
  greatestAt: (t) => ` Máximo del eclipse a las ${t} UTC.`,
  more: 'Más información',
};

const es: AstroCalendarMessages = {
  path: '/es/calendario-astronomico',
  metaTitle: `Calendario astronómico ${Y}: eventos del cielo en tu hora`,
  description: `Todos los eventos astronómicos de ${Y} por fecha: lunas llenas, lluvias de estrellas, eclipses, equinoccios y conjunciones, para añadir a tu calendario.`,
  home: 'Inicio',
  sky: 'Cielo',
  crumb: 'Calendario astronómico',
  title: (y) => `Calendario astronómico ${y}`,
  lede: 'Cada luna llena y nueva, lluvia de estrellas, eclipse, solsticio y equinoccio, oposición de un planeta y conjunción cercana del año, por orden de fecha y en tu zona horaria, con un botón para añadir cualquiera a tu calendario.',
  nextUp: 'Lo próximo',
  chooseYear: 'Elige el año',
  prevYear: (y) => `${y}, año anterior`,
  nextYear: (y) => `${y}, año siguiente`,
  backTo: (y) => `Volver a ${y}`,
  tzNote: (p, z, n) =>
    `Horas para ${p}, en la zona horaria ${z}${n ? ` (${n})` : ''}; los meses y el año empiezan a medianoche, hora local. `,
  utcNote: 'Horas en UTC (tiempo universal coordinado). ',
  changeNote: 'Cambia el lugar de arriba para verlas en otra zona horaria.',
  eventsIn: (y) => `Eventos de ${y}`,
  show: 'Mostrar',
  working: 'calculando…',
  download: (n) =>
    n === 1 ? 'Descargar este evento como archivo de calendario (.ics)' : `Descargar estos ${n} eventos como archivo de calendario (.ics)`,
  downloadYear: 'Descargar el año como archivo de calendario (.ics)',
  showing: (n, t) => `Se muestran ${n} de ${t} eventos.`,
  finding: 'Buscando conjunciones y desde dónde se ve cada eclipse…',
  fileNote:
    'El archivo funciona con Google Calendar, Apple Calendar y Outlook; cada evento conserva su identificador, así que si lo vuelves a importar se actualiza en lugar de duplicarse.',
  monthHeading: (m, y) => `${cap(m)} de ${y}`,
  add: 'Añadir al calendario',
  addAria: (t, d) => `Añadir al calendario: ${t}, ${d}`,
  empty: 'No hay nada que mostrar: marca al menos un tipo de evento arriba.',
  inEnglish: ' (en inglés)',
  fromSolarNone: (p) => `No se ve desde ${p}.`,
  fromSolar: (p, k, pct, part) =>
    `Desde ${p}: ${k ? `${{ total: 'total', annular: 'anular', hybrid: 'híbrido' }[k]}, ` : ''}hasta el ${pct} del Sol cubierto${part ? ', con el Sol bajo el horizonte durante una parte' : ''}.`,
  fromLunarNone: (p) => `No se ve desde ${p}: la Luna está bajo el horizonte.`,
  fromLunar: (p, all) => `Desde ${p}: la Luna está sobre el horizonte durante ${all ? 'todo' : 'parte de'} el eclipse.`,
  howHeading: 'Cómo se calculan las fechas',
  how1: 'Todas las fechas y horas de esta página se calculan, no se copian: las fases de la Luna, los eclipses, los solsticios y equinoccios, los puntos de la órbita de la Tierra más cercano y más lejano al Sol, las oposiciones, las elongaciones y los cambios de sentido de los planetas salen de la biblioteca astronomy-engine, que coincide con el Observatorio Naval de Estados Unidos y con las tablas de eclipses de la NASA con uno o dos minutos de diferencia. Los máximos de las lluvias de estrellas salen de la longitud solar que la Organización Internacional de Meteoros da para cada una, así que un máximo puede llegar unas horas antes o después según el año.',
  how2: (a, km, pair, moon, glare) =>
    `Los nombres de las lunas llenas siguen el ${a('/full-moons', 'calendario de lunas llenas')} del sitio: una superluna es una luna llena a menos de ${km} km, y la segunda luna llena de un mismo mes es una Luna Azul. Las conjunciones usan los mismos límites que el ${a('/planet-conjunctions', 'calendario de conjunciones')}: dos planetas a menos de ${pair}°, o la Luna a menos de ${moon}° de un planeta, y al menos a ${glare}° del Sol para que no se pierdan en su resplandor.`,
  how3: (a) =>
    `Para saber qué buscar este mes desde tu lugar, mira el ${a('/night-sky', 'cielo de este mes')}; día a día, el ${a('/moon-calendar', 'calendario lunar')}. Cada eclipse tiene su página con las horas locales, en la lista de ${a('/eclipses', 'eclipses')}, y cada lluvia sus horas de observación en ${a('/meteor-showers', 'lluvias de estrellas')}. Los solsticios y la duración del día están en ${a('/seasons', 'solsticios y equinoccios')}, y los movimientos hacia atrás en ${a('/retrograde', 'fechas de retrogradación')}.`,
  fileName: (y) => `Calendario astronómico ${y}`,
  words: esWords,
};

const ptWords: CalEventWords = {
  types: {
    moon: 'Luas cheias e novas',
    eclipse: 'Eclipses',
    meteors: 'Chuvas de meteoros',
    seasons: 'Solstícios, equinócios e órbita da Terra',
    planets: 'Planetas: oposições, elongações, retrogradação',
    conjunctions: 'Conjunções',
  },
  fullMoon: (n, s) =>
    `Lua cheia: ${n}${s === 'closest' ? ', superlua (a mais próxima do ano)' : s === 'super' ? ', superlua' : s === 'micro' ? ', microlua' : ''}`,
  fullMoonDetail: (km, c) => `A ${km} da Terra${c ? ', a lua cheia mais próxima do ano' : ''}.`,
  newMoon: 'Lua nova',
  newMoonDetail: 'As noites mais escuras do mês para ver estrelas, galáxias e meteoros.',
  phaseInline: (p) => p.toLowerCase(),
  shower: (n) => `Chuva de meteoros: pico das ${n}`,
  showerDetail: (ph, pct, m, zhr) =>
    `A Lua nessa noite: ${ph}, ${pct} iluminada (${{ little: 'pouca', some: 'alguma', strong: 'muita' }[m]} luz da Lua). Até cerca de ${zhr} meteoros por hora num céu perfeitamente escuro, com o radiante no zênite.`,
  solar: (k) => `Eclipse solar ${{ total: 'total', annular: 'anular', hybrid: 'híbrido', partial: 'parcial' }[k]}`,
  solarSeen: (n, c) =>
    c
      ? ` Das ${n} grandes cidades que o site verifica, é visível ao menos em parte em cidades de ${c}.`
      : ` Não é visível em nenhuma das ${n} grandes cidades que o site verifica.`,
  solarDetail: (seen) => `Momento do máximo do eclipse.${seen} Nunca olhe para o Sol sem óculos de eclipse certificados.`,
  lunar: (k) => `Eclipse lunar ${{ total: 'total', partial: 'parcial', penumbral: 'penumbral' }[k]}`,
  lunarSeenQuick: ' Visível de onde a Lua estiver acima do horizonte nesse momento.',
  lunarSeen: (n, c) =>
    ` Visível de onde a Lua estiver acima do horizonte nesse momento, ${c ? `inclusive em cidades de ${c}` : `mas em nenhuma das ${n} grandes cidades que o site verifica`}.`,
  lunarDetail: (p, seen) => `Momento do máximo do eclipse${p ? '; um eclipse penumbral só escurece um pouco a Lua' : ''}.${seen}`,
  seasons: {
    marchEquinox: [
      'Equinócio de março',
      'Dia e noite quase iguais no planeta todo: começa o outono no Hemisfério Sul e a primavera no Norte.',
    ],
    juneSolstice: ['Solstício de junho', 'O dia mais curto do ano no Hemisfério Sul e o mais longo no Norte.'],
    septemberEquinox: [
      'Equinócio de setembro',
      'Dia e noite quase iguais no planeta todo: começa a primavera no Hemisfério Sul e o outono no Norte.',
    ],
    decemberSolstice: ['Solstício de dezembro', 'O dia mais longo do ano no Hemisfério Sul e o mais curto no Norte.'],
  },
  apsis: (p) => (p ? 'Terra no periélio (mais perto do Sol)' : 'Terra no afélio (mais longe do Sol)'),
  apsisDetail: (km) => `A ${km} do Sol. Não é a distância que causa as estações do ano.`,
  opposition: (n) => `${n} em oposição`,
  oppositionDetail: (f) =>
    `Do lado oposto ao Sol: visível a noite toda e no seu maior brilho do ano${f ? ' (é preciso binóculo ou telescópio)' : ''}.`,
  elongation: (n, s) => `${n} na máxima elongação ${s === 'evening' ? 'vespertina' : 'matutina'}`,
  elongationDetail: (d, s) =>
    `A ${Math.round(d)}° do Sol: mais fácil de ver ${s === 'evening' ? 'baixo no oeste depois do pôr do sol' : 'baixo no leste antes do nascer do sol'}.`,
  retroStart: (n) => `${n} entra em movimento retrógrado`,
  retroStartDetail: (d, c) => `O planeta para e parece deslizar para oeste entre as estrelas durante ${d} dias, em ${c}.`,
  retroEnd: (n) => `${n} termina o movimento retrógrado`,
  retroEndDetail: (d) => `O planeta para de novo e retoma o movimento habitual para leste, ${d}° atrás de onde fez a volta.`,
  conjunction: (a, b) => `${a} e ${b} em conjunção`,
  moonPass: (b) => `A Lua passa perto de ${b}`,
  moonPassDetail: (s, side) =>
    `${cap(s)} vista do centro da Terra (do seu lugar pode variar cerca de um grau), no céu ${side === 'evening' ? 'do anoitecer' : 'da madrugada'}.`,
  greatestAt: (t) => ` Máximo do eclipse às ${t} UTC.`,
  more: 'Mais informações',
};

const pt: AstroCalendarMessages = {
  path: '/pt/calendario-astronomico',
  metaTitle: `Calendário astronômico ${Y}: eventos do céu no seu fuso`,
  description: `Todos os eventos astronômicos de ${Y} em ordem: luas cheias, chuvas de meteoros, eclipses, equinócios e conjunções, para pôr na sua agenda.`,
  home: 'Início',
  sky: 'Céu',
  crumb: 'Calendário astronômico',
  title: (y) => `Calendário astronômico ${y}`,
  lede: 'Cada lua cheia e nova, chuva de meteoros, eclipse, solstício e equinócio, oposição de planeta e conjunção próxima do ano, em ordem de data e no seu fuso horário, com um botão para adicionar qualquer um deles à sua agenda.',
  nextUp: 'A seguir',
  chooseYear: 'Escolha o ano',
  prevYear: (y) => `${y}, ano anterior`,
  nextYear: (y) => `${y}, próximo ano`,
  backTo: (y) => `Voltar para ${y}`,
  tzNote: (p, z, n) => `Horários para ${p}: fuso horário ${z}${n ? ` (${n})` : ''}; os meses e o ano começam à meia-noite local. `,
  utcNote: 'Horários em UTC (Tempo Universal Coordenado). ',
  changeNote: 'Mude o lugar acima para vê-los em outro fuso.',
  eventsIn: (y) => `Eventos de ${y}`,
  show: 'Mostrar',
  working: 'calculando…',
  download: (n) =>
    n === 1 ? 'Baixar este evento como arquivo de agenda (.ics)' : `Baixar estes ${n} eventos como arquivo de agenda (.ics)`,
  downloadYear: 'Baixar o ano como arquivo de agenda (.ics)',
  showing: (n, t) => `Mostrando ${n} de ${t} eventos.`,
  finding: 'Procurando conjunções e onde cada eclipse é visível…',
  fileNote:
    'O arquivo funciona com o Google Agenda, o Calendário da Apple e o Outlook; cada evento mantém o mesmo identificador, então importar de novo atualiza os eventos em vez de duplicá-los.',
  monthHeading: (m, y) => `${cap(m)} de ${y}`,
  add: 'Adicionar à agenda',
  addAria: (t, d) => `Adicionar à agenda: ${t}, ${d}`,
  empty: 'Nada para mostrar: marque pelo menos um tipo de evento acima.',
  inEnglish: ' (em inglês)',
  fromSolarNone: (p) => `${p}: não visível.`,
  fromSolar: (p, k, pct, part) =>
    `${p}: ${k ? `${{ total: 'total', annular: 'anular', hybrid: 'híbrido' }[k]}, ` : ''}até ${pct} do Sol coberto${part ? ', com o Sol abaixo do horizonte durante uma parte' : ''}.`,
  fromLunarNone: (p) => `${p}: não visível, a Lua está abaixo do horizonte.`,
  fromLunar: (p, all) => `${p}: a Lua fica acima do horizonte durante ${all ? 'todo o eclipse' : 'parte do eclipse'}.`,
  howHeading: 'Como as datas são calculadas',
  how1: 'Todas as datas e horários aqui são calculados, não copiados: as fases da Lua, os eclipses, os solstícios e equinócios, os pontos da órbita da Terra mais perto e mais longe do Sol, as oposições, as elongações e as inversões de sentido dos planetas vêm da biblioteca astronomy-engine, que coincide com o Observatório Naval dos Estados Unidos e com as tabelas de eclipses da NASA com um ou dois minutos de diferença. Os picos das chuvas de meteoros vêm da longitude solar que a Organização Internacional de Meteoros informa para cada chuva, então um pico pode chegar algumas horas antes ou depois em um dado ano.',
  how2: (a, km, pair, moon, glare) =>
    `Os nomes das luas cheias seguem o ${a('/full-moons', 'calendário de luas cheias')} do site: uma superlua é uma lua cheia a menos de ${km} km, e a segunda lua cheia no mesmo mês é uma Lua Azul. As conjunções usam os mesmos limites do ${a('/planet-conjunctions', 'calendário de conjunções')}: dois planetas a menos de ${pair}°, ou a Lua a menos de ${moon}° de um planeta, e pelo menos a ${glare}° do Sol para não se perderem no brilho dele.`,
  how3: (a) =>
    `Para saber o que procurar neste mês no seu lugar, veja o ${a('/night-sky', 'céu deste mês')}; dia a dia, o ${a('/moon-calendar', 'calendário lunar')}. Cada eclipse tem sua página com os horários locais, na lista de ${a('/eclipses', 'eclipses')}, e cada chuva seus horários de observação em ${a('/meteor-showers', 'chuvas de meteoros')}. Os solstícios e a duração do dia estão em ${a('/seasons', 'solstícios e equinócios')}, e os movimentos para trás em ${a('/retrograde', 'datas de retrogradação')}.`,
  fileName: (y) => `Calendário astronômico ${y}`,
  words: ptWords,
};

const deWords: CalEventWords = {
  types: {
    moon: 'Voll- und Neumonde',
    eclipse: 'Finsternisse',
    meteors: 'Sternschnuppen',
    seasons: 'Sonnenwenden, Tagundnachtgleichen und Erdbahn',
    planets: 'Planeten: Oppositionen, Elongationen, Rückläufigkeit',
    conjunctions: 'Konjunktionen',
  },
  fullMoon: (n, s) =>
    `Vollmond: ${n}${s === 'closest' ? ', Supermond (der erdnächste des Jahres)' : s === 'super' ? ', Supermond' : s === 'micro' ? ', Minimond' : ''}`,
  fullMoonDetail: (km, c) => `${km} von der Erde entfernt${c ? ', der erdnächste Vollmond des Jahres' : ''}.`,
  newMoon: 'Neumond',
  newMoonDetail: 'Die dunkelsten Nächte des Monats für Sterne, Galaxien und Sternschnuppen.',
  phaseInline: (p) => p,
  shower: (n) => `Sternschnuppen: Maximum der ${n}`,
  showerDetail: (ph, pct, m, zhr) =>
    `Der Mond in dieser Nacht: ${ph}, zu ${pct} beleuchtet (${{ little: 'wenig', some: 'etwas', strong: 'viel' }[m]} Mondlicht). Bis zu etwa ${zhr} Meteore pro Stunde bei völlig dunklem Himmel und dem Radianten im Zenit.`,
  solar: (k) => `${{ total: 'Totale', annular: 'Ringförmige', hybrid: 'Hybride', partial: 'Partielle' }[k]} Sonnenfinsternis`,
  solarSeen: (n, c) =>
    c
      ? ` Von den ${n} Großstädten, die die Seite prüft, zumindest teilweise zu sehen in Städten in ${c}.`
      : ` In keiner der ${n} Großstädte zu sehen, die die Seite prüft.`,
  solarDetail: (seen) => `Zeitpunkt der größten Verfinsterung.${seen} Schauen Sie nie ohne geprüfte Finsternisbrille in die Sonne.`,
  lunar: (k) =>
    `${{ total: 'Totale', partial: 'Partielle', penumbral: 'Halbschatten-' }[k]}${k === 'penumbral' ? 'Mondfinsternis' : ' Mondfinsternis'}`,
  lunarSeenQuick: ' Überall zu sehen, wo der Mond zu dieser Zeit über dem Horizont steht.',
  lunarSeen: (n, c) =>
    ` Überall zu sehen, wo der Mond zu dieser Zeit über dem Horizont steht, ${c ? `auch in Städten in ${c}` : `aber in keiner der ${n} Großstädte, die die Seite prüft`}.`,
  lunarDetail: (p, seen) =>
    `Zeitpunkt der größten Verfinsterung${p ? '; eine Halbschattenfinsternis verdunkelt den Mond nur leicht' : ''}.${seen}`,
  seasons: {
    marchEquinox: [
      'Tagundnachtgleiche im März',
      'Tag und Nacht überall etwa gleich lang: Auf der Nordhalbkugel beginnt der Frühling, auf der Südhalbkugel der Herbst.',
    ],
    juneSolstice: ['Sonnenwende im Juni', 'Längster Tag auf der Nordhalbkugel, kürzester auf der Südhalbkugel.'],
    septemberEquinox: [
      'Tagundnachtgleiche im September',
      'Tag und Nacht überall etwa gleich lang: Auf der Nordhalbkugel beginnt der Herbst, auf der Südhalbkugel der Frühling.',
    ],
    decemberSolstice: ['Sonnenwende im Dezember', 'Kürzester Tag auf der Nordhalbkugel, längster auf der Südhalbkugel.'],
  },
  apsis: (p) => (p ? 'Erde im Perihel (sonnennächster Punkt)' : 'Erde im Aphel (sonnenfernster Punkt)'),
  apsisDetail: (km) => `${km} von der Sonne entfernt. Die Jahreszeiten entstehen nicht durch die Entfernung.`,
  opposition: (n) => `${n} in Opposition`,
  oppositionDetail: (f) =>
    `Der Sonne gegenüber: die ganze Nacht zu sehen und so hell wie sonst nie im Jahr${f ? ' (Fernglas oder Teleskop nötig)' : ''}.`,
  elongation: (n, s) =>
    `${n} in größter ${s === 'evening' ? 'östlicher Elongation (Abendhimmel)' : 'westlicher Elongation (Morgenhimmel)'}`,
  elongationDetail: (d, s) =>
    `${Math.round(d)}° von der Sonne entfernt: am besten ${s === 'evening' ? 'tief im Westen nach Sonnenuntergang' : 'tief im Osten vor Sonnenaufgang'} zu sehen.`,
  retroStart: (n) => `${n} wird rückläufig`,
  retroStartDetail: (d, c) => `Der Planet hält an und scheint ${d} Tage lang vor den Sternen nach Westen zu wandern, im Sternbild ${c}.`,
  retroEnd: (n) => `${n} wird wieder rechtläufig`,
  retroEndDetail: (d) => `Der Planet hält erneut an und zieht wieder wie gewohnt nach Osten, ${d}° hinter dem Punkt, an dem er umkehrte.`,
  conjunction: (a, b) => `${a} und ${b} in Konjunktion`,
  moonPass: (b) => `Der Mond zieht an ${b} vorbei`,
  moonPassDetail: (s, side) =>
    `${cap(s)} vom Erdmittelpunkt aus gesehen (von Ihrem Ort aus kann es etwa ein Grad abweichen), am ${side === 'evening' ? 'Abendhimmel' : 'Morgenhimmel'}.`,
  greatestAt: (t) => ` Größte Verfinsterung um ${t} UTC.`,
  more: 'Mehr dazu',
};

const de: AstroCalendarMessages = {
  path: '/de/astronomie-kalender',
  metaTitle: `Astronomie-Kalender ${Y}: alle Himmelsereignisse`,
  description: `Alle astronomischen Ereignisse ${Y} nach Datum: Vollmonde, Sternschnuppen, Finsternisse, Tagundnachtgleichen und Konjunktionen, als Kalenderdatei.`,
  home: 'Startseite',
  sky: 'Himmel',
  crumb: 'Astronomie-Kalender',
  title: (y) => `Astronomie-Kalender ${y}`,
  lede: 'Jeder Voll- und Neumond, jeder Sternschnuppenstrom, jede Finsternis, Sonnenwende und Tagundnachtgleiche, jede Planetenopposition und enge Konjunktion des Jahres, nach Datum und in Ihrer Zeitzone, mit einer Schaltfläche, um jedes Ereignis in Ihren Kalender zu übernehmen.',
  nextUp: 'Als Nächstes',
  chooseYear: 'Jahr wählen',
  prevYear: (y) => `${y}, voriges Jahr`,
  nextYear: (y) => `${y}, nächstes Jahr`,
  backTo: (y) => `Zurück zu ${y}`,
  tzNote: (p, z, n) => `Zeiten für ${p}, in der Zeitzone ${z}${n ? ` (${n})` : ''}; Monate und Jahr beginnen um Mitternacht Ortszeit. `,
  utcNote: 'Zeiten in UTC (koordinierte Weltzeit). ',
  changeNote: 'Ändern Sie oben den Ort, um sie in einer anderen Zeitzone zu sehen.',
  eventsIn: (y) => `Ereignisse ${y}`,
  show: 'Anzeigen',
  working: 'wird berechnet…',
  download: (n) =>
    n === 1 ? 'Dieses Ereignis als Kalenderdatei (.ics) herunterladen' : `Diese ${n} Ereignisse als Kalenderdatei (.ics) herunterladen`,
  downloadYear: 'Das Jahr als Kalenderdatei (.ics) herunterladen',
  showing: (n, t) => `${n} von ${t} Ereignissen angezeigt.`,
  finding: 'Konjunktionen und die Sichtbarkeit jeder Finsternis werden berechnet…',
  fileNote:
    'Die Datei funktioniert mit Google Kalender, Apple Kalender und Outlook; jedes Ereignis behält seine Kennung, ein erneuter Import aktualisiert die Einträge also, statt sie zu verdoppeln.',
  monthHeading: (m, y) => `${m} ${y}`,
  add: 'In den Kalender',
  addAria: (t, d) => `In den Kalender: ${t}, ${d}`,
  empty: 'Nichts anzuzeigen: Wählen Sie oben mindestens eine Art von Ereignis.',
  inEnglish: ' (auf Englisch)',
  fromSolarNone: (p) => `In ${p} nicht zu sehen.`,
  fromSolar: (p, k, pct, part) =>
    `In ${p}: ${k ? `${{ total: 'total', annular: 'ringförmig', hybrid: 'hybrid' }[k]}, ` : ''}bis zu ${pct} der Sonne bedeckt${part ? ', wobei die Sonne zeitweise unter dem Horizont steht' : ''}.`,
  fromLunarNone: (p) => `In ${p} nicht zu sehen: Der Mond steht unter dem Horizont.`,
  fromLunar: (p, all) =>
    `In ${p}: Der Mond steht ${all ? 'während der ganzen Finsternis' : 'während eines Teils der Finsternis'} über dem Horizont.`,
  howHeading: 'Wie die Daten berechnet werden',
  how1: 'Jedes Datum und jede Uhrzeit hier ist berechnet, nicht abgeschrieben: Mondphasen, Finsternisse, Sonnenwenden und Tagundnachtgleichen, der sonnennächste und sonnenfernste Punkt der Erdbahn, Oppositionen, Elongationen und die Wendepunkte der Rückläufigkeit stammen aus der Bibliothek astronomy-engine, die bis auf ein, zwei Minuten mit dem US Naval Observatory und den Finsternistabellen der NASA übereinstimmt. Die Maxima der Sternschnuppenströme folgen der Sonnenlänge, die die International Meteor Organization für jeden Strom angibt; ein Maximum kann in einem bestimmten Jahr also einige Stunden früher oder später kommen.',
  how2: (a, km, pair, moon, glare) =>
    `Die Vollmondnamen folgen dem ${a('/full-moons', 'Vollmondkalender')} der Seite: Ein Supermond ist ein Vollmond, der näher als ${km} km ist, und der zweite Vollmond in einem Kalendermonat ist ein Blauer Mond. Konjunktionen nutzen dieselben Grenzen wie der ${a('/planet-conjunctions', 'Kalender der Planetenkonjunktionen')}: zwei Planeten innerhalb von ${pair}° oder der Mond innerhalb von ${moon}° von einem Planeten, und mindestens ${glare}° von der Sonne entfernt, damit sie nicht im Glanz untergehen.`,
  how3: (a) =>
    `Was Sie diesen Monat an Ihrem Ort sehen können, zeigt der ${a('/night-sky', 'Sternenhimmel des Monats')}; Tag für Tag der ${a('/moon-calendar', 'Mondkalender')}. Jede Finsternis hat eine eigene Seite mit Ortszeiten, aufgelistet unter ${a('/eclipses', 'Finsternisse')}, und jeder Strom seine Beobachtungszeiten unter ${a('/meteor-showers', 'Sternschnuppen')}. Sonnenwenden und Tageslänge stehen unter ${a('/seasons', 'Sonnenwenden und Tagundnachtgleichen')}, die Umkehrschleifen unter ${a('/retrograde', 'Rückläufigkeit der Planeten')}.`,
  fileName: (y) => `Astronomie-Kalender ${y}`,
  words: deWords,
};

const frWords: CalEventWords = {
  types: {
    moon: 'Pleines et nouvelles lunes',
    eclipse: 'Éclipses',
    meteors: 'Étoiles filantes',
    seasons: 'Solstices, équinoxes et orbite de la Terre',
    planets: 'Planètes : oppositions, élongations, rétrogradation',
    conjunctions: 'Conjonctions',
  },
  fullMoon: (n, s) =>
    `Pleine lune : ${n}${s === 'closest' ? ', super lune (la plus proche de l’année)' : s === 'super' ? ', super lune' : s === 'micro' ? ', mini lune' : ''}`,
  fullMoonDetail: (km, c) => `À ${km} de la Terre${c ? ', la pleine lune la plus proche de l’année' : ''}.`,
  newMoon: 'Nouvelle lune',
  newMoonDetail: 'Les nuits les plus sombres du mois pour les étoiles, les galaxies et les météores.',
  phaseInline: (p) => p.toLowerCase(),
  shower: (n) => `Étoiles filantes : maximum des ${n}`,
  showerDetail: (ph, pct, m, zhr) =>
    `La Lune cette nuit-là : ${ph}, éclairée à ${pct} (${{ little: 'peu de', some: 'un peu de', strong: 'beaucoup de' }[m]} clair de lune). Jusqu’à environ ${zhr} météores par heure dans un ciel parfaitement noir, avec le radiant au zénith.`,
  solar: (k) => `Éclipse ${{ total: 'totale', annular: 'annulaire', hybrid: 'hybride', partial: 'partielle' }[k]} de Soleil`,
  solarSeen: (n, c) =>
    c
      ? ` Parmi les ${n} grandes villes que vérifie le site, visible au moins en partie depuis certaines villes de ${c}.`
      : ` Visible depuis aucune des ${n} grandes villes que vérifie le site.`,
  solarDetail: (seen) => `Heure du maximum de l’éclipse.${seen} Ne regardez jamais le Soleil sans lunettes d’éclipse homologuées.`,
  lunar: (k) => `Éclipse ${{ total: 'totale', partial: 'partielle', penumbral: 'pénombrale' }[k]} de Lune`,
  lunarSeenQuick: ' Visible partout où la Lune est levée à ce moment-là.',
  lunarSeen: (n, c) =>
    ` Visible partout où la Lune est levée à ce moment-là, ${c ? `notamment depuis des villes de ${c}` : `mais depuis aucune des ${n} grandes villes que vérifie le site`}.`,
  lunarDetail: (p, seen) =>
    `Heure du maximum de l’éclipse${p ? ' ; une éclipse pénombrale n’assombrit que légèrement la Lune' : ''}.${seen}`,
  seasons: {
    marchEquinox: [
      'Équinoxe de mars',
      'Jour et nuit à peu près égaux partout : le printemps commence dans l’hémisphère Nord, l’automne dans l’hémisphère Sud.',
    ],
    juneSolstice: ['Solstice de juin', 'Jour le plus long dans l’hémisphère Nord, le plus court dans l’hémisphère Sud.'],
    septemberEquinox: [
      'Équinoxe de septembre',
      'Jour et nuit à peu près égaux partout : l’automne commence dans l’hémisphère Nord, le printemps dans l’hémisphère Sud.',
    ],
    decemberSolstice: ['Solstice de décembre', 'Jour le plus court dans l’hémisphère Nord, le plus long dans l’hémisphère Sud.'],
  },
  apsis: (p) => (p ? 'La Terre au périhélie (au plus près du Soleil)' : 'La Terre à l’aphélie (au plus loin du Soleil)'),
  apsisDetail: (km) => `À ${km} du Soleil. Ce n’est pas la distance qui fait les saisons.`,
  opposition: (n) => `${n} à l’opposition`,
  oppositionDetail: (f) =>
    `À l’opposé du Soleil : visible toute la nuit et au plus brillant de l’année${f ? ' (jumelles ou télescope nécessaires)' : ''}.`,
  elongation: (n, s) => `${n} à sa plus grande élongation ${s === 'evening' ? 'du soir' : 'du matin'}`,
  elongationDetail: (d, s) =>
    `À ${Math.round(d)}° du Soleil : à chercher ${s === 'evening' ? 'bas à l’ouest après le coucher du Soleil' : 'bas à l’est avant le lever du Soleil'}.`,
  retroStart: (n) => `${n} entre en rétrogradation`,
  retroStartDetail: (d, c) =>
    `La planète s’arrête et semble dériver vers l’ouest parmi les étoiles pendant ${d} jours (constellation : ${c}).`,
  retroEnd: (n) => `${n} termine sa rétrogradation`,
  retroEndDetail: (d) =>
    `La planète s’arrête de nouveau et reprend sa course habituelle vers l’est, ${d}° en arrière de son point de retournement.`,
  conjunction: (a, b) => `${a} et ${b} en conjonction`,
  moonPass: (b) => `La Lune passe près de ${b}`,
  moonPassDetail: (s, side) =>
    `${cap(s)} vu du centre de la Terre (depuis chez vous, l’écart peut différer d’environ un degré), dans le ciel du ${side === 'evening' ? 'soir' : 'matin'}.`,
  greatestAt: (t) => ` Maximum de l’éclipse à ${t} UTC.`,
  more: 'En savoir plus',
};

const fr: AstroCalendarMessages = {
  path: '/fr/calendrier-astronomique',
  metaTitle: `Calendrier astronomique ${Y} : tous les événements du ciel`,
  description: `Tous les événements astronomiques de ${Y} par date : pleines lunes, étoiles filantes, éclipses, équinoxes et conjonctions, à ajouter à votre agenda.`,
  home: 'Accueil',
  sky: 'Ciel',
  crumb: 'Calendrier astronomique',
  title: (y) => `Calendrier astronomique ${y}`,
  lede: 'Chaque pleine et nouvelle lune, pluie d’étoiles filantes, éclipse, solstice et équinoxe, opposition de planète et conjonction serrée de l’année, par date et dans votre fuseau horaire, avec un bouton pour ajouter chacun à votre agenda.',
  nextUp: 'Prochainement',
  chooseYear: 'Choisir l’année',
  prevYear: (y) => `${y}, année précédente`,
  nextYear: (y) => `${y}, année suivante`,
  backTo: (y) => `Revenir à ${y}`,
  tzNote: (p, z, n) =>
    `Heures pour ${p}, dans le fuseau ${z}${n ? ` (${n})` : ''} ; les mois et l’année commencent à minuit, heure locale. `,
  utcNote: 'Heures en UTC (temps universel coordonné). ',
  changeNote: 'Changez de lieu ci-dessus pour les voir dans un autre fuseau.',
  eventsIn: (y) => `Événements de ${y}`,
  show: 'Afficher',
  working: 'calcul en cours…',
  download: (n) =>
    n === 1 ? 'Télécharger cet événement en fichier d’agenda (.ics)' : `Télécharger ces ${n} événements en fichier d’agenda (.ics)`,
  downloadYear: 'Télécharger l’année en fichier d’agenda (.ics)',
  showing: (n, t) => `${n} ${n <= 1 ? 'événement affiché' : 'événements affichés'} sur ${t}.`,
  finding: 'Recherche des conjonctions et des lieux d’où chaque éclipse est visible…',
  fileNote:
    'Le fichier fonctionne avec Google Agenda, Calendrier d’Apple et Outlook ; chaque événement garde son identifiant, donc un nouvel import le met à jour au lieu de créer un doublon.',
  monthHeading: (m, y) => `${cap(m)} ${y}`,
  add: 'Ajouter à l’agenda',
  addAria: (t, d) => `Ajouter à l’agenda : ${t}, ${d}`,
  empty: 'Rien à afficher : cochez au moins un type d’événement ci-dessus.',
  inEnglish: ' (en anglais)',
  fromSolarNone: (p) => `Non visible depuis ${p}.`,
  fromSolar: (p, k, pct, part) =>
    `Depuis ${p} : ${k ? `${{ total: 'totale', annular: 'annulaire', hybrid: 'hybride' }[k]}, ` : ''}jusqu’à ${pct} du Soleil caché${part ? ', avec le Soleil sous l’horizon pendant une partie de l’éclipse' : ''}.`,
  fromLunarNone: (p) => `Non visible depuis ${p} : la Lune est sous l’horizon.`,
  fromLunar: (p, all) => `Depuis ${p} : la Lune est levée pendant ${all ? 'toute l’éclipse' : 'une partie de l’éclipse'}.`,
  howHeading: 'Comment les dates sont calculées',
  how1: 'Chaque date et chaque heure sont calculées, pas recopiées : les phases de la Lune, les éclipses, les solstices et équinoxes, les points de l’orbite terrestre le plus proche et le plus éloigné du Soleil, les oppositions, les élongations et les demi-tours des planètes viennent de la bibliothèque astronomy-engine, qui concorde à une ou deux minutes près avec l’Observatoire naval des États-Unis et les tables d’éclipses de la NASA. Les maximums des étoiles filantes viennent de la longitude solaire que l’Organisation internationale des météores donne pour chaque essaim : un maximum peut donc arriver quelques heures plus tôt ou plus tard selon l’année.',
  how2: (a, km, pair, moon, glare) =>
    `Les noms des pleines lunes suivent le ${a('/full-moons', 'calendrier des pleines lunes')} du site : une super lune est une pleine lune à moins de ${km} km, et la deuxième pleine lune d’un même mois est une Lune bleue. Les conjonctions suivent les mêmes limites que le ${a('/planet-conjunctions', 'calendrier des conjonctions')} : deux planètes à moins de ${pair}°, ou la Lune à moins de ${moon}° d’une planète, et au moins ${glare}° du Soleil pour ne pas être noyées dans son éclat.`,
  how3: (a) =>
    `Pour savoir quoi chercher ce mois-ci depuis chez vous, voyez le ${a('/night-sky', 'ciel du mois')} ; jour après jour, le ${a('/moon-calendar', 'calendrier lunaire')}. Chaque éclipse a sa page avec les heures locales, dans la liste des ${a('/eclipses', 'éclipses')}, et chaque essaim ses heures d’observation sur ${a('/meteor-showers', 'étoiles filantes')}. Les solstices et la durée du jour sont sur ${a('/seasons', 'solstices et équinoxes')}, et les boucles des planètes sur ${a('/retrograde', 'dates de rétrogradation')}.`,
  fileName: (y) => `Calendrier astronomique ${y}`,
  words: frWords,
};

export const ASTRO_CALENDAR_MESSAGES: Record<Locale, AstroCalendarMessages> = { en, es, pt, de, fr };
