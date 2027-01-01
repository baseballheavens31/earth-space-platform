/**
 * Build-time render (scripts/prerender.mjs, entry-server.tsx) versus the browser.
 *
 * Search engines read the prerendered HTML first, so pages that work things out for a place (Moon, Sun, sky,
 * city times) prerender the real answer for the default place, New York, in New York's own time zone: the same
 * place and zone the place line names ("Times are in EST"). The site is rebuilt every day (daily-rebuild.yml),
 * so that answer is at most a day old, and the place line says which place and date it is for. In the browser
 * the page renders again for the visitor's place and the current time (main.tsx uses createRoot, not
 * hydration, so the two renders need not match).
 */
import { useEffect, useState } from 'react';
import { PLACES, type Place } from './places';
import { LOCALES, type Locale } from '../i18n/locales';

let active = false;

/** True only while entry-server renders a page to HTML. */
export function isPrerender(): boolean {
  return active;
}

/** Runs a synchronous render with isPrerender() true (entry-server.tsx). */
export function prerendering<T>(fn: () => T): T {
  const was = active;
  active = true;
  try {
    return fn();
  } finally {
    active = was;
  }
}

/** The place prerendered pages are worked out for when the address names none: New York. */
export const PRERENDER_PLACE: Place = PLACES.find((p) => p.id === 'new-york') ?? PLACES[0]!;

/**
 * False on the browser's first render, true once the page has mounted; always true while prerendering.
 * Pages that need the visitor's place or clock compute only when this is true.
 */
export function useReady(): boolean {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return mounted || active;
}

/** "January 1, 2027" (en), "1 de enero de 2027" (es), "1er janvier 2027" (fr): the date at `at` in zone `tz`. */
export function longDateIn(locale: Locale, at: Date, tz: string | null): string {
  const s = new Intl.DateTimeFormat(locale === 'en' ? 'en-US' : LOCALES[locale].intl, {
    timeZone: tz ?? 'UTC',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(at);
  return locale === 'fr' ? s.replace(/^1 /, '1er ') : s;
}
