import { describe, expect, it } from 'vitest';
import { basinOf, parseGlobalStorms, stormClass } from './globalStorms';

describe('storms outside the NHC area', () => {
  it('puts positions in the right basin and leaves NHC waters out', () => {
    expect(basinOf(15, 135)).toBe('westPacific');
    expect(basinOf(15, 88)).toBe('northIndian');
    expect(basinOf(-18, 55)).toBe('southWestIndian');
    expect(basinOf(-15, 125)).toBe('australian');
    expect(basinOf(-15.3, -148.9)).toBe('southPacific');
    expect(basinOf(25, -70)).toBeNull();
    expect(basinOf(15, -150)).toBeNull();
  });
  it('classes winds like Saffir-Simpson', () => {
    expect([30, 35, 70, 90, 100, 120, 140, null].map(stormClass)).toEqual(['depression', 'storm', 1, 2, 3, 4, 5, null]);
  });
  it('reads EONET severe storms with their last position and wind', () => {
    const body = JSON.stringify({
      events: [
        {
          id: 'EONET_1',
          title: 'Tropical Cyclone 08P',
          categories: [{ id: 'severeStorms' }],
          sources: [{ id: 'JTWC', url: 'https://example.test/08p' }],
          geometry: [
            { date: '2026-12-24T18:00:00Z', type: 'Point', coordinates: [-150, -14], magnitudeValue: 30, magnitudeUnit: 'kts' },
            { date: '2026-12-25T06:00:00Z', type: 'Point', coordinates: [-148.9, -15.3], magnitudeValue: 35, magnitudeUnit: 'kts' },
          ],
        },
        {
          id: 'EONET_2',
          title: 'Hurricane in the Atlantic',
          categories: [{ id: 'severeStorms' }],
          geometry: [{ date: '2026-09-01T00:00:00Z', type: 'Point', coordinates: [-60, 20] }],
        },
        {
          id: 'EONET_3',
          title: 'Wildfire',
          categories: [{ id: 'wildfires' }],
          geometry: [{ date: '2026-12-01T00:00:00Z', type: 'Point', coordinates: [130, -20] }],
        },
      ],
    });
    const s = parseGlobalStorms(body);
    expect(s).toHaveLength(1);
    expect(s[0]).toMatchObject({ title: 'Tropical Cyclone 08P', basin: 'southPacific', windKts: 35, lat: -15.3, source: 'JTWC' });
    expect(s[0]!.track).toHaveLength(2);
    expect(parseGlobalStorms('not json')).toEqual([]);
  });
});
