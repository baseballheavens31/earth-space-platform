import { useEffect } from 'react';

/** Spanish pages: their English twins (used for hreflang and the language switch). */
export const ES_PAIRS: Record<string, string> = {
  '/es': '/',
  '/es/terremotos': '/earthquakes',
  '/es/luna': '/full-moons',
  '/es/eclipses': '/eclipses',
  '/es/huracanes': '/hurricanes',
};
export const EN_TO_ES: Record<string, string> = Object.fromEntries(Object.entries(ES_PAIRS).map(([es, en]) => [en, es]));

/** Mark the document as Spanish while a Spanish page is shown. */
export function useSpanish(): void {
  useEffect(() => {
    const el = document.documentElement;
    el.lang = 'es';
    // The rest of the site is English, whatever the page this visit started on.
    return () => {
      el.lang = 'en';
    };
  }, []);
}

const DIRS: Record<string, string> = { N: 'N', S: 'S', E: 'E', W: 'O' };
/** "12 km SSW of Ojai, CA" → "a 12 km al SSO de Ojai, CA". Other place names are left as USGS gives them. */
export function placeEs(place: string | null): string {
  if (!place) return 'Lugar sin nombre';
  const m = /^(\d+(?:\.\d+)?) km ([NSEW]{1,3}) of (.+)$/.exec(place);
  if (!m) return place;
  return `a ${m[1]} km al ${m[2]!.replace(/[NSEW]/g, (c) => DIRS[c]!)} de ${m[3]}`;
}

export const dateEs = (d: Date, opts: Intl.DateTimeFormatOptions, tz?: string) =>
  new Intl.DateTimeFormat('es', { timeZone: tz, ...opts }).format(d);

const PHASES: Record<string, string> = {
  'New Moon': 'Luna nueva',
  'Waxing crescent': 'Luna creciente',
  'First quarter': 'Cuarto creciente',
  'Waxing gibbous': 'Gibosa creciente',
  'Full Moon': 'Luna llena',
  'Waning gibbous': 'Gibosa menguante',
  'Last quarter': 'Cuarto menguante',
  'Waning crescent': 'Luna menguante',
};
export const phaseEs = (name: string) => PHASES[name] ?? name;
