/**
 * NASA EONET v3 events. Verified against a live response (test/recorded/eonet-events.json).
 * Positions are points; an event's track can be listed newest-first or oldest-first, so it is sorted here.
 */
import { z } from 'zod';
import { ProviderError, type RejectedRecord } from '../types';

const Geometry = z
  .object({
    date: z.string(),
    type: z.string(),
    coordinates: z.array(z.unknown()),
    magnitudeUnit: z.string().nullable().optional(),
    magnitudeValue: z.number().nullable().optional(),
  })
  .passthrough();
const Event = z
  .object({
    id: z.string(),
    title: z.string(),
    link: z.string().optional(),
    description: z.string().nullable().optional(),
    closed: z.string().nullable().optional(),
    categories: z.array(z.object({ id: z.string(), title: z.string() })).min(1),
    sources: z.array(z.object({ id: z.string(), url: z.string() })).default([]),
    geometry: z.array(Geometry).min(1),
  })
  .passthrough();
const Feed = z.object({ events: z.array(z.unknown()) }).passthrough();

export type EonetCategory = 'wildfires' | 'volcanoes' | 'severeStorms' | 'seaLakeIce' | 'other';

export interface TrackPoint {
  time: string;
  lat: number;
  lon: number;
  magnitude: number | null;
  magnitudeUnit: string | null;
}

export interface NaturalEvent {
  id: string;
  title: string;
  description: string | null;
  category: EonetCategory;
  categoryTitle: string;
  /** Oldest first. */
  track: TrackPoint[];
  latest: TrackPoint;
  sources: { id: string; url: string }[];
  link: string | null;
}

const KNOWN: EonetCategory[] = ['wildfires', 'volcanoes', 'severeStorms', 'seaLakeIce'];

export function parseEonet(json: unknown): { events: NaturalEvent[]; rejected: RejectedRecord[] } {
  const feed = Feed.safeParse(json);
  if (!feed.success) throw new ProviderError('schema', 'The NASA EONET service returned data in an unexpected format.');
  const events: NaturalEvent[] = [];
  const rejected: RejectedRecord[] = [];
  for (const raw of feed.data.events) {
    const r = Event.safeParse(raw);
    if (!r.success) {
      rejected.push({ providerEventId: (raw as { id?: string })?.id ?? null, reason: 'Event does not match the expected EONET format.' });
      continue;
    }
    const e = r.data;
    const track: TrackPoint[] = e.geometry
      .filter((g) => g.type === 'Point')
      .flatMap((g) => {
        const [lon, lat] = g.coordinates as [unknown, unknown];
        const t = Date.parse(g.date);
        if (typeof lon !== 'number' || typeof lat !== 'number' || Math.abs(lat) > 90 || Math.abs(lon) > 180 || Number.isNaN(t)) return [];
        return [{ time: new Date(t).toISOString(), lat, lon, magnitude: g.magnitudeValue ?? null, magnitudeUnit: g.magnitudeUnit ?? null }];
      })
      .sort((a, b) => a.time.localeCompare(b.time));
    if (track.length === 0) {
      rejected.push({ providerEventId: e.id, reason: 'Event has no usable point position.' });
      continue;
    }
    const cat = e.categories[0]!;
    events.push({
      id: e.id,
      title: e.title,
      description: e.description ?? null,
      category: (KNOWN as string[]).includes(cat.id) ? (cat.id as EonetCategory) : 'other',
      categoryTitle: cat.title,
      track,
      latest: track[track.length - 1]!,
      sources: e.sources,
      link: e.link ?? null,
    });
  }
  events.sort((a, b) => b.latest.time.localeCompare(a.latest.time));
  return { events, rejected };
}

/** Readable size: "908 acres", "55 knots", "70 square nautical miles". */
export function describeMagnitude(p: TrackPoint): string | null {
  if (p.magnitude === null) return null;
  const unit = p.magnitudeUnit === 'kts' ? 'knots' : p.magnitudeUnit === 'NM^2' ? 'square nautical miles' : (p.magnitudeUnit ?? '');
  return `${p.magnitude.toLocaleString('en-US')} ${unit}`.trim();
}
