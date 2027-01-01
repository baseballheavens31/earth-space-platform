/**
 * Words shared by the sky and space pages translated in batch t10 (sky tonight, star chart, stargazing, Sun path,
 * solar cycle, Starlink, space junk, spacecraft): planet names, compass directions, dates and times, small labels.
 * English keeps the exact words the English pages used before.
 */
import { LOCALES, type Locale } from '../locales';

export type Body = 'Moon' | 'Mercury' | 'Venus' | 'Mars' | 'Jupiter' | 'Saturn' | 'Uranus' | 'Neptune' | 'Sun';

export const BODY_NAMES: Record<Locale, Record<Body, string>> = {
  en: { Moon: 'Moon', Mercury: 'Mercury', Venus: 'Venus', Mars: 'Mars', Jupiter: 'Jupiter', Saturn: 'Saturn', Uranus: 'Uranus', Neptune: 'Neptune', Sun: 'Sun' },
  es: { Moon: 'Luna', Mercury: 'Mercurio', Venus: 'Venus', Mars: 'Marte', Jupiter: 'Júpiter', Saturn: 'Saturno', Uranus: 'Urano', Neptune: 'Neptuno', Sun: 'Sol' },
  pt: { Moon: 'Lua', Mercury: 'Mercúrio', Venus: 'Vênus', Mars: 'Marte', Jupiter: 'Júpiter', Saturn: 'Saturno', Uranus: 'Urano', Neptune: 'Netuno', Sun: 'Sol' },
  de: { Moon: 'Mond', Mercury: 'Merkur', Venus: 'Venus', Mars: 'Mars', Jupiter: 'Jupiter', Saturn: 'Saturn', Uranus: 'Uranus', Neptune: 'Neptun', Sun: 'Sonne' },
  fr: { Moon: 'Lune', Mercury: 'Mercure', Venus: 'Vénus', Mars: 'Mars', Jupiter: 'Jupiter', Saturn: 'Saturne', Uranus: 'Uranus', Neptune: 'Neptune', Sun: 'Soleil' },
};

/** A planet or the Moon by its English name; anything else (a star) is kept as it is. */
export const bodyName = (name: string, locale: Locale): string => BODY_NAMES[locale][name as Body] ?? name;

const index8 = (az: number) => Math.round((((az % 360) + 360) % 360) / 45) % 8;

/** The eight directions as words, north first. English matches compassPoint() in @esi/core/sky. */
const DIRS: Record<Locale, string[]> = {
  en: ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'],
  es: ['norte', 'noreste', 'este', 'sureste', 'sur', 'suroeste', 'oeste', 'noroeste'],
  pt: ['norte', 'nordeste', 'leste', 'sudeste', 'sul', 'sudoeste', 'oeste', 'noroeste'],
  de: ['Norden', 'Nordosten', 'Osten', 'Südosten', 'Süden', 'Südwesten', 'Westen', 'Nordwesten'],
  fr: ['nord', 'nord-est', 'est', 'sud-est', 'sud', 'sud-ouest', 'ouest', 'nord-ouest'],
};

/** "north-east" / "noreste" / "Nordosten": the direction of an azimuth, as a word. */
export const dirName = (az: number, locale: Locale): string => DIRS[locale][index8(az)]!;

/** The direction with its preposition: "in the north-east", "al noreste", "ao nordeste", "im Nordosten", "au nord-est". */
export function dirIn(az: number, locale: Locale): string {
  const d = dirName(az, locale);
  switch (locale) {
    case 'en':
      return `in the ${d}`;
    case 'es':
      return `al ${d}`;
    case 'pt':
      return `ao ${d}`;
    case 'de':
      return `im ${d}`;
    case 'fr':
      return /^[eo]/.test(d) ? `à l’${d}` : `au ${d}`;
  }
}

/** One-letter cardinal points N, E, S, W in each language. */
export const CARDINALS: Record<Locale, [string, string, string, string]> = {
  en: ['N', 'E', 'S', 'W'],
  es: ['N', 'E', 'S', 'O'],
  pt: ['N', 'L', 'S', 'O'],
  de: ['N', 'O', 'S', 'W'],
  fr: ['N', 'E', 'S', 'O'],
};

/** Intl date and time in the page's language: US style in English, 24-hour clock elsewhere. */
export function dt(locale: Locale, opts: Intl.DateTimeFormatOptions, d: Date): string {
  const tag = LOCALES[locale].intl;
  const o: Intl.DateTimeFormatOptions = { ...opts };
  if (locale !== 'en' && (o.hour || o.minute)) o.hourCycle = 'h23';
  if (o.timeZone === null) delete o.timeZone;
  return new Intl.DateTimeFormat(tag, o).format(d);
}

/** Shown where there is no time ("none" in English, a dash elsewhere). */
export const NONE: Record<Locale, string> = { en: 'none', es: '—', pt: '—', de: '—', fr: '—' };

/** A clock time in a time zone (null: the device's zone). */
export const clockIn = (d: Date | null, tz: string | null, locale: Locale): string =>
  d ? dt(locale, { timeZone: tz ?? undefined, hour: 'numeric', minute: '2-digit' }, d) : NONE[locale];

/** "Feb 6, 3:59 PM" style day and time. */
export const dayTimeIn = (d: Date, tz: string | null, locale: Locale): string =>
  dt(locale, { timeZone: tz ?? undefined, weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }, d);

/** Number with the language's grouping and a fixed count of decimals (English keeps en-US). */
export const numIn = (n: number, locale: Locale, digits = 0): string =>
  new Intl.NumberFormat(LOCALES[locale].intl, { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(n);

/** Month and year: "December 2019", "diciembre de 2019". ym is YYYY-MM. */
export const monthYear = (ym: string, locale: Locale): string =>
  dt(locale, { month: 'long', year: 'numeric', timeZone: 'UTC' }, new Date(`${ym}-15T00:00:00Z`));

/** Marker after a link to a page that exists only in English. */
export const IN_ENGLISH: Record<Locale, string> = { en: '', es: ' (en inglés)', pt: ' (em inglês)', de: ' (auf Englisch)', fr: ' (en anglais)' };

/** Small interface words for loading, errors and data freshness. */
export const UI: Record<
  Locale,
  {
    retry: string;
    tryLater: string;
    updated: (ago: string) => string;
    source: (name: string) => string;
    refresh: string;
    refreshing: string;
    oldCopy: (age: string) => string;
  }
> = {
  en: {
    retry: 'Try again',
    tryLater: 'Try again in a few minutes.',
    updated: (a) => `Updated ${a}`,
    source: (n) => `Source: ${n}`,
    refresh: 'Refresh',
    refreshing: 'Refreshing',
    oldCopy: (a) => `Our copy is ${a} old, later than planned; the source may have newer data`,
  },
  es: {
    retry: 'Reintentar',
    tryLater: 'Vuelve a intentarlo en unos minutos.',
    updated: (a) => `Actualizado ${a}`,
    source: (n) => `Fuente: ${n}`,
    refresh: 'Actualizar',
    refreshing: 'Actualizando',
    oldCopy: (a) => `Nuestra copia tiene ${a}, más de lo previsto; puede que la fuente tenga datos más recientes`,
  },
  pt: {
    retry: 'Tentar de novo',
    tryLater: 'Tente de novo em alguns minutos.',
    updated: (a) => `Atualizado ${a}`,
    source: (n) => `Fonte: ${n}`,
    refresh: 'Atualizar',
    refreshing: 'Atualizando',
    oldCopy: (a) => `Nossa cópia tem ${a}, mais do que o previsto; a fonte pode ter dados mais recentes`,
  },
  de: {
    retry: 'Erneut versuchen',
    tryLater: 'Versuchen Sie es in ein paar Minuten noch einmal.',
    updated: (a) => `Aktualisiert ${a}`,
    source: (n) => `Quelle: ${n}`,
    refresh: 'Aktualisieren',
    refreshing: 'Wird aktualisiert',
    oldCopy: (a) => `Unsere Kopie ist ${a} alt, älter als geplant; die Quelle hat vielleicht neuere Daten`,
  },
  fr: {
    retry: 'Réessayer',
    tryLater: 'Réessayez dans quelques minutes.',
    updated: (a) => `Mis à jour ${a}`,
    source: (n) => `Source : ${n}`,
    refresh: 'Actualiser',
    refreshing: 'Actualisation',
    oldCopy: (a) => `Notre copie date de ${a}, plus que prévu ; la source a peut-être des données plus récentes`,
  },
};

/** "5 minutes ago" in the page's language. */
export function agoIn(fromIso: string, nowMs: number, locale: Locale): string {
  const min = Math.max(0, Math.round((nowMs - Date.parse(fromIso)) / 60_000));
  const rtf = new Intl.RelativeTimeFormat(LOCALES[locale].intl, { numeric: 'auto' });
  if (min < 60) return rtf.format(-min, 'minute');
  if (min < 48 * 60) return rtf.format(-Math.round(min / 60), 'hour');
  return rtf.format(-Math.round(min / 1440), 'day');
}

/** An age ("3 hours", "2 days") without "ago". */
export function ageIn(min: number, locale: Locale): string {
  const unit = min < 120 ? 'minute' : min < 2880 ? 'hour' : 'day';
  const v = unit === 'minute' ? min : unit === 'hour' ? Math.round(min / 60) : Math.round(min / 1440);
  return new Intl.NumberFormat(LOCALES[locale].intl, { style: 'unit', unit, unitDisplay: 'long' }).format(v);
}

/** French "de" before a place name, elided before a vowel: "de Paris", "d’Amsterdam". */
export const frDe = (place: string): string => (/^[aeiouyàâäéèêëîïôöùûüœæ]/i.test(place) ? `d’${place}` : `de ${place}`);
