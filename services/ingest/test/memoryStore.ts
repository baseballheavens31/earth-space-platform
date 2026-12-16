import type { RejectedRecord } from '@esi/core';
import type { EarthquakeRow, EventRow, Snapshot, Store, UpdateRow } from '../src/model';

/** In-memory Store for tests. Mirrors the constraints the real schema enforces. */
export class MemoryStore implements Store {
  runs = new Map<string, { datasetId: string; status: string; error: string | null; changed: number; fetched: number; rejected: number }>();
  raw = new Map<string, string>(); // key: dataset|sha
  events = new Map<string, EventRow>();
  earthquakes = new Map<string, EarthquakeRow>();
  updates: UpdateRow[] = [];
  quality: { runId: string; reason: string; providerEventId: string | null }[] = [];
  private n = 0;

  async startRun(datasetId: string): Promise<string> {
    const id = `run-${++this.n}`;
    this.runs.set(id, { datasetId, status: 'running', error: null, changed: 0, fetched: 0, rejected: 0 });
    return id;
  }

  async saveRawPayload(i: { datasetId: string; sha256: string; rawText: string }): Promise<boolean> {
    const key = `${i.datasetId}|${i.sha256}`;
    if (this.raw.has(key)) return false;
    this.raw.set(key, i.rawText);
    return true;
  }

  async loadSnapshots(ids: string[]): Promise<Map<string, Snapshot>> {
    const out = new Map<string, Snapshot>();
    const round = (n: number | null, p: number) => (n === null ? null : Math.round(n * 10 ** p) / 10 ** p);
    for (const id of ids) {
      const e = this.events.get(id);
      const q = this.earthquakes.get(id);
      if (!e) continue;
      out.set(id, {
        magnitude: round(q?.magnitude ?? null, 2),
        magnitudeType: q?.magnitude_type ?? null,
        depthKm: round(e.depth_km, 3),
        lat: round(e.lat, 6) as number,
        lon: round(e.lon, 6) as number,
        status: e.status,
        place: e.place,
        pagerAlert: q?.pager_alert ?? null,
        tsunamiFlag: q?.tsunami_flag ?? false,
      });
    }
    return out;
  }

  async upsertEvents(events: EventRow[], earthquakes: EarthquakeRow[]): Promise<void> {
    for (const e of events) this.events.set(e.id, e);
    for (const q of earthquakes) this.earthquakes.set(q.event_id, q);
  }

  async insertUpdates(rows: UpdateRow[]): Promise<void> {
    this.updates.push(...rows);
  }

  async insertQuality(runId: string, rejected: RejectedRecord[]): Promise<void> {
    for (const r of rejected) this.quality.push({ runId, reason: r.reason, providerEventId: r.providerEventId ?? null });
  }

  async listActiveEventIds(datasetId: string, sinceIso: string, minMag: number): Promise<string[]> {
    return [...this.events.values()]
      .filter((e) => e.dataset_id === datasetId && e.status !== 'deleted' && e.occurred_at >= sinceIso && (this.earthquakes.get(e.id)?.magnitude ?? -Infinity) >= minMag)
      .map((e) => e.id);
  }

  async markDeleted(eventIds: string[], runId: string, reason: string): Promise<void> {
    for (const id of eventIds) {
      const e = this.events.get(id);
      if (!e) continue;
      const from = e.status;
      e.status = 'deleted';
      this.updates.push({ event_id: id, ingestion_run_id: runId, changed_fields: { status: { from, to: 'deleted' }, reason: { from: null, to: reason } }, snapshot: { status: 'deleted' } as never });
    }
  }

  async finishRun(
    runId: string,
    r: { status: string; error: string | null; changed: number; fetched: number; rejected: number },
  ): Promise<void> {
    const run = this.runs.get(runId);
    if (!run) throw new Error('unknown run');
    Object.assign(run, { status: r.status, error: r.error, changed: r.changed, fetched: r.fetched, rejected: r.rejected });
  }
}
