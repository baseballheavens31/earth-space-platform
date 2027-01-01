import { describe, expect, it } from 'vitest';
import { circularHohmann, formatHours, hoursAt, marsDistanceKm, MISSIONS, missionDays, missionStats, nextWindows, SPEEDS } from './marsTravel';

describe('circular Hohmann transfer to Mars', () => {
  const c = circularHohmann();
  it('takes about 259 days (NASA: about 8.5 months on the minimum-energy path)', () => {
    expect(c.days).toBeGreaterThan(258);
    expect(c.days).toBeLessThan(260);
  });
  it('needs Mars about 44° ahead of Earth at launch', () => expect(c.leadDeg).toBeCloseTo(44.3, 0));
  it('waits about 454 days at Mars and takes about 2.7 years there and back', () => {
    expect(c.waitDays).toBeGreaterThan(450);
    expect(c.waitDays).toBeLessThan(458);
    expect(c.roundTripDays / 365.25).toBeCloseTo(2.66, 1);
  });
  it('repeats every synodic period of about 780 days (26 months)', () => expect(c.synodicDays).toBeCloseTo(780, 0));
});

describe('launch windows from the real orbits', () => {
  it('finds the 2020 window within days of the Perseverance, Tianwen-1 and Hope launches (19–30 July 2020)', () => {
    const [w] = nextWindows(new Date('2020-01-01T00:00:00Z'), 1);
    const iso = w!.depart.toISOString().slice(0, 10);
    expect(iso >= '2020-07-10' && iso <= '2020-08-10').toBe(true);
    expect(w!.days).toBeGreaterThan(240);
    expect(w!.days).toBeLessThan(290);
  });
  it('puts the next windows about 26 months apart: late 2026, then late 2028', () => {
    const ws = nextWindows(new Date('2026-06-01T00:00:00Z'), 3);
    expect(ws).toHaveLength(3);
    expect(ws[0]!.depart.toISOString().slice(0, 7)).toMatch(/^2026-(10|11|12)$/);
    expect(ws[1]!.depart.toISOString().slice(0, 4)).toMatch(/^202[89]$/);
    const gap = (ws[1]!.depart.getTime() - ws[0]!.depart.getTime()) / 86_400_000;
    expect(gap).toBeGreaterThan(740);
    expect(gap).toBeLessThan(820);
  });
});

describe('distance and speeds', () => {
  it('has Mars 56 to 401 million km away', () => {
    for (const d of ['2027-01-01', '2027-02-19', '2028-01-09']) {
      const km = marsDistanceKm(new Date(`${d}T00:00:00Z`));
      expect(km).toBeGreaterThan(54e6);
      expect(km).toBeLessThan(402e6);
    }
  });
  it('has Mars near its closest at the opposition of 19 February 2027 (about 101 million km)', () => {
    const km = marsDistanceKm(new Date('2027-02-19T00:00:00Z'));
    expect(km / 1e6).toBeGreaterThan(98);
    expect(km / 1e6).toBeLessThan(104);
  });
  it('turns light-time into minutes: 225 million km is about 12.5 light-minutes', () => {
    const light = SPEEDS.find((s) => s.id === 'light')!;
    expect(hoursAt(225e6, light.kmh) * 60).toBeCloseTo(12.5, 1);
  });
  it('formats hours', () => {
    expect(formatHours(0.2)).toBe('12 min 0 s');
    expect(formatHours(5.5)).toBe('5 h 30 min');
    expect(formatHours(24 * 100)).toBe('100 days');
    expect(formatHours(24 * 365.25 * 4.2)).toBe('4.2 years');
    expect(formatHours(24 * 365.25 * 5432)).toBe('5,400 years');
  });
});

describe('missions', () => {
  it('counts Perseverance as 203 days (NASA) and Curiosity as 254', () => {
    expect(missionDays(MISSIONS.find((m) => m.name.startsWith('Perseverance'))!)).toBe(203);
    expect(missionDays(MISSIONS.find((m) => m.name.startsWith('Curiosity'))!)).toBe(254);
  });
  it('has Mariner 7 as the fastest (131 days) and every mission between 4 and 11 months', () => {
    const s = missionStats();
    expect(s.fastest.name).toBe('Mariner 7');
    expect(s.minDays).toBe(131);
    for (const m of MISSIONS) {
      expect(missionDays(m)).toBeGreaterThan(120);
      expect(missionDays(m)).toBeLessThan(335);
    }
  });
});
