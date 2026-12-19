/** One prerendered page per city (/cities/london and so on). Built only into the build-time renderer. */
import { CITIES, cityLabel } from './cities';
import type { RouteMeta } from './routeMeta';

export function cityRoutes(): RouteMeta[] {
  return CITIES.map((c) => ({
    path: `/cities/${c.slug}`,
    title: `Sunrise, sunset and moon phase in ${c.name}`,
    description: `Sunrise and sunset in ${cityLabel(c)} today, the Moon, day length through the year and the next eclipses visible there.`,
  }));
}
