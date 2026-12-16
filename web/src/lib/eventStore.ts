import type { EarthquakeEvent } from '@esi/core';

/**
 * Tiny in-memory cache of the earthquakes the visitor has loaded so far.
 * The universal search reads it so people can find a place or magnitude they
 * have already seen. It is NOT a database: server-side search over the full
 * archive arrives with the ingestion pipeline (docs/05, Phase 3).
 */
const MAX = 3000;
const byId = new Map<string, EarthquakeEvent>();
const listeners = new Set<() => void>();
let snapshot: EarthquakeEvent[] = [];

export function publishEvents(events: EarthquakeEvent[]): void {
  for (const e of events) byId.set(e.providerEventId, e);
  if (byId.size > MAX) {
    const sorted = [...byId.values()].sort((a, b) => b.occurredAt.localeCompare(a.occurredAt)).slice(0, MAX);
    byId.clear();
    for (const e of sorted) byId.set(e.providerEventId, e);
  }
  snapshot = [...byId.values()];
  listeners.forEach((l) => l());
}

export function subscribeEvents(cb: () => void): () => void {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

export function getEventsSnapshot(): EarthquakeEvent[] {
  return snapshot;
}
