import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { describeMagnitude, parseEonet } from '../src/providers/eonet';
import { describeAurora, parseAuroraAt } from '../src/providers/aurora';

const load = (f: string): unknown => JSON.parse(readFileSync(new URL(`./recorded/${f}`, import.meta.url), 'utf8'));

describe('NASA EONET (recorded live response)', () => {
  it('parses every event, sorts tracks oldest first and events newest first', () => {
    const { events, rejected } = parseEonet(load('eonet-events.json'));
    expect(rejected).toEqual([]);
    expect(events.map((e) => e.category)).toEqual(['severeStorms', 'wildfires', 'seaLakeIce', 'volcanoes']);
    const storm = events[0]!;
    expect(storm.track.map((p) => p.time)).toEqual(['2026-12-15T18:00:00.000Z', '2026-12-16T00:00:00.000Z', '2026-12-16T06:00:00.000Z']);
    expect(storm.latest).toMatchObject({ lat: -11.4, lon: -165.2, magnitude: 55 });
    const ice = events.find((e) => e.id === 'EONET_25268')!;
    expect(ice.latest.time).toBe('2026-12-11T00:00:00.000Z');
    expect(describeMagnitude(storm.latest)).toBe('55 knots');
    expect(describeMagnitude(ice.latest)).toBe('70 square nautical miles');
    expect(describeMagnitude(events.find((e) => e.category === 'volcanoes')!.latest)).toBeNull();
  });
  it('rejects events without usable positions and payloads that are not EONET', () => {
    const r = parseEonet({ events: [{ id: 'x', title: 't', categories: [{ id: 'wildfires', title: 'W' }], geometry: [{ date: 'nope', type: 'Point', coordinates: [1, 2] }] }] });
    expect(r.events).toEqual([]);
    expect(r.rejected).toHaveLength(1);
    expect(() => parseEonet([1, 2])).toThrow();
  });
});

describe('aurora', () => {
  const base = { observationTime: '2026-12-16T16:22:00Z', forecastTime: '2026-12-16T17:30:00Z', fetchedAt: '2026-12-16T16:30:42Z' };
  it('parses the lookup and reads it in plain language (values seen live for Tromsø, Reykjavík, New York)', () => {
    expect(describeAurora(parseAuroraAt({ ...base, chance: 17, polewardMax: 19 })).headline).toBe('Some chance of aurora');
    expect(describeAurora(parseAuroraAt({ ...base, chance: 4, polewardMax: 11 })).headline).toBe('Possible low on the horizon');
    expect(describeAurora(parseAuroraAt({ ...base, chance: 0, polewardMax: 0 })).headline).toBe('Unlikely');
    expect(() => parseAuroraAt({ chance: 400 })).toThrow();
  });
});
