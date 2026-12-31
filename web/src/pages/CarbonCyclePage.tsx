import { useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { co2YearOnYear, fetchCo2 } from '@esi/core';
import { PageHeader } from '../components/PageHeader';
import { LoadingBlock } from '../components/States';
import { usePageTitle } from '../hooks/usePageTitle';
import { usePolled } from '../hooks/usePolled';
import { airCarbon, PREINDUSTRIAL_PPM, PROCESSES } from '../lib/carbonCycle';
import { CLIMATE_CO2_URL } from '../lib/config';

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const gt = (n: number) => Math.round(n).toLocaleString('en-US');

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
  const co2 = usePolled(
    useCallback((s: AbortSignal) => fetchCo2(s, CLIMATE_CO2_URL), []),
    6 * 3_600_000,
    'the CO2 record',
  );
  const live = useMemo(() => {
    const months = co2.data?.months;
    const latest = months?.at(-1);
    if (!months || !latest) return null;
    const yoy = co2YearOnYear(months);
    return { latest, ...airCarbon(latest.ppm, yoy ? yoy.changePpm : null) };
  }, [co2.data]);
  const stores = useMemo(
    () => STORES.map((s) => (s.name === 'Atmosphere' && live ? { ...s, gtc: Math.round(live.gtc / 5) * 5, note: `as carbon dioxide, ${live.latest.ppm.toFixed(0)} ppm in ${MONTHS[live.latest.month - 1]} ${live.latest.year}, up from about ${gt(live.gtc - live.extraGtc)} before industry` } : s)),
    [live],
  );
  const max = Math.max(...stores.map((s) => s.gtc));
  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Climate', to: '/climate' }, { label: 'The carbon cycle' }]}
        title="The carbon cycle"
        lede="Carbon moves between the air, oceans, plants, soils and rocks. Here is how much each holds, how it flows, and where the carbon from burning fossil fuels ends up."
      />

      <section aria-labelledby="now-heading" className="mt-8 border-l-4 border-trace bg-surface px-5 py-5" aria-live="polite">
        <h2 id="now-heading" className="text-2xl">
          Carbon in the air now
        </h2>
        {co2.loading && !live && <LoadingBlock label="Reading NOAA’s CO₂ record…" />}
        {!live && !co2.loading && co2.error && <p className="mt-2">NOAA’s CO₂ record could not be loaded just now; the figures below are rounded long-term values.</p>}
        {live && (
          <>
            <p className="mt-2 font-display text-4xl tabular-nums">{gt(live.gtc)} billion tonnes of carbon</p>
            <p className="mt-2">
              That is the carbon in {live.latest.ppm.toFixed(1)} ppm of CO₂, NOAA’s Mauna Loa monthly average for {MONTHS[live.latest.month - 1]} {live.latest.year}:{' '}
              {gt(live.extraGtc)} billion tonnes, or {live.extraPct.toFixed(0)}%, more than at {PREINDUSTRIAL_PPM} ppm before industry.
              {live.addedGtc !== null && (
                <>
                  {' '}
                  Over the past 12 months the air gained about {live.addedGtc.toFixed(1)} billion tonnes. People add about 11 billion tonnes a year; on
                  average about half stays in the air, though the share swings from year to year with El Niño, fires and plant growth.
                </>
              )}
            </p>
            <p className="mt-2 text-sm text-muted">
              1 ppm of CO₂ holds about 2.12 billion tonnes of carbon. Mauna Loa reads a little above the global average. More on <Link to="/climate">climate</Link>.
            </p>
          </>
        )}
      </section>

      <section aria-labelledby="stores-heading" className="mt-10">
        <h2 id="stores-heading" className="text-2xl">Where carbon is stored</h2>
        <ul className="mt-4 max-w-3xl list-none p-0">
          {[...stores].sort((a, b) => b.gtc - a.gtc).map((s) => (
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

      <section aria-labelledby="moves-heading" className="mt-12">
        <h2 id="moves-heading" className="text-2xl">How carbon moves naturally</h2>
        <ul className="mt-4 max-w-3xl list-none p-0">
          {PROCESSES.map(([t, n, d]) => (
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
          Extra CO₂ does not simply wear off. The ocean and plants take up most of a burst of emissions within a few centuries, but by IPCC estimates 15 to 40% is
          still in the air after a thousand years, until rock weathering slowly removes it.
        </p>
        <p className="mt-3">
          See the climate picture on <Link to="/climate">climate</Link> and the water cycle on <Link to="/water-cycle">the water cycle</Link>.
        </p>
        <p className="mt-3 text-sm text-muted">Figures rounded from IPCC AR6 Working Group I (Figure 5.12) and the Global Carbon Project’s annual budget; stores carry uncertainties of 10 to 30%. Natural flows rounded from IPCC AR5 (Figure 6.1) and AR6. Carbon in the air now from NOAA Global Monitoring
          Laboratory’s Mauna Loa monthly record.</p>
      </section>
    </div>
  );
}
