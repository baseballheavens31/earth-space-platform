/** Builds web/src/data/cities.json from GeoNames (via the all-the-cities npm package, CC BY 4.0 data) with time zones. Run: npm i all-the-cities@3.1.0 @photostructure/tz-lookup in a scratch folder, then node tools/build-cities.cjs web/src/data/cities.json */
const all = require('all-the-cities');
const tzlookup = require('@photostructure/tz-lookup');
const pick = all.filter((c) =>
  c.population >= 1500000 ||
  (c.country === 'US' && c.population >= 300000) ||
  (c.featureCode === 'PPLC' && c.population >= 200000));
const slugify = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
// Drop duplicates of the same place (GeoNames sometimes lists a city and its district both large).
const out = [];
// Official names newer than the GeoNames data.
// GeoNames files Mosul's population under the new-town name.
const RENAMED = { 'Nur-Sultan': 'Astana', 'Al Mawşil al Jadīdah': 'Mosul' };
for (const c of pick.sort((a, b) => b.population - a.population)) {
  const [lon, lat] = c.loc.coordinates;
  if (out.some((o) => o.country === c.country && Math.abs(o.lat - lat) < 0.15 && Math.abs(o.lon - lon) < 0.15)) continue;
  out.push({ name: RENAMED[c.name] ?? c.name, country: c.country, region: c.country === 'US' ? c.adminCode : null, lat: +lat.toFixed(4), lon: +lon.toFixed(4), tz: tzlookup(lat, lon), pop: c.population, geonameId: c.cityId });
}
// Slugs: name, then name-region (US) or name-country when a name repeats.
const counts = {};
for (const c of out) counts[slugify(c.name)] = (counts[slugify(c.name)] || 0) + 1;
for (const c of out) {
  const base = slugify(c.name);
  c.slug = counts[base] > 1 ? `${base}-${(c.region || c.country).toLowerCase()}` : base;
}
const slugs = new Set(out.map((c) => c.slug));
if (slugs.size !== out.length) throw new Error('duplicate slugs');
if (out.some((c) => !c.slug || !/^[a-z0-9-]+$/.test(c.slug))) throw new Error('bad slug');
require('fs').writeFileSync(process.argv[2], JSON.stringify(out.sort((a, b) => a.slug.localeCompare(b.slug))));
console.log(out.length, 'cities;', out.filter((c) => c.country === 'US').length, 'US;', [...slugs].filter((s) => /-[a-z]{2}$/.test(s)).slice(0, 8).join(' '));
