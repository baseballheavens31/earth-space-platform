import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ECLIPSE_CITIES,
  eclipseOnDate,
  eclipseSlug,
  lunarEclipseView,
  solarEclipseAt,
  upcomingLunarEclipses,
  upcomingSolarEclipses,
  type LocalSolarEclipse,
  type LunarEclipse,
} from '@esi/core/eclipses';
import { solarEclipsePath } from '@esi/core/eclipse-path';
import { LoadingBlock } from '../components/States';
import { PageHeader } from '../components/PageHeader';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { eclipseTitle } from '../lib/eclipseRoutes';
import NotFound from './NotFound';

const EclipsePathMap = lazy(() => import('../components/EclipsePathMap'));

const fmtUtcDate = (d: Date) =>
  new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(d);
const fmtUtcTime = (d: Date) =>
  new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(d) + ' UTC';
const fmtTime = (d: Date, tz: string | null | undefined) =>
  new Intl.DateTimeFormat('en-US', { timeZone: tz ?? undefined, hour: 'numeric', minute: '2-digit' }).format(d);
const fmtDay = (d: Date, tz: string | null | undefined) =>
  new Intl.DateTimeFormat('en-US', { timeZone: tz ?? undefined, month: 'short', day: 'numeric' }).format(d);
const pct = (f: number) => `${Math.round(f * 100)}%`;
const dur = (a: Date, b: Date) => {
  const s = Math.round((b.getTime() - a.getTime()) / 1000);
  return s >= 3600 ? `${Math.floor(s / 3600)} h ${Math.round((s % 3600) / 60)} min` : `${Math.floor(s / 60)} min ${s % 60} s`;
};
const coord = (lat: number, lon: number) =>
  `${Math.abs(lat).toFixed(1)}° ${lat >= 0 ? 'N' : 'S'}, ${Math.abs(lon).toFixed(1)}° ${lon >= 0 ? 'E' : 'W'}`;

const SOLAR_LEDE = {
  total: 'The Moon covers the Sun completely along a narrow path. Inside it the sky darkens and the corona appears; outside it the eclipse is partial.',
  annular: 'The Moon is too far from Earth to cover the Sun, so along a narrow path a bright ring is left. Outside the path the eclipse is partial.',
  hybrid: 'Total along part of the path and annular along the rest, because the curve of the Earth brings some places closer to the Moon.',
  partial: 'The Moon covers only part of the Sun everywhere: the centre of its shadow misses the Earth.',
} as const;
const LUNAR_LEDE = {
  total: 'The whole Moon passes into Earth’s shadow and turns a coppery red. Anyone with the Moon above the horizon can see it, with no eye protection.',
  partial: 'Part of the Moon passes into Earth’s dark shadow and looks bitten. Anyone with the Moon above the horizon can see it.',
  penumbral: 'The Moon passes only through Earth’s faint outer shadow. The dimming is subtle and easy to miss.',
} as const;

function solarSummary(v: LocalSolarEclipse): string {
  if (v.central) return `${v.kind === 'total' ? 'Total' : 'Annular'} for ${dur(v.central.start, v.central.end)}`;
  return `Partial, ${pct(v.obscuration)} of the Sun covered`;
}

function SolarRow({ name, country, tz, v }: { name: string; country: string; tz: string; v: LocalSolarEclipse }) {
  return (
    <tr className="border-t border-border">
      <th scope="row" className="py-2 pr-4 text-left font-medium">
        {name}
        <span className="block text-sm font-normal text-muted">{country}</span>
      </th>
      <td className="py-2 pr-4 tabular-nums">{v.start.sunAltitude > 0 ? fmtTime(v.start.time, tz) : 'Sun rises eclipsed'}</td>
      <td className="py-2 pr-4 tabular-nums">{v.peak.sunAltitude > 0 ? fmtTime(v.peak.time, tz) : 'Sun down'}</td>
      <td className="py-2 pr-4 tabular-nums">{v.end.sunAltitude > 0 ? fmtTime(v.end.time, tz) : 'Sun sets eclipsed'}</td>
      <td className="py-2 pr-4 tabular-nums">{pct(v.obscuration)}</td>
      <td className="py-2">{v.central ? `${v.kind === 'total' ? 'Total' : 'Ring'} ${dur(v.central.start, v.central.end)}` : '—'}</td>
    </tr>
  );
}

function LunarTimes({ e, tz }: { e: LunarEclipse; tz: string | null | undefined }) {
  const rows: [string, Date][] = [
    ['Penumbral eclipse begins', e.penumbral.start],
    ...(e.partial ? ([['Partial eclipse begins', e.partial.start]] as [string, Date][]) : []),
    ...(e.total ? ([['Totality begins', e.total.start]] as [string, Date][]) : []),
    ['Greatest eclipse', e.peak],
    ...(e.total ? ([['Totality ends', e.total.end]] as [string, Date][]) : []),
    ...(e.partial ? ([['Partial eclipse ends', e.partial.end]] as [string, Date][]) : []),
    ['Penumbral eclipse ends', e.penumbral.end],
  ];
  return (
    <ol className="mt-4 grid list-none gap-2 p-0 sm:grid-cols-2">
      {rows.map(([label, t]) => (
        <li key={label} className="flex justify-between gap-4 border-t border-border pt-2">
          <span>{label}</span>
          <span className="tabular-nums">
            {tz === 'UTC' ? fmtUtcTime(t) : `${fmtDay(t, tz)}, ${fmtTime(t, tz)}`}
          </span>
        </li>
      ))}
    </ol>
  );
}

export default function EclipseEventPage() {
  const { date = '' } = useParams();
  const found = useMemo(() => eclipseOnDate(date), [date]);
  const title = found ? eclipseTitle(found.body, found.eclipse.kind, found.eclipse.peak) : null;
  usePageTitle(title ? `${title}: when and where` : 'Page not found');
  const nowMs = useNow(60_000);
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const { place, setPlace } = usePlace();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  // City tables are fixed astronomy, so they are safe in the prerendered page.
  const cities = useMemo(() => {
    if (!found) return null;
    if (found.body === 'solar') {
      const rows = ECLIPSE_CITIES.map((c) => ({ c, v: solarEclipseAt(found.eclipse.peak, c.lat, c.lon) }));
      const seen = rows
        .filter((r): r is { c: (typeof rows)[number]['c']; v: LocalSolarEclipse } => r.v !== null)
        .sort((a, b) => Number(!!b.v.central) - Number(!!a.v.central) || b.v.obscuration - a.v.obscuration);
      return { body: 'solar' as const, seen, unseen: rows.filter((r) => r.v === null).map((r) => r.c.name) };
    }
    const rows = ECLIPSE_CITIES.map((c) => ({ c, v: lunarEclipseView(found.eclipse as LunarEclipse, c.lat, c.lon) }));
    return {
      body: 'lunar' as const,
      seen: rows.filter((r) => r.v.visibility !== 'none').sort((a, b) => (a.v.visibility === 'all' ? -1 : 1) - (b.v.visibility === 'all' ? -1 : 1)),
      unseen: rows.filter((r) => r.v.visibility === 'none').map((r) => r.c.name),
    };
  }, [found]);

  const neighbours = useMemo(() => {
    if (!found) return null;
    const p = found.eclipse.peak.getTime();
    const all = [
      ...upcomingSolarEclipses(new Date(p - 3 * 365 * 86_400_000), 8).map((e) => ({ peak: e.peak, label: eclipseTitle('solar', e.kind, e.peak) })),
      ...upcomingLunarEclipses(new Date(p - 3 * 365 * 86_400_000), 8).map((e) => ({ peak: e.peak, label: eclipseTitle('lunar', e.kind, e.peak) })),
    ].sort((a, b) => a.peak.getTime() - b.peak.getTime());
    return {
      // Only eclipses still to come have pages (the site is rebuilt daily), so a past one gets no link.
      prev: [...all].reverse().find((e) => e.peak.getTime() < p - 86_400_000 && e.peak.getTime() > Date.now()),
      next: all.find((e) => e.peak.getTime() > p + 86_400_000),
    };
  }, [found]);

  // The path takes about 30 ms, so it is worked out in the browser rather than shipped in the page.
  const path = useMemo(() => (mounted && found?.body === 'solar' ? solarEclipsePath(found.eclipse.peak) : null), [mounted, found]);
  const longest = useMemo(() => {
    if (!found || found.body !== 'solar' || found.eclipse.latitude === null || found.eclipse.longitude === null) return null;
    const v = solarEclipseAt(found.eclipse.peak, found.eclipse.latitude, found.eclipse.longitude);
    return v?.central ? dur(v.central.start, v.central.end) : null;
  }, [found]);

  if (!found || !title || !cities) return <NotFound />;
  const e = found.eclipse;
  const past = e.peak.getTime() < now.getTime();
  const local =
    mounted && found.body === 'solar'
      ? solarEclipseAt(e.peak, place.lat, place.lon)
      : null;
  const localLunar = mounted && found.body === 'lunar' ? lunarEclipseView(e as LunarEclipse, place.lat, place.lon) : null;

  return (
    <article>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Sky', to: '/sky' }, { label: 'Eclipses', to: '/eclipses' }, { label: fmtUtcDate(e.peak) }]}
        title={title}
        lede={found.body === 'solar' ? SOLAR_LEDE[e.kind as keyof typeof SOLAR_LEDE] : LUNAR_LEDE[e.kind as keyof typeof LUNAR_LEDE]}
      />
      {past && <p className="mb-6 border-l-4 border-trace bg-surface px-4 py-3">This eclipse has happened. The times below are kept for reference.</p>}

      <dl className="grid gap-x-10 gap-y-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="border-t border-border pt-3">
          <dt className="text-sm text-muted">Date of greatest eclipse</dt>
          <dd className="mt-1 font-display text-xl">{fmtUtcDate(e.peak)}</dd>
        </div>
        <div className="border-t border-border pt-3">
          <dt className="text-sm text-muted">Time of greatest eclipse</dt>
          <dd className="mt-1 font-display text-xl tabular-nums">{fmtUtcTime(e.peak)}</dd>
        </div>
        {found.body === 'solar' ? (
          <div className="border-t border-border pt-3">
            <dt className="text-sm text-muted">Where it is greatest</dt>
            <dd className="mt-1 font-display text-xl">
              {found.eclipse.latitude !== null && found.eclipse.longitude !== null
                ? coord(found.eclipse.latitude, found.eclipse.longitude)
                : 'Near the edge of the Earth (partial only)'}
            </dd>
          </div>
        ) : (
          <div className="border-t border-border pt-3">
            <dt className="text-sm text-muted">{e.kind === 'total' ? 'Totality lasts' : 'Moon in the dark shadow'}</dt>
            <dd className="mt-1 font-display text-xl">
              {(e as LunarEclipse).total
                ? dur((e as LunarEclipse).total!.start, (e as LunarEclipse).total!.end)
                : (e as LunarEclipse).partial
                  ? `${pct((e as LunarEclipse).obscuration)} at most`
                  : 'None (penumbral only)'}
            </dd>
          </div>
        )}
        {longest && (
          <div className="border-t border-border pt-3">
            <dt className="text-sm text-muted">{e.kind === 'annular' ? 'Longest ring of fire' : 'Longest totality'}</dt>
            <dd className="mt-1 font-display text-xl">{longest}</dd>
          </div>
        )}
        {path && (
          <div className="border-t border-border pt-3">
            <dt className="text-sm text-muted">Path width at greatest eclipse</dt>
            <dd className="mt-1 font-display text-xl">
              {Math.round(path.widthKm)} km ({Math.round(path.widthKm * 0.621)} miles)
            </dd>
          </div>
        )}
      </dl>

      {found.body === 'solar' && (
        <section aria-labelledby="map-heading" className="mt-14">
          <h2 id="map-heading" className="text-3xl">
            {e.kind === 'partial' ? 'Where it can be seen' : e.kind === 'annular' ? 'Path of the ring of fire' : 'Path of totality'}
          </h2>
          <p className="mt-2 max-w-3xl text-muted">
            {e.kind === 'partial'
              ? 'Cities are shaded by how much of the Sun is covered: pale for a small bite, red for most of it.'
              : `Inside the ${e.kind === 'annular' ? 'amber' : 'violet'} band the eclipse is ${e.kind === 'annular' ? 'annular' : 'total'}; the dashed line is the centre, where it lasts longest. Outside the band it is partial. Cities are shaded by how much of the Sun is covered, and your place is the blue dot.`}
          </p>
          <div className="mt-5">
            {mounted ? (
              <Suspense fallback={<LoadingBlock label="Loading the map…" />}>
                <EclipsePathMap
                  path={path}
                  kind={e.kind as 'total' | 'annular' | 'hybrid' | 'partial'}
                  cities={
                    cities.body === 'solar'
                      ? cities.seen.map(({ c, v }) => ({
                          name: c.name,
                          lat: c.lat,
                          lon: c.lon,
                          coverage: (v as LocalSolarEclipse).obscuration,
                          central: !!(v as LocalSolarEclipse).central,
                        }))
                      : []
                  }
                  place={{ lat: place.lat, lon: place.lon, name: place.name }}
                  greatest={
                    found.eclipse.latitude !== null && found.eclipse.longitude !== null
                      ? [found.eclipse.latitude, found.eclipse.longitude]
                      : null
                  }
                  ariaLabel={`Map of the ${e.kind} solar eclipse of ${fmtUtcDate(e.peak)}. The table of city times below has the same information.`}
                />
              </Suspense>
            ) : (
              <LoadingBlock label="Loading the map…" />
            )}
          </div>
          {path && (
            <p className="mt-3 text-sm text-muted">
              The shadow touches the Earth from {fmtUtcTime(path.start)} to {fmtUtcTime(path.end)}. Path calculated from the geometry of the
              Moon’s shadow; near the edges, check the times for your exact spot with the place picker below.
            </p>
          )}
        </section>
      )}

      <section aria-labelledby="yours-heading" className="mt-14">
        <h2 id="yours-heading" className="text-3xl">
          From {mounted ? place.name : 'your place'}
        </h2>
        <PlacePicker place={place} setPlace={setPlace} now={now} />
        {!mounted ? (
          <p className="mt-2 text-muted">Calculating for your place…</p>
        ) : found.body === 'solar' ? (
          local ? (
            <div className="mt-4 border-l-4 border-trace bg-surface px-5 py-4">
              <p className="font-display text-2xl">{solarSummary(local)}</p>
              <p className="mt-2">
                Begins {fmtTime(local.start.time, place.tz)}, greatest at {fmtTime(local.peak.time, place.tz)}, ends{' '}
                {fmtTime(local.end.time, place.tz)} ({fmtDay(local.peak.time, place.tz)}, local time).
                {local.visibility === 'part' ? ' The Sun is below the horizon for part of it.' : ''}
              </p>
            </div>
          ) : (
            <p className="mt-4">
              Not visible from {place.name}: the Moon’s shadow misses it, or the Sun is down. Pick another place to check it.
            </p>
          )
        ) : (
          <div className="mt-4">
            <p className="font-medium">
              {localLunar?.visibility === 'all'
                ? `The Moon is up for the whole eclipse in ${place.name}.`
                : localLunar?.visibility === 'part'
                  ? `The Moon is up for part of the eclipse in ${place.name}.`
                  : `The Moon is below the horizon in ${place.name} during the eclipse.`}
            </p>
            {localLunar?.visibility !== 'none' && <LunarTimes e={e as LunarEclipse} tz={place.tz} />}
          </div>
        )}
      </section>

      {found.body === 'lunar' && (
        <section aria-labelledby="phases-heading" className="mt-14">
          <h2 id="phases-heading" className="text-3xl">
            Times for everyone (UTC)
          </h2>
          <p className="mt-2 max-w-2xl text-muted">A lunar eclipse happens at the same moment for everyone who can see the Moon.</p>
          <LunarTimes e={e as LunarEclipse} tz="UTC" />
        </section>
      )}

      <section aria-labelledby="cities-heading" className="mt-14">
        <h2 id="cities-heading" className="text-3xl">
          {found.body === 'solar' ? 'Local times in 44 cities' : 'Where the Moon is up for it'}
        </h2>
        {cities.body === 'solar' ? (
          <div className="mt-6 overflow-x-auto" role="region" aria-label="City eclipse times, scrolls sideways on small screens" tabIndex={0}>
            <table className="w-full min-w-[40rem] text-left">
              <caption className="sr-only">Local start, greatest and end times, Sun covered, and length of the total or ring phase</caption>
              <thead className="text-sm text-muted">
                <tr>
                  <th scope="col" className="py-2 pr-4 font-medium">City</th>
                  <th scope="col" className="py-2 pr-4 font-medium">Begins</th>
                  <th scope="col" className="py-2 pr-4 font-medium">Greatest</th>
                  <th scope="col" className="py-2 pr-4 font-medium">Ends</th>
                  <th scope="col" className="py-2 pr-4 font-medium">Sun covered</th>
                  <th scope="col" className="py-2 font-medium">{e.kind === 'annular' ? 'Ring of fire' : 'Totality'}</th>
                </tr>
              </thead>
              <tbody>
                {cities.seen.map(({ c, v }) => (
                  <SolarRow key={c.name} name={c.name} country={c.country} tz={c.tz} v={v as LocalSolarEclipse} />
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <ul className="mt-6 grid list-none gap-x-8 gap-y-2 p-0 sm:grid-cols-2 lg:grid-cols-3">
            {cities.seen.map(({ c, v }) => (
              <li key={c.name} className="flex justify-between gap-4 border-t border-border pt-2">
                <span>
                  {c.name}, {c.country}
                </span>
                <span className="text-muted">
                  {'visibility' in v && v.visibility === 'all' ? 'Whole eclipse' : 'Part of it'}, greatest {fmtTime(e.peak, c.tz)}
                </span>
              </li>
            ))}
          </ul>
        )}
        {cities.unseen.length > 0 && (
          <p className="mt-4 text-sm text-muted">Not visible from: {cities.unseen.join(', ')}.</p>
        )}
        <p className="mt-2 text-sm text-muted">Times are local, rounded to the minute, for sea level at the city centre.</p>
      </section>

      <section aria-labelledby="safety-heading" className="mt-14 max-w-3xl">
        <h2 id="safety-heading" className="text-3xl">
          {found.body === 'solar' ? 'Watching safely' : 'How to watch'}
        </h2>
        {found.body === 'solar' ? (
          <>
            <p className="mt-3">
              Never look at the Sun without proper eye protection, even when most of it is covered: the uncovered part can burn the retina
              without any pain. Use eclipse glasses or a handheld viewer that meets the ISO 12312-2 standard, or watch the Sun’s image
              projected through a pinhole. Ordinary sunglasses are not safe.
            </p>
            <p className="mt-3">
              {e.kind === 'total'
                ? 'Only during totality, when the Sun is completely covered, is it safe to look without protection. Put the glasses back on as soon as the first bright point of sunlight returns.'
                : 'There is no moment when it is safe to look without protection: even the ring of an annular eclipse is too bright.'}{' '}
              Cameras, binoculars and telescopes need a proper solar filter over the front.
            </p>
          </>
        ) : (
          <p className="mt-3">
            A lunar eclipse is safe to watch with the naked eye, binoculars or a telescope. Find a spot with a clear view of the Moon; a dark
            sky helps only a little, because the Moon is bright until the darkest part.
          </p>
        )}
      </section>

      <nav aria-label="Other eclipses" className="mt-14 flex flex-wrap justify-between gap-4 border-t border-border pt-6">
        {neighbours?.prev ? (
          <Link to={`/eclipses/${eclipseSlug(neighbours.prev.peak)}`}>← {neighbours.prev.label}</Link>
        ) : (
          <span />
        )}
        <Link to="/eclipses">All eclipses</Link>
        {neighbours?.next ? <Link to={`/eclipses/${eclipseSlug(neighbours.next.peak)}`}>{neighbours.next.label} →</Link> : <span />}
      </nav>

      <p className="mt-10 max-w-3xl text-sm text-muted">
        Calculated with astronomy-engine and checked against{' '}
        <a href="https://eclipse.gsfc.nasa.gov/eclipse.html" target="_blank" rel="noreferrer">
          NASA’s eclipse catalogue
        </a>
        . Eye safety advice follows{' '}
        <a href="https://science.nasa.gov/eclipses/safety/" target="_blank" rel="noreferrer">
          NASA’s eclipse safety guidance
        </a>
        .
      </p>
    </article>
  );
}
