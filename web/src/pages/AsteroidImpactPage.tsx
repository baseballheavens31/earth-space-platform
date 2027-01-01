import { useId } from 'react';
import { useSearchParams } from 'react-router-dom';
import { PageHeader } from '../components/PageHeader';
import { usePageTitle } from '../hooks/usePageTitle';
import { impact } from '../lib/batch8';
import { blastRings, fireballRadiusM, J_PER_MT, recurrenceYears, seismicMagnitude } from '../lib/impactEffects';
import { richText } from '../components/PageFaq';
import { LocaleNote } from '../i18n/LocaleNote';
import { t01Path } from '../i18n/batches/t01';
import { ASTEROID_IMPACT_MESSAGES } from '../i18n/messages/asteroidImpact';
import { useI18n } from '../i18n/useLocale';

const TYPES = [
  { id: 'stony', density: 3000 },
  { id: 'iron', density: 7800 },
  { id: 'icy', density: 1000 },
] as const;

// Energies of well-known events, megatons of TNT (rounded from published estimates).
// Names in each language: ASTEROID_IMPACT_MESSAGES[locale].compare, in this order.
const BENCH = [{ mt: 0.015 }, { mt: 0.5 }, { mt: 12 }, { mt: 50 }, { mt: 10 }, { mt: 1e8 }];

// Labels in each language: ASTEROID_IMPACT_MESSAGES[locale].presets, in this order.
const PRESETS = [
  { d: 19, v: 19, t: 'stony', a: 18 },
  { d: 50, v: 12.8, t: 'iron', a: 45 },
  { d: 1000, v: 17, t: 'stony', a: 45 },
  { d: 10000, v: 20, t: 'stony', a: 45 },
] as const;

export default function AsteroidImpactPage() {
  const { locale, f } = useI18n();
  const m = ASTEROID_IMPACT_MESSAGES[locale];
  usePageTitle(m.metaTitle);
  const en = locale === 'en';
  const fixed = (x: number, d: number) => (en ? x.toFixed(d) : f.num(x, d));
  const km = (x: number) =>
    en
      ? x < 1
        ? `${f.int(x * 1000)} m (${f.int(x * 3281)} ft)`
        : `${x < 10 ? x.toFixed(1) : f.int(x)} km (${(x * 0.621).toFixed(x * 0.621 < 10 ? 1 : 0)} mi)`
      : x < 1
        ? `${f.int(x * 1000)} m`
        : `${x < 10 ? f.num(x, 1) : f.int(x)} km`;
  const fmtMt = (mt: number) => {
    const e =
      mt < 0.001
        ? { unit: 't' as const, n: Math.round(mt * 1e6), value: f.int(mt * 1e6) }
        : mt < 1
          ? { unit: 'kt' as const, n: Math.round(mt * 1000), value: f.int(mt * 1000) }
          : mt < 1e6
            ? { unit: 'Mt' as const, n: 2, value: mt < 10 ? fixed(mt, 1) : f.int(mt) }
            : { unit: 'MMt' as const, n: 2, value: fixed(mt / 1e6, mt < 1e7 ? 1 : 0) };
    return m.energy({ unit: e.unit, value: e.value, one: e.n === 1 });
  };
  const [sp, setSp] = useSearchParams();
  const ids = { d: useId(), v: useId(), t: useId(), a: useId() };
  const num = (k: string, d: number, max: number) => {
    const v = Number(sp.get(k) ?? d);
    return Number.isFinite(v) && v > 0 && v <= max ? v : d;
  };
  const diameter = num('d', 100, 20000), speed = num('v', 17, 72), angle = num('a', 45, 90);
  const type = TYPES.find((x) => x.id === sp.get('t')) ?? TYPES[0];
  const set = (k: string, v: string) => {
    const n = new URLSearchParams(sp);
    n.set(k, v);
    setSp(n, { replace: true });
  };
  const r = impact(diameter, speed, type.density, angle);
  const nearIdx = BENCH.indexOf([...BENCH].sort((a, b) => Math.abs(Math.log10(a.mt / r.energyMt)) - Math.abs(Math.log10(b.mt / r.energyMt)))[0]!);
  const near = BENCH[nearIdx]!;
  const ratio = r.energyMt / near.mt;
  const joules = r.energyMt * J_PER_MT;
  const rings = blastRings(r.energyMt);
  const quake = seismicMagnitude(joules);
  const preset = (p: (typeof PRESETS)[number]) => {
    const n = new URLSearchParams(sp);
    n.set('d', String(p.d));
    n.set('v', String(p.v));
    n.set('t', p.t);
    n.set('a', String(p.a));
    setSp(n, { replace: true });
  };

  return (
    <div>
      <PageHeader
        crumbs={[
          { label: m.home, to: en ? '/' : `/${locale}` },
          { label: m.crumbParent, to: t01Path('/asteroids', locale) },
          { label: m.crumb },
        ]}
        title={m.title}
        lede={m.lede}
      />

      <div className="mt-6 flex flex-wrap items-center gap-2" role="group" aria-label={m.tryGroup}>
        <span className="text-sm text-muted">{m.tryLabel}</span>
        {PRESETS.map((p, i) => (
          <button key={p.d} type="button" onClick={() => preset(p)} className="rounded-full border border-border px-3 py-1 text-sm hover:border-accent">
            {m.presets[i]}
          </button>
        ))}
      </div>

      <form className="mt-4 flex flex-wrap items-end gap-4" onSubmit={(e) => e.preventDefault()}>
        <div>
          <label htmlFor={ids.d} className="block text-sm font-medium">{m.diameter}</label>
          <input id={ids.d} type="number" inputMode="decimal" min={1} max={20000} value={diameter} onChange={(e) => set('d', e.target.value)} className="mt-1 w-32 rounded-lg border border-border bg-transparent px-3 py-2" />
        </div>
        <div>
          <label htmlFor={ids.v} className="block text-sm font-medium">{m.speed}</label>
          <input id={ids.v} type="number" inputMode="decimal" min={11} max={72} value={speed} onChange={(e) => set('v', e.target.value)} className="mt-1 w-32 rounded-lg border border-border bg-transparent px-3 py-2" />
        </div>
        <div>
          <label htmlFor={ids.t} className="block text-sm font-medium">{m.madeOf}</label>
          <select id={ids.t} value={type.id} onChange={(e) => set('t', e.target.value)} className="mt-1 rounded-lg border border-border bg-transparent px-3 py-2">
            {TYPES.map((x) => (
              <option key={x.id} value={x.id}>{m.types[x.id]}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor={ids.a} className="block text-sm font-medium">{m.angle}</label>
          <input id={ids.a} type="number" inputMode="decimal" min={5} max={90} value={angle} onChange={(e) => set('a', e.target.value)} className="mt-1 w-28 rounded-lg border border-border bg-transparent px-3 py-2" />
        </div>
      </form>
      <p className="mt-2 text-sm text-muted">{m.speedHint}</p>

      <section aria-labelledby="res-heading" aria-live="polite" className="mt-8 border-l-4 border-trace bg-surface px-5 py-5">
        <h2 id="res-heading" className="text-2xl">
          {fmtMt(r.energyMt)}
        </h2>
        <p className="mt-2">
          {m.compare(
            ratio >= 1.5
              ? { kind: 'times', value: f.int(ratio) }
              : ratio <= 0.67
                ? { kind: 'pct', value: en ? `${(ratio * 100).toFixed(0)}%` : f.pct(ratio) }
                : { kind: 'same', value: '' },
            nearIdx,
          )}
        </p>
        <p className="mt-3">
          {r.airburst
            ? m.airburst
            : m.crater(
                en
                  ? `${r.craterKm! < 1 ? `${f.int(r.craterKm! * 1000)} meters` : `${r.craterKm!.toFixed(1)} km`} (${r.craterKm! < 1.6 ? `${f.int(r.craterKm! * 3281)} feet` : `${(r.craterKm! * 0.621).toFixed(1)} miles`})`
                  : r.craterKm! < 1
                    ? `${f.int(r.craterKm! * 1000)} m`
                    : `${f.num(r.craterKm!, 1)} km`,
              )}
        </p>
        <p className="mt-3">{m.often(m.every(recurrenceYears(r.energyMt)))}</p>
      </section>

      <section aria-labelledby="fx-heading" className="mt-10">
        <h2 id="fx-heading" className="text-2xl">{m.effectsHeading}</h2>
        {r.airburst ? (
          <p className="mt-3 max-w-prose">{m.airburstEffects}</p>
        ) : (
          <>
            <dl className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <div className="rounded-2xl border border-border bg-surface px-5 py-4">
                <dt className="text-sm text-muted">{m.fireball}</dt>
                <dd className="mt-1 font-display text-3xl tabular-nums">{km(fireballRadiusM(joules) / 1000)}</dd>
                <dd className="mt-1 text-sm">{m.fireballNote}</dd>
              </div>
              <div className="rounded-2xl border border-border bg-surface px-5 py-4">
                <dt className="text-sm text-muted">{m.shaking}</dt>
                <dd className="mt-1 font-display text-3xl tabular-nums">{m.magnitude(fixed(quake, 1))}</dd>
                <dd className="mt-1 text-sm">{m.shakingNote}</dd>
              </div>
              <div className="rounded-2xl border border-border bg-surface px-5 py-4">
                <dt className="text-sm text-muted">{m.craterLabel}</dt>
                <dd className="mt-1 font-display text-3xl tabular-nums">{km(r.craterKm!)}</dd>
                <dd className="mt-1 text-sm">{r.craterKm! < 3.2 ? m.simpleCrater : m.complexCrater}</dd>
              </div>
            </dl>
            <h3 className="mt-8 text-lg font-medium">{m.blastHeading}</h3>
            <table className="mt-3 text-left tabular-nums">
              <caption className="sr-only">{m.blastCaption}</caption>
              <thead>
                <tr className="border-b border-border text-sm text-muted">
                  <th scope="col" className="py-2 pr-6 font-medium">{m.outTo}</th>
                  <th scope="col" className="py-2 font-medium">{m.damage}</th>
                </tr>
              </thead>
              <tbody>
                {rings.map((g, i) => (
                  <tr key={g.pa} className="border-b border-border">
                    <th scope="row" className="py-2 pr-6 font-normal">{km(g.km)}</th>
                    <td className="py-2">{m.blast[i]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="mt-3 max-w-prose text-sm text-muted">{m.blastNote}</p>
          </>
        )}
      </section>

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">{m.oftenHeading}</h2>
        {m.oftenText.map((t) => (
          <p key={t.slice(0, 24)} className="mt-3">
            {richText(t)}
          </p>
        ))}
        <p className="mt-3 text-sm text-muted">{m.method}</p>
      </section>
      <LocaleNote />
    </div>
  );
}
