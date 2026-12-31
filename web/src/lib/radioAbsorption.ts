/**
 * Shortwave (HF) absorption from solar-flare X-rays, worked out with the published relations behind NOAA SWPC's
 * D-RAP model (Global D-Region Absorption Prediction documentation):
 *   - highest affected frequency at the sub-solar point: HAF = 10·log10(flux in W/m²) + 65 MHz
 *     (the frequency at which a vertical path loses 1 dB);
 *   - away from the sub-solar point it tapers as (cos χ)^0.75, χ the solar zenith angle, reaching zero at the terminator;
 *   - absorption at another frequency: A(f) = (HAF / f)^1.5 dB.
 * The night side is unaffected by flare X-rays. Proton (polar cap) absorption is not included.
 */

/** HAF at the sub-solar point, MHz (0 when the flux is too low to matter). */
export function hafSubsolar(fluxWm2: number): number {
  if (!(fluxWm2 > 0)) return 0;
  return Math.max(0, 10 * Math.log10(fluxWm2) + 65);
}

/** HAF at a place where the Sun is `sunAltDeg` above the horizon, MHz. */
export function hafAt(fluxWm2: number, sunAltDeg: number): number {
  if (sunAltDeg <= 0) return 0;
  const cosZenith = Math.sin((sunAltDeg * Math.PI) / 180);
  return hafSubsolar(fluxWm2) * cosZenith ** 0.75;
}

/** Absorption in dB on a vertical path at `mhz`, given the local HAF. */
export function absorptionDb(mhz: number, haf: number): number {
  if (!(haf > 0) || !(mhz > 0)) return 0;
  return (haf / mhz) ** 1.5;
}

export interface BandResult {
  band: string;
  mhz: number;
  db: number;
  /** At least 1 dB lost on a vertical path: D-RAP's line for "affected". */
  affected: boolean;
}

/** Amateur (ham) HF bands, with what they are mostly used for. */
export const HF_BANDS: { band: string; mhz: number; use: string }[] = [
  { band: '80 m', mhz: 3.5, use: 'regional contacts, mostly at night' },
  { band: '40 m', mhz: 7.0, use: 'contacts within a few thousand km' },
  { band: '30 m', mhz: 10.1, use: 'digital modes; close to the frequencies aircraft use over oceans' },
  { band: '20 m', mhz: 14.0, use: 'the main long-distance band by day' },
  { band: '15 m', mhz: 21.0, use: 'long-distance contacts near solar maximum' },
  { band: '10 m', mhz: 28.0, use: 'long-distance contacts when the Sun is active' },
];

export function bandsAt(fluxWm2: number, sunAltDeg: number): BandResult[] {
  const haf = hafAt(fluxWm2, sunAltDeg);
  return HF_BANDS.map(({ band, mhz }) => {
    const db = absorptionDb(mhz, haf);
    return { band, mhz, db, affected: db >= 1 };
  });
}

/** NOAA space weather scale for radio blackouts, in our own words (thresholds and frequency per 11-year cycle from NOAA). */
export const R_TABLE: { r: number; name: string; flare: string; flux: string; perCycle: string; effect: string }[] = [
  { r: 1, name: 'Minor', flare: 'M1', flux: '10⁻⁵', perCycle: 'about 2,000 (950 days)', effect: 'Weak or short loss of HF contact on the sunlit side; brief trouble for low-frequency navigation.' },
  { r: 2, name: 'Moderate', flare: 'M5', flux: '5 × 10⁻⁵', perCycle: 'about 350 (300 days)', effect: 'HF contact lost on the sunlit side for tens of minutes.' },
  { r: 3, name: 'Strong', flare: 'X1', flux: '10⁻⁴', perCycle: 'about 175 (140 days)', effect: 'Wide HF blackout on the sunlit side for about an hour; low-frequency navigation degraded.' },
  { r: 4, name: 'Severe', flare: 'X10', flux: '10⁻³', perCycle: 'about 8 (8 days)', effect: 'HF blacked out over most of the sunlit side for one to two hours; some satellite navigation errors.' },
  { r: 5, name: 'Extreme', flare: 'X20', flux: '2 × 10⁻³', perCycle: 'fewer than 1', effect: 'No HF contact on the whole sunlit side for hours; satellite navigation errors for hours.' },
];
