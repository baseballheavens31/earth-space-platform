import { useId, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { PageHeader } from '../components/PageHeader';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { ageOn, weightOn, WORLDS } from '../lib/batch4';

export default function PlanetWeightAgePage() {
  usePageTitle('Your weight and age on other planets');
  const nowMs = useNow(60 * 60_000);
  const [sp, setSp] = useSearchParams();
  const weightId = useId(), unitId = useId(), birthId = useId();
  const weight = Number(sp.get('w') ?? '150');
  const unit = sp.get('u') === 'kg' ? 'kg' : 'lb';
  const birth = sp.get('b') ?? '';
  const set = (k: string, v: string) => {
    const n = new URLSearchParams(sp);
    if (v) n.set(k, v);
    else n.delete(k);
    setSp(n, { replace: true });
  };
  const birthDate = /^\d{4}-\d{2}-\d{2}$/.test(birth) ? new Date(`${birth}T12:00:00Z`) : null;
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const validWeight = Number.isFinite(weight) && weight > 0 && weight < 2000;
  const fmt = new Intl.DateTimeFormat('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' });

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'The planets', to: '/planets' }, { label: 'Weight and age on other planets' }]}
        title="Your weight and age on other planets"
        lede="What a bathroom scale would say on the Moon, Mars or Jupiter, how old you would be in each planet’s years, and when your next birthday there falls."
      />

      <form className="mt-6 flex flex-wrap items-end gap-4" onSubmit={(e) => e.preventDefault()}>
        <div>
          <label htmlFor={weightId} className="block text-sm font-medium">Your weight on Earth</label>
          <input id={weightId} type="number" inputMode="decimal" min={1} max={1999} value={Number.isFinite(weight) ? weight : ''} onChange={(e) => set('w', e.target.value)} className="mt-1 w-32 rounded-lg border border-border bg-transparent px-3 py-2" />
        </div>
        <div>
          <label htmlFor={unitId} className="block text-sm font-medium">Units</label>
          <select id={unitId} value={unit} onChange={(e) => set('u', e.target.value)} className="mt-1 rounded-lg border border-border bg-transparent px-3 py-2">
            <option value="lb">pounds</option>
            <option value="kg">kilograms</option>
          </select>
        </div>
        <div>
          <label htmlFor={birthId} className="block text-sm font-medium">Your birthday (optional)</label>
          <input id={birthId} type="date" value={birth} max={now.toISOString().slice(0, 10)} onChange={(e) => set('b', e.target.value)} className="mt-1 rounded-lg border border-border bg-transparent px-3 py-2" />
        </div>
      </form>
      <p className="mt-2 text-sm text-muted">Nothing you enter leaves your browser; it only appears in this page’s address so you can share the result.</p>

      <div className="mt-8 overflow-x-auto" role="region" aria-label="Results, scrolls sideways on small screens" tabIndex={0}>
        <table className="w-full min-w-[36rem] text-left">
          <caption className="sr-only">Weight, age and next birthday on each world</caption>
          <thead className="text-sm text-muted">
            <tr>
              <th scope="col" className="py-2 pr-4 font-medium">World</th>
              <th scope="col" className="py-2 pr-4 font-medium">You would weigh</th>
              {birthDate && <th scope="col" className="py-2 pr-4 font-medium">Your age there</th>}
              {birthDate && <th scope="col" className="py-2 font-medium">Next birthday there</th>}
            </tr>
          </thead>
          <tbody>
            {WORLDS.map((w) => {
              const a = birthDate ? ageOn(birthDate, now, w) : null;
              return (
                <tr key={w.id} className="border-t border-border">
                  <th scope="row" className="py-3 pr-4 font-normal">
                    <span className="mr-2 inline-block h-3 w-3 rounded-full align-middle" style={{ background: w.color }} aria-hidden="true" />
                    {w.name}
                  </th>
                  <td className="py-3 pr-4 tabular-nums">{validWeight ? `${Math.round(weightOn(weight, w)).toLocaleString('en-US')} ${unit}` : '—'}</td>
                  {birthDate && <td className="py-3 pr-4 tabular-nums">{a ? (a.years < 10 ? a.years.toFixed(2) : a.years.toFixed(1)) : w.id === 'moon' ? 'Same as Earth' : '—'}</td>}
                  {birthDate && <td className="py-3">{a ? fmt.format(a.next) : '—'}</td>}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">Why your weight changes but not your mass</h2>
        <p className="mt-3">
          Your mass, the amount of you, is the same everywhere. Weight is how hard gravity pulls on that mass, and gravity depends on a world’s mass and size. The
          Moon has about a sixth of Earth’s pull, so a 150-pound person would read about 24 pounds there. Mars and Mercury pull about 38% as hard as Earth. Jupiter
          pulls more than twice as hard, though with no surface you would be weighed at the cloud tops.
        </p>
        <h2 className="mt-8 text-2xl">Why your age changes</h2>
        <p className="mt-3">
          A year is one trip around the Sun. Mercury makes the trip in 88 days, so you would have a birthday every three months. Neptune takes almost 165 Earth
          years, so nobody alive has turned one there. The Moon travels round the Sun with Earth, so its year is ours.
        </p>
        <p className="mt-3">
          See where each planet is on its orbit today on the <Link to="/planetary-positions">solar system map</Link>.
        </p>
        <p className="mt-3 text-sm text-muted">Gravity, year and day lengths from NASA’s Planetary Fact Sheet. Weights rounded; local gravity varies slightly across each world.</p>
      </section>
    </div>
  );
}
