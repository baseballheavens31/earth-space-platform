/**
 * Wet-bulb temperature: the lowest temperature evaporation can cool air (or wet skin) to, from air temperature and
 * relative humidity. Solved from the psychrometer equation, as the NWS El Paso weather calculator does:
 *   e = es(Tw) − γ·P·(T − Tw),  γ = 0.00066·(1 + 0.00115·Tw) per °C,  es from the Magnus/Bolton formula (hPa, °C).
 * Stull (2011, J. Appl. Meteor. Climatol. 50, 2267) is kept as a cross-check: his one-line fit, good to about 1 °C
 * for 5–99% humidity and −20 to 50 °C at sea level.
 */

/** Saturation vapour pressure over water (hPa) at t °C (Bolton 1980). */
export const satVapourHpa = (t: number) => 6.112 * Math.exp((17.67 * t) / (t + 243.5));

/** Standard sea-level pressure, hPa. */
export const SEA_LEVEL_HPA = 1013.25;

/** Air pressure (hPa) at an elevation in metres, standard atmosphere. */
export const pressureAtHpa = (m: number) => SEA_LEVEL_HPA * Math.pow(1 - 2.25577e-5 * m, 5.25588);

/** Wet-bulb temperature (°C) from air temperature (°C), relative humidity (%) and pressure (hPa); null outside sensible input. */
export function wetBulbC(t: number, rh: number, pHpa = SEA_LEVEL_HPA): number | null {
  if (!Number.isFinite(t) || !Number.isFinite(rh) || !Number.isFinite(pHpa) || rh <= 0 || rh > 100 || t < -50 || t > 60 || pHpa < 300 || pHpa > 1100) return null;
  const e = (rh / 100) * satVapourHpa(t);
  // f(Tw) rises with Tw; the root lies between far below the dew point and the air temperature.
  let lo = -80, hi = t;
  for (let i = 0; i < 60; i++) {
    const m = (lo + hi) / 2;
    const f = satVapourHpa(m) - 0.00066 * (1 + 0.00115 * m) * pHpa * (t - m) - e;
    if (f > 0) hi = m;
    else lo = m;
  }
  return (lo + hi) / 2;
}

/** Stull's 2011 fit (°C), sea level only. */
export function stullWetBulbC(t: number, rh: number): number {
  return (
    t * Math.atan(0.151977 * Math.sqrt(rh + 8.313659)) +
    Math.atan(t + rh) -
    Math.atan(rh - 1.676331) +
    0.00391838 * Math.pow(rh, 1.5) * Math.atan(0.023101 * rh) -
    4.686035
  );
}

export const fToC = (f: number) => ((f - 32) * 5) / 9;
export const cToF = (c: number) => (c * 9) / 5 + 32;

/**
 * What a wet-bulb reading means, in °C. Descriptive bands, not an official warning scale: 35 °C is the theoretical
 * limit where sweat can no longer shed body heat (Sherwood and Huber 2010); about 31 °C is where young, healthy
 * people in a Penn State heat chamber could no longer keep their core temperature steady (Vecellio et al. 2022).
 */
export const WET_BULB_BANDS: { min: number; label: string; meaning: string; color: string }[] = [
  { min: 35, label: 'Beyond survivable', meaning: 'Above the theoretical limit: even in shade with wind, sweat cannot remove body heat, and a healthy person would overheat within about six hours.', color: '#5c1a1a' },
  { min: 31, label: 'Extreme', meaning: 'Past the level where young, healthy volunteers in a lab could no longer keep cool at rest. Reached only briefly, in a few places such as the Persian Gulf coast and the Indus valley.', color: '#8e1f1f' },
  { min: 28, label: 'Dangerous', meaning: 'Sweat cools the body much less well. Hard work or exercise outdoors quickly becomes dangerous; older people and anyone unwell are at risk even at rest.', color: '#b8461b' },
  { min: 25, label: 'Oppressive', meaning: 'Very humid heat, like a steamy tropical afternoon. The body cools slowly; take breaks, drink water and find shade or air conditioning.', color: '#9a5b00' },
  { min: 20, label: 'Muggy', meaning: 'A warm, humid day. Sweat still cools you, but less well than in dry air.', color: '#7a6a00' },
  { min: -Infinity, label: 'Comfortable', meaning: 'Sweat evaporates easily and cools the body well.', color: '#2e7d4f' },
];

export const wetBulbBand = (c: number) => WET_BULB_BANDS.find((b) => c >= b.min)!;

/** Chart rows: air temperature (°F, 70–120 by 5) against humidity (10–100% by 10), wet bulb rounded °F at sea level. */
export function wetBulbTableF(): { tF: number; cells: { rh: number; wF: number }[] }[] {
  const out: { tF: number; cells: { rh: number; wF: number }[] }[] = [];
  for (let tF = 70; tF <= 120; tF += 5) {
    const cells: { rh: number; wF: number }[] = [];
    for (let rh = 10; rh <= 100; rh += 10) cells.push({ rh, wF: Math.round(cToF(wetBulbC(fToC(tF), rh)!)) });
    out.push({ tF, cells });
  }
  return out;
}

/** The same chart in °C: air 20–48 °C by 4, wet bulb rounded °C. */
export function wetBulbTableC(): { tC: number; cells: { rh: number; wC: number }[] }[] {
  const out: { tC: number; cells: { rh: number; wC: number }[] }[] = [];
  for (let tC = 20; tC <= 48; tC += 4) {
    const cells: { rh: number; wC: number }[] = [];
    for (let rh = 10; rh <= 100; rh += 10) cells.push({ rh, wC: Math.round(wetBulbC(tC, rh)!) });
    out.push({ tC, cells });
  }
  return out;
}
