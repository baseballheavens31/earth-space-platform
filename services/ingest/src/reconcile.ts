import type { Store } from './model';
import { USGS_DATASET_ID } from './ingest';

/**
 * What the provider says about one event when we ask it directly.
 *  - 'deleted': the detail endpoint returns 404 or an event with status "deleted".
 *  - 'exists': the event is still there (for example its magnitude was revised below the feed's floor).
 *  - 'unknown': the check failed; do nothing this time.
 */
export type DetailCheck = (providerEventId: string) => Promise<'deleted' | 'exists' | 'unknown'>;

export interface ReconcileInput {
  runId: string;
  /** Ids (`usgs-earthquakes:<id>`) present in the feed just ingested. */
  feedEventIds: string[];
  /** Start of the time window the feed covers, and its magnitude floor. */
  sinceIso: string;
  minMag: number;
  checkDetail: DetailCheck;
  /** Cap on detail lookups per run, to stay polite to the provider. */
  maxChecks?: number;
  datasetId?: string;
}

/**
 * Events can vanish from USGS feeds because they were deleted, or because a revision moved them
 * below the feed's magnitude floor. Absence alone proves nothing, so every vanished event is checked
 * against the detail endpoint, and only a confirmed deletion changes the stored status.
 */
export async function reconcileVanished(store: Store, input: ReconcileInput) {
  const datasetId = input.datasetId ?? USGS_DATASET_ID;
  const inFeed = new Set(input.feedEventIds);
  // Small margin so events right at the window edge are not treated as vanished.
  const since = new Date(Date.parse(input.sinceIso) + 10 * 60_000).toISOString();
  const stored = await store.listActiveEventIds(datasetId, since, input.minMag);
  const vanished = stored.filter((id) => !inFeed.has(id));
  const toCheck = vanished.slice(0, input.maxChecks ?? 20);

  const deleted: string[] = [];
  let stillThere = 0;
  let unknown = 0;
  for (const id of toCheck) {
    const providerId = id.slice(id.indexOf(':') + 1);
    const r = await input.checkDetail(providerId);
    if (r === 'deleted') deleted.push(id);
    else if (r === 'exists') stillThere += 1;
    else unknown += 1;
  }
  if (deleted.length > 0) await store.markDeleted(deleted, input.runId, 'Removed from the USGS feed and confirmed deleted by the USGS detail service.');
  return { vanished: vanished.length, checked: toCheck.length, deleted: deleted.length, stillThere, unknown, deferred: vanished.length - toCheck.length };
}
