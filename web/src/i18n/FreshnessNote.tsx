import { Clock, RefreshCw } from 'lucide-react';
import { DataFreshness } from '../components/DataFreshness';
import { useNow } from '../hooks/useNow';
import { minutesBetween } from '../lib/format';
import { FRESHNESS_MESSAGES } from './messages/freshness';
import { useI18n } from './useLocale';

interface Props {
  fetchedAt: string;
  /** Source name; may differ by language. */
  sourceName: string;
  copyStaleAfterMinutes?: number;
  refreshing?: boolean;
  onRefresh?: () => void;
}

/** DataFreshness in the page's language, for data our server copies on a schedule (no provider feed time). */
export function FreshnessNote(p: Props) {
  const { locale } = useI18n();
  const now = useNow();
  if (locale === 'en') return <DataFreshness generatedAt={null} {...p} />;
  const w = FRESHNESS_MESSAGES[locale];
  const age = minutesBetween(p.fetchedAt, now);
  const late = p.copyStaleAfterMinutes !== undefined && age > p.copyStaleAfterMinutes;
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted" aria-live="polite">
      <span className="inline-flex items-center gap-1.5">
        <Clock className="h-4 w-4" aria-hidden="true" />
        {w.updated(w.ago(Math.max(0, age)))}
      </span>
      <span>{w.source(p.sourceName)}</span>
      {late && <span className="rounded-md border border-warn px-2 py-0.5 text-warn">{w.late(w.age(age))}</span>}
      {p.onRefresh && (
        <button
          type="button"
          onClick={p.onRefresh}
          disabled={p.refreshing}
          className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface-2 px-2.5 py-1 text-sm text-text hover:border-accent disabled:opacity-60"
        >
          <RefreshCw className={`h-4 w-4 ${p.refreshing ? 'animate-spin' : ''}`} aria-hidden="true" />
          {p.refreshing ? w.refreshing : w.refresh}
        </button>
      )}
    </div>
  );
}
