/**
 * The site's languages. English pages keep their addresses; translated pages live under a prefix (/es, /pt)
 * with slugs written for that language's searches. Neutral Spanish for every Spanish-speaking country;
 * Brazilian Portuguese, also offered to other Portuguese speakers (hreflang pt as well as pt-BR).
 */
export type Locale = 'en' | 'es' | 'pt';

export interface LocaleInfo {
  /** <html lang> */
  htmlLang: string;
  /** hreflang values for this language's pages; the first is the main one. */
  hreflang: string[];
  /** Open Graph locale. */
  ogLocale: string;
  /** Locale tag for Intl dates and numbers. */
  intl: string;
  /** Address prefix: '' for English. */
  prefix: string;
  /** The language's own name, for the language switch. */
  name: string;
}

export const LOCALES: Record<Locale, LocaleInfo> = {
  en: { htmlLang: 'en', hreflang: ['en'], ogLocale: 'en_US', intl: 'en-US', prefix: '', name: 'English' },
  es: { htmlLang: 'es', hreflang: ['es'], ogLocale: 'es_ES', intl: 'es', prefix: '/es', name: 'Español' },
  pt: { htmlLang: 'pt-BR', hreflang: ['pt-BR', 'pt'], ogLocale: 'pt_BR', intl: 'pt-BR', prefix: '/pt', name: 'Português' },
};

export const LOCALE_LIST = Object.keys(LOCALES) as Locale[];

/** Which language an address belongs to. */
export function localeOfPath(path: string): Locale {
  if (path === '/es' || path.startsWith('/es/')) return 'es';
  if (path === '/pt' || path.startsWith('/pt/')) return 'pt';
  return 'en';
}
