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
import { T12_FAQS } from '../../i18n/batches/t12';
import { T09_FAQS } from '../../i18n/batches/t09Faqs';
import { T10_FAQS } from '../../i18n/batches/t10';

export const FAQS: Record<string, Faq[]> = {
  ...EARTH,
  ...SKY,
  ...SPACE,
  ...WEATHER,
  ...TOOLS,
  // translation batches
  ...T12_FAQS,
  ...T09_FAQS,
  ...T10_FAQS,
// translation batches
import { T08_FAQS } from '../../i18n/batches/t08Faqs';
export const FAQS: Record<string, Faq[]> = { ...EARTH, ...SKY, ...SPACE, ...WEATHER, ...TOOLS,
  ...T08_FAQS,
};

export function faqFor(path: string): Faq[] {
  return FAQS[path] ?? [];
}
