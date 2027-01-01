/** Small pieces for the pages translated in batch t10: localized error retry, data freshness line and links to twins. */
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Clock, RefreshCw } from 'lucide-react';
import { DataFreshness } from '../../components/DataFreshness';
import { ErrorState } from '../../components/States';
import { useNow } from '../../hooks/useNow';
import type { Locale } from '../locales';
import { twinFor } from '../twins';
import { ageIn, agoIn, IN_ENGLISH, UI } from '../messages/t10Shared';

/** ErrorState with its retry button in the page's language (English keeps the shared component as it is). */
export function LocalError({ locale, title, message, onRetry }: { locale: Locale; title: string; message: string; onRetry?: () => void }) {
  if (locale === 'en') return <ErrorState title={title} message={message} onRetry={onRetry} />;
  return (
    <ErrorState title={title} message={message}>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-3 inline-flex items-center gap-2 rounded-lg border border-border bg-surface-2 px-3 py-2 text-sm font-medium hover:border-accent"
        >
          <RefreshCw className="h-4 w-4" aria-hidden="true" />
          {UI[locale].retry}
        </button>
      )}
    </ErrorState>
  );
}

/** DataFreshness for our server's copies, in the page's language (English keeps the shared component). */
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
  const now = useNow();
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
  const w = UI[locale];
  const age = Math.max(0, Math.round((now - Date.parse(fetchedAt)) / 60_000));
  const stale = copyStaleAfterMinutes !== undefined && age > copyStaleAfterMinutes;
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted" aria-live="polite">
      <span className="inline-flex items-center gap-1.5">
        <Clock className="h-4 w-4" aria-hidden="true" />
        {w.updated(agoIn(fetchedAt, now, locale))}
      </span>
      <span>{w.source(sourceName)}</span>
      {stale && <span className="rounded-md border border-warn px-2 py-0.5 text-warn">{w.oldCopy(ageIn(age, locale))}</span>}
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

/** Link to the page's version in this language, or to the English page marked "(in English)". */
export function TwinLink({ to, locale, className, children }: { to: string; locale: Locale; className?: string; children: ReactNode }) {
  if (locale === 'en')
    return (
      <Link to={to} className={className}>
        {children}
      </Link>
    );
  const twin = twinFor(to, locale);
  return twin ? (
    <Link to={twin} className={className}>
      {children}
    </Link>
  ) : (
    <Link to={to} hrefLang="en" className={className}>
      {children}
      {IN_ENGLISH[locale]}
    </Link>
  );
}

/** Address of a page in this language when it exists, else the English one. */
export const twinOr = (to: string, locale: Locale): string => (locale === 'en' ? to : (twinFor(to, locale) ?? to));
