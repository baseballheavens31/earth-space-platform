import { describe, expect, it } from 'vitest';
import { rainRowsFromArchive, snowRowsFromArchive } from './rainGlobal';

function archive(lastValid: string) {
  const time: string[] = [];
  const p: (number | null)[] = [];
  for (let t = Date.UTC(1991, 0, 1); t <= Date.UTC(2027, 0, 10); t += 86_400_000) {
    const iso = new Date(t).toISOString().slice(0, 10);
    time.push(iso);
    // 0.1 in every January day in 1991–2020, 0.2 in later years; nothing after the last analysed day.
    p.push(iso > lastValid ? null : iso.slice(5, 7) === '01' ? (Number(iso.slice(0, 4)) <= 2020 ? 0.1 : 0.2) : 0);
  }
  return { daily: { time, precipitation_sum: p } };
}

describe('rain totals from reanalysis', () => {
  it('daily rows from a date, with the 1991–2020 normal, trimmed at the last analysed day', () => {
    const rows = rainRowsFromArchive(archive('2027-01-05'), '2027-01-01')!;
    expect(rows.map((r) => r.date)).toEqual(['2027-01-01', '2027-01-02', '2027-01-03', '2027-01-04', '2027-01-05']);
    expect(rows[0]).toMatchObject({ pcpn: 0.2, snow: null });
    expect(rows[0]!.pcpnNormal).toBeCloseTo(0.1);
  });
  it('nothing usable', () => {
    expect(rainRowsFromArchive({}, '2027-01-01')).toBeNull();
    expect(rainRowsFromArchive(archive('2026-12-01'), '2027-01-01')).toBeNull();
  });
});

describe('snowfall from reanalysis', () => {
  function snowArchive() {
    const time: string[] = [];
    const s: (number | null)[] = [];
    for (let t = Date.UTC(1991, 0, 1); t <= Date.UTC(2027, 0, 10); t += 86_400_000) {
      const iso = new Date(t).toISOString().slice(0, 10);
      time.push(iso);
      // 2.54 cm (1 in) on every 1 January in 1991–2020, 5.08 cm on 1 January 2027; the last 4 days not analysed.
      s.push(iso > '2027-01-06' ? null : iso.slice(5) === '01-01' ? (Number(iso.slice(0, 4)) <= 2020 ? 2.54 : iso === '2027-01-01' ? 5.08 : 0) : 0);
    }
    return { daily: { time, snowfall_sum: s } };
  }
  it('converts centimetres to inches, with the daily normal', () => {
    const rows = snowRowsFromArchive(snowArchive(), '2027-01-01')!;
    expect(rows.map((r) => r.date)).toEqual(['2027-01-01', '2027-01-02', '2027-01-03', '2027-01-04', '2027-01-05', '2027-01-06']);
    expect(rows[0]!.snow).toBeCloseTo(2);
    expect(rows[0]!.snowNormal).toBeCloseTo(1);
    expect(rows[1]).toMatchObject({ snow: 0, snowNormal: 0, pcpn: null });
  });
  it('nothing usable', () => expect(snowRowsFromArchive({ daily: { time: ['2027-01-01'] } }, '2027-01-01')).toBeNull());
});
