import { useId } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { PageHeader } from '../components/PageHeader';
import { usePageTitle } from '../hooks/usePageTitle';
import { impact } from '../lib/batch8';

const TYPES = [
  { id: 'stony', label: 'Stony (most common)', density: 3000 },
  { id: 'iron', label: 'Iron', density: 7800 },
  { id: 'icy', label: 'Icy comet', density: 1000 },
] as const;

// Energies of well-known events, megatons of TNT (rounded from published estimates).
const BENCH = [
  { name: 'Hiroshima bomb', mt: 0.015 },
  { name: 'Chelyabinsk meteor, 2013', mt: 0.5 },
  { name: 'Tunguska, 1908', mt: 12 },
  { name: 'Largest nuclear test (Tsar Bomba)', mt: 50 },
  { name: 'Meteor Crater, Arizona', mt: 10 },
  { name: 'Dinosaur-ending Chicxulub impact', mt: 1e8 },
];

const fmtMt = (mt: number) =>
  mt < 0.001 ? `${Math.round(mt * 1e6).toLocaleString('en-US')} tons of TNT` : mt < 1 ? `${Math.round(mt * 1000).toLocaleString('en-US')} kilotons of TNT` : mt < 1e6 ? `${mt < 10 ? mt.toFixed(1) : Math.round(mt).toLocaleString('en-US')} megatons of TNT` : `${(mt / 1e6).toFixed(mt < 1e7 ? 1 : 0)} million megatons of TNT`;

export default function AsteroidImpactPage() {
  usePageTitle('Asteroid impact calculator: energy and crater size');
  const [sp, setSp] = useSearchParams();
  const ids = { d: useId(), v: useId(), t: useId(), a: useId() };
  const num = (k: string, d: number, max: number) => {
    const v = Number(sp.get(k) ?? d);
    return Number.isFinite(v) && v > 0 && v <= max ? v : d;
  };
  const diameter = num('d', 100, 20000), speed = num('v', 17, 72), angle = num('a', 45, 90);
  const type = TYPES.find((x) => x.id === sp.get('t')) ?? TYPES[0];
  const set = (k: string, v: string) => {
    const n = new URLSearchParams(sp);
    n.set(k, v);
    setSp(n, { replace: true });
  };
  const r = impact(diameter, speed, type.density, angle);
  const near = [...BENCH].sort((a, b) => Math.abs(Math.log10(a.mt / r.energyMt)) - Math.abs(Math.log10(b.mt / r.energyMt)))[0]!;
  const ratio = r.energyMt / near.mt;

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Asteroids', to: '/asteroids' }, { label: 'Impact calculator' }]}
        title="Asteroid impact calculator"
        lede="Choose an asteroid’s size, speed and make-up to see how much energy it would release, whether it would explode in the air or reach the ground, and how big a crater it would leave."
      />

      <form className="mt-6 flex flex-wrap items-end gap-4" onSubmit={(e) => e.preventDefault()}>
        <div>
          <label htmlFor={ids.d} className="block text-sm font-medium">Diameter (meters)</label>
          <input id={ids.d} type="number" inputMode="decimal" min={1} max={20000} value={diameter} onChange={(e) => set('d', e.target.value)} className="mt-1 w-32 rounded-lg border border-border bg-transparent px-3 py-2" />
        </div>
        <div>
          <label htmlFor={ids.v} className="block text-sm font-medium">Speed (km per second)</label>
          <input id={ids.v} type="number" inputMode="decimal" min={11} max={72} value={speed} onChange={(e) => set('v', e.target.value)} className="mt-1 w-32 rounded-lg border border-border bg-transparent px-3 py-2" />
        </div>
        <div>
          <label htmlFor={ids.t} className="block text-sm font-medium">Made of</label>
          <select id={ids.t} value={type.id} onChange={(e) => set('t', e.target.value)} className="mt-1 rounded-lg border border-border bg-transparent px-3 py-2">
            {TYPES.map((x) => (
              <option key={x.id} value={x.id}>{x.label}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor={ids.a} className="block text-sm font-medium">Entry angle (°)</label>
          <input id={ids.a} type="number" inputMode="decimal" min={5} max={90} value={angle} onChange={(e) => set('a', e.target.value)} className="mt-1 w-28 rounded-lg border border-border bg-transparent px-3 py-2" />
        </div>
      </form>
      <p className="mt-2 text-sm text-muted">Asteroids hit Earth at 11 to 72 km/s; about 17 km/s is typical. 45° is the most likely angle.</p>

      <section aria-labelledby="res-heading" className="mt-8 border-l-4 border-trace bg-surface px-5 py-5">
        <h2 id="res-heading" className="text-2xl">
          {fmtMt(r.energyMt)}
        </h2>
        <p className="mt-2">
          About {ratio >= 1.5 ? `${ratio < 100 ? ratio.toFixed(0) : Math.round(ratio).toLocaleString('en-US')} times` : ratio <= 0.67 ? `${(ratio * 100).toFixed(0)}% of` : 'the same as'} the {near.name}.
        </p>
        <p className="mt-3">
          {r.airburst
            ? 'An object this small and fragile would most likely break up and explode high in the air, like Chelyabinsk or Tunguska, causing a blast wave but no crater.'
            : `It would reach the ground and blast a crater about ${r.craterKm! < 1 ? `${Math.round(r.craterKm! * 1000).toLocaleString('en-US')} meters` : `${r.craterKm!.toFixed(1)} km`} (${r.craterKm! < 1.6 ? `${Math.round(r.craterKm! * 3281).toLocaleString('en-US')} feet` : `${(r.craterKm! * 0.621).toFixed(1)} miles`}) across.`}
        </p>
      </section>

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">How often this happens</h2>
        <p className="mt-3">
          Dust and pea-sized grains hit every second as meteors. Chelyabinsk-sized rocks (about 20 meters) arrive every few decades, Tunguska-sized ones (about 50
          meters) every few centuries, and a 1-kilometer asteroid, big enough for global effects, roughly once in half a million years. NASA has found more than 90% of
          near-Earth asteroids a kilometer or larger, and none known threatens Earth for at least the next century.
        </p>
        <p className="mt-3">
          See today’s close approaches on <Link to="/asteroids">asteroids</Link>, and compare earthquake energies with the <Link to="/earthquake-size-comparer">earthquake size comparer</Link>.
        </p>
        <p className="mt-3 text-sm text-muted">Energy from ½mv². Crater size after Collins, Melosh and Marcus (2005), for impacts on rock; airburst thresholds are rules of thumb. A teaching tool, not a hazard assessment.</p>
      </section>
    </div>
  );
}
