import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { moonState, nextQuarters, type QuarterName } from '@esi/core/sky';
import { MonthNav, useMonthParam } from '../components/MonthNav';
import { MoonDisc } from '../components/MoonDisc';
import { PageHeader } from '../components/PageHeader';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { daysInMonth, localMidnight, localYearMonth } from '../lib/localDate';

const QUARTER: Record<QuarterName, string> = { new: 'New Moon', first: 'First quarter', full: 'Full Moon', last: 'Last quarter' };
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export default function MoonCalendarPage() {
  usePageTitle('Moon calendar');
  const nowMs = useNow(60 * 60_000);
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const { place, setPlace } = usePlace();
  // Prerendered HTML uses UTC; in the browser, the chosen place's time zone.
  const tz = mounted ? place.tz : 'UTC';
  const { year, month, go } = useMonthParam(localYearMonth(now, tz));
  const southern = mounted && place.lat < 0;

  const cal = useMemo(() => {
    const n = daysInMonth(year, month);
    const starts = Array.from({ length: n + 1 }, (_, i) => localMidnight(year, month, i + 1, tz));
    const quarters = nextQuarters(new Date(starts[0]!.getTime() - 1), 6).filter((q) => q.time < starts[n]!);
    const days = Array.from({ length: n }, (_, i) => {
      const noon = new Date((starts[i]!.getTime() + starts[i + 1]!.getTime()) / 2);
      const q = quarters.find((x) => x.time >= starts[i]! && x.time < starts[i + 1]!) ?? null;
      return { day: i + 1, moon: moonState(noon), quarter: q };
    });
    const firstWeekday = new Date(Date.UTC(year, month - 1, 1)).getUTCDay();
    return { days, quarters, firstWeekday };
  }, [year, month, tz]);

  const todayKey = new Intl.DateTimeFormat('en-CA', { timeZone: tz ?? 'UTC' }).format(now);
  const clock = (d: Date) => new Intl.DateTimeFormat('en-US', { timeZone: tz ?? 'UTC', weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }).format(d);

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Sky', to: '/sky' }, { label: 'Moon calendar' }]}
        title="Moon calendar"
        lede="The Moon’s phase on every day of the month, with the exact times of new Moon, first quarter, full Moon and last quarter in your time zone."
      />
      <PlacePicker place={place} setPlace={setPlace} now={now} />

      <div className="mt-8">
        <MonthNav year={year} month={month} go={go} label="Choose month" />
      </div>

      <ul className="mt-6 flex flex-wrap gap-x-8 gap-y-2 text-sm" aria-label="Main phases this month">
        {cal.quarters.map((q) => (
          <li key={q.time.toISOString()}>
            <span className="font-medium">{QUARTER[q.quarter]}</span> <span className="text-muted">{clock(q.time)}</span>
          </li>
        ))}
      </ul>

      <div className="mt-6 overflow-x-auto" tabIndex={0} role="region" aria-label="Moon calendar grid, scrolls sideways on small screens">
        <table className="w-full min-w-[36rem] table-fixed border-collapse text-center">
          <caption className="sr-only">Moon phase for each day</caption>
          <thead>
            <tr>
              {WEEKDAYS.map((d) => (
                <th key={d} scope="col" className="pb-2 text-sm font-normal text-muted">
                  {d}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: Math.ceil((cal.firstWeekday + cal.days.length) / 7) }, (_, w) => (
              <tr key={w}>
                {Array.from({ length: 7 }, (_, k) => {
                  const idx = w * 7 + k - cal.firstWeekday;
                  const d = cal.days[idx];
                  if (!d) return <td key={k} />;
                  const isToday = `${year}-${String(month).padStart(2, '0')}-${String(d.day).padStart(2, '0')}` === todayKey;
                  return (
                    <td key={k} className={`border border-border p-1 align-top ${isToday ? 'bg-surface outline outline-2 -outline-offset-2 outline-accent' : ''}`}>
                      <span className="block text-left text-sm font-medium">
                        {d.day}
                        {isToday && <span className="sr-only"> (today)</span>}
                      </span>
                      <span className="mx-auto block w-fit">
                        <MoonDisc fraction={d.moon.illuminatedFraction} waxing={d.moon.waxing} southern={southern} size={40} />
                      </span>
                      <span className="block text-xs text-muted">{Math.round(d.moon.illuminatedFraction * 100)}%</span>
                      {d.quarter && <span className="block text-xs font-medium leading-tight">{QUARTER[d.quarter.quarter]}</span>}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-sm text-muted">
        Shapes show the Moon at midday local time{southern ? ', as it looks from the southern hemisphere (lit side on the left while waxing)' : ', as it looks from the northern hemisphere'}. Percentages are how much of the disc is lit.
      </p>

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">Reading the calendar</h2>
        <p className="mt-3">
          From new Moon to full Moon the lit part grows (waxing); after full Moon it shrinks (waning). A full cycle takes about 29.5 days, so most months have one full
          Moon and a few have two. The days around new Moon are the darkest nights for stargazing and meteor showers.
        </p>
        <p className="mt-3">
          See the <Link to="/full-moons">full moon calendar</Link> for names, supermoons and moonrise times, or the <Link to="/stargazing">stargazing forecast</Link> for the
          best night this week.
        </p>
      </section>
    </div>
  );
}
