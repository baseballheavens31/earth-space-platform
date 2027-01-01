import type { ReactNode } from 'react';
import { AlertTriangle, Loader2, RefreshCw } from 'lucide-react';
import type { Locale } from '../i18n/locales';
import { useLocale } from '../i18n/useLocale';

const TRY_AGAIN: Record<Locale, string> = { en: 'Try again', es: 'Reintentar', pt: 'Tentar de novo', de: 'Erneut versuchen', fr: 'Réessayer' };

export function LoadingBlock({ label, className = '' }: { label: string; className?: string }) {
  return (
    <div
      role="status"
      className={`flex items-center justify-center gap-3 rounded-xl border border-border bg-surface p-6 text-muted ${className}`}
    >
      <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
      <span>{label}</span>
    </div>
  );
}

export function ErrorState({
  title,
  message,
  onRetry,
  retryLabel,
  children,
}: {
  title: string;
  message: string;
  onRetry?: () => void;
  /** The button's words on translated pages. */
  retryLabel?: string;
  children?: ReactNode;
}) {
  const locale = useLocale();
  return (
    <div role="alert" className="rounded-xl border border-danger/60 bg-surface p-5">
      <div className="flex items-start gap-3">
        <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-danger" aria-hidden="true" />
        <div className="min-w-0">
          <h2 className="text-base font-semibold">{title}</h2>
          <p className="mt-1 text-muted">{message}</p>
          {children}
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="mt-3 inline-flex items-center gap-2 rounded-lg border border-border bg-surface-2 px-3 py-2 text-sm font-medium hover:border-accent"
            >
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              {retryLabel ?? TRY_AGAIN[locale]}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export function EmptyState({ title, children, as: Heading = 'h2' }: { title: string; children?: ReactNode; as?: 'h1' | 'h2' }) {
  return (
    <div className="rounded-xl border border-dashed border-border bg-surface p-6 text-center">
      <Heading className="text-base font-semibold">{title}</Heading>
      {children && <div className="mt-2 text-muted">{children}</div>}
    </div>
  );
}
