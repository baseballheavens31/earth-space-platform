import { describe, expect, it } from 'vitest';
import { placeWords, quakeHref, quakeIdFromSlug, quakeSlug } from './quakeSlug';

describe('earthquake addresses', () => {
  it('puts magnitude and place before the USGS ID', () => {
    expect(quakeSlug('us7000u9tn', 5.2, '10 km NE of Tokyo, Japan')).toBe('m5-2-near-tokyo-japan-us7000u9tn');
    expect(quakeSlug('us7000u9tn', 7, 'Fiji region')).toBe('m7-0-fiji-region-us7000u9tn');
    expect(quakeSlug('ci40123456', 3.4, '5 km WSW of Cañon City, CO')).toBe('m3-4-near-canon-city-co-ci40123456');
    expect(quakeSlug('ak0251a', -0.4, '8 km S of Willow, Alaska')).toBe('earthquake-near-willow-alaska-ak0251a');
    expect(quakeSlug('nc75123', 2.1, null)).toBe('m2-1-nc75123');
    expect(quakeSlug('nc75123', null, null)).toBe('nc75123');
  });
  it('reads the ID back from new and old addresses', () => {
    for (const [id, mag, place] of [['us7000u9tn', 5.2, '10 km NE of Tokyo, Japan'], ['ak0251a', -0.4, 'Willow'], ['nc75123', 2.1, null], ['mb80123', 1, 'Montana']] as const)
      expect(quakeIdFromSlug(quakeSlug(id, mag, place))).toBe(id);
    expect(quakeIdFromSlug('us7000u9tn')).toBe('us7000u9tn');
    expect(quakeIdFromSlug('mb80123')).toBe('mb80123');
  });
  it('keeps long places short', () => {
    expect(placeWords('South of the Fiji Islands and a very long extra description of somewhere remote').length).toBeLessThanOrEqual(60);
  });
  it('builds a link from a feed event', () => {
    expect(quakeHref({ providerEventId: 'us7000u9tn', place: 'Fiji region', ext: { magnitude: 6.04 } })).toBe('/earthquakes/m6-0-fiji-region-us7000u9tn');
  });
});
