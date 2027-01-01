/** Batch t03: addresses of its translated pages and the page each one renders. */
import { lazyPage, type LazyPage } from '../../lib/lazyPage';

const EarthLayersPage = lazyPage(() => import('../../pages/EarthLayersPage'));
const QuakeSizeComparerPage = lazyPage(() => import('../../pages/QuakeSizeComparerPage'));
const EarthFromSpacePage = lazyPage(() => import('../../pages/EarthFromSpacePage'));
const ElevationPage = lazyPage(() => import('../../pages/ElevationPage'));
const ElNinoPage = lazyPage(() => import('../../pages/ElNinoPage'));
const EarthquakeHistoryPage = lazyPage(() => import('../../pages/EarthquakeHistoryPage'));
const EarthquakeRiskPage = lazyPage(() => import('../../pages/EarthquakeRiskPage'));

export const T03_ROUTES: [path: string, page: LazyPage][] = [
  ['es/capas-de-la-tierra', EarthLayersPage],
  ['pt/camadas-da-terra', EarthLayersPage],
  ['de/aufbau-der-erde', EarthLayersPage],
  ['fr/couches-de-la-terre', EarthLayersPage],
  ['es/comparador-de-terremotos', QuakeSizeComparerPage],
  ['pt/comparador-de-terremotos', QuakeSizeComparerPage],
  ['de/erdbeben-vergleichen', QuakeSizeComparerPage],
  ['fr/comparateur-de-seismes', QuakeSizeComparerPage],
  ['es/tierra-desde-el-espacio', EarthFromSpacePage],
  ['pt/terra-vista-do-espaco', EarthFromSpacePage],
  ['de/erde-aus-dem-all', EarthFromSpacePage],
  ['fr/terre-vue-de-l-espace', EarthFromSpacePage],
  ['es/altitud', ElevationPage],
  ['pt/altitude', ElevationPage],
  ['de/hoehe-ueber-meeresspiegel', ElevationPage],
  ['fr/altitude', ElevationPage],
  ['es/fenomeno-el-nino', ElNinoPage],
  ['pt/fenomeno-el-nino', ElNinoPage],
  ['de/el-nino', ElNinoPage],
  ['fr/el-nino', ElNinoPage],
  ['es/historial-de-terremotos', EarthquakeHistoryPage],
  ['pt/historico-de-terremotos', EarthquakeHistoryPage],
  ['de/historische-erdbeben', EarthquakeHistoryPage],
  ['fr/historique-des-seismes', EarthquakeHistoryPage],
  ['es/riesgo-sismico', EarthquakeRiskPage],
  ['pt/risco-sismico', EarthquakeRiskPage],
  ['de/erdbebenrisiko', EarthquakeRiskPage],
  ['fr/risque-sismique', EarthquakeRiskPage],
];
