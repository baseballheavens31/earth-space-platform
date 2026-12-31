import { useId, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { moonState } from '@esi/core/sky';
import { PageHeader } from '../components/PageHeader';
import { usePageTitle } from '../hooks/usePageTitle';
import { birthdayMoons, fullMoonsBetween, phasesAround } from '../lib/birthdayMoon';
import { MOON_KM_AVG } from '../lib/batch8';

function MoonPic({ phaseDeg, size = 160 }: { phaseDeg: number; size?: number }) {
  // Lit part: a half disc plus an ellipse; phase 0 = new, 180 = full; waxing lit on the right (northern hemisphere view).
  const r = size / 2 - 4;
  const k = Math.cos((phaseDeg * Math.PI) / 180);
  const waxing = phaseDeg < 180;
  const rx = Math.abs(k) * r;
  const c = size / 2;
  const half = waxing ? `M${c},${c - r} A${r},${r} 0 0 1 ${c},${c + r}` : `M${c},${c - r} A${r},${r} 0 0 0 ${c},${c + r}`;
  const sweep = (waxing ? k > 0 : k < 0) ? 0 : 1;
  const ell = `A${rx},${r} 0 0 ${sweep} ${c},${c - r}`;
  return (
    <svg viewBox={`0 0 ${size} ${size}`} width={size} height={size} role="img" aria-label="The Moon’s phase on that date">
      <circle cx={c} cy={c} r={r} fill="#2a2f3a" />
      <path d={`${half} ${ell} Z`} fill="#f1ead8" />
    </svg>
  );
}

export default function MoonOnBirthdayPage() {
  usePageTitle('What was the Moon phase on my birthday?');
  const [sp, setSp] = useSearchParams();
  const id = useId();
  const date = sp.get('d') ?? '';
  const valid = /^\d{4}-\d{2}-\d{2}$/.test(date) && Number(date.slice(0, 4)) >= 1700 && Number(date.slice(0, 4)) <= 2200;
  const moon = useMemo(() => (valid ? moonState(new Date(`${date}T12:00:00Z`)) : null), [date, valid]);
  const next = useMemo(() => {
    if (!moon || !valid) return [];
    // Future birthdays with nearly the same phase: the Moon repeats on the same date every 19 years (the Metonic cycle).
    const [y, mo, d] = date.split('-').map(Number) as [number, number, number];
    const out: number[] = [];
    const thisYear = new Date().getUTCFullYear();
    for (let yr = Math.max(y + 1, thisYear); yr <= thisYear + 40 && out.length < 4; yr++) {
      const m = moonState(new Date(Date.UTC(yr, mo - 1, d, 12)));
      const diff = Math.abs(((m.phaseAngleDeg - moon.phaseAngleDeg + 540) % 360) - 180);
      if (diff < 15) out.push(yr);
    }
    return out;
  }, [moon, date, valid]);
  const around = useMemo(() => (valid ? phasesAround(new Date(`${date}T12:00:00Z`)) : null), [date, valid]);
  const years = useMemo(() => {
    if (!valid) return [];
    const [, mo, d] = date.split('-').map(Number) as [number, number, number];
    const today = new Date();
    const passed = today.getUTCMonth() + 1 > mo || (today.getUTCMonth() + 1 === mo && today.getUTCDate() >= d);
    return birthdayMoons(mo, d, today.getUTCFullYear() + (passed ? 1 : 0), 10);
  }, [date, valid]);
  const since = valid ? fullMoonsBetween(new Date(`${date}T12:00:00Z`), new Date()) : 0;
  const short = (d: Date) => new Intl.DateTimeFormat('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' }).format(d);
  const daysWord = (x: number) => {
    const n = Math.round(Math.abs(x));
    return n === 0 ? 'the same day as' : `${n} day${n === 1 ? '' : 's'} ${x < 0 ? 'after' : 'before'}`;
  };
  const fmt = valid ? new Intl.DateTimeFormat('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${date}T12:00:00Z`)) : '';

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Moon calendar', to: '/moon-calendar' }, { label: 'Moon on your birthday' }]}
        title="What was the Moon on my birthday?"
        lede="Enter any date from 1700 to 2200 to see the Moon’s phase that day, how much of it was lit, and the coming birthdays when the same Moon returns."
      />
      <form className="mt-6" onSubmit={(e) => e.preventDefault()}>
        <label htmlFor={id} className="block text-sm font-medium">Your birthday, or any date</label>
        <input id={id} type="date" min="1700-01-01" max="2200-12-31" value={date} onChange={(e) => setSp(e.target.value ? { d: e.target.value } : {}, { replace: true })} className="mt-1 rounded-lg border border-border bg-transparent px-3 py-2" />
      </form>

      {moon && (
        <section aria-labelledby="res-heading" aria-live="polite" className="mt-8 flex flex-wrap items-center gap-8 border-l-4 border-trace bg-surface px-5 py-5">
          <MoonPic phaseDeg={moon.phaseAngleDeg} />
          <div>
            <h2 id="res-heading" className="text-2xl">
              {fmt}: {moon.phaseName}
            </h2>
            <p className="mt-2">
              {Math.round(moon.illuminatedFraction * 100)}% lit, {moon.ageDays.toFixed(1)} days after new Moon, {moon.waxing ? 'growing' : 'shrinking'}.
            </p>
            {around && (
              <p className="mt-2">
                Born {daysWord(around.before.days)} the {around.before.kind} Moon of {short(around.before.date)}, and {daysWord(around.after.days)} the {around.after.kind} Moon of {short(around.after.date)}.
              </p>
            )}
            <p className="mt-2">
              The Moon was {Math.round(moon.distanceKm).toLocaleString('en-US')} km ({Math.round(moon.distanceKm * 0.6214).toLocaleString('en-US')} miles) away,{' '}
              {Math.abs(moon.distanceKm - MOON_KM_AVG) < 5000 ? 'close to its average distance' : moon.distanceKm < MOON_KM_AVG ? `${Math.round(MOON_KM_AVG - moon.distanceKm).toLocaleString('en-US')} km closer than average` : `${Math.round(moon.distanceKm - MOON_KM_AVG).toLocaleString('en-US')} km farther than average`}.
            </p>
            {next.length > 0 && <p className="mt-2">The same Moon returns on your birthday in {next.join(', ')}.</p>}
            {since > 0 && <p className="mt-2">About {since.toLocaleString('en-US')} full Moons have passed since then.</p>}
          </div>
        </section>
      )}

      {moon && years.length > 0 && (
        <section aria-labelledby="years-heading" className="mt-10">
          <h2 id="years-heading" className="text-2xl">The Moon on your next birthdays</h2>
          <div className="mt-4 overflow-x-auto">
            <table className="min-w-[24rem] text-left tabular-nums">
              <caption className="sr-only">Moon phase on each birthday for the next ten years</caption>
              <thead>
                <tr className="border-b border-border text-sm text-muted">
                  <th scope="col" className="py-2 pr-6 font-medium">Year</th>
                  <th scope="col" className="py-2 pr-6 font-medium">Phase</th>
                  <th scope="col" className="py-2 font-medium">Lit</th>
                </tr>
              </thead>
              <tbody>
                {years.map((y) => (
                  <tr key={y.year} className="border-b border-border">
                    <th scope="row" className="py-2 pr-6 font-normal">{y.year}{y.shifted ? ' (Feb 28)' : ''}</th>
                    <td className="py-2 pr-6">{y.phaseName}</td>
                    <td className="py-2">{Math.round(y.lit * 100)}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
      {!moon && date && <p className="mt-6">Enter a full date between 1700 and 2200.</p>}

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">Why the Moon on your birthday changes</h2>
        <p className="mt-3">
          The Moon goes through its phases every 29.5 days, which does not fit neatly into a 365-day year: twelve lunar months come up about 11 days short. So the phase
          on your birthday shifts each year, and only lines up again after 19 years, a pattern the ancient Greeks called the Metonic cycle.
        </p>
        <p className="mt-3">
          The phase is worked out for midday UTC; near a changeover the phase name can differ by a day depending on where you were born. See every phase this month
          on the <Link to="/moon-calendar">moon calendar</Link>.
        </p>
        <p className="mt-3 text-sm text-muted">Computed in your browser with astronomy-engine. Nothing you enter is sent anywhere.</p>
      </section>
    </div>
  );
}
