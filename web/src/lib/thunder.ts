/** Distance to lightning from the time between flash and thunder. */
/** Speed of sound in dry air, m/s, at a temperature in °C. */
export const soundSpeed = (tC: number) => 331.3 * Math.sqrt(1 + tC / 273.15);
/** Kilometres to the strike; light arrives almost at once, so the delay is all sound. */
export const strikeKm = (seconds: number, tC = 15) => (seconds * soundSpeed(tC)) / 1000;
export type ThunderRisk = 'close' | 'near' | 'far';
/** NWS guidance: thunder within 30 s (about 10 km) means you are within striking distance. */
export const thunderRisk = (seconds: number): ThunderRisk => (seconds < 10 ? 'close' : seconds <= 30 ? 'near' : 'far');

export type StormTrend = 'closer' | 'away' | 'steady';
/**
 * Compare the latest strikes timed (km, oldest first): closer or further by half a kilometre or more
 * between the average of the first half and the last strike counts as a trend; null with fewer than 2.
 */
export function stormTrend(kms: number[]): StormTrend | null {
  if (kms.length < 2) return null;
  const recent = kms.slice(-4);
  const before = recent.slice(0, -1);
  const avg = before.reduce((a, b) => a + b, 0) / before.length;
  const last = recent[recent.length - 1]!;
  return last <= avg - 0.5 ? 'closer' : last >= avg + 0.5 ? 'away' : 'steady';
}

/** The 30-30 rule's second half: stay inside until 30 minutes after the last thunder. */
export const ALL_CLEAR_MS = 30 * 60_000;
