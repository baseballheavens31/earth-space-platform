import { useId, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { PageHeader } from '../components/PageHeader';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { ageOn, weightOn, WORLDS } from '../lib/batch4';
import { EXTRA_WORLDS, formatJump, gravityVsEarth, jumpThere, TYPICAL_JUMP, type ExtraWorld } from '../lib/planetWeight';

export default function PlanetWeightAgePage() {
  usePageTitle('Your weight and age on other planets');
  const nowMs = useNow(60 * 60_000);
  const [sp, setSp] = useSearchParams();
  const weightId = useId(), unitId = useId(), birthId = useId(), moreId = useId();
  const more = sp.get('more') === '1';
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
  const worlds: ExtraWorld[] = more ? [...WORLDS, ...EXTRA_WORLDS] : WORLDS;
  const jumpUnit = unit === 'kg' ? 'cm' : 'in';
  const earthJump = unit === 'kg' ? TYPICAL_JUMP.cm : TYPICAL_JUMP.in;
  const w = (id: string) => WORLDS.find((x) => x.id === id)!;
  const kgOrLb = (v: number) => `${Math.round(v).toLocaleString('en-US')} ${unit}`;
  const mars = birthDate ? ageOn(birthDate, now, w('mars')) : null;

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
      <div className="mt-3 flex items-center gap-2">
        <input id={moreId} type="checkbox" checked={more} onChange={(e) => set('more', e.target.checked ? '1' : '')} className="h-4 w-4" />
        <label htmlFor={moreId}>Add the Sun, Jupiter’s and Saturn’s big moons, Triton and Ceres</label>
      </div>
      <p className="mt-2 text-sm text-muted">Nothing you enter leaves your browser; it only appears in this page’s address so you can share the result.</p>

      {validWeight && (
        <section aria-labelledby="answer-heading" aria-live="polite" className="mt-6 border-l-4 border-trace bg-surface px-5 py-4">
          <h2 id="answer-heading" className="text-xl">
            {kgOrLb(weight)} on Earth is {kgOrLb(weightOn(weight, w('moon')))} on the Moon, {kgOrLb(weightOn(weight, w('mars')))} on Mars and{' '}
            {kgOrLb(weightOn(weight, w('jupiter')))} on Jupiter
          </h2>
          <p className="mt-2">
            {mars
              ? `You are ${mars.years.toFixed(1)} in Mars years; your next Mars birthday is ${fmt.format(mars.next)}.`
              : 'Add your birthday to see your age in each planet’s years and when your next birthday there falls.'}
          </p>
        </section>
      )}

      <div className="mt-8 overflow-x-auto" role="region" aria-label="Results, scrolls sideways on small screens" tabIndex={0}>
        <table className="w-full min-w-[40rem] text-left">
          <caption className="sr-only">Gravity, weight, jump height, age and next birthday on each world</caption>
          <thead className="text-sm text-muted">
            <tr>
              <th scope="col" className="py-2 pr-4 font-medium">World</th>
              <th scope="col" className="py-2 pr-4 font-medium">Gravity</th>
              <th scope="col" className="py-2 pr-4 font-medium">You would weigh</th>
              <th scope="col" className="py-2 pr-4 font-medium">A {formatJump(earthJump, jumpUnit)} jump reaches</th>
              {birthDate && <th scope="col" className="py-2 pr-4 font-medium">Your age there</th>}
              {birthDate && <th scope="col" className="py-2 font-medium">Next birthday there</th>}
            </tr>
          </thead>
          <tbody>
            {worlds.map((w) => {
              const a = birthDate ? ageOn(birthDate, now, w) : null;
              const f = gravityVsEarth(w.gravity);
              return (
                <tr key={w.id} className="border-t border-border">
                  <th scope="row" className="py-3 pr-4 font-normal">
                    <span className="mr-2 inline-block h-3 w-3 rounded-full align-middle" style={{ background: w.color }} aria-hidden="true" />
                    {w.name}
                  </th>
                  <td className="py-3 pr-4 tabular-nums">{f >= 10 ? `${f.toFixed(0)}×` : f >= 0.1 ? `${f.toFixed(2)}×` : `${f.toFixed(3)}×`} Earth</td>
                  <td className="py-3 pr-4 tabular-nums">{validWeight ? `${Math.round(weightOn(weight, w)).toLocaleString('en-US')} ${unit}` : '—'}</td>
                  <td className="py-3 pr-4 tabular-nums">{formatJump(jumpThere(earthJump, w.gravity), jumpUnit)}</td>
                  {birthDate && (
                    <td className="py-3 pr-4 tabular-nums">
                      {a ? (a.years < 10 ? a.years.toFixed(2) : a.years.toFixed(1)) : w.id === 'moon' ? 'Same as Earth' : w.parent ? `Same as ${w.parent}` : '—'}
                    </td>
                  )}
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
          years, so nobody alive has turned one there. The Moon travels round the Sun with Earth, so its year is ours, and Jupiter’s moons share Jupiter’s year.
        </p>
        <h2 className="mt-8 text-2xl">How high could you jump?</h2>
        <p className="mt-3">
          Your legs push off at the same speed anywhere, so the height of a jump grows as gravity weakens: six times higher on the Moon, about two and a half
          times on Mars, and less than half as high at Jupiter’s cloud tops. The jump column assumes a typical standing jump of {formatJump(earthJump, jumpUnit)} on
          Earth, no air, and no spacesuit; Apollo astronauts, carrying suits about as heavy as themselves, managed far less.
        </p>
        <h2 className="mt-8 text-2xl">Work it out yourself</h2>
        <p className="mt-3">
          Multiply your Earth weight by the planet’s gravity compared with Earth: 0.38 for Mars, about 0.16 (a sixth) for the Moon, 2.36 for Jupiter. For your age, divide the
          days you have been alive by the planet’s year in days: 687 for Mars, 4,331 for Jupiter.
        </p>
        <p className="mt-3">
          See where each planet is on its orbit today on the <Link to="/planetary-positions">solar system map</Link>.
        </p>
        <p className="mt-3 text-sm text-muted">Gravity, year and day lengths from NASA’s Planetary Fact Sheet and Sun Fact Sheet; moons from NASA and JPL physical data. Weights rounded; local gravity varies slightly across each world. The Sun and the giant planets have no surface: their figures are for the visible surface or cloud tops.</p>
      </section>
    </div>
  );
}
