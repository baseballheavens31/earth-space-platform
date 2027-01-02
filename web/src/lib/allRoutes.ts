/** Every page to prerender: the fixed pages plus generated ones (eclipses, months, cities, countries, constellations). No React here, so build scripts can import it. */
import { STATIC_ROUTES as BASE_ROUTES } from './routeMeta';
import { cityListRoute, cityRoutes, countryRoutes } from './cityRoutes';
import { legalRoutes } from './legalRoutes';
import { simpleRoutes } from './simpleRoutes';
import { eclipseRoutes } from './eclipseRoutes';
import { monthRoutes } from './monthRoundup';
import { constellationListRoute, constellationRoutes } from './constellationRoutes';
import { meteorShowerRoutes } from './meteorShowerPages';
import { fullMoonMonthRoutes } from './fullMoonPages';
import { blogRoutes } from './blog';

export const STATIC_ROUTES = [
  ...BASE_ROUTES,
  ...eclipseRoutes(),
  ...eclipseRoutes(undefined, undefined, 'es'),
  ...eclipseRoutes(undefined, undefined, 'pt'),
  ...eclipseRoutes(undefined, undefined, 'de'),
  ...eclipseRoutes(undefined, undefined, 'fr'),
  ...monthRoutes(),
  ...monthRoutes(undefined, 'es'),
  ...monthRoutes(undefined, 'pt'),
  ...monthRoutes(undefined, 'de'),
  ...monthRoutes(undefined, 'fr'),
  ...cityRoutes(),
  ...countryRoutes(),
  ...simpleRoutes(),
  ...(['es', 'pt', 'de', 'fr'] as const).flatMap((l) => [cityListRoute(l), ...cityRoutes(l), ...countryRoutes(l), ...legalRoutes(l)]),
  ...constellationRoutes(),
  ...(['es', 'pt', 'de', 'fr'] as const).flatMap((l) => [constellationListRoute(l), ...constellationRoutes(l)]),
  ...(['en', 'es', 'pt', 'de', 'fr'] as const).flatMap((l) => meteorShowerRoutes(undefined, l)),
  ...(['en', 'es', 'pt', 'de', 'fr'] as const).flatMap((l) => fullMoonMonthRoutes(undefined, l)),
  ...blogRoutes(),
];
