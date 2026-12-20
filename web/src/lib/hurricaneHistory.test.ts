import { describe, expect, it } from 'vitest';
import { category, strengthAt } from '../pages/HurricaneHistoryPage';

describe('hurricane categories', () => {
  it('follows the Saffir-Simpson thresholds in knots', () => {
    expect([30, 34, 63, 64, 82, 83, 96, 113, 137].map(category)).toEqual([-1, 0, 0, 1, 1, 2, 3, 4, 5]);
    expect(category(null)).toBe(-1);
  });
  it('goes by the record status at closest approach', () => {
    expect(strengthAt({ status: 'HU', wind_at_closest_kt: 105 })).toBe(3);
    expect(strengthAt({ status: 'HU', wind_at_closest_kt: 60 })).toBe(1);
    expect(strengthAt({ status: 'TS', wind_at_closest_kt: 50 })).toBe(0);
    expect(strengthAt({ status: 'EX', wind_at_closest_kt: 70 })).toBe(-1);
    expect(strengthAt({ status: 'TD', wind_at_closest_kt: 30 })).toBe(-1);
  });
});
