import { useId } from 'react';
import { useSearchParams } from 'react-router-dom';
import { PageHeader } from '../components/PageHeader';
import { usePageTitle } from '../hooks/usePageTitle';
import { npf, pixelPitch, rule500, SENSORS } from '../lib/batch5';
import { exposureTable, TARGETS, trailPixels } from '../lib/starTrails';
import { richText } from '../components/PageFaq';
import { LocaleNote } from '../i18n/LocaleNote';
import { LOCALES } from '../i18n/locales';
import { ASTRO_PHOTO_MESSAGES } from '../i18n/messages/astrophotography';
import { useI18n } from '../i18n/useLocale';

export default function AstrophotographyPage() {
  const { locale, f } = useI18n();
  const m = ASTRO_PHOTO_MESSAGES[locale];
  usePageTitle(m.metaTitle);
  const plain = (n: number) => (locale === 'en' ? String(n) : new Intl.NumberFormat(LOCALES[locale].intl, { maximumFractionDigits: 3 }).format(n));
  const [sp, setSp] = useSearchParams();
  const ids = { s: useId(), f: useId(), n: useId(), mp: useId(), d: useId(), t: useId() };
  const sensor = SENSORS.find((s) => s.id === sp.get('s')) ?? SENSORS[0];
  const focal = Number(sp.get('f') ?? '24');
  const fNum = Number(sp.get('n') ?? '2.8');
  const mp = Number(sp.get('mp') ?? '24');
  const dec = Number(sp.get('d') ?? '0');
  const set = (k: string, v: string) => {
    const n = new URLSearchParams(sp);
    n.set(k, v);
    setSp(n, { replace: true });
  };
  const ok = focal > 0 && fNum > 0 && mp > 0;
  const pitch = ok ? pixelPitch(sensor.widthMm, mp) : 0;
  const t500 = ok ? rule500(focal, sensor.crop) : 0;
  const tNpf = ok ? npf(focal, fNum, pitch, dec) : 0;
  const trail500 = ok ? trailPixels(t500, focal, pitch, dec) : 0;
  const trailNpf = ok ? trailPixels(tNpf, focal, pitch, dec) : 0;
  const rows = ok ? exposureTable(sensor, mp, fNum, dec) : [];
  const target = TARGETS.find((x) => x.dec === dec);
  const secs = (t: number) => (t < 10 ? f.num(t, 1) : f.int(t));
  const field = (id: string, label: string, k: string, value: number, step: number, min: number) => (
    <div>
      <label htmlFor={id} className="block text-sm font-medium">{label}</label>
      <input id={id} type="number" inputMode="decimal" step={step} min={min} value={Number.isFinite(value) ? value : ''} onChange={(e) => set(k, e.target.value)} className="mt-1 w-32 rounded-lg border border-border bg-transparent px-3 py-2" />
    </div>
  );

  return (
    <div>
      <PageHeader
        crumbs={[
          { label: m.home, to: locale === 'en' ? '/' : `/${locale}` },
          ...(m.crumbParent ? [{ label: m.crumbParent, to: '/stargazing-forecast' }] : []),
          { label: m.crumb },
        ]}
        title={m.title}
        lede={m.lede}
      />

      <form className="mt-6 flex flex-wrap items-end gap-4" onSubmit={(e) => e.preventDefault()}>
        <div>
          <label htmlFor={ids.s} className="block text-sm font-medium">{m.sensorLabel}</label>
          <select id={ids.s} value={sensor.id} onChange={(e) => set('s', e.target.value)} className="mt-1 rounded-lg border border-border bg-transparent px-3 py-2">
            {SENSORS.map((s) => (
              <option key={s.id} value={s.id}>{m.sensors[s.id][0]}</option>
            ))}
          </select>
        </div>
        {field(ids.f, m.focalLabel, 'f', focal, 1, 1)}
        {field(ids.n, m.apertureLabel, 'n', fNum, 0.1, 0.5)}
        {field(ids.mp, m.mpLabel, 'mp', mp, 1, 1)}
        <div>
          <label htmlFor={ids.t} className="block text-sm font-medium">{m.aimLabel}</label>
          <select id={ids.t} value={target?.id ?? ''} onChange={(e) => { const x = TARGETS.find((y) => y.id === e.target.value); if (x) set('d', String(x.dec)); }} className="mt-1 rounded-lg border border-border bg-transparent px-3 py-2">
            {!target && <option value="">{m.ownDec}</option>}
            {TARGETS.map((x) => (
              <option key={x.id} value={x.id}>{m.targets[x.id]}</option>
            ))}
          </select>
        </div>
        {field(ids.d, m.decLabel, 'd', dec, 5, -90)}
      </form>
      <p className="mt-2 text-sm text-muted">{m.decHint}</p>

      {ok && (
        <section aria-labelledby="res-heading" className="mt-8 grid gap-6 md:grid-cols-2">
          <div className="border-l-4 border-trace bg-surface px-5 py-5">
            <h2 id="res-heading" className="text-lg text-muted">{m.npfHeading}</h2>
            <p className="mt-1 font-display text-5xl tabular-nums">{secs(tNpf)} s</p>
            <p className="mt-2 text-sm">{m.npfNote(f.num(pitch, 1), f.num(trailNpf, 1))}</p>
          </div>
          <div className="border-l-4 border-border bg-surface px-5 py-5">
            <h2 className="text-lg text-muted">{m.r500Heading}</h2>
            <p className="mt-1 font-display text-5xl tabular-nums">{secs(t500)} s</p>
            <p className="mt-2 text-sm">{m.r500Note(f.int(focal * sensor.crop), f.num(trail500, 1), trail500 > 4)}</p>
          </div>
        </section>
      )}

      {ok && (
        <section aria-labelledby="lens-heading" className="mt-10">
          <h2 id="lens-heading" className="text-2xl">{m.lensHeading}</h2>
          <p className="mt-2 max-w-prose text-sm text-muted">{m.lensIntro(plain(fNum), m.sensors[sensor.id][1], plain(mp), plain(dec))}</p>
          <div className="mt-4 overflow-x-auto">
            <table className="min-w-[28rem] text-left tabular-nums">
              <caption className="sr-only">{m.lensCaption}</caption>
              <thead>
                <tr className="border-b border-border text-sm text-muted">
                  <th scope="col" className="py-2 pr-6 font-medium">{m.cols.lens}</th>
                  <th scope="col" className="py-2 pr-6 font-medium">{m.cols.npf}</th>
                  <th scope="col" className="py-2 pr-6 font-medium">{m.cols.r500}</th>
                  <th scope="col" className="py-2 font-medium">{m.cols.drift}</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.focalMm} className={`border-b border-border ${r.focalMm === focal ? 'font-semibold' : ''}`}>
                    <th scope="row" className="py-2 pr-6 font-normal">
                      <button type="button" onClick={() => set('f', String(r.focalMm))} className="underline decoration-dotted underline-offset-4 hover:text-accent" aria-label={m.useLens(f.int(r.focalMm))}>
                        {r.focalMm} mm
                      </button>
                    </th>
                    <td className="py-2 pr-6">{secs(r.npfS)} s</td>
                    <td className="py-2 pr-6">{secs(r.rule500S)} s</td>
                    <td className="py-2">{f.num(r.trail500Px, 1)} px</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">{m.whichHeading}</h2>
        {m.which.map((t) => (
          <p key={t.slice(0, 24)} className="mt-3">
            {richText(t)}
          </p>
        ))}
        <p className="mt-3 text-sm text-muted">{m.formulas}</p>
      </section>
      <LocaleNote />
    </div>
  );
}
