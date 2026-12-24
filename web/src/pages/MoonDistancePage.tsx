import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { PageHeader } from '../components/PageHeader';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { fullMoons, MOON_KM_AVG, moonDistanceKm, nextApsides } from '../lib/batch8';

const mi = (km: number) => Math.round(km * 0.621371).toLocaleString('en-US');

export default function MoonDistancePage() {
  usePageTitle('How far away is the Moon right now? Distance and supermoons');
  const nowMs = useNow(60_000);
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const km = moonDistanceKm(now);
  const aps = useMemo(() => nextApsides(new Date(Math.floor(nowMs / 3_600_000) * 3_600_000), 6), [Math.floor(nowMs / 3_600_000)]);
  const fulls = useMemo(() => fullMoons(new Date(Math.floor(nowMs / 86_400_000) * 86_400_000), 13), [Math.floor(nowMs / 86_400_000)]);
  const fmt = (d: Date) => new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' }).format(d);
  const pct = ((km - 356_400) / (406_700 - 356_400)) * 100;
  const nextAps = aps[0];

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Moon calendar', to: '/moon-calendar' }, { label: 'Moon distance' }]}
        title="How far away is the Moon right now?"
        lede="The Moon’s distance from Earth this minute, when it is next closest and farthest, and which full moons this year are supermoons."
      />

      <section aria-labelledby="sum-heading" className="mt-8 border-l-4 border-trace bg-surface px-5 py-5">
        <h2 id="sum-heading" className="text-2xl">
          {mi(km)} miles ({Math.round(km).toLocaleString('en-US')} km)
        </h2>
        <p className="mt-2">
          {km < MOON_KM_AVG ? `${mi(MOON_KM_AVG - km)} miles closer` : `${mi(km - MOON_KM_AVG)} miles farther`} than average.{' '}
          {nextAps && `Heading for ${nextAps.kind} on ${fmt(nextAps.date)}, at ${mi(nextAps.km)} miles.`}
        </p>
        <div className="mt-4 max-w-xl" aria-hidden="true">
          <div className="relative h-2 rounded-full bg-border">
            <span className="absolute -top-1.5 h-5 w-5 rounded-full bg-[#f1ead8] ring-2 ring-trace" style={{ left: `calc(${Math.max(0, Math.min(100, pct))}% - 10px)` }} />
          </div>
          <div className="mt-2 flex justify-between text-sm text-muted">
            <span>Closest possible</span>
            <span>Farthest possible</span>
          </div>
        </div>
        <p className="mt-2 text-sm text-muted">Light from the Moon takes {(km / 299_792.458).toFixed(2)} seconds to reach you. Updated every minute.</p>
      </section>

      <div className="mt-10 grid gap-8 md:grid-cols-2">
        <section aria-labelledby="aps-heading">
          <h2 id="aps-heading" className="text-2xl">Closest and farthest</h2>
          <ul className="mt-3 list-none p-0">
            {aps.map((a) => (
              <li key={a.date.getTime()} className="flex flex-wrap justify-between gap-2 border-t border-border py-2">
                <span>{a.kind === 'perigee' ? 'Perigee (closest)' : 'Apogee (farthest)'}</span>
                <span className="tabular-nums">{fmt(a.date)}, {mi(a.km)} mi</span>
              </li>
            ))}
          </ul>
        </section>
        <section aria-labelledby="full-heading">
          <h2 id="full-heading" className="text-2xl">Full moons ahead</h2>
          <ul className="mt-3 list-none p-0">
            {fulls.map((f) => (
              <li key={f.date.getTime()} className="flex flex-wrap justify-between gap-2 border-t border-border py-2">
                <span>{new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' }).format(f.date)}{f.supermoon ? ' · supermoon' : f.micromoon ? ' · micromoon' : ''}</span>
                <span className="tabular-nums">{mi(f.km)} mi</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">Why the distance changes</h2>
        <p className="mt-3">
          The Moon’s orbit is an ellipse, so each month it swings from about 221,500 miles at perigee to about 252,700 at apogee. A full Moon near perigee looks
          about 14% wider and 30% brighter than one near apogee, which is what people call a supermoon; the name is popular, not official, and the cut-off varies. Here
          a supermoon is a full Moon closer than 362,000 km (225,000 miles).
        </p>
        <p className="mt-3">
          The Moon is also slowly drifting away, by about 1.5 inches (3.8 cm) a year, measured by bouncing lasers off mirrors left by Apollo astronauts. See the
          phases on the <Link to="/moon-calendar">moon calendar</Link>.
        </p>
        <p className="mt-3 text-sm text-muted">Computed in your browser with astronomy-engine; distances are centre to centre.</p>
      </section>
    </div>
  );
}
