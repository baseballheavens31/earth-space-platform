import { CITY_EXONYMS } from './cityNames';
/**
 * City and country names in each language. Countries come from the browser's own list (Intl.DisplayNames),
 * keyed by ISO code; cities need a hand list, and only those whose name changes are listed.
 */
import { LOCALES, type Locale } from './locales';

const COUNTRY_CODES: Record<string, string> = {
  'United States': 'US', Mexico: 'MX', Canada: 'CA', Colombia: 'CO', Peru: 'PE', Chile: 'CL', Argentina: 'AR', Brazil: 'BR',
  Uruguay: 'UY', Iceland: 'IS', 'United Kingdom': 'GB', Portugal: 'PT', Spain: 'ES', France: 'FR', Italy: 'IT', Germany: 'DE',
  Greece: 'GR', Türkiye: 'TR', Russia: 'RU', Morocco: 'MA', Tunisia: 'TN', Libya: 'LY', Egypt: 'EG', Nigeria: 'NG', Kenya: 'KE',
  'South Africa': 'ZA', Austria: 'AT', "Côte d'Ivoire": 'CI', Togo: 'TG', Algeria: 'DZ', Belgium: 'BE', Switzerland: 'CH', 'Saudi Arabia': 'SA', 'United Arab Emirates': 'AE', India: 'IN', Singapore: 'SG', China: 'CN', Japan: 'JP',
  Australia: 'AU', 'New Zealand': 'NZ',
};

const CITIES: Partial<Record<Locale, Record<string, string>>> = {
  de: {
    'Mexico City': 'Mexiko-Stadt', Lisbon: 'Lissabon', Seville: 'Sevilla', Rome: 'Rom', Athens: 'Athen', Moscow: 'Moskau',
    Tangier: 'Tanger', Benghazi: 'Bengasi', Cairo: 'Kairo', Jeddah: 'Dschidda', Singapore: 'Singapur', Beijing: 'Peking', Tokyo: 'Tokio',
    Munich: 'München', Vienna: 'Wien', Algiers: 'Algier', Brussels: 'Brüssel', Zurich: 'Zürich', Tromsø: 'Tromsø',
  },
  fr: {
    'Mexico City': 'Mexico', London: 'Londres', Lisbon: 'Lisbonne', Seville: 'Séville', Cádiz: 'Cadix', Málaga: 'Malaga', Athens: 'Athènes',
    Moscow: 'Moscou', Tangier: 'Tanger', Cairo: 'Le Caire', Luxor: 'Louxor', Jeddah: 'Djeddah', Dubai: 'Dubaï', Mumbai: 'Bombay',
    Singapore: 'Singapour', Beijing: 'Pékin', Bogotá: 'Bogota', Munich: 'Munich', Vienna: 'Vienne', Algiers: 'Alger', Brussels: 'Bruxelles',
    Zurich: 'Zurich', Montreal: 'Montréal', Reykjavík: 'Reykjavik', 'New York': 'New York',
  },
  es: {
    'New York': 'Nueva York', 'Mexico City': 'Ciudad de México', London: 'Londres', Lisbon: 'Lisboa', Seville: 'Sevilla',
    Paris: 'París', Rome: 'Roma', Berlin: 'Berlín', Athens: 'Atenas', Istanbul: 'Estambul', Moscow: 'Moscú', Tangier: 'Tánger',
    Casablanca: 'Casablanca', Tunis: 'Túnez', Benghazi: 'Bengasi', Cairo: 'El Cairo', Luxor: 'Lúxor', Nairobi: 'Nairobi',
    Johannesburg: 'Johannesburgo', Jeddah: 'Yeda', Dubai: 'Dubái', Mumbai: 'Bombay', Singapore: 'Singapur', Beijing: 'Pekín',
    Tokyo: 'Tokio', Sydney: 'Sídney', Honolulu: 'Honolulu', 'Rio de Janeiro': 'Río de Janeiro', Brasília: 'Brasilia',
    Munich: 'Múnich', Vienna: 'Viena', Algiers: 'Argel', Brussels: 'Bruselas', Zurich: 'Zúrich', Montreal: 'Montreal', Abidjan: 'Abiyán',
  },
  pt: {
    'New York': 'Nova York', 'Mexico City': 'Cidade do México', London: 'Londres', Lisbon: 'Lisboa', Seville: 'Sevilha',
    Cádiz: 'Cádis', Rome: 'Roma', Berlin: 'Berlim', Athens: 'Atenas', Istanbul: 'Istambul', Moscow: 'Moscou', Tangier: 'Tânger',
    Tunis: 'Túnis', Benghazi: 'Bengasi', Johannesburg: 'Joanesburgo', Jeddah: 'Jidá', Singapore: 'Singapura', Beijing: 'Pequim',
    Tokyo: 'Tóquio', 'Buenos Aires': 'Buenos Aires', Bogotá: 'Bogotá', Reykjavík: 'Reykjavík',
    Munich: 'Munique', Vienna: 'Viena', Algiers: 'Argel', Brussels: 'Bruxelas', Zurich: 'Zurique', Montreal: 'Montreal',
  },
};

export const cityName = (name: string, locale: Locale): string => CITIES[locale]?.[name] ?? CITY_EXONYMS[locale]?.[name] ?? name;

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
