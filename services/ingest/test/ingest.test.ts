import { describe, expect, it } from 'vitest';
import { ingestUsgsFeed } from '../src/ingest';
import { MemoryStore } from './memoryStore';
// Hand-built, labelled test fixtures from core (NOT recordings of real earthquakes).
import { collection, feature } from '../../../packages/core/test/fixtures';

const URL = 'https://example.invalid/feed.geojson';
const run = (store: MemoryStore, payload: unknown, status = 200) =>
  ingestUsgsFeed(store, { requestUrl: URL, rawText: JSON.stringify(payload), httpStatus: status, now: () => new Date('2026-12-16T07:00:00Z') });

describe('ingestUsgsFeed', () => {
  it('stores events and the earthquake extension on first sight', async () => {
    const store = new MemoryStore();
    const s = await run(store, collection([feature(), feature({ mag: 5.1 }, [10, 20, 30])].map((f, i) => ({ ...f, id: `test000${i + 1}` }))));
    expect(s).toMatchObject({ accepted: 2, rejected: 0, created: 2, changed: 0, unchanged: false });
    expect(store.events.size).toBe(2);
    expect(store.earthquakes.get('usgs-earthquakes:test0001')?.magnitude).toBe(4.6);
    expect([...store.runs.values()][0]?.status).toBe('succeeded');
  });

  it('is idempotent: replaying identical content writes nothing new', async () => {
    const store = new MemoryStore();
    const payload = collection([feature()]);
    await run(store, payload);
    const again = await run(store, payload);
    expect(again.unchanged).toBe(true);
    expect(store.events.size).toBe(1);
    expect(store.updates).toHaveLength(0);
    expect(store.raw.size).toBe(1);
  });

  it('records a revision with from/to values when the provider revises an event', async () => {
    const store = new MemoryStore();
    await run(store, collection([feature({ mag: 4.6, status: 'automatic' })]));
    const s = await run(store, collection([feature({ mag: 4.4, status: 'reviewed' })], { generated: Date.UTC(2026, 11, 16, 8) }));
    expect(s.changed).toBe(1);
    expect(store.updates).toHaveLength(1);
    const u = store.updates[0]!;
    expect(u.changed_fields.magnitude).toEqual({ from: 4.6, to: 4.4 });
    expect(u.changed_fields.status).toEqual({ from: 'automatic', to: 'reviewed' });
    expect(store.earthquakes.get('usgs-earthquakes:test0001')?.magnitude).toBe(4.4);
  });

  it('does not record a revision when only irrelevant fields differ', async () => {
    const store = new MemoryStore();
    await run(store, collection([feature({ felt: 1 })]));
    await run(store, collection([feature({ felt: 99 })], { generated: Date.UTC(2026, 11, 16, 8) }));
    expect(store.updates).toHaveLength(0);
  });

  it('logs bad records as data-quality rows, keeps the good ones, and marks the run partial', async () => {
    const store = new MemoryStore();
    const bad = { ...feature(), id: 'test0002', geometry: { type: 'Point', coordinates: [999, 999, 1] } };
    const s = await run(store, collection([feature(), bad]));
    expect(s).toMatchObject({ accepted: 1, rejected: 1 });
    expect(store.events.size).toBe(1);
    expect(store.quality).toHaveLength(1);
    expect([...store.runs.values()][0]?.status).toBe('partial');
  });

  it('collapses duplicate ids within one payload', async () => {
    const store = new MemoryStore();
    await run(store, collection([feature({ mag: 4.0 }), feature({ mag: 4.2 })]));
    expect(store.events.size).toBe(1);
    expect(store.earthquakes.get('usgs-earthquakes:test0001')?.magnitude).toBe(4.2);
  });

  it('marks the run failed, stores the reason and rethrows on an unusable body', async () => {
    const store = new MemoryStore();
    await expect(ingestUsgsFeed(store, { requestUrl: URL, rawText: '<html>nope</html>', httpStatus: 200 })).rejects.toThrow(/not valid JSON/);
    const r = [...store.runs.values()][0]!;
    expect(r.status).toBe('failed');
    expect(r.error).toMatch(/not valid JSON/);
    expect(store.events.size).toBe(0);
    expect(store.raw.size).toBe(0);
  });

  it('marks the run failed when the payload is JSON but not a USGS feed', async () => {
    const store = new MemoryStore();
    await expect(run(store, { hello: 'world' })).rejects.toThrow();
    expect([...store.runs.values()][0]?.status).toBe('failed');
    expect(store.events.size).toBe(0);
  });
});
