import { describe, expect, it } from 'vitest';
import { cityFaq } from './cityFaq';

describe('city questions', () => {
  it('London: longest day, earliest sunset before the solstice, no full darkness in June', () => {
    const f = cityFaq({ name: 'London', lat: 51.507, lon: -0.128, tz: 'Europe/London' }, 2027);
    expect(f[0]!.a).toMatch(/June 21, 2027, with 16 hours 3\d minutes of daylight/);
    expect(f[1]!.a).toMatch(/Around December (\d|1[0-5]), at about 3:5\d PM/);
    expect(f[2]!.q).toBe('Does it get fully dark in London in summer?');
    expect(f[2]!.a).toMatch(/Truly dark nights return around July 2\d/);
    // UK summer time 2027: last Sunday of March (28th) to last Sunday of October (31st).
    expect(f[3]!.a).toBe(
      'London is on Greenwich Mean Time (time zone Europe/London): UTC+0, with the clocks going forward an hour on March 28 and back on October 31, 2027. Every time on this page is local time there.',
    );
  });
  it('Singapore: day length hardly changes, no earliest-sunset question', () => {
    const f = cityFaq({ name: 'Singapore', lat: 1.29, lon: 103.85, tz: 'Asia/Singapore' }, 2027);
    expect(f).toHaveLength(2);
    expect(f[0]!.a).toMatch(/hardly changes/);
    expect(f[1]!.a).toBe(
      'Singapore is on Singapore Standard Time (time zone Asia/Singapore): UTC+8 all year, with no daylight saving time. Every time on this page is local time there.',
    );
  });
  it('Sydney: longest day in December', () => {
    const f = cityFaq({ name: 'Sydney', lat: -33.87, lon: 151.21, tz: 'Australia/Sydney' }, 2027);
    expect(f[0]!.a).toMatch(/December solstice, December 2\d, 2027/);
  });
  it('Tromsø: midnight sun and polar night', () => {
    const f = cityFaq({ name: 'Tromsø', lat: 69.65, lon: 18.96, tz: 'Europe/Oslo' }, 2027);
    expect(f.some((x) => /midnight sun/.test(x.q) && /stays above the horizon all night/.test(x.a) && /polar night/.test(x.a))).toBe(true);
  });
});
