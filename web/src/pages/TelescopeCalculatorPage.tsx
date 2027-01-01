import { useId } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { PageHeader } from '../components/PageHeader';
import { usePageTitle } from '../hooks/usePageTitle';
import { scope } from '../lib/batch8';
import { BARLOWS, eyepieceTable, fitsInView, jupiterVsMoon, lightGrasp, minUsefulPower } from '../lib/eyepieces';
import { LocaleNote } from '../i18n/LocaleNote';
import { useI18n } from '../i18n/useLocale';
import { TELESCOPE_MESSAGES } from '../i18n/messages/telescope';
import { LocalFaq } from '../i18n/batches/t11Ui';

export default function TelescopeCalculatorPage() {
  const { locale, f } = useI18n();
  const m = TELESCOPE_MESSAGES[locale];
  const en = locale === 'en';
  usePageTitle(m.metaTitle);
  // English keeps its old number style; other languages use their decimal comma.
  const n = (v: number, d: number) => (en ? v.toFixed(d) : f.num(v, d));
  const c = m.cards;
  const [sp, setSp] = useSearchParams();
  const ids = { a: useId(), f: useId(), e: useId(), v: useId(), b: useId() };
  const num = (k: string, d: number) => {
    const v = Number(sp.get(k) ?? d);
    return Number.isFinite(v) && v > 0 ? v : d;
  };
  const ap = num('a', 130), fl = num('f', 650), ep = num('e', 25), afov = num('v', 52);
  const set = (k: string, v: string) => {
    const n = new URLSearchParams(sp);
    n.set(k, v);
    setSp(n, { replace: true });
  };
  const barlow = BARLOWS.includes(Number(sp.get('b'))) ? Number(sp.get('b')) : 1;
  const s = scope(ap, fl * barlow, ep, afov);
  const native = fl / ap;
  const rows = eyepieceTable(ap, fl, afov, barlow);
  const fits = fitsInView(s.trueFovDeg);
  const jup = jupiterVsMoon(s.magnification);
  const tooHigh = s.magnification > s.maxUseful;
  const field = (id: string, label: string, k: string, v: number) => (
    <div>
      <label htmlFor={id} className="block text-sm font-medium">{label}</label>
      <input id={id} type="number" inputMode="decimal" min={1} value={v} onChange={(e) => set(k, e.target.value)} className="mt-1 w-32 rounded-lg border border-border bg-transparent px-3 py-2" />
    </div>
  );
  const fov = s.trueFovDeg;

  return (
    <div>
      <PageHeader
        crumbs={
          en
            ? [{ label: 'Home', to: '/' }, { label: 'Stargazing', to: '/stargazing-forecast' }, { label: 'Telescope calculator' }]
            : [{ label: m.home, to: `/${locale}` }, { label: m.crumb }]
        }
        title={m.title}
        lede={m.lede}
      />

      <form className="mt-6 flex flex-wrap items-end gap-4" onSubmit={(e) => e.preventDefault()}>
        {field(ids.a, m.labels.aperture, 'a', ap)}
        {field(ids.f, m.labels.focal, 'f', fl)}
        {field(ids.e, m.labels.eyepiece, 'e', ep)}
        {field(ids.v, m.labels.afov, 'v', afov)}
        <div>
          <label htmlFor={ids.b} className="block text-sm font-medium">{m.labels.barlow}</label>
          <select id={ids.b} value={barlow} onChange={(e) => set('b', e.target.value)} className="mt-1 rounded-lg border border-border bg-transparent px-3 py-2">
            {BARLOWS.map((b) => (
              <option key={b} value={b}>{b === 1 ? m.labels.none : `${en ? b : f.num(b, b % 1 ? 1 : 0)}×`}</option>
            ))}
          </select>
        </div>
      </form>
      <p className="mt-2 text-sm text-muted">{m.printedNote}</p>

      <section aria-labelledby="res-heading" className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <h2 id="res-heading" className="sr-only">{m.results}</h2>
        {(
          [
            [c.mag[0], `${Math.round(s.magnification)}×`, tooHigh ? c.mag[1](s.maxUseful) : c.mag[2]],
            [c.fov[0], `${n(fov, 2)}°`, fov >= 0.5 ? c.fov[1](n(fov / 0.5, 1)) : c.fov[2](Math.round((fov / 0.5) * 100))],
            [c.pupil[0], `${n(s.exitPupilMm, 1)} mm`, s.exitPupilMm > 7 ? c.pupil[1] : s.exitPupilMm < 0.5 ? c.pupil[2] : c.pupil[3]],
            [c.faint[0], c.faint[1](n(s.limitingMag, 1)), c.faint[2]],
            [c.detail[0], `${n(s.dawesArcsec, 2)}″`, c.detail[1]],
            [c.ratio[0], `f/${n(native, 1)}`, `${native < 6 ? c.ratio[1] : native > 10 ? c.ratio[2] : c.ratio[3]}${barlow > 1 ? c.ratio[4](n(s.focalRatio, 1)) : ''}`],
            [c.grasp[0], `${en ? Math.round(lightGrasp(ap)).toLocaleString('en-US') : f.int(Math.round(lightGrasp(ap)))}×`, c.grasp[1]],
            [c.range[0], c.range[1](Math.ceil(minUsefulPower(ap)), s.maxUseful), c.range[2]],
          ] as [string, string, string][]
        ).map(([label, v, note]) => (
          <div key={label} className="rounded-2xl border border-border bg-surface px-5 py-4">
            <h3 className="text-sm text-muted">{label}</h3>
            <p className="mt-1 font-display text-3xl tabular-nums">{v}</p>
            <p className="mt-1 text-sm">{note}</p>
          </div>
        ))}
      </section>

      <section aria-labelledby="fit-heading" className="mt-10 max-w-prose">
        <h2 id="fit-heading" className="text-2xl">{m.fitHeading}</h2>
        <ul className="mt-3 space-y-1">
          {fits.map((t) => (
            <li key={t.name}>
              <span className="font-medium">{m.targets[t.name]}</span>
              {m.fitLine(m.targets[t.name], t.deg >= 0.1 ? `${en ? t.deg : f.num(t.deg, t.deg % 1 ? String(t.deg).split('.')[1]!.length : 0)}°` : `${en ? Math.round(t.deg * 60 * 10) / 10 : f.num(Math.round(t.deg * 60 * 10) / 10, 1)}′`, t.fits)}
            </li>
          ))}
        </ul>
        <p className="mt-3">
          {m.jupiter(Math.round(s.magnification), jup >= 1.1 ? m.jupiterTimes(n(jup, 1)) : jup >= 0.9 ? m.jupiterSame : m.jupiterPct(Math.round(jup * 100)))}
        </p>
      </section>

      <section aria-labelledby="set-heading" className="mt-10">
        <h2 id="set-heading" className="text-2xl">{m.setHeading}</h2>
        <p className="mt-2 max-w-prose text-sm text-muted">{m.setNote(afov, barlow > 1 ? `${en ? barlow : f.num(barlow, barlow % 1 ? 1 : 0)}×` : null)}</p>
        <div className="mt-4 overflow-x-auto">
          <table className="min-w-[34rem] text-left tabular-nums">
            <caption className="sr-only">{m.caption}</caption>
            <thead>
              <tr className="border-b border-border text-sm text-muted">
                <th scope="col" className="py-2 pr-6 font-medium">{m.cols.eyepiece}</th>
                <th scope="col" className="py-2 pr-6 font-medium">{m.cols.power}</th>
                <th scope="col" className="py-2 pr-6 font-medium">{m.cols.field}</th>
                <th scope="col" className="py-2 pr-6 font-medium">{m.cols.pupil}</th>
                <th scope="col" className="py-2 font-medium">{m.cols.use}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.eyepieceMm} className={`border-b border-border ${r.eyepieceMm === ep ? 'font-semibold' : ''}`}>
                  <th scope="row" className="py-2 pr-6 font-normal">
                    <button type="button" onClick={() => set('e', String(r.eyepieceMm))} className="underline decoration-dotted underline-offset-4 hover:text-accent" aria-label={m.useButton(r.eyepieceMm)}>
                      {r.eyepieceMm} mm
                    </button>
                  </th>
                  <td className="py-2 pr-6">{Math.round(r.magnification)}×</td>
                  <td className="py-2 pr-6">{n(r.trueFovDeg, 2)}°</td>
                  <td className="py-2 pr-6">{n(r.exitPupilMm, 1)} mm</td>
                  <td className="py-2">{m.uses[r.use]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">{m.apertureHeading}</h2>
        <p className="mt-3">{m.aperture}</p>
        {en ? (
          <p className="mt-3">
            Find targets on <Link to="/deep-sky-tonight">deep-sky objects tonight</Link> and the <Link to="/planets">planets</Link>.
          </p>
        ) : (
          <p className="mt-3">{m.links.map((x, i) => (x.to ? <Link key={i} to={x.to}>{x.text}</Link> : x.text))}</p>
        )}
        <p className="mt-3 text-sm text-muted">{m.rules}</p>
      </section>
      <LocalFaq locale={locale} items={m.faq} />
      <LocaleNote />
    </div>
  );
}
