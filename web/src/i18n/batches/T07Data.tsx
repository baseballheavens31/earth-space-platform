/**
 * Data freshness line and error box for translated data pages in batch t07 (ozone, people in space). English pages keep
 * the shared DataFreshness and ErrorState; these say the same things in the page's language.
 */
import { Clock, RefreshCw } from 'lucide-react';
import { ErrorState } from '../../components/States';
import { useNow } from '../../hooks/useNow';
import type { Locale } from '../locales';
import { ago } from './t07Format';

type L = Exclude<Locale, 'en'>;

export const T07_DATA_MESSAGES: Record<
  Locale,
  {
    updated: (ago: string) => string;
    source: (name: string) => string;
    stale: string;
    refresh: string;
    refreshing: string;
    retry: string;
    failed: string;
  }
> = {
  en: {
    updated: (a) => `Updated ${a}`,
    source: (n) => `Source: ${n}`,
    stale: 'Our copy is older than planned; the source may have newer data',
    refresh: 'Refresh',
    refreshing: 'Refreshing',
    retry: 'Try again',
    failed: 'Could not load the data. Check your connection and try again.',
  },
  es: {
    updated: (a) => `Actualizado ${a}`,
    source: (n) => `Fuente: ${n}`,
    stale: 'Nuestra copia es más antigua de lo previsto; puede que la fuente tenga datos más recientes',
    refresh: 'Actualizar',
    refreshing: 'Actualizando',
    retry: 'Volver a intentarlo',
    failed: 'No se pudieron cargar los datos. Comprueba tu conexión y vuelve a intentarlo.',
  },
  pt: {
    updated: (a) => `Atualizado ${a}`,
    source: (n) => `Fonte: ${n}`,
    stale: 'Nossa cópia está mais antiga do que o previsto; a fonte pode ter dados mais novos',
    refresh: 'Atualizar',
    refreshing: 'Atualizando',
    retry: 'Tentar de novo',
    failed: 'Não foi possível carregar os dados. Verifique sua conexão e tente de novo.',
  },
  de: {
    updated: (a) => `Aktualisiert ${a}`,
    source: (n) => `Quelle: ${n}`,
    stale: 'Unsere Kopie ist älter als geplant; die Quelle hat vielleicht neuere Daten',
    refresh: 'Aktualisieren',
    refreshing: 'Wird aktualisiert',
    retry: 'Erneut versuchen',
    failed: 'Die Daten konnten nicht geladen werden. Prüfen Sie Ihre Verbindung und versuchen Sie es erneut.',
  },
  fr: {
    updated: (a) => `Mis à jour ${a}`,
    source: (n) => `Source : ${n}`,
    stale: 'Notre copie est plus ancienne que prévu ; la source a peut-être des données plus récentes',
    refresh: 'Actualiser',
    refreshing: 'Actualisation',
    retry: 'Réessayer',
    failed: 'Impossible de charger les données. Vérifiez votre connexion et réessayez.',
  },
};

export function T07Freshness({
  locale,
  fetchedAt,
  sourceName,
  staleAfterMinutes,
  refreshing,
  onRefresh,
}: {
  locale: L;
  fetchedAt: string;
  sourceName: string;
  staleAfterMinutes: number;
  refreshing?: boolean;
  onRefresh?: () => void;
}) {
  const now = useNow();
  const m = T07_DATA_MESSAGES[locale];
  const stale = (now - Date.parse(fetchedAt)) / 60_000 > staleAfterMinutes;
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted" aria-live="polite">
      <span className="inline-flex items-center gap-1.5">
        <Clock className="h-4 w-4" aria-hidden="true" />
        {m.updated(ago(fetchedAt, now, locale))}
      </span>
      <span>{m.source(sourceName)}</span>
      {stale && <span className="rounded-md border border-warn px-2 py-0.5 text-warn">{m.stale}</span>}
      {onRefresh && (
        <button
          type="button"
          onClick={onRefresh}
          disabled={refreshing}
          className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface-2 px-2.5 py-1 text-sm text-text hover:border-accent disabled:opacity-60"
        >
          <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} aria-hidden="true" />
          {refreshing ? m.refreshing : m.refresh}
        </button>
      )}
    </div>
  );
}

/** The shared error box with its message and retry button in the page's language. */
export function T07Error({ locale, title, onRetry }: { locale: L; title: string; onRetry: () => void }) {
  const m = T07_DATA_MESSAGES[locale];
  return (
    <ErrorState title={title} message={m.failed}>
      <button
        type="button"
        onClick={onRetry}
        className="mt-3 inline-flex items-center gap-2 rounded-lg border border-border bg-surface-2 px-3 py-2 text-sm font-medium hover:border-accent"
      >
        <RefreshCw className="h-4 w-4" aria-hidden="true" />
        {m.retry}
      </button>
    </ErrorState>
  );
}
