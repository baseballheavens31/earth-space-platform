/** Translation batch t02: the translated addresses, each served by its English page's component. */
import { lazyPage, type LazyPage } from '../../lib/lazyPage';
import { T02_TWINS } from './t02';

const PAGES: Record<string, LazyPage> = {
  '/dew-point': lazyPage(() => import('../../pages/DewPointPage')),
  '/cloud-types': lazyPage(() => import('../../pages/CloudTypesPage')),
  '/climate-normals': lazyPage(() => import('../../pages/ClimateNormalsPage')),
  '/day-night-map': lazyPage(() => import('../../pages/DayNightMapPage')),
  '/cosmic-timeline': lazyPage(() => import('../../pages/CosmicTimelinePage')),
  '/comets': lazyPage(() => import('../../pages/CometsPage')),
  '/deep-sky-tonight': lazyPage(() => import('../../pages/DeepSkyTonightPage')),
  '/dark-sky-places': lazyPage(() => import('../../pages/DarkSkyPlacesPage')),
  '/did-you-feel-it': lazyPage(() => import('../../pages/DidYouFeelItPage')),
  '/coral-bleaching': lazyPage(() => import('../../pages/CoralBleachingPage')),
};

/** [address without the leading slash, page] for App's route list. */
export const T02_ROUTES: [string, LazyPage][] = T02_TWINS.flatMap((t) =>
  (['es', 'pt', 'de', 'fr'] as const).flatMap((l) => (t[l] && PAGES[t.en] ? [[t[l]!.slice(1), PAGES[t.en]!] as [string, LazyPage]] : [])),
);
