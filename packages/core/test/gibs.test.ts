import { describe, expect, it } from 'vitest';
import { gibsTileTemplate, recentImageryDays } from '../src/providers/gibs';

describe('NASA GIBS true colour', () => {
  it('builds the tile address that answered live (row before column, as WMTS orders them)', () => {
    expect(gibsTileTemplate('noaa-20', '2026-12-16')).toBe(
      'https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/VIIRS_NOAA20_CorrectedReflectance_TrueColor/default/2026-12-16/GoogleMapsCompatible_Level9/{z}/{y}/{x}.jpg',
    );
    expect(() => gibsTileTemplate('noaa-21', '16/12/2026')).toThrow();
  });
  it('offers the last complete UTC days, newest first', () => {
    expect(recentImageryDays(new Date('2026-12-17T05:00:00Z'), 3)).toEqual(['2026-12-16', '2026-12-15', '2026-12-14']);
  });
});
