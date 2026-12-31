import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { nextBestViewing, planetNow, PLANETS } from '@esi/core/solarsystem';
import { PageHeader } from '../components/PageHeader';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';

const fmtDate = (d: Date) => new Intl.DateTimeFormat('en-US', { month: 'long', day: 'numeric', year: 'numeric' }).format(d);
const brightness = (mag: number) =>
  mag < -2 ? 'Brilliant' : mag < 0 ? 'Very bright' : mag < 2 ? 'Bright' : mag < 6 ? 'Faint; dark sky needed' : 'Binoculars or telescope';
const VIEW: Record<string, string> = {
  opposition: 'Opposition: up all night and at its brightest',
  'evening elongation': 'Greatest evening elongation: best after sunset',
  'morning elongation': 'Greatest morning elongation: best before sunrise',
};

export default function SolarSystemPage() {
  usePageTitle('The planets now: distances and best viewing dates');
  const nowMs = useNow(10 * 60_000);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const day = new Date(nowMs).toISOString().slice(0, 10);
  const rows = useMemo(() => {
    if (!mounted) return [];
    const t = new Date(nowMs);
    const from = new Date(`${day}T00:00:00Z`);
    return PLANETS.map((n) => ({ now: planetNow(n, t), best: nextBestViewing(n, from) }));
  }, [mounted, nowMs, day]);
  const soonest = [...rows].sort((a, b) => a.best.time.getTime() - b.best.time.getTime())[0];

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Sky', to: '/sky-tonight' }, { label: 'The planets' }]}
        title="The planets now"
        lede="Where each planet is, how far away it is, how long its light takes to reach us, and the next date it is best placed for viewing."
      />

      {soonest && (
        <p
          className="mt-2 max-w-3xl border-l-4 border-trace-soft pl-5 font-display text-2xl leading-snug sm:text-3xl"
          style={{ fontWeight: 420 }}
        >
          Next best view: {soonest.now.name}, {soonest.best.kind === 'opposition' ? 'at opposition' : `at greatest ${soonest.best.kind}`} on{' '}
          {fmtDate(soonest.best.time)}.
        </p>
      )}

      <section aria-labelledby="now-heading" className="mt-12">
        <h2 id="now-heading" className="text-3xl">
          Right now
        </h2>
        {!mounted ? (
          <p className="mt-2 text-muted">Calculating planet positions…</p>
        ) : (
          <div className="mt-6 overflow-x-auto" role="region" aria-label="Planets now, scrolls sideways on small screens" tabIndex={0}>
            <table className="w-full min-w-[44rem] text-left">
              <caption className="sr-only">Distance, light travel time, brightness and constellation of each planet now</caption>
              <thead className="text-sm text-muted">
                <tr>
                  <th scope="col" className="py-2 pr-4 font-medium">
                    Planet
                  </th>
                  <th scope="col" className="py-2 pr-4 font-medium">
                    Distance from Earth
                  </th>
                  <th scope="col" className="py-2 pr-4 font-medium">
                    Light takes
                  </th>
                  <th scope="col" className="py-2 pr-4 font-medium">
                    Brightness
                  </th>
                  <th scope="col" className="py-2 font-medium">
                    In the constellation
                  </th>
                </tr>
              </thead>
              <tbody>
                {rows.map(({ now }) => (
                  <tr key={now.name} className="border-t border-border align-top">
                    <th scope="row" className="py-2 pr-4 font-display text-lg font-semibold">
                      {now.name}
                    </th>
                    <td className="py-2 pr-4 tabular-nums">
                      {(now.distanceKm / 1e6).toLocaleString('en-US', { maximumFractionDigits: 0 })} million km
                    </td>
                    <td className="py-2 pr-4 tabular-nums">
                      {now.lightMinutes < 60
                        ? `${now.lightMinutes.toFixed(1)} minutes`
                        : `${Math.floor(now.lightMinutes / 60)} h ${Math.round(now.lightMinutes % 60)} min`}
                    </td>
                    <td className="py-2 pr-4">
                      {now.elongation < 12 ? (
                        <span className="text-muted">Lost in the Sun's glare</span>
                      ) : (
                        <>
                          {brightness(now.magnitude)} <span className="text-sm text-muted">(magnitude {now.magnitude.toFixed(1)})</span>
                        </>
                      )}
                    </td>
                    <td className="py-2">{now.constellation}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <p className="mt-3 text-sm text-muted">
          Whether a planet is above your horizon tonight depends on where you are: see <Link to="/sky-tonight">tonight's sky</Link>. To remember
          them in order from the Sun, try a <Link to="/planetary-mnemonic">planetary mnemonic</Link>. Everything about the planets on this site is gathered on <Link to="/planetary-science">planetary science</Link>.
        </p>
      </section>

      {mounted && (
        <section aria-labelledby="best-heading" className="mt-16">
          <h2 id="best-heading" className="text-3xl">
            Next best viewing dates
          </h2>
          <ul className="mt-6 list-none space-y-3 p-0">
            {[...rows]
              .sort((a, b) => a.best.time.getTime() - b.best.time.getTime())
              .map(({ now, best }) => (
                <li key={now.name} className="grid gap-1 border-t border-border pt-3 sm:grid-cols-[10rem_12rem_minmax(0,1fr)] sm:gap-6">
                  <span className="font-display text-lg">{now.name}</span>
                  <span className="tabular-nums">{fmtDate(best.time)}</span>
                  <span className="text-muted">
                    {VIEW[best.kind]}
                    {best.elongation ? `, ${Math.round(best.elongation)}° from the Sun` : ''}.
                  </span>
                </li>
              ))}
          </ul>
        </section>
      )}

      <section aria-labelledby="terms-heading" className="mt-16">
        <h2 id="terms-heading" className="text-3xl">
          When to look for each planet
        </h2>
        <dl className="mt-6 grid gap-x-10 gap-y-8 sm:grid-cols-2">
          <div className="border-t border-border pt-4">
            <dt className="font-display text-xl">Opposition (Mars to Neptune)</dt>
            <dd className="mt-1 text-muted">
              Earth passes between the Sun and the planet. The planet rises at sunset, is highest around midnight and is at its brightest.
              The weeks around opposition are the best time to look.
            </dd>
          </div>
          <div className="border-t border-border pt-4">
            <dt className="font-display text-xl">Greatest elongation (Mercury and Venus)</dt>
            <dd className="mt-1 text-muted">
              The inner planets never stray far from the Sun. They are easiest to see when furthest from it: after sunset at an evening
              elongation, before sunrise at a morning one.
            </dd>
          </div>
          <div className="border-t border-border pt-4">
            <dt className="font-display text-xl">Magnitude</dt>
            <dd className="mt-1 text-muted">
              Astronomers' brightness scale runs backwards: smaller numbers are brighter. Venus can reach about −4.6; the faintest stars
              visible from a dark site are about 6.
            </dd>
          </div>
          <div className="border-t border-border pt-4">
            <dt className="font-display text-xl">Light travel time</dt>
            <dd className="mt-1 text-muted">
              Light from Neptune left more than four hours ago, so you see each planet as it was a little while back. It is also why signals
              to spacecraft take so long.
            </dd>
          </div>
        </dl>
      </section>

      <p className="mt-12 max-w-3xl text-sm text-muted">
        Calculated in your browser with astronomy-engine. Opposition times are checked against the National Astronomical Observatory of
        Japan's almanac and agree within 30 minutes.
      </p>
    </div>
  );
}
