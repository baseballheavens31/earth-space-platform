import { Link } from 'react-router-dom';
import { PageHeader } from '../components/PageHeader';
import { usePageTitle } from '../hooks/usePageTitle';

// Carbon stores and flows, billions of tonnes of carbon (GtC), rounded from IPCC AR6 WG1 Figure 5.12 and the Global Carbon Budget.
const STORES = [
  { name: 'Deep ocean', gtc: 37000, note: 'dissolved carbon, mixing over centuries' },
  { name: 'Fossil fuel reserves', gtc: 1000, note: 'coal, oil and gas, taking millions of years to form', approx: true },
  { name: 'Soils and permafrost', gtc: 3200, note: 'including about 1,400 GtC in frozen ground', approx: true },
  { name: 'Atmosphere', gtc: 875, note: 'as carbon dioxide, up from about 590 before industry' },
  { name: 'Surface ocean', gtc: 900, note: 'swaps carbon with the air every year' },
  { name: 'Plants on land', gtc: 450, note: 'forests hold most of it', approx: true },
];

const FLOWS = [
  ['Burning fossil fuels and making cement', 'about 10 GtC a year, added', 'A one-way flow out of rock into the air: the main cause of rising CO₂.'],
  ['Land use change, mainly clearing forests', 'about 1 GtC a year, added', 'Carbon stored in trees and soil is released.'],
  ['Taken up by the oceans', 'about 3 GtC a year', 'Seawater absorbs CO₂, which makes it more acidic.'],
  ['Taken up by plants on land', 'about 3 GtC a year', 'Extra growth from more CO₂ and longer seasons soaks up some of our emissions.'],
  ['Staying in the air', 'about 5 GtC a year', 'Roughly half of what we emit builds up in the atmosphere.'],
] as const;

export default function CarbonCyclePage() {
  usePageTitle('The carbon cycle explained: where our CO₂ goes');
  const max = Math.max(...STORES.map((s) => s.gtc));
  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Climate', to: '/climate' }, { label: 'The carbon cycle' }]}
        title="The carbon cycle"
        lede="Carbon moves between the air, oceans, plants, soils and rocks. Here is how much each holds, how it flows, and where the carbon from burning fossil fuels ends up."
      />

      <section aria-labelledby="stores-heading" className="mt-8">
        <h2 id="stores-heading" className="text-2xl">Where carbon is stored</h2>
        <ul className="mt-4 max-w-3xl list-none p-0">
          {[...STORES].sort((a, b) => b.gtc - a.gtc).map((s) => (
            <li key={s.name} className="border-t border-border py-3">
              <div className="flex flex-wrap justify-between gap-2">
                <span className="font-medium">{s.name}</span>
                <span className="tabular-nums">{s.approx ? 'about ' : ''}{s.gtc.toLocaleString('en-US')} GtC</span>
              </div>
              <span className="mt-1 block h-2 rounded bg-[#5aa469]" style={{ width: `${Math.max(1, Math.sqrt(s.gtc / max) * 100)}%` }} aria-hidden="true" />
              <span className="mt-1 block text-sm text-muted">{s.note}</span>
            </li>
          ))}
        </ul>
        <p className="mt-2 text-sm text-muted">Bars use a square-root scale so the small stores stay visible. 1 GtC = 1 billion tonnes of carbon = 3.67 billion tonnes of CO₂.</p>
      </section>

      <section aria-labelledby="flows-heading" className="mt-12">
        <h2 id="flows-heading" className="text-2xl">Where our emissions go each year</h2>
        <ul className="mt-4 max-w-3xl list-none p-0">
          {FLOWS.map(([t, n, d]) => (
            <li key={t} className="border-t border-border py-3">
              <span className="font-medium">{t}</span>: {n}
              <span className="block text-sm text-muted">{d}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">Fast and slow cycles</h2>
        <p className="mt-3">
          Each year plants and the oceans swap around 200 GtC with the air, so the natural flows dwarf our emissions, but they were nearly in balance. Our extra 10 or
          so GtC a year tips that balance, and the slow geological cycle that would lock carbon back into rock takes tens of thousands of years. That is why carbon
          dioxide in the air has climbed from about 280 parts per million before industry to over 420 today.
        </p>
        <p className="mt-3">
          See the climate picture on <Link to="/climate">climate</Link> and the water cycle on <Link to="/water-cycle">the water cycle</Link>.
        </p>
        <p className="mt-3 text-sm text-muted">Figures rounded from IPCC AR6 Working Group I (Figure 5.12) and the Global Carbon Project’s annual budget; stores carry uncertainties of 10 to 30%.</p>
      </section>
    </div>
  );
}
