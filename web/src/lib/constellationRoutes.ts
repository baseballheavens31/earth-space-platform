/** One prerendered page per constellation (/constellations/orion and so on). Built only into the build-time renderer. */
import { bestMonth, constellations } from './constellations';
import type { RouteMeta } from './routeMeta';

export function constellationRoutes(): RouteMeta[] {
  return constellations().map((c) => ({
    path: `/constellations/${c.slug}`,
    title: `${c.latin} constellation: how to find it and its brightest stars`,
    description: `Where and when to see ${c.latin}${c.english !== c.latin ? `, the ${c.english}` : ''}: best in ${bestMonth(c.ra)} evenings, its brightest stars and a star chart of its shape.`,
  }));
}
