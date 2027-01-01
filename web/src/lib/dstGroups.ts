import { clockChanges, localTimeBefore, type ClockChange } from '@esi/core/dst';

export interface DstGroup {
  zones: string[];
  changes: ClockChange[];
}

/** The local calendar day, the local time before the change and the size of the jump: what a reader sees. */
function wallKey(c: ClockChange): string {
  const local = new Date(c.at.getTime() + c.from * 60_000);
  const t = localTimeBefore(c);
  return `${local.toISOString().slice(0, 10)} ${t.hours}:${t.minutes} ${c.to - c.from}`;
}

/**
 * A country's time zones grouped by the changes a reader sees on the clock over two years: the same local
 * dates and times, even when the zones change at different instants (New York and Los Angeles both go
 * forward at 02:00 local time). Zones whose clocks never change come last, with no changes.
 */
export function dstGroups(zoneList: string[], year: number): DstGroup[] {
  const map = new Map<string, DstGroup>();
  for (const z of zoneList) {
    let changes: ClockChange[];
    try {
      changes = [...clockChanges(z, year), ...clockChanges(z, year + 1)];
    } catch {
      continue;
    }
    const key = changes.map(wallKey).join('|');
    const g = map.get(key);
    if (g) g.zones.push(z);
    else map.set(key, { zones: [z], changes });
  }
  return [...map.values()].sort((a, b) => Number(b.changes.length > 0) - Number(a.changes.length > 0) || b.zones.length - a.zones.length);
}

/**
 * The tz database merges identical zones, so a country's list can hold another country's zone (Australia's
 * includes Tokyo, Canada's includes Phoenix and Panama). For naming places, keep a shared zone only when no
 * other country that shares it is a one-zone country or has more zones than this one.
 */
export function ownZones(country: string, all: Record<string, string[]>): (zone: string) => boolean {
  const mine = all[country]?.length ?? 0;
  return (zone) =>
    !Object.entries(all).some(([c, list]) => c !== country && list.includes(zone) && (list.length === 1 || list.length > mine));
}
