import type { EarthquakeEvent, RejectedRecord } from '@esi/core';

/** Fields we watch for provider revisions. Anything else changing is not worth a history row. */
export interface Snapshot {
  magnitude: number | null;
  magnitudeType: string | null;
  depthKm: number | null;
  lat: number;
  lon: number;
  status: string;
  place: string | null;
  pagerAlert: string | null;
  tsunamiFlag: boolean;
}

const r = (n: number | null, places: number): number | null => (n === null ? null : Math.round(n * 10 ** places) / 10 ** places);

export function snapshotOf(e: EarthquakeEvent): Snapshot {
  return {
    magnitude: r(e.ext.magnitude, 2),
    magnitudeType: e.ext.magnitudeType,
    depthKm: r(e.location.depthKm, 3),
    lat: r(e.location.lat, 6) as number,
    lon: r(e.location.lon, 6) as number,
    status: e.status,
    place: e.place,
    pagerAlert: e.ext.pagerAlert,
    tsunamiFlag: e.ext.tsunamiFlag,
  };
}

export type Changes = Record<string, { from: unknown; to: unknown }>;

export function diffSnapshots(prev: Snapshot, next: Snapshot): Changes {
  const out: Changes = {};
  for (const key of Object.keys(next) as (keyof Snapshot)[]) {
    if (prev[key] !== next[key]) out[key] = { from: prev[key], to: next[key] };
  }
  return out;
}

export interface EventRow {
  id: string;
  provider_id: string;
  dataset_id: string;
  provider_event_id: string;
  division_slug: string;
  kind: string;
  title: string;
  place: string | null;
  occurred_at: string;
  provider_updated_at: string | null;
  status: string;
  lat: number;
  lon: number;
  depth_km: number | null;
  last_seen_at: string;
  source_generated_at: string | null;
}

export interface EarthquakeRow {
  event_id: string;
  magnitude: number | null;
  magnitude_type: string | null;
  significance: number | null;
  felt_reports: number | null;
  cdi: number | null;
  mmi: number | null;
  pager_alert: string | null;
  tsunami_flag: boolean;
  network: string | null;
  stations_used: number | null;
  azimuthal_gap_deg: number | null;
  nearest_station_deg: number | null;
  rms_seconds: number | null;
  event_page_url: string | null;
}

export function toEventRow(e: EarthquakeEvent, datasetId: string, seenAt: string): EventRow {
  return {
    id: e.id,
    provider_id: e.provenance.providerId,
    dataset_id: datasetId,
    provider_event_id: e.providerEventId,
    division_slug: e.divisionSlug,
    kind: e.kind,
    title: e.title,
    place: e.place,
    occurred_at: e.occurredAt,
    provider_updated_at: e.updatedAt,
    status: e.status,
    lat: e.location.lat,
    lon: e.location.lon,
    depth_km: e.location.depthKm,
    last_seen_at: seenAt,
    source_generated_at: e.provenance.sourceGeneratedAt,
  };
}

export function toEarthquakeRow(e: EarthquakeEvent): EarthquakeRow {
  const x = e.ext;
  return {
    event_id: e.id,
    magnitude: x.magnitude,
    magnitude_type: x.magnitudeType,
    significance: x.significance,
    felt_reports: x.feltReports,
    cdi: x.cdi,
    mmi: x.mmi,
    pager_alert: x.pagerAlert,
    tsunami_flag: x.tsunamiFlag,
    network: x.network,
    stations_used: x.stationsUsed,
    azimuthal_gap_deg: x.azimuthalGapDeg,
    nearest_station_deg: x.nearestStationDeg,
    rms_seconds: x.rmsSeconds,
    event_page_url: x.eventPageUrl,
  };
}

export interface UpdateRow {
  event_id: string;
  ingestion_run_id: string;
  changed_fields: Changes;
  snapshot: Snapshot;
}

export interface RunSummary {
  runId: string;
  fetched: number;
  accepted: number;
  rejected: number;
  created: number;
  changed: number;
  /** True when the feed content was byte-identical to a previous run and was skipped. */
  unchanged: boolean;
}

/** Everything the orchestrator needs from a database. Implemented for Supabase and in memory (tests). */
export interface Store {
  startRun(datasetId: string, requestUrl: string): Promise<string>;
  /** Returns false when identical content was already stored for this dataset. */
  saveRawPayload(input: { runId: string; datasetId: string; sha256: string; byteSize: number; rawText: string }): Promise<boolean>;
  loadSnapshots(eventIds: string[]): Promise<Map<string, Snapshot>>;
  upsertEvents(events: EventRow[], earthquakes: EarthquakeRow[]): Promise<void>;
  insertUpdates(rows: UpdateRow[]): Promise<void>;
  insertQuality(runId: string, rejected: RejectedRecord[]): Promise<void>;
  /** Ids of stored, not-deleted events for a dataset that occurred at or after `sinceIso` with magnitude >= `minMag`. */
  listActiveEventIds(datasetId: string, sinceIso: string, minMag: number): Promise<string[]>;
  /** Mark events deleted and record why, as revision rows. */
  markDeleted(eventIds: string[], runId: string, reason: string): Promise<void>;
  finishRun(
    runId: string,
    result: {
      status: 'succeeded' | 'partial' | 'failed';
      httpStatus: number | null;
      sourceGeneratedAt: string | null;
      fetched: number;
      accepted: number;
      rejected: number;
      changed: number;
      error: string | null;
    },
  ): Promise<void>;
}
