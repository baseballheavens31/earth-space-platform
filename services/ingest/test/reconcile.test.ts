import { describe, expect, it } from 'vitest';
import { ingestUsgsFeed } from '../src/ingest';
import { reconcileVanished } from '../src/reconcile';
import { MemoryStore } from './memoryStore';
import { collection, feature } from '../../../packages/core/test/fixtures';

const now = () => new Date('2026-12-16T07:00:00Z');
const seed = async (store: MemoryStore, ids: string[]) =>
  ingestUsgsFeed(store, {
    requestUrl: 'https://example.invalid/feed',
    rawText: JSON.stringify(collection(ids.map((id) => ({ ...feature(), id })))),
    httpStatus: 200,
    now,
  });

describe('reconcileVanished', () => {
  it('marks only events the detail service confirms as deleted', async () => {
    const store = new MemoryStore();
    const run = await seed(store, ['test0001', 'gone0001', 'lower001', 'flaky001']);
    const answers: Record<string, 'deleted' | 'exists' | 'unknown'> = { gone0001: 'deleted', lower001: 'exists', flaky001: 'unknown' };
    const r = await reconcileVanished(store, {
      runId: run.runId,
      feedEventIds: ['usgs-earthquakes:test0001'],
      sinceIso: '2000-01-01T00:00:00Z',
      minMag: 0,
      checkDetail: async (id) => answers[id] ?? 'unknown',
    });
    expect(r).toMatchObject({ vanished: 3, checked: 3, deleted: 1, stillThere: 1, unknown: 1 });
    expect(store.events.get('usgs-earthquakes:gone0001')?.status).toBe('deleted');
    expect(store.events.get('usgs-earthquakes:lower001')?.status).not.toBe('deleted');
    expect(store.updates.some((u) => u.event_id === 'usgs-earthquakes:gone0001')).toBe(true);
  });

  it('respects the per-run check limit and ignores events outside the window', async () => {
    const store = new MemoryStore();
    const run = await seed(store, ['aaaa0001', 'bbbb0002', 'cccc0003']);
    let calls = 0;
    const r = await reconcileVanished(store, {
      runId: run.runId,
      feedEventIds: [],
      sinceIso: '2000-01-01T00:00:00Z',
      minMag: 0,
      maxChecks: 2,
      checkDetail: async () => {
        calls += 1;
        return 'exists';
      },
    });
    expect(calls).toBe(2);
    expect(r.deferred).toBe(1);
    const none = await reconcileVanished(store, { runId: run.runId, feedEventIds: [], sinceIso: '2099-01-01T00:00:00Z', minMag: 0, checkDetail: async () => 'deleted' });
    expect(none.vanished).toBe(0);
  });
});
