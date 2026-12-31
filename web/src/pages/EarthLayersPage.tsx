import { useState } from 'react';
import { Link } from 'react-router-dom';
import { PageHeader } from '../components/PageHeader';
import { usePageTitle } from '../hooks/usePageTitle';
import { LAYERS } from '../lib/batch9';

const COLORS: Record<string, string> = { crust: '#8b6b4a', 'upper-mantle': '#c8553d', 'lower-mantle': '#e07b39', 'outer-core': '#f2b134', 'inner-core': '#ffe08a' };

export default function EarthLayersPage() {
  usePageTitle('Earth’s layers: crust, mantle and core explained');
  const [sel, setSel] = useState('crust');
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
        <svg viewBox="0 0 340 340" className="w-full max-w-sm" role="img" aria-label="A cross-section of the Earth showing its layers to scale.">
          {LAYERS.map((l) => (
            <circle key={l.id} cx="170" cy="170" r={Math.max(radius(l.r0), l.id === 'crust' ? R : 0)} fill={COLORS[l.id]} stroke={sel === l.id ? '#ffffff' : 'none'} strokeWidth="3" />
          ))}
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
        <p className="mt-3 text-sm text-muted">Depths from the Preliminary Reference Earth Model; temperatures are rounded estimates with wide uncertainty. The drawing is to scale except the crust, which would be thinner than the outline.</p>
      </section>
    </div>
  );
}
