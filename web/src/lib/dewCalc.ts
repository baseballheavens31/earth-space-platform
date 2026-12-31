/** Dew point from air temperature and relative humidity (Magnus formula, Alduchov & Eskridge constants), °C in, °C out. */
export function dewPointC(tempC: number, rh: number): number {
  const a = 17.625, b = 243.04;
  const g = Math.log(Math.max(0.1, Math.min(100, rh)) / 100) + (a * tempC) / (b + tempC);
  return (b * g) / (a - g);
}

/** Relative humidity from air temperature and dew point, °C. */
export function relativeHumidity(tempC: number, dewC: number): number {
  const a = 17.625, b = 243.04;
  return 100 * Math.exp((a * dewC) / (b + dewC) - (a * tempC) / (b + tempC));
}

/** The comfort bands on the page, upper bound in °F (exclusive). */
export const COMFORT_BANDS: { below: number | null; label: string }[] = [
  { below: 40, label: 'Dry' },
  { below: 55, label: 'Comfortable' },
  { below: 60, label: 'Pleasant, a little humid' },
  { below: 65, label: 'Sticky' },
  { below: 70, label: 'Muggy' },
  { below: 75, label: 'Oppressive' },
  { below: null, label: 'Miserable' },
];
