/** App routes of translation batch t04 (spread into App.tsx ROUTES after "// translation batches"). */
import { lazyPage, type LazyPage } from '../../lib/lazyPage';
import { T04_TWINS } from './t04';

const PAGES: Record<string, LazyPage> = {
  '/golden-hour': lazyPage(() => import('../../pages/LightPage')),
  '/exoplanets': lazyPage(() => import('../../pages/ExoplanetsPage')),
  '/fireballs': lazyPage(() => import('../../pages/FireballsPage')),
  '/fishing-times': lazyPage(() => import('../../pages/FishingTimesPage')),
  '/fog-visibility': lazyPage(() => import('../../pages/FogVisibilityPage')),
  '/fossils-near-me': lazyPage(() => import('../../pages/FossilsNearMePage')),
  '/global-temperature': lazyPage(() => import('../../pages/GlobalTemperaturePage')),
  '/gravitational-waves': lazyPage(() => import('../../pages/GravitationalWavesPage')),
  '/greenland-melt': lazyPage(() => import('../../pages/GreenlandMeltPage')),
};

export const T04_ROUTES: [path: string, page: LazyPage][] = T04_TWINS.flatMap((t) =>
  (['es', 'pt', 'de', 'fr'] as const).map((l) => [t[l]!.slice(1), PAGES[t.en]!] as [string, LazyPage]),
);
