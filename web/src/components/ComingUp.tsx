import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { upcomingShowerPeaks } from '@esi/core/meteors';
import { upcomingLunarEclipses, upcomingSolarEclipses } from '@esi/core/eclipses';
import { nextQuarters } from '@esi/core/sky';

const fmt = (d: Date) => new Intl.DateTimeFormat('en-US', { month: 'long', day: 'numeric', year: 'numeric' }).format(d);

/** What is next in the sky, worldwide. Loaded on demand so the astronomy code stays out of the main script. */
export default function ComingUp({ nowMs }: { nowMs: number }) {
  const day = new Date(nowMs).toISOString().slice(0, 10);
  const items = useMemo(() => {
    const from = new Date(`${day}T00:00:00Z`);
    const shower = upcomingShowerPeaks(from)[0]!;
    const solar = upcomingSolarEclipses(from, 1)[0]!;
    const lunar = upcomingLunarEclipses(from, 6).find((e) => e.kind !== 'penumbral') ?? upcomingLunarEclipses(from, 1)[0]!;
    const fullMoon = nextQuarters(from, 4).find((q) => q.quarter === 'full');
    return { shower, solar, lunar, fullMoon };
  }, [day]);

  return (
    <ul className="mt-4 grid list-none gap-0 border-t border-border p-0 sm:grid-cols-2 lg:grid-cols-4">
      <li className="border-b border-border py-4 pr-4">
        <p className="text-sm text-muted">Next meteor shower</p>
        <p className="mt-1 font-display text-xl">
          <Link to="/meteor-showers">{items.shower.shower.name}</Link>
        </p>
        <p className="text-sm">
          Peaks {fmt(items.shower.peak)}, {Math.round(items.shower.moonFraction * 100)}% Moon
        </p>
      </li>
      <li className="border-b border-border py-4 pr-4">
        <p className="text-sm text-muted">Next solar eclipse</p>
        <p className="mt-1 font-display text-xl">
          <Link to="/eclipses">{items.solar.kind.charAt(0).toUpperCase() + items.solar.kind.slice(1)} eclipse</Link>
        </p>
        <p className="text-sm">{fmt(items.solar.peak)}</p>
      </li>
      <li className="border-b border-border py-4 pr-4">
        <p className="text-sm text-muted">Next partial or total lunar eclipse</p>
        <p className="mt-1 font-display text-xl">
          <Link to="/eclipses">{items.lunar.kind.charAt(0).toUpperCase() + items.lunar.kind.slice(1)} eclipse</Link>
        </p>
        <p className="text-sm">{fmt(items.lunar.peak)}</p>
      </li>
      {items.fullMoon && (
        <li className="border-b border-border py-4 pr-4">
          <p className="text-sm text-muted">Next full Moon</p>
          <p className="mt-1 font-display text-xl">
            <Link to="/sky">
              {new Intl.DateTimeFormat('en-US', { weekday: 'long', month: 'long', day: 'numeric' }).format(items.fullMoon.time)}
            </Link>
          </p>
          <p className="text-sm">{items.fullMoon.time.getFullYear()}</p>
        </li>
      )}
    </ul>
  );
}
