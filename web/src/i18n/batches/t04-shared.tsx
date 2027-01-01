/**
 * Small pieces the batch t04 pages share on their translated versions: the FAQ with a heading in the page's
 * language, the data-source line that replaces DataFreshness, an error box with a translated retry button,
 * and links that go to a translated twin when there is one.
 */
import { Fragment, type ReactNode } from 'react';
import { RefreshCw } from 'lucide-react';
import { richText } from '../../components/PageFaq';
import { ErrorState } from '../../components/States';
import type { Faq } from '../../lib/faqs';
import type { Locale } from '../locales';
import { twinFor } from '../twins';

/** Words every t04 page needs on its translated versions. */
export interface T04Words {
  faqHeading: string;
  tryAgain: string;
  retryLater: string;
  updated: (when: string) => string;
  source: (name: string) => string;
  inEnglish: string;
}

export const T04_WORDS: Record<Locale, T04Words> = {
  en: {
    faqHeading: 'Questions people ask',
    tryAgain: 'Try again',
    retryLater: 'Try again in a few minutes.',
    updated: (w) => `Updated ${w}`,
    source: (n) => `Source: ${n}`,
    inEnglish: '',
  },
  es: {
    faqHeading: 'Preguntas frecuentes',
    tryAgain: 'Reintentar',
    retryLater: 'Vuelve a intentarlo dentro de unos minutos.',
    updated: (w) => `Actualizado el ${w}`,
    source: (n) => `Fuente: ${n}`,
    inEnglish: ' (en inglés)',
  },
  pt: {
    faqHeading: 'Perguntas frequentes',
    tryAgain: 'Tentar de novo',
    retryLater: 'Tente de novo daqui a alguns minutos.',
    updated: (w) => `Atualizado em ${w}`,
    source: (n) => `Fonte: ${n}`,
    inEnglish: ' (em inglês)',
  },
  de: {
    faqHeading: 'Häufige Fragen',
    tryAgain: 'Erneut versuchen',
    retryLater: 'Bitte versuchen Sie es in ein paar Minuten noch einmal.',
    updated: (w) => `Aktualisiert am ${w}`,
    source: (n) => `Quelle: ${n}`,
    inEnglish: ' (auf Englisch)',
  },
  fr: {
    faqHeading: 'Questions fréquentes',
    tryAgain: 'Réessayer',
    retryLater: 'Réessayez dans quelques minutes.',
    updated: (w) => `Mis à jour le ${w}`,
    source: (n) => `Source : ${n}`,
    inEnglish: ' (en anglais)',
  },
};

/** The page in this language when it has been translated, otherwise the English page. */
export const pathIn = (enPath: string, locale: Locale): string => (locale === 'en' ? enPath : (twinFor(enPath, locale) ?? enPath));

/**
 * "[text](/english-path)" links in a translated string point at the translated twin, or keep the English page
 * and say so after the link text.
 */
export function localizeLinks(s: string, locale: Locale): string {
  if (locale === 'en') return s;
  return s.replace(/\[([^\]]+)\]\((\/[^)\s]*)\)/g, (_, text: string, href: string) => {
    const twin = twinFor(href, locale);
    return twin ? `[${text}](${twin})` : `[${text}${T04_WORDS[locale].inEnglish}](${href})`;
  });
}

/** A paragraph whose "[text](/path)" parts become links (to the twin page when there is one). */
export function Rich({ text, locale }: { text: string; locale: Locale }): ReactNode {
  return (
    <>
      {localizeLinks(text, locale)
        .split('\n\n')
        .map((p, i) => (
          <Fragment key={i}>{richText(p)}</Fragment>
        ))}
    </>
  );
}

/** The FAQ on a translated page (the English page keeps the shared one from the layout). */
export function LocalFaq({ locale, items }: { locale: Locale; items: Faq[] }) {
  if (locale === 'en' || !items.length) return null;
  return (
    <section aria-labelledby="page-faq-heading" className="mt-16 max-w-prose" id="faq">
      <h2 id="page-faq-heading" className="text-3xl">
        {T04_WORDS[locale].faqHeading}
      </h2>
      {items.map(({ q, a }) => (
        <div key={q} className="mt-6 border-t border-border pt-4">
          <h3 className="font-display text-xl">{q}</h3>
          {localizeLinks(a, locale)
            .split('\n\n')
            .map((para, i) => (
              <p key={i} className="mt-2">
                {richText(para)}
              </p>
            ))}
        </div>
      ))}
    </section>
  );
}

/** "Updated 31 Dec · Source: NASA" on translated pages, where DataFreshness (English only) is not used. */
export function SourceLine({ locale, fetchedAt, sourceName, day }: { locale: Locale; fetchedAt: string; sourceName: string; day: (d: Date) => string }) {
  const w = T04_WORDS[locale];
  return (
    <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted">
      <span>{w.updated(day(new Date(fetchedAt)))}</span>
      <span>{w.source(sourceName)}</span>
    </p>
  );
}

/** ErrorState with its retry button in the page's language. English keeps the shared button and message. */
export function LocalError({ locale, title, message, onRetry }: { locale: Locale; title: string; message: string; onRetry: () => void }) {
  if (locale === 'en') return <ErrorState title={title} message={message} onRetry={onRetry} />;
  const w = T04_WORDS[locale];
  return (
    <ErrorState title={title} message={w.retryLater}>
      <button
        type="button"
        onClick={onRetry}
        className="mt-3 inline-flex items-center gap-2 rounded-lg border border-border bg-surface-2 px-3 py-2 text-sm font-medium hover:border-accent"
      >
        <RefreshCw className="h-4 w-4" aria-hidden="true" />
        {w.tryAgain}
      </button>
    </ErrorState>
  );
}
