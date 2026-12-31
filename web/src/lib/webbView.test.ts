import { describe, expect, it } from 'vitest';
import { instrumentsIn, WEBB_FIRST_IMAGES, WEBB_LAUNCH, wholeDays } from './webbView';

describe('Webb view', () => {
  it('reads instruments from release titles', () => {
    expect(instrumentsIn('Test Galaxy Field (NIRCam Image)')).toEqual(['NIRCam']);
    expect(instrumentsIn('Cat’s Paw Nebula (NIRCam and MIRI image)')).toEqual(['NIRCam', 'MIRI']);
    expect(instrumentsIn('Test Cluster')).toEqual([]);
    // NIRCam must not also match inside a longer word.
    expect(instrumentsIn('NIRCams')).toEqual([]);
  });

  it('counts days since launch', () => {
    // 25 Dec 2021 to 31 Dec 2026: 5 years with one leap day (2024) = 1826 days, plus 6 days.
    expect(wholeDays(WEBB_LAUNCH, Date.UTC(2026, 11, 31, 18))).toBe(1832);
    expect(wholeDays(WEBB_LAUNCH, WEBB_FIRST_IMAGES)).toBe(198);
  });
});
