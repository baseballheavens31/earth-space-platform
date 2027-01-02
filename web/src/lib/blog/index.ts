/** The blog: plain-language explainers at /blog/<slug>, each answering one question and linking into the live tools. */
import type { RouteMeta } from '../routeMeta';
import { MOON_POSTS } from './postsMoon';
import { SPACE_POSTS } from './postsSpace';
import type { BlogPost } from './types';
import { WEATHER_POSTS } from './postsWeather';

export type { BlogPost } from './types';

export const BLOG_PATH = '/blog';

/** Newest first, then by topic order as written. */
export const POSTS: BlogPost[] = [...WEATHER_POSTS, ...MOON_POSTS, ...SPACE_POSTS].sort((a, b) => b.published.localeCompare(a.published));

const BY_SLUG = new Map(POSTS.map((p) => [p.slug, p]));
export const postBySlug = (slug: string): BlogPost | undefined => BY_SLUG.get(slug);
export const postPath = (p: BlogPost): string => `${BLOG_PATH}/${p.slug}`;

export const BLOG_INDEX_META: RouteMeta = {
  path: BLOG_PATH,
  title: 'Sky and weather explained: the Planetary Now blog',
  description:
    'Plain-language answers to the questions people ask about the Moon, planets, meteors and winter weather, each checked against NASA, NOAA and the IAU.',
};

/** Prerendered routes: the blog index and one page per post (English only). */
export function blogRoutes(): RouteMeta[] {
  return [
    BLOG_INDEX_META,
    ...POSTS.map((p) => ({ path: postPath(p), title: p.title, description: p.description, article: { published: p.published, modified: p.checked } })),
  ];
}

/** Each post's questions, for the FAQ section that every page ends with. */
export const BLOG_FAQS: Record<string, { q: string; a: string }[]> = Object.fromEntries(POSTS.map((p) => [postPath(p), p.faq]));
BLOG_FAQS[BLOG_PATH] = [
  {
    q: 'Where do the facts on this blog come from?',
    a: 'From NASA, NOAA and the National Weather Service, the International Astronomical Union and other scientific bodies. Every post lists its sources and the date its facts were last checked.',
  },
  {
    q: 'How is the blog different from the rest of the site?',
    a: 'The tools show live data for your place, such as [tonight’s Moon phase](/moon-phase-today). The blog explains the ideas behind them in plain language and links to the tool that answers the next question.',
  },
];

/** Extra words for site search, per path. */
export const BLOG_ALSO: Record<string, string[]> = Object.fromEntries([
  [BLOG_PATH, ['blog', 'articles', 'explainers', 'guides']],
  ...POSTS.map((p) => [postPath(p), p.also]),
]);
