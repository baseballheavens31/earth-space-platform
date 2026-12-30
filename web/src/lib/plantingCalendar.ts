/**
 * Planting dates worked out from frost dates, using the usual extension-service rules of thumb: weeks before
 * or after the average last spring frost to start seeds indoors, transplant or sow outside, and for a fall
 * crop, the last sowing date that still matures (days to maturity plus two weeks) before the first fall frost.
 */
export interface Crop {
  name: string;
  /** Weeks before the last frost to start seeds indoors, [earliest, latest]; null when sown outside. */
  indoors: [number, number] | null;
  /** Weeks relative to the last frost to plant outside (negative = before), [earliest, latest]. */
  outside: [number, number];
  /** How it goes outside: as transplants, seed, or seed potatoes/sets. */
  how: 'transplant' | 'sow' | 'plant';
  /** Days from sowing outside (or transplanting) to harvest, for the fall sowing date; null when not a fall crop. */
  fallDays: number | null;
  frostTender: boolean;
}

export const CROPS: Crop[] = [
  { name: 'Tomatoes', indoors: [8, 6], outside: [1, 3], how: 'transplant', fallDays: null, frostTender: true },
  { name: 'Peppers', indoors: [10, 8], outside: [2, 3], how: 'transplant', fallDays: null, frostTender: true },
  { name: 'Eggplant', indoors: [10, 8], outside: [2, 3], how: 'transplant', fallDays: null, frostTender: true },
  { name: 'Basil', indoors: [6, 4], outside: [1, 2], how: 'transplant', fallDays: null, frostTender: true },
  { name: 'Broccoli', indoors: [10, 8], outside: [-3, -1], how: 'transplant', fallDays: 70, frostTender: false },
  { name: 'Cabbage', indoors: [10, 8], outside: [-4, -2], how: 'transplant', fallDays: 80, frostTender: false },
  { name: 'Kale', indoors: [8, 6], outside: [-4, -2], how: 'transplant', fallDays: 55, frostTender: false },
  { name: 'Onions', indoors: [12, 10], outside: [-4, -2], how: 'transplant', fallDays: null, frostTender: false },
  { name: 'Lettuce', indoors: null, outside: [-4, -2], how: 'sow', fallDays: 45, frostTender: false },
  { name: 'Spinach', indoors: null, outside: [-6, -4], how: 'sow', fallDays: 40, frostTender: false },
  { name: 'Peas', indoors: null, outside: [-6, -4], how: 'sow', fallDays: 60, frostTender: false },
  { name: 'Radishes', indoors: null, outside: [-5, -3], how: 'sow', fallDays: 25, frostTender: false },
  { name: 'Carrots', indoors: null, outside: [-3, -1], how: 'sow', fallDays: 70, frostTender: false },
  { name: 'Beets', indoors: null, outside: [-3, -1], how: 'sow', fallDays: 55, frostTender: false },
  { name: 'Potatoes', indoors: null, outside: [-3, -1], how: 'plant', fallDays: null, frostTender: false },
  { name: 'Beans', indoors: null, outside: [1, 3], how: 'sow', fallDays: null, frostTender: true },
  { name: 'Sweet corn', indoors: null, outside: [1, 3], how: 'sow', fallDays: null, frostTender: true },
  { name: 'Cucumbers', indoors: null, outside: [1, 3], how: 'sow', fallDays: null, frostTender: true },
  { name: 'Squash and zucchini', indoors: null, outside: [1, 3], how: 'sow', fallDays: null, frostTender: true },
];

/** Day of year (1–365, non-leap) of a NOAA "MM/DD" date. */
export function doy(md: string): number {
  const [m, d] = md.split('/').map(Number);
  return Math.round((Date.UTC(2001, (m ?? 1) - 1, d ?? 1) - Date.UTC(2001, 0, 1)) / 86_400_000) + 1;
}
const fromDoy = (n: number) => new Date(Date.UTC(2001, 0, 1) + ((n - 1 + 365) % 365) * 86_400_000);

export interface CropDates {
  crop: Crop;
  indoors: [Date, Date] | null;
  outside: [Date, Date];
  fallBy: Date | null;
}

/** Dates (in a non-leap reference year, UTC) for each crop from the average last spring and first fall frost. */
export function plantingDates(lastSpring: string, firstFall: string | null, crops = CROPS): CropDates[] {
  const ls = doy(lastSpring);
  const ff = firstFall ? doy(firstFall) : null;
  return crops.map((crop) => ({
    crop,
    indoors: crop.indoors ? [fromDoy(ls - crop.indoors[0] * 7), fromDoy(ls - crop.indoors[1] * 7)] : null,
    outside: [fromDoy(ls + crop.outside[0] * 7), fromDoy(ls + crop.outside[1] * 7)],
    fallBy:
      ff !== null && crop.fallDays !== null && ff - crop.fallDays - 14 > ls + crop.outside[1] * 7 + 30
        ? fromDoy(ff - crop.fallDays - 14)
        : null,
  }));
}

/**
 * Chance (0–100) that the last spring frost comes after a given date, interpolated between NOAA's 90%, 50% and
 * 10% dates; ">90" before the 90% date and "<10" after the 10% date, as those tails are not given.
 */
export function chanceOfLaterFrost(
  date: string,
  p: { p10: string | null; p50: string | null; p90: string | null },
): number | '>90' | '<10' | null {
  if (!p.p10 || !p.p50 || !p.p90) return null;
  const d = doy(date);
  const [a, b, c] = [doy(p.p90), doy(p.p50), doy(p.p10)];
  if (d < a) return '>90';
  if (d > c) return '<10';
  if (d <= b) return Math.round(90 - (40 * (d - a)) / Math.max(1, b - a));
  return Math.round(50 - (40 * (d - b)) / Math.max(1, c - b));
}
