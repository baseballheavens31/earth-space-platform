import { useMemo } from 'react';
import { localSolarEclipses, lunarEclipseView, upcomingLunarEclipses, upcomingSolarEclipses } from '@esi/core/eclipses';
import type { Place } from '../lib/places';

const fmtDate = (d: Date, tz: string | null) =>
  new Intl.DateTimeFormat('en-US', { timeZone: tz ?? undefined, weekday: 'short', month: 'long', day: 'numeric', year: 'numeric' }).format(
    d,
  );
const fmtTime = (d: Date, tz: string | null) =>
  new Intl.DateTimeFormat('en-US', { timeZone: tz ?? undefined, hour: 'numeric', minute: '2-digit' }).format(d);
const fmtUtcDate = (d: Date) =>
  new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', day: 'numeric', month: 'long', year: 'numeric' }).format(d);
const pct = (f: number) => `${Math.round(f * 100)}%`;
const dur = (a: Date, b: Date) => {
  const s = Math.round((b.getTime() - a.getTime()) / 1000);
  return s >= 3600 ? `${Math.floor(s / 3600)} h ${Math.round((s % 3600) / 60)} min` : `${Math.floor(s / 60)} min ${s % 60} s`;
};
const coord = (lat: number, lon: number) =>
  `${Math.abs(lat).toFixed(1)}° ${lat >= 0 ? 'N' : 'S'}, ${Math.abs(lon).toFixed(1)}° ${lon >= 0 ? 'E' : 'W'}`;
const SOLAR_WORD = { partial: 'Partial', annular: 'Annular', total: 'Total', hybrid: 'Hybrid' } as const;
const LUNAR_WORD = { penumbral: 'Penumbral', partial: 'Partial', total: 'Total' } as const;
const LUNAR_NOTE = {
  penumbral: 'Only the faint outer shadow: a slight dimming that is easy to miss.',
  partial: 'Part of the Moon turns dark.',
  total: 'The whole Moon turns a coppery red.',
} as const;

export function Eclipses({ place, now }: { place: Place; now: Date }) {
  const day = now.toISOString().slice(0, 10);
  const { local, lunar, global } = useMemo(() => {
    const from = new Date(`${day}T00:00:00Z`);
    return {
      local: localSolarEclipses(from, place.lat, place.lon, 2),
      lunar: upcomingLunarEclipses(from, 6).map((e) => ({ e, view: lunarEclipseView(e, place.lat, place.lon) })),
      global: upcomingSolarEclipses(from, 6),
    };
  }, [day, place.lat, place.lon]);
  const tz = place.tz;

  return (
    <>
      <h3 className="mt-8 font-display text-2xl">Solar eclipses you can see from {place.name}</h3>
      {local.length === 0 ? (
        <p className="mt-2 text-muted">None in the next 25 years with the Sun above the horizon here.</p>
      ) : (
        <ul className="mt-4 grid list-none gap-5 p-0 md:grid-cols-2">
          {local.map((e) => (
            <li key={e.peak.time.toISOString()} className="border-l-4 border-trace bg-surface px-5 py-4">
              <p className="font-display text-xl">{fmtDate(e.peak.time, tz)}</p>
              <p className="mt-1 font-medium">
                {e.kind === 'partial' ? `Partial: the Moon covers ${pct(e.obscuration)} of the Sun at most.` : null}
                {e.kind === 'annular'
                  ? `Annular: a ring of Sun for ${e.central ? dur(e.central.start, e.central.end) : 'a short time'}.`
                  : null}
                {e.kind === 'total'
                  ? `Total: the Sun is completely covered for ${e.central ? dur(e.central.start, e.central.end) : 'a short time'}.`
                  : null}
              </p>
              <p className="mt-2 text-sm text-muted">
                Begins {fmtTime(e.start.time, tz)}
                {e.start.sunAltitude <= 0 ? ' (before sunrise)' : ''}, greatest {fmtTime(e.peak.time, tz)} with the Sun{' '}
                {e.peak.sunAltitude > 0 ? `${Math.round(e.peak.sunAltitude)}° up` : 'below the horizon'}, ends {fmtTime(e.end.time, tz)}
                {e.end.sunAltitude <= 0 ? ' (after sunset)' : ''}.
              </p>
            </li>
          ))}
        </ul>
      )}
      <p className="mt-4 max-w-3xl border-l-4 border-trace-soft pl-4">
        <strong>Never look at the Sun directly.</strong> Use eclipse glasses that meet the ISO 12312-2 standard, or watch a pinhole
        projection. Only during the brief total phase of a total eclipse is it safe to look without protection.
      </p>

      <h3 className="mt-10 font-display text-2xl">Lunar eclipses</h3>
      <p className="mt-2 max-w-3xl text-muted">
        A lunar eclipse can be seen from anywhere the Moon is above the horizon at the time, so roughly half the world sees each one. Safe
        to watch with the naked eye.
      </p>
      <ul className="mt-4 list-none space-y-4 p-0">
        {lunar.map(({ e, view }) => (
          <li key={e.peak.toISOString()} className="grid gap-1 border-t border-border pt-3 sm:grid-cols-[14rem_minmax(0,1fr)] sm:gap-6">
            <div>
              <p className="font-medium">{fmtDate(e.peak, tz)}</p>
              <p className="text-sm text-muted">{LUNAR_WORD[e.kind]}</p>
            </div>
            <div>
              <p>
                {view.visibility === 'all' && <>Visible from {place.name} from start to finish.</>}
                {view.visibility === 'part' && <>Partly visible from {place.name}: the Moon rises or sets during it.</>}
                {view.visibility === 'none' && (
                  <span className="text-muted">Not visible from {place.name}: the Moon is below the horizon.</span>
                )}{' '}
                {LUNAR_NOTE[e.kind]}
              </p>
              {view.visibility !== 'none' && (
                <p className="mt-1 text-sm text-muted">
                  {e.total
                    ? `Total from ${fmtTime(e.total.start, tz)} to ${fmtTime(e.total.end, tz)}; partial phase ${fmtTime(e.partial!.start, tz)} to ${fmtTime(e.partial!.end, tz)}.`
                    : e.partial
                      ? `Partial phase ${fmtTime(e.partial.start, tz)} to ${fmtTime(e.partial.end, tz)}, greatest at ${fmtTime(e.peak, tz)}.`
                      : `Greatest at ${fmtTime(e.peak, tz)}.`}
                </p>
              )}
            </div>
          </li>
        ))}
      </ul>

      <h3 className="mt-10 font-display text-2xl">Solar eclipses worldwide</h3>
      <div
        className="mt-4 overflow-x-auto"
        role="region"
        aria-label="Worldwide solar eclipses table, scrolls sideways on small screens"
        tabIndex={0}
      >
        <table className="w-full min-w-[30rem] text-left">
          <caption className="sr-only">Upcoming solar eclipses anywhere on Earth</caption>
          <thead className="text-sm text-muted">
            <tr>
              <th scope="col" className="py-2 pr-4 font-medium">
                Date (UTC)
              </th>
              <th scope="col" className="py-2 pr-4 font-medium">
                Type
              </th>
              <th scope="col" className="py-2 font-medium">
                Greatest eclipse
              </th>
            </tr>
          </thead>
          <tbody>
            {global.map((e) => (
              <tr key={e.peak.toISOString()} className="border-t border-border">
                <td className="py-2 pr-4 tabular-nums">{fmtUtcDate(e.peak)}</td>
                <td className="py-2 pr-4">{SOLAR_WORD[e.kind]}</td>
                <td className="py-2">
                  {e.latitude !== null && e.longitude !== null ? (
                    <>
                      {coord(e.latitude, e.longitude)} at {e.peak.toISOString().slice(11, 16)} UTC
                    </>
                  ) : (
                    <span className="text-muted">Partial only: no total or annular path anywhere</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-4 max-w-3xl text-sm text-muted">
        Calculated in your browser and checked against NASA's eclipse catalogue: every eclipse from 2026 to 2029 matches in type, and
        greatest eclipse times agree within two minutes. Maps of each path are in{' '}
        <a href="https://eclipse.gsfc.nasa.gov/eclipse.html" target="_blank" rel="noreferrer">
          NASA's eclipse catalogue
        </a>
        .
      </p>
    </>
  );
}
