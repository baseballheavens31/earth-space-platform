import type { Astronaut } from './batch1';

export interface Expedition {
  name: string;
  start: string | null;
  station: string;
  crew: { id: number; name: string; role: string | null }[];
}

export function parseExpeditions(body: unknown): Expedition[] {
  const list = (body as { expeditions?: unknown })?.expeditions;
  if (!Array.isArray(list)) return [];
  return list.flatMap((e: Record<string, unknown>) => {
    if (typeof e?.name !== 'string' || typeof e.station !== 'string' || !Array.isArray(e.crew)) return [];
    const crew = (e.crew as Record<string, unknown>[]).flatMap((c) =>
      typeof c?.id === 'number' && typeof c.name === 'string'
        ? [{ id: c.id, name: c.name, role: typeof c.role === 'string' ? c.role : null }]
        : [],
    );
    return [{ name: e.name, start: typeof e.start === 'string' ? e.start : null, station: e.station, crew }];
  });
}

export interface StationGroup {
  station: string;
  expedition: string | null;
  people: (Astronaut & { role: string | null })[];
}

/**
 * Everyone in orbit grouped by station, commanders first. People in orbit who are on no active expedition
 * (a short private flight, or data that has not caught up) go in a final "Elsewhere in orbit" group.
 */
export function groupByStation(people: Astronaut[], expeditions: Expedition[]): StationGroup[] {
  const placed = new Set<number>();
  const groups: StationGroup[] = expeditions.map((e) => {
    const roles = new Map(e.crew.map((c) => [c.id, c.role]));
    const here = people
      .filter((p) => roles.has(p.id))
      .map((p) => ({ ...p, role: roles.get(p.id) ?? null }))
      .sort((a, b) => Number(b.role === 'Commander') - Number(a.role === 'Commander'));
    here.forEach((p) => placed.add(p.id));
    return { station: e.station, expedition: e.name, people: here };
  });
  const merged = new Map<string, StationGroup>();
  for (const g of groups) {
    const m = merged.get(g.station);
    if (m) {
      m.people.push(...g.people);
      m.expedition = [m.expedition, g.expedition].filter(Boolean).join(' and ');
    } else merged.set(g.station, { ...g, people: [...g.people] });
  }
  const out = [...merged.values()].filter((g) => g.people.length > 0).sort((a, b) => b.people.length - a.people.length);
  const rest = people.filter((p) => !placed.has(p.id)).map((p) => ({ ...p, role: null }));
  if (rest.length) out.push({ station: 'Elsewhere in orbit', expedition: null, people: rest });
  return out;
}
