import { seasonsOf } from '@esi/core/calendar';
import { sunDay } from '@esi/core/sky';
import type { Faq } from './faqs';
import { startOfLocalDay } from './places';
import { zoneName, zoneYearWords } from './citySky';

interface CityLike {
  name: string;
  lat: number;
  lon: number;
  tz: string;
}

const hm = (min: number) => {
  const r = Math.round(min);
  return `${Math.floor(r / 60)} hours ${r % 60} minutes`;
};

// Building an Intl formatter is slow; keep one per zone.
const HM = new Map<string, Intl.DateTimeFormat>();
const hmFormat = (tz: string) => {
  let f = HM.get(tz);
  if (!f) HM.set(tz, (f = new Intl.DateTimeFormat('en-GB', { timeZone: tz, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })));
  return f;
};

/** Clock time of the day (minutes after local midnight) in the city's own zone. */
function localMinutes(d: Date, tz: string): number {
  const p = hmFormat(tz).formatToParts(d);
  return Number(p.find((x) => x.type === 'hour')!.value) * 60 + Number(p.find((x) => x.type === 'minute')!.value);
}

/** The earliest sunset and latest sunrise of the year, searched in the weeks either side of the winter solstice. */
function extremes(c: CityLike, year: number) {
  const north = c.lat >= 0;
  // Winter in the city's hemisphere: November to January in the north, May to July in the south.
  const startMonth = north ? 10 : 4;
  let earliestSet: { d: Date; m: number } | null = null;
  let latestRise: { d: Date; m: number } | null = null;
  // Every third day: these dates move by seconds a day near their extremes, and the answer says "around".
  for (let i = 0; i < 92; i += 3) {
    const day = new Date(Date.UTC(north ? year - 1 : year, startMonth, 1 + i, 12));
    const s = sunDay(c.lat, c.lon, startOfLocalDay(day, c.tz));
    if (s.regime !== 'normal' || !s.sunrise || !s.sunset) continue;
    const set = localMinutes(s.sunset, c.tz);
    const rise = localMinutes(s.sunrise, c.tz);
    if (!earliestSet || set < earliestSet.m) earliestSet = { d: s.sunset, m: set };
    if (!latestRise || rise > latestRise.m) latestRise = { d: s.sunrise, m: rise };
  }
  return { earliestSet, latestRise };
}

/** Questions people search for about sunrise, sunset and daylight in one city, worked out for that city. */
const DONE = new Map<string, Faq[]>();
export function cityFaq(c: CityLike, year: number): Faq[] {
  const key = `${c.name}|${c.lat}|${c.lon}|${c.tz}|${year}`;
  const hit = DONE.get(key);
  if (hit) return hit;
  const out = cityFaqUncached(c, year);
  DONE.set(key, out);
  return out;
}

function cityFaqUncached(c: CityLike, year: number): Faq[] {
  const date = (d: Date) => new Intl.DateTimeFormat('en-US', { timeZone: c.tz, month: 'long', day: 'numeric' }).format(d);
  const clock = (d: Date) => new Intl.DateTimeFormat('en-US', { timeZone: c.tz, hour: 'numeric', minute: '2-digit' }).format(d);
  const ss = seasonsOf(year);
  const north = c.lat >= 0;
  const longD = north ? ss.juneSolstice : ss.decemberSolstice;
  const shortD = north ? ss.decemberSolstice : ss.juneSolstice;
  const long = sunDay(c.lat, c.lon, startOfLocalDay(longD, c.tz));
  const short = sunDay(c.lat, c.lon, startOfLocalDay(shortD, c.tz));
  const faqs: Faq[] = [];

  const dayWords = (s: typeof long) =>
    s.regime === 'polar-day'
      ? 'the Sun does not set at all'
      : s.regime === 'polar-night'
        ? 'the Sun does not rise at all'
        : `${hm(s.dayLengthMin ?? 0)} of daylight, from sunrise at ${clock(s.sunrise!)} to sunset at ${clock(s.sunset!)}`;
  faqs.push({
    q: `When is the longest day of the year in ${c.name}?`,
    a: `On the ${north ? 'June' : 'December'} solstice, ${date(longD)}, ${year}, with ${dayWords(long)}. The shortest day is ${date(shortD)}, with ${dayWords(short)}. Day length changes fastest around the equinoxes in March and September${Math.abs(c.lat) < 15 ? ', though this close to the equator it hardly changes through the year' : ''}.`,
  });

  if (Math.abs(c.lat) >= 10 && short.regime === 'normal') {
    const { earliestSet, latestRise } = extremes(c, year);
    if (earliestSet && latestRise) {
      faqs.push({
        q: `When is the earliest sunset in ${c.name}?`,
        a: `Around ${date(earliestSet.d)}, at about ${clock(earliestSet.d)}, a little before the shortest day. The latest sunrise comes after it, around ${date(latestRise.d)}, at about ${clock(latestRise.d)}. They fall either side of the solstice because solar noon drifts later through ${north ? 'December' : 'June'}, an effect of Earth’s tilted, elliptical orbit.`,
      });
    }
  }

  if (long.regime === 'polar-day' || short.regime === 'polar-night') {
    faqs.push({
      q: `Does ${c.name} have the midnight sun?`,
      a: `${long.regime === 'polar-day' ? `Yes. Around the ${north ? 'June' : 'December'} solstice the Sun stays above the horizon all night.` : 'Not quite, but summer nights stay light.'} ${short.regime === 'polar-night' ? `Around the ${north ? 'December' : 'June'} solstice it does not rise at all (polar night), though there is twilight at midday.` : ''}`.trim(),
    });
  } else if (Math.abs(c.lat) >= 49 && long.regime === 'normal') {
    // At midnight on the solstice the Sun is 90° − latitude − 23.44° below the horizon; full darkness needs 18°.
    const dip = 90 - Math.abs(c.lat) - 23.44;
    // Darkness returns when the Sun's declination falls to 72° − latitude: days after the solstice from a cosine year.
    const k = (72 - Math.abs(c.lat)) / 23.44;
    const darkAgain =
      k > -1 && k < 1
        ? new Intl.DateTimeFormat('en-US', { timeZone: c.tz, month: 'long', day: 'numeric' }).format(
            new Date(longD.getTime() + ((Math.acos(k) * 365.24) / (2 * Math.PI)) * 86_400_000),
          )
        : null;
    faqs.push({
      q: `Does it get fully dark in ${c.name} in summer?`,
      a: `No, not around the ${north ? 'June' : 'December'} solstice. The Sun sets at ${clock(long.sunset!)} but at midnight is only about ${Math.round(dip)}° below the horizon, and the sky is fully dark only when it is 18° below, so a glow of twilight stays in the ${north ? 'north' : 'south'} all night${dip < 6 ? ' and it stays light enough to read outside (white nights)' : ''}. ${darkAgain ? `Truly dark nights return around ${darkAgain}.` : ''}`,
    });
  }
  faqs.push({
    q: `What time zone is ${c.name} in?`,
    a: `${c.name} is on ${zoneName(c.tz, year)} (time zone ${c.tz.replace(/_/g, ' ')}): ${zoneYearWords(c.tz, year)}. Every time on this page is local time there.`,
  });
  return faqs;
}
