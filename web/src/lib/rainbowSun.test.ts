import { describe, expect, it } from 'vitest';
import { rainbowSun } from './rainbow';

describe('when the sun is low enough for a rainbow', () => {
  it('splits a summer day in London around the high midday sun', () => {
    const r = rainbowSun(51.507, -0.128, new Date('2027-06-20T23:00:00Z'));
    expect(r.kind).toBe('split');
    if (r.kind !== 'split') return;
    // The Sun passes 42° late morning and drops below it mid-afternoon (UTC).
    expect(r.morningEnd.getUTCHours()).toBeGreaterThanOrEqual(7);
    expect(r.morningEnd.getUTCHours()).toBeLessThanOrEqual(9);
    expect(r.afternoonStart.getUTCHours()).toBeGreaterThanOrEqual(14);
    expect(r.afternoonStart.getUTCHours()).toBeLessThanOrEqual(16);
  });
  it('allows the whole day in a London winter, when the Sun stays under 42°', () => {
    expect(rainbowSun(51.507, -0.128, new Date('2027-12-21T00:00:00Z')).kind).toBe('all');
  });
  it('allows none in the polar night', () => {
    expect(rainbowSun(78.22, 15.65, new Date('2027-12-20T23:00:00Z')).kind).toBe('none');
  });
});
