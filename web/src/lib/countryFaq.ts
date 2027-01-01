/** Questions about daylight and clocks across one country's cities, worked out from the cities on its page. */
import type { Faq } from './faqs';
import { dayLengthRange, zoneName, zoneYearWords } from './citySky';
import type { Locale } from '../i18n/locales';
import { hmIn, inCity, MONTH, someIn, zoneNameIn, zoneYearWordsIn, type FaqLocale } from './faqLocale';

interface CityLike {
  name: string;
  lat: number;
  lon: number;
  tz: string;
  pop: number;
}

const hm = (min: number) => {
  const r = Math.round(min);
  const h = Math.floor(r / 60),
    m = r % 60;
  const hours = `${h} hour${h === 1 ? '' : 's'}`;
  return m === 0 ? hours : `${hours} ${m} minute${m === 1 ? '' : 's'}`;
};
const list = (xs: string[]) => new Intl.ListFormat('en-GB', { style: 'long', type: 'conjunction' }).format(xs);
/** "Tokyo, Yokohama and Osaka" or "Tokyo, Yokohama, Osaka and 3 more". */
const some = (names: string[], max = 3) =>
  names.length <= max ? list(names) : `${names.slice(0, max).join(', ')} and ${names.length - max} more`;

const DONE = new Map<string, Faq[]>();
/**
 * `country` and each city's `name` are in the page's language (countryIn, cityNameIn). Outside English the
 * questions start with the country's name ("Estados Unidos: …"), so no article or preposition is needed.
 */
export function countryFaq(country: string, cities: CityLike[], year: number, locale: Locale = 'en'): Faq[] {
  const key = `${locale}|${country}|${cities.length}|${year}`;
  const hit = DONE.get(key);
  if (hit) return hit;
  if (locale !== 'en') {
    const out = countryFaqIn(country, cities, year, locale);
    DONE.set(key, out);
    return out;
  }
  const out: Faq[] = [];
  if (cities.length >= 2) {
    const r = cities.map((c) => ({ c, ...dayLengthRange(c.lat, c.lon, c.tz, year) }));
    const longest = r.reduce((a, b) => (b.long > a.long ? b : a));
    const shortest = r.reduce((a, b) => (b.short < a.short ? b : a));
    const even = r.reduce((a, b) => (b.long - b.short < a.long - a.short ? b : a));
    const season = (lat: number, long: boolean) => (lat >= 0 === long ? 'June' : 'December');
    out.push({
      q: `Which city in ${country} has the longest days?`,
      a:
        `${cities.length === 2 ? 'Of the two cities on this page' : `Of the ${cities.length} cities on this page`}, ${longest.c.name} has the longest day of ${year}: ${longest.long >= 1440 ? 'the Sun does not set at all' : `${hm(longest.long)} of daylight`} around the ${season(longest.c.lat, true)} solstice. ` +
        (shortest.c === longest.c
          ? `It also has the shortest, ${shortest.short <= 0 ? 'with no sunrise at all' : hm(shortest.short)} around the ${season(shortest.c.lat, false)} solstice, because it is the farthest from the equator.`
          : `${shortest.c.name} has the shortest, ${shortest.short <= 0 ? 'with no sunrise at all' : hm(shortest.short)} around the ${season(shortest.c.lat, false)} solstice.`) +
        (even.c !== longest.c && even.c !== shortest.c
          ? ` Days change least in ${even.c.name}, nearest the equator: from ${hm(even.short)} to ${hm(even.long)} through the year.`
          : ''),
    });
  }
  // One part per clock, biggest cities first. Zones with the same time and the same changes (New York and
  // Detroit) are one clock.
  const clocks = new Map<string, CityLike[]>();
  for (const c of [...cities].sort((a, b) => b.pop - a.pop)) {
    const k = `${zoneName(c.tz, year)}: ${zoneYearWords(c.tz, year)}`;
    clocks.set(k, [...(clocks.get(k) ?? []), c]);
  }
  const parts = [...clocks.entries()].map(([k, cs]) => `${some(cs.map((c) => c.name))} ${cs.length === 1 ? 'is' : 'are'} on ${k}.`);
  const only = [...clocks.keys()][0]!;
  out.push({
    q: `What time zone is ${country} in?`,
    a:
      clocks.size === 1
        ? `${cities.length === 1 ? 'The city' : cities.length === 2 ? 'Both cities' : `All ${cities.length} cities`} on this page ${cities.length === 1 ? 'is' : 'are'} on ${only}.`
        : `The cities on this page keep ${clocks.size} different clocks. ${parts.join(' ')}`,
  });
  DONE.set(key, out);
  return out;
}

function countryFaqIn(country: string, cities: CityLike[], year: number, l: FaqLocale): Faq[] {
  const out: Faq[] = [];
  const hm = (min: number) => hmIn(l, min);
  const sol = (lat: number, long: boolean) => {
    const m = (lat >= 0 === long ? MONTH.june : MONTH.december)[l];
    return { es: `en torno al solsticio de ${m}`, pt: `perto do solstício de ${m}`, de: `um die Sonnenwende im ${m}`, fr: `autour du solstice de ${m}` }[l];
  };
  const C = country;
  if (cities.length >= 2) {
    const r = cities.map((c) => ({ c, ...dayLengthRange(c.lat, c.lon, c.tz, year) }));
    const longest = r.reduce((a, b) => (b.long > a.long ? b : a));
    const shortest = r.reduce((a, b) => (b.short < a.short ? b : a));
    const even = r.reduce((a, b) => (b.long - b.short < a.long - a.short ? b : a));
    const n = cities.length;
    const L = longest.c.name,
      S = shortest.c.name,
      E = even.c.name;
    const same = shortest.c === longest.c;
    const showEven = even.c !== longest.c && even.c !== shortest.c;
    const a = {
      es:
        `De las ${n} ciudades de esta página, ${L} tiene el día más largo de ${year}: ${longest.long >= 1440 ? 'sol las 24 horas' : `${hm(longest.long)} de luz`} ${sol(longest.c.lat, true)}. ` +
        (same
          ? `También tiene el más corto, ${shortest.short <= 0 ? 'sin ninguna salida del sol' : hm(shortest.short)} ${sol(shortest.c.lat, false)}, porque es la más alejada del ecuador.`
          : `${S} tiene el más corto, ${shortest.short <= 0 ? 'sin ninguna salida del sol' : hm(shortest.short)} ${sol(shortest.c.lat, false)}.`) +
        (showEven ? ` Donde menos cambian los días es ${inCity(l, E)}, la más cercana al ecuador: de ${hm(even.short)} a ${hm(even.long)} a lo largo del año.` : ''),
      pt:
        `Das ${n} cidades desta página, ${L} tem o dia mais longo de ${year}: ${longest.long >= 1440 ? 'sol 24 horas por dia' : `${hm(longest.long)} de luz`} ${sol(longest.c.lat, true)}. ` +
        (same
          ? `Também tem o mais curto, ${shortest.short <= 0 ? 'sem nenhum nascer do sol' : hm(shortest.short)} ${sol(shortest.c.lat, false)}, porque é a mais distante do equador.`
          : `${S} tem o mais curto, ${shortest.short <= 0 ? 'sem nenhum nascer do sol' : hm(shortest.short)} ${sol(shortest.c.lat, false)}.`) +
        (showEven ? ` Os dias mudam menos ${inCity(l, E)}, a mais próxima do equador: de ${hm(even.short)} a ${hm(even.long)} ao longo do ano.` : ''),
      de:
        `Von den ${n} Städten auf dieser Seite hat ${L} ${year} den längsten Tag: ${longest.long >= 1440 ? 'Sonne rund um die Uhr' : `${hm(longest.long)} Tageslicht`} ${sol(longest.c.lat, true)}. ` +
        (same
          ? `Dort ist auch der kürzeste, ${shortest.short <= 0 ? 'ganz ohne Sonnenaufgang' : hm(shortest.short)} ${sol(shortest.c.lat, false)}, weil die Stadt am weitesten vom Äquator entfernt liegt.`
          : `${S} hat den kürzesten, ${shortest.short <= 0 ? 'ganz ohne Sonnenaufgang' : hm(shortest.short)} ${sol(shortest.c.lat, false)}.`) +
        (showEven ? ` Am wenigsten ändern sich die Tage ${inCity(l, E)}, am nächsten am Äquator: von ${hm(even.short)} bis ${hm(even.long)} im Lauf des Jahres.` : ''),
      fr:
        `Des ${n} villes de cette page, ${L} a le jour le plus long de ${year}\u00a0: ${longest.long >= 1440 ? 'du soleil 24 heures sur 24' : `${hm(longest.long)} de jour`} ${sol(longest.c.lat, true)}. ` +
        (same
          ? `Elle a aussi le plus court, ${shortest.short <= 0 ? 'sans aucun lever de soleil' : hm(shortest.short)} ${sol(shortest.c.lat, false)}, car c’est la plus éloignée de l’équateur.`
          : `${S} a le plus court, ${shortest.short <= 0 ? 'sans aucun lever de soleil' : hm(shortest.short)} ${sol(shortest.c.lat, false)}.`) +
        (showEven ? ` C’est ${inCity(l, E)}, la plus proche de l’équateur, que les jours changent le moins\u00a0: de ${hm(even.short)} à ${hm(even.long)} au fil de l’année.` : ''),
    }[l];
    out.push({
      q: {
        es: `${C}: ¿qué ciudad tiene los días más largos?`,
        pt: `${C}: qual cidade tem os dias mais longos?`,
        de: `${C}: Welche Stadt hat die längsten Tage?`,
        fr: `${C}\u00a0: quelle ville a les jours les plus longs\u00a0?`,
      }[l],
      a,
    });
  }
  // One part per clock, biggest cities first, grouped as in English.
  const clocks = new Map<string, CityLike[]>();
  for (const c of [...cities].sort((a, b) => b.pop - a.pop)) {
    const k = `${zoneNameIn(l, c.tz, year) ?? c.tz.replace(/_/g, ' ')}, ${zoneYearWordsIn(l, c.tz, year)}`;
    clocks.set(k, [...(clocks.get(k) ?? []), c]);
  }
  const colon = l === 'fr' ? '\u00a0:' : ':';
  const parts = [...clocks.entries()].map(([k, cs]) => `${someIn(l, cs.map((c) => c.name))}${colon} ${k}.`);
  const only = [...clocks.keys()][0]!;
  const n = cities.length;
  const k = clocks.size;
  const single = n === 1;
  const a =
    k === 1
      ? {
          es: single ? `Hora de la ciudad de esta página: ${only}.` : `Las ${n} ciudades de esta página tienen la misma hora: ${only}.`,
          pt: single ? `Horário da cidade desta página: ${only}.` : `As ${n} cidades desta página têm o mesmo horário: ${only}.`,
          de: single ? `Für die Stadt auf dieser Seite gilt: ${only}.` : `Für alle ${n} Städte auf dieser Seite gilt dieselbe Uhrzeit: ${only}.`,
          fr: single ? `Heure de la ville de cette page\u00a0: ${only}.` : `Les ${n} villes de cette page ont la même heure\u00a0: ${only}.`,
        }[l]
      : {
          es: `Las ciudades de esta página usan ${k} horarios distintos.`,
          pt: `As cidades desta página seguem ${k} horários diferentes.`,
          de: `Die Städte auf dieser Seite haben ${k} verschiedene Uhrzeiten.`,
          fr: `Les villes de cette page suivent ${k} heures différentes.`,
        }[l] +
        ' ' +
        parts.join(' ');
  out.push({
    q: {
      es: `${C}: ¿qué zona horaria tiene?`,
      pt: `${C}: qual é o fuso horário?`,
      de: `${C}: Welche Zeitzone gilt dort?`,
      fr: `${C}\u00a0: quel est le fuseau horaire\u00a0?`,
    }[l],
    a,
  });
  return out;
}
