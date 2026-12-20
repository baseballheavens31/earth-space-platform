import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { fullMoonNames, fullMoons, nextSeasonEvents } from '@esi/core/calendar';
import { eclipseSlug, upcomingLunarEclipses, upcomingSolarEclipses } from '@esi/core/eclipses';
import { upcomingShowerPeaks } from '@esi/core/meteors';

const SEASON: Record<string, string> = {
  marchEquinox: 'March equinox',
  juneSolstice: 'June solstice',
  septemberEquinox: 'September equinox',
  decemberSolstice: 'December solstice',
};

/** The next big sky dates, worked out in the browser. Each links to the page with the detail. */
export default function ComingUp({ nowMs }: { nowMs: number }) {
  const day = new Date(nowMs).toISOString().slice(0, 10);
  const items = useMemo(() => {
    const from = new Date(`${day}T00:00:00Z`);
    const out: { time: Date; title: string; to: string }[] = [];
    // The next central solar eclipse (total, annular or hybrid) is the big draw; partial ones are listed only if nothing bigger is near.
    const solar = upcomingSolarEclipses(from, 6);
    const central = solar.find((e) => e.kind !== 'partial');
    if (central) out.push({ time: central.peak, title: `${central.kind === 'total' ? 'Total' : central.kind === 'annular' ? 'Annular' : 'Hybrid'} solar eclipse`, to: `/eclipses/${eclipseSlug(central.peak)}` });
    // A total eclipse draws the most interest, so the next one is always shown, even behind an annular one.
    const total = solar.find((e) => e.kind === 'total');
    if (total && total !== central) out.push({ time: total.peak, title: 'Total solar eclipse', to: `/eclipses/${eclipseSlug(total.peak)}` });
    const lunar = upcomingLunarEclipses(from, 4).find((e) => e.kind !== 'penumbral');
    if (lunar) out.push({ time: lunar.peak, title: `${lunar.kind === 'total' ? 'Total' : 'Partial'} lunar eclipse`, to: `/eclipses/${eclipseSlug(lunar.peak)}` });
    const shower = upcomingShowerPeaks(from).sort((a, b) => a.peak.getTime() - b.peak.getTime())[0];
    if (shower) out.push({ time: shower.peak, title: `${shower.shower.name} meteor shower peak`, to: '/meteor-showers' });
    const fm = fullMoons(from, 1)[0];
    if (fm) {
      const name = fullMoonNames([{ time: fm.time, month: fm.time.getMonth(), year: fm.time.getFullYear() }])[0];
      out.push({ time: fm.time, title: `Full Moon: the ${name}${fm.size === 'supermoon' ? ', a supermoon' : ''}`, to: '/full-moons' });
    }
    const season = nextSeasonEvents(from, 1)[0];
    if (season) out.push({ time: season.time, title: SEASON[season.key] ?? 'Season change', to: '/seasons' });
    return out.sort((a, b) => a.time.getTime() - b.time.getTime());
  }, [day]);
  const date = (d: Date) => new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: d.getUTCFullYear() === new Date(nowMs).getUTCFullYear() ? undefined : 'numeric' }).format(d);
  const daysAway = (d: Date) => {
    const n = Math.round((d.getTime() - nowMs) / 86_400_000);
    return n <= 0 ? 'today' : n === 1 ? 'tomorrow' : `in ${n} days`;
  };

  return (
    <ul className="mt-4 grid list-none gap-x-8 gap-y-3 p-0 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((it) => (
        <li key={it.title} className="border-t border-border pt-3">
          <Link to={it.to} className="font-medium underline-offset-4 hover:underline">
            {it.title}
          </Link>
          <span className="block text-sm text-muted">
            {date(it.time)}, {daysAway(it.time)}
          </span>
        </li>
      ))}
    </ul>
  );
}
