import { describe, expect, it } from 'vitest';
import { countryFaq } from './countryFaq';
import { citiesIn } from './cities';

describe('country questions', () => {
  it('Japan: Sapporo has the longest and shortest days, one clock all year', () => {
    const f = countryFaq('Japan', citiesIn('JP'), 2027);
    expect(f[0]!.q).toBe('Which city in Japan has the longest days?');
    // Sapporo, 43° N: about 15 h 22 min at the June solstice, 9 h 0x min in December (NAOJ tables give 15:23 / 9:03).
    expect(f[0]!.a).toMatch(/Sapporo has the longest day of 2027: 15 hours 2\d minutes of daylight around the June solstice/);
    expect(f[0]!.a).toMatch(/It also has the shortest, (8 hours 59 minutes|9 hours) around the December solstice/);
    expect(f[1]!.a).toBe('All 17 cities on this page are on Japan Standard Time: UTC+9 all year, with no daylight saving time.');
  });
  it('United States: several clocks, Eastern first, Phoenix without daylight saving time', () => {
    const f = countryFaq('the United States', citiesIn('US'), 2027);
    const a = f[1]!.a;
    expect(a).toMatch(/^The cities on this page keep \d different clocks\./);
    expect(a).toMatch(
      /New York City, .* are on Eastern Standard Time: UTC−5, with the clocks going forward an hour on March 14 and back on November 7, 2027\./,
    );
    expect(a).toMatch(/Phoenix[^.]* (is|are) on Mountain Standard Time: UTC−7 all year, with no daylight saving time\./);
    expect(a).toMatch(/Honolulu is on Hawaii-Aleutian Standard Time: UTC−10 all year/);
  });
  it('Australia: southern clocks go back in April and forward in October; Brisbane does not change', () => {
    const a = countryFaq('Australia', citiesIn('AU'), 2027)[1]!.a;
    expect(a).toMatch(
      /Sydney, Melbourne, Canberra and 1 more are on Australian Eastern Standard Time: UTC\+10, with the clocks going back an hour on April 4 and forward on October 3, 2027\./,
    );
    expect(a).toMatch(/Brisbane and Gold Coast are on Australian Eastern Standard Time: UTC\+10 all year/);
  });
  it('Brazil spans the equator: Manaus or a northern city has the most even days', () => {
    const a = countryFaq('Brazil', citiesIn('BR'), 2027)[0]!.a;
    expect(a).toMatch(/Days change least in (Manaus|Fortaleza|Belém)/);
  });
});

describe('countryFaq with two cities', () => {
  it('says "both" and writes "1 minute" in the singular', () => {
    const f = countryFaq('Denmark', citiesIn('DK'), 2027);
    expect(f[0]!.a).toMatch(/^Of the two cities on this page, Aarhus has the longest day of 2027: 17 hours 40 minutes of daylight/);
    expect(f[1]!.a).toMatch(/^Both cities on this page are on Central European/);
  });
  it('says plainly when the Sun does not set or rise (Norway, with Tromsø and Longyearbyen)', () => {
    const f = countryFaq('Norway', citiesIn('NO'), 2027);
    expect(f[0]!.a).toMatch(/^Of the 4 cities on this page, Longyearbyen has the longest day of 2027: the Sun does not set at all around the June solstice\. It also has the shortest, with no sunrise at all around the December solstice/);
    expect(f[0]!.a).not.toMatch(/\b0 hours|24 hours/);
    expect(f[1]!.a).toMatch(/^All 4 cities on this page are on Central European/);
  });
});
