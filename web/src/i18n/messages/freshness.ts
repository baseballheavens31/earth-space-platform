/** Words for the "updated … ago, source …" line on translated pages (English uses components/DataFreshness). */
import type { Locale } from '../locales';

export interface FreshnessMessages {
  /** Time since, from whole minutes (0 = under a minute). */
  ago: (minutes: number) => string;
  /** Age of our copy in plain words, for the "later than planned" note. */
  age: (minutes: number) => string;
  updated: (ago: string) => string;
  source: (name: string) => string;
  late: (age: string) => string;
  refresh: string;
  refreshing: string;
}

const span = (m: number) => (m < 120 ? { n: m, u: 'min' as const } : m < 2880 ? { n: Math.round(m / 60), u: 'h' as const } : { n: Math.round(m / 1440), u: 'd' as const });
const hrs = (m: number) => Math.floor(m / 60);

type T = Exclude<Locale, 'en'>;
export const FRESHNESS_MESSAGES: Record<T, FreshnessMessages> = {
  es: {
    ago: (m) => (m < 1 ? 'hace un momento' : m < 60 ? `hace ${m} min` : hrs(m) < 48 ? `hace ${hrs(m)} h` : `hace ${Math.floor(hrs(m) / 24)} días`),
    age: (m) => {
      const a = span(m);
      return a.u === 'min' ? `${a.n} min` : a.u === 'h' ? `${a.n} horas` : `${a.n} días`;
    },
    updated: (a) => `Actualizado ${a}`,
    source: (n) => `Fuente: ${n}`,
    late: (a) => `Nuestra copia tiene ${a}, más de lo previsto; puede que la fuente tenga datos más recientes`,
    refresh: 'Actualizar',
    refreshing: 'Actualizando',
  },
  pt: {
    ago: (m) => (m < 1 ? 'agora há pouco' : m < 60 ? `há ${m} min` : hrs(m) < 48 ? `há ${hrs(m)} h` : `há ${Math.floor(hrs(m) / 24)} dias`),
    age: (m) => {
      const a = span(m);
      return a.u === 'min' ? `${a.n} min` : a.u === 'h' ? `${a.n} horas` : `${a.n} dias`;
    },
    updated: (a) => `Atualizado ${a}`,
    source: (n) => `Fonte: ${n}`,
    late: (a) => `A nossa cópia tem ${a}, mais do que o previsto; a fonte pode ter dados mais novos`,
    refresh: 'Atualizar',
    refreshing: 'Atualizando',
  },
  de: {
    ago: (m) => (m < 1 ? 'gerade eben' : m < 60 ? `vor ${m} Min.` : hrs(m) < 48 ? `vor ${hrs(m)} Std.` : `vor ${Math.floor(hrs(m) / 24)} Tagen`),
    age: (m) => {
      const a = span(m);
      return a.u === 'min' ? `${a.n} Min.` : a.u === 'h' ? `${a.n} Stunden` : `${a.n} Tage`;
    },
    updated: (a) => `Aktualisiert ${a}`,
    source: (n) => `Quelle: ${n}`,
    late: (a) => `Unsere Kopie ist ${a} alt, älter als geplant; die Quelle hat vielleicht neuere Daten`,
    refresh: 'Aktualisieren',
    refreshing: 'Wird aktualisiert',
  },
  fr: {
    ago: (m) => (m < 1 ? 'à l’instant' : m < 60 ? `il y a ${m} min` : hrs(m) < 48 ? `il y a ${hrs(m)} h` : `il y a ${Math.floor(hrs(m) / 24)} jours`),
    age: (m) => {
      const a = span(m);
      return a.u === 'min' ? `${a.n} min` : a.u === 'h' ? `${a.n} heures` : `${a.n} jours`;
    },
    updated: (a) => `Mis à jour ${a}`,
    source: (n) => `Source : ${n}`,
    late: (a) => `Notre copie date de ${a}, plus que prévu ; la source a peut-être des données plus récentes`,
    refresh: 'Actualiser',
    refreshing: 'Actualisation',
  },
};
