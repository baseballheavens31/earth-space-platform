import { lightSeconds } from '@esi/core';

/** One-way signal time written for people: "22 hours 59 min", "8.3 minutes", "4.9 seconds". */
export function signalDuration(sec: number): string {
  if (sec < 60) return `${sec.toFixed(1)} seconds`;
  if (sec < 3600) return `${Math.round(sec / 60)} minutes`;
  let h = Math.floor(sec / 3600);
  let m = Math.round((sec % 3600) / 60);
  if (m === 60) {
    h += 1;
    m = 0;
  }
  if (h >= 48) {
    const d = Math.floor(h / 24);
    return `${d} days ${h % 24} hours`;
  }
  return `${h} hour${h === 1 ? '' : 's'} ${m} min`;
}

/** Light-days for a distance from Earth in au (1 light-day ≈ 173.14 au). */
export const lightDays = (earthAu: number) => lightSeconds(earthAu) / 86_400;

/** Round trip: a command sent now gets its answer back after this long. */
export const roundTripSeconds = (earthAu: number) => 2 * lightSeconds(earthAu);

export interface Instrument {
  name: string;
  v1: string;
  v2: string;
}

/**
 * Voyager science instruments and their state, written from NASA's "Where are Voyager 1 and Voyager 2 now?" table
 * (instrument list last changed 17 April 2026, page checked 31 December 2026). "On" means still sending data.
 */
export const VOYAGER_INSTRUMENTS_CHECKED = '2026-12-31';
export const VOYAGER_INSTRUMENTS: Instrument[] = [
  { name: 'Magnetometer', v1: 'On', v2: 'On' },
  { name: 'Plasma wave instrument', v1: 'On', v2: 'On' },
  { name: 'Cosmic ray instrument', v1: 'Off to save power, Feb 2025', v2: 'On' },
  { name: 'Low-energy charged particles', v1: 'Off to save power, Apr 2026', v2: 'Off to save power, Mar 2025' },
  { name: 'Plasma science', v1: 'Off, failed 2007', v2: 'Off to save power, Sep 2024' },
  { name: 'Cameras', v1: 'Off to save power, 1990', v2: 'Off to save power, 1989' },
  { name: 'Infrared spectrometer', v1: 'Off to save power, 1998', v2: 'Off to save power, 2007' },
  { name: 'Photopolarimeter', v1: 'Off, failed 1980', v2: 'Off, failed 1991' },
  { name: 'Planetary radio astronomy', v1: 'Off to save power, 2008', v2: 'Off to save power, 2008' },
  { name: 'Ultraviolet spectrometer', v1: 'Off to save power, 2016', v2: 'Off to save power, 1998' },
];

export const instrumentsOn = (which: 'v1' | 'v2') => VOYAGER_INSTRUMENTS.filter((i) => i[which] === 'On').length;
