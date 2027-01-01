import type { Locale } from '../../i18n/locales';

/** One constellation's "story behind the name", written separately for each language (60–120 words each). */
export type ConstellationStory = Record<Locale, string>;
