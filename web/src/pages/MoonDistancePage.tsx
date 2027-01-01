import { useId, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { PageHeader } from '../components/PageHeader';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { fullMoons, MOON_KM_AVG, moonDistanceKm, nextApsides } from '../lib/batch8';
import { angularDiameterArcmin, apsidesAround, extremes, rangeRateKmh } from '../lib/moonDistanceAt';
import { useI18n } from '../i18n/useLocale';
import { LocaleNote } from '../i18n/LocaleNote';
import { twinFor } from '../i18n/twins';
import { MOON_DISTANCE_MESSAGES } from '../i18n/messages/moonDistance';
import { Rich, T06Faq, t06Crumbs } from '../i18n/batches/t06Ui';

/** Where a distance sits between the closest and farthest the Moon gets, 0 to 100. */
const rangePct = (km: number) => Math.max(0, Math.min(100, ((km - 356_400) / (406_700 - 356_400)) * 100));
const pad = (n: number) => String(n).padStart(2, '0');

export default function MoonDistancePage() {
  const { locale } = useI18n();
  const t = MOON_DISTANCE_MESSAGES[locale];
  usePageTitle(t.metaTitle);
  const nowMs = useNow(60_000);
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const km = moonDistanceKm(now);
  const aps = useMemo(() => nextApsides(new Date(Math.floor(nowMs / 3_600_000) * 3_600_000), 6), [Math.floor(nowMs / 3_600_000)]);
  const fulls = useMemo(() => fullMoons(new Date(Math.floor(nowMs / 86_400_000) * 86_400_000), 13), [Math.floor(nowMs / 86_400_000)]);
  const pct = rangePct(km);
  const nextAps = aps[0];
  const rate = rangeRateKmh(now);
  const dayKey = Math.floor(nowMs / 86_400_000);
  const ext = useMemo(() => extremes(new Date(dayKey * 86_400_000), 365), [dayKey]);
  const wider = Math.round((angularDiameterArcmin(km) / angularDiameterArcmin(MOON_KM_AVG) - 1) * 100);

  // Another moment: ?t=YYYY-MM-DDTHH:MM in the visitor's own time.
  const [sp, setSp] = useSearchParams();
  const whenId = useId();
  const tParam = sp.get('t') ?? '';
  const picked = useMemo(() => {
    const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(tParam);
    if (!m) return null;
    const [y, mo, d, h, mi2] = m.slice(1).map(Number) as [number, number, number, number, number];
    if (y < 1900 || y > 2100) return null;
    const t = new Date(y, mo - 1, d, h, mi2);
    return Number.isNaN(t.getTime()) ? null : t;
  }, [tParam]);
  const at = useMemo(() => {
    if (!picked) return null;
    const k = moonDistanceKm(picked);
    return { km: k, rate: rangeRateKmh(picked), around: apsidesAround(picked) };
  }, [picked]);
  const localNow = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}T${pad(now.getHours())}:${pad(now.getMinutes())}`;
  const setWhen = (v: string) => {
    const next = new URLSearchParams(sp);
    if (v) next.set('t', v);
    else next.delete('t');
    setSp(next, { replace: true });
  };

  return (
    <div>
      <PageHeader
        crumbs={t06Crumbs(
          locale,
          [{ label: 'Home', to: '/' }, { label: 'Moon calendar', to: '/moon-calendar' }, { label: 'Moon distance' }],
          t.crumb,
          { label: t.calendarCrumb, to: twinFor('/moon-calendar', locale) ?? '/moon-calendar' },
        )}
        title={t.title}
        lede={t.lede}
      />

      <section aria-labelledby="sum-heading" className="mt-8 border-l-4 border-trace bg-surface px-5 py-5">
        <h2 id="sum-heading" className="text-2xl">
          {t.big(km)}
        </h2>
        <p className="mt-2">
          {t.vsAverage(Math.abs(MOON_KM_AVG - km), km < MOON_KM_AVG)} {nextAps && t.heading(nextAps.kind, nextAps.date, nextAps.km)}
        </p>
        <div className="mt-4 max-w-xl" aria-hidden="true">
          <div className="relative h-2 rounded-full bg-border">
            <span className="absolute -top-1.5 h-5 w-5 rounded-full bg-[#f1ead8] ring-2 ring-trace" style={{ left: `calc(${Math.max(0, Math.min(100, pct))}% - 10px)` }} />
          </div>
          <div className="mt-2 flex justify-between text-sm text-muted">
            <span>{t.closest}</span>
            <span>{t.farthest}</span>
          </div>
        </div>
        <p className="mt-3">{t.motion(rate > 0, rate, angularDiameterArcmin(km), wider)}</p>
        <p className="mt-2 text-sm text-muted">{t.light(km / 299_792.458)}</p>
      </section>

      <section aria-labelledby="when-heading" className="mt-10">
        <h2 id="when-heading" className="text-2xl">{t.whenHeading}</h2>
        <p className="mt-2 max-w-prose">{t.whenIntro}</p>
        <div className="mt-3 flex flex-wrap items-end gap-3">
          <label htmlFor={whenId} className="flex flex-col text-sm">
            {t.whenLabel}
            <input id={whenId} type="datetime-local" min="1900-01-01T00:00" max="2100-12-31T23:59" value={picked ? tParam : localNow} onChange={(e) => setWhen(e.target.value)} className="mt-1 rounded-lg border border-border bg-transparent px-3 py-2 text-base" />
          </label>
          {picked && (
            <button type="button" onClick={() => setWhen('')} className="rounded-lg border border-border px-3 py-2">
              {t.backToNow}
            </button>
          )}
        </div>
        <div aria-live="polite" className="mt-4 max-w-3xl">
          {picked && at && (
            <div className="border-l-4 border-trace bg-surface px-5 py-4">
              <p className="text-lg">{t.pickedLine(picked, at.km, Math.abs(MOON_KM_AVG - at.km), at.km < MOON_KM_AVG, angularDiameterArcmin(at.km))}</p>
              <p className="mt-2">{t.pickedMore(rangePct(at.km), at.rate > 0, at.around.before, at.around.after)}</p>
            </div>
          )}
        </div>
      </section>

      <div className="mt-10 grid gap-8 md:grid-cols-2">
        <section aria-labelledby="aps-heading">
          <h2 id="aps-heading" className="text-2xl">{t.apsHeading}</h2>
          <p className="mt-2">{t.extremesLine(ext.closest, ext.farthest)}</p>
          <ul className="mt-3 list-none p-0">
            {aps.map((a) => (
              <li key={a.date.getTime()} className="flex flex-wrap justify-between gap-2 border-t border-border py-2">
                <span>{t.apsName[a.kind]}</span>
                <span className="tabular-nums">{t.apsRow(a.date, a.km)}</span>
              </li>
            ))}
          </ul>
        </section>
        <section aria-labelledby="full-heading">
          <h2 id="full-heading" className="text-2xl">{t.fullHeading}</h2>
          <ul className="mt-3 list-none p-0">
            {fulls.map((f) => (
              <li key={f.date.getTime()} className="flex flex-wrap justify-between gap-2 border-t border-border py-2">
                <span>
                  {t.fullDay(f.date)}
                  {f.supermoon ? ` · ${t.supermoon}` : f.micromoon ? ` · ${t.micromoon}` : ''}
                </span>
                <span className="tabular-nums">{t.fullKm(f.km)}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">{t.whyHeading}</h2>
        <p className="mt-3">{t.why1}</p>
        <p className="mt-3">
          <Rich text={t.why2} />
        </p>
        <p className="mt-3 text-sm text-muted">{t.credit}</p>
      </section>
      <T06Faq locale={locale} items={t.faq} />
      <LocaleNote />
    </div>
  );
}
