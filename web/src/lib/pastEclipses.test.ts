import { describe, expect, it } from 'vitest';
import { pastEclipses, spoken, type PastLunar, type PastSolar } from './pastEclipses';

const NOW = new Date('2026-12-31T17:00:00Z');
const day = (d: Date) => d.toISOString().slice(0, 10);

describe('past eclipses from a place', { timeout: 60_000 }, () => {
  const ny = pastEclipses(40.7128, -74.006, NOW);
  const solar = (d: string, list = ny) => list.find((e): e is PastSolar => e.body === 'solar' && day(e.date) === d);
  const lunar = (d: string, list = ny) => list.find((e): e is PastLunar => e.body === 'lunar' && day(e.date) === d);

  it('has 8 April 2024 in New York at about 90% covered, greatest at 3:25 pm EDT (NASA: 19:25:47 UT, obscuration 0.896)', () => {
    const e = solar('2024-04-08')!;
    expect(e.kind).toBe('partial');
    expect(e.obscuration).toBeGreaterThan(0.87);
    expect(e.obscuration).toBeLessThan(0.92);
    expect(Math.abs(e.peak.time.getTime() - Date.parse('2024-04-08T19:25:47Z'))).toBeLessThan(3 * 60_000);
    expect(e.visibility).toBe('all');
  });

  it('has no total or annular eclipse over New York since 1950, newest first', () => {
    expect(ny.some((e) => e.body === 'solar' && e.kind !== 'partial')).toBe(false);
    expect(ny.every((e, i) => i === 0 || e.date <= ny[i - 1]!.date)).toBe(true);
    expect(ny.at(-1)!.date.getUTCFullYear()).toBe(1950);
  });

  it('shows the 14 March 2025 total lunar eclipse whole, with about 65 minutes of totality', () => {
    const e = lunar('2025-03-14')!;
    expect(e.kind).toBe('total');
    expect(e.visibility).toBe('all');
    expect(e.totalSeconds).toBeGreaterThan(3800);
    expect(e.totalSeconds).toBeLessThan(4000);
  });

  it('shows the 8 November 2022 total lunar eclipse only in part: the Moon set during it', () => {
    expect(lunar('2022-11-08')!.visibility).toBe('part');
  });

  it('gives Carbondale, Illinois, about 2 minutes 40 seconds of totality on 21 August 2017', () => {
    const e = solar('2017-08-21', pastEclipses(37.727, -89.217, NOW))!;
    expect(e.kind).toBe('total');
    expect(e.centralSeconds).toBeGreaterThan(150);
    expect(e.centralSeconds).toBeLessThan(165);
  });

  it('includes eclipses earlier in the current year (London, 12 August 2026)', () => {
    expect(solar('2026-08-12', pastEclipses(51.507, -0.128, NOW))).toBeDefined();
  });

  it('reads durations aloud', () => {
    expect(spoken(160)).toBe('2 minutes 40 seconds');
    expect(spoken(3900)).toBe('1 hour 5 minutes');
    expect(spoken(60)).toBe('1 minute');
    expect(spoken(52)).toBe('52 seconds');
  });
});
