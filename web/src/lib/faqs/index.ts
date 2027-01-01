/** Questions people search for, per page (English pages; keyed by path). Answers must stay true without a date: no counts that change. */
export interface Faq {
  q: string;
  a: string;
}
import { EARTH } from './earth';
import { SKY } from './sky';
import { SPACE } from './space';
import { WEATHER } from './weather';
import { TOOLS } from './tools';
// translation batches
import { T08_FAQS } from '../../i18n/batches/t08Faqs';

export const FAQS: Record<string, Faq[]> = { ...EARTH, ...SKY, ...SPACE, ...WEATHER, ...TOOLS,
  // translation batches
  ...T08_FAQS,
};

export function faqFor(path: string): Faq[] {
  return FAQS[path] ?? [];
}
