import { useId, useState } from 'react';
import { Link } from 'react-router-dom';
import { PageHeader } from '../components/PageHeader';
import { usePageTitle } from '../hooks/usePageTitle';
import { LAYERS } from '../lib/batch9';
import { atDepth, EARTH_RADIUS_KM, LAYER_DEPTHS, layerShares } from '../lib/earthInterior';

const STOPS: [string, number][] = [
  ['Deepest borehole (Kola, 12 km)', 12],
  ['Base of the crust (average)', 24],
  ['Diamonds form', 150],
  ['Top of the lower mantle', 670],
  ['Top of the core', 2891],
  ['Top of the inner core', 5150],
  ['The centre', 6371],
];
const SHARES = layerShares();
const fmt = (n: number, d = 0) => n.toLocaleString('en-US', { maximumFractionDigits: d, minimumFractionDigits: d });
const pct = (x: number) => (x < 0.01 ? `${fmt(x * 100, 1)}%` : `${fmt(x * 100)}%`);

const COLORS: Record<string, string> = { crust: '#8b6b4a', 'upper-mantle': '#c8553d', 'lower-mantle': '#e07b39', 'outer-core': '#f2b134', 'inner-core': '#ffe08a' };

export default function EarthLayersPage() {
  usePageTitle('Earth’s layers: crust, mantle and core explained');
  const [sel, setSel] = useState('crust');
  const depthId = useId();
  const [depth, setDepth] = useState(2891);
  const here = atDepth(depth);
  const hereCard = LAYERS.find((l) => l.id === here.layer.id)!;
  const layer = LAYERS.find((l) => l.id === sel)!;
  const R = 160;
  // The crust is too thin to see at true scale, so it is drawn at a minimum visible thickness.
  const radius = (km: number) => (km / 6371) * R;

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Tectonic plates', to: '/tectonic-plates' }, { label: 'Earth’s layers' }]}
        title="Earth’s layers"
        lede="Take a trip 6,371 kilometres (3,959 miles) down to the centre of the Earth. Pick a layer to see how deep it is, how hot, what it is made of and what it does."
      />

      <div className="mt-8 grid items-start gap-8 md:grid-cols-[minmax(0,22rem)_1fr]">
        <svg viewBox="0 0 340 340" className="w-full max-w-sm" role="img" aria-label={`A cross-section of the Earth showing its layers to scale, with a dashed ring at ${fmt(depth)} km deep.`}>
          {LAYERS.map((l) => (
            <circle key={l.id} cx="170" cy="170" r={Math.max(radius(l.r0), l.id === 'crust' ? R : 0)} fill={COLORS[l.id]} stroke={sel === l.id ? '#ffffff' : 'none'} strokeWidth="3" />
          ))}
          {depth > 0 && depth < EARTH_RADIUS_KM && <circle cx="170" cy="170" r={radius(EARTH_RADIUS_KM - depth)} fill="none" stroke="#111111" strokeWidth="2" strokeDasharray="5 4" />}
        </svg>
        <div>
          <div role="group" aria-label="Choose a layer" className="flex flex-wrap gap-2">
            {LAYERS.map((l) => (
              <button key={l.id} type="button" aria-pressed={sel === l.id} onClick={() => setSel(l.id)} className={`rounded-lg border px-3 py-1.5 ${sel === l.id ? 'border-accent bg-surface font-medium' : 'border-border'}`}>
                {l.name}
              </button>
            ))}
          </div>
          <section aria-live="polite" aria-labelledby="layer-heading" className="mt-6 border-l-4 bg-surface px-5 py-5" style={{ borderColor: COLORS[layer.id] }}>
            <h2 id="layer-heading" className="text-2xl">{layer.name}</h2>
            <dl className="mt-3 grid grid-cols-[8rem_minmax(0,1fr)] gap-y-2">
              <dt className="text-muted">Depth</dt>
              <dd>{layer.depth}</dd>
              <dt className="text-muted">Thickness</dt>
              <dd>{layer.thick}</dd>
              <dt className="text-muted">Temperature</dt>
              <dd>{layer.temp}</dd>
              <dt className="text-muted">Made of</dt>
              <dd>{layer.made}</dd>
            </dl>
            <p className="mt-3">{layer.fact}</p>
          </section>
        </div>
      </div>

      <section aria-labelledby="depth-heading" className="mt-12">
        <h2 id="depth-heading" className="text-2xl">Go down: what it is like at any depth</h2>
        <p className="mt-1 max-w-prose text-sm text-muted">Drag or type a depth. The dashed ring on the drawing shows where you are.</p>
        <div className="mt-4 max-w-3xl rounded-lg border border-border p-4">
          <div className="flex flex-wrap items-end gap-4">
            <div className="min-w-[14rem] flex-1">
              <label htmlFor={`${depthId}-r`} className="block text-sm text-muted">Depth below the surface (km)</label>
              <input
                id={`${depthId}-r`}
                type="range"
                min={0}
                max={EARTH_RADIUS_KM}
                step={1}
                value={depth}
                onChange={(e) => setDepth(Number(e.target.value))}
                className="mt-2 w-full"
                aria-valuetext={`${fmt(depth)} kilometres, ${here.layer.name.toLowerCase()}`}
              />
            </div>
            <div>
              <label htmlFor={`${depthId}-n`} className="block text-sm text-muted">km</label>
              <input
                id={`${depthId}-n`}
                type="number"
                inputMode="numeric"
                min={0}
                max={EARTH_RADIUS_KM}
                value={depth}
                onChange={(e) => setDepth(Math.min(EARTH_RADIUS_KM, Math.max(0, Number(e.target.value) || 0)))}
                className="mt-1 w-28 rounded-lg border border-border bg-transparent px-3 py-2"
              />
            </div>
          </div>
          <div role="group" aria-label="Jump to a depth" className="mt-3 flex flex-wrap gap-2 text-sm">
            {STOPS.map(([label, d]) => (
              <button key={label} type="button" aria-pressed={depth === d} onClick={() => setDepth(d)} className={`rounded-lg border px-2.5 py-1 ${depth === d ? 'border-accent bg-surface font-medium' : 'border-border'}`}>
                {label}
              </button>
            ))}
          </div>
          <div id="depth-result" aria-live="polite" className="mt-5">
            <p className="text-lg">
              At <strong>{fmt(depth)} km</strong> ({fmt(depth * 0.621371)} miles, {fmt(here.share * 100)}% of the way to the centre) you are in the{' '}
              <strong>{here.layer.name.toLowerCase()}</strong>, which is {here.layer.state}.
            </p>
            <dl className="mt-3 grid gap-x-8 gap-y-4 sm:grid-cols-2">
              <div className="border-t border-border pt-2">
                <dt className="text-sm text-muted">Pressure</dt>
                <dd className="font-display text-2xl tabular-nums">{here.pressureGPa < 1 ? fmt(here.pressureGPa, 2) : fmt(here.pressureGPa, 1)} GPa</dd>
                <dd className="text-sm text-muted">about {fmt(here.pressureAtm < 1000 ? here.pressureAtm : Math.round(here.pressureAtm / 1000) * 1000)} times the air pressure at sea level</dd>
              </div>
              <div className="border-t border-border pt-2">
                <dt className="text-sm text-muted">Density</dt>
                <dd className="font-display text-2xl tabular-nums">{fmt(here.densityGcm3, 1)} g/cm³</dd>
                <dd className="text-sm text-muted">{fmt(here.densityGcm3, 1)} times as dense as water</dd>
              </div>
              <div className="border-t border-border pt-2">
                <dt className="text-sm text-muted">Gravity</dt>
                <dd className="font-display text-2xl tabular-nums">{fmt(here.gravityMs2, 1)} m/s²</dd>
                <dd className="text-sm text-muted">{fmt((here.gravityMs2 / 9.82) * 100)}% of what you feel at the surface</dd>
              </div>
              <div className="border-t border-border pt-2">
                <dt className="text-sm text-muted">Temperature in this layer</dt>
                <dd className="font-display text-xl">{hereCard.temp.replace(/^up to /, 'Up to ').replace(/^about /, 'About ')}</dd>
                <dd className="text-sm text-muted">a rough range; deep temperatures are uncertain by hundreds of degrees</dd>
              </div>
            </dl>
          </div>
        </div>
        <p className="mt-3 max-w-prose text-sm text-muted">
          Gravity rises slightly on the way down, to a peak at the top of the core, because the dense core holds most of the mass below you; at the centre it is zero.
        </p>
      </section>

      <section aria-labelledby="shares-heading" className="mt-12">
        <h2 id="shares-heading" className="text-2xl">The layers compared</h2>
        <div className="mt-3 overflow-x-auto" role="region" aria-label="Layers table, scrolls sideways on small screens" tabIndex={0}>
          <table className="w-full min-w-[34rem] max-w-3xl text-left">
            <caption className="sr-only">Each layer of the Earth with its depth range, state, share of Earth’s volume and share of its mass</caption>
            <thead className="text-sm text-muted">
              <tr>
                {['Layer', 'Depth (km)', 'State', 'Share of volume', 'Share of mass'].map((h) => (
                  <th key={h} scope="col" className="py-2 pr-3 font-medium">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {LAYER_DEPTHS.map((l, i) => (
                <tr key={l.id} className="border-t border-border">
                  <th scope="row" className="py-2 pr-3 font-medium">
                    <span className="mr-2 inline-block h-3 w-3 rounded-sm align-middle" style={{ background: COLORS[l.id] }} aria-hidden="true" />
                    {l.name}
                  </th>
                  <td className="py-2 pr-3 tabular-nums">{fmt(l.top)} to {fmt(l.bottom)}</td>
                  <td className="py-2 pr-3">{l.state}</td>
                  <td className="py-2 pr-3 tabular-nums">{pct(SHARES[i]!.volume)}</td>
                  <td className="py-2 tabular-nums">{pct(SHARES[i]!.mass)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-2 max-w-prose text-sm text-muted">
          The mantle is about four-fifths of Earth’s volume; the core, only a sixth of the volume, holds about a third of the mass because iron is so dense.
        </p>
      </section>

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">How we know</h2>
        <p className="mt-3">
          No one has drilled deeper than about 12 km, the Kola borehole in Russia. Everything below comes from earthquake waves: they speed up, slow down and bend as
          they pass through layers of different stiffness, and S waves cannot travel through liquid at all, which is how scientists found that the outer core is
          molten. Lab experiments that squeeze minerals to deep-Earth pressures fill in the rest.
        </p>
        <p className="mt-3">
          See the plates the crust is broken into on <Link to="/tectonic-plates">tectonic plates</Link>, the rock at the surface on <Link to="/rocks-under-me">rocks under me</Link>, and the field the core makes on <Link to="/magnetic-declination">Earth’s magnetic field</Link>.
        </p>
        <p className="mt-3 text-sm text-muted">Depths, density, pressure and gravity from the Preliminary Reference Earth Model (Dziewonski and Anderson, 1981), worked out here from its density profile; it uses average boundaries (crust 24 km, mantle split at 670 km) and an average 3 km ocean on top. Temperatures are rounded estimates with wide uncertainty. The drawing is to scale except the crust, which would be thinner than the outline.</p>
      </section>
    </div>
  );
}
