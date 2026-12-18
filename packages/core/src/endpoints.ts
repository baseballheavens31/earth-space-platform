/**
 * Default addresses of every data source, in one tiny module with no dependencies. The web app's
 * settings import these, so keeping them apart from the parsers stops every parser (and its
 * libraries) being pulled into the first download.
 */
export const USGS_DEFAULT_BASE = 'https://earthquake.usgs.gov';
export const SWPC_DEFAULT_BASE = 'https://services.swpc.noaa.gov';
export const CO2_URL = 'https://gml.noaa.gov/webdata/ccgg/trends/co2/co2_mm_mlo.csv';
/** NOAA NCEI global annual temperature, 1850 to `endYear`. NCEI answers 404 for a year that has not started. */
export const nceiGlobalAnnualUrl = (endYear: number) =>
  `https://www.ncei.noaa.gov/access/monitoring/climate-at-a-glance/global/time-series/globe/land_ocean/12/12/1850-${endYear}/data.json`;
export const NCEI_GLOBAL_ANNUAL_URL = nceiGlobalAnnualUrl(new Date().getUTCFullYear());
export const HANS_DEFAULT_BASE = 'https://volcanoes.usgs.gov/hans-public/api';
export const COOPS_DEFAULT_BASE = 'https://api.tidesandcurrents.noaa.gov/api/prod/datagetter';
export const NWS_DEFAULT_BASE = 'https://api.weather.gov';
export const GIBS_DEFAULT_BASE_URL = 'https://gibs.earthdata.nasa.gov/wmts/epsg3857/best';
export const GBIF_DEFAULT_BASE_URL = 'https://api.gbif.org/v1';
export const SPC_DEFAULT_BASE_URL = 'https://www.spc.noaa.gov/climo/reports';
export const NWPS_DEFAULT_BASE = 'https://api.water.noaa.gov/nwps/v1';

/** NASA EPIC (DSCOVR) whole-Earth photos: image list and archive (CORS *, public domain). */
export const EPIC_DEFAULT_BASE_URL = 'https://epic.gsfc.nasa.gov';
/** NOAA SWPC images (GOES SUVI Sun images). */
export const SWPC_IMAGES_DEFAULT_BASE_URL = 'https://services.swpc.noaa.gov/images';
