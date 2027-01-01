/** Router entries for translation batch t01: each translated address shows the same page as its English twin. */
import { lazyPage, type LazyPage } from '../../lib/lazyPage';
import { T01_ROUTE_PATHS } from './t01';

const PAGES: Record<string, LazyPage> = {
  '/asteroid-impact-calculator': lazyPage(() => import('../../pages/AsteroidImpactPage')),
  '/astrophotography-calculator': lazyPage(() => import('../../pages/AstrophotographyPage')),
  '/barometric-pressure': lazyPage(() => import('../../pages/BarometerPage')),
  '/bright-satellites': lazyPage(() => import('../../pages/BrightSatellitesPage')),
  '/brightest-stars': lazyPage(() => import('../../pages/BrightestStarsPage')),
  '/carbon-cycle': lazyPage(() => import('../../pages/CarbonCyclePage')),
  '/asteroids': lazyPage(() => import('../../pages/AsteroidsPage')),
  '/climate': lazyPage(() => import('../../pages/ClimatePage')),
};

export const T01_ROUTES: [path: string, page: LazyPage][] = T01_ROUTE_PATHS.map(([p, en]) => [p, PAGES[en]!]);
