import { describe, expect, it } from 'vitest';
import {
  ProviderError,
  fetchUsgsEvent,
  fetchUsgsFeed,
  fetchUsgsNearby,
  isValidEventId,
  parseUsgsEvent,
  parseUsgsFeed,
  usgsFeedUrl,
  usgsNearbyUrl,
} from '../src';
import { GENERATED_MS, collection, feature } from './fixtures';

const ctx = { fetchedAt: '2026-12-16T07:01:00.000Z', sourceUrl: 'https://example.test/feed' };

describe('parseUsgsFeed', () => {
  it('maps a full record into the common event envelope', () => {
    const r = parseUsgsFeed(collection([feature()]), ctx);
    expect(r.events).toHaveLength(1);
    expect(r.rejected).toHaveLength(0);
    expect(r.generatedAt).toBe(new Date(GENERATED_MS).toISOString());
    expect(r.feedTitle).toBe('TEST FIXTURE FEED');

    const e = r.events[0]!;
    expect(e.id).toBe('usgs-earthquakes:test0001');
    expect(e.providerEventId).toBe('test0001');
    expect(e.divisionSlug).toBe('earthquakes-geology');
    expect(e.location).toEqual({ lat: 35.7, lon: -117.5, depthKm: 8.2 });
    expect(e.status).toBe('reviewed');
    expect(e.ext.magnitude).toBe(4.6);
    expect(e.ext.magnitudeType).toBe('mw');
    expect(e.ext.pagerAlert).toBe('green');
    expect(e.provenance.fetchedAt).toBe(ctx.fetchedAt);
    expect(e.provenance.sourceGeneratedAt).toBe(r.generatedAt);
    expect(e.measurements.map((m) => m.key)).toEqual(['magnitude', 'depth', 'significance', 'felt']);
    expect(e.measurements.every((m) => m.kind !== 'forecast')).toBe(true);
  });

  it('treats the tsunami flag as a boolean pointer, never as an event', () => {
    const flagged = parseUsgsFeed(collection([feature({ tsunami: 1 })]), ctx).events[0]!;
    const unflagged = parseUsgsFeed(collection([feature({ tsunami: 0 })]), ctx).events[0]!;
    expect(flagged.ext.tsunamiFlag).toBe(true);
    expect(unflagged.ext.tsunamiFlag).toBe(false);
  });

  it('keeps events with a null magnitude instead of inventing one', () => {
    const e = parseUsgsFeed(collection([feature({ mag: null, title: null })]), ctx).events[0]!;
    expect(e.ext.magnitude).toBeNull();
    expect(e.measurements.find((m) => m.key === 'magnitude')).toBeUndefined();
    expect(e.title).toContain('TEST 10 km N');
  });

  it('rejects, with a reason, records with bad coordinates or time', () => {
    const r = parseUsgsFeed(
      collection([
        feature({}, [-117.5, 95, 5]),
        feature({ time: Number.NaN as unknown as number }),
        { type: 'Feature', id: 'broken', properties: {}, geometry: null },
        feature({ mag: 3.1 }, [10, 20, 5]),
      ]),
      ctx,
    );
    expect(r.events).toHaveLength(1);
    expect(r.rejected).toHaveLength(3);
    expect(r.rejected.every((x) => x.reason.length > 0)).toBe(true);
    expect(r.rejected.some((x) => x.providerEventId === 'broken')).toBe(true);
  });

  it('accepts negative depth (above sea level) and missing depth', () => {
    const above = parseUsgsFeed(collection([feature({}, [1, 2, -1.2])]), ctx).events[0]!;
    const none = parseUsgsFeed(collection([feature({}, [1, 2])]), ctx).events[0]!;
    expect(above.location.depthKm).toBe(-1.2);
    expect(none.location.depthKm).toBeNull();
  });

  it('maps unknown review status to "unknown" and unknown alert to null', () => {
    const e = parseUsgsFeed(collection([feature({ status: 'weird', alert: 'purple' })]), ctx).events[0]!;
    expect(e.status).toBe('unknown');
    expect(e.ext.pagerAlert).toBeNull();
  });

  it('throws a schema ProviderError when the top level is not a feature collection', () => {
    expect(() => parseUsgsFeed({ hello: 'world' }, ctx)).toThrowError(ProviderError);
    try {
      parseUsgsFeed(null, ctx);
    } catch (err) {
      expect((err as ProviderError).kind).toBe('schema');
    }
  });

  it('handles a missing metadata block', () => {
    const r = parseUsgsFeed({ type: 'FeatureCollection', features: [feature()] }, ctx);
    expect(r.generatedAt).toBeNull();
    expect(r.events).toHaveLength(1);
  });
});

describe('parseUsgsEvent', () => {
  it('parses the single-feature detail response', () => {
    const e = parseUsgsEvent(feature(), ctx);
    expect(e.providerEventId).toBe('test0001');
  });
  it('throws on an invalid event', () => {
    expect(() => parseUsgsEvent({ nope: true }, ctx)).toThrowError(ProviderError);
    expect(() => parseUsgsEvent(feature({}, [500, 0, 0]), ctx)).toThrowError(ProviderError);
  });
});

describe('url builders', () => {
  it('builds summary feed URLs', () => {
    expect(usgsFeedUrl('4.5', 'day')).toBe('https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/4.5_day.geojson');
    expect(usgsFeedUrl('significant', 'month', 'http://localhost:4010')).toBe(
      'http://localhost:4010/earthquakes/feed/v1.0/summary/significant_month.geojson',
    );
  });
  it('validates event ids before putting them in a path', () => {
    expect(isValidEventId('us6000abcd')).toBe(true);
    expect(isValidEventId('../etc/passwd')).toBe(false);
    expect(isValidEventId('a b')).toBe(false);
    expect(isValidEventId('')).toBe(false);
  });
  it('builds an FDSN nearby query with clamped radius', () => {
    const url = new URL(
      usgsNearbyUrl({ lat: 35.7, lon: -117.5, radiusKm: 99999, days: 30, minMagnitude: 2.5 }, new Date('2026-12-16T00:00:00Z')),
    );
    expect(url.pathname).toBe('/fdsnws/event/1/query');
    expect(url.searchParams.get('format')).toBe('geojson');
    expect(url.searchParams.get('maxradiuskm')).toBe('20001');
    expect(url.searchParams.get('starttime')).toBe('2026-11-16T00:00:00');
    expect(url.searchParams.get('orderby')).toBe('time');
  });
});

function jsonResponse(body: unknown, init: ResponseInit = {}) {
  return new Response(JSON.stringify(body), { status: 200, headers: { 'content-type': 'application/json' }, ...init });
}

describe('fetch wrappers', () => {
  const now = () => new Date('2026-12-16T07:01:00Z');

  it('fetches and parses a feed with an injected fetch and clock', async () => {
    let requested = '';
    const r = await fetchUsgsFeed('2.5', 'day', {
      baseUrl: 'http://mock.test',
      now,
      fetch: async (url) => {
        requested = String(url);
        return jsonResponse(collection([feature()]));
      },
    });
    expect(requested).toBe('http://mock.test/earthquakes/feed/v1.0/summary/2.5_day.geojson');
    expect(r.events).toHaveLength(1);
    expect(r.fetchedAt).toBe('2026-12-16T07:01:00.000Z');
  });

  it('maps HTTP and network failures to typed errors', async () => {
    await expect(fetchUsgsFeed('all', 'day', { fetch: async () => jsonResponse({}, { status: 503 }) })).rejects.toMatchObject({
      kind: 'http',
      status: 503,
    });
    await expect(
      fetchUsgsFeed('all', 'day', {
        fetch: async () => {
          throw new TypeError('Failed to fetch');
        },
      }),
    ).rejects.toMatchObject({ kind: 'network' });
    await expect(fetchUsgsEvent('zz9999', { fetch: async () => jsonResponse({}, { status: 404 }) })).rejects.toMatchObject({
      kind: 'not-found',
    });
  });

  it('maps aborts and non-JSON bodies', async () => {
    await expect(
      fetchUsgsFeed('all', 'day', {
        fetch: async () => {
          const e = new Error('aborted');
          e.name = 'AbortError';
          throw e;
        },
      }),
    ).rejects.toMatchObject({ kind: 'aborted' });
    await expect(
      fetchUsgsFeed('all', 'day', { fetch: async () => new Response('<html>nope</html>', { status: 200 }) }),
    ).rejects.toMatchObject({ kind: 'schema' });
  });

  it('refuses malformed event ids without making a request', async () => {
    let called = false;
    await expect(
      fetchUsgsEvent('../x', {
        fetch: async () => {
          called = true;
          return jsonResponse({});
        },
      }),
    ).rejects.toMatchObject({ kind: 'not-found' });
    expect(called).toBe(false);
  });

  it('fetches nearby events', async () => {
    const r = await fetchUsgsNearby(
      { lat: 1, lon: 2, radiusKm: 100, days: 7, minMagnitude: 2.5 },
      { now, fetch: async () => jsonResponse(collection([feature(), feature({ mag: 2.9 }, [1.1, 2.1, 3])])) },
    );
    expect(r.events).toHaveLength(2);
  });
});
