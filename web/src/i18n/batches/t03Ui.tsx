/** Small shared pieces for the pages translated in batch t03: the FAQ on translated pages and a translated error box. */
import { Fragment, type ReactNode } from 'react';
import { RefreshCw } from 'lucide-react';
import { richText } from '../../components/PageFaq';
import { ErrorState } from '../../components/States';
import type { Faq } from '../../lib/faqs';
import type { Locale } from '../locales';

const RETRY: Record<Locale, string> = {
  en: 'Try again',
  es: 'Reintentar',
  pt: 'Tentar de novo',
  de: 'Erneut versuchen',
  fr: 'Réessayer',
};

/**
 * The page's FAQ in its own language. English pages get theirs from the layout (keyed by address),
 * so this renders only on translated pages.
 */
export function LocalFaq({ locale, heading, items }: { locale: Locale; heading: string; items: Faq[] }) {
  if (locale === 'en' || !items.length) return null;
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

/** ErrorState with its retry button in the page's language. */
export function LocalError({
  locale,
  title,
  message,
  onRetry,
  children,
}: {
  locale: Locale;
  title: string;
  message: string;
  onRetry?: () => void;
  children?: ReactNode;
}) {
  if (locale === 'en')
    return (
      <ErrorState title={title} message={message} onRetry={onRetry}>
        {children}
      </ErrorState>
    );
  return (
    <ErrorState title={title} message={message}>
      {children}
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-3 inline-flex items-center gap-2 rounded-lg border border-border bg-surface-2 px-3 py-2 text-sm font-medium hover:border-accent"
        >
          <RefreshCw className="h-4 w-4" aria-hidden="true" />
          {RETRY[locale]}
        </button>
      )}
    </ErrorState>
  );
}

/** Text with "[label](/path)" links, as in the FAQ answers. */
export const Rich = ({ text }: { text: string }) => <>{richText(text)}</>;

/** "Up to…" from "up to…". */
export const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** A percentage with fixed decimals in the page's language ("0.4%", "0,4 %"). */
export const pctFmt = (intl: string, fraction: number, digits = 0) =>
  new Intl.NumberFormat(intl, { style: 'percent', minimumFractionDigits: digits, maximumFractionDigits: digits }).format(fraction);
