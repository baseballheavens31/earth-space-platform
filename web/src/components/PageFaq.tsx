import { Fragment, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { faqFor, type Faq } from '../lib/faqs';
import { useLocale } from '../i18n/useLocale';
import { localeOfPath, type Locale } from '../i18n/locales';

/** The FAQ heading and the outside-link note in each language. */
const WORDS: Record<Locale, { heading: string; newTab: string }> = {
  en: { heading: 'Questions people ask', newTab: '(opens in a new tab)' },
  es: { heading: 'Preguntas frecuentes', newTab: '(se abre en una pestaña nueva)' },
  pt: { heading: 'Perguntas frequentes', newTab: '(abre em uma nova aba)' },
  de: { heading: 'Häufige Fragen', newTab: '(öffnet in einem neuen Tab)' },
  fr: { heading: 'Questions fréquentes', newTab: '(s’ouvre dans un nouvel onglet)' },
};

/** "[text](/path)" becomes a site link, "[text](https://…)" an outside link; everything else is plain text. */
export function richText(s: string, locale: Locale = 'en'): ReactNode[] {
  const out: ReactNode[] = [];
  const re = /\[([^\]]+)\]\(([^)\s]+)\)/g;
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(s))) {
    if (m.index > last) out.push(s.slice(last, m.index));
    const [, text, href] = m;
    out.push(
      href!.startsWith('/') ? (
        <Link key={m.index} to={href!}>
          {text}
        </Link>
      ) : (
        <a key={m.index} href={href} target="_blank" rel="noreferrer">
          {text}
          <span className="sr-only"> {WORDS[locale].newTab}</span>
        </a>
      ),
    );
    last = m.index + m[0].length;
  }
  if (last < s.length) out.push(s.slice(last));
  return out;
}

/** The questions people search for about this page's subject, answered plainly. Shown at the end of the page. */
export function PageFaq({ path }: { path: string }) {
  const locale = localeOfPath(path);
  return <FaqSection items={faqFor(path)} locale={locale} />;
}

/** The same section for questions a page works out itself (constellations, cities). */
export function FaqSection({ items, locale: forced }: { items: Faq[]; locale?: Locale }) {
  const here = useLocale();
  const locale = forced ?? here;
  if (!items.length) return null;
  return (
    <section aria-labelledby="page-faq-heading" className="mt-16 max-w-prose" id="faq">
      <h2 id="page-faq-heading" className="text-3xl">
        {WORDS[locale].heading}
      </h2>
      {items.map(({ q, a }) => (
        <div key={q} className="mt-6 border-t border-border pt-4">
          <h3 className="font-display text-xl">{q}</h3>
          {a.split('\n\n').map((para, i) => (
            <Fragment key={i}>
              <p className="mt-2">{richText(para, locale)}</p>
            </Fragment>
          ))}
        </div>
      ))}
    </section>
  );
}
