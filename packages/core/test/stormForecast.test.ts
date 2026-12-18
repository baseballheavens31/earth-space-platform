import { describe, expect, it } from 'vitest';
import { parseStormForecasts, parseStorms } from '../src/providers/oceans';

describe('NHC cones and tracks', () => {
  it('reads cone, track, past track and forecast points for each storm', () => {
    const body = {
      bins: {
        AT1: {
          cone: [{ type: 'Feature', properties: {}, geometry: { type: 'Polygon', coordinates: [[[-70, 25], [-75, 30], [-65, 30], [-70, 25]]] } }],
          track: [{ type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: [[-70, 25], [-70, 30]] } }],
          past: [],
          points: [
            { type: 'Feature', properties: { tau: 24, maxwind: 100, ssnum: 2, fldatelbl: '2 PM Thu' }, geometry: { type: 'Point', coordinates: [-70, 27] } },
            { type: 'Feature', properties: { tau: 0, maxwind: 85, ssnum: 1, datelbl: '2 PM Wed' }, geometry: { type: 'Point', coordinates: [-70, 25] } },
            { type: 'Feature', properties: { tau: 96, maxwind: 30, ssnum: 0, fldatelbl: '2 PM Sun' }, geometry: { type: 'Point', coordinates: [-71, 35] } },
          ],
        },
        bogus: { cone: [] },
      },
    };
    const m = parseStormForecasts(body);
    expect([...m.keys()]).toEqual(['AT1']);
    const f = m.get('AT1')!;
    expect(f.cone).toHaveLength(1);
    expect(f.points.map((p) => p.tau)).toEqual([0, 24, 96]);
    expect(f.points[0]).toMatchObject({ lat: 25, lon: -70, windKt: 85, category: 1, label: '2 PM Wed' });
    expect(f.points[2]!.category).toBeNull();
  });
  it('copes with an empty or broken cache', () => {
    expect(parseStormForecasts(null).size).toBe(0);
    expect(parseStormForecasts({ bins: {} }).size).toBe(0);
  });
  it('keeps the storm bin from the storm list', () => {
    const s = parseStorms({ storms: [{ id: 'al052027', bin: 'at1', name: 'Test', classification: 'HU', windKt: 90, lat: 25, lon: -70 }] });
    expect(s[0]!.bin).toBe('AT1');
  });
});
