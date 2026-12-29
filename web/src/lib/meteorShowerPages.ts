/**
 * One page per major meteor shower (/meteor-showers/perseids and translations), titled with the year of
 * its next peak. No React here, so the build scripts can import it.
 */
import { METEOR_SHOWERS, upcomingShowerPeaks, type MeteorShower } from '@esi/core/meteors';
import { METEOR_SHOWER_MESSAGES } from '../i18n/messages/meteorShower';
import { showerName } from '../i18n/messages/meteors';
import type { Locale } from '../i18n/locales';
import { TWINS } from '../i18n/twins';
import type { RouteMeta } from './routeMeta';

/** "Southern Delta Aquariids" → "southern-delta-aquariids"; the same in every language. */
export const showerSlug = (s: MeteorShower) => s.name.toLowerCase().replace(/\s+/g, '-');
export const showerBySlug = (slug: string) => METEOR_SHOWERS.find((s) => showerSlug(s) === slug);
export const SHOWER_SLUG_RE = new RegExp(`^(${METEOR_SHOWERS.map(showerSlug).join('|')})$`);

/** Constellation each radiant sits in, as the slug of its constellation page. */
export const RADIANT_CONSTELLATION: Record<string, string> = {
  QUA: 'bootes',
  LYR: 'lyra',
  ETA: 'aquarius',
  SDA: 'aquarius',
  PER: 'perseus',
  DRA: 'draco',
  ORI: 'orion',
  LEO: 'leo',
  GEM: 'gemini',
  URS: 'ursa-minor',
};

export const meteorBase = (l: Locale) => TWINS.find((t) => t.en === '/meteor-showers')![l]!;

/** The next peak of one shower after `from`. */
export const nextPeak = (s: MeteorShower, from: Date) => upcomingShowerPeaks(from).find((p) => p.shower.code === s.code)!;

export function meteorShowerRoutes(from = new Date(), locale: Locale = 'en'): RouteMeta[] {
  const m = METEOR_SHOWER_MESSAGES[locale];
  const day = new Date(from.toISOString().slice(0, 10) + 'T00:00:00Z');
  return METEOR_SHOWERS.map((s) => {
    const year = nextPeak(s, day).peak.getUTCFullYear();
    const name = showerName(s.name, locale);
    return {
      path: `${meteorBase(locale)}/${showerSlug(s)}`,
      title: m.metaTitle(name, year),
      description: m.description(name, year, s.zhr),
      ...(locale === 'en' ? {} : { lang: locale }),
    } as RouteMeta;
  });
}
