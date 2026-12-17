import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { METEOR_SHOWERS, showerViewing, solarLongitudeTime, upcomingShowerPeaks } from '@esi/core/meteors';
import { PageHeader } from '../components/PageHeader';
import { MeteorShowers } from '../components/MeteorShowers';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';

const dayMonth = (d: Date) => new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', month: 'long', day: 'numeric' }).format(d);
const monthDay = (md: string) =>
  new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', month: 'short', day: 'numeric' }).format(new Date(`2001-${md}T12:00:00Z`));
const hemisphere = (dec: number) =>
  dec >= 30
    ? 'Mainly Northern Hemisphere'
    : dec <= -30
      ? 'Mainly Southern Hemisphere'
      : dec >= 10
        ? 'Best from the north; seen from both'
        : dec <= -10
          ? 'Best from the south; seen from both'
          : 'Both hemispheres';

export default function MeteorShowersPage() {
  usePageTitle('Meteor showers: when and where to look');
  const nowMs = useNow(60_000);
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const { place, setPlace } = usePlace();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  // The yearly calendar is evergreen: the peak falls on nearly the same date every year, so it is
  // computed for a fixed year and safe to bake into the prerendered page.
  const calendar = useMemo(
    () =>
      METEOR_SHOWERS.map((s) => ({ s, typical: solarLongitudeTime(s.solarLongitude, new Date('2027-01-01T00:00:00Z')) })).sort(
        (a, b) => a.typical.getTime() - b.typical.getTime(),
      ),
    [],
  );
  const next = useMemo(() => {
    if (!mounted) return null;
    const p = upcomingShowerPeaks(new Date(now.toISOString().slice(0, 10) + 'T00:00:00Z'))[0]!;
    return { p, v: showerViewing(p, place.lat, place.lon) };
  }, [mounted, now, place.lat, place.lon]);

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Sky', to: '/sky' }, { label: 'Meteor showers' }]}
        title="Meteor showers"
        lede="When each major shower peaks, how bright the Moon will be, and when to look from where you are. No telescope needed: just a dark sky, a wide view and patience."
      />

      <PlacePicker place={place} setPlace={setPlace} now={now} />

      {next && (
        <p
          className="mt-8 max-w-3xl border-l-4 border-trace-soft pl-5 font-display text-2xl leading-snug sm:text-3xl"
          style={{ fontWeight: 420 }}
        >
          Next up: the {next.p.shower.name}, peaking{' '}
          {new Intl.DateTimeFormat('en-US', { timeZone: place.tz ?? undefined, weekday: 'long', month: 'long', day: 'numeric' }).format(
            next.p.peak,
          )}
          {next.v.best
            ? ` under a ${Math.round(next.p.moonFraction * 100)}% Moon.`
            : `, though from ${place.name} it is hard to see this year.`}
        </p>
      )}

      <section aria-labelledby="peaks-heading" className="mt-12">
        <h2 id="peaks-heading" className="text-3xl">
          Upcoming peaks from {mounted ? place.name : 'your place'}
        </h2>
        {mounted ? <MeteorShowers place={place} now={now} /> : <p className="mt-2 text-muted">Calculating for your place…</p>}
      </section>

      <section aria-labelledby="calendar-heading" className="mt-16">
        <h2 id="calendar-heading" className="text-3xl">
          The yearly meteor shower calendar
        </h2>
        <p className="mt-2 max-w-3xl text-muted">
          Showers return on about the same dates every year, because Earth crosses the same streams of comet and asteroid dust at the same
          point in its orbit. Peak dates can shift by a day between years.
        </p>
        <div
          className="mt-6 overflow-x-auto"
          role="region"
          aria-label="Meteor shower calendar, scrolls sideways on small screens"
          tabIndex={0}
        >
          <table className="w-full min-w-[44rem] text-left">
            <caption className="sr-only">Major annual meteor showers with typical peak, activity, rate and source</caption>
            <thead className="text-sm text-muted">
              <tr>
                <th scope="col" className="py-2 pr-4 font-medium">
                  Shower
                </th>
                <th scope="col" className="py-2 pr-4 font-medium">
                  Typical peak
                </th>
                <th scope="col" className="py-2 pr-4 font-medium">
                  Active
                </th>
                <th scope="col" className="py-2 pr-4 font-medium">
                  Peak rate (ZHR)
                </th>
                <th scope="col" className="py-2 pr-4 font-medium">
                  Where
                </th>
                <th scope="col" className="py-2 font-medium">
                  Comes from
                </th>
              </tr>
            </thead>
            <tbody>
              {calendar.map(({ s, typical }) => (
                <tr key={s.code} className="border-t border-border align-top">
                  <th scope="row" className="py-2 pr-4 font-display text-lg font-semibold">
                    {s.name}
                  </th>
                  <td className="py-2 pr-4">{dayMonth(typical)}</td>
                  <td className="py-2 pr-4">
                    {monthDay(s.activity[0])} to {monthDay(s.activity[1])}
                  </td>
                  <td className="py-2 pr-4 tabular-nums">{s.zhr}</td>
                  <td className="py-2 pr-4">{hemisphere(s.decDeg)}</td>
                  <td className="py-2">{s.parent}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section aria-labelledby="how-heading" className="mt-16">
        <h2 id="how-heading" className="text-3xl">
          How to watch
        </h2>
        <dl className="mt-6 grid gap-x-10 gap-y-8 sm:grid-cols-2">
          <div className="border-t border-border pt-4">
            <dt className="font-display text-xl">Get away from lights</dt>
            <dd className="mt-1 text-muted">
              City lights can hide nine in ten meteors. Even a short drive to a park or the countryside makes a large difference.
            </dd>
          </div>
          <div className="border-t border-border pt-4">
            <dt className="font-display text-xl">Give your eyes 20 minutes</dt>
            <dd className="mt-1 text-muted">
              Night vision takes time to build and a single phone screen resets it. Dim your screen or use a red light.
            </dd>
          </div>
          <div className="border-t border-border pt-4">
            <dt className="font-display text-xl">Look up, not at the radiant</dt>
            <dd className="mt-1 text-muted">
              Meteors appear all over the sky; only their paths point back to the radiant. Lie back and take in as much sky as you can.
            </dd>
          </div>
          <div className="border-t border-border pt-4">
            <dt className="font-display text-xl">Expect fewer than the ZHR</dt>
            <dd className="mt-1 text-muted">
              The zenithal hourly rate assumes a perfect sky with the radiant overhead. Moonlight, haze and a low radiant all reduce what
              you see.
            </dd>
          </div>
        </dl>
      </section>

      <p className="mt-12 max-w-3xl text-sm text-muted">
        Shower data from the{' '}
        <a href="https://www.imo.net/resources/calendar/" target="_blank" rel="noreferrer">
          International Meteor Organization
        </a>
        . See also <Link to="/eclipses">eclipses</Link> and <Link to="/sky">tonight's Sun, Moon and planets</Link>.
      </p>
    </div>
  );
}
