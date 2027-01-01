/** App routes for the batch t09 translations (spread into App.tsx's ROUTES). */
import { lazyPage, type LazyPage } from '../../lib/lazyPage';
import { T09_TWINS } from './t09';

const PAGES: Record<string, LazyPage> = {
  '/retrograde': lazyPage(() => import('../../pages/RetrogradePage')),
  '/shadow-length': lazyPage(() => import('../../pages/ShadowLengthPage')),
  '/seasons': lazyPage(() => import('../../pages/SeasonsPage')),
  '/ring-of-fire': lazyPage(() => import('../../pages/RingOfFirePage')),
  '/rocket-launch-schedule': lazyPage(() => import('../../pages/LaunchesPage')),
};

export const T09_ROUTES: [path: string, page: LazyPage][] = T09_TWINS.flatMap((t) =>
  (['es', 'pt', 'de', 'fr'] as const).map((l) => [t[l]!.slice(1), PAGES[t.en]!] as [string, LazyPage]),
);
