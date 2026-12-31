/**
 * When NOAA's Climate Prediction Center usually issues its next drought outlooks: the monthly one at the end of
 * each calendar month, the seasonal one on the third Thursday of each month (drought.gov). Dates are calendar
 * days (YYYY-MM-DD) in the US; holidays can move a release by a day.
 */

const iso = (y: number, m: number, d: number) => new Date(Date.UTC(y, m - 1, d)).toISOString().slice(0, 10);

/** Last day of the month that `today` is in: today itself on the last day. */
export function nextMonthlyOutlook(today: string): string {
  const [y, m] = today.split('-').map(Number) as [number, number];
  return iso(y, m + 1, 0);
}

/** Third Thursday of a month (1-12). */
export function thirdThursday(y: number, m: number): string {
  const first = new Date(Date.UTC(y, m - 1, 1)).getUTCDay(); // 0 Sunday … 4 Thursday
  return iso(y, m, 1 + ((4 - first + 7) % 7) + 14);
}

/** This month's third Thursday if it is today or later, otherwise next month's. */
export function nextSeasonalOutlook(today: string): string {
  const [y, m] = today.split('-').map(Number) as [number, number];
  const here = thirdThursday(y, m);
  return here >= today ? here : m === 12 ? thirdThursday(y + 1, 1) : thirdThursday(y, m + 1);
}
