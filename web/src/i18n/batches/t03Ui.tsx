/** Small shared pieces for the pages translated in batch t03: the FAQ on translated pages and a translated error box. */
import { Fragment, type ReactNode } from 'react';
import { Clock, RefreshCw } from 'lucide-react';
import { DataFreshness } from '../../components/DataFreshness';
import { useNow } from '../../hooks/useNow';
import { richText } from '../../components/PageFaq';
import { ErrorState } from '../../components/States';
import type { Faq } from '../../lib/faqs';
import { LOCALES, type Locale } from '../locales';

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

const FRESH: Record<Exclude<Locale, 'en'>, { updated: (rel: string) => string; justNow: string; source: string; refresh: string; refreshing: string; stale: (age: string) => string }> = {
  es: {
    updated: (r) => `Actualizado ${r}`,
    justNow: 'Actualizado hace un momento',
    source: 'Fuente',
    refresh: 'Actualizar',
    refreshing: 'Actualizando',
    stale: (a) => `Nuestra copia tiene ${a}, más de lo previsto; puede que la fuente tenga datos más nuevos`,
  },
  pt: {
    updated: (r) => `Atualizado ${r}`,
    justNow: 'Atualizado agora mesmo',
    source: 'Fonte',
    refresh: 'Atualizar',
    refreshing: 'Atualizando',
    stale: (a) => `Nossa cópia tem ${a}, mais do que o previsto; a fonte pode ter dados mais novos`,
  },
  de: {
    updated: (r) => `Aktualisiert ${r}`,
    justNow: 'Gerade aktualisiert',
    source: 'Quelle',
    refresh: 'Aktualisieren',
    refreshing: 'Wird aktualisiert',
    stale: (a) => `Unsere Kopie ist ${a} alt, älter als geplant; die Quelle hat vielleicht neuere Daten`,
  },
  fr: {
    updated: (r) => `Mis à jour ${r}`,
    justNow: 'Mis à jour à l’instant',
    source: 'Source',
    refresh: 'Actualiser',
    refreshing: 'Actualisation',
    stale: (a) => `Notre copie date de ${a}, plus que prévu ; la source a peut-être des données plus récentes`,
  },
};

/** DataFreshness in the page's language, for data our servers copy on a schedule. */
export function LocalFreshness({
  locale,
  fetchedAt,
  sourceName,
  copyStaleAfterMinutes,
  refreshing,
  onRefresh,
}: {
  locale: Locale;
  fetchedAt: string;
  sourceName: string;
  copyStaleAfterMinutes?: number;
  refreshing?: boolean;
  onRefresh?: () => void;
}) {
  const nowMs = useNow();
  if (locale === 'en')
    return (
      <DataFreshness
        fetchedAt={fetchedAt}
        generatedAt={null}
        sourceName={sourceName}
        copyStaleAfterMinutes={copyStaleAfterMinutes}
        refreshing={refreshing}
        onRefresh={onRefresh}
      />
    );
  const w = FRESH[locale];
  const intl = LOCALES[locale].intl;
  const mins = Math.max(0, Math.round((nowMs - Date.parse(fetchedAt)) / 60_000));
  const rtf = new Intl.RelativeTimeFormat(intl, { numeric: 'auto' });
  const rel = mins < 120 ? rtf.format(-mins, 'minute') : mins < 2880 ? rtf.format(-Math.round(mins / 60), 'hour') : rtf.format(-Math.round(mins / 1440), 'day');
  const unit = (n: number, u: 'minute' | 'hour' | 'day') => new Intl.NumberFormat(intl, { style: 'unit', unit: u, unitDisplay: 'long' }).format(n);
  const age = mins < 120 ? unit(mins, 'minute') : mins < 2880 ? unit(Math.round(mins / 60), 'hour') : unit(Math.round(mins / 1440), 'day');
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted" aria-live="polite">
      <span className="inline-flex items-center gap-1.5">
        <Clock className="h-4 w-4" aria-hidden="true" />
        {mins < 1 ? w.justNow : w.updated(rel)}
      </span>
      <span>
        {w.source}: {sourceName}
      </span>
      {copyStaleAfterMinutes !== undefined && mins > copyStaleAfterMinutes && (
        <span className="rounded-md border border-warn px-2 py-0.5 text-warn">{w.stale(age)}</span>
      )}
      {onRefresh && (
        <button
          type="button"
          onClick={onRefresh}
          disabled={refreshing}
          className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface-2 px-2.5 py-1 text-sm text-text hover:border-accent disabled:opacity-60"
        >
          <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} aria-hidden="true" />
          {refreshing ? w.refreshing : w.refresh}
        </button>
      )}
    </div>
  );
}
