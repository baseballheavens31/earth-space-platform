import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { PageHeader } from '../components/PageHeader';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { compassWord } from '../lib/planetParade';
import { milkyWayNights, milkyWaySeasons, type MilkyWayNight } from '../lib/batch8';

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

export default function MilkyWayCalendarPage() {
  usePageTitle('Milky Way calendar: best nights to see the galactic core');
  const nowMs = useNow(6 * 3_600_000);
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const { place, setPlace } = usePlace();
  const [nights, setNights] = useState<MilkyWayNight[] | null>(null);
  const day = Math.floor(nowMs / 86_400_000);
  useEffect(() => {
    setNights(null);
    const id = setTimeout(() => setNights(milkyWayNights(place.lat, place.lon, new Date(day * 86_400_000), 365)), 30);
    return () => clearTimeout(id);
  }, [place.lat, place.lon, day]);
  const byMonth = useMemo(() => {
    if (!nights) return [];
    const m = new Map<string, { key: string; label: string; visible: number; good: MilkyWayNight[] }>();
    for (const n of nights) {
      const d = n.date;
      const key = `${d.getUTCFullYear()}-${d.getUTCMonth()}`;
      const e = m.get(key) ?? { key, label: `${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`, visible: 0, good: [] };
      if (n.minutes >= 60) e.visible++;
      if (n.moonFree >= 60) e.good.push(n);
      m.set(key, e);
    }
    return [...m.values()];
  }, [nights]);
  const next = nights?.find((n) => n.moonFree >= 60);
  const seasons = useMemo(() => (nights ? milkyWaySeasons(nights) : []), [nights]);
  /** A month's best nights: most moon-free time first, then the core highest. */
  const top = (good: MilkyWayNight[]) => [...good].sort((a, b) => b.moonFree - a.moonFree || b.bestAlt - a.bestAlt);
  const hours = (min: number) => `${Math.round((min / 60) * 10) / 10} h`;
  const hoursLong = (min: number) => {
    const v = Math.round((min / 60) * 10) / 10;
    return `${v} ${v === 1 ? 'hour' : 'hours'}`;
  };
  const fmt = (d: Date) => new Intl.DateTimeFormat('en-US', { weekday: 'short', month: 'short', day: 'numeric', timeZone: place.tz ?? undefined }).format(d);
  const time = (d: Date) => new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit', timeZone: place.tz ?? undefined }).format(d);
  const dayFmt = (d: Date) => new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: place.tz ?? undefined }).format(d);
  // The window ends at the last 20-minute check, so it runs 20 minutes past it.
  const span = (n: MilkyWayNight) => (n.start && n.end ? `${time(n.start)} to ${time(new Date(n.end.getTime() + 20 * 60_000))}` : '');

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Stargazing', to: '/stargazing-forecast' }, { label: 'Milky Way calendar' }]}
        title="Milky Way calendar"
        lede="The nights over the next year when the bright core of our galaxy is above the horizon in a fully dark sky where you are, with no bright Moon in the way: the season, the best nights each month, what time to look and in which direction."
      />
      <PlacePicker place={place} setPlace={setPlace} now={now} />

      {!nights && <p className="mt-6">Working out a year of nights…</p>}
      {nights && (
        <>
          <section aria-labelledby="sum-heading" className="mt-8 border-l-4 border-trace bg-surface px-5 py-5">
            <h2 id="sum-heading" className="text-2xl">
              {next ? `Next good night: ${fmt(next.date)}` : `The galactic core does not rise high enough from ${place.name}`}
            </h2>
            {next?.bestTime && (
              <p className="mt-2">
                Core up in moon-free darkness from {span(next)}, highest at about {time(next.bestTime)}, {Math.round(next.bestAlt)}° up in the {compassWord(next.bestAz)}: {hoursLong(next.moonFree)} in all.
              </p>
            )}
            {seasons.length > 0 && (
              <p className="mt-2">
                Milky Way core season from {place.name}:{' '}
                {seasons.map((r) => `${dayFmt(r.from.date)} to ${dayFmt(r.to.date)}`).join(', then again ')}, the nights it is at least 10° up for an hour or more of full darkness.
              </p>
            )}
          </section>

          <section aria-labelledby="cal-heading" className="mt-10">
            <h2 id="cal-heading" className="text-2xl">Month by month</h2>
            <div className="mt-3 overflow-x-auto" tabIndex={0} role="region" aria-label="Milky Way month by month, scrolls sideways">
              <table className="w-full min-w-[40rem] max-w-4xl border-collapse text-left">
                <caption className="sr-only">Milky Way core visibility by month from {place.name}</caption>
                <thead>
                  <tr className="border-b border-border text-sm text-muted">
                    <th scope="col" className="py-2 pr-4 font-medium">Month</th>
                    <th scope="col" className="py-2 pr-4 font-medium">Good nights</th>
                    <th scope="col" className="py-2 pr-4 font-medium">Best nights</th>
                    <th scope="col" className="py-2 pr-4 font-medium">Core visible (best night)</th>
                    <th scope="col" className="py-2 font-medium">Highest</th>
                  </tr>
                </thead>
                <tbody>
                  {byMonth.map((m) => {
                    const best = top(m.good);
                    const b = best[0];
                    return (
                      <tr key={m.key} className="border-b border-border align-top">
                        <th scope="row" className="py-2 pr-4 font-medium">{m.label}</th>
                        <td className="py-2 pr-4 tabular-nums">{m.good.length}</td>
                        <td className="py-2 pr-4">
                          {b ? best.slice(0, 3).sort((x, y) => x.date.getTime() - y.date.getTime()).map((n) => fmt(n.date)).join(', ') : m.visible ? 'Moon in the way' : 'Core not up at night'}
                        </td>
                        <td className="py-2 pr-4 tabular-nums">{b ? `${span(b)} (${hours(b.moonFree)})` : '—'}</td>
                        <td className="py-2 tabular-nums">{b?.bestTime ? `${Math.round(b.bestAlt)}° ${compassWord(b.bestAz)}, ${time(b.bestTime)}` : '—'}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <p className="mt-2 text-sm text-muted">A good night has at least an hour with the core 10° or more up, the Sun 18° below the horizon and the Moon down or less than a quarter lit. Times in {place.name}’s time zone.</p>
          </section>
        </>
      )}

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">Seeing the Milky Way</h2>
        <p className="mt-3">
          The core, the brightest part of the Milky Way, lies in Sagittarius. From mid-northern latitudes it is best from about April to September, low in the south;
          in spring it rises before dawn, and by late summer it is up at dusk. You need a dark site away from city lights and about 20 minutes for your eyes to
          adjust. In a city you will not see it at all.
        </p>
        <p className="mt-3">
          Plan with the <Link to="/stargazing-forecast">stargazing forecast</Link> for clouds, and set your camera with the <Link to="/astrophotography-calculator">astrophotography calculator</Link>.
        </p>
        <p className="mt-3 text-sm text-muted">Computed in your browser: the galactic centre at least 10° up, Sun more than 18° below the horizon, Moon down or under 25% lit, checked every 20 minutes.</p>
      </section>
    </div>
  );
}
