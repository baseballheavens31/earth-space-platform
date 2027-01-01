/** Small formatting helpers shared by the batch t07 pages (dates, lists, durations, freshness) in each language. */
import { LOCALES, type Locale } from '../locales';

const intlOf = (locale: Locale) => (locale === 'en' ? 'en-US' : LOCALES[locale].intl);

/** "March 3, 2000" / "3 de marzo de 2000" / "3. März 2000" / "1er mars 2000". */
export function longDate(d: Date, locale: Locale, tz?: string | null): string {
  const s = new Intl.DateTimeFormat(intlOf(locale), { month: 'long', day: 'numeric', year: 'numeric', timeZone: tz ?? undefined }).format(
    d,
  );
  return locale === 'fr' ? s.replace(/^1 /, '1er ') : s;
}

/** Short day and month without the year: "Feb 28" / "28 feb" / "28. Feb." / "28 févr.". */
export function shortDay(d: Date, locale: Locale, tz?: string | null): string {
  const s = new Intl.DateTimeFormat(intlOf(locale), { month: 'short', day: 'numeric', timeZone: tz ?? undefined }).format(d);
  return locale === 'fr' ? s.replace(/^1 /, '1er ') : s;
}

/** Clock time: 12-hour in English, 24-hour elsewhere. */
export function clockTime(d: Date, locale: Locale, tz?: string | null): string {
  return new Intl.DateTimeFormat(intlOf(locale), {
    hour: 'numeric',
    minute: '2-digit',
    timeZone: tz ?? undefined,
    ...(locale === 'en' ? {} : { hourCycle: 'h23' as const }),
  }).format(d);
}

/** "a, b and c" in the page's language (English keeps the site's plain comma list unless `and` is asked for). */
export function listOf(items: string[], locale: Locale, type: 'conjunction' | 'unit' = 'conjunction'): string {
  if (locale === 'en') return items.join(', ');
  return new Intl.ListFormat(LOCALES[locale].intl, { style: 'long', type }).format(items);
}

/** How long ago, in words: "12 minutes ago", "hace 12 minutos", "vor 12 Minuten", "il y a 12 minutes". */
export function ago(fromIso: string, nowMs: number, locale: Locale): string {
  const mins = Math.max(0, Math.round((nowMs - Date.parse(fromIso)) / 60_000));
  const rtf = new Intl.RelativeTimeFormat(intlOf(locale), { numeric: 'auto' });
  if (mins < 60) return rtf.format(-mins, 'minute');
  if (mins < 48 * 60) return rtf.format(-Math.round(mins / 60), 'hour');
  return rtf.format(-Math.round(mins / 1440), 'day');
}

/** Eight compass points, starting at north, going clockwise. */
const DIRS: Record<Exclude<Locale, 'en'>, { word: string[]; abbr: string[]; toward: string[] }> = {
  es: {
    word: ['norte', 'noreste', 'este', 'sureste', 'sur', 'suroeste', 'oeste', 'noroeste'],
    abbr: ['N', 'NE', 'E', 'SE', 'S', 'SO', 'O', 'NO'],
    toward: ['al norte', 'al noreste', 'al este', 'al sureste', 'al sur', 'al suroeste', 'al oeste', 'al noroeste'],
  },
  pt: {
    word: ['norte', 'nordeste', 'leste', 'sudeste', 'sul', 'sudoeste', 'oeste', 'noroeste'],
    abbr: ['N', 'NE', 'L', 'SE', 'S', 'SO', 'O', 'NO'],
    toward: ['ao norte', 'a nordeste', 'a leste', 'a sudeste', 'ao sul', 'a sudoeste', 'a oeste', 'a noroeste'],
  },
  de: {
    word: ['Norden', 'Nordosten', 'Osten', 'Südosten', 'Süden', 'Südwesten', 'Westen', 'Nordwesten'],
    abbr: ['N', 'NO', 'O', 'SO', 'S', 'SW', 'W', 'NW'],
    toward: ['im Norden', 'im Nordosten', 'im Osten', 'im Südosten', 'im Süden', 'im Südwesten', 'im Westen', 'im Nordwesten'],
  },
  fr: {
    word: ['nord', 'nord-est', 'est', 'sud-est', 'sud', 'sud-ouest', 'ouest', 'nord-ouest'],
    abbr: ['N', 'NE', 'E', 'SE', 'S', 'SO', 'O', 'NO'],
    toward: ['au nord', 'au nord-est', 'à l’est', 'au sud-est', 'au sud', 'au sud-ouest', 'à l’ouest', 'au nord-ouest'],
  },
};
const dirIndex = (az: number) => Math.round((((az % 360) + 360) % 360) / 45) % 8;
/** "noreste", "Nordosten"… (not used for English, which keeps each page's own words). */
export const dirWord = (az: number, locale: Exclude<Locale, 'en'>) => DIRS[locale].word[dirIndex(az)]!;
/** "SO", "NO", "L"… */
export const dirAbbr = (az: number, locale: Exclude<Locale, 'en'>) => DIRS[locale].abbr[dirIndex(az)]!;
/** "al noreste", "a leste", "im Osten", "à l’est". */
export const toward = (az: number, locale: Exclude<Locale, 'en'>) => DIRS[locale].toward[dirIndex(az)]!;

/** Planet (and Moon) names. */
const BODY: Record<Exclude<Locale, 'en'>, Record<string, string>> = {
  es: {
    Mercury: 'Mercurio',
    Venus: 'Venus',
    Mars: 'Marte',
    Jupiter: 'Júpiter',
    Saturn: 'Saturno',
    Uranus: 'Urano',
    Neptune: 'Neptuno',
    Moon: 'la Luna',
  },
  pt: {
    Mercury: 'Mercúrio',
    Venus: 'Vênus',
    Mars: 'Marte',
    Jupiter: 'Júpiter',
    Saturn: 'Saturno',
    Uranus: 'Urano',
    Neptune: 'Netuno',
    Moon: 'a Lua',
  },
  de: {
    Mercury: 'Merkur',
    Venus: 'Venus',
    Mars: 'Mars',
    Jupiter: 'Jupiter',
    Saturn: 'Saturn',
    Uranus: 'Uranus',
    Neptune: 'Neptun',
    Moon: 'der Mond',
  },
  fr: {
    Mercury: 'Mercure',
    Venus: 'Vénus',
    Mars: 'Mars',
    Jupiter: 'Jupiter',
    Saturn: 'Saturne',
    Uranus: 'Uranus',
    Neptune: 'Neptune',
    Moon: 'la Lune',
  },
};
/** A planet's name in the page's language (English names pass through). */
export const bodyName = (name: string, locale: Locale) => (locale === 'en' ? name : (BODY[locale][name] ?? name));

/** The hour of a 24-hour clock reading ("1:05" → 1), for singular articles in Spanish and Portuguese. */
const hourOf = (clock: string) => Number(/^(\d{1,2})/.exec(clock)?.[1] ?? NaN);

/** "a las 19:30" / "a la 1:05", "às 19:30" / "à 1:05", "um 19:30 Uhr", "à 19:30". */
export function atTime(clock: string, locale: Exclude<Locale, 'en'>): string {
  const one = hourOf(clock) === 1;
  if (locale === 'es') return `${one ? 'a la' : 'a las'} ${clock}`;
  if (locale === 'pt') return `${one ? 'à' : 'às'} ${clock}`;
  if (locale === 'de') return `um ${clock} Uhr`;
  return `à ${clock}`;
}

/** "hacia las 19:30", "por volta das 19:30", "gegen 19:30 Uhr", "vers 19:30". */
export function aroundTime(clock: string, locale: Exclude<Locale, 'en'>): string {
  const one = hourOf(clock) === 1;
  if (locale === 'es') return `${one ? 'hacia la' : 'hacia las'} ${clock}`;
  if (locale === 'pt') return `${one ? 'por volta da' : 'por volta das'} ${clock}`;
  if (locale === 'de') return `gegen ${clock} Uhr`;
  return `vers ${clock}`;
}
