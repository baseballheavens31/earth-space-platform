/**
 * Public fossil sites people can visit, for /fossils-near-me and its twins. Each entry was checked against the
 * park's, agency's or site's own page (linked in `url`) in January 2027; the collecting rule is what that page,
 * or the agency's rule for all its land, says. Names and places stay in their own language on every twin.
 *
 * Collecting rules (words in i18n/messages/fossils.ts, `sites.rule`):
 *  - none:    no collecting at all (US national parks and monuments: prohibited in every unit, NPS "Fossil parks").
 *  - guided:  the fossil beds are open only on guided visits, and fossils stay where they are.
 *  - loose:   small numbers of loose fossils on the beach or ground may be picked up; no digging or hammering
 *             into cliffs or rock faces (and some areas are off limits).
 *  - allowed: the site invites the public to collect and keep fossils under its own rules (tools, amounts).
 *  - fee:     paid entry; visitors dig and keep some finds under the site's rules.
 *  - permit:  collecting needs a permit from the site or agency first.
 */
import type { PeriodName } from '../i18n/messages/fossils';
import { distanceKm } from './geo';

export type CollectRule = 'none' | 'guided' | 'loose' | 'allowed' | 'fee' | 'permit';

export interface FossilSite {
  name: string;
  /** Town, state or county, as the site gives it. */
  area: string;
  /** ISO 3166-1 alpha-2. */
  country: string;
  lat: number;
  lon: number;
  /** Geologic periods of the main fossils, youngest first. */
  periods: PeriodName[];
  collect: CollectRule;
  /** The official page the facts come from. */
  url: string;
}

const NPS = (code: string) => `https://www.nps.gov/${code}/index.htm`;

export const FOSSIL_SITES: FossilSite[] = [
  // United States: National Park Service (collecting prohibited in every unit).
  { name: 'Dinosaur National Monument', area: 'Utah, Colorado', country: 'US', lat: 40.44, lon: -109.3, periods: ['Jurassic'], collect: 'none', url: NPS('dino') },
  { name: 'Petrified Forest National Park', area: 'Arizona', country: 'US', lat: 35.07, lon: -109.78, periods: ['Triassic'], collect: 'none', url: NPS('pefo') },
  { name: 'Fossil Butte National Monument', area: 'Wyoming', country: 'US', lat: 41.86, lon: -110.77, periods: ['Paleogene'], collect: 'none', url: NPS('fobu') },
  { name: 'Florissant Fossil Beds National Monument', area: 'Colorado', country: 'US', lat: 38.91, lon: -105.29, periods: ['Paleogene'], collect: 'none', url: NPS('flfo') },
  { name: 'John Day Fossil Beds National Monument', area: 'Oregon', country: 'US', lat: 44.56, lon: -119.65, periods: ['Neogene', 'Paleogene'], collect: 'none', url: NPS('joda') },
  { name: 'Agate Fossil Beds National Monument', area: 'Nebraska', country: 'US', lat: 42.42, lon: -103.75, periods: ['Neogene'], collect: 'none', url: NPS('agfo') },
  { name: 'Badlands National Park', area: 'South Dakota', country: 'US', lat: 43.75, lon: -101.94, periods: ['Paleogene'], collect: 'none', url: NPS('badl') },
  { name: 'Hagerman Fossil Beds National Monument', area: 'Idaho', country: 'US', lat: 42.79, lon: -114.95, periods: ['Neogene'], collect: 'none', url: NPS('hafo') },
  { name: 'Waco Mammoth National Monument', area: 'Texas', country: 'US', lat: 31.61, lon: -97.18, periods: ['Quaternary'], collect: 'none', url: NPS('waco') },
  { name: 'Tule Springs Fossil Beds National Monument', area: 'Nevada', country: 'US', lat: 36.33, lon: -115.27, periods: ['Quaternary'], collect: 'none', url: NPS('tusk') },
  { name: 'White Sands National Park', area: 'New Mexico', country: 'US', lat: 32.78, lon: -106.17, periods: ['Quaternary'], collect: 'none', url: NPS('whsa') },
  // United States: places that let the public collect.
  { name: 'Big Brook Park', area: 'Marlboro, New Jersey', country: 'US', lat: 40.32, lon: -74.23, periods: ['Cretaceous'], collect: 'allowed', url: 'https://www.monmouthcountyparks.com/page.aspx?ID=2549' },
  { name: 'Penn Dixie Fossil Park & Nature Reserve', area: 'Hamburg, New York', country: 'US', lat: 42.78, lon: -78.83, periods: ['Devonian'], collect: 'fee', url: 'https://penndixie.org/' },
  { name: 'Trammel Fossil Park', area: 'Sharonville, Ohio', country: 'US', lat: 39.28, lon: -84.4, periods: ['Ordovician'], collect: 'allowed', url: 'https://sharonville.org/Facilities/Facility/Details/-13' },
  { name: 'Mineral Wells Fossil Park', area: 'Mineral Wells, Texas', country: 'US', lat: 32.84, lon: -98.08, periods: ['Carboniferous'], collect: 'allowed', url: 'https://www.mineralwellsfossilpark.com/Park-Rules.html' },
  { name: 'Calvert Cliffs State Park', area: 'Lusby, Maryland', country: 'US', lat: 38.39, lon: -76.43, periods: ['Neogene'], collect: 'loose', url: 'https://dnr.maryland.gov/publiclands/pages/southern/calvertcliffs.aspx' },
  { name: 'Stonerose Interpretive Center', area: 'Republic, Washington', country: 'US', lat: 48.65, lon: -118.74, periods: ['Paleogene'], collect: 'fee', url: 'https://www.stonerosefossil.org/' },
  // Canada.
  { name: 'Dinosaur Provincial Park', area: 'Alberta', country: 'CA', lat: 50.76, lon: -111.49, periods: ['Cretaceous'], collect: 'none', url: 'https://albertaparks.ca/parks/south/dinosaur-pp/rules/' },
  { name: 'Burgess Shale, Yoho National Park', area: 'British Columbia', country: 'CA', lat: 51.44, lon: -116.47, periods: ['Cambrian'], collect: 'guided', url: 'https://parks.canada.ca/pn-np/bc/yoho/activ/burgess' },
  // United Kingdom.
  { name: 'Charmouth, Jurassic Coast', area: 'Dorset, England', country: 'GB', lat: 50.734, lon: -2.9, periods: ['Jurassic'], collect: 'loose', url: 'https://charmouth.org/chcc/the-fossil-collecting-code/' },
  { name: 'Robin Hood’s Bay and Boggle Hole', area: 'North York Moors, England', country: 'GB', lat: 54.43, lon: -0.53, periods: ['Jurassic'], collect: 'loose', url: 'https://www.northyorkmoors.org.uk/things-to-do/coast/fossil-hunting-and-rock-pooling' },
  { name: 'Wren’s Nest National Nature Reserve', area: 'Dudley, England', country: 'GB', lat: 52.52, lon: -2.1, periods: ['Silurian'], collect: 'loose', url: 'https://www.dudley.gov.uk/residents/environment/countryside-in-dudley/nature-reserves/wrens-nest-national-nature-reserve/fossils' },
  // Europe.
  { name: 'Grube Messel (Messel Pit)', area: 'Hesse', country: 'DE', lat: 49.92, lon: 8.76, periods: ['Paleogene'], collect: 'guided', url: 'https://www.grube-messel.de/' },
  // Australia.
  { name: 'Riversleigh, Boodjamulla National Park', area: 'Queensland', country: 'AU', lat: -19.03, lon: 138.7, periods: ['Neogene', 'Paleogene'], collect: 'none', url: 'https://parks.qld.gov.au/parks/boodjamulla-riversleigh/about' },
  { name: 'Naracoorte Caves National Park', area: 'South Australia', country: 'AU', lat: -37.03, lon: 140.8, periods: ['Quaternary'], collect: 'none', url: 'https://www.naracoortecaves.sa.gov.au/world-heritage' },
  { name: 'Richmond fossil hunting sites (Kronosaurus Korner)', area: 'Richmond, Queensland', country: 'AU', lat: -20.73, lon: 143.14, periods: ['Cretaceous'], collect: 'permit', url: 'https://www.kronosauruskorner.com.au/digs/fossil-hunting-sites' },
];

export interface NearSite extends FossilSite {
  km: number;
}

/** Every site, nearest first, with its great-circle distance from the place. */
export function sitesByDistance(lat: number, lon: number, sites: FossilSite[] = FOSSIL_SITES): NearSite[] {
  return sites.map((s) => ({ ...s, km: distanceKm(lat, lon, s.lat, s.lon) })).sort((a, b) => a.km - b.km);
}
