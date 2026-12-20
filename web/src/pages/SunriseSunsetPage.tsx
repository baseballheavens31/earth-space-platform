import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { sunDay } from '@esi/core/sky';
import { MonthNav, useMonthParam } from '../components/MonthNav';
import { PageHeader } from '../components/PageHeader';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { daysInMonth, localMidnight, localYearMonth } from '../lib/localDate';

const hm = (min: number) => `${Math.floor(min / 60)}h ${String(Math.round(min % 60)).padStart(2, '0')}m`;

export default function SunriseSunsetPage() {
  usePageTitle('Sunrise and sunset times');
  const nowMs = useNow(60 * 60_000);
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const { place, setPlace } = usePlace();
  const tz = mounted ? place.tz : 'UTC';
  const { year, month, go } = useMonthParam(localYearMonth(now, tz));

  const rows = useMemo(() => {
    // Rise and set times depend on the place, so they are worked out in the browser only.
    if (!mounted) return [];
    const n = daysInMonth(year, month);
    let prev: number | null = null;
    const prevStart = localMidnight(year, month, 0 + 1, tz);
    const before = sunDay(place.lat, place.lon, new Date(prevStart.getTime() - 86_400_000)).dayLengthMin;
    prev = before;
    return Array.from({ length: n }, (_, i) => {
      const start = localMidnight(year, month, i + 1, tz);
      const s = sunDay(place.lat, place.lon, start);
      const change = s.dayLengthMin !== null && prev !== null ? s.dayLengthMin - prev : null;
      prev = s.dayLengthMin;
      return { day: i + 1, start, s, change };
    });
  }, [mounted, year, month, tz, place.lat, place.lon]);

  const clock = (d: Date | null) => (d ? new Intl.DateTimeFormat('en-US', { timeZone: tz ?? 'UTC', hour: 'numeric', minute: '2-digit' }).format(d) : '—');
  const weekday = (d: Date) => new Intl.DateTimeFormat('en-US', { timeZone: tz ?? 'UTC', weekday: 'short' }).format(d);
  const todayKey = new Intl.DateTimeFormat('en-CA', { timeZone: tz ?? 'UTC' }).format(now);
  const longest = rows.reduce<(typeof rows)[number] | null>((a, r) => ((r.s.dayLengthMin ?? -1) > (a?.s.dayLengthMin ?? -1) ? r : a), null);
  const shortest = rows.reduce<(typeof rows)[number] | null>((a, r) => ((r.s.dayLengthMin ?? 1e9) < (a?.s.dayLengthMin ?? 1e9) ? r : a), null);
  const first = rows[0]?.s.dayLengthMin;
  const last = rows[rows.length - 1]?.s.dayLengthMin;
  const monthName = new Intl.DateTimeFormat('en-US', { month: 'long', timeZone: 'UTC' }).format(new Date(Date.UTC(year, month - 1, 15)));

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Sky', to: '/sky' }, { label: 'Sunrise and sunset' }]}
        title="Sunrise and sunset times"
        lede="Sunrise, sunset, first light, last light and day length for every day of the month at your place, ready to print."
      />
      <div className="print:hidden">
        <PlacePicker place={place} setPlace={setPlace} now={now} />
      </div>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
        <div className="print:hidden">
          <MonthNav year={year} month={month} go={go} label="Choose month" />
        </div>
        <button type="button" onClick={() => window.print()} className="rounded-lg border border-border px-4 py-2 hover:border-accent print:hidden">
          Print this month
        </button>
      </div>
      <h2 className="mt-6 text-2xl">
        {monthName} {year} in {mounted ? place.name : 'your place'}
      </h2>

      {!mounted && <p className="mt-4 text-muted">Working out times for your place…</p>}

      {mounted && first != null && last != null && (
        <p className="mt-2 max-w-prose">
          Days {last > first ? 'get longer' : 'get shorter'} by {hm(Math.abs(last - first))} over the month
          {longest && shortest && longest !== shortest
            ? `, from ${hm(shortest.s.dayLengthMin ?? 0)} to ${hm(longest.s.dayLengthMin ?? 0)} of daylight`
            : ''}
          .
        </p>
      )}

      {mounted && (
        <div className="mt-4 overflow-x-auto" tabIndex={0} role="region" aria-label="Sunrise and sunset table, scrolls sideways on small screens">
          <table className="w-full min-w-[40rem] border-collapse text-left text-sm tabular-nums">
            <caption className="sr-only">
              Sun times for {monthName} {year} in {place.name}
            </caption>
            <thead className="text-muted">
              <tr className="border-b border-border">
                <th scope="col" className="py-2 pr-3 font-normal">Day</th>
                <th scope="col" className="py-2 pr-3 font-normal">First light</th>
                <th scope="col" className="py-2 pr-3 font-normal">Sunrise</th>
                <th scope="col" className="py-2 pr-3 font-normal">Solar noon</th>
                <th scope="col" className="py-2 pr-3 font-normal">Sunset</th>
                <th scope="col" className="py-2 pr-3 font-normal">Last light</th>
                <th scope="col" className="py-2 pr-3 font-normal">Day length</th>
                <th scope="col" className="py-2 font-normal">Change</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => {
                const key = `${year}-${String(month).padStart(2, '0')}-${String(r.day).padStart(2, '0')}`;
                const today = key === todayKey;
                return (
                  <tr key={r.day} className={`border-b border-border/60 ${today ? 'bg-surface font-medium' : ''}`}>
                    <th scope="row" className="py-1.5 pr-3 text-left font-normal">
                      {weekday(new Date(r.start.getTime() + 12 * 3_600_000))} {r.day}
                      {today && <span className="ml-1 text-xs text-muted">today</span>}
                    </th>
                    <td className="py-1.5 pr-3">{clock(r.s.civilDawn)}</td>
                    <td className="py-1.5 pr-3">{r.s.regime === 'polar-night' ? 'Sun stays down' : r.s.regime === 'polar-day' ? 'Sun stays up' : clock(r.s.sunrise)}</td>
                    <td className="py-1.5 pr-3">{clock(r.s.solarNoon)}</td>
                    <td className="py-1.5 pr-3">{r.s.regime === 'normal' ? clock(r.s.sunset) : '—'}</td>
                    <td className="py-1.5 pr-3">{clock(r.s.civilDusk)}</td>
                    <td className="py-1.5 pr-3">{r.s.dayLengthMin != null ? hm(r.s.dayLengthMin) : r.s.regime === 'polar-day' ? '24h' : r.s.regime === 'polar-night' ? '0h' : '—'}</td>
                    <td className="py-1.5">
                      {r.change == null ? '—' : `${r.change >= 0 ? '+' : '−'}${Math.floor(Math.abs(r.change))}m ${String(Math.round((Math.abs(r.change) % 1) * 60)).padStart(2, '0')}s`}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <section className="mt-12 max-w-prose print:hidden">
        <h2 className="text-2xl">What the times mean</h2>
        <p className="mt-3">
          Sunrise and sunset are when the top of the Sun touches the horizon, allowing for the way air bends light. First and last light are civil twilight, when the
          Sun is 6° below the horizon and there is enough light to see outdoors without lamps. Solar noon is when the Sun is highest. Hills, buildings and your height
          above sea level can shift what you see by a few minutes.
        </p>
        <p className="mt-3">
          For golden hour and blue hour see <Link to="/light">light and rainbows</Link>; for why days lengthen and shorten, <Link to="/seasons">the seasons</Link>.
        </p>
      </section>
    </div>
  );
}
