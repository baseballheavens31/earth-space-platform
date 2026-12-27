/** Lists places that see the 2 Aug 2027 eclipse as total, with duration: input for the eclipse hub. */
import { solarEclipseAt, upcomingSolarEclipses } from '../packages/core/src/astronomy/eclipses';
import { ECLIPSE_CITIES } from '../packages/core/src/astronomy/eclipses';
import cities from '../web/src/data/cities.json' with { type: 'json' };

const e = upcomingSolarEclipses(new Date('2027-07-01T00:00Z'), 1)[0]!;
const all = [...ECLIPSE_CITIES.map((c) => ({ name: c.name, lat: c.lat, lon: c.lon })), ...(cities as { name: string; lat: number; lon: number }[])];
const seen = new Set<string>();
for (const c of all) {
  if (seen.has(c.name)) continue;
  seen.add(c.name);
  const v = solarEclipseAt(e.peak, c.lat, c.lon);
  if (v?.central) console.log(JSON.stringify({ name: c.name, lat: c.lat, lon: c.lon, kind: v.kind, peak: v.peak.time.toISOString() }));
}
