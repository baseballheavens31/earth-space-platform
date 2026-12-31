import { useCallback, useMemo, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Activity, CloudLightning, Droplets, MoonStar, Sparkles, Sun, Tornado, Waves } from 'lucide-react';
import {
  countFloods,
  fetchKpForecast,
  fetchNwsAlertsByEvent,
  parseDrought,
  parseFloodGauges,
  parseStorms,
  parseTsunamiBulletins,
  SEVERE_EVENTS,
  type FloodGauge,
} from '@esi/core';
import type { EarthquakeEvent as NormalizedEvent } from '@esi/core';
import { moonState } from '@esi/core/sky';
import { upcomingShowerPeaks } from '@esi/core/meteors';
import { usePolled } from '../hooks/usePolled';
import { fetchCachedMany } from '../lib/cache';
import { NWS_BASE, SWPC_BASE, SWPC_REFRESH_MS } from '../lib/config';
import { activityWord, kpThirds, latestKp } from '../lib/spaceWeather';
import { formatMag } from '../lib/format';
import { MoonDisc } from './MoonDisc';
import { KpGauge } from './KpGauge';

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;
const fmtDay = (d: Date | string) =>
  new Intl.DateTimeFormat('en-US', { timeZone: typeof d === 'string' ? 'UTC' : undefined, month: 'long', day: 'numeric' }).format(
    typeof d === 'string' ? new Date(`${d}T12:00:00Z`) : d,
  );
function safe<T>(f: () => T): T | null {
  try {
    return f();
  } catch {
    return null;
  }
}

/** The Drought Monitor's colours, and the National Water Prediction Service's flood colours. */
const DROUGHT = ['#ffff00', '#fcd37f', '#ffaa00', '#e60000', '#730000'];
const FLOOD = { major: '#cc33ff', moderate: '#ff0000', minor: '#ff9900', action: '#ffff00' } as const;

function Tile({
  to,
  icon,
  label,
  value,
  detail,
  viz,
  tone = 'normal',
}: {
  to: string;
  icon: ReactNode;
  label: string;
  value: ReactNode;
  detail: ReactNode;
  viz?: ReactNode;
  tone?: 'normal' | 'alert';
}) {
  return (
    <li>
      <Link
        to={to}
        className={`group flex h-full flex-col rounded-2xl border bg-surface p-4 text-text no-underline transition hover:-translate-y-0.5 hover:border-accent motion-reduce:transition-none motion-reduce:hover:translate-y-0 ${
          tone === 'alert' ? 'border-danger' : 'border-border'
        }`}
      >
        <span className="flex items-center gap-2 text-sm text-muted">
          <span className={tone === 'alert' ? 'text-danger' : 'text-trace-soft'}>{icon}</span>
          {label}
        </span>
        <span className="mt-2 block font-display text-2xl leading-tight group-hover:underline">{value}</span>
        <span className="mt-1 block text-sm text-muted">{detail}</span>
        {viz && (
          <span className="mt-auto block pt-3" aria-hidden="true">
            {viz}
          </span>
        )}
      </Link>
    </li>
  );
}

function QuakeDots({ events }: { events: NormalizedEvent[] }) {
  const list = [...events].sort((a, b) => (b.ext.magnitude ?? 0) - (a.ext.magnitude ?? 0)).slice(0, 24);
  return (
    <svg viewBox="0 0 240 28" className="h-7 w-full">
      {list.map((e, i) => {
        const m = e.ext.magnitude ?? 4.5;
        const r = Math.max(2, Math.min(13, (m - 4) * 3.2));
        return <circle key={e.id} cx={14 + i * 9.4} cy={14} r={r} fill="var(--color-trace-soft)" fillOpacity={0.55} />;
      })}
    </svg>
  );
}

function FloodDots({ gauges }: { gauges: FloodGauge[] }) {
  const list = gauges.filter((g) => g.status !== 'action').slice(0, 40);
  return (
    <span className="flex flex-wrap gap-1">
      {list.map((g) => (
        <span key={g.id} className="inline-block h-2.5 w-2.5 rounded-full ring-1 ring-black/10" style={{ background: FLOOD[g.status] }} />
      ))}
    </span>
  );
}

function DroughtBar({ d }: { d: { d0: number; d1: number; d2: number; d3: number; d4: number } }) {
  const parts = [d.d0 - d.d1, d.d1 - d.d2, d.d2 - d.d3, d.d3 - d.d4, d.d4];
  return (
    <span className="flex h-3 w-full overflow-hidden rounded-full bg-surface-2 ring-1 ring-border">
      {parts.map((p, i) => (
        <span key={i} style={{ width: `${Math.max(0, p)}%`, background: DROUGHT[i] }} />
      ))}
    </span>
  );
}

function CategoryBar({ category }: { category: number | null }) {
  return (
    <span className="flex gap-1">
      {[1, 2, 3, 4, 5].map((c) => (
        <span
          key={c}
          className={`h-3 flex-1 rounded-sm ${category !== null && c <= category ? '' : 'bg-surface-2 ring-1 ring-border'}`}
          style={
            category !== null && c <= category ? { background: ['#ffe066', '#ffb347', '#ff7f50', '#e0412b', '#9b1c4f'][c - 1] } : undefined
          }
        />
      ))}
    </span>
  );
}

/** Decorative meteor streaks radiating from one point, as a shower does. */
function MeteorStreaks() {
  const streaks = [
    [20, 6, 64],
    [34, 2, 52],
    [48, 9, 40],
    [62, 4, 46],
    [76, 10, 30],
  ];
  return (
    <svg viewBox="0 0 120 40" className="h-10 w-full">
      <defs>
        <linearGradient id="streak" x1="0" x2="1">
          <stop offset="0" stopColor="var(--color-accent)" stopOpacity="0" />
          <stop offset="1" stopColor="var(--color-accent)" stopOpacity="0.9" />
        </linearGradient>
      </defs>
      {streaks.map(([x, y, len]) => (
        <line
          key={x}
          x1={x! - len! * 0.25}
          y1={y}
          x2={x}
          y2={y! + len! * 0.45}
          stroke="url(#streak)"
          strokeWidth={2}
          strokeLinecap="round"
        />
      ))}
    </svg>
  );
}

/**
 * Eight live tiles for the home page: earthquakes, storms, hurricanes, floods, drought, space weather, the Moon
 * and the next meteor shower. A tile whose data cannot be loaded is left out; nothing is estimated.
 */
export default function RightNow({ quakes, nowMs }: { quakes: NormalizedEvent[] | null; nowMs: number }) {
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
  const kp = usePolled(
    useCallback((s: AbortSignal) => fetchKpForecast({ baseUrl: SWPC_BASE, signal: s }), []),
    SWPC_REFRESH_MS,
    'the Kp index',
  );

  const c = cached.data;
  const storms = c?.has('nhc-active-storms') ? safe(() => parseStorms(c.get('nhc-active-storms')!.body)) : null;
  const gauges = c?.has('nwps-floods-now') ? safe(() => parseFloodGauges(c.get('nwps-floods-now')!.body)) : null;
  const floods = gauges ? countFloods(gauges) : null;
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
  const kpNow = kp.data ? latestKp(kp.data.points, nowMs) : null;

  const day = new Date(nowMs).toISOString().slice(0, 10);
  const sky = useMemo(() => {
    const at = new Date(`${day}T12:00:00Z`);
    return { moon: moonState(new Date(nowMs)), shower: upcomingShowerPeaks(at)[0] ?? null };
    // Recomputed once a day is plenty for a tile.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [day]);
  const strongest =
    quakes?.reduce<NormalizedEvent | null>((a, e) => ((e.ext.magnitude ?? -1) > (a?.ext.magnitude ?? -1) ? e : a), null) ?? null;
  const daysToShower = sky.shower ? Math.ceil((sky.shower.peak.getTime() - nowMs) / 86_400_000) : null;

  return (
    <>
      {tsunami && (
        <p className="mt-4 rounded-xl border-l-4 border-danger bg-surface px-4 py-3">
          <Link to="/tsunamis" className="font-medium">
            Tsunami {tsunami.level}: {tsunami.region}
          </Link>{' '}
          <span className="text-muted">from the {tsunami.center}. Follow official alerts.</span>
        </p>
      )}
      <ul className="mt-4 grid list-none gap-3 p-0 sm:grid-cols-2 lg:grid-cols-4">
        {quakes && (
          <Tile
            to="/earthquakes"
            icon={<Activity className="h-4 w-4" />}
            label="Earthquakes, M4.5+ in 24 h"
            value={plural(quakes.length, 'earthquake', 'earthquakes')}
            detail={
              strongest
                ? `Largest M${formatMag(strongest.ext.magnitude)}, ${strongest.place ?? 'unnamed location'}`
                : 'None worldwide in 24 hours'
            }
            viz={quakes.length > 0 ? <QuakeDots events={quakes} /> : undefined}
          />
        )}
        {tornado !== null && tstorm !== null && (
          <Tile
            to="/tornado-warnings"
            icon={<Tornado className="h-4 w-4" />}
            label="Tornadoes and storms"
            value={tornado === 0 ? 'No tornado warnings' : plural(tornado, 'tornado warning', 'tornado warnings')}
            detail={`${tstorm === 0 ? 'No' : tstorm} severe thunderstorm warning${tstorm === 1 ? '' : 's'} in the US`}
            tone={tornado > 0 ? 'alert' : 'normal'}
          />
        )}
        {storms && (
          <Tile
            to="/hurricane-tracker"
            icon={<CloudLightning className="h-4 w-4" />}
            label="Hurricanes"
            value={top ? (top.category ? `${top.name}, category ${top.category}` : `${top.kind} ${top.name}`) : 'None active'}
            detail={
              storms.length > 1
                ? `and ${plural(storms.length - 1, 'more storm', 'more storms')} tracked`
                : top
                  ? 'Tracked by the National Hurricane Center'
                  : 'Atlantic and eastern Pacific'
            }
            viz={<CategoryBar category={top?.category ?? null} />}
            tone={top?.category ? 'alert' : 'normal'}
          />
        )}
        {floods && gauges && (
          <Tile
            to="/floods"
            icon={<Waves className="h-4 w-4" />}
            label="River floods"
            value={`${floods.major + floods.moderate + floods.minor} gauges in flood`}
            detail={`${floods.major} major, ${floods.moderate} moderate, ${floods.minor} minor`}
            viz={<FloodDots gauges={gauges} />}
          />
        )}
        {drought && (
          <Tile
            to="/drought"
            icon={<Droplets className="h-4 w-4" />}
            label="Drought"
            value={`${Math.round(drought.d1)}% of the US`}
            detail={`In drought as of ${fmtDay(drought.date)}`}
            viz={<DroughtBar d={drought} />}
          />
        )}
        {kpNow && (
          <Tile
            to="/aurora-forecast"
            icon={<Sun className="h-4 w-4" />}
            label="Space weather"
            value={`Kp ${kpThirds(kpNow.kp)}, ${activityWord(kpNow.kp)}`}
            detail="Earth's magnetic field, from NOAA"
            viz={<KpGauge kp={kpNow.kp} />}
            tone={kpNow.kp >= 5 ? 'alert' : 'normal'}
          />
        )}
        <Tile
          to="/sky-tonight"
          icon={<MoonStar className="h-4 w-4" />}
          label="The Moon"
          value={sky.moon.phaseName}
          detail={`${Math.round(sky.moon.illuminatedFraction * 100)}% lit`}
          viz={<MoonDisc fraction={sky.moon.illuminatedFraction} waxing={sky.moon.waxing} size={56} />}
        />
        {sky.shower && daysToShower !== null && (
          <Tile
            to="/meteor-showers"
            icon={<Sparkles className="h-4 w-4" />}
            label="Next meteor shower"
            value={sky.shower.shower.name}
            detail={`Peaks ${fmtDay(sky.shower.peak)}${daysToShower <= 0 ? ', tonight' : daysToShower === 1 ? ', tomorrow' : `, in ${daysToShower} days`}`}
            viz={<MeteorStreaks />}
          />
        )}
      </ul>
    </>
  );
}
