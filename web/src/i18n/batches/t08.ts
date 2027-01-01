/**
 * Translation batch t08: planet pages, the planetary K-index and rainfall totals in Spanish, Portuguese, German
 * and French. Spread into TWINS (twins.ts). Addresses only, so the language switch stays light.
 */
import type { Locale } from '../locales';

type Twin = Partial<Record<Locale, string>> & { en: string };

export const T08_TWINS: Twin[] = [
  {
    en: '/planet-weight-age',
    es: '/es/peso-en-otros-planetas',
    pt: '/pt/peso-em-outros-planetas',
    de: '/de/gewicht-auf-anderen-planeten',
    fr: '/fr/poids-sur-les-autres-planetes',
  },
  {
    en: '/planetary-mnemonic',
    es: '/es/regla-mnemotecnica-planetas',
    pt: '/pt/frase-para-decorar-os-planetas',
    de: '/de/merksatz-planeten',
    fr: '/fr/phrase-mnemotechnique-planetes',
  },
  {
    en: '/planetary-alignment',
    es: '/es/alineacion-planetaria',
    pt: '/pt/alinhamento-planetario',
    de: '/de/planetenparade',
    fr: '/fr/alignement-des-planetes',
  },
  { en: '/planets', es: '/es/planetas', pt: '/pt/planetas', de: '/de/planeten', fr: '/fr/planetes' },
  { en: '/planetary-k-index', es: '/es/indice-kp', pt: '/pt/indice-kp', de: '/de/kp-index', fr: '/fr/indice-kp' },
];
