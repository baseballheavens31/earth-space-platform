import { Link } from 'react-router-dom';
import { PageHeader } from '../components/PageHeader';
import { usePageTitle } from '../hooks/usePageTitle';

// Where Earth's water is (USGS, after Gleick 1996), percent of all water.
const STORES = [
  { name: 'Oceans, seas and bays', pct: 96.5, color: '#1f6fb2' },
  { name: 'Ice caps, glaciers and permanent snow', pct: 1.74, color: '#cfe3f5' },
  { name: 'Groundwater', pct: 1.69, color: '#8b6b4a' },
  { name: 'Lakes, rivers, soil, air and living things', pct: 0.03, color: '#5aa469' },
];

const STEPS = [
  ['Evaporation', 'The Sun heats oceans, lakes and wet ground, turning water into vapour. About 86% of evaporation comes from the oceans.'],
  ['Transpiration', 'Plants pull water from the soil and release it from their leaves; a large oak can give off over 100 gallons on a summer day.'],
  ['Condensation', 'Rising air cools, and vapour condenses on tiny dust and salt particles to form cloud droplets.'],
  ['Precipitation', 'Droplets merge until they are heavy enough to fall as rain, snow, sleet or hail.'],
  ['Runoff and infiltration', 'Some water flows over the ground into streams and rivers; some soaks in to become groundwater, which can stay underground for thousands of years.'],
  ['Storage', 'Water waits in oceans, ice, lakes and aquifers before the cycle continues. A water molecule spends about nine days in the air on average.'],
] as const;

export default function WaterCyclePage() {
  usePageTitle('The water cycle explained: where Earth’s water goes');
  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Oceans', to: '/oceans' }, { label: 'The water cycle' }]}
        title="The water cycle"
        lede="The same water has been moving between sea, sky and land for billions of years. Here is where it is stored, how it moves, and how little of it is fresh water we can use."
      />

      <section aria-labelledby="where-heading" className="mt-8">
        <h2 id="where-heading" className="text-2xl">Where Earth’s water is</h2>
        <div className="mt-4 flex h-10 w-full max-w-3xl overflow-hidden rounded-lg" aria-hidden="true">
          {STORES.map((s) => (
            <span key={s.name} style={{ width: `${Math.max(1, s.pct)}%`, background: s.color }} />
          ))}
        </div>
        <ul className="mt-4 max-w-3xl list-none p-0">
          {STORES.map((s) => (
            <li key={s.name} className="flex items-center justify-between gap-3 border-t border-border py-2">
              <span className="flex items-center gap-2">
                <span className="inline-block h-3 w-3 rounded" style={{ background: s.color }} aria-hidden="true" />
                {s.name}
              </span>
              <span className="tabular-nums">{s.pct}%</span>
            </li>
          ))}
        </ul>
        <p className="mt-3 max-w-prose">
          Only about 2.5% of all water is fresh, and most of that is locked in ice or deep underground. The lakes and rivers we see hold less than a hundredth of a
          percent of the planet’s water.
        </p>
      </section>

      <section aria-labelledby="how-heading" className="mt-12">
        <h2 id="how-heading" className="text-2xl">How water moves</h2>
        <ol className="mt-4 max-w-3xl list-none p-0">
          {STEPS.map(([t, d], i) => (
            <li key={t} className="grid grid-cols-[2.5rem_minmax(0,1fr)] gap-3 border-t border-border py-3">
              <span className="font-display text-2xl text-muted">{i + 1}</span>
              <span>
                <span className="font-medium">{t}.</span> {d}
              </span>
            </li>
          ))}
        </ol>
      </section>

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">A warming world speeds it up</h2>
        <p className="mt-3">
          Warmer air holds about 7% more water vapour for each degree Celsius, so a warming climate means heavier downpours in wet places and faster drying in dry
          ones. See it locally on <Link to="/rainfall-totals">rainfall totals</Link>, <Link to="/drought">drought</Link> and <Link to="/where-does-my-rain-go">where your rain goes</Link>.
        </p>
        <p className="mt-3 text-sm text-muted">Water stores from the USGS Water Science School (after Gleick, 1996). Residence time and evaporation share from NASA and the USGS.</p>
      </section>
    </div>
  );
}
