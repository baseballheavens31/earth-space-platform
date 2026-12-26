/** One prerendered page per city (/cities/london and so on). Built only into the build-time renderer. */
import { CITIES, cityLabel, cityTitle } from './cities';
import type { RouteMeta } from './routeMeta';

export function cityRoutes(): RouteMeta[] {
  return CITIES.map((c) => ({
    path: `/cities/${c.slug}`,
    title: cityTitle(c),
    place: { name: cityLabel(c), lat: c.lat, lon: c.lon },
    description:
      Math.abs(c.lat) >= 45
        ? `Sunrise and sunset in ${cityLabel(c)} today, the Moon, the chance of ${c.lat < 0 ? 'southern' : 'northern'} lights now, and the next eclipses visible there.`
        : `Sunrise and sunset in ${cityLabel(c)} today, the Moon, day length through the year and the next eclipses visible there.`,
  }));
}
