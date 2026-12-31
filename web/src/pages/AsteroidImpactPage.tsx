import { useId } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { PageHeader } from '../components/PageHeader';
import { usePageTitle } from '../hooks/usePageTitle';
import { impact } from '../lib/batch8';
import { blastRings, everyWords, fireballRadiusM, J_PER_MT, recurrenceYears, seismicMagnitude } from '../lib/impactEffects';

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

const PRESETS = [
  { label: 'Chelyabinsk, 2013', d: 19, v: 19, t: 'stony', a: 18 },
  { label: 'Meteor Crater maker', d: 50, v: 12.8, t: 'iron', a: 45 },
  { label: '1 km asteroid', d: 1000, v: 17, t: 'stony', a: 45 },
  { label: 'Dinosaur-killer size', d: 10000, v: 20, t: 'stony', a: 45 },
] as const;

const km = (x: number) => (x < 1 ? `${Math.round(x * 1000).toLocaleString('en-US')} m (${Math.round(x * 3281).toLocaleString('en-US')} ft)` : `${x < 10 ? x.toFixed(1) : Math.round(x).toLocaleString('en-US')} km (${(x * 0.621).toFixed(x * 0.621 < 10 ? 1 : 0)} mi)`);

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
  const joules = r.energyMt * J_PER_MT;
  const rings = blastRings(r.energyMt);
  const quake = seismicMagnitude(joules);
  const preset = (p: (typeof PRESETS)[number]) => {
    const n = new URLSearchParams(sp);
    n.set('d', String(p.d));
    n.set('v', String(p.v));
    n.set('t', p.t);
    n.set('a', String(p.a));
    setSp(n, { replace: true });
  };

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Asteroids', to: '/asteroids' }, { label: 'Impact calculator' }]}
        title="Asteroid impact calculator"
        lede="Choose an asteroid’s size, speed and make-up to see how much energy it would release, whether it would explode in the air or reach the ground, and how big a crater it would leave."
      />

      <div className="mt-6 flex flex-wrap items-center gap-2" role="group" aria-label="Try a known impact">
        <span className="text-sm text-muted">Try:</span>
        {PRESETS.map((p) => (
          <button key={p.label} type="button" onClick={() => preset(p)} className="rounded-full border border-border px-3 py-1 text-sm hover:border-accent">
            {p.label}
          </button>
        ))}
      </div>

      <form className="mt-4 flex flex-wrap items-end gap-4" onSubmit={(e) => e.preventDefault()}>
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

      <section aria-labelledby="res-heading" aria-live="polite" className="mt-8 border-l-4 border-trace bg-surface px-5 py-5">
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
        <p className="mt-3">Impacts this energetic hit somewhere on Earth {everyWords(recurrenceYears(r.energyMt))}.</p>
      </section>

      <section aria-labelledby="fx-heading" className="mt-10">
        <h2 id="fx-heading" className="text-2xl">What it would do around the impact</h2>
        {r.airburst ? (
          <p className="mt-3 max-w-prose">
            An air burst does its damage with a blast wave, and how far that reaches depends on how high the rock explodes, which this calculator does not model. For
            scale: the Chelyabinsk blast in 2013 damaged about 7,000 buildings and injured some 1,500 people, almost all from flying glass, and the Tunguska blast of
            1908 flattened around 80 million trees over more than 2,000 km² of Siberian forest.
          </p>
        ) : (
          <>
            <dl className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <div className="rounded-2xl border border-border bg-surface px-5 py-4">
                <dt className="text-sm text-muted">Fireball</dt>
                <dd className="mt-1 font-display text-3xl tabular-nums">{km(fireballRadiusM(joules) / 1000)}</dd>
                <dd className="mt-1 text-sm">Radius of the glowing ball of vapor at its brightest.</dd>
              </div>
              <div className="rounded-2xl border border-border bg-surface px-5 py-4">
                <dt className="text-sm text-muted">Ground shaking</dt>
                <dd className="mt-1 font-display text-3xl tabular-nums">magnitude {quake.toFixed(1)}</dd>
                <dd className="mt-1 text-sm">Like an earthquake of this size at the impact site, weakening with distance.</dd>
              </div>
              <div className="rounded-2xl border border-border bg-surface px-5 py-4">
                <dt className="text-sm text-muted">Crater</dt>
                <dd className="mt-1 font-display text-3xl tabular-nums">{km(r.craterKm!)}</dd>
                <dd className="mt-1 text-sm">{r.craterKm! < 3.2 ? 'A simple bowl, like Meteor Crater.' : 'A complex crater with a flat floor and a central peak or ring.'}</dd>
              </div>
            </dl>
            <h3 className="mt-8 text-lg font-medium">How far the air blast does damage</h3>
            <table className="mt-3 text-left tabular-nums">
              <caption className="sr-only">Blast damage by distance from the impact</caption>
              <thead>
                <tr className="border-b border-border text-sm text-muted">
                  <th scope="col" className="py-2 pr-6 font-medium">Out to</th>
                  <th scope="col" className="py-2 font-medium">Damage</th>
                </tr>
              </thead>
              <tbody>
                {rings.map((g) => (
                  <tr key={g.pa} className="border-b border-border">
                    <th scope="row" className="py-2 pr-6 font-normal">{km(g.km)}</th>
                    <td className="py-2">{g.label}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="mt-3 max-w-prose text-sm text-muted">
              Distances on open, flat land, before heat, flying debris and fires are counted. For the largest impacts, ejecta raining back down, global fires and
              years of cooling from dust and soot matter more than the blast.
            </p>
          </>
        )}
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
        <p className="mt-3 text-sm text-muted">Energy from ½mv². Crater size, fireball, shaking, blast distances and how often, after Collins, Melosh and Marcus (2005), Earth Impact Effects Program, for impacts on rock; blast damage levels from their table after Glasstone and Dolan (1977). Airburst thresholds are rules of thumb. A teaching tool, not a hazard assessment.</p>
      </section>
    </div>
  );
}
