/**
 * Writes web/src/data/constellation-centres.json: the middle of each constellation's official IAU area, as right
 * ascension (degrees) and declination, worked out by sampling the sky on a 0.25° grid with astronomy-engine's
 * constellation boundaries and averaging the points as unit vectors (so areas across 0h are handled).
 * The catalogue's own label points (sky.json) sit near the bright figure, which is far from the middle for some
 * (Cassiopeia's label is at 23h36m, the area's middle near 1h), and that shifted their "best month" a month early.
 * Usage (from web/): npx tsx ../tools/build-constellation-centres.ts
 */
import { writeFileSync } from 'node:fs';
import * as A from 'astronomy-engine';

const D = Math.PI / 180;
const STEP = 0.25;
const acc = new Map<string, [number, number, number]>();
for (let dec = -90 + STEP / 2; dec < 90; dec += STEP) {
  const cd = Math.cos(dec * D);
  // Equal-area sampling: fewer points in right ascension near the poles.
  const step = STEP / Math.max(0.005, cd);
  for (let ra = step / 2; ra < 360; ra += step) {
    const s = A.Constellation(ra / 15, dec).symbol;
    const a = acc.get(s) ?? [0, 0, 0];
    a[0] += cd * Math.cos(ra * D);
    a[1] += cd * Math.sin(ra * D);
    a[2] += Math.sin(dec * D);
    acc.set(s, a);
  }
}
const out: Record<string, [number, number]> = {};
for (const [abbr, [x, y, z]] of [...acc.entries()].sort()) {
  out[abbr] = [Math.round((((Math.atan2(y, x) / D) + 360) % 360) * 100) / 100, Math.round((Math.atan2(z, Math.hypot(x, y)) / D) * 100) / 100];
}
writeFileSync(new URL('../web/src/data/constellation-centres.json', import.meta.url), JSON.stringify(out, null, 0).replace(/\],/g, '],\n') + '\n');
console.log(Object.keys(out).length, 'constellations');
