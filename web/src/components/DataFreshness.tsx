import { Clock, RefreshCw } from 'lucide-react';
import { useNow } from '../hooks/useNow';
import { formatRelative, formatUtcTime, minutesBetween } from '../lib/format';

interface Props {
  fetchedAt: string;
  generatedAt: string | null;
  sourceName: string;
  feedTitle?: string | null;
  refreshing?: boolean;
  onRefresh?: () => void;
  staleAfterMinutes?: number;
}

/**
 * Trust indicator (spec §2.G). Always shows the source, when we fetched, and
 * when the provider says the data was generated. Staleness is spelled out in
 * words, never colour alone.
 */
export function DataFreshness({
  fetchedAt,
  generatedAt,
  sourceName,
  feedTitle,
  refreshing,
  onRefresh,
  staleAfterMinutes = 15,
}: Props) {
  const now = useNow();
  const sourceAge = generatedAt ? minutesBetween(generatedAt, now) : null;
  const stale = sourceAge !== null && sourceAge > staleAfterMinutes;

  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted" aria-live="polite">
      <span className="inline-flex items-center gap-1.5">
        <Clock className="h-4 w-4" aria-hidden="true" />
        Updated {formatRelative(fetchedAt, now)}
      </span>
      {generatedAt && (
        <span title="When the data provider generated this feed">Source feed generated {formatUtcTime(generatedAt)}</span>
      )}
      <span>Source: {sourceName}</span>
      {stale && (
        <span className="rounded-md border border-warn px-2 py-0.5 text-warn">
          Source feed is {sourceAge} min old and may be behind
        </span>
      )}
      {feedTitle && <span className="font-mono text-xs">Feed: {feedTitle}</span>}
      {onRefresh && (
        <button
          type="button"
          onClick={onRefresh}
          disabled={refreshing}
          className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface-2 px-2.5 py-1 text-sm text-text hover:border-accent disabled:opacity-60"
        >
          <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} aria-hidden="true" />
          {refreshing ? 'Refreshing' : 'Refresh'}
        </button>
      )}
    </div>
  );
}
