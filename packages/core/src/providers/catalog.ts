/**
 * Provider catalogue: the single source of truth for what we know about each
 * data provider's access rules. It feeds the `providers` seed rows and
 * docs/04-providers-and-licensing.md.
 *
 * IMPORTANT: facts below come from public documentation and secondary sources
 * read during the Phase 0 audit (Dec 2026). `commercialUse: 'unverified'` means
 * a human has NOT yet read the provider's current terms for our use case. Do not
 * flip a value without recording who checked and when (`verifiedAt`).
 */
export type CommercialUse = 'permitted' | 'restricted' | 'unverified';

export interface ProviderInfo {
  id: string;
  name: string;
  homepageUrl: string;
  requiresKey: boolean;
  /** Plain-language licence summary as understood so far. */
  licenseSummary: string;
  attributionText: string;
  commercialUse: CommercialUse;
  rateLimitNote: string;
  /** Things that will bite an integration. */
  integrationNotes: string[];
  /** ISO date a human verified the terms, or null. */
  verifiedAt: string | null;
  /** First roadmap phase that uses it. */
  phase: number;
}

export const PROVIDER_CATALOG: ProviderInfo[] = [
  {
    id: 'usgs-earthquakes',
    name: 'USGS Earthquake Hazards Program',
    homepageUrl: 'https://earthquake.usgs.gov/',
    requiresKey: false,
    licenseSummary: 'U.S. Government work, generally public domain. Credit USGS. Third-party content on USGS pages may differ.',
    attributionText: 'Earthquake data: U.S. Geological Survey, Earthquake Hazards Program.',
    commercialUse: 'unverified',
    rateLimitNote:
      'No key. Summary feeds regenerate about every minute; automated apps are told to prefer the GeoJSON feeds over the search API.',
    integrationNotes: [
      'Use summary GeoJSON feeds for live data and /fdsnws/event/1/query for history.',
      'Events are revised and sometimes deleted: store revisions, never assume immutability.',
      'Catalogue completeness varies by region; do not present counts as global rates.',
    ],
    verifiedAt: null,
    phase: 2,
  },
  {
    id: 'nws-api',
    name: 'NOAA National Weather Service API',
    homepageUrl: 'https://www.weather.gov/documentation/services-web-api',
    requiresKey: false,
    licenseSummary: 'Free U.S. Government data, described in its documentation as open data.',
    attributionText: 'Weather data: NOAA National Weather Service.',
    commercialUse: 'unverified',
    rateLimitNote: 'Rate limit is not published; throttled requests usually clear within about 5 seconds.',
    integrationNotes: [
      'A descriptive User-Agent with a contact is required; browsers cannot set it, so call from a server.',
      'United States only.',
      'Resolve /points once per location and cache the grid and office, then follow returned URLs.',
      'Caching and rate limiting use the User-Agent as part of the key.',
    ],
    verifiedAt: null,
    phase: 4,
  },
  {
    id: 'noaa-swpc',
    name: 'NOAA Space Weather Prediction Center',
    homepageUrl: 'https://www.swpc.noaa.gov/products-and-data',
    requiresKey: false,
    licenseSummary: 'U.S. Government data. Historical archive at NOAA NCEI.',
    attributionText: 'Space weather data: NOAA Space Weather Prediction Center.',
    commercialUse: 'unverified',
    rateLimitNote:
      'Static JSON/text/image files on a fixed cadence (1 minute to daily). No published limit; cache and respect refresh intervals.',
    integrationNotes: [
      'JSON structures change: SWPC announced reformatting of several products (Service Change Notice 26-21). Validate every payload and alert on schema drift.',
      'Use NCEI for long-term history.',
    ],
    verifiedAt: null,
    phase: 2,
  },
  {
    id: 'nasa-open-apis',
    name: 'NASA Open APIs (api.nasa.gov), including DONKI',
    homepageUrl: 'https://api.nasa.gov/',
    requiresKey: true,
    licenseSummary: 'NASA open data. Confirm per dataset, especially imagery.',
    attributionText: 'Data: NASA.',
    commercialUse: 'unverified',
    rateLimitNote: 'Free key: 1,000 requests/hour shared across api.nasa.gov. DEMO_KEY: 30/hour and 50/day per IP.',
    integrationNotes: ['Keep the key server-side.', 'Read X-RateLimit-Remaining headers and back off.'],
    verifiedAt: null,
    phase: 2,
  },
  {
    id: 'nasa-eonet',
    name: 'NASA EONET (natural event tracker)',
    homepageUrl: 'https://eonet.gsfc.nasa.gov/',
    requiresKey: false,
    licenseSummary: 'NASA open data. Event metadata only; linked imagery has its own terms.',
    attributionText: 'Event data: NASA EONET.',
    commercialUse: 'unverified',
    rateLimitNote: 'Separate rate-limit pool from api.nasa.gov. API v3 is the current stable release.',
    integrationNotes: ['Good for a cross-hazard event index; verify data quality per source before relying on it.'],
    verifiedAt: null,
    phase: 2,
  },
  {
    id: 'nasa-firms',
    name: 'NASA FIRMS (active fire data)',
    homepageUrl: 'https://firms.modaps.eosdis.nasa.gov/api/',
    requiresKey: true,
    licenseSummary: 'NASA open data; acknowledgement text requested.',
    attributionText:
      "We acknowledge the use of data and/or imagery from NASA's Fire Information for Resource Management System (FIRMS), part of NASA's Land, Atmosphere Near real-time Capability for Earth observations (LANCE).",
    commercialUse: 'unverified',
    rateLimitNote: 'Free MAP_KEY: 5,000 transactions per 10-minute interval; large requests can count as several.',
    integrationNotes: [
      'Each day of range counts as a transaction.',
      'Prefer area queries and cache results; 504s have been reported under load.',
    ],
    verifiedAt: null,
    phase: 2,
  },
  {
    id: 'celestrak',
    name: 'CelesTrak (orbital elements)',
    homepageUrl: 'https://celestrak.org/',
    requiresKey: false,
    licenseSummary:
      'Free public use under a usage policy. Space-Track has a separate data-use agreement limiting redistribution of the raw catalogue.',
    attributionText: 'Orbital data: CelesTrak.',
    commercialUse: 'unverified',
    rateLimitNote: 'Fair use: about one download per update cycle (roughly every 2 hours). Limits are being enforced for large sets.',
    integrationNotes: [
      'Use OMM/JSON/XML formats: legacy TLE cannot represent catalogue numbers above 99999.',
      'Cache for the update cycle; never poll per visitor.',
    ],
    verifiedAt: null,
    phase: 4,
  },
  {
    id: 'jpl-ssd-cneos',
    name: 'NASA/JPL SSD and CNEOS APIs',
    homepageUrl: 'https://ssd-api.jpl.nasa.gov/',
    requiresKey: false,
    licenseSummary: 'NASA/JPL public data.',
    attributionText: 'Small-body data: NASA/JPL Solar System Dynamics and CNEOS.',
    commercialUse: 'unverified',
    rateLimitNote: 'Separate pool from api.nasa.gov. Limits not verified.',
    integrationNotes: ['Close-approach (CAD), SBDB, Sentry and Scout endpoints cover asteroid and impact-risk needs.'],
    verifiedAt: null,
    phase: 4,
  },
  {
    id: 'open-meteo',
    name: 'Open-Meteo',
    homepageUrl: 'https://open-meteo.com/',
    requiresKey: false,
    licenseSummary:
      'Data is CC BY 4.0 (attribution required). The free API is for non-commercial use only; websites or apps with ads or subscriptions count as commercial.',
    attributionText: 'Weather data by Open-Meteo.com.',
    commercialUse: 'restricted',
    rateLimitNote: 'Free tier: under 10,000 calls/day, 5,000/hour, 600/minute. Commercial use needs a paid plan.',
    integrationNotes: [
      'Terms checked 27 Dec 2026: free use is allowed for non-profit sites without ads or subscriptions, which this site is. Adding ads or subscriptions would need a paid plan.',
      'Used for the 2027 eclipse cloud statistics (ERA5 via the archive API, precomputed once into web/src/data/eclipse-2027-clouds.json) and for per-visitor climate lookups.',
      'Also used from the visitor browser for the pollen (air quality API), sunset (forecast API) and sea temperature and waves (marine API) pages.',
      'Alternative: NOAA GFS/NWS data directly (public) or another licensed provider.',
    ],
    verifiedAt: '2026-12-27',
    phase: 4,
  },
  {
    id: 'fema-nri',
    name: 'FEMA National Risk Index',
    homepageUrl: 'https://hazards.fema.gov/nri/',
    requiresKey: false,
    licenseSummary: 'US federal government data, public domain. Credit FEMA as the source.',
    attributionText: 'Data: FEMA National Risk Index.',
    commercialUse: 'permitted',
    rateLimitNote: 'Served from FEMA’s ArcGIS Online feature services; no published limit. One query per place lookup.',
    integrationNotes: [
      'Census-tract layer National_Risk_Index_Census_Tracts, queried by point from the browser (CORS open). December 2025 release has 18 hazards; riverine flooding became inland flooding (IFLD).',
      'Used by /natural-hazard-risk and its translations. A planning index, not a warning.',
    ],
    verifiedAt: '2026-12-27',
    phase: 4,
  },
];

export function getProvider(id: string): ProviderInfo | undefined {
  return PROVIDER_CATALOG.find((p) => p.id === id);
}
