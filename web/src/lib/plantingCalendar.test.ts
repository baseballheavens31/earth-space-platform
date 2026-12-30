import { describe, expect, it } from 'vitest';
import { chanceOfLaterFrost, CROPS, doy, plantingDates } from './plantingCalendar';

const md = (d: Date) => `${String(d.getUTCMonth() + 1).padStart(2, '0')}/${String(d.getUTCDate()).padStart(2, '0')}`;

describe('planting calendar', () => {
  it('reads day of year', () => {
    expect(doy('01/01')).toBe(1);
    expect(doy('04/15')).toBe(105);
    expect(doy('12/31')).toBe(365);
  });
  it('places crops around the last frost', () => {
    const rows = plantingDates('04/15', '10/20');
    const tom = rows.find((r) => r.crop.name === 'Tomatoes')!;
    expect(md(tom.indoors![0])).toBe('02/18'); // 8 weeks before
    expect(md(tom.indoors![1])).toBe('03/04'); // 6 weeks before
    expect(md(tom.outside[0])).toBe('04/22');
    expect(tom.fallBy).toBeNull();
    const lettuce = rows.find((r) => r.crop.name === 'Lettuce')!;
    expect(lettuce.indoors).toBeNull();
    expect(md(lettuce.outside[0])).toBe('03/18');
    expect(md(lettuce.fallBy!)).toBe('08/22'); // 45 days + 2 weeks before Oct 20
    expect(rows).toHaveLength(CROPS.length);
  });
  it('skips fall sowing when the season is too short', () => {
    const rows = plantingDates('06/10', '08/25');
    expect(rows.find((r) => r.crop.name === 'Cabbage')!.fallBy).toBeNull();
  });
  it('interpolates the chance of a later frost', () => {
    const p = { p90: '04/01', p50: '04/15', p10: '05/01' };
    expect(chanceOfLaterFrost('03/20', p)).toBe('>90');
    expect(chanceOfLaterFrost('04/01', p)).toBe(90);
    expect(chanceOfLaterFrost('04/15', p)).toBe(50);
    expect(chanceOfLaterFrost('04/23', p)).toBe(30);
    expect(chanceOfLaterFrost('05/01', p)).toBe(10);
    expect(chanceOfLaterFrost('05/10', p)).toBe('<10');
    expect(chanceOfLaterFrost('05/10', { p90: null, p50: '04/15', p10: null })).toBeNull();
  });
});
