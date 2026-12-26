/**
 * City and country names in each language. Countries come from the browser's own list (Intl.DisplayNames),
 * keyed by ISO code; cities need a hand list, and only those whose name changes are listed.
 */
import { LOCALES, type Locale } from './locales';

const COUNTRY_CODES: Record<string, string> = {
  'United States': 'US', Mexico: 'MX', Canada: 'CA', Colombia: 'CO', Peru: 'PE', Chile: 'CL', Argentina: 'AR', Brazil: 'BR',
  Uruguay: 'UY', Iceland: 'IS', 'United Kingdom': 'GB', Portugal: 'PT', Spain: 'ES', France: 'FR', Italy: 'IT', Germany: 'DE',
  Greece: 'GR', Türkiye: 'TR', Russia: 'RU', Morocco: 'MA', Tunisia: 'TN', Libya: 'LY', Egypt: 'EG', Nigeria: 'NG', Kenya: 'KE',
  'South Africa': 'ZA', 'Saudi Arabia': 'SA', 'United Arab Emirates': 'AE', India: 'IN', Singapore: 'SG', China: 'CN', Japan: 'JP',
  Australia: 'AU', 'New Zealand': 'NZ',
};

const CITIES: Partial<Record<Locale, Record<string, string>>> = {
  es: {
    'New York': 'Nueva York', 'Mexico City': 'Ciudad de México', London: 'Londres', Lisbon: 'Lisboa', Seville: 'Sevilla',
    Paris: 'París', Rome: 'Roma', Berlin: 'Berlín', Athens: 'Atenas', Istanbul: 'Estambul', Moscow: 'Moscú', Tangier: 'Tánger',
    Casablanca: 'Casablanca', Tunis: 'Túnez', Benghazi: 'Bengasi', Cairo: 'El Cairo', Luxor: 'Lúxor', Nairobi: 'Nairobi',
    Johannesburg: 'Johannesburgo', Jeddah: 'Yeda', Dubai: 'Dubái', Mumbai: 'Bombay', Singapore: 'Singapur', Beijing: 'Pekín',
    Tokyo: 'Tokio', Sydney: 'Sídney', Honolulu: 'Honolulu', 'Rio de Janeiro': 'Río de Janeiro', Brasília: 'Brasilia',
  },
  pt: {
    'New York': 'Nova York', 'Mexico City': 'Cidade do México', London: 'Londres', Lisbon: 'Lisboa', Seville: 'Sevilha',
    Cádiz: 'Cádis', Rome: 'Roma', Berlin: 'Berlim', Athens: 'Atenas', Istanbul: 'Istambul', Moscow: 'Moscou', Tangier: 'Tânger',
    Tunis: 'Túnis', Benghazi: 'Bengasi', Johannesburg: 'Joanesburgo', Jeddah: 'Jidá', Singapore: 'Singapura', Beijing: 'Pequim',
    Tokyo: 'Tóquio', 'Buenos Aires': 'Buenos Aires', Bogotá: 'Bogotá', Reykjavík: 'Reykjavík',
  },
};

export const cityName = (name: string, locale: Locale): string => CITIES[locale]?.[name] ?? name;

const regionNames = new Map<Locale, Intl.DisplayNames | null>();
export function countryName(name: string, locale: Locale): string {
  if (locale === 'en') return name;
  const code = COUNTRY_CODES[name];
  if (!code) return name;
  if (!regionNames.has(locale)) {
    try {
      regionNames.set(locale, new Intl.DisplayNames([LOCALES[locale].intl], { type: 'region' }));
    } catch {
      regionNames.set(locale, null);
    }
  }
  return regionNames.get(locale)?.of(code) ?? name;
}
