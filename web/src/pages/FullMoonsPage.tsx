import { FullMoonMonthsNav } from '../components/FullMoonMonthsNav';
import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { fullMoonNames, fullMoonRiseSet, fullMoons, MICROMOON_KM, SUPERMOON_KM } from '@esi/core/calendar';
import { eclipseSlug, upcomingLunarEclipses } from '@esi/core/eclipses';
import { PageHeader } from '../components/PageHeader';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { useReady } from '../lib/prerender';

const parts = (d: Date, tz: string) => {
  const p = new Intl.DateTimeFormat('en-US', { timeZone: tz, year: 'numeric', month: 'numeric' }).formatToParts(d);
  return { year: Number(p.find((x) => x.type === 'year')!.value), month: Number(p.find((x) => x.type === 'month')!.value) - 1 };
};
const fmtDate = (d: Date, tz: string) =>
  new Intl.DateTimeFormat('en-US', { timeZone: tz, weekday: 'short', month: 'long', day: 'numeric', year: 'numeric' }).format(d);
const fmtTime = (d: Date, tz: string) =>
  new Intl.DateTimeFormat('en-US', { timeZone: tz, hour: 'numeric', minute: '2-digit', timeZoneName: 'short' }).format(d);
const km = (n: number) => `${Math.round(n / 100) * 100}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',') + ' km';

export default function FullMoonsPage() {
  usePageTitle('Full moon calendar');
  const nowMs = useNow(60_000);
  const day = new Date(nowMs).toISOString().slice(0, 10);
  // In the prerendered HTML too: for New York (or the address's place) on the build day (lib/prerender.ts).
  const mounted = useReady();
  const { place, setPlace } = usePlace();
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  // The place's zone (New York's in the prerendered HTML); UTC for a place with no known zone.
  const tz = mounted && place.tz ? place.tz : 'UTC';

  const rows = useMemo(() => {
    const moons = fullMoons(new Date(`${day}T00:00:00Z`), 13);
    const names = fullMoonNames(moons.map((m) => ({ time: m.time, ...parts(m.time, tz) })));
    const eclipses = upcomingLunarEclipses(new Date(`${day}T00:00:00Z`), 4);
    return moons.map((m, i) => ({
      ...m,
      name: names[i],
      eclipse: eclipses.find((e) => Math.abs(e.peak.getTime() - m.time.getTime()) < 86_400_000) ?? null,
      riseSet: mounted ? fullMoonRiseSet(m.time, place.lat, place.lon) : null,
    }));
  }, [day, tz, mounted, place.lat, place.lon]);
  const clock = (d: Date | null) =>
    d ? new Intl.DateTimeFormat('en-US', { timeZone: tz, weekday: 'short', hour: 'numeric', minute: '2-digit' }).format(d) : '—';
  const next = rows[0]!;
  const closest = rows.reduce((a, b) => (b.distanceKm < a.distanceKm ? b : a));

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Sky', to: '/sky-tonight' }, { label: 'Full moons' }]}
        title="Full moon calendar"
        lede="Every full moon of the next twelve months, with the time where you are, its traditional name and how close it comes to Earth."
      />

      <section aria-labelledby="next-heading" className="border-l-4 border-trace bg-surface px-5 py-5">
        <h2 id="next-heading" className="text-sm font-medium text-muted">
          Next full moon
        </h2>
        <p className="mt-1 font-display text-3xl">
          {next.name}: {fmtDate(next.time, tz)}
        </p>
        <p className="mt-2">
          Exactly full at {fmtTime(next.time, tz)}, {km(next.distanceKm)} from Earth
          {next.size === 'supermoon'
            ? ', close enough to count as a supermoon'
            : next.size === 'micromoon'
              ? ', far enough to count as a micromoon'
              : ''}
          . The Moon looks full to the eye for about a day either side.
        </p>
        {next.riseSet && (
          <p className="mt-2">
            In {place.name} it rises {clock(next.riseSet.rise)} and sets {clock(next.riseSet.set)}.
          </p>
        )}
      </section>

      <PlacePicker place={place} setPlace={setPlace} now={now} />

      <section aria-labelledby="list-heading" className="mt-14">
        <h2 id="list-heading" className="text-3xl">
          The next 13 full moons
        </h2>
        <p className="mt-2 text-muted">
          Times in {tz === 'UTC' ? 'UTC' : `${place.name}’s time zone (${tz.replace(/_/g, ' ')})`}
          {mounted ? `, with moonrise and moonset for ${place.name}` : ''}.
        </p>
        <div className="mt-6 overflow-x-auto" role="region" aria-label="Full moon list, scrolls sideways on small screens" tabIndex={0}>
          <table className="w-full min-w-[44rem] text-left">
            <caption className="sr-only">Full moon dates, times, names, distance from Earth and notes</caption>
            <thead className="text-sm text-muted">
              <tr>
                <th scope="col" className="py-2 pr-4 font-medium">
                  Date
                </th>
                <th scope="col" className="py-2 pr-4 font-medium">
                  Time
                </th>
                <th scope="col" className="py-2 pr-4 font-medium">
                  Name
                </th>
                {mounted && (
                  <th scope="col" className="py-2 pr-4 font-medium">
                    Rises / sets
                  </th>
                )}
                <th scope="col" className="py-2 pr-4 font-medium">
                  Distance
                </th>
                <th scope="col" className="py-2 font-medium">
                  Note
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((m) => (
                <tr key={m.time.toISOString()} className="border-t border-border">
                  <td className="py-2 pr-4 tabular-nums">{fmtDate(m.time, tz)}</td>
                  <td className="py-2 pr-4 tabular-nums">{fmtTime(m.time, tz)}</td>
                  <th scope="row" className="py-2 pr-4 text-left font-medium">
                    {m.name}
                  </th>
                  {mounted && (
                    <td className="py-2 pr-4 tabular-nums">
                      {clock(m.riseSet?.rise ?? null)} / {clock(m.riseSet?.set ?? null)}
                    </td>
                  )}
                  <td className="py-2 pr-4 tabular-nums">{km(m.distanceKm)}</td>
                  <td className="py-2">
                    {[
                      m.size === 'supermoon' ? (m === closest ? 'Supermoon, closest of the year' : 'Supermoon') : null,
                      m.size === 'micromoon' ? 'Micromoon' : null,
                    ]
                      .filter(Boolean)
                      .join('; ')}
                    {m.eclipse && (
                      <>
                        {m.size ? '; ' : ''}
                        <Link to={`/eclipses/${eclipseSlug(m.eclipse.peak)}`}>{m.eclipse.kind} lunar eclipse</Link>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <FullMoonMonthsNav />
      <section aria-labelledby="explain-heading" className="mt-16">
        <h2 id="explain-heading" className="text-3xl">
          Supermoons, names and Blue Moons
        </h2>
        <dl className="mt-6 grid gap-x-10 gap-y-8 sm:grid-cols-2">
          <div className="border-t border-border pt-4">
            <dt className="font-display text-xl">Supermoon</dt>
            <dd className="mt-1 text-muted">
              The Moon’s orbit is an oval, so its distance changes by about 50,000 km. Here a full moon closer than {km(SUPERMOON_KM)} is a
              supermoon, and one farther than {km(MICROMOON_KM)} a micromoon. The closest full moon looks about 14% wider and 30% brighter
              than the farthest, a difference that is hard to notice without a side-by-side photo.
            </dd>
          </div>
          <div className="border-t border-border pt-4">
            <dt className="font-display text-xl">Where the names come from</dt>
            <dd className="mt-1 text-muted">
              The names are North American traditions collected and popularised by almanacs. The Harvest Moon is whichever full moon falls
              nearest the September equinox, and the Hunter’s Moon is the one after it. In the Southern Hemisphere the seasons, and many
              local names, are the other way round.
            </dd>
          </div>
          <div className="border-t border-border pt-4">
            <dt className="font-display text-xl">Blue Moon</dt>
            <dd className="mt-1 text-muted">
              The second full moon in one calendar month. Full moons come every 29.5 days, so this happens about every two and a half years.
              The Moon does not look blue. Because it depends on the date, a full moon can be a Blue Moon in one time zone and not in
              another.
            </dd>
          </div>
          <div className="border-t border-border pt-4">
            <dt className="font-display text-xl">One moment for everyone</dt>
            <dd className="mt-1 text-muted">
              The Moon is exactly full at a single instant, when it is opposite the Sun. Everyone sees the same phase; only the clock time
              and sometimes the date change with time zone.
            </dd>
          </div>
        </dl>
      </section>

      <p className="mt-12 max-w-3xl text-sm text-muted">
        Calculated with astronomy-engine. See also <Link to="/sky-tonight">tonight’s Moon phase and moonrise</Link>,{' '}
        <Link to="/eclipses">eclipses</Link> and <Link to="/seasons">solstices and equinoxes</Link>, or every sky event of the year on the{' '}
        <Link to="/astronomy-calendar">astronomy calendar</Link>.
      </p>
    </div>
  );
}
