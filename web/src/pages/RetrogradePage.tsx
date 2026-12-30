import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PageHeader } from '../components/PageHeader';
import { usePageTitle } from '../hooks/usePageTitle';
import { retrogrades, type Retrograde } from '../lib/batch8';

export default function RetrogradePage() {
  usePageTitle('Planet retrograde dates: when planets seem to move backwards');
  const [list, setList] = useState<Retrograde[] | null>(null);
  const [nowMs] = useState(() => Date.now());
  useEffect(() => {
    const id = setTimeout(() => setList(retrogrades(new Date(nowMs - 200 * 86_400_000), 200 + 730)), 30);
    return () => clearTimeout(id);
  }, [nowMs]);
  const fmt = (d: Date) => new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' }).format(d);
  const current = (list ?? []).filter((r) => r.start.getTime() <= nowMs && r.end.getTime() > nowMs);
  const upcoming = (list ?? []).filter((r) => r.start.getTime() > nowMs);

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'The planets', to: '/planets' }, { label: 'Retrograde dates' }]}
        title="Planet retrograde dates"
        lede="When each planet appears to stop and drift backwards against the stars over the next two years, and the simple geometry that causes it. Astronomy, not astrology."
      />

      {!list && <p className="mt-6">Working out planet motions…</p>}
      {list && (
        <>
          <section aria-labelledby="now-heading" className="mt-8 border-l-4 border-trace bg-surface px-5 py-5">
            <h2 id="now-heading" className="text-2xl">
              {current.length ? `In retrograde now: ${current.map((r) => r.planet).join(', ')}` : 'No planet is in retrograde right now'}
            </h2>
            {current.length > 0 && <p className="mt-2">{current.map((r) => `${r.planet} until ${fmt(r.end)}`).join('; ')}.</p>}
          </section>

          <section aria-labelledby="up-heading" className="mt-10">
            <h2 id="up-heading" className="text-2xl">Coming up</h2>
            <ul className="mt-3 max-w-2xl list-none p-0">
              {upcoming.map((r) => (
                <li key={`${r.planet}-${r.start.getTime()}`} className="flex flex-wrap justify-between gap-2 border-t border-border py-2">
                  <span className="font-medium">{r.planet}</span>
                  <span className="tabular-nums">{fmt(r.start)} to {fmt(r.end)}</span>
                </li>
              ))}
            </ul>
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
          Retrograde has no effect on Earth, people or electronics. See the planets’ real positions on the <Link to="/planetary-positions">solar system map</Link>.
        </p>
        <p className="mt-3 text-sm text-muted">Computed in your browser with astronomy-engine from each planet’s geocentric ecliptic longitude, day by day; dates can be a day off from almanacs.</p>
      </section>
    </div>
  );
}
