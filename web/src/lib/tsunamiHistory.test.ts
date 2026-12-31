import { describe, expect, it } from 'vitest';
import { bulletinFor, dateWords, niceName, parseTsunamiHistory, recordedFor, waveWords, type BigQuake } from './tsunamiHistory';

const body = {
  fromYear: 2024,
  recent: [
    { id: 6202, day: 30, hour: 3, year: 2026, month: 11, minute: 7, country: 'USA', latitude: 51.769, causeCode: 1, longitude: 177.149, eqMagnitude: 7.4, locationName: 'RAT ISLANDS, ALEUTIAN ISLANDS, AK', eventValidity: 3, maxWaterHeight: 0.18 },
    { id: 5971, year: 2025, month: 2, country: 'ANTARCTICA', latitude: -69.4, longitude: 76.45, causeCode: 8, locationName: 'DALK GLACIER', eventValidity: 3, maxWaterHeight: 1 },
    { nope: true },
  ],
  deadliest: [{ id: 5413, year: 2004, month: 12, day: 26, country: 'INDONESIA', locationName: 'OFF W. COAST OF NORTHERN SUMATRA', causeCode: 1, deaths: 227899, maxWaterHeight: 50.9, eventValidity: 4 }],
};

describe('tsunami history', () => {
  it('parses and tidies names', () => {
    const h = parseTsunamiHistory(body)!;
    expect(h.recent).toHaveLength(2);
    expect(h.recent[0]).toMatchObject({ place: 'Rat Islands, Aleutian Islands, AK', country: 'USA', cause: 'Earthquake', eqMagnitude: 7.4, definite: false, date: '2026-11-30' });
    expect(h.recent[1]).toMatchObject({ place: 'Dalk Glacier', cause: 'Landslide', date: '2025-02', utcMs: null });
    expect(h.deadliest[0]).toMatchObject({ place: 'Off W. Coast of Northern Sumatra', deaths: 227899, definite: true });
    expect(parseTsunamiHistory({})).toBeNull();
  });
  it('words', () => {
    expect(niceName('PAPUA NEW GUINEA')).toBe('Papua New Guinea');
    expect(niceName('OFF E. COAST OF NORTH ISLAND')).toBe('Off E. Coast of North Island');
    expect(waveWords(0.18)).toBe('18 cm (7 in)');
    expect(waveWords(50.9)).toBe('51 m (167 ft)');
    expect(waveWords(1)).toBe('1.0 m (3 ft)');
    const h = parseTsunamiHistory(body)!;
    expect(dateWords(h.recent[0]!)).toBe('November 30, 2026');
    expect(dateWords(h.recent[1]!)).toBe('February 2025');
  });
  it('matches a quake to its bulletin and to a recorded tsunami', () => {
    const q: BigQuake = { id: 'x', title: 'M 7.4', occurredAt: '2026-11-30T03:07:00Z', magnitude: 7.4, lat: 51.6, lon: 177.0, depthKm: 20, undersea: true };
    const bs = [
      { center: 'NTWC', issued: '2026-11-30T03:20:00Z', level: 'information', magnitude: 7.3 },
      { center: 'PTWC', issued: '2026-11-30T03:15:00Z', level: 'threat', magnitude: 7.5 },
      { center: 'PTWC', issued: '2026-11-30T02:00:00Z', level: 'warning', magnitude: 7.4 },
      { center: 'NTWC', issued: '2026-11-30T03:30:00Z', level: 'warning', magnitude: 6.1 },
    ];
    expect(bulletinFor(q, bs)).toMatchObject({ center: 'PTWC', level: 'threat' });
    expect(bulletinFor({ ...q, occurredAt: '2026-11-29T00:00:00Z' }, bs)).toBeNull();
    const h = parseTsunamiHistory(body)!;
    expect(recordedFor(q, h.recent)?.id).toBe(6202);
    expect(recordedFor({ ...q, lat: 0, lon: 0 }, h.recent)).toBeNull();
  });
});
