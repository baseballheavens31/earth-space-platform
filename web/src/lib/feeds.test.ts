import { describe, expect, it } from 'vitest';
import {
  applyClientFilters,
  describeFloor,
  presetIdFor,
  presetsFor,
  quakeLinkForMinMagnitude,
  readParams,
  sortEvents,
  writeParams,
} from './feeds';
import { magnitudeBuckets, strongest } from './stats';
import type { EarthquakeEvent } from '@esi/core';

function ev(id: string, mag: number | null, time: string): EarthquakeEvent {
  return {
    id: `usgs-earthquakes:${id}`,
    providerEventId: id,
    divisionSlug: 'earthquakes-geology',
    kind: 'earthquake',
    title: id,
    place: id,
    occurredAt: time,
    updatedAt: null,
    status: 'reviewed',
    location: { lat: 0, lon: 0, depthKm: 10 },
    measurements: [],
    provenance: {
      providerId: 'usgs-earthquakes',
      providerName: 'USGS',
      url: '',
      license: '',
      attribution: '',
      fetchedAt: time,
      sourceGeneratedAt: null,
    },
    ext: {
      magnitude: mag,
      magnitudeType: null,
      significance: null,
      feltReports: null,
      cdi: null,
      mmi: null,
      pagerAlert: null,
      tsunamiFlag: false,
      network: null,
      stationsUsed: null,
      azimuthalGapDeg: null,
      nearestStationDeg: null,
      rmsSeconds: null,
      eventPageUrl: null,
      detailUrl: null,
    },
  };
}

describe('URL state', () => {
  it('uses sensible defaults for an empty query string', () => {
    expect(readParams(new URLSearchParams())).toEqual({ period: 'day', mag: '2.5', min: null, sort: 'time' });
  });

  it('round-trips non-default state and omits defaults from the URL', () => {
    const p = { period: 'week', mag: '4.5', min: 6, sort: 'magnitude' } as const;
    const qs = writeParams(p, 'abc123');
    expect(qs.toString()).toBe('period=week&mag=4.5&min=6&sort=magnitude&sel=abc123');
    expect(readParams(qs)).toEqual(p);
    expect(writeParams({ period: 'day', mag: '2.5', min: null, sort: 'time' }).toString()).toBe('');
  });

  it('ignores garbage values instead of crashing', () => {
    const p = readParams(new URLSearchParams('period=decade&mag=9&min=banana&sort=random'));
    expect(p).toEqual({ period: 'day', mag: '2.5', min: null, sort: 'time' });
    expect(readParams(new URLSearchParams('min=-3')).min).toBeNull();
    expect(readParams(new URLSearchParams('min=11')).min).toBeNull();
  });

  it('never allows the very large 30-day feeds', () => {
    expect(readParams(new URLSearchParams('period=month&mag=all')).mag).toBe('2.5');
    expect(readParams(new URLSearchParams('period=month&mag=1.0')).mag).toBe('2.5');
    expect(presetsFor('month').map((p) => p.id)).not.toContain('all');
    expect(presetsFor('week').map((p) => p.id)).toContain('all');
  });

  it('identifies presets, including the client-side 6.0+ one', () => {
    expect(presetIdFor({ mag: '4.5', min: 6 })).toBe('6');
    expect(presetIdFor({ mag: '2.5', min: null })).toBe('2.5');
    expect(presetIdFor({ mag: '2.5', min: 3.3 })).toBe('custom');
  });

  it('describes the filter in a sentence', () => {
    expect(describeFloor({ mag: '2.5', min: null })).toBe('magnitude 2.5 and above');
    expect(describeFloor({ mag: 'all', min: null })).toBe('all magnitudes');
    expect(describeFloor({ mag: '4.5', min: 6 })).toBe('magnitude 6 and above');
    expect(describeFloor({ mag: 'significant', min: null })).toBe('significant events only');
  });
});

describe('search intent link', () => {
  it('picks the closest feed at or below the requested magnitude', () => {
    expect(quakeLinkForMinMagnitude(5)).toBe('/earthquakes?period=week&mag=4.5&min=5&sort=magnitude');
    expect(quakeLinkForMinMagnitude(4.5)).toBe('/earthquakes?period=week&mag=4.5&sort=magnitude');
    expect(quakeLinkForMinMagnitude(3)).toBe('/earthquakes?period=week&min=3&sort=magnitude');
    expect(quakeLinkForMinMagnitude(1.5)).toBe('/earthquakes?period=week&mag=1.0&min=1.5&sort=magnitude');
    expect(quakeLinkForMinMagnitude(0.5)).toBe('/earthquakes?period=week&mag=all&min=0.5&sort=magnitude');
  });
});

describe('filtering, sorting and stats', () => {
  const events = [
    ev('a', 3.1, '2026-12-16T01:00:00Z'),
    ev('b', 6.2, '2026-12-16T02:00:00Z'),
    ev('c', null, '2026-12-16T03:00:00Z'),
    ev('d', 4.9, '2026-12-16T00:30:00Z'),
  ];

  it('applies the client-side minimum and drops unknown magnitudes when filtering', () => {
    const out = applyClientFilters(events, { period: 'day', mag: '2.5', min: 4, sort: 'time' });
    expect(out.map((e) => e.providerEventId).sort()).toEqual(['b', 'd']);
    expect(applyClientFilters(events, { period: 'day', mag: '2.5', min: null, sort: 'time' })).toHaveLength(4);
  });

  it('sorts by time or magnitude without mutating the input', () => {
    const copy = [...events];
    expect(sortEvents(events, 'time').map((e) => e.providerEventId)).toEqual(['c', 'b', 'a', 'd']);
    expect(sortEvents(events, 'magnitude').map((e) => e.providerEventId)).toEqual(['b', 'd', 'a', 'c']);
    expect(events).toEqual(copy);
  });

  it('buckets magnitudes and reports events with no magnitude separately', () => {
    const { buckets, unreported } = magnitudeBuckets(events);
    expect(unreported).toBe(1);
    expect(buckets.find((b) => b.label === '3 to 3.9')?.count).toBe(1);
    expect(buckets.find((b) => b.label === '4 to 4.9')?.count).toBe(1);
    expect(buckets.find((b) => b.label === '6 and above')?.count).toBe(1);
    expect(buckets.reduce((n, b) => n + b.count, 0)).toBe(3);
  });

  it('finds the strongest event, ignoring unknown magnitudes', () => {
    expect(strongest(events)?.providerEventId).toBe('b');
    expect(strongest([ev('x', null, '2026-12-16T00:00:00Z')])).toBeNull();
  });
});
