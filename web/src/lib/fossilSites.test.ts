import { describe, expect, it } from 'vitest';
import { FOSSIL_SITES, sitesByDistance } from './fossilSites';
import { PERIOD_NAMES } from '../i18n/messages/fossils';

const RULES = ['none', 'guided', 'loose', 'allowed', 'fee', 'permit'];

describe('fossil sites', () => {
  it('has a sourced list of about 25 to 40 sites', () => {
    expect(FOSSIL_SITES.length).toBeGreaterThanOrEqual(25);
    expect(FOSSIL_SITES.length).toBeLessThanOrEqual(40);
    expect(new Set(FOSSIL_SITES.map((s) => s.name)).size).toBe(FOSSIL_SITES.length);
  });

  it.each(FOSSIL_SITES.map((s) => [s.name, s] as const))('%s has an official https link, a country, coordinates and a rule', (_, s) => {
    expect(s.url).toMatch(/^https:\/\/[a-z0-9.-]+\.[a-z]{2,}\//);
    expect(s.country).toMatch(/^[A-Z]{2}$/);
    expect(s.area.length).toBeGreaterThan(2);
    expect(Math.abs(s.lat)).toBeLessThanOrEqual(90);
    expect(Math.abs(s.lon)).toBeLessThanOrEqual(180);
    expect(RULES).toContain(s.collect);
    expect(s.periods.length).toBeGreaterThan(0);
    for (const p of s.periods) expect(PERIOD_NAMES).toContain(p);
  });

  it('marks every US national park and monument as no collecting', () => {
    for (const s of FOSSIL_SITES.filter((x) => x.url.startsWith('https://www.nps.gov/'))) expect(s.collect).toBe('none');
  });

  it('puts the sites on the right side of the world', () => {
    for (const s of FOSSIL_SITES) {
      if (s.country === 'US') expect(s.lat > 24 && s.lat < 50 && s.lon < -66 && s.lon > -125).toBe(true);
      if (s.country === 'GB') expect(s.lat > 49.9 && s.lat < 61 && s.lon > -8 && s.lon < 2).toBe(true);
      if (s.country === 'AU') expect(s.lat < -10 && s.lon > 112).toBe(true);
      if (s.country === 'CA') expect(s.lat > 42 && s.lon < -52).toBe(true);
    }
  });

  it('sorts by distance: Big Brook first from New York, Charmouth first from Exeter', () => {
    const ny = sitesByDistance(40.7128, -74.006);
    expect(ny[0]!.name).toBe('Big Brook Park');
    // About 50 km: 0.398° of latitude and 0.51° of longitude at 40.5° N.
    expect(ny[0]!.km).toBeGreaterThan(40);
    expect(ny[0]!.km).toBeLessThan(55);
    expect(ny.every((s, i) => i === 0 || s.km >= ny[i - 1]!.km)).toBe(true);
    expect(sitesByDistance(50.72, -3.53)[0]!.name).toBe('Charmouth, Jurassic Coast');
    expect(sitesByDistance(-33.87, 151.21)[0]!.name).toBe('Naracoorte Caves National Park');
  });
});
