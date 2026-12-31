import { useEffect, useId, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { PageHeader } from '../components/PageHeader';
import { usePageTitle } from '../hooks/usePageTitle';
import { retrogradeAt, retrogradeLoops, type Loop } from '../lib/retrogradeLoops';

const DAY = 86_400_000;

export default function RetrogradePage() {
  usePageTitle('Planet retrograde dates: when planets seem to move backwards');
  const [list, setList] = useState<Loop[] | null>(null);
  const [nowMs] = useState(() => Date.now());
  const [sp, setSp] = useSearchParams();
  const dateId = useId();
  useEffect(() => {
    const id = setTimeout(() => setList(retrogradeLoops(new Date(nowMs), 730)), 30);
    return () => clearTimeout(id);
  }, [nowMs]);
  const fmt = (d: Date) => new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' }).format(d);
  const fmtT = (d: Date) => new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' }).format(d);
  const current = (list ?? []).filter((r) => r.start.getTime() <= nowMs && r.end.getTime() > nowMs);
  const upcoming = (list ?? []).filter((r) => r.start.getTime() > nowMs);
  const mercury = upcoming.filter((r) => r.planet === 'Mercury').slice(0, 3);

  // Check any date: noon local time on the chosen day.
  const picked = /^\d{4}-\d{2}-\d{2}$/.test(sp.get('d') ?? '') ? sp.get('d')! : '';
  const [checked, setChecked] = useState<{ ymd: string; loops: Loop[] } | null>(null);
  useEffect(() => {
    if (!picked) return setChecked(null);
    const [y, m, d] = picked.split('-').map(Number) as [number, number, number];
    if (y < 1900 || y > 2100) return setChecked(null);
    const id = setTimeout(() => setChecked({ ymd: picked, loops: retrogradeAt(new Date(y, m - 1, d, 12)) }), 10);
    return () => clearTimeout(id);
  }, [picked]);
  const setDate = (v: string) => {
    const next = new URLSearchParams(sp);
    if (v) next.set('d', v);
    else next.delete('d');
    setSp(next, { replace: true });
  };
  const pickedWord = useMemo(() => {
    if (!picked) return '';
    const [y, m, d] = picked.split('-').map(Number) as [number, number, number];
    return new Intl.DateTimeFormat('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }).format(new Date(y, m - 1, d, 12));
  }, [picked]);
  const tzName = typeof Intl !== 'undefined' ? Intl.DateTimeFormat().resolvedOptions().timeZone : '';

  const detail = (r: Loop) =>
    `${r.days} days, sliding back ${r.backDeg.toFixed(1)}° in ${r.constellation}. ${
      r.middleKind === 'opposition' ? `Opposition, when it is closest and brightest and up all night, on ${fmt(r.middle)}.` : `Passes between Earth and the Sun (inferior conjunction) on ${fmt(r.middle)}, so it is hidden in the glare mid-loop.`
    }`;

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'The planets', to: '/planets' }, { label: 'Retrograde dates' }]}
        title="Planet retrograde dates"
        lede="When each planet appears to stop and drift backwards against the stars over the next two years, to the minute, how far it slides back, and the simple geometry that causes it. Astronomy, not astrology."
      />

      {!list && <p className="mt-6">Working out planet motions…</p>}
      {list && (
        <>
          <section aria-labelledby="now-heading" className="mt-8 border-l-4 border-trace bg-surface px-5 py-5">
            <h2 id="now-heading" className="text-2xl">
              {current.length ? `In retrograde now: ${current.map((r) => r.planet).join(', ')}` : 'No planet is in retrograde right now'}
            </h2>
            {current.length > 0 && (
              <ul className="mt-2 list-none p-0">
                {current.map((r) => (
                  <li key={r.planet} className="mt-1">
                    <span className="font-medium">{r.planet}</span> since {fmt(r.start)}, until {fmtT(r.end)} ({Math.max(1, Math.ceil((r.end.getTime() - nowMs) / DAY))} days to go).
                  </li>
                ))}
              </ul>
            )}
            {mercury[0] && (
              <p className="mt-3">
                Next Mercury retrograde: <span className="font-medium">{fmt(mercury[0].start)} to {fmt(mercury[0].end)}</span>
                {mercury.length > 1 && `, then ${mercury.slice(1).map((r) => `${fmt(r.start)} to ${fmt(r.end)}`).join(' and ')}`}.
              </p>
            )}
          </section>

          <section aria-labelledby="check-heading" className="mt-10">
            <h2 id="check-heading" className="text-2xl">Check a date</h2>
            <p className="mt-2 max-w-prose">Pick any day from 1900 to 2100, a birthday or a trip, to see which planets were or will be retrograde.</p>
            <div className="mt-3 flex flex-wrap items-end gap-3">
              <label htmlFor={dateId} className="flex flex-col text-sm">
                Date
                <input id={dateId} type="date" min="1900-01-01" max="2100-12-31" value={picked} onChange={(e) => setDate(e.target.value)} className="mt-1 rounded-lg border border-border bg-transparent px-3 py-2 text-base" />
              </label>
              {picked && (
                <button type="button" onClick={() => setDate('')} className="rounded-lg border border-border px-3 py-2">
                  Clear
                </button>
              )}
            </div>
            <div aria-live="polite" className="mt-4 max-w-3xl">
              {checked && checked.ymd === picked && (
                <>
                  <p className="text-lg">
                    {checked.loops.length
                      ? `On ${pickedWord}: ${checked.loops.map((r) => r.planet).join(', ')} retrograde.`
                      : `On ${pickedWord}: no planet retrograde, every one moving forward (east) against the stars.`}
                  </p>
                  {checked.loops.length > 0 && (
                    <ul className="mt-2 list-none p-0">
                      {checked.loops.map((r) => (
                        <li key={r.planet} className="border-t border-border py-2">
                          <span className="font-medium">{r.planet}</span>: {fmt(r.start)} to {fmt(r.end)}. <span className="text-muted">{detail(r)}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </>
              )}
            </div>
          </section>

          <section aria-labelledby="up-heading" className="mt-10">
            <h2 id="up-heading" className="text-2xl">Coming up</h2>
            <ul className="mt-3 max-w-3xl list-none p-0">
              {upcoming.map((r) => (
                <li key={`${r.planet}-${r.start.getTime()}`} className="grid gap-1 border-t border-border py-3 sm:grid-cols-[8rem_minmax(0,1fr)]">
                  <span className="font-medium">{r.planet}</span>
                  <span>
                    <span className="tabular-nums">
                      {fmtT(r.start)} to {fmtT(r.end)}
                    </span>
                    <span className="block text-sm text-muted">{detail(r)}</span>
                  </span>
                </li>
              ))}
            </ul>
            <p className="mt-2 text-sm text-muted">Times are when the planet stands still before turning, in your time zone{tzName ? ` (${tzName})` : ''}.</p>
          </section>
        </>
      )}

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">Why planets seem to go backwards</h2>
        <p className="mt-3">
          Every planet always orbits the same way. Retrograde is an illusion of perspective, like passing a slower car on the highway: for a while it seems to slide
          backwards against the distant hills. Earth overtakes the outer planets on its inside track, so Mars, Jupiter and the rest drift backwards for a few weeks or
          months around opposition, when they are closest and brightest. Mercury and Venus do it when they pass between us and the Sun.
        </p>
        <p className="mt-3">
          How often it happens depends on how fast Earth laps each planet: Mercury about three times a year for three weeks, Venus every 19 months for about six weeks,
          Mars every 26 months for ten to eleven weeks, and the slow outer planets once a year for four to five months. The nearer the planet, the bigger the loop it traces.
        </p>
        <p className="mt-3">
          Retrograde has no effect on Earth, people or electronics. See the planets’ real positions on the <Link to="/planetary-positions">solar system map</Link> and
          when two of them pass close together on <Link to="/planet-conjunctions">planet conjunctions</Link>.
        </p>
        <p className="mt-3 text-sm text-muted">Computed in your browser with astronomy-engine from each planet’s apparent longitude along the ecliptic, as seen from Earth’s centre; the turning points are found to the minute.</p>
      </section>
    </div>
  );
}
