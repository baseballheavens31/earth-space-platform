/** Routes for translation batch t14: each translated address renders the same page component as its English twin. */
import { lazyPage, type LazyPage } from '../../lib/lazyPage';
import { T14_TWINS } from './t14';

const PAGES: Record<string, LazyPage> = {
  '/people-in-space': lazyPage(() => import('../../pages/PeopleInSpacePage')),
};

export const T14_ROUTES: [path: string, page: LazyPage][] = T14_TWINS.flatMap((t) =>
  (['es', 'pt', 'de', 'fr'] as const).filter((l) => t[l]).map((l) => [t[l]!.slice(1), PAGES[t.en]!] as [string, LazyPage]),
);
