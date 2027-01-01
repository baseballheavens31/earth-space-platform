import { ProviderError } from '@esi/core';
import { SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL } from './config';

export interface CachedDataset {
  datasetId: string;
  sourceUrl: string;
  fetchedAt: string;
  body: unknown;
}

/**
 * Read one provider file that our database refreshes on a schedule (public.provider_cache).
 * Used for providers browsers cannot call directly (JPL, CelesTrak).
 */
export async function fetchCached(datasetId: string, signal?: AbortSignal): Promise<CachedDataset> {
  const url = `${SUPABASE_URL}/rest/v1/provider_cache?dataset_id=eq.${encodeURIComponent(datasetId)}&select=dataset_id,source_url,fetched_at,body`;
  let res: Response;
  try {
    res = await fetch(url, { signal, headers: { apikey: SUPABASE_PUBLISHABLE_KEY, Accept: 'application/json' } });
  } catch (err) {
    if ((err as { name?: string })?.name === 'AbortError') throw new ProviderError('aborted', 'Request cancelled.');
    throw new ProviderError('network', 'Could not reach our data service. Check your connection and try again.');
  }
  if (!res.ok) throw new ProviderError('http', `Our data service responded with an error (HTTP ${res.status}).`, res.status);
  const rows = (await res.json().catch(() => null)) as
    { dataset_id: string; source_url: string; fetched_at: string; body: unknown }[] | null;
  const row = Array.isArray(rows) ? rows[0] : undefined;
  if (!row) throw new ProviderError('not-found', 'This dataset has not been loaded yet.');
  return { datasetId: row.dataset_id, sourceUrl: row.source_url, fetchedAt: row.fetched_at, body: row.body };
}

/** Chance of visible aurora at a place, from public.aurora_at (NOAA OVATION grid refreshed every 10 minutes). */
export async function fetchAuroraAt(lat: number, lon: number, signal?: AbortSignal): Promise<unknown> {
  let res: Response;
  try {
    res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/aurora_at`, {
      method: 'POST',
      signal,
      headers: { apikey: SUPABASE_PUBLISHABLE_KEY, 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ p_lat: lat, p_lon: lon }),
    });
  } catch (err) {
    if ((err as { name?: string })?.name === 'AbortError') throw new ProviderError('aborted', 'Request cancelled.');
    throw new ProviderError('network', 'Could not reach our data service. Check your connection and try again.');
  }
  if (!res.ok) throw new ProviderError('http', `Our data service responded with an error (HTTP ${res.status}).`, res.status);
  return res.json();
}

/** Nearest NOAA tide stations to a point (public.tide_stations_near); empty away from US coasts. */
export async function fetchTideStationsNear(lat: number, lon: number, signal?: AbortSignal, maxKm = 40): Promise<unknown> {
  let res: Response;
  try {
    res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/tide_stations_near`, {
      method: 'POST',
      signal,
      headers: { apikey: SUPABASE_PUBLISHABLE_KEY, 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ p_lat: lat, p_lon: lon, p_max_km: maxKm }),
    });
  } catch (err) {
    if ((err as { name?: string })?.name === 'AbortError') throw new ProviderError('aborted', 'Request cancelled.');
    throw new ProviderError('network', 'Could not reach our data service. Check your connection and try again.');
  }
  if (!res.ok) throw new ProviderError('http', `Our data service responded with an error (HTTP ${res.status}).`, res.status);
  return res.json();
}

/**
 * NASA FIRMS satellite hotspots near a place, through our `firms` server function (which holds the MAP_KEY).
 * Resolves to null when the function is not configured yet, so the page shows no hotspot section at all.
 */
export async function fetchFirms(
  lat: number,
  lon: number,
  signal?: AbortSignal,
): Promise<{ csv: Record<string, string>; fetchedAt: string } | null> {
  let res: Response;
  try {
    res = await fetch(`${SUPABASE_URL}/functions/v1/firms?lat=${lat.toFixed(2)}&lon=${lon.toFixed(2)}`, {
      signal,
      headers: { apikey: SUPABASE_PUBLISHABLE_KEY },
    });
  } catch (err) {
    if ((err as { name?: string })?.name === 'AbortError') throw new ProviderError('aborted', 'Request cancelled.');
    throw new ProviderError('network', 'Could not reach our data service. Check your connection and try again.');
  }
  if (!res.ok) throw new ProviderError('http', `Satellite hotspots are unavailable right now (HTTP ${res.status}).`, res.status);
  const body = (await res.json().catch(() => null)) as { configured?: boolean; csv?: Record<string, string>; fetchedAt?: string } | null;
  if (!body || body.configured === false || !body.csv) return null;
  return { csv: body.csv, fetchedAt: body.fetchedAt ?? new Date().toISOString() };
}

/**
 * Current air quality near a place from AirNow, through our `airnow` server function (which holds the key).
 * Resolves to null when the function is not configured yet, so callers show nothing rather than an error.
 */
export async function fetchAirNow(lat: number, lon: number, signal?: AbortSignal): Promise<unknown | null> {
  let res: Response;
  try {
    res = await fetch(`${SUPABASE_URL}/functions/v1/airnow?lat=${lat.toFixed(2)}&lon=${lon.toFixed(2)}`, {
      signal,
      headers: { apikey: SUPABASE_PUBLISHABLE_KEY },
    });
  } catch (err) {
    if ((err as { name?: string })?.name === 'AbortError') throw new ProviderError('aborted', 'Request cancelled.');
    throw new ProviderError('network', 'Could not reach our data service. Check your connection and try again.');
  }
  if (!res.ok) throw new ProviderError('http', `Air quality readings are unavailable right now (HTTP ${res.status}).`, res.status);
  const body = (await res.json().catch(() => null)) as { configured?: boolean } | null;
  return body && body.configured === false ? null : body;
}

/** Several cached datasets in one request; datasets not loaded yet are simply missing from the map. */
export async function fetchCachedMany(datasetIds: string[], signal?: AbortSignal): Promise<Map<string, CachedDataset>> {
  const list = datasetIds.map((d) => `"${d.replace(/"/g, '')}"`).join(',');
  const url = `${SUPABASE_URL}/rest/v1/provider_cache?dataset_id=in.(${encodeURIComponent(list)})&select=dataset_id,source_url,fetched_at,body`;
  let res: Response;
  try {
    res = await fetch(url, { signal, headers: { apikey: SUPABASE_PUBLISHABLE_KEY, Accept: 'application/json' } });
  } catch (err) {
    if ((err as { name?: string })?.name === 'AbortError') throw new ProviderError('aborted', 'Request cancelled.');
    throw new ProviderError('network', 'Could not reach our data service. Check your connection and try again.');
  }
  if (!res.ok) throw new ProviderError('http', `Our data service responded with an error (HTTP ${res.status}).`, res.status);
  const rows = (await res.json().catch(() => null)) as
    { dataset_id: string; source_url: string; fetched_at: string; body: unknown }[] | null;
  const out = new Map<string, CachedDataset>();
  for (const r of Array.isArray(rows) ? rows : [])
    out.set(r.dataset_id, { datasetId: r.dataset_id, sourceUrl: r.source_url, fetchedAt: r.fetched_at, body: r.body });
  return out;
}

/** Call one of our read-only database functions (public RPCs granted to anon). */
export async function callRpc<T>(name: string, args: Record<string, unknown>, signal?: AbortSignal): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/${name}`, {
      method: 'POST',
      signal,
      headers: { apikey: SUPABASE_PUBLISHABLE_KEY, 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(args),
    });
  } catch (err) {
    if ((err as { name?: string })?.name === 'AbortError') throw new ProviderError('aborted', 'Request cancelled.');
    throw new ProviderError('network', 'Could not reach our data service. Check your connection and try again.');
  }
  if (!res.ok) throw new ProviderError('http', `Our data service responded with an error (HTTP ${res.status}).`, res.status);
  return res.json() as Promise<T>;
}
