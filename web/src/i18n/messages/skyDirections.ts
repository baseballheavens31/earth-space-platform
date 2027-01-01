/** Compass directions in sentences ("in the northeast", "from the west"), for pages that point at the sky. */
import type { Locale } from '../locales';

/** 0 = north, 1 = northeast … 7 = northwest, the order of lib/batch5 COMPASS and lib/batch12 COMPASS8. */
export const compassIndex = (az: number) => Math.round((((az % 360) + 360) % 360) / 45) % 8;

type Words = { in: string[]; from: string[]; horizon: string[] };

/** English keeps each page's own wording; these are for the other languages. */
const WORDS: Record<Exclude<Locale, 'en'>, Words> = {
  es: {
    in: ['hacia el norte', 'hacia el noreste', 'hacia el este', 'hacia el sureste', 'hacia el sur', 'hacia el suroeste', 'hacia el oeste', 'hacia el noroeste'],
    from: ['desde el norte', 'desde el noreste', 'desde el este', 'desde el sureste', 'desde el sur', 'desde el suroeste', 'desde el oeste', 'desde el noroeste'],
    horizon: ['norte', 'noreste', 'este', 'sureste', 'sur', 'suroeste', 'oeste', 'noroeste'],
  },
  pt: {
    in: ['ao norte', 'a nordeste', 'a leste', 'a sudeste', 'ao sul', 'a sudoeste', 'a oeste', 'a noroeste'],
    from: ['do norte', 'do nordeste', 'do leste', 'do sudeste', 'do sul', 'do sudoeste', 'do oeste', 'do noroeste'],
    horizon: ['norte', 'nordeste', 'leste', 'sudeste', 'sul', 'sudoeste', 'oeste', 'noroeste'],
  },
  de: {
    in: ['im Norden', 'im Nordosten', 'im Osten', 'im Südosten', 'im Süden', 'im Südwesten', 'im Westen', 'im Nordwesten'],
    from: ['aus Norden', 'aus Nordosten', 'aus Osten', 'aus Südosten', 'aus Süden', 'aus Südwesten', 'aus Westen', 'aus Nordwesten'],
    horizon: ['Nord', 'Nordost', 'Ost', 'Südost', 'Süd', 'Südwest', 'West', 'Nordwest'],
  },
  fr: {
    in: ['au nord', 'au nord-est', 'à l’est', 'au sud-est', 'au sud', 'au sud-ouest', 'à l’ouest', 'au nord-ouest'],
    from: ['depuis le nord', 'depuis le nord-est', 'depuis l’est', 'depuis le sud-est', 'depuis le sud', 'depuis le sud-ouest', 'depuis l’ouest', 'depuis le nord-ouest'],
    horizon: ['nord', 'nord-est', 'est', 'sud-est', 'sud', 'sud-ouest', 'ouest', 'nord-ouest'],
  },
};

/** "hacia el noreste", "im Nordosten", "au nord-est". */
export const inDirection = (l: Exclude<Locale, 'en'>, az: number) => WORDS[l].in[compassIndex(az)]!;
/** "desde el oeste", "aus Westen", "depuis l’ouest". */
export const fromDirection = (l: Exclude<Locale, 'en'>, az: number) => WORDS[l].from[compassIndex(az)]!;
/** Bare direction noun: "noreste", "Nordost", "nord-est". */
export const directionWord = (l: Exclude<Locale, 'en'>, az: number) => WORDS[l].horizon[compassIndex(az)]!;
