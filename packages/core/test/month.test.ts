import { describe, expect, it } from 'vitest';
import { fullMoonDistance, nightSkyMonth } from '../src/astronomy/month';

const utcMonth = (y: number, m: number) => [new Date(Date.UTC(y, m - 1, 1)), new Date(Date.UTC(y, m, 1))] as const;

describe('night sky this month', () => {
  it('December 2026 from New York: Geminids, the solstice, four Moon phases', () => {
    const [a, b] = utcMonth(2026, 12);
    const m = nightSkyMonth(40.71, -74.01, a, b);
    const titles = m.events.map((e) => e.title);
    expect(titles.some((t) => /Geminids/.test(t))).toBe(true);
    expect(titles).toContain('December solstice: shortest day');
    expect(m.events.filter((e) => e.kind === 'quarter').length).toBeGreaterThanOrEqual(4);
    for (const e of m.events) expect(e.time >= a && e.time < b).toBe(true);
  });
  it('finds Mars (19 Feb) and Jupiter (11 Feb) at opposition in February 2027', () => {
    const feb = nightSkyMonth(40.71, -74.01, ...utcMonth(2027, 2));
    expect(feb.events.some((e) => e.title === 'Mars at opposition' && e.time.getUTCDate() >= 18 && e.time.getUTCDate() <= 20)).toBe(true);
    expect(feb.events.some((e) => e.title === 'Jupiter at opposition' && e.time.getUTCDate() === 11)).toBe(true);
  });
  it('puts a planet at opposition in both the evening and morning sky', () => {
    const feb = nightSkyMonth(40.71, -74.01, ...utcMonth(2027, 2));
    const mars = feb.planets.find((p) => p.name === 'Mars')!;
    expect(mars.evening).not.toBeNull();
    expect(mars.morning).not.toBeNull();
  });
  it('lists the August 2027 total solar eclipse', () => {
    const aug = nightSkyMonth(36.5, -6.3, ...utcMonth(2027, 8));
    expect(aug.events.some((e) => e.title === 'Total solar eclipse' && e.time.getUTCDate() === 2)).toBe(true);
  });
});

describe('supermoon and Earth’s distance from the Sun', () => {
  const jan = nightSkyMonth(51.5, 0, new Date(Date.UTC(2027, 0, 1)), new Date(Date.UTC(2027, 1, 1)));
  it('marks 22 January 2027 as the closest full Moon of the year', () => {
    const full = jan.events.find((e) => e.info.kind === 'quarter' && e.info.quarter === 'full')!;
    expect(full.time.toISOString().slice(0, 10)).toBe('2027-01-22');
    expect(full.info).toMatchObject({ closest: true, year: 2027 });
    expect(full.detail).toMatch(/supermoon/);
  });
  it('a far full Moon is not called a supermoon', () => {
    expect(fullMoonDistance(new Date(Date.UTC(2027, 6, 18, 15, 45))).closest).toBe(false);
  });
  it('lists perihelion in January and aphelion in July', () => {
    expect(jan.events.find((e) => e.info.kind === 'season' && e.info.season === 'perihelion')?.time.toISOString().slice(0, 10)).toBe('2027-01-03');
    const jul = nightSkyMonth(51.5, 0, new Date(Date.UTC(2027, 6, 1)), new Date(Date.UTC(2027, 7, 1)));
    expect(jul.events.some((e) => e.info.kind === 'season' && e.info.season === 'aphelion')).toBe(true);
  });
});
