import { Fragment, useId, useState } from 'react';
import { PageHeader } from '../components/PageHeader';
import { usePageTitle } from '../hooks/usePageTitle';
import { LAYERS } from '../lib/batch9';
import { atDepth, EARTH_RADIUS_KM, LAYER_DEPTHS, layerShares } from '../lib/earthInterior';
import { LOCALES } from '../i18n/locales';
import { LocaleNote } from '../i18n/LocaleNote';
import { useI18n } from '../i18n/useLocale';
import { EARTH_LAYERS_MESSAGES, type LayerId } from '../i18n/messages/earthLayers';
import { cap, LocalFaq, pctFmt, Rich } from '../i18n/batches/t03Ui';

const SHARES = layerShares();

const COLORS: Record<string, string> = { crust: '#8b6b4a', 'upper-mantle': '#c8553d', 'lower-mantle': '#e07b39', 'outer-core': '#f2b134', 'inner-core': '#ffe08a' };

export default function EarthLayersPage() {
  const { locale } = useI18n();
  const m = EARTH_LAYERS_MESSAGES[locale];
  usePageTitle(m.metaTitle);
  const intl = LOCALES[locale].intl;
  const fmt = (n: number, d = 0) => n.toLocaleString(intl, { maximumFractionDigits: d, minimumFractionDigits: d });
  const pct = (x: number) => pctFmt(intl, x, x < 0.01 ? 1 : 0);
  const name = (id: string) => m.layers[id as LayerId].name;
  const [sel, setSel] = useState('crust');
  const depthId = useId();
  const [depth, setDepth] = useState(2891);
  const here = atDepth(depth);
  const layer = LAYERS.find((l) => l.id === sel)!;
  const lt = m.layers[layer.id as LayerId];
  const hereText = m.layers[here.layer.id];
  const R = 160;
  // The crust is too thin to see at true scale, so it is drawn at a minimum visible thickness.
  const radius = (km: number) => (km / 6371) * R;

  return (
    <div>
      <PageHeader
        crumbs={[{ label: m.home, to: locale === 'en' ? '/' : `/${locale}` }, m.parent, { label: m.crumb }]}
        title={m.title}
        lede={m.lede}
      />

      <div className="mt-8 grid items-start gap-8 md:grid-cols-[minmax(0,22rem)_1fr]">
        <svg viewBox="0 0 340 340" className="w-full max-w-sm" role="img" aria-label={m.drawingLabel(fmt(depth))}>
          {LAYERS.map((l) => (
            <circle key={l.id} cx="170" cy="170" r={Math.max(radius(l.r0), l.id === 'crust' ? R : 0)} fill={COLORS[l.id]} stroke={sel === l.id ? '#ffffff' : 'none'} strokeWidth="3" />
          ))}
          {depth > 0 && depth < EARTH_RADIUS_KM && <circle cx="170" cy="170" r={radius(EARTH_RADIUS_KM - depth)} fill="none" stroke="#111111" strokeWidth="2" strokeDasharray="5 4" />}
        </svg>
        <div>
          <div role="group" aria-label={m.chooseLayer} className="flex flex-wrap gap-2">
            {LAYERS.map((l) => (
              <button key={l.id} type="button" aria-pressed={sel === l.id} onClick={() => setSel(l.id)} className={`rounded-lg border px-3 py-1.5 ${sel === l.id ? 'border-accent bg-surface font-medium' : 'border-border'}`}>
                {name(l.id)}
              </button>
            ))}
          </div>
          <section aria-live="polite" aria-labelledby="layer-heading" className="mt-6 border-l-4 bg-surface px-5 py-5" style={{ borderColor: COLORS[layer.id] }}>
            <h2 id="layer-heading" className="text-2xl">{lt.name}</h2>
            <dl className="mt-3 grid grid-cols-[8rem_minmax(0,1fr)] gap-y-2">
              <dt className="text-muted">{m.depth}</dt>
              <dd>{lt.depth}</dd>
              <dt className="text-muted">{m.thickness}</dt>
              <dd>{lt.thick}</dd>
              <dt className="text-muted">{m.temperature}</dt>
              <dd>{lt.temp}</dd>
              <dt className="text-muted">{m.madeOf}</dt>
              <dd>{lt.made}</dd>
            </dl>
            <p className="mt-3">{lt.fact}</p>
          </section>
        </div>
      </div>

      <section aria-labelledby="depth-heading" className="mt-12">
        <h2 id="depth-heading" className="text-2xl">{m.goDownHeading}</h2>
        <p className="mt-1 max-w-prose text-sm text-muted">{m.goDownNote}</p>
        <div className="mt-4 max-w-3xl rounded-lg border border-border p-4">
          <div className="flex flex-wrap items-end gap-4">
            <div className="min-w-[14rem] flex-1">
              <label htmlFor={`${depthId}-r`} className="block text-sm text-muted">{m.depthLabel}</label>
              <input
                id={`${depthId}-r`}
                type="range"
                min={0}
                max={EARTH_RADIUS_KM}
                step={1}
                value={depth}
                onChange={(e) => setDepth(Number(e.target.value))}
                className="mt-2 w-full"
                aria-valuetext={m.rangeText(fmt(depth), hereText.name)}
              />
            </div>
            <div>
              <label htmlFor={`${depthId}-n`} className="block text-sm text-muted">km</label>
              <input
                id={`${depthId}-n`}
                type="number"
                inputMode="numeric"
                min={0}
                max={EARTH_RADIUS_KM}
                value={depth}
                onChange={(e) => setDepth(Math.min(EARTH_RADIUS_KM, Math.max(0, Number(e.target.value) || 0)))}
                className="mt-1 w-28 rounded-lg border border-border bg-transparent px-3 py-2"
              />
            </div>
          </div>
          <div role="group" aria-label={m.jumpTo} className="mt-3 flex flex-wrap gap-2 text-sm">
            {m.stops.map(([label, d]) => (
              <button key={label} type="button" aria-pressed={depth === d} onClick={() => setDepth(d)} className={`rounded-lg border px-2.5 py-1 ${depth === d ? 'border-accent bg-surface font-medium' : 'border-border'}`}>
                {label}
              </button>
            ))}
          </div>
          <div id="depth-result" aria-live="polite" className="mt-5">
            <p className="text-lg">
              {m.atDepth(fmt(depth), fmt(depth * 0.621371), pct(here.share), hereText.inLayer).map((part, i) => (
                <Fragment key={i}>{part.bold ? <strong>{part.text}</strong> : part.text}</Fragment>
              ))}
            </p>
            <dl className="mt-3 grid gap-x-8 gap-y-4 sm:grid-cols-2">
              <div className="border-t border-border pt-2">
                <dt className="text-sm text-muted">{m.pressure}</dt>
                <dd className="font-display text-2xl tabular-nums">{here.pressureGPa < 1 ? fmt(here.pressureGPa, 2) : fmt(here.pressureGPa, 1)} GPa</dd>
                <dd className="text-sm text-muted">{m.pressureNote(fmt(here.pressureAtm < 1000 ? here.pressureAtm : Math.round(here.pressureAtm / 1000) * 1000))}</dd>
              </div>
              <div className="border-t border-border pt-2">
                <dt className="text-sm text-muted">{m.density}</dt>
                <dd className="font-display text-2xl tabular-nums">{fmt(here.densityGcm3, 1)} g/cm³</dd>
                <dd className="text-sm text-muted">{m.densityNote(fmt(here.densityGcm3, 1))}</dd>
              </div>
              <div className="border-t border-border pt-2">
                <dt className="text-sm text-muted">{m.gravity}</dt>
                <dd className="font-display text-2xl tabular-nums">{fmt(here.gravityMs2, 1)} m/s²</dd>
                <dd className="text-sm text-muted">{m.gravityNote(pct(here.gravityMs2 / 9.82))}</dd>
              </div>
              <div className="border-t border-border pt-2">
                <dt className="text-sm text-muted">{m.tempHere}</dt>
                <dd className="font-display text-xl">{cap(hereText.temp)}</dd>
                <dd className="text-sm text-muted">{m.tempHereNote}</dd>
              </div>
            </dl>
          </div>
        </div>
        <p className="mt-3 max-w-prose text-sm text-muted">
          {m.gravityExplain}
        </p>
      </section>

      <section aria-labelledby="shares-heading" className="mt-12">
        <h2 id="shares-heading" className="text-2xl">{m.comparedHeading}</h2>
        <div className="mt-3 overflow-x-auto" role="region" aria-label={m.tableRegion} tabIndex={0}>
          <table className="w-full min-w-[34rem] max-w-3xl text-left">
            <caption className="sr-only">{m.tableCaption}</caption>
            <thead className="text-sm text-muted">
              <tr>
                {m.cols.map((h) => (
                  <th key={h} scope="col" className="py-2 pr-3 font-medium">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {LAYER_DEPTHS.map((l, i) => (
                <tr key={l.id} className="border-t border-border">
                  <th scope="row" className="py-2 pr-3 font-medium">
                    <span className="mr-2 inline-block h-3 w-3 rounded-sm align-middle" style={{ background: COLORS[l.id] }} aria-hidden="true" />
                    {name(l.id)}
                  </th>
                  <td className="py-2 pr-3 tabular-nums">{m.range(fmt(l.top), fmt(l.bottom))}</td>
                  <td className="py-2 pr-3">{m.layers[l.id].state}</td>
                  <td className="py-2 pr-3 tabular-nums">{pct(SHARES[i]!.volume)}</td>
                  <td className="py-2 tabular-nums">{pct(SHARES[i]!.mass)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-2 max-w-prose text-sm text-muted">
          {m.sharesNote}
        </p>
      </section>

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">{m.howHeading}</h2>
        <p className="mt-3">{m.how}</p>
        <p className="mt-3">{m.behaves}</p>
        <p className="mt-3">
          <Rich text={m.seeAlso} />
        </p>
        <p className="mt-3 text-sm text-muted">{m.credit}</p>
      </section>
      <LocalFaq locale={locale} heading={m.faqHeading} items={m.faq} />
      <LocaleNote />
    </div>
  );
}
