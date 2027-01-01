import { Fragment, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { faqFor, type Faq } from '../lib/faqs';
import { localeOfPath, type Locale } from '../i18n/locales';

/** Heading of the questions section in each language (translated pages carry their own questions). */
const FAQ_HEADING: Record<Locale, string> = {
  en: 'Questions people ask',
  es: 'Preguntas frecuentes',
  pt: 'Perguntas frequentes',
  de: 'Häufige Fragen',
  fr: 'Questions fréquentes',
};

/** "[text](/path)" becomes a site link, "[text](https://…)" an outside link; everything else is plain text. */
export function richText(s: string): ReactNode[] {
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
          <span className="sr-only"> (opens in a new tab)</span>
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
  return <FaqSection items={faqFor(path)} heading={FAQ_HEADING[localeOfPath(path)]} />;
}

/** The same section for questions a page works out itself (constellations, cities). */
export function FaqSection({ items, heading = FAQ_HEADING.en }: { items: Faq[]; heading?: string }) {
  if (!items.length) return null;
  return (
    <section aria-labelledby="page-faq-heading" className="mt-16 max-w-prose" id="faq">
      <h2 id="page-faq-heading" className="text-3xl">
        {heading}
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
