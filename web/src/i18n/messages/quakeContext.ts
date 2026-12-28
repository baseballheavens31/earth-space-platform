/** "Is today normal / where / near you" block on the earthquake pages, in five languages. */
import type { Locale } from '../locales';
import type { DayVerdict } from '../../lib/quakeContext';

export interface QuakeContextMessages {
  normalHeading: string;
  today: (n: number, avg: string) => string;
  verdict: Record<DayVerdict, string>;
  regionsHeading: string;
  regionLine: (count: number, max: string) => string;
  nearHeading: (place: string) => string;
  nearNone: (km: string) => string;
  nearLine: (mag: string, km: string, when: string) => string;
  nearNote: string;
  loading: string;
  credit: string;
}

const en: QuakeContextMessages = {
  normalHeading: 'Is today normal?',
  today: (n, avg) =>
    `${n} earthquake${n === 1 ? '' : 's'} of magnitude 4.5 or more in the past 24 hours, against an average of ${avg} a day over the past 30 days.`,
  verdict: {
    quiet: 'A quieter day than usual.',
    normal: 'A normal day: earthquakes of this size happen somewhere every few hours.',
    busy: 'A busier day than usual, often because of a large earthquake and its aftershocks.',
  },
  regionsHeading: 'Where the shaking was this month',
  regionLine: (c, max) => `${c} earthquake${c === 1 ? '' : 's'}, largest M${max}`,
  nearHeading: (p) => `Near ${p}`,
  nearNone: (km) => `No earthquakes of magnitude 4.5 or more within ${km} in the past 30 days.`,
  nearLine: (m, km, w) => `M${m}, ${km} away, ${w}`,
  nearNote: 'Earthquakes of magnitude 4.5 or more within 1,000 km in the past 30 days, nearest first.',
  loading: 'Loading the past 30 days…',
  credit: 'Data: USGS Earthquake Hazards Program, magnitude 4.5 and above worldwide.',
};

const es: QuakeContextMessages = {
  normalHeading: '¿Es un día normal?',
  today: (n, avg) =>
    `${n} terremoto${n === 1 ? '' : 's'} de magnitud 4,5 o más en las últimas 24 horas, frente a una media de ${avg} al día en los últimos 30 días.`,
  verdict: {
    quiet: 'Un día más tranquilo de lo habitual.',
    normal: 'Un día normal: terremotos de este tamaño ocurren en algún lugar cada pocas horas.',
    busy: 'Un día más activo de lo habitual, a menudo por un gran terremoto y sus réplicas.',
  },
  regionsHeading: 'Dónde tembló este mes',
  regionLine: (c, max) => `${c} terremoto${c === 1 ? '' : 's'}, el mayor de M${max}`,
  nearHeading: (p) => `Cerca de ${p}`,
  nearNone: (km) => `Ningún terremoto de magnitud 4,5 o más a menos de ${km} en los últimos 30 días.`,
  nearLine: (m, km, w) => `M${m}, a ${km}, ${w}`,
  nearNote: 'Terremotos de magnitud 4,5 o más a menos de 1.000 km en los últimos 30 días, del más cercano al más lejano.',
  loading: 'Cargando los últimos 30 días…',
  credit: 'Datos: Programa de Riesgos Sísmicos del USGS, magnitud 4,5 o más en todo el mundo.',
};

const pt: QuakeContextMessages = {
  normalHeading: 'Hoje é um dia normal?',
  today: (n, avg) =>
    `${n} terremoto${n === 1 ? '' : 's'} de magnitude 4,5 ou mais nas últimas 24 horas, contra uma média de ${avg} por dia nos últimos 30 dias.`,
  verdict: {
    quiet: 'Um dia mais calmo que o normal.',
    normal: 'Um dia normal: terremotos deste tamanho acontecem em algum lugar a cada poucas horas.',
    busy: 'Um dia mais agitado que o normal, muitas vezes por causa de um grande terremoto e suas réplicas.',
  },
  regionsHeading: 'Onde a terra tremeu neste mês',
  regionLine: (c, max) => `${c} terremoto${c === 1 ? '' : 's'}, o maior de M${max}`,
  nearHeading: (p) => `Perto de ${p}`,
  nearNone: (km) => `Nenhum terremoto de magnitude 4,5 ou mais a menos de ${km} nos últimos 30 dias.`,
  nearLine: (m, km, w) => `M${m}, a ${km}, ${w}`,
  nearNote: 'Terremotos de magnitude 4,5 ou mais a menos de 1.000 km nos últimos 30 dias, do mais perto ao mais longe.',
  loading: 'Carregando os últimos 30 dias…',
  credit: 'Dados: Programa de Riscos Sísmicos do USGS, magnitude 4,5 ou mais no mundo todo.',
};

const de: QuakeContextMessages = {
  normalHeading: 'Ist heute ein normaler Tag?',
  today: (n, avg) =>
    `${n} Erdbeben der Stärke 4,5 oder mehr in den letzten 24 Stunden, gegenüber durchschnittlich ${avg} pro Tag in den letzten 30 Tagen.`,
  verdict: {
    quiet: 'Ein ruhigerer Tag als üblich.',
    normal: 'Ein normaler Tag: Erdbeben dieser Stärke gibt es irgendwo alle paar Stunden.',
    busy: 'Ein unruhigerer Tag als üblich, oft wegen eines starken Bebens und seiner Nachbeben.',
  },
  regionsHeading: 'Wo es diesen Monat bebte',
  regionLine: (c, max) => `${c} Erdbeben, das stärkste M${max}`,
  nearHeading: (p) => `In der Nähe von ${p}`,
  nearNone: (km) => `Kein Erdbeben der Stärke 4,5 oder mehr im Umkreis von ${km} in den letzten 30 Tagen.`,
  nearLine: (m, km, w) => `M${m}, ${km} entfernt, ${w}`,
  nearNote: 'Erdbeben der Stärke 4,5 oder mehr im Umkreis von 1.000 km in den letzten 30 Tagen, das nächste zuerst.',
  loading: 'Die letzten 30 Tage werden geladen…',
  credit: 'Daten: Erdbebenprogramm des USGS, Stärke 4,5 und mehr weltweit.',
};

const fr: QuakeContextMessages = {
  normalHeading: 'Une journée normale ?',
  today: (n, avg) =>
    `${n} séisme${n === 1 ? '' : 's'} de magnitude 4,5 ou plus ces dernières 24 heures, contre une moyenne de ${avg} par jour sur les 30 derniers jours.`,
  verdict: {
    quiet: 'Une journée plus calme que d’habitude.',
    normal: 'Une journée normale : des séismes de cette taille se produisent quelque part toutes les quelques heures.',
    busy: 'Une journée plus agitée que d’habitude, souvent à cause d’un fort séisme et de ses répliques.',
  },
  regionsHeading: 'Où la terre a tremblé ce mois-ci',
  regionLine: (c, max) => `${c} séisme${c === 1 ? '' : 's'}, le plus fort de M${max}`,
  nearHeading: (p) => `Près de ${p}`,
  nearNone: (km) => `Aucun séisme de magnitude 4,5 ou plus à moins de ${km} ces 30 derniers jours.`,
  nearLine: (m, km, w) => `M${m}, à ${km}, ${w}`,
  nearNote: 'Séismes de magnitude 4,5 ou plus à moins de 1 000 km ces 30 derniers jours, du plus proche au plus lointain.',
  loading: 'Chargement des 30 derniers jours…',
  credit: 'Données : programme sismique de l’USGS, magnitude 4,5 et plus dans le monde.',
};

export const QUAKE_CONTEXT_MESSAGES: Record<Locale, QuakeContextMessages> = { en, es, pt, de, fr };
