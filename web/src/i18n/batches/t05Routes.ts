/** Translation batch t05: the router's entries for the translated pages (each opens the English page's code). */
import type { ComponentType } from 'react';
import { lazyPage, type LazyPage } from '../../lib/lazyPage';
import { T05_DONE, T05_PATHS } from './t05';

const LOADING = { es: 'Cargando…', pt: 'Carregando…', de: 'Wird geladen…', fr: 'Chargement…' } as const;

const PAGES: [keyof typeof T05_PATHS, () => Promise<{ default: ComponentType }>][] = [
  ['leapSeconds', () => import('../../pages/LeapSecondsPage')],
  ['issTracker', () => import('../../pages/SatellitesPage')],
  ['issTransits', () => import('../../pages/IssTransitsPage')],
  ['launchHistory', () => import('../../pages/LaunchHistoryPage')],
  ['magnitude', () => import('../../pages/MagnitudeLearnPage')],
  ['hardiness', () => import('../../pages/HardinessZonePage')],
];

export const T05_ROUTES: [path: string, page: LazyPage][] = PAGES.filter(([k]) => T05_DONE.includes(k)).flatMap(([key, load]) =>
  (['es', 'pt', 'de', 'fr'] as const).flatMap((l): [string, LazyPage][] => {
    const path = (T05_PATHS[key] as Partial<Record<string, string>>)[l];
    return path ? [[path.slice(1), lazyPage(load, LOADING[l])]] : [];
  }),
);
