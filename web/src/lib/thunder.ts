/** Distance to lightning from the time between flash and thunder. */
/** Speed of sound in dry air, m/s, at a temperature in °C. */
export const soundSpeed = (tC: number) => 331.3 * Math.sqrt(1 + tC / 273.15);
/** Kilometres to the strike; light arrives almost at once, so the delay is all sound. */
export const strikeKm = (seconds: number, tC = 15) => (seconds * soundSpeed(tC)) / 1000;
export type ThunderRisk = 'close' | 'near' | 'far';
/** NWS guidance: thunder within 30 s (about 10 km) means you are within striking distance. */
export const thunderRisk = (seconds: number): ThunderRisk => (seconds < 10 ? 'close' : seconds <= 30 ? 'near' : 'far');
