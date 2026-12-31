import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { PageHeader } from '../components/PageHeader';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { milkyWayNights, type MilkyWayNight } from '../lib/batch8';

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
  const fmt = (d: Date) => new Intl.DateTimeFormat('en-US', { weekday: 'short', month: 'short', day: 'numeric', timeZone: place.tz ?? undefined }).format(d);
  const time = (d: Date) => new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit', timeZone: place.tz ?? undefined }).format(d);

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Stargazing', to: '/stargazing-forecast' }, { label: 'Milky Way calendar' }]}
        title="Milky Way calendar"
        lede="The nights over the next year when the bright core of our galaxy is above the horizon in a fully dark sky where you are, with no bright Moon in the way."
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
                Highest at about {time(next.bestTime)}, {Math.round(next.bestAlt)}° above the {place.lat >= 0 ? 'southern' : 'northern'} horizon, with {Math.round(next.moonFree / 60 * 10) / 10} hours of moon-free darkness.
              </p>
            )}
          </section>

          <section aria-labelledby="cal-heading" className="mt-10">
            <h2 id="cal-heading" className="text-2xl">Month by month</h2>
            <ul className="mt-3 max-w-3xl list-none p-0">
              {byMonth.map((m) => (
                <li key={m.key} className="border-t border-border py-3">
                  <span className="font-medium">{m.label}</span>:{' '}
                  {m.good.length === 0 ? (m.visible ? 'core up in darkness, but the Moon gets in the way' : 'core not visible at night') : `${m.good.length} good nights, best around ${m.good.slice(0, 3).map((n) => fmt(n.date)).join(', ')}`}
                </li>
              ))}
            </ul>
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
