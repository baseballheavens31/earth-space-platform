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
import { T14_FAQS } from '../../i18n/batches/t14';
import { T13_FAQS } from '../../i18n/batches/t13';
import { T12_FAQS } from '../../i18n/batches/t12';
import { T09_FAQS } from '../../i18n/batches/t09Faqs';
import { T10_FAQS } from '../../i18n/batches/t10';
import { T08_FAQS } from '../../i18n/batches/t08Faqs';
import { T01_FAQS } from '../../i18n/batches/t01Faqs';
import { BLOG_FAQS } from '../blog';

export const FAQS: Record<string, Faq[]> = {
  ...EARTH,
  ...SKY,
  ...SPACE,
  ...WEATHER,
  ...TOOLS,
  // translation batches
  ...T14_FAQS,
  ...T13_FAQS,
  ...T12_FAQS,
  ...T09_FAQS,
  ...T10_FAQS,
  ...T08_FAQS,
  ...T01_FAQS,
  ...BLOG_FAQS,
};

export function faqFor(path: string): Faq[] {
  return FAQS[path] ?? [];
}
