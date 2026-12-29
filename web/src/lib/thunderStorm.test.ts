import { describe, expect, it } from 'vitest';
import { stormTrend } from './thunder';

describe('storm trend', () => {
  it('needs two strikes', () => {
    expect(stormTrend([5])).toBeNull();
  });
  it('sees a storm coming closer, moving away or holding', () => {
    expect(stormTrend([8, 6.5, 5])).toBe('closer');
    expect(stormTrend([3, 4, 5.2])).toBe('away');
    expect(stormTrend([4, 4.2, 3.9])).toBe('steady');
  });
  it('looks only at the last four strikes', () => {
    expect(stormTrend([20, 2, 2.1, 2, 2.2])).toBe('steady');
  });
});
