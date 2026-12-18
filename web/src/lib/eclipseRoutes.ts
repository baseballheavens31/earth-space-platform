/**
 * One prerendered page per eclipse in the next five years (/eclipses/2027-08-02 and so on). Kept apart from
 * routeMeta so the eclipse calculator is only bundled into the build-time renderer, not the site's main script.
 */
import { eclipseSlug, upcomingLunarEclipses, upcomingSolarEclipses } from '@esi/core/eclipses';
import type { RouteMeta } from './routeMeta';

const dateWords = (d: Date) => new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', day: 'numeric', month: 'long', year: 'numeric' }).format(d);
const KIND = { partial: 'Partial', annular: 'Annular', total: 'Total', hybrid: 'Hybrid', penumbral: 'Penumbral' } as const;

export function eclipseTitle(body: 'solar' | 'lunar', kind: keyof typeof KIND, peak: Date): string {
  return `${KIND[kind]} ${body} eclipse of ${dateWords(peak)}`;
}

export function eclipseRoutes(from = new Date(), years = 5): RouteMeta[] {
  const day = new Date(from.toISOString().slice(0, 10) + 'T00:00:00Z');
  const until = day.getTime() + years * 365.25 * 86_400_000;
  const solar = upcomingSolarEclipses(day, 14).filter((e) => e.peak.getTime() < until);
  const lunar = upcomingLunarEclipses(day, 14).filter((e) => e.peak.getTime() < until);
  return [
    ...solar.map((e) => ({
      peak: e.peak,
      path: `/eclipses/${eclipseSlug(e.peak)}`,
      title: `${eclipseTitle('solar', e.kind, e.peak)}: when and where`,
      description: `Where the ${KIND[e.kind].toLowerCase()} solar eclipse of ${dateWords(e.peak)} can be seen, local times and Sun coverage for 44 cities and for your own location, and how to watch it safely.`,
    })),
    ...lunar.map((e) => ({
      peak: e.peak,
      path: `/eclipses/${eclipseSlug(e.peak)}`,
      title: `${eclipseTitle('lunar', e.kind, e.peak)}: when and where`,
      description: `When the ${KIND[e.kind].toLowerCase()} lunar eclipse of ${dateWords(e.peak)} starts, peaks and ends in your time zone, and whether the Moon is up for it in 44 cities and where you are.`,
    })),
  ]
    .sort((a, b) => a.peak.getTime() - b.peak.getTime())
    .map(({ path, title, description }) => ({ path, title, description }));
}
