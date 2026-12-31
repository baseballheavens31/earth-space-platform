// Inside the Earth, from the Preliminary Reference Earth Model (Dziewonski and Anderson, 1981).
// Density comes from PREM's published polynomials; mass, gravity and pressure are integrated from it here.

export const EARTH_RADIUS_KM = 6371;
const G = 6.674e-11;

/** PREM density shells: outer radius in km and density in g/cm³ as a polynomial in x = r / 6371. */
const SHELLS: { r1: number; c: number[] }[] = [
  { r1: 1221.5, c: [13.0885, 0, -8.8381] }, // inner core
  { r1: 3480, c: [12.5815, -1.2638, -3.6426, -5.5281] }, // outer core
  { r1: 5701, c: [7.9565, -6.4761, 5.5283, -3.0807] }, // lower mantle
  { r1: 5771, c: [5.3197, -1.4836] },
  { r1: 5971, c: [11.2494, -8.0298] },
  { r1: 6151, c: [7.1089, -3.8045] },
  { r1: 6346.6, c: [2.691, 0.6924] }, // top of the mantle (lithosphere and low-velocity zone)
  { r1: 6356, c: [2.9] }, // lower crust
  { r1: 6368, c: [2.6] }, // upper crust
  { r1: 6371, c: [1.02] }, // the model's average 3 km ocean
];

/** Density in g/cm³ at a radius in km (just inside a boundary, the deeper shell's value). */
export function densityAt(rKm: number): number {
  const r = Math.min(Math.max(rKm, 0), EARTH_RADIUS_KM);
  const s = SHELLS.find((x) => r <= x.r1) ?? SHELLS[SHELLS.length - 1]!;
  const x = r / EARTH_RADIUS_KM;
  return s.c.reduce((sum, k, i) => sum + k * x ** i, 0);
}

const STEP = 0.5; // km
const N = Math.round(EARTH_RADIUS_KM / STEP);
// Mass inside each radius, then gravity, then pressure (integrated down from the surface).
const massBelow = new Float64Array(N + 1);
const gravity = new Float64Array(N + 1);
const pressure = new Float64Array(N + 1);
for (let i = 1; i <= N; i++) {
  const rm = (i - 0.5) * STEP * 1000;
  massBelow[i] = massBelow[i - 1]! + 4 * Math.PI * rm * rm * densityAt(rm / 1000) * 1000 * STEP * 1000;
}
for (let i = 1; i <= N; i++) {
  const r = i * STEP * 1000;
  gravity[i] = (G * massBelow[i]!) / (r * r);
}
for (let i = N - 1; i >= 0; i--) {
  const rm = (i + 0.5) * STEP * 1000;
  const g = (gravity[i]! + gravity[i + 1]!) / 2;
  pressure[i] = pressure[i + 1]! + densityAt(rm / 1000) * 1000 * g * STEP * 1000;
}

const at = (arr: Float64Array, rKm: number) => {
  const f = Math.min(Math.max(rKm, 0), EARTH_RADIUS_KM) / STEP;
  const i = Math.floor(f);
  return i >= N ? arr[N]! : arr[i]! + (arr[i + 1]! - arr[i]!) * (f - i);
};

/** Total mass of the model Earth in kg. */
export const EARTH_MASS_KG = massBelow[N]!;

/** Mass inside a radius, kg. */
export const massInside = (rKm: number) => at(massBelow, rKm);

/** The main layers by depth (km), matching the layer cards on the page. */
export const LAYER_DEPTHS = [
  { id: 'crust', name: 'Crust', top: 0, bottom: 24.4, state: 'solid' },
  { id: 'upper-mantle', name: 'Upper mantle', top: 24.4, bottom: 670, state: 'solid' },
  { id: 'lower-mantle', name: 'Lower mantle', top: 670, bottom: 2891, state: 'solid' },
  { id: 'outer-core', name: 'Outer core', top: 2891, bottom: 5149.5, state: 'liquid' },
  { id: 'inner-core', name: 'Inner core', top: 5149.5, bottom: 6371, state: 'solid' },
] as const;

export interface DepthReading {
  depthKm: number;
  layer: (typeof LAYER_DEPTHS)[number];
  densityGcm3: number;
  pressureGPa: number;
  /** Pressure in standard atmospheres (1 atm = 101,325 Pa). */
  pressureAtm: number;
  gravityMs2: number;
  /** Share of the way to the centre, 0 to 1. */
  share: number;
}

/** What it is like at a depth below the surface, km (0 to 6,371). */
export function atDepth(depthKm: number): DepthReading {
  const d = Math.min(Math.max(depthKm, 0), EARTH_RADIUS_KM);
  const r = EARTH_RADIUS_KM - d;
  const layer = LAYER_DEPTHS.find((l) => d < l.bottom) ?? LAYER_DEPTHS[4];
  const p = at(pressure, r);
  return {
    depthKm: d,
    layer,
    // Read density just below the depth, so a boundary shows the deeper layer.
    densityGcm3: densityAt(Math.max(0, r - 1e-6)),
    pressureGPa: p / 1e9,
    pressureAtm: p / 101_325,
    gravityMs2: at(gravity, r),
    share: d / EARTH_RADIUS_KM,
  };
}

/** Share of Earth's volume and mass in each main layer. */
export function layerShares(): { id: string; name: string; volume: number; mass: number }[] {
  const vol = (r: number) => r ** 3;
  return LAYER_DEPTHS.map((l) => {
    const rOut = EARTH_RADIUS_KM - l.top, rIn = EARTH_RADIUS_KM - l.bottom;
    return {
      id: l.id,
      name: l.name,
      volume: (vol(rOut) - vol(rIn)) / vol(EARTH_RADIUS_KM),
      mass: (massInside(rOut) - massInside(rIn)) / EARTH_MASS_KG,
    };
  });
}
