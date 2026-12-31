import { describe, expect, it } from 'vitest';
import { formatSpan, sunArcmin, sunriseSeconds, SUN_VS_FULL_MOON, sunVsFullMoon } from './planetSunrise';

describe('sunrise on other worlds', () => {
  it('gives about 32 arcminutes for the Sun from Earth', () => {
    // 2 × atan(695,700 / 149,597,870.7) = 0.5329° = 31.97′
    expect(sunArcmin(1)).toBeCloseTo(31.97, 1);
    expect(sunArcmin(1.524)).toBeCloseTo(31.97 / 1.524, 1);
  });
  it('times the Sun’s disc clearing the horizon at the equator', () => {
    // Earth: 0.5329° / 360° × 24 h = 2.13 minutes
    expect(sunriseSeconds(1, 24) / 60).toBeCloseTo(2.13, 2);
    // The Moon: 0.5329° / 360° × 708.7 h = 1.05 hours
    expect(sunriseSeconds(1, 708.7) / 3600).toBeCloseTo(1.049, 2);
    // Mars: (0.5329 / 1.524)° / 360° × 24.7 h = 86 s
    expect(sunriseSeconds(1.524, 24.7)).toBeCloseTo(86.3, 0);
    // Mercury: (0.5329 / 0.387)° / 360° × 4222.6 h = 16.2 hours
    expect(sunriseSeconds(0.387, 4222.6) / 3600).toBeCloseTo(16.15, 1);
  });
  it('compares the Sun with the full Moon', () => {
    expect(SUN_VS_FULL_MOON).toBeCloseTo(398_107, -1);
    // Neptune at 30.1 AU: 398,107 / 906 = about 440 full Moons
    expect(Math.round(sunVsFullMoon(30.1))).toBe(439);
    expect(Math.round(sunVsFullMoon(39.5))).toBe(255);
  });
  it('formats spans', () => {
    expect(formatSpan(5.6)).toBe('6 seconds');
    expect(formatSpan(1)).toBe('1 second');
    expect(formatSpan(128)).toBe('2.1 minutes');
    expect(formatSpan(3777)).toBe('63 minutes');
    expect(formatSpan(20_520)).toBe('5.7 hours');
    expect(formatSpan(58_140)).toBe('16 hours');
  });
});
