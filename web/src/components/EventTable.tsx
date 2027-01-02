import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Locate } from 'lucide-react';
import type { EarthquakeEvent } from '@esi/core';
import { MagnitudeBadge } from './MagnitudeBadge';
import { formatDepth, formatLocal, formatRelative } from '../lib/format';
import { useNow } from '../hooks/useNow';
import { quakeHref } from '../lib/quakeSlug';

interface Props {
  events: EarthquakeEvent[];
  selectedId?: string | null;
  onSelect?: (providerEventId: string) => void;
  pageSize?: number;
  caption: string;
}

/** Semantic table: also the accessible alternative to the map. */
export function EventTable({ events, selectedId, onSelect, pageSize = 50, caption }: Props) {
  const [visible, setVisible] = useState(pageSize);
  const now = useNow();
  const shown = events.slice(0, visible);

  return (
    <div>
      <div className="overflow-hidden rounded-xl border border-border">
        <table className="w-full border-collapse text-left text-sm">
          <caption className="sr-only">{caption}</caption>
          <thead className="bg-surface-2 text-muted">
            <tr>
              <th scope="col" className="px-3 py-2 font-medium">
                Magnitude
              </th>
              <th scope="col" className="px-3 py-2 font-medium">
                Place and time
              </th>
              <th scope="col" className="hidden px-3 py-2 font-medium sm:table-cell">
                Depth
              </th>
              {onSelect && (
                <th scope="col" className="px-3 py-2 font-medium">
                  <span className="sr-only">Show on map</span>
                </th>
              )}
            </tr>
          </thead>
          <tbody>
            {shown.map((e) => {
              const selected = e.providerEventId === selectedId;
              return (
                <tr
                  key={e.providerEventId}
                  aria-current={selected ? 'true' : undefined}
                  className={`border-t border-border align-top ${selected ? 'bg-surface-2' : 'bg-surface'}`}
                >
                  <td className="px-3 py-2.5">
                    <MagnitudeBadge magnitude={e.ext.magnitude} />
                  </td>
                  <td className="px-3 py-2.5">
                    <Link to={quakeHref(e)} className="font-medium">
                      {e.place ?? e.title}
                    </Link>
                    <div className="text-muted" title={formatLocal(e.occurredAt)}>
                      {formatRelative(e.occurredAt, now)}
                      <span className="sm:hidden"> · depth {formatDepth(e.location.depthKm)}</span>
                      {e.status === 'automatic' && <span> · automatic</span>}
                    </div>
                  </td>
                  <td className="hidden whitespace-nowrap px-3 py-2.5 tabular-nums text-muted sm:table-cell">
                    {formatDepth(e.location.depthKm)}
                  </td>
                  {onSelect && (
                    <td className="px-2 py-2">
                      <button
                        type="button"
                        onClick={() => onSelect(e.providerEventId)}
                        className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-border hover:border-accent"
                        aria-label={`Show ${e.place ?? e.title} on the map`}
                        aria-pressed={selected}
                      >
                        <Locate className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-sm text-muted">
        <span>
          Showing {shown.length.toLocaleString('en-US')} of {events.length.toLocaleString('en-US')}
        </span>
        {visible < events.length && (
          <button
            type="button"
            onClick={() => setVisible((v) => v + pageSize)}
            className="rounded-lg border border-border bg-surface-2 px-3 py-1.5 text-text hover:border-accent"
          >
            Show {Math.min(pageSize, events.length - visible)} more
          </button>
        )}
      </div>
    </div>
  );
}
