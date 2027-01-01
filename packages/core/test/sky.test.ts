import { describe, expect, it } from 'vitest';
import { compassPoint, moonPhaseName, moonState, nextQuarters, planetsAt, sunDay } from '../src/astronomy/sky';

const minutesApart = (a: Date | null, iso: string) => Math.abs((a?.getTime() ?? NaN) - Date.parse(iso)) / 60_000;

describe('Moon', () => {
  it('matches the U.S. Naval Observatory quarter times for December 2026 within 2 minutes', () => {
    // Published: first quarter 17 Dec 05:42 UTC, full 24 Dec 01:28 UTC, last quarter 30 Dec 18:59 UTC.
    const q = nextQuarters(new Date('2026-12-16T15:00:00Z'), 3);
    expect(q.map((x) => x.quarter)).toEqual(['first', 'full', 'last']);
    expect(minutesApart(q[0]!.time, '2026-12-17T05:42:00Z')).toBeLessThan(2);
    expect(minutesApart(q[1]!.time, '2026-12-24T01:28:00Z')).toBeLessThan(2);
    expect(minutesApart(q[2]!.time, '2026-12-30T18:59:00Z')).toBeLessThan(2);
  });

  it('describes the phase consistently', () => {
    const m = moonState(new Date('2026-12-16T15:00:00Z'));
    expect(m.waxing).toBe(true);
    expect(m.phaseName).toBe('Waxing crescent');
    expect(m.illuminatedFraction).toBeGreaterThan(0.35);
    expect(m.illuminatedFraction).toBeLessThan(0.5);
    // New Moon was 9 Dec 00:51 UTC: about 7.6 days earlier.
    expect(m.ageDays).toBeGreaterThan(7.4);
    expect(m.ageDays).toBeLessThan(7.8);
    expect(moonPhaseName(180)).toBe('Full Moon');
    expect(moonPhaseName(359)).toBe('New Moon');
  });
});

describe('Sun', () => {
  it('New York, 16 Dec 2026: sunrise and sunset within 3 minutes of published tables (7:12 am, 4:31 pm EST)', () => {
    const d = sunDay(40.7128, -74.006, new Date('2026-12-16T05:00:00Z'));
    expect(minutesApart(d.sunrise, '2026-12-16T12:12:00Z')).toBeLessThan(3);
    expect(minutesApart(d.sunset, '2026-12-16T21:31:00Z')).toBeLessThan(3);
    expect(d.regime).toBe('normal');
    expect(d.civilDawn!.getTime()).toBeLessThan(d.sunrise!.getTime());
    expect(d.astronomicalDawn!.getTime()).toBeLessThan(d.nauticalDawn!.getTime());
    expect(d.dayLengthMin!).toBeGreaterThan(9 * 60);
    expect(d.dayLengthMin!).toBeLessThan(9 * 60 + 30);
  });

  it('reports polar night and polar day instead of inventing times', () => {
    expect(sunDay(78.22, 15.65, new Date('2026-12-16T00:00:00Z')).regime).toBe('polar-night'); // Longyearbyen
    const summer = sunDay(78.22, 15.65, new Date('2026-06-21T00:00:00Z'));
    expect(summer.regime).toBe('polar-day');
    expect(summer.sunrise).toBeNull();
  });
});

describe('planets', () => {
  it('returns all five naked-eye planets with sane values', () => {
    const p = planetsAt(40.7128, -74.006, new Date('2026-12-17T00:00:00Z'));
    expect(p.map((x) => x.name)).toEqual(['Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn']);
    for (const x of p) {
      expect(x.altitudeDeg).toBeGreaterThanOrEqual(-90);
      expect(x.altitudeDeg).toBeLessThanOrEqual(90);
      expect(x.magnitude).toBeLessThan(3);
    }
    expect(compassPoint(0)).toBe('north');
    expect(compassPoint(225)).toBe('south-west');
  });
});

describe('sunDay when the Sun sets after midnight', () => {
  it('Reykjavík on the June solstice: sunrise about 02:55, sunset about 00:04 the next day', () => {
    // Iceland keeps UTC all year, so local midnight is 00:00 UTC. Almanacs give 02:55 and 00:04 (next day).
    const s = sunDay(64.1466, -21.9426, new Date('2027-06-21T00:00:00Z'));
    expect(s.regime).toBe('normal');
    expect(Math.abs(s.sunrise!.getTime() - Date.parse('2027-06-21T02:55:00Z'))).toBeLessThan(3 * 60_000);
    expect(Math.abs(s.sunset!.getTime() - Date.parse('2027-06-22T00:04:00Z'))).toBeLessThan(3 * 60_000);
    expect(s.dayLengthMin! / 60).toBeGreaterThan(21);
    expect(s.dayLengthMin! / 60).toBeLessThan(21.3);
  });
});
