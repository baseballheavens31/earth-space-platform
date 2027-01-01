import { useId, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { moonState } from '@esi/core/sky';
import { PageHeader } from '../components/PageHeader';
import { usePageTitle } from '../hooks/usePageTitle';
import { birthdayMoons, fullMoonsBetween, phasesAround } from '../lib/birthdayMoon';
import { MOON_KM_AVG } from '../lib/batch8';
import { alternates } from '../i18n/twins';
import { LocaleNote } from '../i18n/LocaleNote';
import { useI18n } from '../i18n/useLocale';
import { MOON_BIRTHDAY_MESSAGES } from '../i18n/messages/moonBirthday';
import { WIDGET_MESSAGES } from '../i18n/messages/widgets';
import { listOf, longDate, shortDay } from '../i18n/batches/t07Format';
import { T07Faq } from '../i18n/batches/T07Faq';

function MoonPic({ phaseDeg, size = 160, label }: { phaseDeg: number; size?: number; label: string }) {
  // Lit part: a half disc plus an ellipse; phase 0 = new, 180 = full; waxing lit on the right (northern hemisphere view).
  const r = size / 2 - 4;
  const k = Math.cos((phaseDeg * Math.PI) / 180);
  const waxing = phaseDeg < 180;
  const rx = Math.abs(k) * r;
  const c = size / 2;
  const half = waxing ? `M${c},${c - r} A${r},${r} 0 0 1 ${c},${c + r}` : `M${c},${c - r} A${r},${r} 0 0 0 ${c},${c + r}`;
  const sweep = (waxing ? k > 0 : k < 0) ? 0 : 1;
  const ell = `A${rx},${r} 0 0 ${sweep} ${c},${c - r}`;
  return (
    <svg viewBox={`0 0 ${size} ${size}`} width={size} height={size} role="img" aria-label={label}>
      <circle cx={c} cy={c} r={r} fill="#2a2f3a" />
      <path d={`${half} ${ell} Z`} fill="#f1ead8" />
    </svg>
  );
}

export default function MoonOnBirthdayPage() {
  const { locale, f } = useI18n();
  const m = MOON_BIRTHDAY_MESSAGES[locale];
  const phases = WIDGET_MESSAGES[locale].phases;
  const phase = (name: string) => phases[name] ?? name;
  usePageTitle(m.metaTitle);
  const [sp, setSp] = useSearchParams();
  const id = useId();
  const date = sp.get('d') ?? '';
  const valid = /^\d{4}-\d{2}-\d{2}$/.test(date) && Number(date.slice(0, 4)) >= 1700 && Number(date.slice(0, 4)) <= 2200;
  const moon = useMemo(() => (valid ? moonState(new Date(`${date}T12:00:00Z`)) : null), [date, valid]);
  const next = useMemo(() => {
    if (!moon || !valid) return [];
    // Future birthdays with nearly the same phase: the Moon repeats on the same date every 19 years (the Metonic cycle).
    const [y, mo, d] = date.split('-').map(Number) as [number, number, number];
    const out: number[] = [];
    const thisYear = new Date().getUTCFullYear();
    for (let yr = Math.max(y + 1, thisYear); yr <= thisYear + 40 && out.length < 4; yr++) {
      const mm = moonState(new Date(Date.UTC(yr, mo - 1, d, 12)));
      const diff = Math.abs(((mm.phaseAngleDeg - moon.phaseAngleDeg + 540) % 360) - 180);
      if (diff < 15) out.push(yr);
    }
    return out;
  }, [moon, date, valid]);
  const around = useMemo(() => (valid ? phasesAround(new Date(`${date}T12:00:00Z`)) : null), [date, valid]);
  const years = useMemo(() => {
    if (!valid) return [];
    const [, mo, d] = date.split('-').map(Number) as [number, number, number];
    const today = new Date();
    const passed = today.getUTCMonth() + 1 > mo || (today.getUTCMonth() + 1 === mo && today.getUTCDate() >= d);
    return birthdayMoons(mo, d, today.getUTCFullYear() + (passed ? 1 : 0), 10);
  }, [date, valid]);
  const since = valid ? fullMoonsBetween(new Date(`${date}T12:00:00Z`), new Date()) : 0;
  const short = (d: Date) => longDate(d, locale, 'UTC');
  const fmt = valid ? longDate(new Date(`${date}T12:00:00Z`), locale, 'UTC') : '';
  const feb28 = shortDay(new Date(Date.UTC(2001, 1, 28, 12)), locale, 'UTC');
  const link = (en: string) => alternates(en)[locale] ?? en;

  return (
    <div>
      <PageHeader
        crumbs={[{ label: m.home, to: locale === 'en' ? '/' : `/${locale}` }, { label: m.calendarCrumb, to: link('/moon-calendar') }, { label: m.crumb }]}
        title={m.title}
        lede={m.lede}
      />
      <form className="mt-6" onSubmit={(e) => e.preventDefault()}>
        <label htmlFor={id} className="block text-sm font-medium">{m.dateLabel}</label>
        <input id={id} type="date" min="1700-01-01" max="2200-12-31" value={date} onChange={(e) => setSp(e.target.value ? { d: e.target.value } : {}, { replace: true })} className="mt-1 rounded-lg border border-border bg-transparent px-3 py-2" />
      </form>

      {moon && (
        <section aria-labelledby="res-heading" aria-live="polite" className="mt-8 flex flex-wrap items-center gap-8 border-l-4 border-trace bg-surface px-5 py-5">
          <MoonPic phaseDeg={moon.phaseAngleDeg} label={m.picLabel} />
          <div>
            <h2 id="res-heading" className="text-2xl">
              {m.heading(fmt, phase(moon.phaseName))}
            </h2>
            <p className="mt-2">{m.lit(f.pct(moon.illuminatedFraction), f.num(moon.ageDays, 1), moon.waxing)}</p>
            {around && (
              <p className="mt-2">
                {m.around(
                  { days: around.before.days, kind: around.before.kind, date: short(around.before.date) },
                  { days: around.after.days, kind: around.after.kind, date: short(around.after.date) },
                )}
              </p>
            )}
            <p className="mt-2">
              {m.distance(
                f.int(Math.round(moon.distanceKm)),
                f.int(Math.round(moon.distanceKm * 0.6214)),
                Math.abs(moon.distanceKm - MOON_KM_AVG) < 5000
                  ? m.nearAverage
                  : moon.distanceKm < MOON_KM_AVG
                    ? m.closer(f.int(Math.round(MOON_KM_AVG - moon.distanceKm)))
                    : m.farther(f.int(Math.round(moon.distanceKm - MOON_KM_AVG))),
              )}
            </p>
            {next.length > 0 && <p className="mt-2">{m.returns(listOf(next.map(String), locale))}</p>}
            {since > 0 && <p className="mt-2">{m.since(since, f.int(since))}</p>}
          </div>
        </section>
      )}

      {moon && years.length > 0 && (
        <section aria-labelledby="years-heading" className="mt-10">
          <h2 id="years-heading" className="text-2xl">{m.yearsHeading}</h2>
          <div className="mt-4 overflow-x-auto">
            <table className="min-w-[24rem] text-left tabular-nums">
              <caption className="sr-only">{m.yearsCaption}</caption>
              <thead>
                <tr className="border-b border-border text-sm text-muted">
                  <th scope="col" className="py-2 pr-6 font-medium">{m.colYear}</th>
                  <th scope="col" className="py-2 pr-6 font-medium">{m.colPhase}</th>
                  <th scope="col" className="py-2 font-medium">{m.colLit}</th>
                </tr>
              </thead>
              <tbody>
                {years.map((y) => (
                  <tr key={y.year} className="border-b border-border">
                    <th scope="row" className="py-2 pr-6 font-normal">{y.year}{y.shifted ? m.feb28(feb28) : ''}</th>
                    <td className="py-2 pr-6">{phase(y.phaseName)}</td>
                    <td className="py-2">{f.pct(y.lit)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
      {!moon && date && <p className="mt-6">{m.invalid}</p>}

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">{m.whyHeading}</h2>
        <p className="mt-3">{m.why1}</p>
        <p className="mt-3">
          {m.why2Before}
          <Link to={link('/moon-calendar')}>{m.why2Link}</Link>
          {m.why2After}
        </p>
        <p className="mt-3 text-sm text-muted">{m.credit}</p>
      </section>
      {locale !== 'en' && <T07Faq heading={m.faqHeading} items={m.faq} />}
      <LocaleNote />
    </div>
  );
}
