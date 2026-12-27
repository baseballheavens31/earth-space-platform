import { describe, expect, it } from 'vitest';
import { solarEclipseAt, upcomingSolarEclipses } from '@esi/core/eclipses';
import data from '../data/eclipse-2027-clouds.json';

describe('2 August 2027 eclipse hub data', () => {
  const e = upcomingSolarEclipses(new Date('2027-07-01T00:00:00Z'), 1)[0]!;
  it('is the right eclipse', () => expect(e.peak.toISOString().slice(0, 10)).toBe('2027-08-02'));
  it('every listed place is inside the path of totality', () => {
    for (const p of data.places) expect(solarEclipseAt(e.peak, p.lat, p.lon)?.central, p.name).toBeTruthy();
  });
  it('totality near Luxor matches NASA’s 6 min 23 s within 10 s', () => {
    const p = data.places.find((x) => x.name === 'Luxor')!;
    const c = solarEclipseAt(e.peak, p.lat, p.lon)!.central!;
    expect(Math.abs((c.end.getTime() - c.start.getTime()) / 1000 - 383)).toBeLessThan(10);
  });
  it('cloud statistics are complete and consistent', () => {
    for (const p of data.places) {
      expect(p.clear + p.cloudy, p.name).toBeLessThanOrEqual(100);
      expect(p.mean).toBeGreaterThanOrEqual(0);
    }
    expect(data.places).toHaveLength(25);
  });
});
