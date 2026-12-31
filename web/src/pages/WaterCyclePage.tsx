import { Link } from 'react-router-dom';
import { PageHeader } from '../components/PageHeader';
import { usePageTitle } from '../hooks/usePageTitle';
import { ATMOSPHERE_KM3, FLOWS, LAND_AREA_KM2, OCEAN_AREA_KM2, RESIDENCE, residenceDays, spreadDepthM } from '../lib/waterCycle';

const k = (n: number) => `${n.toLocaleString('en-US')},000 km³`;
const TOTAL_PRECIP = (FLOWS.oceanPrecipitation + FLOWS.landPrecipitation) * 1000;

function Arrow({ x1, y1, x2, y2, color }: { x1: number; y1: number; x2: number; y2: number; color: string }) {
  const a = Math.atan2(y2 - y1, x2 - x1);
  const h = (t: number) => `${(x2 - 10 * Math.cos(a + t)).toFixed(1)},${(y2 - 10 * Math.sin(a + t)).toFixed(1)}`;
  return (
    <g stroke={color} fill={color}>
      <line x1={x1} y1={y1} x2={x2} y2={y2} strokeWidth="4" />
      <polygon points={`${x2},${y2} ${h(0.45)} ${h(-0.45)}`} strokeWidth="1" />
    </g>
  );
}

/** Schematic of the yearly flows between sea, air and land, labelled in thousand km³ a year. */
function CycleDiagram() {
  return (
    <svg
      viewBox="0 0 640 320"
      className="mt-4 w-full max-w-3xl rounded-2xl bg-surface"
      role="img"
      aria-label={`Diagram of the yearly water cycle in thousand cubic kilometres: ${FLOWS.oceanEvaporation} evaporate from the ocean and ${FLOWS.oceanPrecipitation} fall back on it as rain and snow; winds carry ${FLOWS.runoff} over land, where ${FLOWS.landPrecipitation} fall and ${FLOWS.landEvapotranspiration} rise again from soil and plants; rivers and groundwater return ${FLOWS.runoff} to the sea.`}
    >
      <rect x="0" y="230" width="300" height="90" fill="#1f6fb2" />
      <path d="M300 230 L360 215 L460 190 L560 150 L640 135 L640 320 L300 320 Z" fill="#8b6b4a" />
      <path d="M300 230 L360 215 L460 190 L560 150 L640 135" fill="none" stroke="#5aa469" strokeWidth="8" />
      <g fill="#cfd8e3">
        <ellipse cx="140" cy="50" rx="70" ry="22" />
        <ellipse cx="110" cy="40" rx="40" ry="20" />
        <ellipse cx="500" cy="50" rx="70" ry="22" />
        <ellipse cx="530" cy="40" rx="40" ry="20" />
      </g>
      <Arrow x1={70} y1={222} x2={70} y2={80} color="#c0392b" />
      <Arrow x1={200} y1={78} x2={200} y2={222} color="#1f6fb2" />
      <Arrow x1={225} y1={45} x2={415} y2={45} color="#555" />
      <Arrow x1={430} y1={78} x2={430} y2={190} color="#1f6fb2" />
      <Arrow x1={562} y1={140} x2={562} y2={80} color="#c0392b" />
      <Arrow x1={420} y1={212} x2={312} y2={240} color="#1f6fb2" />
      <g fontSize="13" fill="currentColor">
        <text x="80" y="140">Evaporation</text>
        <text x="80" y="157" fontWeight="600">{FLOWS.oceanEvaporation}</text>
        <text x="210" y="140">Rain, snow</text>
        <text x="210" y="157" fontWeight="600">{FLOWS.oceanPrecipitation}</text>
        <text x="250" y="32">Wind carries</text>
        <text x="345" y="32" fontWeight="600">{FLOWS.runoff}</text>
        <text x="440" y="100">Rain, snow</text>
        <text x="440" y="117" fontWeight="600">{FLOWS.landPrecipitation}</text>
        <text x="552" y="132" textAnchor="end">Plants, soil</text>
        <text x="552" y="149" textAnchor="end" fontWeight="600">{FLOWS.landEvapotranspiration}</text>
        <text x="380" y="262" fill="#ffffff">Rivers and groundwater</text>
        <text x="380" y="279" fill="#ffffff" fontWeight="600">{FLOWS.runoff}</text>
        <text x="14" y="305" fill="#ffffff">Ocean</text>
        <text x="560" y="305" fill="#ffffff">Land</text>
      </g>
      <text x="632" y="20" fontSize="12" textAnchor="end" fill="currentColor" opacity="0.75">thousand km³ a year</text>
    </svg>
  );
}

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

      <section aria-labelledby="flow-heading" className="mt-12">
        <h2 id="flow-heading" className="text-2xl">How much water moves each year</h2>
        <CycleDiagram />
        <div className="mt-4 max-w-prose space-y-3">
          <p>
            About {k(FLOWS.oceanPrecipitation + FLOWS.landPrecipitation)} of rain and snow falls on Earth every year, enough to cover the whole planet{' '}
            {(spreadDepthM(TOTAL_PRECIP) * 100).toFixed(0)} cm (about {Math.round((spreadDepthM(TOTAL_PRECIP) * 100) / 2.54)} inches) deep. The same amount
            evaporates, so the total stays in balance.
          </p>
          <p>
            Land gets {k(FLOWS.landPrecipitation)}, about {(spreadDepthM(FLOWS.landPrecipitation * 1000, LAND_AREA_KM2) * 100).toFixed(0)} cm a year on average,
            and the ocean {k(FLOWS.oceanPrecipitation)}, about {(spreadDepthM(FLOWS.oceanPrecipitation * 1000, OCEAN_AREA_KM2) * 100).toFixed(0)} cm. Nearly two
            thirds of the rain on land goes back into the air from soil, lakes and plants. The rest, {k(FLOWS.runoff)}, is the water the wind brought in from the sea,
            and it returns there through rivers and groundwater: roughly what all the world’s rivers carry to the sea in a year.
          </p>
          <p>
            The air holds only about {ATMOSPHERE_KM3.toLocaleString('en-US')} km³ of water at any moment. With {k(FLOWS.oceanPrecipitation + FLOWS.landPrecipitation)}{' '}
            falling out each year, it is replaced every {Math.floor(residenceDays(ATMOSPHERE_KM3, TOTAL_PRECIP))} to{' '}
            {Math.ceil(residenceDays(ATMOSPHERE_KM3, TOTAL_PRECIP))} days on average.
          </p>
        </div>
      </section>

      <section aria-labelledby="stay-heading" className="mt-12">
        <h2 id="stay-heading" className="text-2xl">How long water stays in each place</h2>
        <table className="mt-4 w-full max-w-xl text-left">
          <caption className="sr-only">Average time a water molecule spends in each store</caption>
          <thead>
            <tr className="border-b border-border text-sm text-muted">
              <th scope="col" className="py-1.5 pr-3 font-medium">Store</th>
              <th scope="col" className="py-1.5 font-medium">Average stay</th>
            </tr>
          </thead>
          <tbody>
            {RESIDENCE.map((r) => (
              <tr key={r.store} className="border-b border-border">
                <th scope="row" className="py-1.5 pr-3 font-normal">{r.store}</th>
                <td className="py-1.5 tabular-nums">{r.time}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-3 max-w-prose">
          These are averages: a drop that falls on a hillside can reach a stream within hours, while some groundwater has been underground since the last ice age.
          Fast stores like the air and rivers respond to a single storm; slow ones like ice sheets and deep aquifers change over centuries.
        </p>
      </section>

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">A warming world speeds it up</h2>
        <p className="mt-3">
          Warmer air holds about 7% more water vapour for each degree Celsius, so a warming climate means heavier downpours in wet places and faster drying in dry
          ones. See it locally on <Link to="/rainfall-totals">rainfall totals</Link>, <Link to="/drought">drought</Link> and <Link to="/where-does-my-rain-go">where your rain goes</Link>.
        </p>
        <p className="mt-3 text-sm text-muted">Water stores from the USGS Water Science School (after Gleick, 1996). Residence time and evaporation share from NASA and the USGS. Yearly flows from Trenberth and others (2007), averages for 1979–2000; residence
          times as summarised in Wikipedia’s Water cycle article (CC BY-SA).</p>
      </section>
    </div>
  );
}
