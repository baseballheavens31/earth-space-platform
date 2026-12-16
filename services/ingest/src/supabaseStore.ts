import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { RejectedRecord } from '@esi/core';
import type { EarthquakeRow, EventRow, Snapshot, Store, UpdateRow } from './model';

/** Payloads above this need object storage, which is not wired up yet. */
const MAX_INLINE_BYTES = 5 * 1024 * 1024;

function fail(context: string, error: { message: string } | null): void {
  if (error) throw new Error(`${context}: ${error.message}`);
}

/**
 * Supabase implementation of Store. Uses the SERVICE ROLE key, which bypasses RLS:
 * it must only ever run on the server (cron/worker), never in the browser.
 *
 * STATUS: written against the schema in supabase/migrations but NOT yet run
 * against a real database (no project has been approved or created).
 */
export class SupabaseStore implements Store {
  private readonly db: SupabaseClient;

  constructor(url: string, serviceRoleKey: string) {
    this.db = createClient(url, serviceRoleKey, { auth: { persistSession: false, autoRefreshToken: false } });
  }

  async startRun(datasetId: string, requestUrl: string): Promise<string> {
    const { data, error } = await this.db
      .from('ingestion_runs')
      .insert({ dataset_id: datasetId, request_url: requestUrl })
      .select('id')
      .single();
    fail('startRun', error);
    return (data as { id: string }).id;
  }

  async saveRawPayload(i: { runId: string; datasetId: string; sha256: string; byteSize: number; rawText: string }): Promise<boolean> {
    const { data: existing, error: selErr } = await this.db
      .from('raw_payloads')
      .select('id')
      .eq('dataset_id', i.datasetId)
      .eq('content_sha256', i.sha256)
      .maybeSingle();
    fail('saveRawPayload(select)', selErr);
    if (existing) return false;
    if (i.byteSize > MAX_INLINE_BYTES) {
      throw new Error(`Payload is ${i.byteSize} bytes; inline storage limit is ${MAX_INLINE_BYTES}. Configure object storage first.`);
    }
    const { error } = await this.db.from('raw_payloads').insert({
      ingestion_run_id: i.runId,
      dataset_id: i.datasetId,
      content_sha256: i.sha256,
      byte_size: i.byteSize,
      payload: JSON.parse(i.rawText),
    });
    fail('saveRawPayload(insert)', error);
    return true;
  }

  async loadSnapshots(eventIds: string[]): Promise<Map<string, Snapshot>> {
    const out = new Map<string, Snapshot>();
    if (eventIds.length === 0) return out;
    const { data, error } = await this.db
      .from('events')
      .select('id, lat, lon, depth_km, place, status, event_earthquakes(magnitude, magnitude_type, pager_alert, tsunami_flag)')
      .in('id', eventIds);
    fail('loadSnapshots', error);
    type Row = {
      id: string;
      lat: number;
      lon: number;
      depth_km: number | null;
      place: string | null;
      status: string;
      event_earthquakes:
        | { magnitude: number | null; magnitude_type: string | null; pager_alert: string | null; tsunami_flag: boolean }
        | { magnitude: number | null; magnitude_type: string | null; pager_alert: string | null; tsunami_flag: boolean }[]
        | null;
    };
    for (const row of (data ?? []) as unknown as Row[]) {
      const eq = Array.isArray(row.event_earthquakes) ? row.event_earthquakes[0] : row.event_earthquakes;
      const round = (n: number | null, p: number) => (n === null ? null : Math.round(n * 10 ** p) / 10 ** p);
      out.set(row.id, {
        magnitude: round(eq?.magnitude ?? null, 2),
        magnitudeType: eq?.magnitude_type ?? null,
        depthKm: round(row.depth_km, 3),
        lat: round(row.lat, 6) as number,
        lon: round(row.lon, 6) as number,
        status: row.status,
        place: row.place,
        pagerAlert: eq?.pager_alert ?? null,
        tsunamiFlag: eq?.tsunami_flag ?? false,
      });
    }
    return out;
  }

  async upsertEvents(events: EventRow[], earthquakes: EarthquakeRow[]): Promise<void> {
    const a = await this.db.from('events').upsert(events, { onConflict: 'id' });
    fail('upsertEvents(events)', a.error);
    const b = await this.db.from('event_earthquakes').upsert(earthquakes, { onConflict: 'event_id' });
    fail('upsertEvents(event_earthquakes)', b.error);
  }

  async insertUpdates(rows: UpdateRow[]): Promise<void> {
    const { error } = await this.db.from('event_updates').insert(rows);
    fail('insertUpdates', error);
  }

  async insertQuality(runId: string, rejected: RejectedRecord[]): Promise<void> {
    const { error } = await this.db.from('data_quality_records').insert(
      rejected.map((r) => ({ ingestion_run_id: runId, provider_event_id: r.providerEventId, severity: 'warning', reason: r.reason })),
    );
    fail('insertQuality', error);
  }

  async listActiveEventIds(datasetId: string, sinceIso: string, minMag: number): Promise<string[]> {
    const { data, error } = await this.db
      .from('events')
      .select('id, event_earthquakes!inner(magnitude)')
      .eq('dataset_id', datasetId)
      .neq('status', 'deleted')
      .gte('occurred_at', sinceIso)
      .gte('event_earthquakes.magnitude', minMag)
      .limit(5000);
    fail('listActiveEventIds', error);
    return ((data ?? []) as { id: string }[]).map((r) => r.id);
  }

  async markDeleted(eventIds: string[], runId: string, reason: string): Promise<void> {
    if (eventIds.length === 0) return;
    const { error } = await this.db.from('events').update({ status: 'deleted' }).in('id', eventIds);
    fail('markDeleted(events)', error);
    const { error: e2 } = await this.db.from('event_updates').insert(
      eventIds.map((id) => ({
        event_id: id,
        ingestion_run_id: runId,
        changed_fields: { status: { to: 'deleted' }, reason: { to: reason } },
        snapshot: { status: 'deleted' },
      })),
    );
    fail('markDeleted(event_updates)', e2);
  }

  async finishRun(
    runId: string,
    r: {
      status: 'succeeded' | 'partial' | 'failed';
      httpStatus: number | null;
      sourceGeneratedAt: string | null;
      fetched: number;
      accepted: number;
      rejected: number;
      changed: number;
      error: string | null;
    },
  ): Promise<void> {
    const { error } = await this.db
      .from('ingestion_runs')
      .update({
        finished_at: new Date().toISOString(),
        status: r.status,
        http_status: r.httpStatus,
        source_generated_at: r.sourceGeneratedAt,
        records_fetched: r.fetched,
        records_accepted: r.accepted,
        records_rejected: r.rejected,
        records_changed: r.changed,
        error: r.error,
      })
      .eq('id', runId);
    fail('finishRun', error);
  }
}
