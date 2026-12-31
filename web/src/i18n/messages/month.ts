/**
 * The month on Earth and in the sky (/month/2027-02 and its twins): page text and the wording of each sky event.
 * Sky events arrive with their facts (MonthEventInfo), so each language builds its own sentence.
 */
import type { MonthEventInfo } from '@esi/core/month';
import type { Locale } from '../locales';
import { showerName } from './meteors';

type Planet = 'Mercury' | 'Venus' | 'Mars' | 'Jupiter' | 'Saturn' | 'Uranus' | 'Neptune';
type Status = 'past' | 'current' | 'future';
type Season = Extract<MonthEventInfo, { kind: 'season' }>['season'];

export interface MonthMessages {
  /** Where the month pages live: /month, /es/mes … */
  base: string;
  home: string;
  crumb: string;
  /** Search title, at most 65 characters. `label` is "February 2027" in the page's language. */
  title: (label: string) => string;
  description: (label: string) => string;
  heading: (label: string) => string;
  lede: (label: string, status: Status) => string;
  skyHeading: string;
  noHighlights: string;
  phasesHeading: string;
  utcNote: string;
  nightSkyLink: string;
  earthHeading: string;
  earthLater: (label: string) => string;
  quakesHeading: string;
  quakesLoading: string;
  quakesUnavailable: string;
  noQuakes: (label: string, status: Status) => string;
  quakeCount: (n: number, m7: number, status: Status) => string;
  tempHeading: string;
  tempLoading: string;
  tempUnavailable: string;
  /** `month` is the month name alone ("February"), `value` is "+1.31 °C". */
  temp: (label: string, value: string, month: string, rank: number, of: number) => string;
  tempLink: string;
  tempPending: string;
  tempSoFar: string;
  otherMonths: string;
  sources: string;
  inEnglish: string;
  planets: Record<Planet, string>;
  quarters: Record<'new' | 'first' | 'full' | 'last', string>;
  /** Title and detail of a sky event; return null to keep the English words (English only). */
  event: (
    info: MonthEventInfo,
    pct: (f: number) => string,
    num: (n: number, d: number) => string,
  ) => { title: string; detail: string } | null;
}

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

const en: MonthMessages = {
  base: '/month',
  home: 'Home',
  crumb: 'Month by month',
  title: (l) => `${l} night sky: Moon, meteors, planets and quakes`,
  description: (l) =>
    `Moon phases, meteor showers, eclipses and planets in ${l}, with the month’s strongest earthquakes and how warm the world was, on one page.`,
  heading: (l) => `${l} on Earth and in the sky`,
  lede: (l, s) =>
    s === 'future'
      ? `What to look out for in ${l}: the Moon’s phases, meteor showers, eclipses and planets. The Earth half fills in once the month starts.`
      : s === 'current'
        ? `${l} so far: the sky events of the month, the strongest earthquakes until now, and how warm the world is running.`
        : `Looking back at ${l}: what happened in the sky, the strongest earthquakes, and how warm the world was.`,
  skyHeading: 'In the sky',
  noHighlights: 'No eclipses, major meteor showers, solstices or planet oppositions this month.',
  phasesHeading: 'The Moon’s phases',
  utcNote: 'Times in UTC. For which planets are up and when the Moon passes them from where you are, see',
  nightSkyLink: 'the night sky this month',
  earthHeading: 'On Earth',
  earthLater: (l) => `This part fills in once ${l} begins: the strongest earthquakes and the month’s global temperature.`,
  quakesHeading: 'Strongest earthquakes',
  quakesLoading: 'Loading earthquakes…',
  quakesUnavailable: 'Earthquakes are unavailable',
  noQuakes: (l, s) => `No earthquakes of magnitude 6 or more ${s === 'current' ? 'so far this month' : `in ${l}`}.`,
  quakeCount: (n, m7, s) =>
    `${n} earthquake${n === 1 ? '' : 's'} of magnitude 6 or more${m7 ? `, ${m7} of them 7 or more` : ''}${s === 'current' ? ' so far' : ''}. The world averages about 12 to 13 a month.`,
  tempHeading: 'Global temperature',
  tempLoading: 'Loading the temperature record…',
  tempUnavailable: 'The temperature record is unavailable',
  temp: (l, v, m, rank, of) => {
    const ord = (n: number) => {
      const s = n % 100 >= 11 && n % 100 <= 13 ? 'th' : (['th', 'st', 'nd', 'rd'][n % 10] ?? 'th');
      return `${n}${n % 10 > 3 ? 'th' : s}`;
    };
    return `${l} was ${v} compared with the late 1800s, ${rank === 1 ? `the warmest ${m} on record` : `the ${ord(rank)} warmest ${m}`} in ${of} years of NOAA’s record.`;
  },
  tempLink: 'The full record',
  tempPending: 'NOAA publishes each month’s global temperature around the middle of the next month; it will appear here then.',
  tempSoFar: 'The record so far',
  otherMonths: 'Other months',
  sources:
    'Sky events calculated with astronomy-engine. Earthquakes: USGS ComCat, magnitude 6 and above. Temperature: NOAA NCEI global land and ocean record, compared with its 1850–1900 average.',
  inEnglish: '',
  planets: { Mercury: 'Mercury', Venus: 'Venus', Mars: 'Mars', Jupiter: 'Jupiter', Saturn: 'Saturn', Uranus: 'Uranus', Neptune: 'Neptune' },
  quarters: { new: 'New Moon', first: 'First quarter Moon', full: 'Full Moon', last: 'Last quarter Moon' },
  event: () => null,
};

const ES_KIND: Record<string, string> = {
  partial: 'parcial',
  annular: 'anular',
  total: 'total',
  hybrid: 'híbrido',
  penumbral: 'penumbral',
};
const es: MonthMessages = {
  base: '/es/mes',
  home: 'Inicio',
  crumb: 'Mes a mes',
  title: (l) => `Cielo de ${l}: Luna, meteoros y terremotos`,
  description: (l) =>
    `Fases de la Luna, lluvias de estrellas, eclipses y planetas en ${l}, con los terremotos más fuertes del mes y la temperatura del planeta.`,
  heading: (l) => `${cap(l)} en la Tierra y en el cielo`,
  lede: (l, s) =>
    s === 'future'
      ? `Qué ver en ${l}: las fases de la Luna, las lluvias de estrellas, los eclipses y los planetas. La parte de la Tierra se completa cuando empiece el mes.`
      : s === 'current'
        ? `${cap(l)} hasta hoy: lo que pasa en el cielo este mes, los terremotos más fuertes hasta ahora y cómo va la temperatura del planeta.`
        : `Repaso de ${l}: lo que pasó en el cielo, los terremotos más fuertes y la temperatura del planeta.`,
  skyHeading: 'En el cielo',
  noHighlights: 'Este mes no hay eclipses, grandes lluvias de estrellas, solsticios ni planetas en oposición.',
  phasesHeading: 'Las fases de la Luna',
  utcNote: 'Horas en UTC. Para ver qué planetas están en el cielo y cuándo pasa la Luna cerca de ellos desde donde estás, consulta',
  nightSkyLink: 'el cielo de este mes',
  earthHeading: 'En la Tierra',
  earthLater: (l) => `Esta parte se completa cuando empiece ${l}: los terremotos más fuertes y la temperatura global del mes.`,
  quakesHeading: 'Los terremotos más fuertes',
  quakesLoading: 'Cargando terremotos…',
  quakesUnavailable: 'Los terremotos no están disponibles',
  noQuakes: (l, s) => `Ningún terremoto de magnitud 6 o más ${s === 'current' ? 'por ahora este mes' : `en ${l}`}.`,
  quakeCount: (n, m7, s) =>
    `${n} ${n === 1 ? 'terremoto' : 'terremotos'} de magnitud 6 o más${m7 ? `, ${m7} de ellos de 7 o más` : ''}${s === 'current' ? ' hasta ahora' : ''}. En el mundo hay unos 12 o 13 al mes.`,
  tempHeading: 'Temperatura global',
  tempLoading: 'Cargando el registro de temperatura…',
  tempUnavailable: 'El registro de temperatura no está disponible',
  temp: (l, v, m, rank, of) =>
    `La temperatura de ${l} fue de ${v} respecto a finales del siglo XIX: ${rank === 1 ? `el ${m} más cálido registrado` : `el ${rank}.º ${m} más cálido`} en ${of} años de registros de la NOAA.`,
  tempLink: 'El registro completo',
  tempPending: 'La NOAA publica la temperatura global de cada mes hacia mediados del mes siguiente; aparecerá aquí entonces.',
  tempSoFar: 'El registro hasta ahora',
  otherMonths: 'Otros meses',
  sources:
    'Eventos del cielo calculados con astronomy-engine. Terremotos: catálogo ComCat del USGS, magnitud 6 o más. Temperatura: registro global de tierra y océano de NOAA NCEI, comparado con su media de 1850 a 1900.',
  inEnglish: ' (en inglés)',
  planets: {
    Mercury: 'Mercurio',
    Venus: 'Venus',
    Mars: 'Marte',
    Jupiter: 'Júpiter',
    Saturn: 'Saturno',
    Uranus: 'Urano',
    Neptune: 'Neptuno',
  },
  quarters: { new: 'Luna nueva', first: 'Cuarto creciente', full: 'Luna llena', last: 'Cuarto menguante' },
  event: (i, pct) => {
    const p = es.planets;
    switch (i.kind) {
      case 'quarter':
        if (i.quarter === 'full' && i.km) return { title: es.quarters.full, detail: `${i.closest ? `La luna llena más cercana de ${i.year} (una «superluna»): ` : ''}${(i.km ?? 0).toLocaleString('es-ES')} km de la Tierra.` }; return { title: es.quarters[i.quarter], detail: i.quarter === 'new' ? 'Las noches más oscuras del mes.' : '' };
      case 'moon-near':
        return { title: `La Luna cerca de ${p[i.planet]}`, detail: '' };
      case 'meteors':
        return {
          title: `Máximo de las ${showerName(i.shower, 'es')}`,
          detail: `Luz de la Luna: ${{ little: 'molesta poco', some: 'molesta algo', strong: 'molesta mucho' }[i.moonInterference]} (iluminada al ${pct(i.moonPercent / 100)}).`,
        };
      case 'opposition':
        return { title: `${p[i.planet]} en oposición`, detail: 'Opuesto al Sol: visible toda la noche y en su máximo brillo del año.' };
      case 'elongation':
        return {
          title: `${p[i.planet]} en su máxima elongación ${i.side === 'evening' ? 'vespertina' : 'matutina'}`,
          detail: `A ${i.degrees}° del Sol: se ve mejor ${i.side === 'evening' ? 'después del atardecer' : 'antes del amanecer'}.`,
        };
      case 'solar-eclipse':
      case 'lunar-eclipse':
        return {
          title: `Eclipse ${i.kind === 'solar-eclipse' ? 'solar' : 'lunar'} ${ES_KIND[i.eclipseKind] ?? i.eclipseKind}`,
          detail: '',
        };
      case 'season':
        return {
          title: {
            'march-equinox': 'Equinoccio de marzo',
            'june-solstice': 'Solsticio de junio: el día más largo en el hemisferio norte y el más corto en el sur',
            'september-equinox': 'Equinoccio de septiembre',
            'december-solstice': 'Solsticio de diciembre: el día más corto en el hemisferio norte y el más largo en el sur',
            perihelion: 'La Tierra en su punto más cercano al Sol (perihelio)',
            aphelion: 'La Tierra en su punto más lejano del Sol (afelio)',
          }[i.season as Season],
          detail: i.km ? `${i.km.toLocaleString('es-ES')} km.` : '',
        };
    }
  },
};

const PT_KIND: Record<string, string> = {
  partial: 'parcial',
  annular: 'anular',
  total: 'total',
  hybrid: 'híbrido',
  penumbral: 'penumbral',
};
const pt: MonthMessages = {
  base: '/pt/mes',
  home: 'Início',
  crumb: 'Mês a mês',
  title: (l) => `Céu de ${l}: Lua, meteoros e terremotos`,
  description: (l) =>
    `Fases da Lua, chuvas de meteoros, eclipses e planetas em ${l}, com os terremotos mais fortes do mês e a temperatura do planeta.`,
  heading: (l) => `${cap(l)} na Terra e no céu`,
  lede: (l, s) =>
    s === 'future'
      ? `O que observar em ${l}: as fases da Lua, as chuvas de meteoros, os eclipses e os planetas. A parte da Terra é preenchida quando o mês começar.`
      : s === 'current'
        ? `${cap(l)} até agora: o que acontece no céu neste mês, os terremotos mais fortes até hoje e como está a temperatura do planeta.`
        : `Um olhar sobre ${l}: o que aconteceu no céu, os terremotos mais fortes e a temperatura do planeta.`,
  skyHeading: 'No céu',
  noHighlights: 'Neste mês não há eclipses, grandes chuvas de meteoros, solstícios nem planetas em oposição.',
  phasesHeading: 'As fases da Lua',
  utcNote: 'Horários em UTC. Para saber quais planetas estão no céu e quando a Lua passa perto deles onde você está, veja',
  nightSkyLink: 'o céu deste mês',
  earthHeading: 'Na Terra',
  earthLater: (l) => `Esta parte é preenchida quando ${l} começar: os terremotos mais fortes e a temperatura global do mês.`,
  quakesHeading: 'Os terremotos mais fortes',
  quakesLoading: 'Carregando terremotos…',
  quakesUnavailable: 'Os terremotos não estão disponíveis',
  noQuakes: (l, s) => `Nenhum terremoto de magnitude 6 ou mais ${s === 'current' ? 'até agora neste mês' : `em ${l}`}.`,
  quakeCount: (n, m7, s) =>
    `${n} ${n === 1 ? 'terremoto' : 'terremotos'} de magnitude 6 ou mais${m7 ? `, ${m7} deles de 7 ou mais` : ''}${s === 'current' ? ' até agora' : ''}. O mundo tem em média uns 12 ou 13 por mês.`,
  tempHeading: 'Temperatura global',
  tempLoading: 'Carregando o registro de temperatura…',
  tempUnavailable: 'O registro de temperatura não está disponível',
  temp: (l, v, m, rank, of) =>
    `A temperatura de ${l} foi de ${v} em relação ao fim do século XIX: ${rank === 1 ? `o ${m} mais quente já registrado` : `o ${rank}º ${m} mais quente`} em ${of} anos de registros da NOAA.`,
  tempLink: 'O registro completo',
  tempPending: 'A NOAA publica a temperatura global de cada mês por volta da metade do mês seguinte; ela aparecerá aqui então.',
  tempSoFar: 'O registro até agora',
  otherMonths: 'Outros meses',
  sources:
    'Eventos do céu calculados com astronomy-engine. Terremotos: catálogo ComCat do USGS, magnitude 6 ou mais. Temperatura: registro global de terra e oceano da NOAA NCEI, comparado com a média de 1850 a 1900.',
  inEnglish: ' (em inglês)',
  planets: {
    Mercury: 'Mercúrio',
    Venus: 'Vênus',
    Mars: 'Marte',
    Jupiter: 'Júpiter',
    Saturn: 'Saturno',
    Uranus: 'Urano',
    Neptune: 'Netuno',
  },
  quarters: { new: 'Lua nova', first: 'Quarto crescente', full: 'Lua cheia', last: 'Quarto minguante' },
  event: (i, pct) => {
    const p = pt.planets;
    switch (i.kind) {
      case 'quarter':
        if (i.quarter === 'full' && i.km) return { title: pt.quarters.full, detail: `${i.closest ? `A lua cheia mais próxima de ${i.year} (uma «superlua»): ` : ''}${(i.km ?? 0).toLocaleString('pt-BR')} km da Terra.` }; return { title: pt.quarters[i.quarter], detail: i.quarter === 'new' ? 'As noites mais escuras do mês.' : '' };
      case 'moon-near':
        return { title: `A Lua perto de ${p[i.planet]}`, detail: '' };
      case 'meteors':
        return {
          title: `Pico das ${showerName(i.shower, 'pt')}`,
          detail: `Luz da Lua: ${{ little: 'atrapalha pouco', some: 'atrapalha um pouco', strong: 'atrapalha muito' }[i.moonInterference]} (${pct(i.moonPercent / 100)} iluminada).`,
        };
      case 'opposition':
        return { title: `${p[i.planet]} em oposição`, detail: 'Oposto ao Sol: visível a noite toda e no brilho máximo do ano.' };
      case 'elongation':
        return {
          title: `${p[i.planet]} na máxima elongação ${i.side === 'evening' ? 'vespertina' : 'matutina'}`,
          detail: `A ${i.degrees}° do Sol: melhor visto ${i.side === 'evening' ? 'depois do pôr do sol' : 'antes do nascer do sol'}.`,
        };
      case 'solar-eclipse':
      case 'lunar-eclipse':
        return {
          title: `Eclipse ${i.kind === 'solar-eclipse' ? 'solar' : 'lunar'} ${PT_KIND[i.eclipseKind] ?? i.eclipseKind}`,
          detail: '',
        };
      case 'season':
        return {
          title: {
            'march-equinox': 'Equinócio de março',
            'june-solstice': 'Solstício de junho: o dia mais curto no Hemisfério Sul e o mais longo no Norte',
            'september-equinox': 'Equinócio de setembro',
            'december-solstice': 'Solstício de dezembro: o dia mais longo no Hemisfério Sul e o mais curto no Norte',
            perihelion: 'A Terra no ponto mais próximo do Sol (periélio)',
            aphelion: 'A Terra no ponto mais distante do Sol (afélio)',
          }[i.season as Season],
          detail: i.km ? `${i.km.toLocaleString('pt-BR')} km.` : '',
        };
    }
  },
};

const DE_SOLAR: Record<string, string> = {
  partial: 'Partielle',
  annular: 'Ringförmige',
  total: 'Totale',
  hybrid: 'Hybride',
  penumbral: 'Halbschatten-',
};
const de: MonthMessages = {
  base: '/de/monat',
  home: 'Startseite',
  crumb: 'Monat für Monat',
  title: (l) => `Himmel im ${l}: Mond, Sternschnuppen, Erdbeben`,
  description: (l) =>
    `Mondphasen, Sternschnuppen, Finsternisse und Planeten im ${l}, dazu die stärksten Erdbeben des Monats und wie warm die Welt war.`,
  heading: (l) => `${l} auf der Erde und am Himmel`,
  lede: (l, s) =>
    s === 'future'
      ? `Was es im ${l} zu sehen gibt: Mondphasen, Sternschnuppen, Finsternisse und Planeten. Der Teil über die Erde füllt sich, sobald der Monat beginnt.`
      : s === 'current'
        ? `Der ${l} bisher: die Ereignisse am Himmel, die stärksten Erdbeben bis jetzt und wie warm die Welt gerade ist.`
        : `Rückblick auf den ${l}: was am Himmel geschah, die stärksten Erdbeben und wie warm die Welt war.`,
  skyHeading: 'Am Himmel',
  noHighlights: 'In diesem Monat gibt es keine Finsternisse, großen Sternschnuppenströme, Sonnenwenden oder Planeten in Opposition.',
  phasesHeading: 'Die Mondphasen',
  utcNote: 'Zeiten in UTC. Welche Planeten bei Ihnen zu sehen sind und wann der Mond an ihnen vorbeizieht, zeigt',
  nightSkyLink: 'der Nachthimmel in diesem Monat',
  earthHeading: 'Auf der Erde',
  earthLater: (l) => `Dieser Teil füllt sich, sobald der ${l} beginnt: die stärksten Erdbeben und die globale Temperatur des Monats.`,
  quakesHeading: 'Die stärksten Erdbeben',
  quakesLoading: 'Erdbeben werden geladen…',
  quakesUnavailable: 'Erdbebendaten sind nicht verfügbar',
  noQuakes: (l, s) => `Kein Erdbeben der Stärke 6 oder mehr ${s === 'current' ? 'bisher in diesem Monat' : `im ${l}`}.`,
  quakeCount: (n, m7, s) =>
    `${n} Erdbeben der Stärke 6 oder mehr${m7 ? `, davon ${m7} der Stärke 7 oder mehr` : ''}${s === 'current' ? ' bisher' : ''}. Weltweit sind es im Schnitt etwa 12 bis 13 im Monat.`,
  tempHeading: 'Globale Temperatur',
  tempLoading: 'Temperaturdaten werden geladen…',
  tempUnavailable: 'Die Temperaturdaten sind nicht verfügbar',
  temp: (l, v, m, rank, of) =>
    `Der ${l} lag bei ${v} gegenüber dem späten 19. Jahrhundert: ${rank === 1 ? `der wärmste ${m} seit Beginn der Aufzeichnungen` : `der ${rank}.-wärmste ${m}`} in ${of} Jahren der NOAA-Messreihe.`,
  tempLink: 'Die ganze Messreihe',
  tempPending: 'Die NOAA veröffentlicht die globale Temperatur eines Monats etwa Mitte des Folgemonats; sie erscheint dann hier.',
  tempSoFar: 'Die Messreihe bisher',
  otherMonths: 'Andere Monate',
  sources:
    'Himmelsereignisse berechnet mit astronomy-engine. Erdbeben: USGS-Katalog ComCat, Stärke 6 und mehr. Temperatur: globale Land- und Meeresreihe der NOAA NCEI, verglichen mit ihrem Mittel von 1850 bis 1900.',
  inEnglish: ' (auf Englisch)',
  planets: { Mercury: 'Merkur', Venus: 'Venus', Mars: 'Mars', Jupiter: 'Jupiter', Saturn: 'Saturn', Uranus: 'Uranus', Neptune: 'Neptun' },
  quarters: { new: 'Neumond', first: 'Erstes Viertel', full: 'Vollmond', last: 'Letztes Viertel' },
  event: (i, pct) => {
    const p = de.planets;
    switch (i.kind) {
      case 'quarter':
        if (i.quarter === 'full' && i.km) return { title: de.quarters.full, detail: `${i.closest ? `Der erdnächste Vollmond ${i.year} (ein „Supermond“): ` : ''}${(i.km ?? 0).toLocaleString('de-DE')} km von der Erde.` }; return { title: de.quarters[i.quarter], detail: i.quarter === 'new' ? 'Die dunkelsten Nächte des Monats.' : '' };
      case 'moon-near':
        return { title: `Der Mond nahe ${p[i.planet]}`, detail: '' };
      case 'meteors':
        return {
          title: `Höhepunkt der ${showerName(i.shower, 'de')}`,
          detail: `Mondlicht: ${{ little: 'stört kaum', some: 'stört etwas', strong: 'stört stark' }[i.moonInterference]} (${pct(i.moonPercent / 100)} beleuchtet).`,
        };
      case 'opposition':
        return {
          title: `${p[i.planet]} in Opposition`,
          detail: 'Der Sonne gegenüber: die ganze Nacht zu sehen und so hell wie sonst nicht im Jahr.',
        };
      case 'elongation':
        return {
          title: `${p[i.planet]} in größter ${i.side === 'evening' ? 'östlicher' : 'westlicher'} Elongation`,
          detail: `${i.degrees}° von der Sonne entfernt: am besten ${i.side === 'evening' ? 'nach Sonnenuntergang' : 'vor Sonnenaufgang'} zu sehen.`,
        };
      case 'solar-eclipse':
        return { title: `${DE_SOLAR[i.eclipseKind] ?? ''} Sonnenfinsternis`.trim(), detail: '' };
      case 'lunar-eclipse':
        return {
          title: i.eclipseKind === 'penumbral' ? 'Halbschatten-Mondfinsternis' : `${DE_SOLAR[i.eclipseKind] ?? ''} Mondfinsternis`.trim(),
          detail: '',
        };
      case 'season':
        return {
          title: {
            'march-equinox': 'Tagundnachtgleiche im März',
            'june-solstice': 'Sonnenwende im Juni: der längste Tag auf der Nordhalbkugel, der kürzeste im Süden',
            'september-equinox': 'Tagundnachtgleiche im September',
            'december-solstice': 'Sonnenwende im Dezember: der kürzeste Tag auf der Nordhalbkugel, der längste im Süden',
            perihelion: 'Die Erde im sonnennächsten Punkt (Perihel)',
            aphelion: 'Die Erde im sonnenfernsten Punkt (Aphel)',
          }[i.season as Season],
          detail: i.km ? `${i.km.toLocaleString('de-DE')} km.` : '',
        };
    }
  },
};

const FR_KIND: Record<string, string> = {
  partial: 'partielle',
  annular: 'annulaire',
  total: 'totale',
  hybrid: 'hybride',
  penumbral: 'pénombrale',
};
const fr: MonthMessages = {
  base: '/fr/mois',
  home: 'Accueil',
  crumb: 'Mois par mois',
  title: (l) => `Ciel ${/^[aeiouéâ]/i.test(l) ? 'd’' : 'de '}${l} : Lune, étoiles filantes, séismes`,
  description: (l) =>
    `Phases de la Lune, étoiles filantes, éclipses et planètes en ${l}, avec les plus forts séismes du mois et la température de la planète.`,
  heading: (l) => `${cap(l)} sur Terre et dans le ciel`,
  lede: (l, s) =>
    s === 'future'
      ? `À voir en ${l} : les phases de la Lune, les étoiles filantes, les éclipses et les planètes. La partie Terre se remplit au début du mois.`
      : s === 'current'
        ? `${cap(l)} jusqu’ici : les événements du ciel ce mois-ci, les plus forts séismes à ce jour et la température de la planète.`
        : `Retour sur ${l} : ce qui s’est passé dans le ciel, les plus forts séismes et la température de la planète.`,
  skyHeading: 'Dans le ciel',
  noHighlights: 'Ce mois-ci, pas d’éclipse, de grande pluie d’étoiles filantes, de solstice ni de planète à l’opposition.',
  phasesHeading: 'Les phases de la Lune',
  utcNote: 'Heures en UTC. Pour savoir quelles planètes sont visibles et quand la Lune passe près d’elles depuis chez vous, voir',
  nightSkyLink: 'le ciel du mois',
  earthHeading: 'Sur Terre',
  earthLater: (l) => `Cette partie se remplira dès le début de ${l} : les plus forts séismes et la température mondiale du mois.`,
  quakesHeading: 'Les plus forts séismes',
  quakesLoading: 'Chargement des séismes…',
  quakesUnavailable: 'Les séismes ne sont pas disponibles',
  noQuakes: (l, s) => `Aucun séisme de magnitude 6 ou plus ${s === 'current' ? 'pour l’instant ce mois-ci' : `en ${l}`}.`,
  quakeCount: (n, m7, s) =>
    `${n} ${n === 1 ? 'séisme' : 'séismes'} de magnitude 6 ou plus${m7 ? `, dont ${m7} de 7 ou plus` : ''}${s === 'current' ? ' pour l’instant' : ''}. Le monde en compte en moyenne 12 à 13 par mois.`,
  tempHeading: 'Température mondiale',
  tempLoading: 'Chargement des relevés de température…',
  tempUnavailable: 'Les relevés de température ne sont pas disponibles',
  temp: (l, v, m, rank, of) =>
    `La température de ${l} a été de ${v} par rapport à la fin du XIXe siècle : ${rank === 1 ? `le mois de ${m} le plus chaud jamais relevé` : `le ${rank}e mois de ${m} le plus chaud`} en ${of} ans de relevés de la NOAA.`,
  tempLink: 'Tous les relevés',
  tempPending: 'La NOAA publie la température mondiale de chaque mois vers le milieu du mois suivant ; elle apparaîtra ici à ce moment-là.',
  tempSoFar: 'Les relevés à ce jour',
  otherMonths: 'Autres mois',
  sources:
    'Événements du ciel calculés avec astronomy-engine. Séismes : catalogue ComCat de l’USGS, magnitude 6 et plus. Température : relevé mondial terre et océan de la NOAA NCEI, comparé à sa moyenne de 1850 à 1900.',
  inEnglish: ' (en anglais)',
  planets: {
    Mercury: 'Mercure',
    Venus: 'Vénus',
    Mars: 'Mars',
    Jupiter: 'Jupiter',
    Saturn: 'Saturne',
    Uranus: 'Uranus',
    Neptune: 'Neptune',
  },
  quarters: { new: 'Nouvelle lune', first: 'Premier quartier', full: 'Pleine lune', last: 'Dernier quartier' },
  event: (i, pct) => {
    const p = fr.planets;
    switch (i.kind) {
      case 'quarter':
        if (i.quarter === 'full' && i.km) return { title: fr.quarters.full, detail: `${i.closest ? `La pleine lune la plus proche de ${i.year} (une « super lune ») : ` : ''}${(i.km ?? 0).toLocaleString('fr-FR')} km de la Terre.` }; return { title: fr.quarters[i.quarter], detail: i.quarter === 'new' ? 'Les nuits les plus sombres du mois.' : '' };
      case 'moon-near':
        return { title: `La Lune près de ${p[i.planet]}`, detail: '' };
      case 'meteors':
        return {
          title: `Maximum des ${showerName(i.shower, 'fr')}`,
          detail: `Clair de Lune : ${{ little: 'peu gênant', some: 'assez gênant', strong: 'très gênant' }[i.moonInterference]} (Lune éclairée à ${pct(i.moonPercent / 100)}).`,
        };
      case 'opposition':
        return {
          title: `${p[i.planet]} à l’opposition`,
          detail: 'À l’opposé du Soleil : visible toute la nuit et au plus brillant de l’année.',
        };
      case 'elongation':
        return {
          title: `${p[i.planet]} à sa plus grande élongation ${i.side === 'evening' ? 'du soir' : 'du matin'}`,
          detail: `À ${i.degrees}° du Soleil : à observer ${i.side === 'evening' ? 'après le coucher du Soleil' : 'avant le lever du Soleil'}.`,
        };
      case 'solar-eclipse':
      case 'lunar-eclipse':
        return {
          title: `Éclipse ${i.kind === 'solar-eclipse' ? 'solaire' : 'lunaire'} ${FR_KIND[i.eclipseKind] ?? i.eclipseKind}`,
          detail: '',
        };
      case 'season':
        return {
          title: {
            'march-equinox': 'Équinoxe de mars',
            'june-solstice': 'Solstice de juin : le jour le plus long dans l’hémisphère Nord, le plus court dans le Sud',
            'september-equinox': 'Équinoxe de septembre',
            'december-solstice': 'Solstice de décembre : le jour le plus court dans l’hémisphère Nord, le plus long dans le Sud',
            perihelion: 'La Terre au plus près du Soleil (périhélie)',
            aphelion: 'La Terre au plus loin du Soleil (aphélie)',
          }[i.season as Season],
          detail: i.km ? `${i.km.toLocaleString('fr-FR')} km.` : '',
        };
    }
  },
};

export const MONTH_MESSAGES: Record<Locale, MonthMessages> = { en, es, pt, de, fr };
