/** Routes for translation batch t12: each translated address renders the same page component as its English twin. */
import { lazyPage, type LazyPage } from '../../lib/lazyPage';
import { T12_TWINS } from './t12';

const PAGES: Record<string, LazyPage> = {
  '/water-cycle': lazyPage(() => import('../../pages/WaterCyclePage')),
  '/wind-forecast': lazyPage(() => import('../../pages/WindForecastPage')),
  '/yellowstone': lazyPage(() => import('../../pages/YellowstonePage')),
  '/widgets': lazyPage(() => import('../../pages/WidgetsPage')),
  '/webb-images': lazyPage(() => import('../../pages/WebbImagesPage')),
};

export const T12_ROUTES: [path: string, page: LazyPage][] = T12_TWINS.flatMap((t) =>
  (['es', 'pt', 'de', 'fr'] as const).filter((l) => t[l]).map((l) => [t[l]!.slice(1), PAGES[t.en]!] as [string, LazyPage]),
);
