/** Safety texts of translation batch t12 for the native review pack (tools/build-review-pack.ts). */
import { WIND_FORECAST_MESSAGES as W } from '../messages/windForecast';
import { YELLOWSTONE_MESSAGES as Y } from '../messages/yellowstone';

type L = 'es' | 'pt' | 'de' | 'fr';
type Item = { what: string; en: string | null; get: (l: L) => string | null };

export const T12_REVIEW: Item[] = [
  { what: 'Wind forecast: strong gusts', en: W.en.gustWarning, get: (l) => W[l].gustWarning },
  { what: 'Wind forecast: what wind speeds feel like', en: W.en.feel.join(' '), get: (l) => W[l].feel.join(' ') },
  {
    what: 'Yellowstone: alert level names and meanings',
    en: Object.keys(Y.en.alertWords)
      .map((k) => `${Y.en.levels[k]}: ${Y.en.alertWords[k]}`)
      .join(' '),
    get: (l) =>
      Object.keys(Y.en.alertWords)
        .map((k) => `${Y[l].levels[k]}: ${Y[l].alertWords[k]}`)
        .join(' '),
  },
  { what: 'Yellowstone: is it about to erupt?', en: Y.en.erupt, get: (l) => Y[l].erupt },
];
