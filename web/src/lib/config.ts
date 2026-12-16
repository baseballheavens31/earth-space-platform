import { SWPC_DEFAULT_BASE, USGS_DEFAULT_BASE } from '@esi/core';

/** Real USGS by default. The mock server is only ever used by pointing this at it for local verification. */
export const USGS_BASE: string = import.meta.env.VITE_USGS_BASE ?? USGS_DEFAULT_BASE;

/**
 * Development-grade basemap. OpenFreeMap is free and keyless, with no uptime
 * guarantee. Production needs a provider with an SLA (docs/04, docs/07).
 */
export const BASEMAP_STYLE: string = import.meta.env.VITE_BASEMAP_STYLE ?? 'https://tiles.openfreemap.org/styles/liberty';

/** USGS regenerates feeds about once a minute; browsers poll far less often. */
export const REFRESH_MS = 120_000;

/** Real NOAA SWPC by default; overridden only for local verification against the mock server. */
export const SWPC_BASE: string = import.meta.env.VITE_SWPC_BASE ?? SWPC_DEFAULT_BASE;

/** True when the app is pointed at anything other than the real providers. */
export const IS_NON_PRODUCTION_SOURCE = USGS_BASE !== USGS_DEFAULT_BASE || SWPC_BASE !== SWPC_DEFAULT_BASE;

/** SWPC Kp updates every 3 hours and solar wind every minute; poll every 5 minutes. */
export const SWPC_REFRESH_MS = 300_000;
