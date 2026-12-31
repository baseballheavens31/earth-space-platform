import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { nightSkyMonth, type MonthEventKind } from '@esi/core/month';
import { compassPoint } from '@esi/core/sky';
import { MonthNav, useMonthParam } from '../components/MonthNav';
import { PageHeader } from '../components/PageHeader';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { localMidnight, localYearMonth, shiftMonth } from '../lib/localDate';

const KIND_COLOR: Record<MonthEventKind, string> = {
  quarter: '#8a94a6',
  'moon-near': '#c8a46e',
  meteors: '#3a86ff',
  opposition: '#e4572e',
  elongation: '#e9c46a',
  'solar-eclipse': '#7b2d8b',
  'lunar-eclipse': '#7b2d8b',
  season: '#2a9d8f',
};
const LINK: Partial<Record<MonthEventKind, string>> = {
  quarter: '/moon-calendar',
  meteors: '/meteor-showers',
  opposition: '/planets',
  elongation: '/planets',
  'solar-eclipse': '/eclipses',
  'lunar-eclipse': '/eclipses',
  season: '/seasons',
};
const brightness = (m: number) => (m < -3 ? 'brilliant' : m < -1 ? 'very bright' : m < 0.5 ? 'bright' : m < 1.5 ? 'easy to see' : 'faint but visible');

export default function NightSkyMonthPage() {
  usePageTitle('Night sky this month');
  const nowMs = useNow(60 * 60_000);
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const { place, setPlace } = usePlace();
  const tz = mounted ? place.tz : 'UTC';
  const { year, month, go } = useMonthParam(localYearMonth(now, tz));

  const sky = useMemo(() => {
    if (!mounted) return null;
    const next = shiftMonth(year, month, 1);
    return nightSkyMonth(place.lat, place.lon, localMidnight(year, month, 1, tz), localMidnight(next.year, next.month, 1, tz));
  }, [mounted, year, month, tz, place.lat, place.lon]);

  const when = (d: Date) => new Intl.DateTimeFormat('en-US', { timeZone: tz ?? 'UTC', weekday: 'short', month: 'short', day: 'numeric' }).format(d);
  const clock = (d: Date) => new Intl.DateTimeFormat('en-US', { timeZone: tz ?? 'UTC', hour: 'numeric', minute: '2-digit' }).format(d);
  const evening = sky?.planets.filter((p) => p.evening) ?? [];
  const morning = sky?.planets.filter((p) => p.morning) ?? [];
  const hidden = sky?.planets.filter((p) => !p.evening && !p.morning) ?? [];
  const monthName = new Intl.DateTimeFormat('en-US', { month: 'long', timeZone: 'UTC' }).format(new Date(Date.UTC(year, month - 1, 15)));

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Sky', to: '/sky-tonight' }, { label: 'Night sky this month' }]}
        title="Night sky this month"
        lede="What to look for this month from your place: which planets are up after dark and before dawn, the Moon’s phases and close passes, meteor showers and eclipses, worked out for where you are."
      />
      <PlacePicker place={place} setPlace={setPlace} now={now} />
      <div className="mt-8">
        <MonthNav year={year} month={month} go={go} label="Choose month" />
      </div>

      {!sky && <p className="mt-6 text-muted">Working out the sky for your place…</p>}

      {sky && (
        <>
          <section aria-labelledby="planets-heading" className="mt-10">
            <h2 id="planets-heading" className="text-2xl">
              Planets in {monthName}
            </h2>
            <div className="mt-4 grid gap-x-10 gap-y-6 md:grid-cols-2">
              <div>
                <h3 className="font-display text-lg">In the evening</h3>
                {evening.length ? (
                  <ul className="mt-2 list-none space-y-2 p-0">
                    {evening.map((p) => (
                      <li key={p.name}>
                        <span className="font-medium">{p.name}</span>, {brightness(p.magnitude)}, {compassPoint(p.evening!.azimuth).toLowerCase()} at its highest (about{' '}
                        {Math.round(p.evening!.altitude)}° up), in {p.constellation}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-2 text-muted">No bright planets well placed in the evening.</p>
                )}
              </div>
              <div>
                <h3 className="font-display text-lg">Before dawn</h3>
                {morning.length ? (
                  <ul className="mt-2 list-none space-y-2 p-0">
                    {morning.map((p) => (
                      <li key={p.name}>
                        <span className="font-medium">{p.name}</span>, {brightness(p.magnitude)}, {compassPoint(p.morning!.azimuth).toLowerCase()}, about{' '}
                        {Math.round(p.morning!.altitude)}° up, in {p.constellation}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-2 text-muted">No bright planets well placed before dawn.</p>
                )}
              </div>
            </div>
            {hidden.length > 0 && (
              <p className="mt-4 text-sm text-muted">
                Too close to the Sun or too low to see well this month: {hidden.map((p) => p.name).join(', ')}.
              </p>
            )}
            <p className="mt-2 text-sm text-muted">Checked in the middle of the month; planets shift slowly, so this holds for most of it.</p>
          </section>

          <section aria-labelledby="dates-heading" className="mt-12">
            <h2 id="dates-heading" className="text-2xl">
              Dates to watch
            </h2>
            <ol className="mt-4 list-none p-0">
              {sky.events.map((e) => {
                const to = LINK[e.kind];
                return (
                  <li key={`${e.kind}-${e.time.toISOString()}-${e.title}`} className="grid grid-cols-[7.5rem_1fr] gap-4 border-t border-border py-3 sm:grid-cols-[10rem_1fr]">
                    <span>
                      <span className="block font-medium">{when(e.time)}</span>
                      <span className="block text-sm text-muted">{e.kind === 'moon-near' ? 'that night' : clock(e.time)}</span>
                    </span>
                    <span>
                      <span className="mr-2 inline-block h-2.5 w-2.5 rounded-full align-middle" style={{ background: KIND_COLOR[e.kind] }} aria-hidden="true" />
                      {to ? (
                        <Link to={to} className="font-medium underline-offset-4 hover:underline">
                          {e.title}
                        </Link>
                      ) : (
                        <span className="font-medium">{e.title}</span>
                      )}
                      {e.detail && <span className="block text-sm text-muted">{e.detail}</span>}
                    </span>
                  </li>
                );
              })}
            </ol>
          </section>
        </>
      )}

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">Getting the most from it</h2>
        <p className="mt-3">
          Give your eyes 15 to 20 minutes away from screens and lights. Planets shine steadily while stars twinkle, which is the quickest way to tell them apart. The
          “degrees up” figures are height above the horizon: your fist at arm’s length covers about 10°.
        </p>
        <p className="mt-3">
          Use the <Link to="/sky-chart">star chart</Link> to find anything on a given night, and the <Link to="/stargazing-forecast">stargazing forecast</Link> for clear skies.
        </p>
        <p className="mt-3 text-sm text-muted">Calculated with Astronomy Engine (VSOP87 planetary theory); no data is fetched for this page.</p>
      </section>
    </div>
  );
}
