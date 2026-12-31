import { describe, expect, it } from 'vitest';
import { bearingDeg, compassWord, fromGlobalPx, nearestDark, smooth, tilesAround, toGlobalPx, type Grid } from './darkSkySearch';

function cityGrid(lat: number, lon: number) {
  const { x0, y0 } = tilesAround(lat, lon);
  const w = 768;
  const h = 768;
  const lum = new Float32Array(w * h);
  const { gx, gy } = toGlobalPx(lat, lon);
  const cx = gx - x0 * 256;
  const cy = gy - y0 * 256;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) lum[y * w + x] = 255 * Math.exp(-((x - cx) ** 2 + (y - cy) ** 2) / (2 * 60 ** 2));
  const g: Grid = { x0, y0, w, h, lum };
  return { g, cx, cy };
}

describe('dark sky search', () => {
  it('round-trips pixel coordinates', () => {
    const { gx, gy } = toGlobalPx(40.71, -74.0);
    const p = fromGlobalPx(gx, gy);
    expect(p.lat).toBeCloseTo(40.71, 6);
    expect(p.lon).toBeCloseTo(-74.0, 6);
  });
  it('compass words', () => {
    expect(compassWord(bearingDeg(0, 0, 1, 0))).toBe('north');
    expect(compassWord(bearingDeg(0, 0, 0, 1))).toBe('east');
    expect(compassWord(bearingDeg(0, 0, -1, -1))).toBe('southwest');
  });
  it('smoothing averages a window', () => {
    const g: Grid = { x0: 0, y0: 0, w: 3, h: 3, lum: new Float32Array([0, 0, 0, 0, 9, 0, 0, 0, 0]) };
    const s = smooth(g, 1);
    expect(s[4]).toBeCloseTo(1);
    expect(s[0]).toBeCloseTo(9 / 4);
  });
  it('finds the nearest dark land outside a bright city, and skips water', () => {
    const { g } = cityGrid(40.71, -74.0);
    const s = smooth(g, 6);
    const all = nearestDark(g, s, 40.71, -74.0, 12, () => true, 6);
    expect(all.spot).not.toBeNull();
    // exp(-d²/2σ²)·255 < 12 at d ≈ 2.47σ = 148 px; one pixel is about 0.46 km here.
    expect(all.spot!.km).toBeGreaterThan(55);
    expect(all.spot!.km).toBeLessThan(80);
    const westOnly = nearestDark(g, s, 40.71, -74.0, 12, (_la, lo) => lo < -74.5, 6);
    expect(['west', 'northwest', 'southwest']).toContain(westOnly.spot!.direction);
    const none = nearestDark(g, s, 40.71, -74.0, 12, () => false, 6);
    expect(none.spot).toBeNull();
    expect(none.searchedKm).toBeGreaterThan(100);
  });
});

