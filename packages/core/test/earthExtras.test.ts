import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { parseAvalanche, parseOzone, parseSeaLevelTrends } from '../src/providers/earthExtras';
import { parseWildfires } from '../src/providers/wildfires';

const fx = (n: string) => JSON.parse(readFileSync(new URL(`./fixtures/${n}`, import.meta.url), 'utf8'));

describe('avalanche danger', () => {
  const zones = parseAvalanche(fx('avalanche-map-layer.json'));
  it('reads zones with levels, treating unrated as 0', () => {
    expect(zones.length).toBe(4);
    expect(zones.find((z) => z.name === 'Abajos')!.level).toBe(0);
    expect(zones.filter((z) => z.state === 'CO').every((z) => z.level === 1)).toBe(true);
  });
});

describe('sea level trends', () => {
  const g = parseSeaLevelTrends(fx('noaa-sea-level-trends.json'));
  it('reads every gauge with years', () => {
    expect(g.length).toBe(144);
    const k = g.find((x) => x.name === 'Nawiliwili')!;
    expect(k.inchesPerDecade).toBe(0.75);
    expect(k.startYear).toBe(1955);
  });
  it('includes Alaska gauges where land rise makes sea level fall', () => {
    expect(Math.min(...g.map((x) => x.inchesPerDecade))).toBeLessThan(-5);
  });
});

describe('ozone hole', () => {
  const o = parseOzone(fx('nasa-ozone-hole.json'));
  it('reads every year from 1979, with 1995 missing', () => {
    expect(o[0]!.year).toBe(1979);
    expect(o.some((r) => r.year === 1995)).toBe(false);
    expect(o.find((r) => r.year === 2006)!.areaMkm2).toBe(26.6);
  });
});

describe('wildfire extra fields', () => {
  it('reads county, cause and the near description from the copy', () => {
    const fires = parseWildfires(fx('nifc-wildfires.json'));
    const a = fires.find((f) => /Aspen Acres/.test(f.name))!;
    expect(a.county).toBe('Custer');
    expect(a.cause).toBe('Human');
    expect(a.near).toBe('20 Miles SW from Pueblo, CO');
  });
});
