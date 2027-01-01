/**
 * Words the city and country FAQs share outside English: durations, dates, 24-hour times, "in <city>" with the
 * right preposition, time zone names and a zone's year of clock changes. English keeps its own code in
 * cityFaq.ts / countryFaq.ts / citySky.ts, so English answers do not change.
 */
import { clockChanges, offsetMinutes, type ClockChange } from '@esi/core/dst';
import { LOCALES, type Locale } from '../i18n/locales';
import { utcOffsetLabel } from './citySky';

export type FaqLocale = Exclude<Locale, 'en'>;

const intl = (l: FaqLocale) => LOCALES[l].intl;

const plurals = new Map<FaqLocale, Intl.PluralRules>();
/** True when n takes the singular form in this language (CLDR: 0 and 1 in French and Brazilian Portuguese). */
export function one(l: FaqLocale, n: number): boolean {
  let p = plurals.get(l);
  if (!p) plurals.set(l, (p = new Intl.PluralRules(intl(l))));
  return p.select(n) === 'one';
}

const UNITS: Record<FaqLocale, { h: [string, string]; m: [string, string]; and: string }> = {
  es: { h: ['hora', 'horas'], m: ['minuto', 'minutos'], and: 'y' },
  pt: { h: ['hora', 'horas'], m: ['minuto', 'minutos'], and: 'e' },
  de: { h: ['Stunde', 'Stunden'], m: ['Minute', 'Minuten'], and: 'und' },
  fr: { h: ['heure', 'heures'], m: ['minute', 'minutes'], and: 'et' },
};

/** "16 horas y 3 minutos", "9 Stunden und 1 Minute", "24 heures". */
export function hmIn(l: FaqLocale, min: number): string {
  const r = Math.round(min);
  const h = Math.floor(r / 60),
    m = r % 60;
  const u = UNITS[l];
  const hs = `${h} ${u.h[one(l, h) ? 0 : 1]}`;
  const ms = `${m} ${u.m[one(l, m) ? 0 : 1]}`;
  if (!m) return hs;
  if (!h) return ms;
  return `${hs} ${u.and} ${ms}`;
}

// Building an Intl formatter is slow; keep one per language, zone and kind.
const FMT = new Map<string, Intl.DateTimeFormat>();
const fmt = (l: FaqLocale, tz: string, kind: 'date' | 'year' | 'clock') => {
  const k = `${l}|${tz}|${kind}`;
  let f = FMT.get(k);
  if (!f)
    FMT.set(
      k,
      (f = new Intl.DateTimeFormat(
        intl(l),
        kind === 'clock'
          ? { timeZone: tz, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }
          : { timeZone: tz, month: 'long', day: 'numeric', ...(kind === 'year' ? { year: 'numeric' } : {}) },
      )),
    );
  return f;
};

/** "21 de junio", "21. Juni", "1er mars"; with the year when asked ("21 de junio de 2027"). */
export function dateIn(l: FaqLocale, tz: string, d: Date, withYear = false): string {
  const s = fmt(l, tz, withYear ? 'year' : 'date').format(d);
  return l === 'fr' ? s.replace(/^1 /, '1er ') : l === 'pt' ? s.replace(/^1 de /, '1º de ') : s;
}

/** "21:48", 24-hour, in the city's zone. */
export const clockIn = (l: FaqLocale, tz: string, d: Date) => fmt(l, tz, 'clock').format(d);

/** "a las 21:48" / "a la 01:05" (es), "às 21:48" / "à 01:05" (pt), "um 21:48 Uhr" (de), "à 21:48" (fr). */
export function atClock(l: FaqLocale, tz: string, d: Date): string {
  const t = clockIn(l, tz, d);
  const single = t.startsWith('01:');
  if (l === 'es') return `${single ? 'a la' : 'a las'} ${t}`;
  if (l === 'pt') return `${single ? 'à' : 'às'} ${t}`;
  if (l === 'de') return `um ${t} Uhr`;
  return `à ${t}`;
}

/** Portuguese city names said with an article: "no Rio de Janeiro", "na Cidade do Cabo". */
const PT_MASC = new Set(['Rio de Janeiro', 'Porto', 'Cairo']);

/** "en Madrid", "no Rio de Janeiro", "in Berlin", "au Caire", "à La Haye". */
export function inCity(l: FaqLocale, name: string): string {
  if (l === 'es') return `en ${name}`;
  if (l === 'de') return `in ${name}`;
  if (l === 'pt') return PT_MASC.has(name) ? `no ${name}` : /^Cidade /.test(name) ? `na ${name}` : `em ${name}`;
  if (/^Le /.test(name)) return `au ${name.slice(3)}`;
  if (/^Les /.test(name)) return `aux ${name.slice(4)}`;
  return `à ${name}`;
}

export const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** "Tokio, Yokohama y Osaka"; longer lists end "y 3 más" / "e mais 3" / "und 3 weitere" / "et 3 autres". */
export function someIn(l: FaqLocale, names: string[], max = 3): string {
  const list = (xs: string[]) => new Intl.ListFormat(intl(l), { style: 'long', type: 'conjunction' }).format(xs);
  if (names.length <= max) return list(names);
  const n = names.length - max;
  const rest = { es: `y ${n} más`, pt: `e mais ${n}`, de: `und ${n} weitere`, fr: `et ${n} ${one(l, n) ? 'autre' : 'autres'}` }[l];
  return `${names.slice(0, max).join(', ')} ${rest}`;
}

/** The zone's standard time in this language ("hora estándar de Europa central"); null if the browser has none. */
export function zoneNameIn(l: FaqLocale, tz: string, year: number): string | null {
  const jan = new Date(Date.UTC(year, 0, 15)),
    jul = new Date(Date.UTC(year, 6, 15));
  const at = offsetMinutes(tz, jan) <= offsetMinutes(tz, jul) ? jan : jul;
  try {
    const n = new Intl.DateTimeFormat(intl(l), { timeZone: tz, timeZoneName: 'long' })
      .formatToParts(at)
      .find((p) => p.type === 'timeZoneName')?.value;
    // Spanish and French write zone names in lower case ("hora estándar de Acre" comes with a capital).
    if (n && !/^(GMT|UTC)[+−-]/.test(n)) return l === 'es' || l === 'fr' ? n.charAt(0).toLowerCase() + n.slice(1) : n;
  } catch {
    /* fall through */
  }
  return null;
}

/**
 * A zone's clocks in a year, the same facts as zoneYearWords in English: "UTC+9 todo el año, sin horario de
 * verano" or "UTC+1; los relojes se adelantan una hora el 28 de marzo y se atrasan el 31 de octubre de 2027".
 */
export function zoneYearWordsIn(l: FaqLocale, tz: string, year: number): string {
  const changes = clockChanges(tz, year);
  if (!changes.length) {
    const off = utcOffsetLabel(offsetMinutes(tz, new Date(Date.UTC(year, 0, 15))));
    return {
      es: `${off} todo el año, sin horario de verano`,
      pt: `${off} o ano todo, sem horário de verão`,
      de: `${off} das ganze Jahr, ohne Sommerzeit`,
      fr: `${off} toute l’année, sans heure d’été`,
    }[l];
  }
  const std = utcOffsetLabel(Math.min(...changes.flatMap((c) => [c.from, c.to])));
  const amount = (c: ClockChange) => {
    const h = Math.abs(c.to - c.from) / 60;
    const n = String(h).replace('.', ',');
    if (l === 'es') return h === 1 ? 'una hora' : h === 0.5 ? 'media hora' : `${n} horas`;
    if (l === 'pt') return h === 1 ? 'uma hora' : h === 0.5 ? 'meia hora' : `${n} horas`;
    if (l === 'de') return h === 1 ? 'eine Stunde' : h === 0.5 ? 'eine halbe Stunde' : `${n} Stunden`;
    return h === 1 ? 'd’une heure' : h === 0.5 ? 'd’une demi-heure' : `de ${n} heures`;
  };
  // The amount is said once when every change is the same size, as in English.
  const same = changes.every((c) => amount(c) === amount(changes[0]!));
  const parts = changes.map((c, i) => {
    const amt = i === 0 || !same ? ` ${amount(c)}` : '';
    const d = dateIn(l, tz, c.at, i === changes.length - 1);
    const fwd = c.direction === 'forward';
    if (l === 'es') return `se ${fwd ? 'adelantan' : 'atrasan'}${amt} el ${d}`;
    if (l === 'pt') return `${fwd ? 'adiantam' : 'atrasam'}${amt} em ${d}`;
    if (l === 'de') return `am ${d}${amt} ${fwd ? 'vorgestellt' : 'zurückgestellt'}`;
    return i === 0 ? `on ${fwd ? 'avance' : 'recule'} les horloges${amt} le ${d}` : `on les ${fwd ? 'avance' : 'recule'}${amt} le ${d}`;
  });
  const joined = new Intl.ListFormat(intl(l), { style: 'long', type: 'conjunction' }).format(parts);
  return {
    es: `${std}; los relojes ${joined}`,
    pt: `${std}; os relógios ${joined}`,
    de: `${std}; die Uhren werden ${joined}`,
    fr: `${std}\u00a0; ${joined}`,
  }[l];
}

export const MONTH = {
  june: { es: 'junio', pt: 'junho', de: 'Juni', fr: 'juin' } as Record<FaqLocale, string>,
  december: { es: 'diciembre', pt: 'dezembro', de: 'Dezember', fr: 'décembre' } as Record<FaqLocale, string>,
};

/** "solsticio de junio", "solstício de dezembro", "Sonnenwende im Juni", "solstice de juin". */
export function solstice(l: FaqLocale, june: boolean): string {
  const m = (june ? MONTH.june : MONTH.december)[l];
  return { es: `solsticio de ${m}`, pt: `solstício de ${m}`, de: `Sonnenwende im ${m}`, fr: `solstice de ${m}` }[l];
}
