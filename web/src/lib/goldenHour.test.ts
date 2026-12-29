import { describe, expect, it } from 'vitest';
import { sunEdges } from './goldenHour';

describe('golden and blue hour', () => {
  // London, 21 June 2027 (BST = UTC+1): sunrise about 04:43, sunset about 21:21 local.
  const day = new Date('2027-06-20T23:00:00Z');
  const { rise, set } = sunEdges(51.507, -0.128, day);
  it('finds sunrise and sunset with the Sun in the north-east and north-west', () => {
    expect(rise!.at.toISOString().slice(11, 16)).toMatch(/03:4[0-9]/);
    expect(set!.at.toISOString().slice(11, 16)).toMatch(/20:2[0-9]/);
    expect(rise!.azimuth).toBeGreaterThan(40);
    expect(rise!.azimuth).toBeLessThan(55);
    expect(set!.azimuth).toBeGreaterThan(305);
    expect(set!.azimuth).toBeLessThan(320);
  });
  it('puts golden hour around the sunset and blue hour after it', () => {
    const g = set!.golden!,
      b = set!.blue!;
    expect(g.start.getTime()).toBeLessThan(set!.at.getTime());
    expect(g.end.getTime()).toBeGreaterThan(set!.at.getTime());
    expect(b.start.getTime()).toBe(g.end.getTime());
    expect(b.end.getTime()).toBeGreaterThan(b.start.getTime());
    expect((g.end.getTime() - g.start.getTime()) / 60_000).toBeGreaterThan(60);
  });
  it('puts blue hour before golden hour in the morning', () => {
    expect(rise!.blue!.end.getTime()).toBe(rise!.golden!.start.getTime());
  });
  it('has no sunset in the polar night', () => {
    const r = sunEdges(78.22, 15.65, new Date('2027-12-20T23:00:00Z'));
    expect(r.set).toBeNull();
    expect(r.rise).toBeNull();
  });
});
