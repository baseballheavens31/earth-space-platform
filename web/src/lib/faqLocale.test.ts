import { describe, expect, it } from 'vitest';
import { cityFaq } from './cityFaq';
import { countryFaq } from './countryFaq';
import { citiesIn, cityBySlug, COUNTRY_CODES } from './cities';
import { cityNameIn, countryIn } from '../i18n/cityLocale';
import { hmIn, inCity, someIn, type FaqLocale } from './faqLocale';

const LANGS: FaqLocale[] = ['es', 'pt', 'de', 'fr'];
/** English words that must not survive in a translated answer ("on", "minutes" and "page" are French too). */
const ENGLISH = /\b(the|and|with|hours?|sunrise|sunset|June|December|cities|city|more|is|are|around|time zone|daylight|AM|PM)\b/;

const city = (slug: string, l: FaqLocale) => {
  const c = cityBySlug(slug)!;
  return cityFaq({ name: cityNameIn(c, l), lat: c.lat, lon: c.lon, tz: c.tz }, 2027, l);
};
const country = (code: string, l: FaqLocale) =>
  countryFaq(countryIn(code, l), citiesIn(code).map((c) => ({ ...c, name: cityNameIn(c, l) })), 2027, l);
const text = (f: { q: string; a: string }[]) => f.map((x) => `${x.q} ${x.a}`).join(' ');

describe('city and country questions in every language', () => {
  it('English stays as it was when the language is given', () => {
    const c = { name: 'London', lat: 51.507, lon: -0.128, tz: 'Europe/London' };
    expect(cityFaq(c, 2027, 'en')).toEqual(cityFaq(c, 2027));
    expect(countryFaq('Japan', citiesIn('JP'), 2027, 'en')).toEqual(countryFaq('Japan', citiesIn('JP'), 2027));
  });

  it('Madrid: questions people search, dates in each language, 24-hour times, no English left', () => {
    const q = { es: '¿Cuándo es el día más largo del año en Madrid?', pt: 'Quando é o dia mais longo do ano em Madrid?', de: 'Wann ist in Madrid der längste Tag des Jahres?', fr: 'Quel est le jour le plus long de l’année à Madrid\u00a0?' };
    const d = { es: /el 21 de junio de 2027, con 15 horas y \d+ minutos de luz/, pt: /em 21 de junho de 2027, com 15 horas e \d+ minutos de luz/, de: /am 21\. Juni 2027, mit 15 Stunden und \d+ Minuten Tageslicht/, fr: /le 21 juin 2027, avec 15 heures et \d+ minutes de jour/ };
    for (const l of LANGS) {
      const f = city('madrid', l);
      expect(f).toHaveLength(3);
      expect(f[0]!.q).toBe(q[l]);
      expect(f[0]!.a).toMatch(d[l]);
      expect(f[0]!.a).toMatch(/2[01]:\d\d/);
      expect(text(f), l).not.toMatch(ENGLISH);
    }
    expect(city('madrid', 'es')[2]!.a).toBe(
      'Madrid está en la zona horaria Europe/Madrid (hora estándar de Europa central): UTC+1; los relojes se adelantan una hora el 28 de marzo y se atrasan el 31 de octubre de 2027. Todas las horas de esta página son la hora local de allí.',
    );
    expect(city('madrid', 'de')[2]!.a).toMatch(/die Uhren werden am 28\. März eine Stunde vorgestellt und am 31\. Oktober 2027 zurückgestellt/);
    expect(city('madrid', 'fr')[1]!.a).toMatch(/^Vers le 1er décembre, à environ 17:\d\d/);
  });

  it('prepositions with city names that take an article', () => {
    expect(inCity('fr', 'Le Caire')).toBe('au Caire');
    expect(inCity('fr', 'La Haye')).toBe('à La Haye');
    expect(inCity('pt', 'Rio de Janeiro')).toBe('no Rio de Janeiro');
    expect(inCity('pt', 'Cidade do Cabo')).toBe('na Cidade do Cabo');
    expect(city('cairo', 'fr')[0]!.q).toBe('Quel est le jour le plus long de l’année au Caire\u00a0?');
    expect(city('rio-de-janeiro', 'pt')[0]!.q).toBe('Quando é o dia mais longo do ano no Rio de Janeiro?');
  });

  it('singular and plural durations and counts', () => {
    expect(hmIn('es', 61)).toBe('1 hora y 1 minuto');
    expect(hmIn('de', 122)).toBe('2 Stunden und 2 Minuten');
    expect(hmIn('fr', 60)).toBe('1 heure');
    expect(hmIn('pt', 1440)).toBe('24 horas');
    expect(someIn('fr', ['A', 'B', 'C', 'D'])).toBe('A, B, C et 1 autre');
    expect(someIn('fr', ['A', 'B', 'C', 'D', 'E'])).toBe('A, B, C et 2 autres');
    expect(someIn('es', ['A', 'B'])).toBe('A y B');
    expect(someIn('de', ['A', 'B', 'C', 'D', 'E'])).toBe('A, B, C und 2 weitere');
  });

  it('Tromsø: midnight sun and polar night', () => {
    const c = { name: 'Tromsø', lat: 69.65, lon: 18.96, tz: 'Europe/Oslo' };
    expect(cityFaq(c, 2027, 'es').some((x) => x.q === '¿Hay sol de medianoche en Tromsø?' && /noche polar/.test(x.a))).toBe(true);
    expect(cityFaq(c, 2027, 'de').some((x) => /Mitternachtssonne/.test(x.q) && /Polarnacht/.test(x.a))).toBe(true);
    for (const l of LANGS) expect(text(cityFaq(c, 2027, l)), l).not.toMatch(ENGLISH);
  });

  it('United States and Brazil: country first, so no article is needed; several clocks', () => {
    expect(country('US', 'es')[0]!.q).toBe('Estados Unidos: ¿qué ciudad tiene los días más largos?');
    expect(country('US', 'de')[1]!.q).toBe('Vereinigte Staaten: Welche Zeitzone gilt dort?');
    expect(country('US', 'fr')[1]!.q).toBe('États-Unis\u00a0: quel est le fuseau horaire\u00a0?');
    expect(country('BR', 'pt')[0]!.q).toBe('Brasil: qual cidade tem os dias mais longos?');
    expect(country('US', 'es')[1]!.a).toMatch(/^Las ciudades de esta página usan \d horarios distintos\. Nueva York, .* y \d+ más: hora estándar oriental, UTC−5; los relojes se adelantan una hora el 14 de marzo y se atrasan el 7 de noviembre de 2027\./);
    expect(country('US', 'pt')[1]!.a).toMatch(/Honolulu: Horário Padrão do Havaí e Ilhas Aleutas, UTC−10 o ano todo, sem horário de verão\./);
    expect(country('US', 'de')[0]!.a).toMatch(/^Von den \d+ Städten auf dieser Seite hat Anchorage 2027 den längsten Tag/);
    for (const l of LANGS) for (const code of ['US', 'BR', 'JP']) expect(text(country(code, l)), `${code} ${l}`).not.toMatch(ENGLISH);
  });

  it('Japan: one clock for many cities; a one-city country in the singular', () => {
    expect(country('JP', 'es')[1]!.a).toBe('Las 17 ciudades de esta página tienen la misma hora: hora estándar de Japón, UTC+9 todo el año, sin horario de verano.');
    expect(country('JP', 'fr')[1]!.a).toMatch(/^Les 17 villes de cette page ont la même heure\u00a0: /);
    const solo = COUNTRY_CODES.find((c) => citiesIn(c).length === 1)!;
    for (const l of LANGS) {
      const f = country(solo, l);
      expect(f).toHaveLength(1);
      expect(f[0]!.a).toMatch(/^(Hora de la ciudad de esta página|Horário da cidade desta página|Für die Stadt auf dieser Seite gilt|Heure de la ville de cette page)/);
      expect(text(f), l).not.toMatch(ENGLISH);
    }
  });

  it('every city in every language gets an answer with no English words', () => {
    for (const l of LANGS) {
      const bad: string[] = [];
      for (const code of COUNTRY_CODES)
        for (const c of citiesIn(code)) {
          // Proper names may hold English words (Benin City, America/New York): leave them out of the check.
          const t = text(cityFaq({ name: cityNameIn(c, l), lat: c.lat, lon: c.lon, tz: c.tz }, 2027, l))
            .split(cityNameIn(c, l))
            .join('')
            .split(c.tz.replace(/_/g, ' '))
            .join('');
          if (ENGLISH.test(t) || /undefined|NaN/.test(t)) bad.push(`${c.slug}: ${ENGLISH.exec(t)?.[0] ?? 'NaN'} in ${t.slice(Math.max(0, (ENGLISH.exec(t)?.index ?? 0) - 60), (ENGLISH.exec(t)?.index ?? 0) + 30)}`);
        }
      expect(bad, l).toEqual([]);
    }
  }, 300_000); // about 4,000 FAQs: well under a minute on a quiet machine, slower when tests run in parallel
});
