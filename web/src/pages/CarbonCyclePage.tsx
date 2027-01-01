import { useCallback, useMemo } from 'react';
import { co2YearOnYear, fetchCo2 } from '@esi/core';
import { PageHeader } from '../components/PageHeader';
import { LoadingBlock } from '../components/States';
import { usePageTitle } from '../hooks/usePageTitle';
import { usePolled } from '../hooks/usePolled';
import { airCarbon, PREINDUSTRIAL_PPM, PROCESSES } from '../lib/carbonCycle';
import { CLIMATE_CO2_URL } from '../lib/config';
import { richText } from '../components/PageFaq';
import { t01Path } from '../i18n/batches/t01';
import { LocaleNote } from '../i18n/LocaleNote';
import { LOCALES } from '../i18n/locales';
import { CARBON_CYCLE_MESSAGES, type StoreId } from '../i18n/messages/carbonCycle';
import { useI18n } from '../i18n/useLocale';

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

// Carbon stores, billions of tonnes of carbon (GtC), rounded from IPCC AR6 WG1 Figure 5.12 and the Global Carbon Budget.
// Names and notes in each language: CARBON_CYCLE_MESSAGES[locale].stores.
const STORES: { id: StoreId; gtc: number; approx?: boolean }[] = [
  { id: 'deep', gtc: 37000 },
  { id: 'fossil', gtc: 1000, approx: true },
  { id: 'soils', gtc: 3200, approx: true },
  { id: 'air', gtc: 875 },
  { id: 'surface', gtc: 900 },
  { id: 'plants', gtc: 450, approx: true },
];

export default function CarbonCyclePage() {
  const { locale, f } = useI18n();
  const m = CARBON_CYCLE_MESSAGES[locale];
  const en = locale === 'en';
  usePageTitle(m.metaTitle);
  const gt = f.int;
  const monthName = (mo: number) =>
    en ? MONTHS[mo - 1]! : new Intl.DateTimeFormat(LOCALES[locale].intl, { month: 'long', timeZone: 'UTC' }).format(Date.UTC(2001, mo - 1, 15));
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
    () =>
      STORES.map((s) => {
        const [name, note] = m.stores[s.id];
        return s.id === 'air' && live
          ? { ...s, name, gtc: Math.round(live.gtc / 5) * 5, note: m.airNoteLive(f.int(live.latest.ppm), monthName(live.latest.month), live.latest.year, gt(live.gtc - live.extraGtc)) }
          : { ...s, name, note };
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [live, locale],
  );
  const max = Math.max(...stores.map((s) => s.gtc));
  return (
    <div>
      <PageHeader
        crumbs={[
          { label: m.home, to: en ? '/' : `/${locale}` },
          { label: m.crumbParent, to: t01Path('/climate', locale) },
          { label: m.crumb },
        ]}
        title={m.title}
        lede={m.lede}
      />

      <section aria-labelledby="now-heading" className="mt-8 border-l-4 border-trace bg-surface px-5 py-5" aria-live="polite">
        <h2 id="now-heading" className="text-2xl">
          {m.nowHeading}
        </h2>
        {co2.loading && !live && <LoadingBlock label={m.loading} />}
        {!live && !co2.loading && co2.error && <p className="mt-2">{m.failed}</p>}
        {live && (
          <>
            <p className="mt-2 font-display text-4xl tabular-nums">{m.bigNumber(gt(live.gtc))}</p>
            <p className="mt-2">
              {m.nowText({
                ppm: f.num(live.latest.ppm, 1),
                month: monthName(live.latest.month),
                year: live.latest.year,
                extra: gt(live.extraGtc),
                pct: en ? `${live.extraPct.toFixed(0)}%` : f.pct(live.extraPct / 100),
                preindustrial: f.int(PREINDUSTRIAL_PPM),
              })}
              {live.addedGtc !== null && m.added(f.num(live.addedGtc, 1))}
            </p>
            <p className="mt-2 text-sm text-muted">{richText(m.perPpm)}</p>
          </>
        )}
      </section>

      <section aria-labelledby="stores-heading" className="mt-10">
        <h2 id="stores-heading" className="text-2xl">{m.storesHeading}</h2>
        <ul className="mt-4 max-w-3xl list-none p-0">
          {[...stores].sort((a, b) => b.gtc - a.gtc).map((s) => (
            <li key={s.id} className="border-t border-border py-3">
              <div className="flex flex-wrap justify-between gap-2">
                <span className="font-medium">{s.name}</span>
                <span className="tabular-nums">{s.approx ? m.about : ''}{f.int(s.gtc)} GtC</span>
              </div>
              <span className="mt-1 block h-2 rounded bg-[#5aa469]" style={{ width: `${Math.max(1, Math.sqrt(s.gtc / max) * 100)}%` }} aria-hidden="true" />
              <span className="mt-1 block text-sm text-muted">{s.note}</span>
            </li>
          ))}
        </ul>
        <p className="mt-2 text-sm text-muted">{m.storesNote}</p>
      </section>

      <section aria-labelledby="flows-heading" className="mt-12">
        <h2 id="flows-heading" className="text-2xl">{m.flowsHeading}</h2>
        <ul className="mt-4 max-w-3xl list-none p-0">
          {m.flows.map(([t, n, d]) => (
            <li key={t} className="border-t border-border py-3">
              <span className="font-medium">{t}</span>: {n}
              <span className="block text-sm text-muted">{d}</span>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="moves-heading" className="mt-12">
        <h2 id="moves-heading" className="text-2xl">{m.movesHeading}</h2>
        <ul className="mt-4 max-w-3xl list-none p-0">
          {(m.processes.length ? m.processes : PROCESSES).map(([t, n, d]) => (
            <li key={t} className="border-t border-border py-3">
              <span className="font-medium">{t}</span>: {n}
              <span className="block text-sm text-muted">{d}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">{m.cyclesHeading}</h2>
        {m.cycles.map((t) => (
          <p key={t.slice(0, 24)} className="mt-3">
            {richText(t)}
          </p>
        ))}
        <p className="mt-3 text-sm text-muted">{m.credit}</p>
      </section>
      <LocaleNote />
    </div>
  );
}
