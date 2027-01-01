/** Router entries for the translated pages of batch t07 (spread into App.tsx's ROUTES). */
import { lazyPage, type LazyPage } from '../../lib/lazyPage';
import { T07_TWINS } from './t07';

const PAGES: [en: string, page: LazyPage][] = [
  ['/moon-phase-on-my-birthday', lazyPage(() => import('../../pages/MoonOnBirthdayPage'))],
  ['/night-sky-on-my-birthday', lazyPage(() => import('../../pages/BirthdaySkyPage'))],
  ['/nearest-stars', lazyPage(() => import('../../pages/NearestStarsPage'))],
  ['/night-sky', lazyPage(() => import('../../pages/NightSkyMonthPage'))],
  ['/past-eclipses', lazyPage(() => import('../../pages/PastEclipsesPage'))],
  ['/planet-conjunctions', lazyPage(() => import('../../pages/ConjunctionsPage'))],
  ['/ozone-layer', lazyPage(() => import('../../pages/OzonePage'))],
];

export const T07_ROUTES: [path: string, page: LazyPage][] = PAGES.flatMap(([en, page]) => {
  const twin = T07_TWINS.find((t) => t.en === en)!;
  return (['es', 'pt', 'de', 'fr'] as const).map((l) => [twin[l].slice(1), page] as [string, LazyPage]);
});
