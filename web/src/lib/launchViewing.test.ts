import { describe, expect, it } from 'vitest';
import { compass, distanceBearing, launchLight, launchRegion, windowMinutes } from './launchViewing';

describe('launch viewing', () => {
  it('measures distance and direction to the pad', () => {
    // Orlando to Cape Canaveral SLC-40: about 80 km to the east.
    const d = distanceBearing(28.54, -81.38, 28.56, -80.58);
    expect(d.km).toBeGreaterThan(75);
    expect(d.km).toBeLessThan(85);
    expect(compass(d.bearing)).toBe('east');
  });
  it('tells day, twilight and night at the pad', () => {
    const pad = { lat: 28.56, lon: -80.58 };
    expect(launchLight({ ...pad, net: '2027-01-15T17:00:00Z' })).toBe('day'); // noon local
    expect(launchLight({ ...pad, net: '2027-01-15T23:35:00Z' })).toBe('twilight'); // about 40 min after sunset
    expect(launchLight({ ...pad, net: '2027-01-16T05:00:00Z' })).toBe('night');
    expect(launchLight({ lat: null, lon: null, net: '2027-01-16T05:00:00Z' })).toBeNull();
  });
  it('groups launch sites into regions', () => {
    expect(launchRegion({ location: 'Cape Canaveral SFS, FL, USA', country: 'US' })).toBe('Florida');
    expect(launchRegion({ location: 'Vandenberg SFB, CA, USA', country: 'US' })).toBe('California');
    expect(launchRegion({ location: 'SpaceX Starbase, TX, USA', country: 'US' })).toBe('Texas');
    expect(launchRegion({ location: "Jiuquan Satellite Launch Center, People's Republic of China", country: 'CN' })).toBe('China');
    expect(launchRegion({ location: 'Rocket Lab Launch Complex 1, Mahia Peninsula, New Zealand', country: 'NZ' })).toBe('New Zealand');
  });
  it('measures the launch window', () => {
    expect(windowMinutes({ windowStart: '2027-01-04T00:11:00Z', windowEnd: '2027-01-04T04:11:00Z' })).toBe(240);
    expect(windowMinutes({ windowStart: '2027-01-04T00:11:00Z', windowEnd: '2027-01-04T00:11:00Z' })).toBe(0);
    expect(windowMinutes({ windowStart: null, windowEnd: null })).toBeNull();
  });
});
