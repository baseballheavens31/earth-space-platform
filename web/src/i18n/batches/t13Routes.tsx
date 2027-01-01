/** Router entries for translation batch t13: each translated address shows the same page as its English twin. */
import { lazyPage, type LazyPage } from '../../lib/lazyPage';
import { T13_TWINS } from './t13';

const PAGES: Record<string, LazyPage> = {
  '/astronomy-calendar': lazyPage(() => import('../../pages/AstronomyCalendarPage')),
  '/my-places': lazyPage(() => import('../../pages/MyPlacesPage')),
};

export const T13_ROUTES: [path: string, page: LazyPage][] = T13_TWINS.flatMap((t) =>
  (['es', 'pt', 'de', 'fr'] as const).filter((l) => t[l]).map((l) => [t[l]!.slice(1), PAGES[t.en]!] as [string, LazyPage]),
);
