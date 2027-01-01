import { richText } from '../../components/PageFaq';
import type { Faq } from '../../lib/faqs';

/**
 * The FAQ section of a translated page in batch t07 (English pages get theirs from the shared table by address).
 * Same markup as the English section, with the heading in the page's language. Answers use site links only.
 */
export function T07Faq({ heading, items }: { heading: string; items: Faq[] }) {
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
            <p key={i} className="mt-2">
              {richText(para)}
            </p>
          ))}
        </div>
      ))}
    </section>
  );
}
