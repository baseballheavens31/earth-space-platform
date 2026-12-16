/**
 * Common event foundation (spec §17).
 * Every discipline-specific event (earthquake, wildfire, CME, ...) shares this
 * envelope and adds its own typed extension in `ext`.
 */

/** How a number was produced. The UI must never blur these (spec §2.G). */
export type DataKind =
  | 'observation'
  | 'forecast'
  | 'projection'
  | 'simulation'
  | 'interpretation';

export interface Provenance {
  /** Stable provider id, e.g. "usgs-earthquakes". */
  providerId: string;
  providerName: string;
  /** Canonical upstream URL for this record or feed. */
  url: string;
  /** Short plain-language licence summary. Not legal advice; see docs/04. */
  license: string;
  /** Attribution text we display next to the data. */
  attribution: string;
  /** When WE retrieved the data (ISO 8601 UTC). */
  fetchedAt: string;
  /** When the provider says the feed/record was generated (ISO 8601 UTC). */
  sourceGeneratedAt: string | null;
}

export interface Measurement {
  key: string;
  label: string;
  value: number | string | null;
  unit?: string;
  kind: DataKind;
  note?: string;
}

export interface GeoPoint {
  lat: number;
  lon: number;
  /** Kilometres below the surface where applicable. */
  depthKm: number | null;
}

export type ReviewStatus = 'automatic' | 'reviewed' | 'deleted' | 'unknown';

export interface EarthEvent<TExt = unknown> {
  /** Globally unique: `${providerId}:${providerEventId}`. URLs use `providerEventId`. */
  id: string;
  providerEventId: string;
  divisionSlug: string;
  /** Provider's event type, e.g. "earthquake", "quarry blast". */
  kind: string;
  title: string;
  place: string | null;
  occurredAt: string;
  updatedAt: string | null;
  status: ReviewStatus;
  location: GeoPoint;
  measurements: Measurement[];
  provenance: Provenance;
  ext: TExt;
}

export type PagerAlert = 'green' | 'yellow' | 'orange' | 'red';

export interface EarthquakeExt {
  magnitude: number | null;
  magnitudeType: string | null;
  /** USGS "significance" 0-1000+. Larger = more significant. */
  significance: number | null;
  feltReports: number | null;
  /** Community Determined Intensity (Did You Feel It?). */
  cdi: number | null;
  /** Instrumental intensity from ShakeMap. */
  mmi: number | null;
  pagerAlert: PagerAlert | null;
  /**
   * USGS tsunami flag. IMPORTANT: 1 only means "oceanic-region event of a
   * size where tsunami warning centres should be consulted". It does NOT mean
   * a tsunami occurred or will occur.
   */
  tsunamiFlag: boolean;
  network: string | null;
  stationsUsed: number | null;
  azimuthalGapDeg: number | null;
  nearestStationDeg: number | null;
  rmsSeconds: number | null;
  eventPageUrl: string | null;
  detailUrl: string | null;
}

export type EarthquakeEvent = EarthEvent<EarthquakeExt>;

/** A record we refused to ingest, kept for data-quality reporting. */
export interface RejectedRecord {
  providerEventId: string | null;
  reason: string;
}

export interface FeedResult<TEvent> {
  events: TEvent[];
  rejected: RejectedRecord[];
  feedTitle: string | null;
  /** Provider-reported generation time (ISO) or null if absent. */
  generatedAt: string | null;
  fetchedAt: string;
  sourceUrl: string;
}

export type ProviderErrorKind = 'network' | 'http' | 'schema' | 'not-found' | 'aborted';

export class ProviderError extends Error {
  readonly kind: ProviderErrorKind;
  readonly status: number | null;
  constructor(kind: ProviderErrorKind, message: string, status: number | null = null) {
    super(message);
    this.name = 'ProviderError';
    this.kind = kind;
    this.status = status;
  }
}
