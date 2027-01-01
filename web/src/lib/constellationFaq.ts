import type { Faq } from './faqs';
import { bestMonthIndex, constellations, LATIN, visibleLatitudes, type Constellation } from './constellations';
import { deepSkyIn, neighbours, ORIGIN, signpost, sizeRank } from './constellationGuide';
import { CONSTELLATION_MESSAGES } from '../i18n/messages/constellation';
import type { Locale } from '../i18n/locales';
import { localFaq } from './constellationFaqLocal';
import { storyLead } from './constellationStories';
import { findingSteps } from './constellationFinding';

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
/** One decimal, with −0.01 shown as 0.0. */
const mag1 = (x: number) => (Math.round(x * 10) / 10 || 0).toFixed(1);
const lat = (x: number) => `${Math.abs(Math.round(x))}° ${x >= 0 ? 'N' : 'S'}`;

/** Places people ask about, by latitude range of the populated area. */
const REGIONS: { name: string; south: number; north: number }[] = [
  { name: 'the continental United States', south: 25, north: 49 },
  { name: 'the UK and Ireland', south: 50, north: 59 },
  { name: 'Canada’s southern cities', south: 43, north: 54 },
  { name: 'India', south: 8, north: 32 },
  { name: 'Australia', south: -43, north: -12 },
  { name: 'New Zealand', south: -47, north: -35 },
  { name: 'South Africa', south: -35, north: -22 },
];

/** The questions people search for about one constellation, answered from its own star data, in the page's language. */
export function constellationFaq(c: Constellation, locale: Locale = 'en'): Faq[] {
  return locale === 'en' ? englishFaq(c) : localFaq(c, locale);
}

function englishFaq(c: Constellation): Faq[] {
  const best = bestMonthIndex(c.ra);
  const from = MONTHS[(best + 10) % 12]!;
  const to = MONTHS[(best + 2) % 12]!;
  const v = visibleLatitudes(c);
  // Some part rises somewhere: north of 90 + decMax nothing rises; south of -90 + decMin nothing rises.
  const anyNorth = Math.min(90, 90 + c.decMax);
  const anySouth = Math.max(-90, -90 + c.decMin);
  const circumNorth = c.decMin > 0 ? 90 - c.decMin : null;
  const circumSouth = c.decMax < 0 ? -90 - c.decMax : null;
  const top = c.stars[0];
  const named = c.stars.filter((s) => s.name);

  const where = REGIONS.map((r) => {
    const whole = r.south >= v.south && r.north <= v.north;
    const none = r.south > anyNorth || r.north < anySouth;
    return { r, word: whole ? 'all of it' : none ? 'none of it' : 'part of it, or all of it only from part of the area' };
  });
  const fully = where.filter((w) => w.word === 'all of it').map((w) => w.r.name);
  const partly = where.filter((w) => w.word !== 'all of it' && w.word !== 'none of it').map((w) => w.r.name);
  const never = where.filter((w) => w.word === 'none of it').map((w) => w.r.name);
  const list = (xs: string[]) => (xs.length <= 1 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`);

  const faqs: Faq[] = [
    {
      q: `When can you see ${c.latin}?`,
      a:
        `${c.latin} is best on ${MONTHS[best]} evenings, when it is highest in the sky around 9 pm. ` +
        (circumNorth !== null && circumNorth <= 50
          ? `From north of ${lat(circumNorth)} it never sets, so it is up every clear night of the year, circling the pole; the best month is only when it stands highest in the evening. `
          : circumSouth !== null && circumSouth >= -50
            ? `From south of ${lat(circumSouth)} it never sets, so it is up every clear night of the year, circling the south celestial pole; the best month is only when it stands highest in the evening. `
            : `It is in the evening sky for roughly two months either side, from about ${from} to ${to}; earlier in the year it rises late at night, and later it sets soon after dark. `) +
        `Stars rise about four minutes earlier each night. See it tonight on the [star chart](/sky-chart).`,
    },
    {
      q: `Can you see ${c.latin} from where I live?`,
      a:
        `All of ${c.latin} rises above the horizon at some point from anywhere between ${lat(v.south)} and ${lat(v.north)}. ` +
        (anyNorth < 90 ? `North of ${lat(anyNorth)} none of it ever rises. ` : '') +
        (anySouth > -90 ? `South of ${lat(anySouth)} none of it ever rises. ` : '') +
        (circumNorth !== null && circumNorth < 90 ? `From north of ${lat(circumNorth)} it never sets. ` : '') +
        (circumSouth !== null && circumSouth > -90 ? `From south of ${lat(circumSouth)} it never sets. ` : '') +
        (fully.length ? `The whole constellation can be seen from ${list(fully)}` : '') +
        (fully.length && never.length ? '; ' : fully.length ? '.' : '') +
        (never.length ? `${fully.length ? 'it' : 'It'} never rises from ${list(never)}.` : '') +
        (partly.length ? ` From ${list(partly)}, only part of it rises, or it rises only from the ${anyNorth < 90 ? 'southern' : 'northern'} part of the area, low on the horizon.` : ''),
    },
  ];
  const en = CONSTELLATION_MESSAGES.en;
  const size = sizeRank(c.abbr);
  const next = neighbours(c.abbr).map((a) => LATIN[a] ?? a);
  faqs.push({
    q: `How big is ${c.latin}, and what is next to it?`,
    a: `${c.latin} covers ${en.areaValue(Math.round(size.area).toLocaleString('en-US'), size.rank)} constellations. ${next.length ? `It borders ${list(next)}.` : ''}`.trim(),
  });
  const sp = signpost(c, constellations());
  const steps = findingSteps(c.slug, 'en');
  if (steps) {
    faqs.push({
      q: `How do you find ${c.latin}?`,
      a: `${steps} The section above works out where it is tonight from your place, and the [star chart](/sky-chart) shows the whole sky.`,
    });
  } else if (sp) {
    const deg = Math.round(sp.sep);
    const fists = Math.max(1, Math.round(sp.sep / 5) / 2);
    faqs.push({
      q: `How do you find ${c.latin}?`,
      a:
        (sp.own
          ? `Start from ${sp.name}, its brightest star at magnitude ${mag1(sp.mag)}; the rest of the pattern is around it. `
          : `Start from ${sp.name}, the nearest bright star: the middle of ${c.latin} is about ${deg}° away, roughly ${fists} ${fists === 1 ? 'fist' : 'fists'} held at arm’s length. `) +
        `It is best placed on ${MONTHS[best]} evenings. The section above works out where it is tonight from your place, and the [star chart](/sky-chart) shows the whole sky.`,
    });
  }
  const dso = deepSkyIn(c.abbr);
  if (dso.length) {
    const names = dso.slice(0, 4).map((d) => `${d.label}${d.name ? ` (${d.name})` : ''}`);
    faqs.push({
      q: `What deep-sky objects are in ${c.latin}?`,
      a: `${dso.length === 1 ? 'The one on our list is' : `The ${dso.length > 4 ? 'brightest of the ' + dso.length + ' on our list are' : dso.length + ' on our list are'}`} ${list(names)}. ${dso[0]!.mag !== null && dso[0]!.mag <= 4.5 ? `${dso[0]!.label} can be seen without a telescope from a dark site; binoculars show it better.` : 'Binoculars or a small telescope and a dark sky are needed for most of them.'}`,
    });
  }
  const origin = ORIGIN[c.abbr];
  if (origin) {
    faqs.push({
      q: `Where does the name ${c.latin} come from?`,
      a: `${c.english !== c.latin ? `The name means “the ${c.english}”. ` : storyLead(c.slug, 'en')}${en.origins[origin]}`,
    });
  }
  if (top) {
    faqs.push({
      q: `What is the brightest star in ${c.latin}?`,
      a: top.name
        ? `${top.name}, at magnitude ${mag1(top.mag)}${top.mag < 1.5 ? ', one of the brightest stars in the whole sky' : top.mag < 4 ? ', easy to see with the naked eye' : top.mag < 5 ? ', visible to the naked eye from a dark site' : ''}.${named.length > 1 ? ` Its other named stars include ${list(named.slice(1, 4).map((s) => s.name!))}.` : ''} ${c.latin} has ${c.stars.length} stars brighter than magnitude 5.`
        : `Its brightest star has no traditional name; it shines at magnitude ${mag1(top.mag)}${top.mag < 5 ? ', visible to the naked eye from a dark site' : ''}. ${c.latin} has ${c.stars.length} stars brighter than magnitude 5, so it is ${c.stars.length < 10 ? 'a faint constellation, best found from somewhere dark' : 'reasonably easy to trace away from city lights'}.`,
    });
  }
  return faqs;
}
