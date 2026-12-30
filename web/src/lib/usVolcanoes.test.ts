import { describe, expect, it } from 'vitest';
import { nearestVolcanoes, parseUsVolcanoes, quakesNear } from './usVolcanoes';

const raw = [
  {
    vnum: '321050',
    volcano_name: 'Mount St. Helens',
    region: 'Washington',
    latitude: 46.2,
    longitude: -122.18,
    elevation_meters: 2549,
    nvews_threat: 'Very High Threat',
    volcano_url: 'https://www.usgs.gov/volcanoes/mount-st-helens',
  },
  {
    vnum: '321030',
    volcano_name: 'Mount Rainier',
    region: 'Washington',
    latitude: 46.853,
    longitude: -121.76,
    elevation_meters: 4392,
    nvews_threat: 'Very High Threat',
    volcano_url: 'javascript:alert(1)',
  },
  {
    vnum: '323020',
    volcano_name: 'Mount Shasta',
    region: 'California',
    latitude: 41.409,
    longitude: -122.193,
    elevation_meters: 4317,
    nvews_threat: 'Very High Threat',
  },
  { vnum: 'x', volcano_name: 'No position' },
];

describe('US volcanoes', () => {
  it('parses the USGS list and drops unsafe links', () => {
    const v = parseUsVolcanoes(raw);
    expect(v).toHaveLength(3);
    expect(v[0]).toMatchObject({ name: 'Mount St. Helens', threat: 'Very High Threat', elevationM: 2549 });
    expect(v[1]!.url).toBeNull();
    expect(parseUsVolcanoes({})).toEqual([]);
  });
  it('finds the nearest volcanoes to Seattle', () => {
    const n = nearestVolcanoes(parseUsVolcanoes(raw), 47.61, -122.33, 2);
    expect(n.map((x) => x.v.name)).toEqual(['Mount Rainier', 'Mount St. Helens']);
    expect(Math.round(n[0]!.km)).toBeGreaterThan(85);
    expect(Math.round(n[0]!.km)).toBeLessThan(100);
  });
  it('counts earthquakes near a volcano', () => {
    const q = [
      { lat: 46.2, lon: -122.19, mag: 0.8 },
      { lat: 46.21, lon: -122.17, mag: 1.9 },
      { lat: 47.0, lon: -122.0, mag: 3 },
    ];
    expect(quakesNear(q, { lat: 46.2, lon: -122.18 })).toEqual({ count: 2, maxMag: 1.9 });
    expect(quakesNear([], { lat: 0, lon: 0 })).toEqual({ count: 0, maxMag: null });
  });
});
