import siteConfig from '../../../site.config.json';
import {
  CO2_URL,
  COOPS_DEFAULT_BASE,
  HANS_DEFAULT_BASE,
  NWPS_DEFAULT_BASE,
  GIBS_DEFAULT_BASE_URL,
  GBIF_DEFAULT_BASE_URL,
  SPC_DEFAULT_BASE_URL,
  EPIC_DEFAULT_BASE_URL,
  SWPC_IMAGES_DEFAULT_BASE_URL,
  NWS_DEFAULT_BASE,
  NCEI_GLOBAL_ANNUAL_URL,
  SWPC_DEFAULT_BASE,
  USGS_DEFAULT_BASE,
} from '@esi/core/endpoints';

/** Real USGS by default. The mock server is only ever used by pointing this at it for local verification. */
export const USGS_BASE: string = import.meta.env?.VITE_USGS_BASE ?? USGS_DEFAULT_BASE;

/**
 * Basemap: OpenFreeMap (free, no key, commercial use allowed; terms checked 16 Dec 2026). It has no
 * uptime guarantee; set VITE_BASEMAP_STYLE to use a paid provider instead.
 */
export const BASEMAP_STYLE: string = import.meta.env?.VITE_BASEMAP_STYLE ?? 'https://tiles.openfreemap.org/styles/liberty';

/** USGS regenerates feeds about once a minute; browsers poll far less often. */
export const REFRESH_MS = 120_000;

/** Real NOAA SWPC by default; overridden only for local verification against the mock server. */
export const SWPC_BASE: string = import.meta.env?.VITE_SWPC_BASE ?? SWPC_DEFAULT_BASE;

/**
 * Our Supabase project: public, read-only data (row-level security allows reads only). The publishable
 * key is designed to be shipped to browsers; it grants nothing beyond what RLS allows anonymous users.
 */
export const SUPABASE_DEFAULT_URL = 'https://clwvkuoquprsagwokkit.supabase.co';
export const SUPABASE_URL: string = import.meta.env?.VITE_SUPABASE_URL ?? SUPABASE_DEFAULT_URL;
export const SUPABASE_PUBLISHABLE_KEY: string =
  import.meta.env?.VITE_SUPABASE_PUBLISHABLE_KEY ?? 'sb_publishable_FRZAz0fSQbeVENxZvcWNWA_g7A6WsdO';

/** NOAA Storm Prediction Center storm reports. */
export const SPC_BASE: string = import.meta.env?.VITE_SPC_BASE ?? SPC_DEFAULT_BASE_URL;

/** GBIF biodiversity API. */
export const GBIF_BASE: string = import.meta.env?.VITE_GBIF_BASE ?? GBIF_DEFAULT_BASE_URL;

/** NASA GIBS imagery tiles. */
export const GIBS_BASE: string = import.meta.env?.VITE_GIBS_BASE ?? GIBS_DEFAULT_BASE_URL;

/** NASA EPIC whole-Earth photos. */
export const EPIC_BASE: string = import.meta.env?.VITE_EPIC_BASE ?? EPIC_DEFAULT_BASE_URL;

/** NOAA SWPC images (GOES SUVI Sun). */
export const SWPC_IMAGES_BASE: string = import.meta.env?.VITE_SWPC_IMAGES_BASE ?? SWPC_IMAGES_DEFAULT_BASE_URL;

/** NWS National Water Prediction Service (river gauges). */
export const NWPS_BASE: string = import.meta.env?.VITE_NWPS_BASE ?? NWPS_DEFAULT_BASE;

/** National Weather Service API. */
export const NWS_BASE: string = import.meta.env?.VITE_NWS_BASE ?? NWS_DEFAULT_BASE;

/** NOAA tide predictions. */
export const COOPS_BASE: string = import.meta.env?.VITE_COOPS_BASE ?? COOPS_DEFAULT_BASE;

/** USGS volcano notification service (HANS). */
export const HANS_BASE: string = import.meta.env?.VITE_HANS_BASE ?? HANS_DEFAULT_BASE;

/** NOAA climate files; VITE_CLIMATE_BASE points both at the mock server for tests. */
const CLIMATE_BASE = import.meta.env?.VITE_CLIMATE_BASE;
export const CLIMATE_CO2_URL: string = CLIMATE_BASE ? `${CLIMATE_BASE}/climate/co2_mm_mlo.csv` : CO2_URL;
export const CLIMATE_TEMP_URL: string = CLIMATE_BASE ? `${CLIMATE_BASE}/climate/global-annual.json` : NCEI_GLOBAL_ANNUAL_URL;

/** True when the app is pointed at anything other than the real providers. */
export const IS_NON_PRODUCTION_SOURCE =
  USGS_BASE !== USGS_DEFAULT_BASE ||
  SWPC_BASE !== SWPC_DEFAULT_BASE ||
  SUPABASE_URL !== SUPABASE_DEFAULT_URL ||
  Boolean(CLIMATE_BASE) ||
  HANS_BASE !== HANS_DEFAULT_BASE ||
  COOPS_BASE !== COOPS_DEFAULT_BASE ||
  NWS_BASE !== NWS_DEFAULT_BASE ||
  NWPS_BASE !== NWPS_DEFAULT_BASE ||
  GIBS_BASE !== GIBS_DEFAULT_BASE_URL ||
  EPIC_BASE !== EPIC_DEFAULT_BASE_URL ||
  SWPC_IMAGES_BASE !== SWPC_IMAGES_DEFAULT_BASE_URL ||
  GBIF_BASE !== GBIF_DEFAULT_BASE_URL ||
  SPC_BASE !== SPC_DEFAULT_BASE_URL;

/** SWPC Kp updates every 3 hours and solar wind every minute; poll every 5 minutes. */
export const SWPC_REFRESH_MS = 300_000;

/** USGS Water Data OGC API (live river gauges); the mock server stands in for it in tests. */
export const USGS_WATER_BASE: string = import.meta.env?.VITE_USGS_WATER_BASE ?? 'https://api.waterdata.usgs.gov/ogcapi/v1';
/** USGS daily flow statistics (percentiles for each day of the year). */
export const USGS_STAT_BASE: string = import.meta.env?.VITE_USGS_STAT_BASE ?? 'https://waterservices.usgs.gov/nwis/stat';

/** Batch 1 services; the mock server stands in for them in tests. */
export const RADAR_BASE: string = import.meta.env?.VITE_RADAR_BASE ?? 'https://opengeo.ncep.noaa.gov/geoserver';
export const SLR_BASE: string = import.meta.env?.VITE_SLR_BASE ?? 'https://coast.noaa.gov/arcgis/rest/services/dc_slr';
export const EPQS_BASE: string = import.meta.env?.VITE_EPQS_BASE ?? 'https://epqs.nationalmap.gov/v1';
export const NCEI_BASE: string = import.meta.env?.VITE_NCEI_BASE ?? 'https://www.ncei.noaa.gov/access/services/data/v1';

/** EarthScope (IRIS) FDSN web services: station lists and miniSEED waveforms, CORS open. */
export const IRIS_BASE: string = import.meta.env?.VITE_IRIS_BASE ?? 'https://service.iris.edu';

/** NOAA Regional Climate Centers' ACIS web services: daily station data and 1991-2020 normals, CORS open. */
export const ACIS_BASE: string = import.meta.env?.VITE_ACIS_BASE ?? 'https://data.rcc-acis.org';
/** NOAA map services (ArcGIS): NWS HeatRisk and CPC drought outlooks, CORS open. */
export const NOAA_MAPS_BASE: string = import.meta.env?.VITE_NOAA_MAPS_BASE ?? 'https://mapservices.weather.noaa.gov';

/** CelesTrak general perturbations (orbits) service, CORS open. */
export const CELESTRAK_BASE: string = import.meta.env?.VITE_CELESTRAK_BASE ?? 'https://celestrak.org';

/** Macrostrat geologic map API (CC BY 4.0), CORS open. */
export const MACROSTRAT_BASE: string = import.meta.env?.VITE_MACROSTRAT_BASE ?? 'https://macrostrat.org/api/v2';
/** Paleobiology Database data service (CC BY 4.0), CORS open. */
export const PBDB_BASE: string = import.meta.env?.VITE_PBDB_BASE ?? 'https://paleobiodb.org/data1.2';
/** USGS Network-Linked Data Index (NHDPlus river network), CORS open. */
export const NLDI_BASE: string = import.meta.env?.VITE_NLDI_BASE ?? 'https://api.water.usgs.gov/nldi';

/** OpenFEMA API, CORS open. */
export const FEMA_BASE: string = import.meta.env?.VITE_FEMA_BASE ?? 'https://www.fema.gov';
/** US Census Bureau TIGERweb map services, CORS open. */
export const TIGERWEB_BASE: string = import.meta.env?.VITE_TIGERWEB_BASE ?? 'https://tigerweb.geo.census.gov/arcgis/rest/services';
/** FEMA National Risk Index feature services (ArcGIS Online), CORS open. */
export const NRI_BASE: string =
  import.meta.env?.VITE_NRI_BASE ?? 'https://services.arcgis.com/XG15cJAlne2vxtgt/arcgis/rest/services';

/** NASA/JPL Mars raw image feeds (Perseverance and Curiosity), CORS open. */
export const MARS_RAW_BASE: string = import.meta.env?.VITE_MARS_RAW_BASE ?? 'https://mars.nasa.gov';

/** NOAA GML global monthly methane (CORS open). */
export const CLIMATE_CH4_URL: string = CLIMATE_BASE ? `${CLIMATE_BASE}/climate/ch4_mm_gl.csv` : 'https://gml.noaa.gov/webdata/ccgg/trends/ch4/ch4_mm_gl.csv';

/** ESA/Webb images RSS (CORS open; images CC BY 4.0, credit ESA/Webb, NASA & CSA). */
export const WEBB_FEED_URL: string = import.meta.env?.VITE_WEBB_FEED_URL ?? 'https://esawebb.org/images/feed/';

/** NOAA NCEI Climate at a Glance, global land and ocean monthly anomalies (CORS open, public domain). */
export const GLOBAL_TEMP_URL: string = import.meta.env?.VITE_GLOBAL_TEMP_URL ?? 'https://www.ncei.noaa.gov/access/monitoring/climate-at-a-glance/global/time-series/globe/land_ocean/1/0/1850-2026/data.json';

/**
 * The site's public address, used in embed code that other sites paste. Change it in one place (or set
 * VITE_PUBLIC_SITE_URL) when the domain is live.
 */
// Embed codes, alert emails and share links use the domain once site.config.json says it is live.
export const PUBLIC_SITE_URL: string = (
  import.meta.env?.VITE_PUBLIC_SITE_URL ?? (siteConfig.domainLive ? siteConfig.domain : 'https://earth-space-platform.vercel.app')
).replace(/\/$/, '');

/** Where readers write to the site (privacy requests, corrections). Unset until the domain has a mailbox; the pages then leave the line out. */
// hello@planetarynow.com forwards at IONOS; VITE_CONTACT_EMAIL still overrides it.
export const CONTACT_EMAIL: string | null =
  import.meta.env?.VITE_CONTACT_EMAIL || (siteConfig as { contactEmail?: string }).contactEmail || null;

/** Open-Meteo historical archive (ERA5), CC BY 4.0, free for this non-commercial site. Fetched from the visitor's browser. */
export const OPEN_METEO_ARCHIVE_BASE: string = import.meta.env?.VITE_OPEN_METEO_ARCHIVE_BASE ?? 'https://archive-api.open-meteo.com';

/**
 * Optional ways to support the site, off until set (each needs the owner's own account):
 * VITE_TIP_URL: a tip page (Ko-fi, Buy Me a Coffee, GitHub Sponsors…); adds /support and a footer link.
 * Affiliate links live in src/data/affiliate.json and show only when that file has items.
 */
export const TIP_URL: string | null = import.meta.env?.VITE_TIP_URL || null;

/** Open-Meteo air quality API (CAMS European ensemble, for pollen). Free for this non-commercial site. */
export const OPEN_METEO_AQ_BASE: string = import.meta.env?.VITE_OPEN_METEO_AQ_BASE ?? 'https://air-quality-api.open-meteo.com';
/** Open-Meteo forecast API (free for non-commercial sites, CC BY 4.0), CORS open. */
export const OPEN_METEO_FORECAST_BASE: string = import.meta.env?.VITE_OPEN_METEO_FORECAST_BASE ?? 'https://api.open-meteo.com';
/** Open-Meteo marine API (sea temperature and waves; same free terms). */
export const OPEN_METEO_MARINE_BASE: string = import.meta.env?.VITE_OPEN_METEO_MARINE_BASE ?? 'https://marine-api.open-meteo.com';
