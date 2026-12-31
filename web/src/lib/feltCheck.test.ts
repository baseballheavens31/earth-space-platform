import { describe, expect, it } from 'vitest';
import { feltWords, newerThanFelt } from './feltCheck';

describe('feltWords', () => {
  it('follows the USGS magnitude bands', () => {
    expect(feltWords(1.8)).toMatch(/usually not felt/);
    expect(feltWords(2.5)).toMatch(/often felt close/);
    expect(feltWords(4.2)).toMatch(/tens of miles/);
    expect(feltWords(5.5)).toMatch(/can cause damage/);
    expect(feltWords(null)).toMatch(/not known/);
  });
});

describe('newerThanFelt', () => {
  const q = (id: string, iso: string, felt: number | null = null) => ({ id, occurredAt: iso, feltReports: felt });
  it('returns the newest recorded quake when it is newer than the latest felt one', () => {
    const rec = [q('a', '2026-12-31T10:00:00Z'), q('b', '2026-12-31T12:30:00Z'), q('c', '2026-12-30T09:00:00Z')];
    expect(newerThanFelt(rec, q('f', '2026-12-31T11:00:00Z', 40))?.id).toBe('b');
    expect(newerThanFelt(rec, undefined)?.id).toBe('b');
  });
  it('returns null when the newest is the felt one or older', () => {
    const rec = [q('b', '2026-12-31T12:30:00Z')];
    expect(newerThanFelt(rec, q('b', '2026-12-31T12:30:00Z', 3))).toBeNull();
    expect(newerThanFelt(rec, q('x', '2026-12-31T13:00:00Z', 3))).toBeNull();
    expect(newerThanFelt([], undefined)).toBeNull();
  });
});
