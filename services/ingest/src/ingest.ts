import { parseUsgsFeed, type EarthquakeEvent } from '@esi/core';
import {
  diffSnapshots,
  snapshotOf,
  toEarthquakeRow,
  toEventRow,
  type RunSummary,
  type Store,
  type UpdateRow,
} from './model';

export const USGS_DATASET_ID = 'usgs-earthquakes-summary';
const CHUNK = 200;

/** Web Crypto and TextEncoder work in Node 22 and in Deno (Supabase Edge Functions). */
async function sha256Hex(text: string): Promise<string> {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

function chunks<T>(items: T[], size: number): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < items.length; i += size) out.push(items.slice(i, i + size));
  return out;
}

export interface IngestInput {
  requestUrl: string;
  rawText: string;
  httpStatus: number;
  /** Injected for tests; defaults to the real clock. */
  now?: () => Date;
  datasetId?: string;
}

/**
 * Ingest one USGS feed response:
 *   validate -> record raw -> diff against what we hold -> upsert -> log revisions and rejects.
 *
 * Properties this guarantees (and tests assert):
 *  - Idempotent: identical content is recognised by hash and skipped; replays never duplicate rows.
 *  - Raw data is preserved before anything derived is written.
 *  - Provider revisions become `event_updates` rows with from/to values.
 *  - Bad records are logged as data-quality records, never silently dropped, never fatal.
 *  - A failure marks the run `failed` with the reason and rethrows.
 */
export async function ingestUsgsFeed(store: Store, input: IngestInput): Promise<RunSummary> {
  const now = input.now ?? (() => new Date());
  const datasetId = input.datasetId ?? USGS_DATASET_ID;
  const seenAt = now().toISOString();
  const runId = await store.startRun(datasetId, input.requestUrl);

  let fetched = 0;
  let accepted = 0;
  let rejected = 0;
  let changed = 0;
  let created = 0;
  let sourceGeneratedAt: string | null = null;

  try {
    let json: unknown;
    try {
      json = JSON.parse(input.rawText);
    } catch {
      throw new Error('Response body was not valid JSON.');
    }
    const feed = parseUsgsFeed(json, { fetchedAt: seenAt, sourceUrl: input.requestUrl });
    sourceGeneratedAt = feed.generatedAt;
    fetched = feed.events.length + feed.rejected.length;
    accepted = feed.events.length;
    rejected = feed.rejected.length;

    const sha256 = await sha256Hex(input.rawText);
    const isNew = await store.saveRawPayload({
      runId,
      datasetId,
      sha256,
      byteSize: new TextEncoder().encode(input.rawText).length,
      rawText: input.rawText,
    });

    if (!isNew) {
      await store.finishRun(runId, {
        status: 'succeeded',
        httpStatus: input.httpStatus,
        sourceGeneratedAt,
        fetched,
        accepted,
        rejected,
        changed: 0,
        error: null,
      });
      return { runId, fetched, accepted, rejected, created: 0, changed: 0, unchanged: true };
    }

    if (feed.rejected.length > 0) await store.insertQuality(runId, feed.rejected);

    // Latest revision wins if the same id appears twice in one payload.
    const byId = new Map<string, EarthquakeEvent>();
    for (const e of feed.events) byId.set(e.id, e);
    const events = [...byId.values()];

    const existing = new Map<string, ReturnType<typeof snapshotOf>>();
    for (const ids of chunks(
      events.map((e) => e.id),
      CHUNK,
    )) {
      for (const [id, snap] of await store.loadSnapshots(ids)) existing.set(id, snap);
    }

    const updates: UpdateRow[] = [];
    for (const e of events) {
      const next = snapshotOf(e);
      const prev = existing.get(e.id);
      if (!prev) {
        created += 1;
        continue;
      }
      const diff = diffSnapshots(prev, next);
      if (Object.keys(diff).length > 0) {
        changed += 1;
        updates.push({ event_id: e.id, ingestion_run_id: runId, changed_fields: diff, snapshot: next });
      }
    }

    for (const group of chunks(events, CHUNK)) {
      await store.upsertEvents(
        group.map((e) => toEventRow(e, datasetId, seenAt)),
        group.map((e) => toEarthquakeRow(e)),
      );
    }
    if (updates.length > 0) await store.insertUpdates(updates);

    await store.finishRun(runId, {
      status: rejected > 0 ? 'partial' : 'succeeded',
      httpStatus: input.httpStatus,
      sourceGeneratedAt,
      fetched,
      accepted,
      rejected,
      changed,
      error: null,
    });
    return { runId, fetched, accepted, rejected, created, changed, unchanged: false };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    await store.finishRun(runId, {
      status: 'failed',
      httpStatus: input.httpStatus,
      sourceGeneratedAt,
      fetched,
      accepted,
      rejected,
      changed,
      error: message,
    });
    throw err;
  }
}
