import { Fragment, type ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { localeOfPath } from '../i18n/locales';

/** FAQ heading in the page's language (translated pages have their own FAQ entries). */
const FAQ_HEADING = { en: 'Questions people ask', es: 'Preguntas frecuentes', pt: 'Perguntas frequentes', de: 'Häufige Fragen', fr: 'Questions fréquentes' };
import { faqFor, type Faq } from '../lib/faqs';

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
  return <FaqSection items={faqFor(path)} />;
}

/** The same section for questions a page works out itself (constellations, cities). */
export function FaqSection({ items }: { items: Faq[] }) {
  const locale = localeOfPath(useLocation().pathname);
  if (!items.length) return null;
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
