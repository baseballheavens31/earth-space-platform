import { describe, expect, it } from 'vitest';
import { cityFaq } from './cityFaq';
import { cityBySlug } from './cities';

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
  it('gives the midnight sun and polar night dates for cities north of the Arctic Circle', () => {
    // Wikipedia (Tromsø): midnight sun 19 May to 27 July, polar night 28 November to 14 January.
    const t = cityFaq(cityBySlug('tromso')!, 2027);
    const a = t.find((f) => f.q === 'Does Tromsø have the midnight sun?')!.a;
    expect(a).toMatch(/from May 19 to July 2[67]\./);
    expect(a).toMatch(/From November 2[78] to January 1[45] it does not rise at all \(polar night\)/);
    expect(t[0]!.a).toMatch(/24 hours of daylight: the Sun does not set at all/);
    expect(cityFaq(cityBySlug('longyearbyen')!, 2027, 'de').find((f) => f.q.includes('Mitternachtssonne'))!.a).toMatch(/^Ja\. Vom 1\d\. April bis zum 2\d\. August/);
    expect(cityFaq(cityBySlug('murmansk')!, 2027, 'fr').find((f) => f.q.includes('soleil de minuit'))!.a).toMatch(/Du \d+ décembre au \d+ janvier, le Soleil ne se lève pas/);
    expect(cityFaq(cityBySlug('rovaniemi')!, 2027, 'es').find((f) => f.q.includes('sol de medianoche'))!.a).toMatch(/^Sí\. El Sol se mantiene sobre el horizonte toda la noche del \d+ de junio al \d+ de julio\.$/);
  });
});
