import type { NwsAlert } from '@esi/core';

const SEVERITY_STYLE: Record<NwsAlert['severity'], string> = {
  Extreme: 'border-[#b3261e]',
  Severe: 'border-[#d4561b]',
  Moderate: 'border-[#d99a00]',
  Minor: 'border-[#6b7a90]',
  Unknown: 'border-[#6b7a90]',
};
const fmt = (iso: string, tz: string | null) =>
  new Intl.DateTimeFormat('en-US', { timeZone: tz ?? undefined, weekday: 'short', hour: 'numeric', minute: '2-digit' }).format(
    new Date(iso),
  );

/** Watches, warnings and advisories from the National Weather Service, newest severity first. */
export function NwsAlertList({ alerts: list, error, tz }: { alerts: NwsAlert[] | null; error: boolean; tz: string | null }) {
  const alerts = list ?? [];
  return (
    <>
      {alerts.length > 0 && (
        <ul className="mt-3 list-none space-y-3 p-0">
          {alerts.map((a) => (
            <li key={a.id} className={`border-l-4 bg-surface px-4 py-3 ${SEVERITY_STYLE[a.severity]}`}>
              <p className="font-display text-xl">{a.event}</p>
              <p className="text-sm text-muted">
                {a.severity !== 'Unknown' ? `${a.severity} severity. ` : ''}
                {(a.ends ?? a.expires) ? `Until ${fmt((a.ends ?? a.expires)!, tz)}. ` : ''}
                {a.sender ? `Issued by ${a.sender}.` : ''}
              </p>
              {(a.description || a.instruction) && (
                <details className="mt-2">
                  <summary className="cursor-pointer text-accent">Read the alert</summary>
                  {a.description && <p className="mt-2 whitespace-pre-line">{a.description}</p>}
                  {a.instruction && <p className="mt-2 whitespace-pre-line font-medium">{a.instruction}</p>}
                  {a.area && <p className="mt-2 text-sm text-muted">Areas: {a.area}</p>}
                </details>
              )}
            </li>
          ))}
        </ul>
      )}
      {list && alerts.length === 0 && <p className="mt-2 text-muted">No weather watches, warnings or advisories here right now.</p>}
      {!list && error && <p className="mt-2 text-muted">Weather alerts could not be loaded. Check weather.gov directly.</p>}
    </>
  );
}
