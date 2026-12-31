import { useId, useState } from 'react';
import { Link } from 'react-router-dom';
import { PageHeader } from '../components/PageHeader';
import { usePageTitle } from '../hooks/usePageTitle';
import { VEI } from '../lib/batch9';
import { compareEruptions, FAMOUS, toCubicMetres, veiFromVolume, VEI_HOW_OFTEN, type VolumeUnit } from '../lib/vei';

const UNITS: { id: VolumeUnit; label: string }[] = [
  { id: 'km3', label: 'cubic kilometres (km³)' },
  { id: 'mi3', label: 'cubic miles (mi³)' },
  { id: 'm3', label: 'cubic metres (m³)' },
];
const byAge = [...FAMOUS].sort((a, b) => b.vei - a.vei || a.age - b.age);

export default function VolcanoVeiPage() {
  usePageTitle('Volcanic Explosivity Index (VEI): eruption sizes compared');
  const ids = { vol: useId(), unit: useId(), a: useId(), b: useId() };
  const [vol, setVol] = useState('1');
  const [unit, setUnit] = useState<VolumeUnit>('km3');
  const [ea, setEa] = useState('st-helens');
  const [eb, setEb] = useState('tambora');
  const volNum = Number(vol);
  const calc = vol.trim() === '' ? null : veiFromVolume(toCubicMetres(volNum, unit));
  const calcLevel = calc === null ? null : VEI[calc];
  const pa = FAMOUS.find((e) => e.id === ea)!, pb = FAMOUS.find((e) => e.id === eb)!;
  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Volcanoes', to: '/volcanoes' }, { label: 'Eruption size (VEI)' }]}
        title="How big was that eruption? The VEI scale"
        lede="The Volcanic Explosivity Index rates eruptions from 0 to 8 by how much rock and ash they throw out and how high the column rises. Each step up is about ten times bigger."
      />

      <p className="mt-6 max-w-prose border-l-4 border-trace bg-surface px-5 py-4">
        <strong>In short:</strong> VEI 0–1 eruptions happen every day, a VEI 4 like Eyjafjallajökull about every year and a half, a VEI 6 like Pinatubo every 50 to 100
        years, and a VEI 7 like Tambora (1815, the largest in recorded history) every 500 to 1,000 years. VEI 8 “supereruptions” are rarer than once in 50,000 years; the
        last was about 26,500 years ago.
      </p>

      <div className="mt-8 overflow-x-auto" role="region" aria-label="VEI scale chart, scrolls sideways on small screens" tabIndex={0}>
        <svg viewBox="0 0 720 260" className="min-w-[40rem]" role="img" aria-label="Circles for VEI 1 to 8, each about ten times the volume of the one before.">
          {VEI.slice(1).map((v, i) => {
            // Circle area grows 2.5× per step so all eight fit on the page.
            const r = 4 * Math.pow(Math.sqrt(2.5), i);
            const cx = 30 + i * 90;
            return (
              <g key={v.vei}>
                <circle cx={Math.min(cx, 720 - r - 4)} cy={130} r={r} fill="#c8553d" fillOpacity={0.35 + i * 0.08} />
                <text x={cx} y={250} textAnchor="middle" className="fill-current text-[14px]">VEI {v.vei}</text>
              </g>
            );
          })}
        </svg>
        <p className="text-sm text-muted">Circles grow steadily to fit the page; the real jump in volume is ten times per step.</p>
      </div>

      <div id="vei-table" className="mt-6 overflow-x-auto" role="region" aria-label="VEI table, scrolls sideways on small screens" tabIndex={0}>
        <table className="w-full min-w-[40rem] text-left">
          <caption className="sr-only">Volcanic Explosivity Index levels with ejected volume, column height, how often they happen and an example</caption>
          <thead className="text-sm text-muted">
            <tr>
              {['VEI', 'Description', 'Rock and ash thrown out', 'Eruption column', 'How often worldwide', 'Example'].map((h) => (
                <th key={h} scope="col" className="py-2 pr-3 font-medium">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {VEI.map((v) => (
              <tr key={v.vei} className="border-t border-border">
                <th scope="row" className="py-2 pr-3 font-display text-xl">{v.vei}</th>
                <td className="py-2 pr-3">{v.word}</td>
                <td className="py-2 pr-3">{v.ejecta}</td>
                <td className="py-2 pr-3">{v.column}</td>
                <td className="py-2 pr-3">{VEI_HOW_OFTEN[v.vei]}</td>
                <td className="py-2">{v.example}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-12 grid gap-10 lg:grid-cols-2">
        <section aria-labelledby="calc-heading">
          <h2 id="calc-heading" className="text-2xl">VEI from an eruption’s volume</h2>
          <p className="mt-1 text-sm text-muted">Enter the bulk volume of rock, ash and pumice thrown out (often given in news reports and studies).</p>
          <form className="mt-4 flex flex-wrap items-end gap-4" onSubmit={(e) => e.preventDefault()}>
            <div>
              <label htmlFor={ids.vol} className="block text-sm font-medium">Volume</label>
              <input id={ids.vol} type="number" inputMode="decimal" min={0} step="any" value={vol} onChange={(e) => setVol(e.target.value)} className="mt-1 w-32 rounded-lg border border-border bg-transparent px-3 py-2" />
            </div>
            <div>
              <label htmlFor={ids.unit} className="block text-sm font-medium">Unit</label>
              <select id={ids.unit} value={unit} onChange={(e) => setUnit(e.target.value as VolumeUnit)} className="mt-1 rounded-lg border border-border bg-surface px-3 py-2">
                {UNITS.map((u) => (
                  <option key={u.id} value={u.id}>{u.label}</option>
                ))}
              </select>
            </div>
          </form>
          <p id="vei-result" aria-live="polite" className="mt-4 text-lg">
            {calcLevel ? (
              <>
                <span className="font-display text-3xl">VEI {calcLevel.vei}</span> ({calcLevel.word.toLowerCase()}): eruptions this size happen {VEI_HOW_OFTEN[calcLevel.vei]!.toLowerCase()} somewhere in the world. Example: {calcLevel.example}.
              </>
            ) : (
              'Enter a volume of zero or more.'
            )}
          </p>
          <p className="mt-2 text-sm text-muted">The full rating also weighs column height and how long the blast lasted, so a published VEI can differ by one from the volume alone.</p>
        </section>

        <section aria-labelledby="cmp-heading">
          <h2 id="cmp-heading" className="text-2xl">Compare two eruptions</h2>
          <div className="mt-4 flex flex-wrap items-end gap-4">
            {[
              { id: ids.a, label: 'First eruption', v: ea, set: setEa },
              { id: ids.b, label: 'Second eruption', v: eb, set: setEb },
            ].map((f) => (
              <div key={f.id}>
                <label htmlFor={f.id} className="block text-sm font-medium">{f.label}</label>
                <select id={f.id} value={f.v} onChange={(e) => f.set(e.target.value)} className="mt-1 max-w-[16rem] rounded-lg border border-border bg-surface px-3 py-2">
                  {FAMOUS.map((e) => (
                    <option key={e.id} value={e.id}>{`${e.name}, ${e.when} (VEI ${e.vei})`}</option>
                  ))}
                </select>
              </div>
            ))}
          </div>
          <p id="cmp-result" aria-live="polite" className="mt-4 text-lg">{compareEruptions(pa, pb)}</p>
        </section>
      </div>

      <section aria-labelledby="famous-heading" className="mt-12">
        <h2 id="famous-heading" className="text-2xl">Famous eruptions by size</h2>
        <ul id="famous-list" className="mt-3 max-w-3xl list-none p-0">
          {byAge.map((e) => (
            <li key={e.id} className="flex gap-4 border-t border-border py-3">
              <span className="w-16 shrink-0 font-display text-xl tabular-nums">VEI {e.vei}</span>
              <span>
                <span className="font-medium">{e.name}</span>, {e.when}
                <span className="block text-sm text-muted">{e.note}</span>
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">Putting it in perspective</h2>
        <p className="mt-3">
          VEI 0 and 1 eruptions happen somewhere almost every day. A VEI 5 like Mount St. Helens comes about once a decade worldwide. VEI 6 eruptions such as
          Pinatubo in 1991 can cool the whole planet by about half a degree Celsius for a year or two, by filling the stratosphere with sulfur haze. Tambora (VEI 7)
          caused the “year without a summer” of 1816. No VEI 8 eruption has happened in recorded history.
        </p>
        <p className="mt-3">
          VEI measures size, not deadliness: a small eruption can be deadly if it melts glaciers into mudflows, as at Nevado del Ruiz in 1985. See active volcanoes on the <Link to="/volcanoes">volcanoes page</Link>, and compare earthquake sizes with the <Link to="/earthquake-size-comparer">earthquake size comparer</Link>.
        </p>
        <p className="mt-3 text-sm text-muted">Scale after Newhall and Self (1982), as used by the Smithsonian Global Volcanism Program. Example eruptions as rated by the Smithsonian. How often each size happens is a rough worldwide average from the eruption record.</p>
      </section>
    </div>
  );
}
