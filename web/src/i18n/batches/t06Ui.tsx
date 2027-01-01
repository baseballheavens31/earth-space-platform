/** Small shared pieces for batch t06's translated pages: breadcrumbs, links in message text, the FAQ in the page's language. */
import { Fragment, type ReactNode } from 'react';
import type { Crumb } from '../../components/Breadcrumbs';
import { richText } from '../../components/PageFaq';
import type { Faq } from '../../lib/faqs';
import { LOCALES, type Locale } from '../locales';
import { COMMON_MESSAGES } from '../messages/common';

/** Breadcrumbs: the English trail as it was; translated pages go home (in their language), then the page. */
export function t06Crumbs(locale: Locale, en: Crumb[], crumb: string, middle?: Crumb | null): Crumb[] {
  if (locale === 'en') return en;
  const home = { label: Object.values(COMMON_MESSAGES[locale].chrome.nav)[0]!, to: LOCALES[locale].prefix };
  return middle ? [home, middle, { label: crumb }] : [home, { label: crumb }];
}

/** A paragraph of message text where "[words](/path)" becomes a link. */
export const Rich = ({ text }: { text: string }): ReactNode => <>{richText(text)}</>;

const FAQ_HEADING: Record<Exclude<Locale, 'en'>, string> = {
  es: 'Preguntas frecuentes',
  pt: 'Perguntas frequentes',
  de: 'Häufige Fragen',
  fr: 'Questions fréquentes',
};

/** The page's questions in its language (the layout shows the English ones on English pages). */
export function T06Faq({ locale, items }: { locale: Locale; items: Faq[] }) {
  if (locale === 'en' || !items.length) return null;
  return (
    <section aria-labelledby="page-faq-heading" className="mt-16 max-w-prose" id="faq">
      <h2 id="page-faq-heading" className="text-3xl">
        {FAQ_HEADING[locale]}
      </h2>
      {items.map(({ q, a }) => (
        <div key={q} className="mt-6 border-t border-border pt-4">
          <h3 className="font-display text-xl">{q}</h3>
          {a.split('\n\n').map((para, i) => (
            <Fragment key={i}>
              <p className="mt-2">{richText(para)}</p>
            </Fragment>
          ))}
        </div>
      ))}
    </section>
  );
}
