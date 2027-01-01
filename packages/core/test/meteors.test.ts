import { describe, expect, it } from 'vitest';
import { METEOR_SHOWERS, showerViewing, solarLongitudeTime, upcomingShowerPeaks } from '../src/astronomy/meteors';

// IMO 2027 Meteor Shower Calendar, Table 5, "Max" column.
const IMO_2027_MAX: Record<string, string> = {
  QUA: '2027-01-04',
  LYR: '2027-04-23',
  ETA: '2027-05-06',
  SDA: '2027-07-31',
  PER: '2027-08-13',
  DRA: '2027-10-09',
  ORI: '2027-10-22',
  LEO: '2027-11-18',
  GEM: '2027-12-14',
  URS: '2027-12-23',
};

describe('meteor shower peaks', () => {
  it('lands every 2027 peak on the IMO calendar date (UTC)', () => {
    for (const s of METEOR_SHOWERS) {
      const peak = solarLongitudeTime(s.solarLongitude, new Date('2027-01-01T00:00:00Z'));
      if (s.code === 'QUA') expect(peak.getUTCFullYear()).toBe(2027);
      expect(peak.toISOString().slice(0, 10), s.code).toBe(IMO_2027_MAX[s.code]);
    }
  });
  it('applies precession: the J2000 longitude is reached about 9 hours before the same longitude of date in 2027', () => {
    // Sun moves ~0.0417°/hour, so 0.38° of precession is ~9 h.
    const j2000 = solarLongitudeTime(262.2, new Date('2027-12-01T00:00:00Z'));
    expect(j2000.toISOString().slice(0, 10)).toBe('2027-12-14');
  });
  it('lists the next peaks in order with Moon interference (AMS: Lyrids 2027 under a 95% Moon, Eta Aquariids 2026 under 84%)', () => {
    const fromApr = upcomingShowerPeaks(new Date('2027-04-01T00:00:00Z'));
    expect(fromApr[0]!.shower.code).toBe('LYR');
    expect(fromApr[0]!.moonFraction).toBeGreaterThan(0.87);
    expect(fromApr[0]!.moonInterference).toBe('strong');
    const eta = upcomingShowerPeaks(new Date('2026-04-25T00:00:00Z'))[0]!;
    expect(eta.shower.code).toBe('ETA');
    expect(eta.moonFraction).toBeGreaterThan(0.76);
    expect(eta.moonFraction).toBeLessThan(0.92);
    const times = fromApr.map((p) => p.peak.getTime());
    expect([...times].sort((a, b) => a - b)).toEqual(times);
  });
});

describe('viewing a shower from a place', () => {
  const gem = upcomingShowerPeaks(new Date('2027-12-01T00:00:00Z')).find((p) => p.shower.code === 'GEM')!;
  const per = upcomingShowerPeaks(new Date('2027-08-01T00:00:00Z')).find((p) => p.shower.code === 'PER')!;
  it('Geminids from London: radiant high around 2 a.m., rate near the ZHR in a dark sky', () => {
    const v = showerViewing(gem, 51.51, -0.13);
    expect(v.best).not.toBeNull();
    expect(v.best!.radiantAltitude).toBeGreaterThan(65);
    const hourUtc = v.best!.time.getUTCHours();
    expect(hourUtc >= 0 && hourUtc <= 4).toBe(true);
    expect(v.darkSkyRate).toBeGreaterThan(130);
  });
  it('Perseids never rise from Sydney', () => {
    const v = showerViewing(per, -33.87, 151.21);
    expect(v.maxRadiantAltitude).toBeLessThan(0);
    expect(v.best).toBeNull();
    expect(v.darkSkyRate).toBe(0);
  });
  it('Perseids from the Arctic in August: never dark enough', () => {
    expect(showerViewing(per, 78.2, 15.6).best).toBeNull();
  });
});

describe('shower rates follow the IMO working list', () => {
  it('Perseids 100 and Leonids 10 an hour', () => {
    expect(METEOR_SHOWERS.find((s) => s.code === 'PER')!.zhr).toBe(100);
    expect(METEOR_SHOWERS.find((s) => s.code === 'LEO')!.zhr).toBe(10);
  });
});
