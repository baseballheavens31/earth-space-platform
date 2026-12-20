import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { eclipseSlug, lunarEclipseView, solarEclipseAt, upcomingLunarEclipses, upcomingSolarEclipses } from '@esi/core/eclipses';
import { seasonsOf } from '@esi/core/calendar';
import { moonRiseSet, moonState, sunDay } from '@esi/core/sky';
import { CityAurora } from '../components/CityAurora';
import { PageHeader } from '../components/PageHeader';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { CITIES, cityBySlug, cityLabel, cityQuery, cityTitle, nearestCities } from '../lib/cities';
import { startOfLocalDay } from '../lib/places';
import NotFound from './NotFound';

const hm = (min: number) => `${Math.floor(min / 60)} h ${Math.round(min % 60)} min`;

export default function CityPage() {
  const { slug = '' } = useParams();
  const city = cityBySlug(slug);
  usePageTitle(city ? cityTitle(city) : 'Page not found');
  const nowMs = useNow(60_000);
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const tz = city?.tz ?? null;
  const clock = (d: Date | null) => (d ? new Intl.DateTimeFormat('en-US', { timeZone: tz ?? undefined, hour: 'numeric', minute: '2-digit' }).format(d) : '—');
  const day = (d: Date) => new Intl.DateTimeFormat('en-US', { timeZone: tz ?? undefined, month: 'long', day: 'numeric', year: 'numeric' }).format(d);

  // Today's Sun and Moon depend on the visitor's moment, so they are worked out after the page loads.
  const today = useMemo(() => {
    if (!city || !mounted) return null;
    const start = startOfLocalDay(now, city.tz);
    return { sun: sunDay(city.lat, city.lon, start), moon: moonState(now), moonRS: moonRiseSet(city.lat, city.lon, start) };
  }, [city, mounted, now]);

  // The year's pattern and coming eclipses are fixed astronomy, so they are in the prerendered page.
  const year = new Date().getUTCFullYear();
  const yearly = useMemo(() => {
    if (!city) return null;
    const months = Array.from({ length: 12 }, (_, m) => {
      const s = sunDay(city.lat, city.lon, startOfLocalDay(new Date(Date.UTC(year, m, 15, 12)), city.tz));
      return { m, min: s.dayLengthMin ?? (s.regime === 'polar-day' ? 1440 : 0) };
    });
    const ss = seasonsOf(year);
    const dec = sunDay(city.lat, city.lon, startOfLocalDay(ss.decemberSolstice, city.tz));
    const jun = sunDay(city.lat, city.lon, startOfLocalDay(ss.juneSolstice, city.tz));
    return { months, dec, jun, ss };
  }, [city, year]);

  const eclipses = useMemo(() => {
    if (!city) return null;
    // From today (the build day in the prerendered page; the visitor's day once it loads).
    const from = new Date(new Date().toISOString().slice(0, 10) + 'T00:00:00Z');
    const solar = upcomingSolarEclipses(from, 10)
      .map((e) => ({ e, v: solarEclipseAt(e.peak, city.lat, city.lon) }))
      .filter((x) => x.v)
      .slice(0, 3);
    const lunar = upcomingLunarEclipses(from, 10)
      .map((e) => ({ e, v: lunarEclipseView(e, city.lat, city.lon) }))
      .filter((x) => x.v.visibility !== 'none')
      .slice(0, 3);
    return { solar, lunar };
  }, [city, mounted]);

  if (!city || !yearly || !eclipses) return <NotFound />;
  const q = cityQuery(city);
  const maxMin = Math.max(...yearly.months.map((m) => m.min), 1);
  const north = city.lat >= 0;

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Cities', to: '/cities' }, { label: city.name }]}
        title={`${city.name}: Sun, Moon and sky`}
        lede={`Sunrise, sunset and the Moon in ${cityLabel(city)} today, how the day length changes through the year, and the next eclipses you can see from there. Times are local (${city.tz.replace(/_/g, ' ')}).`}
      />

      <section aria-labelledby="today-heading">
        <h2 id="today-heading" className="text-3xl">
          Today
        </h2>
        {!today ? (
          <p className="mt-3 text-muted">Working out today’s times…</p>
        ) : (
          <dl className="mt-5 grid gap-x-10 gap-y-5 sm:grid-cols-2 lg:grid-cols-4">
            <div className="border-t border-border pt-3">
              <dt className="text-sm text-muted">Sunrise</dt>
              <dd className="mt-1 font-display text-3xl">{clock(today.sun.sunrise)}</dd>
            </div>
            <div className="border-t border-border pt-3">
              <dt className="text-sm text-muted">Sunset</dt>
              <dd className="mt-1 font-display text-3xl">{clock(today.sun.sunset)}</dd>
            </div>
            <div className="border-t border-border pt-3">
              <dt className="text-sm text-muted">Day length</dt>
              <dd className="mt-1 font-display text-3xl">
                {today.sun.dayLengthMin !== null ? hm(today.sun.dayLengthMin) : today.sun.regime === 'polar-day' ? '24 h' : 'No sunrise'}
              </dd>
            </div>
            <div className="border-t border-border pt-3">
              <dt className="text-sm text-muted">Moon</dt>
              <dd className="mt-1 font-display text-2xl leading-snug">
                {today.moon.phaseName}, {Math.round(today.moon.illuminatedFraction * 100)}% lit
              </dd>
              <dd className="text-sm text-muted">
                Rises {clock(today.moonRS.moonrise)}, sets {clock(today.moonRS.moonset)}
              </dd>
            </div>
          </dl>
        )}
        <p className="mt-4">
          <Link to={`/sky?${q}`}>Twilight, planets tonight and the Moon in detail</Link> ·{' '}
          <Link to={`/light?${q}`}>golden hour</Link>
        </p>
      </section>

      {today && (
        <CityAurora
          name={city.name}
          lat={city.lat}
          lon={city.lon}
          query={q}
          daylight={today.sun.regime === 'polar-day' || (!!today.sun.sunrise && !!today.sun.sunset && nowMs > today.sun.sunrise.getTime() && nowMs < today.sun.sunset.getTime())}
        />
      )}

      <section aria-labelledby="year-heading" className="mt-14">
        <h2 id="year-heading" className="text-3xl">
          Day length through {year}
        </h2>
        <div className="mt-5 flex h-40 max-w-3xl items-end gap-1" role="img" aria-label={`Bar chart of day length on the 15th of each month in ${city.name}, from ${hm(Math.min(...yearly.months.map((m) => m.min)))} to ${hm(maxMin)}.`}>
          {yearly.months.map((m) => (
            <div key={m.m} className="flex h-full flex-1 flex-col items-center gap-1" aria-hidden="true">
              <div className="flex w-full flex-1 items-end">
                <div className="w-full rounded-t bg-[#f2b134]" style={{ height: `${Math.max(2, (m.min / maxMin) * 100)}%` }} />
              </div>
              <span className="text-xs text-muted">{new Intl.DateTimeFormat('en-US', { month: 'narrow', timeZone: 'UTC' }).format(new Date(Date.UTC(2000, m.m, 15)))}</span>
            </div>
          ))}
        </div>
        <dl className="mt-6 grid max-w-3xl gap-x-10 gap-y-4 sm:grid-cols-2">
          {(
            [
              [north ? 'Longest day' : 'Shortest day', yearly.ss.juneSolstice, yearly.jun],
              [north ? 'Shortest day' : 'Longest day', yearly.ss.decemberSolstice, yearly.dec],
            ] as const
          ).map(([label, date, s]) => (
            <div key={label} className="border-t border-border pt-3">
              <dt className="text-sm text-muted">
                {label}: {day(date)}
              </dt>
              <dd className="mt-1">
                {s.dayLengthMin !== null ? `${hm(s.dayLengthMin)} of daylight, sunrise ${clock(s.sunrise)}, sunset ${clock(s.sunset)}` : s.regime === 'polar-day' ? 'The Sun does not set' : 'The Sun does not rise'}
              </dd>
            </div>
          ))}
        </dl>
        <p className="mt-3 text-sm text-muted">
          <Link to={`/seasons?${q}`}>Solstices and equinoxes, and the earliest sunset</Link>
        </p>
      </section>

      <section aria-labelledby="eclipse-heading" className="mt-14">
        <h2 id="eclipse-heading" className="text-3xl">
          Next eclipses visible from {city.name}
        </h2>
        <div className="mt-5 grid max-w-4xl gap-8 sm:grid-cols-2">
          <div>
            <h3 className="font-display text-xl">Solar</h3>
            <ul className="mt-2 list-none p-0">
              {eclipses.solar.length === 0 && <li className="text-muted">None in the next few years.</li>}
              {eclipses.solar.map(({ e, v }) => (
                <li key={e.peak.toISOString()} className="border-t border-border py-2">
                  <Link to={`/eclipses/${eclipseSlug(e.peak)}?${q}`}>{day(v!.peak.time)}</Link>:{' '}
                  {v!.central ? `${v!.kind === 'total' ? 'total' : 'annular'} here` : `partial, ${Math.round(v!.obscuration * 100)}% of the Sun covered`}
                  , greatest at {clock(v!.peak.time)}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="font-display text-xl">Lunar</h3>
            <ul className="mt-2 list-none p-0">
              {eclipses.lunar.length === 0 && <li className="text-muted">None in the next few years.</li>}
              {eclipses.lunar.map(({ e, v }) => (
                <li key={e.peak.toISOString()} className="border-t border-border py-2">
                  <Link to={`/eclipses/${eclipseSlug(e.peak)}?${q}`}>{day(e.peak)}</Link>: {e.kind}, {v.visibility === 'all' ? 'the whole eclipse is visible' : 'part of it is visible'}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section aria-labelledby="more-heading" className="mt-14">
        <h2 id="more-heading" className="text-3xl">
          More for {city.name}
        </h2>
        <ul className="mt-4 grid max-w-3xl list-none gap-2 p-0 sm:grid-cols-2">
          <li><Link to={`/place?${q}`}>Everything for {city.name} on one page</Link></li>
          <li><Link to={`/space-weather?${q}`}>Aurora chances tonight</Link></li>
          <li><Link to={`/satellites?${q}`}>Space station passes</Link></li>
          <li><Link to={`/full-moons?${q}`}>Full moon dates and moonrise</Link></li>
          <li><Link to={`/meteor-showers?${q}`}>Meteor showers from here</Link></li>
          <li><Link to={`/tides?${q}`}>Tides (US coasts)</Link></li>
          <li><Link to={`/wildlife?${q}`}>Wildlife seen nearby</Link></li>
          <li><Link to={`/alerts?${q}`}>Alerts for {city.name}</Link></li>
        </ul>
      </section>

      <nav aria-labelledby="near-heading" className="mt-14">
        <h2 id="near-heading" className="text-2xl">
          Nearby cities
        </h2>
        <ul className="mt-3 flex list-none flex-wrap gap-x-5 gap-y-2 p-0">
          {nearestCities(city, 6).map((c) => (
            <li key={c.slug}>
              <Link to={`/cities/${c.slug}`}>{c.name}</Link>
            </li>
          ))}
          <li>
            <Link to="/cities">All {CITIES.length} cities</Link>
          </li>
        </ul>
      </nav>

      <p className="mt-12 max-w-3xl text-sm text-muted">
        Calculated with astronomy-engine for {city.lat.toFixed(2)}°, {city.lon.toFixed(2)}°. City location and time zone from{' '}
        <a href="https://www.geonames.org/" target="_blank" rel="noreferrer">
          GeoNames
        </a>{' '}
        (CC BY 4.0).
      </p>
    </div>
  );
}
