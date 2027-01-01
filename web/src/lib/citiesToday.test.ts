import { describe, expect, it } from 'vitest';
import { biggestCities, isoDay, sunOnDay } from './citiesToday';
import { cityBySlug } from './cities';

const clock = (d: Date | null, tz: string) => (d ? new Intl.DateTimeFormat('en-GB', { timeZone: tz, hour: '2-digit', minute: '2-digit', second: '2-digit' }).format(d) : null);

describe('the /cities hub table', () => {
  it('takes the biggest cities, at most two from a country', () => {
    const list = biggestCities(20, 2);
    expect(list).toHaveLength(20);
    const per = new Map<string, number>();
    for (const c of list) per.set(c.country, (per.get(c.country) ?? 0) + 1);
    expect(Math.max(...per.values())).toBeLessThanOrEqual(2);
    // Sorted by population, biggest first.
    for (let i = 1; i < list.length; i++) expect(list[i]!.pop).toBeLessThanOrEqual(list[i - 1]!.pop);
  });

  it('works out each city’s own calendar day', () => {
    // sunrise-sunset.org, Sydney, 1 January 2027: 5:47:20 and 20:09:21 (checked in the final audit).
    const [syd] = sunOnDay([cityBySlug('sydney')!], '2027-01-01');
    expect(clock(syd!.s.sunrise, 'Australia/Sydney')).toMatch(/^05:47:(1[5-9]|2[0-5])$/);
    expect(clock(syd!.s.sunset, 'Australia/Sydney')).toMatch(/^20:09:(1[6-9]|2[0-6])$/);
    // sunrise-sunset.org, Tromsø, 20 January 2027: 10:37:47 and 13:13:17, the polar night just over.
    const [tro] = sunOnDay([cityBySlug('tromso')!], '2027-01-20');
    expect(clock(tro!.s.sunrise, 'Europe/Oslo')).toMatch(/^10:37:(4\d|5[0-2])$/);
    expect(clock(tro!.s.sunset, 'Europe/Oslo')).toMatch(/^13:13:(1\d|2[0-2])$/);
    // Polar night on New Year's Day there.
    expect(sunOnDay([cityBySlug('tromso')!], '2027-01-01')[0]!.s.regime).toBe('polar-night');
    expect(isoDay(new Date('2027-01-01T23:30:00Z'), 'Pacific/Auckland')).toBe('2027-01-02');
  });
});
