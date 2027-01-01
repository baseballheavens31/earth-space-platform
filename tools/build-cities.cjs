/**
 * Builds web/src/data/cities.json from GeoNames (via the all-the-cities npm package, CC BY 4.0 data) with time zones.
 * Run: npm i all-the-cities@3.1.0 @photostructure/tz-lookup in a scratch folder outside the repo, then
 * NODE_PATH=<scratch>/node_modules node tools/build-cities.cjs web/src/data/cities.json
 *
 * Which cities: every city of 600,000 or more, US cities of 250,000 or more, national capitals of 100,000 or more,
 * the 5 largest cities of 150,000 or more and the 10 largest of 300,000 or more in each country, and the largest city
 * of 150,000 or more on each of a country's clocks, so that every country page has a useful list.
 * Cities already in the output file keep their slug and name (people link to them), and are never dropped.
 */
const fs = require('fs');
const all = require('all-the-cities');
const tzlookup = require('@photostructure/tz-lookup');
const file = process.argv[2];
const previous = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : [];
const kept = new Map(previous.map((c) => [c.geonameId, c]));

const slugify = (s) =>
  s.replace(/[łŁ]/g, 'l').replace(/ı/g, 'i').replace(/[øØ]/g, 'o').replace(/æ/g, 'ae').replace(/ß/g, 'ss').replace(/[đĐ]/g, 'd')
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// Common English names where GeoNames has a local spelling, an older name, or a district's name for the city.
// GeoNames files Mosul's population under the new-town name.
const RENAMED = {
  'Nur-Sultan': 'Astana', 'Al Mawşil al Jadīdah': 'Mosul', Camayenne: 'Conakry', Dadonghai: 'Sanya', 'Ludhiāna': 'Ludhiana', 'Sūrat': 'Surat',
  'Nizhniy Novgorod': 'Nizhny Novgorod', 'Rostov-na-Donu': 'Rostov-on-Don', 'Tol’yatti': 'Tolyatti', 'Ryazan’': 'Ryazan', "Homyel'": 'Gomel',
  Mahilyow: 'Mogilev', Hrodna: 'Grodno', Odessa: 'Odesa', 'Mykolayiv': 'Mykolaiv', 'Köln': 'Cologne', 'Frankfurt am Main': 'Frankfurt',
  'Göteborg': 'Gothenburg', Antwerpen: 'Antwerp', Gent: 'Ghent', 'Genève': 'Geneva', 'Zürich': 'Zurich', 'Århus': 'Aarhus',
  'Thessaloníki': 'Thessaloniki', 'Pátra': 'Patras', 'Fès': 'Fez', 'León de los Aldama': 'León', 'Acapulco de Juárez': 'Acapulco',
  'Santiago de Querétaro': 'Querétaro', 'Victoria de Durango': 'Durango', Tuxtla: 'Tuxtla Gutiérrez', 'Juárez': 'Ciudad Juárez',
  'Cheongju-si': 'Cheongju', 'Hamhŭng': 'Hamhung', 'Namp’o': 'Nampo', 'Sunch’ŏn': 'Sunchon', 'Kaesŏng': 'Kaesong', 'Ḩamāh': 'Hama',
  'Al Ḩudaydah': 'Hodeidah', 'Ta‘izz': 'Taiz', 'Al Aḩmadī': 'Ahmadi', 'Ḩawallī': 'Hawalli', 'Şalālah': 'Salalah', 'Mişrātah': 'Misrata',
  'Khān Yūnis': 'Khan Yunis', 'Orūmīyeh': 'Urmia', 'Arāk': 'Arak', 'Herāt': 'Herat', 'Mazār-e Sharīf': 'Mazar-i-Sharif',
  'Jalālābād': 'Jalalabad', 'Kandahār': 'Kandahar', 'Ghāziābād': 'Ghaziabad', 'Rājkot': 'Rajkot', 'Allahābād': 'Prayagraj',
  'Solāpur': 'Solapur', 'Alīgarh': 'Aligarh', 'Morādābād': 'Moradabad', 'Amrāvati': 'Amravati', 'Sāngli': 'Sangli', 'Bīkaner': 'Bikaner',
  'Kolhāpur': 'Kolhapur', 'Āsansol': 'Asansol', 'Dehra Dūn': 'Dehradun', 'Rājshāhi': 'Rajshahi', 'Muzaffarābād': 'Muzaffarabad',
  'As Sulaymānīyah': 'Sulaymaniyah', 'Al Maḩallah al Kubrá': 'El Mahalla El Kubra', 'Nazrēt': 'Adama', "Mek'ele": 'Mekelle',
  Bhubaneshwar: 'Bhubaneswar', Cochin: 'Kochi', 'City of Balikpapan': 'Balikpapan', 'Ras Al Khaimah City': 'Ras Al Khaimah',
  'Changshu City': 'Changshu', 'Zhu Cheng City': 'Zhucheng', 'Puyang Chengguanzhen': 'Puyang', Tongshan: 'Xuzhou', Panshan: 'Panjin',
  'Iaşi': 'Iași', 'Timişoara': 'Timișoara', 'Ta’if': 'Taif', 'Sumqayıt': 'Sumgait', Kalyān: 'Kalyan', 'Hachiōji': 'Hachioji',
  Sevilla: 'Seville', Hannover: 'Hanover', 'Québec': 'Quebec City', 'Naberezhnyye Chelny': 'Naberezhnye Chelny', Karagandy: 'Karaganda',
  Hargeysa: 'Hargeisa', 'Al ‘Amārah': 'Amarah', 'Al Fayyūm': 'Faiyum', 'Al Manşūrah': 'Mansoura', 'Asyūţ': 'Asyut', Tanda: 'Tanta',
  'Al Qadarif': 'Gedaref', 'Sariwŏn': 'Sariwon', 'Wŏnsan': 'Wonsan', 'Constanţa': 'Constanța', 'Oujda-Angad': 'Oujda',
  'Hualien City': 'Hualien', 'Taoyuan City': 'Taoyuan', 'Bacolod City': 'Bacolod', 'N’dalatando': "N'dalatando", Andijon: 'Andijan', Raurkela: 'Rourkela', 'Az Zāwīyah': 'Zawiya', 'Hamadān': 'Hamadan',
};
// GeoNames places left out: districts of a bigger city on the list, and towns filed with their whole district's population.
const DROP = new Set([
  // Its clocks run on a time the tz database does not record; left out like Sevastopol and Simferopol.
  709717, 702658, // Donetsk, Luhansk
  1262111, 1261809, 1275248, // Najafgarh, Narela (Delhi), Borivli (Mumbai)
  1802875, 1802204, 1809412, 1817720, 1793424, // Guankou (Changsha), Luancheng (Shijiazhuang), Guli, Shangyu (Shaoxing), Tanggu (Tianjin)
  738377, 1707174, 100077, 3517270, 949880, 1020098, 6948711, 288967, 3439214, 3875024, // Ümraniye, Las Piñas, Abu Ghraib, Chimalhuacán, Tembisa, Benoni, Scarborough, Seeb, Capiatá, Puente Alto
  3870282, // Talcahuano, so that Concepción, the bigger city next to it, is listed
  23814, 10630176, 1723510, 4295940, // Kahrīz (a Kermanshah suburb), "Pasragad Branch", Budta, Ironville KY: not cities of that size
  1261162, 1275610, 1183105, 1173055, 1626801, 1821940, 363807, 11810635, // Nowrangapur, Bilimora, Battagram, Kotli, Situbondo, Takeo, Winejok, Kyain Seikgyi: district totals
  2474141, 2229798, 2210221, 54225, 1270926, // Boumerdas, Kousséri, Tarhuna, Marka, Gorakhpur (Haryana): district totals
  1978681, 4300488, // Malingao (Philippines), Meads KY: same
  2306079, 1185098, 1818209, // Atsiaman (Accra), Tongi (Dhaka), Tsuen Wan (Hong Kong): suburbs and districts
  7483813, 1185107, 2558545, // Natore, Shibganj, Al Hoceïma: district totals
  1261481, 285629, // New Delhi (inside Delhi, already listed), Hawalli (inside Kuwait City)
  2422465, // Conakry: the city is already listed under its GeoNames neighbourhood Camayenne (renamed Conakry)
  694423, 693805, // Sevastopol, Simferopol: would come in only through the clock rule, on Moscow time under Ukraine; left out as disputed
  1798425, // "Puyang", Zhejiang: a town filed with a city's population; the slug puyang now goes to Puyang, Henan
]);
// Old pages that move to the right GeoNames place, keeping their slug: slug -> geonameId.
const MOVED = { puyang: 1798422 };
// Capitals GeoNames counts too small (the city proper only), and well-known cities GeoNames ranks below smaller ones.
const ALWAYS = new Set([
  285787, 2643123, 2653822, 2655984, // Kuwait City; Manchester, Cardiff, Belfast
  // Small, but much searched for their sunrise and sunset: the midnight sun and polar night (Tromsø, Longyearbyen,
  // Murmansk, Rovaniemi on the Arctic Circle, Fairbanks, Nuuk), the southernmost city (Ushuaia) and Newfoundland's
  // half-hour clock (St. John's).
  3133895, 2729907, 524305, 638936, 5861897, 3421319, 3833367, 6324733,
]);
// GeoNames files Svalbard under its own ISO code (SJ, "Svalbard & Jan Mayen"); it is part of Norway, and its one
// town is listed on Norway's page. Its clock is Norway's (Arctic/Longyearbyen is Europe/Berlin's rules).
const COUNTRY_FIX = { 2729907: 'NO' };
// New slugs that would read badly from the name alone ("st-john-s").
const SLUG_FIX = { 6324733: 'st-johns' };

const km = (a, b) => {
  const r = Math.PI / 180,
    h = Math.sin(((b.lat - a.lat) * r) / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(((b.lon - a.lon) * r) / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
};
// Border cities where tz-lookup's simplified boundaries give the neighbour's zone (checked against each zone's
// countries in the tz database).
const TZ_FIX = {
  2037886: 'Asia/Shanghai', // Dandong (not Pyongyang)
  1645457: 'Asia/Dili', // Dili (not Makassar)
  379303: 'Africa/Khartoum', // Geneina (not N'Djamena)
  3556969: 'America/Havana', // Holguín (not Nassau)
  7284820: 'Asia/Kolkata', // Jaigaon (not Thimphu)
  370737: 'Africa/Juba', // Malakal (not Khartoum)
  3833367: 'America/Argentina/Ushuaia', // Ushuaia (not Punta Arenas, Chile)
};
const SKIP = new Set(['PPLX', 'PPLQ', 'PPLH', 'PPLW']);
const movedIds = new Map(Object.entries(MOVED).map(([slug, id]) => [id, slug]));
const keptBy = (c) => (movedIds.has(c.cityId) ? previous.find((p) => p.slug === movedIds.get(c.cityId)) : kept.get(c.cityId));
const pool = all.filter(
  (c) =>
    !DROP.has(c.cityId) &&
    (keptBy(c) || ALWAYS.has(c.cityId) || (c.population >= 100000 && !SKIP.has(c.featureCode))),
);
const missing = previous.filter((p) => !pool.some((c) => keptBy(c) === p));
if (missing.length) throw new Error(`previous cities not found: ${missing.map((p) => p.slug).join(' ')}`);

// Cities already published go first and stay; then the rest, biggest first, skipping a place within 20 km of
// one already taken in the same country (GeoNames often lists a city and its districts both large); a regional
// capital within 12 km, a national capital within 5 km.
pool.sort((a, b) => !!keptBy(b) - !!keptBy(a) || b.population - a.population);
const taken = [];
for (const c of pool) {
  const [lon, lat] = c.loc.coordinates;
  const old = keptBy(c);
  const near = old || ALWAYS.has(c.cityId) ? 0 : c.featureCode === 'PPLC' ? 5 : c.featureCode === 'PPLA' ? 12 : 20;
  if (taken.some((o) => o.c.country === c.country && km(o, { lat, lon }) < near)) continue;
  taken.push({ c, old, lat, lon, tz: TZ_FIX[c.cityId] ?? tzlookup(lat, lon) });
}
taken.sort((a, b) => b.c.population - a.c.population);
// A clock: the UTC offsets in January and July (Argentina's many zone names are one clock).
const offset = (tz, iso) =>
  new Intl.DateTimeFormat('en', { timeZone: tz, timeZoneName: 'longOffset' }).formatToParts(new Date(iso)).find((p) => p.type === 'timeZoneName').value;
const clock = (tz) => `${offset(tz, '2027-01-15T12:00Z')}/${offset(tz, '2027-07-15T12:00Z')}`;
const rank = {};
const zones = new Set();
const chosen = taken.filter(({ c, old, tz }) => {
  const r = (rank[c.country] = (rank[c.country] || 0) + 1);
  const zone = `${c.country} ${clock(tz)}`,
    firstInZone = !zones.has(zone);
  zones.add(zone);
  return (
    old || ALWAYS.has(c.cityId) || (firstInZone && c.population >= 150000) || c.population >= 600000 || (c.country === 'US' && c.population >= 250000) ||
    (c.featureCode === 'PPLC' && c.population >= 100000) || (r <= 5 && c.population >= 150000) || (r <= 10 && c.population >= 300000)
  );
});

const out = chosen.map(({ c, old, lat, lon, tz }) => ({
  name: old ? (RENAMED[old.name] ?? old.name) : (RENAMED[c.name] ?? c.name),
  country: COUNTRY_FIX[c.cityId] ?? c.country,
  region: c.country === 'US' ? c.adminCode : null,
  lat: +lat.toFixed(4),
  lon: +lon.toFixed(4),
  tz,
  pop: c.population,
  geonameId: c.cityId,
  ...(old ? { slug: old.slug } : SLUG_FIX[c.cityId] ? { slug: SLUG_FIX[c.cityId] } : {}),
}));
// New slugs: the name, or name-region (US) / name-country when the name repeats or is taken.
const used = new Set(out.filter((c) => c.slug).map((c) => c.slug));
const counts = {};
for (const c of out) if (!c.slug) counts[slugify(c.name)] = (counts[slugify(c.name)] || 0) + 1;
for (const c of out) {
  if (c.slug) continue;
  const base = slugify(c.name);
  c.slug = counts[base] > 1 || used.has(base) ? `${base}-${(c.region || c.country).toLowerCase()}` : base;
  used.add(c.slug);
}
const slugs = new Set(out.map((c) => c.slug));
if (slugs.size !== out.length) throw new Error('duplicate slugs');
if (out.some((c) => !c.slug || !/^[a-z0-9-]+$/.test(c.slug))) throw new Error('bad slug');
for (const p of previous) if (!out.some((c) => c.slug === p.slug)) throw new Error(`slug lost: ${p.slug}`);
fs.writeFileSync(file, JSON.stringify(out.sort((a, b) => a.slug.localeCompare(b.slug))));
console.log(out.length, 'cities (', out.length - previous.length, 'new );', out.filter((c) => c.country === 'US').length, 'US;', new Set(out.map((c) => c.country)).size, 'countries');
