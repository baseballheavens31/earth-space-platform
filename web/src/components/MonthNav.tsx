import { useSearchParams } from 'react-router-dom';
import { monthKey, parseMonth, shiftMonth } from '../lib/localDate';

/** The month chosen in ?month=YYYY-MM (default: `fallback`), and buttons to move between months. */
export function useMonthParam(fallback: { year: number; month: number }) {
  const [params, setParams] = useSearchParams();
  const chosen = parseMonth(params.get('month')) ?? fallback;
  const go = (by: number) => {
    const next = shiftMonth(chosen.year, chosen.month, by);
    const p = new URLSearchParams(params);
    p.set('month', monthKey(next.year, next.month));
    setParams(p, { replace: true });
  };
  return { ...chosen, go };
}

export function MonthNav({
  year,
  month,
  go,
  label,
  prevLabel = 'Previous month',
  nextLabel = 'Next month',
  intl = 'en-US',
}: {
  year: number;
  month: number;
  go: (by: number) => void;
  label: string;
  prevLabel?: string;
  nextLabel?: string;
  intl?: string;
}) {
  const name = new Intl.DateTimeFormat(intl, { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(
    new Date(Date.UTC(year, month - 1, 15)),
  );
  return (
    <div className="flex flex-wrap items-center gap-3" role="group" aria-label={label}>
      <button type="button" onClick={() => go(-1)} className="rounded-lg border border-border px-3 py-2 hover:border-accent">
        {prevLabel}
      </button>
      <p className="min-w-[10rem] text-center font-display text-2xl" aria-live="polite">
        {name}
      </p>
      <button type="button" onClick={() => go(1)} className="rounded-lg border border-border px-3 py-2 hover:border-accent">
        {nextLabel}
      </button>
    </div>
  );
}
