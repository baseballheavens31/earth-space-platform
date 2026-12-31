import { useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  countFloods,
  fetchNwsAlertsByEvent,
  parseDrought,
  parseFloodGauges,
  parseStorms,
  parseTsunamiBulletins,
  SEVERE_EVENTS,
} from '@esi/core';
import { usePolled } from '../hooks/usePolled';
import { fetchCachedMany } from '../lib/cache';
import { NWS_BASE } from '../lib/config';
import { LoadingBlock } from './States';

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;
const fmtDay = (d: string) =>
  new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', month: 'long', day: 'numeric' }).format(new Date(`${d}T12:00:00Z`));
/** Run a parser; a dataset that is missing or malformed just drops its tile. */
function safe<T>(f: () => T): T | null {
  try {
    return f();
  } catch {
    return null;
  }
}

/**
 * Hazards across the US right now, one tile each, linking to the full page. Loaded on demand; one request
 * for the database copies and one for NWS warnings. A tile whose data cannot be loaded is left out.
 */
export default function EarthNow({ nowMs }: { nowMs: number }) {
  const cached = usePolled(
    useCallback((s: AbortSignal) => fetchCachedMany(['nhc-active-storms', 'nwps-floods-now', 'usdm-drought', 'tsunami-bulletins'], s), []),
    10 * 60_000,
    'current hazards',
  );
  const severe = usePolled(
    useCallback((s: AbortSignal) => fetchNwsAlertsByEvent(SEVERE_EVENTS, s, NWS_BASE), []),
    5 * 60_000,
    'severe weather warnings',
  );
  if (cached.loading && severe.loading) return <LoadingBlock className="mt-4" label="Checking hazards…" />;

  const c = cached.data;
  const storms = c?.has('nhc-active-storms') ? safe(() => parseStorms(c.get('nhc-active-storms')!.body)) : null;
  const floods = c?.has('nwps-floods-now') ? safe(() => countFloods(parseFloodGauges(c.get('nwps-floods-now')!.body))) : null;
  const drought = c?.has('usdm-drought') ? safe(() => parseDrought(c.get('usdm-drought')!.body).us.at(-1) ?? null) : null;
  const tsunami = c?.has('tsunami-bulletins')
    ? safe(() =>
        parseTsunamiBulletins(c.get('tsunami-bulletins')!.body).find(
          (b) => ['warning', 'advisory', 'watch', 'threat'].includes(b.level) && nowMs - Date.parse(b.issued) < 24 * 3_600_000,
        ),
      )
    : null;
  const tornado = severe.data?.filter((a) => a.event === 'Tornado Warning').length ?? null;
  const tstorm = severe.data?.filter((a) => a.event === 'Severe Thunderstorm Warning').length ?? null;
  const top = storms?.[0];

  return (
    <>
      {tsunami && (
        <p className="mt-4 border-l-4 border-[#b3261e] bg-surface px-4 py-3">
          <Link to="/tsunamis" className="font-medium">
            Tsunami {tsunami.level}: {tsunami.region}
          </Link>{' '}
          <span className="text-muted">from the {tsunami.center}. Follow official alerts.</span>
        </p>
      )}
      <ul className="mt-4 grid list-none gap-0 border-t border-border p-0 sm:grid-cols-2 lg:grid-cols-4">
        {tornado !== null && tstorm !== null && (
          <li className="border-b border-border py-4 pr-4">
            <p className="text-sm text-muted">Tornadoes and storms</p>
            <p className="mt-1 font-display text-xl">
              <Link to="/tornado-warnings">
                {tornado === 0 ? 'No tornado warnings' : plural(tornado, 'tornado warning', 'tornado warnings')}
              </Link>
            </p>
            <p className="text-sm">
              {tstorm === 0
                ? 'No severe thunderstorm warnings'
                : plural(tstorm, 'severe thunderstorm warning', 'severe thunderstorm warnings')}{' '}
              in the US
            </p>
          </li>
        )}
        {storms && (
          <li className="border-b border-border py-4 pr-4">
            <p className="text-sm text-muted">Hurricanes</p>
            <p className="mt-1 font-display text-xl">
              <Link to="/hurricane-tracker">
                {top ? (top.category ? `Hurricane ${top.name}, category ${top.category}` : `${top.kind} ${top.name}`) : 'None active'}
              </Link>
            </p>
            <p className="text-sm">
              {storms.length > 1
                ? `and ${plural(storms.length - 1, 'more storm', 'more storms')} tracked`
                : top
                  ? 'Tracked by the National Hurricane Center'
                  : 'Atlantic and eastern Pacific'}
            </p>
          </li>
        )}
        {floods && (
          <li className="border-b border-border py-4 pr-4">
            <p className="text-sm text-muted">River floods</p>
            <p className="mt-1 font-display text-xl">
              <Link to="/floods">
                {floods.major === 0 ? 'No major floods' : `${plural(floods.major, 'gauge', 'gauges')} in major flood`}
              </Link>
            </p>
            <p className="text-sm">
              {floods.moderate} moderate, {floods.minor} minor across the US
            </p>
          </li>
        )}
        {drought && (
          <li className="border-b border-border py-4 pr-4">
            <p className="text-sm text-muted">Drought</p>
            <p className="mt-1 font-display text-xl">
              <Link to="/drought">{Math.round(drought.d1)}% of the US in drought</Link>
            </p>
            <p className="text-sm">As of {fmtDay(drought.date)}</p>
          </li>
        )}
      </ul>
    </>
  );
}
