import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { epicFacing, epicRegion, lonFromUtcOffset, lonGap, parseEpic } from '../src/providers/epic';

const body = JSON.parse(readFileSync(resolve(__dirname, 'recorded/epic-natural-251215.json'), 'utf8'));

describe('NASA EPIC (recorded list, 15 December 2026)', () => {
  const imgs = parseEpic(body, 'https://x');
  it('reads every photo in time order with image and thumbnail addresses', () => {
    expect(imgs).toHaveLength(11);
    expect(imgs[0]).toEqual({
      id: 'epic_1b_20261215003634',
      taken: '2026-12-15T00:31:45.000Z',
      centreLat: -27.897949,
      centreLon: 170.852051,
      imageUrl: 'https://x/archive/natural/2026/12/15/jpg/epic_1b_20261215003634.jpg',
      thumbUrl: 'https://x/archive/natural/2026/12/15/thumbs/epic_1b_20261215003634.jpg',
    });
  });
  it('picks the photo facing a longitude, across the date line too', () => {
    expect(epicFacing(imgs, -74)!.centreLon).toBeCloseTo(-88.73, 1); // New York
    expect(epicFacing(imgs, 0)!.centreLon).toBeCloseTo(8.61, 1); // London
    expect(epicFacing(imgs, 179)!.centreLon).toBeCloseTo(170.85, 1);
    expect(epicFacing(imgs, -179)!.centreLon).toBeCloseTo(170.85, 1);
    expect(epicFacing([], 0)).toBeNull();
  });
  it('rejects unsafe names and bad rows', () => {
    expect(parseEpic([{ image: '../x', date: '2026-12-15 00:31:45', centroid_coordinates: { lat: 0, lon: 0 } }])).toEqual([]);
    expect(() => parseEpic({})).toThrow();
  });
});

describe('helpers', () => {
  it('measures longitude gaps the short way round', () => {
    expect(lonGap(170, -170)).toBe(20);
    expect(lonGap(-74, 8)).toBe(82);
  });
  it('estimates longitude from the UTC offset', () => {
    expect(lonFromUtcOffset(-300)).toBe(-75);
    expect(lonFromUtcOffset(60)).toBe(15);
  });
  it('names the region', () => {
    expect(epicRegion(-88.7)).toBe('the Americas and the Atlantic');
    expect(epicRegion(170.85)).toBe('the Pacific');
    expect(epicRegion(8.6)).toBe('Africa and Europe');
  });
});
