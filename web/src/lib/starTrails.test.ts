import { describe, expect, it } from 'vitest';
import { exposureTable, pixelScale, SIDEREAL_ARCSEC_PER_S, trailPixels } from './starTrails';

describe('star trails', () => {
  it('uses the sidereal rate', () => {
    expect(SIDEREAL_ARCSEC_PER_S).toBeCloseTo(15.041, 3);
  });

  it('works out pixel scale and drift', () => {
    // 6 µm pixels behind a 24 mm lens: 206.265 × 6 ÷ 24 = 51.57″ per pixel.
    expect(pixelScale(6, 24)).toBeCloseTo(51.566, 2);
    // 20.83 s (the 500 rule at 24 mm): 15.041 × 20.83 = 313.4″, ÷ 51.57 = 6.08 px.
    expect(trailPixels(500 / 24, 24, 6, 0)).toBeCloseTo(6.08, 1);
    // At declination 60° the drift halves.
    expect(trailPixels(500 / 24, 24, 6, 60)).toBeCloseTo(3.04, 1);
    expect(trailPixels(10, 24, 6, 90)).toBeCloseTo(0, 5);
  });

  it('builds a row per lens', () => {
    const rows = exposureTable({ crop: 1, widthMm: 36 }, 24, 2.8, 0, [24, 50]);
    expect(rows).toHaveLength(2);
    // 24 MP full frame: 6 µm pixels; NPF (35 × 2.8 + 30 × 6) ÷ 24 = 11.58 s.
    expect(rows[0]!.npfS).toBeCloseTo(11.58, 2);
    expect(rows[0]!.rule500S).toBeCloseTo(20.83, 2);
    expect(rows[1]!.rule500S).toBeCloseTo(10, 5);
    // Under the 500 rule the time falls as 1/f and the drift per second rises with f, so the trail in pixels is the same for every lens.
    expect(rows[1]!.trail500Px).toBeCloseTo(rows[0]!.trail500Px, 5);
  });
});
