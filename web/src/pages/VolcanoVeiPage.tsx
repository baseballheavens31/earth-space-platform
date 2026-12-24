import { Link } from 'react-router-dom';
import { PageHeader } from '../components/PageHeader';
import { usePageTitle } from '../hooks/usePageTitle';
import { VEI } from '../lib/batch9';

export default function VolcanoVeiPage() {
  usePageTitle('Volcanic Explosivity Index (VEI): eruption sizes compared');
  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Volcanoes', to: '/volcanoes' }, { label: 'Eruption size (VEI)' }]}
        title="How big was that eruption? The VEI scale"
        lede="The Volcanic Explosivity Index rates eruptions from 0 to 8 by how much rock and ash they throw out and how high the column rises. Each step up is about ten times bigger."
      />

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

      <div className="mt-6 overflow-x-auto" role="region" aria-label="VEI table, scrolls sideways on small screens" tabIndex={0}>
        <table className="w-full min-w-[40rem] text-left">
          <caption className="sr-only">Volcanic Explosivity Index levels with ejected volume, column height and an example</caption>
          <thead className="text-sm text-muted">
            <tr>
              {['VEI', 'Description', 'Rock and ash thrown out', 'Eruption column', 'Example'].map((h) => (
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
                <td className="py-2">{v.example}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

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
        <p className="mt-3 text-sm text-muted">Scale after Newhall and Self (1982), as used by the Smithsonian Global Volcanism Program. Example eruptions as rated by the Smithsonian.</p>
      </section>
    </div>
  );
}
