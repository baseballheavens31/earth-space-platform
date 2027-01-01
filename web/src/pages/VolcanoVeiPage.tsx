import { useId, useState } from 'react';
import { Link } from 'react-router-dom';
import { PageHeader } from '../components/PageHeader';
import { usePageTitle } from '../hooks/usePageTitle';
import { VEI } from '../lib/batch9';
import { compareEruptions, FAMOUS, sizeRatio, toCubicMetres, veiFromVolume, VEI_HOW_OFTEN, type FamousEruption, type VolumeUnit } from '../lib/vei';
import { LocaleNote } from '../i18n/LocaleNote';
import { useI18n } from '../i18n/useLocale';
import { VEI_MESSAGES, type EruptionId, type VeiMessages } from '../i18n/messages/vei';
import { LocalFaq } from '../i18n/batches/t11Ui';

const UNITS: VolumeUnit[] = ['km3', 'mi3', 'm3'];
const byAge = [...FAMOUS].sort((a, b) => b.vei - a.vei || a.age - b.age);

/** The comparison sentence in another language (English keeps lib/vei's). */
function compareIn(m: VeiMessages, a: FamousEruption, b: FamousEruption, int: (n: number) => string): string {
  const w = (e: FamousEruption) => m.famous[e.id as EruptionId];
  if (a.vei === b.vei) return m.same(w(a), w(b), a.vei);
  const [small, big] = a.vei < b.vei ? [a, b] : [b, a];
  if (small.vei === 0) return m.vsZero(w(big), big.vei, w(small));
  return m.times(w(big), big.vei, int(sizeRatio(small.vei, big.vei)), w(small), small.vei);
}

export default function VolcanoVeiPage() {
  const { locale, f } = useI18n();
  const m = VEI_MESSAGES[locale];
  const en = locale === 'en';
  usePageTitle(m.metaTitle);
  const V = en ? 'VEI' : m.cols[0]!;
  const level = (v: number) => (en ? VEI[v]! : { vei: v, ...m.levels[v]! });
  const often = (v: number) => (en ? VEI_HOW_OFTEN[v]! : m.howOften[v]!);
  const eruption = (e: FamousEruption) => (en ? e : { ...e, ...m.famous[e.id as EruptionId] });
  const ids = { vol: useId(), unit: useId(), a: useId(), b: useId() };
  const [vol, setVol] = useState('1');
  const [unit, setUnit] = useState<VolumeUnit>('km3');
  const [ea, setEa] = useState('st-helens');
  const [eb, setEb] = useState('tambora');
  const volNum = Number(vol);
  const calc = vol.trim() === '' ? null : veiFromVolume(toCubicMetres(volNum, unit));
  const calcLevel = calc === null ? null : level(calc);
  const pa = FAMOUS.find((e) => e.id === ea)!, pb = FAMOUS.find((e) => e.id === eb)!;
  return (
    <div>
      <PageHeader
        crumbs={
          en
            ? [{ label: 'Home', to: '/' }, { label: 'Volcanoes', to: '/volcanoes' }, { label: 'Eruption size (VEI)' }]
            : [{ label: m.home, to: `/${locale}` }, { label: m.crumb }]
        }
        title={m.title}
        lede={m.lede}
      />

      <p className="mt-6 max-w-prose border-l-4 border-trace bg-surface px-5 py-4">
        <strong>{m.inShortLead}</strong> {m.inShort}
      </p>

      <div className="mt-8 overflow-x-auto" role="region" aria-label={m.chartAria} tabIndex={0}>
        <svg viewBox="0 0 720 260" className="min-w-[40rem]" role="img" aria-label={m.chartLabel(8)}>
          {VEI.slice(1).map((v, i) => {
            // Circle area grows 2.5× per step so all eight fit on the page.
            const r = 4 * Math.pow(Math.sqrt(2.5), i);
            const cx = 30 + i * 90;
            return (
              <g key={v.vei}>
                <circle cx={Math.min(cx, 720 - r - 4)} cy={130} r={r} fill="#c8553d" fillOpacity={0.35 + i * 0.08} />
                <text x={cx} y={250} textAnchor="middle" className="fill-current text-[14px]">{V} {v.vei}</text>
              </g>
            );
          })}
        </svg>
        <p className="text-sm text-muted">{m.circlesNote}</p>
      </div>

      <div id="vei-table" className="mt-6 overflow-x-auto" role="region" aria-label={m.tableAria} tabIndex={0}>
        <table className="w-full min-w-[40rem] text-left">
          <caption className="sr-only">{m.caption}</caption>
          <thead className="text-sm text-muted">
            <tr>
              {m.cols.map((h) => (
                <th key={h} scope="col" className="py-2 pr-3 font-medium">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {VEI.map(({ vei }) => level(vei)).map((v) => (
              <tr key={v.vei} className="border-t border-border">
                <th scope="row" className="py-2 pr-3 font-display text-xl">{v.vei}</th>
                <td className="py-2 pr-3">{v.word}</td>
                <td className="py-2 pr-3">{v.ejecta}</td>
                <td className="py-2 pr-3">{v.column}</td>
                <td className="py-2 pr-3">{often(v.vei)}</td>
                <td className="py-2">{v.example}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-12 grid gap-10 lg:grid-cols-2">
        <section aria-labelledby="calc-heading">
          <h2 id="calc-heading" className="text-2xl">{m.calcHeading}</h2>
          <p className="mt-1 text-sm text-muted">{m.calcIntro}</p>
          <form className="mt-4 flex flex-wrap items-end gap-4" onSubmit={(e) => e.preventDefault()}>
            <div>
              <label htmlFor={ids.vol} className="block text-sm font-medium">{m.volume}</label>
              <input id={ids.vol} type="number" inputMode="decimal" min={0} step="any" value={vol} onChange={(e) => setVol(e.target.value)} className="mt-1 w-32 rounded-lg border border-border bg-transparent px-3 py-2" />
            </div>
            <div>
              <label htmlFor={ids.unit} className="block text-sm font-medium">{m.unit}</label>
              <select id={ids.unit} value={unit} onChange={(e) => setUnit(e.target.value as VolumeUnit)} className="mt-1 rounded-lg border border-border bg-surface px-3 py-2">
                {UNITS.map((u) => (
                  <option key={u} value={u}>{m.units[u]}</option>
                ))}
              </select>
            </div>
          </form>
          <p id="vei-result" aria-live="polite" className="mt-4 text-lg">
            {calcLevel ? (
              <>
                <span className="font-display text-3xl">{V} {calcLevel.vei}</span>
                {en
                  ? ` (${calcLevel.word.toLowerCase()}): eruptions this size happen ${VEI_HOW_OFTEN[calcLevel.vei]!.toLowerCase()} somewhere in the world. Example: ${calcLevel.example}.`
                  : m.calcResult(calcLevel.word, m.howOftenIn[calcLevel.vei]!, calcLevel.example)}
              </>
            ) : (
              m.enterVolume
            )}
          </p>
          <p className="mt-2 text-sm text-muted">{m.calcNote}</p>
        </section>

        <section aria-labelledby="cmp-heading">
          <h2 id="cmp-heading" className="text-2xl">{m.cmpHeading}</h2>
          <div className="mt-4 flex flex-wrap items-end gap-4">
            {[
              { id: ids.a, label: m.first, v: ea, set: setEa },
              { id: ids.b, label: m.second, v: eb, set: setEb },
            ].map((f) => (
              <div key={f.id}>
                <label htmlFor={f.id} className="block text-sm font-medium">{f.label}</label>
                <select id={f.id} value={f.v} onChange={(e) => f.set(e.target.value)} className="mt-1 max-w-[16rem] rounded-lg border border-border bg-surface px-3 py-2">
                  {FAMOUS.map(eruption).map((e) => (
                    <option key={e.id} value={e.id}>{m.option(e.name, e.when, e.vei)}</option>
                  ))}
                </select>
              </div>
            ))}
          </div>
          <p id="cmp-result" aria-live="polite" className="mt-4 text-lg">{en ? compareEruptions(pa, pb) : compareIn(m, pa, pb, f.int)}</p>
        </section>
      </div>

      <section aria-labelledby="famous-heading" className="mt-12">
        <h2 id="famous-heading" className="text-2xl">{m.famousHeading}</h2>
        <ul id="famous-list" className="mt-3 max-w-3xl list-none p-0">
          {byAge.map(eruption).map((e) => (
            <li key={e.id} className="flex gap-4 border-t border-border py-3">
              <span className="w-16 shrink-0 font-display text-xl tabular-nums">{V} {e.vei}</span>
              <span>
                <span className="font-medium">{e.name}</span>, {e.when}
                <span className="block text-sm text-muted">{e.note}</span>
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">{m.perspectiveHeading}</h2>
        <p className="mt-3">{m.perspective}</p>
        {en ? (
          <p className="mt-3">
            VEI measures size, not deadliness: a small eruption can be deadly if it melts glaciers into mudflows, as at Nevado del Ruiz in 1985. See active volcanoes on the <Link to="/volcanoes">volcanoes page</Link>, and compare earthquake sizes with the <Link to="/earthquake-size-comparer">earthquake size comparer</Link>.
          </p>
        ) : (
          <p className="mt-3">
            {m.deadly} {m.links.map((x, i) => (x.to ? <Link key={i} to={x.to}>{x.text}</Link> : x.text))}
          </p>
        )}
        <p className="mt-3 text-sm text-muted">{m.credit}</p>
      </section>
      <LocalFaq locale={locale} items={m.faq} />
      <LocaleNote />
    </div>
  );
}
