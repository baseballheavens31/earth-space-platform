/** Translation batch t08: translated addresses and the page each one shows. Spread into ROUTES (App.tsx). */
import { lazyPage, type LazyPage } from '../../lib/lazyPage';
import { T08_TWINS } from './t08';

const PAGES: Record<string, LazyPage> = {
  '/planet-weight-age': lazyPage(() => import('../../pages/PlanetWeightAgePage')),
  '/planetary-mnemonic': lazyPage(() => import('../../pages/PlanetaryMnemonicPage')),
  '/planetary-alignment': lazyPage(() => import('../../pages/PlanetaryAlignmentPage')),
  '/planets': lazyPage(() => import('../../pages/SolarSystemPage')),
  '/planetary-k-index': lazyPage(() => import('../../pages/PlanetaryKIndexPage')),
};

export const T08_ROUTES: [string, LazyPage][] = T08_TWINS.flatMap((t) =>
  Object.entries(t)
    .filter(([l]) => l !== 'en')
    .map(([, path]) => [path!.slice(1), PAGES[t.en]!] as [string, LazyPage]),
);
