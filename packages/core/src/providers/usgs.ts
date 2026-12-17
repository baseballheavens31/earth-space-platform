/**
 * USGS Earthquake Hazards Program adapter.
 *
 * Endpoints used (all keyless, GeoJSON):
 *  - Summary feeds:  /earthquakes/feed/v1.0/summary/{mag}_{period}.geojson
 *  - Event detail:   /earthquakes/feed/v1.0/detail/{id}.geojson
 *  - FDSN search:    /fdsnws/event/1/query?format=geojson&...
 *
 * Design rules (spec §34, §40):
 *  - The adapter never throws on a single bad record; it returns it in
 *    `rejected` so data-quality problems are visible, not silent.
 *  - It throws `ProviderError` only when the whole response is unusable.
 *  - `fetch`, base URL and clock are injectable so the same code runs in the
 *    browser, in the ingestion worker and in tests.
 *
 * STATUS: parsing is tested against fixtures built from the documented schema.
 * It has NOT yet been verified against the live service from this build
 * environment (outbound access to USGS was blocked). See docs/STATUS.md.
 */
import * as z from 'zod/mini';
import type {
  EarthquakeEvent,
  EarthquakeExt,
  FeedResult,
  Measurement,
  PagerAlert,
  Provenance,
  RejectedRecord,
  ReviewStatus,
} from '../types';
import { ProviderError } from '../types';

export const USGS_PROVIDER_ID = 'usgs-earthquakes';
import { USGS_DEFAULT_BASE } from '../endpoints';
export { USGS_DEFAULT_BASE };
export const USGS_DIVISION_SLUG = 'earthquakes-geology';

export type UsgsMagFeed = 'significant' | '4.5' | '2.5' | '1.0' | 'all';
export type UsgsPeriod = 'hour' | 'day' | 'week' | 'month';

export const USGS_MAG_FEEDS: UsgsMagFeed[] = ['significant', '4.5', '2.5', '1.0', 'all'];
export const USGS_PERIODS: UsgsPeriod[] = ['hour', 'day', 'week', 'month'];

// zod/mini: the same checks as classic zod with a much smaller footprint, because this parser runs on
// the home page and ships in the main script.
const nn = z.optional(z.nullable(z.number()));
const ns = z.optional(z.nullable(z.string()));

const propertiesSchema = z.looseObject({
  mag: z.nullable(z.number()),
  place: ns,
  time: z.number(),
  updated: nn,
  url: ns,
  detail: ns,
  felt: nn,
  cdi: nn,
  mmi: nn,
  alert: ns,
  status: ns,
  tsunami: nn,
  sig: nn,
  net: ns,
  magType: ns,
  type: ns,
  title: ns,
  nst: nn,
  dmin: nn,
  rms: nn,
  gap: nn,
});

const featureSchema = z.object({
  type: z.literal('Feature'),
  id: z.string().check(z.minLength(1)),
  properties: propertiesSchema,
  geometry: z.object({
    type: z.literal('Point'),
    coordinates: z.array(z.nullable(z.number())).check(z.minLength(2)),
  }),
});

const collectionSchema = z.object({
  type: z.literal('FeatureCollection'),
  metadata: z.optional(
    z.looseObject({
      generated: z.optional(z.nullable(z.number())),
      title: ns,
      count: nn,
    }),
  ),
  features: z.array(z.unknown()),
});

type Feature = z.infer<typeof featureSchema>;

export interface FetchOptions {
  baseUrl?: string;
  fetch?: typeof fetch;
  signal?: AbortSignal;
  now?: () => Date;
}

interface ParseContext {
  fetchedAt: string;
  sourceUrl: string;
  generatedAt: string | null;
}

const EVENT_ID_RE = /^[A-Za-z0-9_-]{3,40}$/;

export function isValidEventId(id: string): boolean {
  return EVENT_ID_RE.test(id);
}

export function usgsFeedUrl(mag: UsgsMagFeed, period: UsgsPeriod, baseUrl: string = USGS_DEFAULT_BASE): string {
  return `${baseUrl}/earthquakes/feed/v1.0/summary/${mag}_${period}.geojson`;
}

export function usgsDetailUrl(id: string, baseUrl: string = USGS_DEFAULT_BASE): string {
  if (!isValidEventId(id)) throw new ProviderError('not-found', 'That is not a valid earthquake event ID.');
  return `${baseUrl}/earthquakes/feed/v1.0/detail/${id}.geojson`;
}

function provenance(ctx: ParseContext): Provenance {
  return {
    providerId: USGS_PROVIDER_ID,
    providerName: 'U.S. Geological Survey (USGS), Earthquake Hazards Program',
    url: ctx.sourceUrl,
    license: 'U.S. Government work (public domain). Credit USGS.',
    attribution: 'Earthquake data: U.S. Geological Survey, Earthquake Hazards Program.',
    fetchedAt: ctx.fetchedAt,
    sourceGeneratedAt: ctx.generatedAt,
  };
}

function toIso(ms: number | null | undefined): string | null {
  if (ms === null || ms === undefined || !Number.isFinite(ms)) return null;
  const d = new Date(ms);
  return Number.isNaN(d.getTime()) ? null : d.toISOString();
}

function reviewStatus(s: string | null | undefined): ReviewStatus {
  if (s === 'automatic' || s === 'reviewed' || s === 'deleted') return s;
  return 'unknown';
}

function pagerAlert(a: string | null | undefined): PagerAlert | null {
  return a === 'green' || a === 'yellow' || a === 'orange' || a === 'red' ? a : null;
}

type Mapped = { ok: true; event: EarthquakeEvent } | { ok: false; rejected: RejectedRecord };

function mapFeature(feature: Feature, ctx: ParseContext): Mapped {
  const p = feature.properties;
  const [lonRaw, latRaw, depthRaw] = feature.geometry.coordinates;
  const lon = lonRaw ?? NaN;
  const lat = latRaw ?? NaN;
  if (!(lat >= -90 && lat <= 90) || !(lon >= -180 && lon <= 180)) {
    return { ok: false, rejected: { providerEventId: feature.id, reason: 'Coordinates are missing or out of range.' } };
  }
  const occurredAt = toIso(p.time);
  if (!occurredAt) {
    return { ok: false, rejected: { providerEventId: feature.id, reason: 'Event time is missing or invalid.' } };
  }

  const magnitude = p.mag ?? null;
  const depthKm = typeof depthRaw === 'number' && Number.isFinite(depthRaw) ? depthRaw : null;
  const place = p.place ?? null;

  const measurements: Measurement[] = [];
  if (magnitude !== null) {
    measurements.push({
      key: 'magnitude',
      label: 'Magnitude',
      value: magnitude,
      unit: p.magType ? `M${p.magType}` : 'M',
      kind: 'observation',
      note: 'Estimated from recorded seismic waves. May be revised as more data arrive.',
    });
  }
  if (depthKm !== null) {
    measurements.push({ key: 'depth', label: 'Depth', value: depthKm, unit: 'km', kind: 'observation' });
  }
  if (p.sig != null) measurements.push({ key: 'significance', label: 'Significance', value: p.sig, kind: 'interpretation' });
  if (p.felt != null) measurements.push({ key: 'felt', label: 'Felt reports', value: p.felt, kind: 'observation' });

  const ext: EarthquakeExt = {
    magnitude,
    magnitudeType: p.magType ?? null,
    significance: p.sig ?? null,
    feltReports: p.felt ?? null,
    cdi: p.cdi ?? null,
    mmi: p.mmi ?? null,
    pagerAlert: pagerAlert(p.alert),
    tsunamiFlag: p.tsunami === 1,
    network: p.net ?? null,
    stationsUsed: p.nst ?? null,
    azimuthalGapDeg: p.gap ?? null,
    nearestStationDeg: p.dmin ?? null,
    rmsSeconds: p.rms ?? null,
    eventPageUrl: p.url ?? null,
    detailUrl: p.detail ?? null,
  };

  const title = p.title ?? (magnitude !== null ? `M ${magnitude.toFixed(1)} - ${place ?? 'Unknown location'}` : (place ?? 'Earthquake'));

  return {
    ok: true,
    event: {
      id: `${USGS_PROVIDER_ID}:${feature.id}`,
      providerEventId: feature.id,
      divisionSlug: USGS_DIVISION_SLUG,
      kind: p.type ?? 'earthquake',
      title,
      place,
      occurredAt,
      updatedAt: toIso(p.updated),
      status: reviewStatus(p.status),
      location: { lat, lon, depthKm },
      measurements,
      provenance: provenance(ctx),
      ext,
    },
  };
}

export function parseUsgsFeed(json: unknown, opts: { fetchedAt: string; sourceUrl: string }): FeedResult<EarthquakeEvent> {
  const top = collectionSchema.safeParse(json);
  if (!top.success) {
    throw new ProviderError('schema', 'The earthquake service returned data in an unexpected format.');
  }
  const generatedAt = toIso(top.data.metadata?.generated ?? null);
  const ctx: ParseContext = { fetchedAt: opts.fetchedAt, sourceUrl: opts.sourceUrl, generatedAt };

  const events: EarthquakeEvent[] = [];
  const rejected: RejectedRecord[] = [];
  for (const raw of top.data.features) {
    const parsed = featureSchema.safeParse(raw);
    if (!parsed.success) {
      const maybeId = typeof (raw as { id?: unknown })?.id === 'string' ? (raw as { id: string }).id : null;
      rejected.push({ providerEventId: maybeId, reason: 'Record does not match the expected earthquake format.' });
      continue;
    }
    const mapped = mapFeature(parsed.data, ctx);
    if (mapped.ok) events.push(mapped.event);
    else rejected.push(mapped.rejected);
  }

  return {
    events,
    rejected,
    feedTitle: top.data.metadata?.title ?? null,
    generatedAt,
    fetchedAt: opts.fetchedAt,
    sourceUrl: opts.sourceUrl,
  };
}

/** Parses the single-feature response of the event detail endpoint. */
export function parseUsgsEvent(json: unknown, opts: { fetchedAt: string; sourceUrl: string }): EarthquakeEvent {
  const parsed = featureSchema.safeParse(json);
  if (!parsed.success) {
    throw new ProviderError('schema', 'The earthquake service returned an event in an unexpected format.');
  }
  const mapped = mapFeature(parsed.data, { ...opts, generatedAt: null });
  if (!mapped.ok) throw new ProviderError('schema', mapped.rejected.reason);
  return mapped.event;
}

async function getJson(url: string, opts: FetchOptions): Promise<unknown> {
  const doFetch = opts.fetch ?? globalThis.fetch;
  let res: Response;
  try {
    res = await doFetch(url, { signal: opts.signal });
  } catch (err) {
    if ((err as { name?: string })?.name === 'AbortError') throw new ProviderError('aborted', 'Request cancelled.');
    throw new ProviderError('network', 'Could not reach the USGS earthquake service. Check your connection and try again.');
  }
  if (res.status === 404) throw new ProviderError('not-found', 'The earthquake service has no record at this address.', 404);
  if (!res.ok) {
    throw new ProviderError('http', `The USGS earthquake service responded with an error (HTTP ${res.status}).`, res.status);
  }
  try {
    return await res.json();
  } catch {
    throw new ProviderError('schema', 'The earthquake service returned a response that was not valid JSON.');
  }
}

export async function fetchUsgsFeed(mag: UsgsMagFeed, period: UsgsPeriod, opts: FetchOptions = {}): Promise<FeedResult<EarthquakeEvent>> {
  const url = usgsFeedUrl(mag, period, opts.baseUrl);
  const fetchedAt = (opts.now?.() ?? new Date()).toISOString();
  const json = await getJson(url, opts);
  return parseUsgsFeed(json, { fetchedAt, sourceUrl: url });
}

export async function fetchUsgsEvent(id: string, opts: FetchOptions = {}): Promise<EarthquakeEvent> {
  const url = usgsDetailUrl(id, opts.baseUrl);
  const fetchedAt = (opts.now?.() ?? new Date()).toISOString();
  const json = await getJson(url, opts);
  return parseUsgsEvent(json, { fetchedAt, sourceUrl: url });
}

export interface NearbyQuery {
  lat: number;
  lon: number;
  radiusKm: number;
  days: number;
  minMagnitude: number;
  limit?: number;
}

export function usgsNearbyUrl(q: NearbyQuery, now: Date, baseUrl: string = USGS_DEFAULT_BASE): string {
  const start = new Date(now.getTime() - q.days * 86_400_000);
  const params = new URLSearchParams({
    format: 'geojson',
    latitude: q.lat.toFixed(4),
    longitude: q.lon.toFixed(4),
    maxradiuskm: String(Math.min(Math.max(q.radiusKm, 1), 20001)),
    starttime: start.toISOString().slice(0, 19),
    minmagnitude: String(q.minMagnitude),
    orderby: 'time',
    limit: String(q.limit ?? 200),
  });
  return `${baseUrl}/fdsnws/event/1/query?${params.toString()}`;
}

export async function fetchUsgsNearby(q: NearbyQuery, opts: FetchOptions = {}): Promise<FeedResult<EarthquakeEvent>> {
  const now = opts.now?.() ?? new Date();
  const url = usgsNearbyUrl(q, now, opts.baseUrl);
  const json = await getJson(url, opts);
  return parseUsgsFeed(json, { fetchedAt: now.toISOString(), sourceUrl: url });
}
