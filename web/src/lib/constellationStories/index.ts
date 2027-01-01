/**
 * "The story behind the name" for constellation pages, by slug (andromeda, canis-major). a.ts holds the first 44
 * in alphabetical order of the Latin name (Andromeda to Indus), b.ts the other 44 (Lacerta to Vulpecula).
 */
import type { Locale } from '../../i18n/locales';
import { STORIES_A } from './a';
import { STORIES_B } from './b';
import type { ConstellationStory } from './types';

export type { ConstellationStory } from './types';

export const CONSTELLATION_STORIES: Record<string, ConstellationStory> = { ...STORIES_A, ...STORIES_B };

/** The story in one language, or null if that constellation has none yet. */
export const constellationStory = (slug: string, locale: Locale): string | null => CONSTELLATION_STORIES[slug]?.[locale] ?? null;

/** The story's first sentence ("Orion is named after a giant hunter of Greek myth…"), for answers about the name. */
export const storyLead = (slug: string, locale: Locale): string => {
  const s = constellationStory(slug, locale);
  if (!s) return '';
  const m = /^.+?[.!?](?=\s|$)/.exec(s);
  return m ? `${m[0]} ` : '';
};
