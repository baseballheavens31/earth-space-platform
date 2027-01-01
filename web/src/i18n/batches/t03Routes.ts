/** Batch t03: addresses of its translated pages and the page each one renders. */
import { lazyPage, type LazyPage } from '../../lib/lazyPage';

const EarthLayersPage = lazyPage(() => import('../../pages/EarthLayersPage'));

export const T03_ROUTES: [path: string, page: LazyPage][] = [
  ['es/capas-de-la-tierra', EarthLayersPage],
  ['pt/camadas-da-terra', EarthLayersPage],
  ['de/aufbau-der-erde', EarthLayersPage],
  ['fr/couches-de-la-terre', EarthLayersPage],
];
