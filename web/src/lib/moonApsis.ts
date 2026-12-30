import * as A from 'astronomy-engine';

export interface Apsis {
  kind: 'perigee' | 'apogee';
  time: Date;
  km: number;
}

/** Lunar perigees and apogees between two instants. */
export function apsidesBetween(start: Date, end: Date): Apsis[] {
  const out: Apsis[] = [];
  let a = A.SearchLunarApsis(A.MakeTime(new Date(start.getTime() - 16 * 86_400_000)));
  for (let i = 0; i < 6; i++) {
    const t = a.time.date;
    if (t >= end) break;
    if (t >= start) out.push({ kind: a.kind === A.ApsisKind.Pericenter ? 'perigee' : 'apogee', time: t, km: Math.round(a.dist_km) });
    a = A.NextLunarApsis(a);
  }
  return out;
}

/** Full Moons within 24 hours of a perigee (one common definition of a supermoon). */
export function supermoons(fullMoons: Date[], apsides: Apsis[]): Date[] {
  return fullMoons.filter((f) => apsides.some((a) => a.kind === 'perigee' && Math.abs(a.time.getTime() - f.getTime()) <= 24 * 3_600_000));
}
