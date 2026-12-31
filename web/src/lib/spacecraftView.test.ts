import { describe, expect, it } from 'vitest';
import { instrumentsOn, lightDays, roundTripSeconds, signalDuration } from './spacecraftView';

describe('spacecraft view', () => {
  it('turns distance into light time', () => {
    // 1 au = 149,597,870.7 km; light travels 299,792.458 km/s, so 1 au takes 499.005 s.
    expect(roundTripSeconds(1)).toBeCloseTo(998.01, 1);
    // NASA: Voyager 1 reached one light-day, 25.902 billion km, on 18 Nov 2026.
    expect(lightDays(25.902e9 / 149_597_870.7)).toBeCloseTo(1, 3);
    // JPL Horizons, 19 Dec 2026: Voyager 1 173.471 au from Earth.
    expect(lightDays(173.471016352171)).toBeGreaterThan(1);
  });

  it('writes durations for people', () => {
    expect(signalDuration(4.93)).toBe('4.9 seconds');
    expect(signalDuration(499)).toBe('8 minutes');
    expect(signalDuration(86_563)).toBe('24 hours 3 min');
    expect(signalDuration(3599.9 + 3600)).toBe('2 hours 0 min');
    expect(signalDuration(2 * 86_563)).toBe('2 days 0 hours');
  });

  it('counts the Voyager instruments still on', () => {
    expect(instrumentsOn('v1')).toBe(2);
    expect(instrumentsOn('v2')).toBe(3);
  });
});
