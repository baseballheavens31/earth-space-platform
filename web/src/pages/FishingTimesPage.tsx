import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { moonState } from '@esi/core/sky';
import { PageHeader } from '../components/PageHeader';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { solunar, type Period } from '../lib/batch9';

export default function FishingTimesPage() {
  usePageTitle('Solunar fishing and hunting times today');
  const nowMs = useNow(15 * 60_000);
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const { place, setPlace } = usePlace();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const days = useMemo(() => {
    if (!mounted) return [];
    // Local midnight for the place, from its time zone.
    const parts = new Intl.DateTimeFormat('en-US', { timeZone: place.tz ?? undefined, hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(now);
    const h = Number(parts.find((p) => p.type === 'hour')?.value ?? 0), m = Number(parts.find((p) => p.type === 'minute')?.value ?? 0);
    const midnight = Math.floor((nowMs - (h * 60 + m) * 60_000) / 60_000) * 60_000;
    return Array.from({ length: 7 }, (_, i) => {
      const start = new Date(midnight + i * 86_400_000);
      return { start, periods: solunar(place.lat, place.lon, start), moon: moonState(new Date(start.getTime() + 12 * 3_600_000)) };
    });
  }, [mounted, place.lat, place.lon, place.tz, nowMs, now]);
  const fmt = (d: Date) => new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit', timeZone: place.tz ?? undefined }).format(d);
  const dayName = (d: Date) => new Intl.DateTimeFormat('en-US', { weekday: 'long', month: 'short', day: 'numeric', timeZone: place.tz ?? undefined }).format(d);
  const rating = (lit: number) => (lit > 0.9 || lit < 0.1 ? 'Best (near new or full Moon)' : lit > 0.75 || lit < 0.25 ? 'Good' : 'Average');
  const today = days[0];

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Moon calendar', to: '/moon-calendar' }, { label: 'Solunar times' }]}
        title="Solunar fishing and hunting times"
        lede="The traditional best times to fish and hunt each day, worked out from when the Moon is overhead, underfoot, rising and setting where you are, for the next seven days."
      />
      <PlacePicker place={place} setPlace={setPlace} now={now} />

      {today && (
        <section aria-labelledby="sum-heading" className="mt-8 border-l-4 border-trace bg-surface px-5 py-5">
          <h2 id="sum-heading" className="text-2xl">Today: {rating(today.moon.illuminatedFraction).toLowerCase()}</h2>
          <ul className="mt-3 list-none p-0">
            {today.periods.map((p: Period) => (
              <li key={p.start.getTime()} className="py-1">
                <strong>{p.kind === 'major' ? 'Major' : 'Minor'}</strong> {fmt(p.start)} to {fmt(p.end)} <span className="text-muted">({p.why.toLowerCase()})</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {days.length > 1 && (
        <section aria-labelledby="week-heading" className="mt-10">
          <h2 id="week-heading" className="text-2xl">The week ahead</h2>
          <ul className="mt-3 max-w-3xl list-none p-0">
            {days.slice(1).map((d) => (
              <li key={d.start.getTime()} className="border-t border-border py-3">
                <span className="font-medium">{dayName(d.start)}</span> <span className="text-sm text-muted">· {rating(d.moon.illuminatedFraction)} · {d.moon.phaseName}</span>
                <span className="block text-sm">
                  {d.periods.map((p) => `${p.kind === 'major' ? 'Major' : 'Minor'} ${fmt(p.start)}–${fmt(p.end)}`).join('; ')}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">About solunar tables</h2>
        <p className="mt-3">
          The solunar theory was put forward by John Alden Knight in 1926: fish and game are said to be most active when the Moon is overhead or underfoot (major
          periods, about two hours) and when it rises or sets (minor periods, about an hour), especially near new and full Moon. Many anglers swear by it, but
          scientific support is mixed; water temperature, light, weather and tides usually matter more.
        </p>
        <p className="mt-3">
          On the coast, check <Link to="/tide-times">tide times</Link>; for conditions, the <Link to="/wind-forecast">wind forecast</Link> and <Link to="/barometric-pressure">barometer</Link>.
        </p>
        <p className="mt-3 text-sm text-muted">Moon positions computed in your browser with astronomy-engine. Days run midnight to midnight in the place’s time zone; some days have only one major or minor period.</p>
      </section>
    </div>
  );
}
