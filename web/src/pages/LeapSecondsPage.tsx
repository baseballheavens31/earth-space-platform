import { useId, useState } from 'react';
import { PageHeader } from '../components/PageHeader';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { LEAP_SECONDS } from '../lib/batch9';
import { gpsMinusUtc, LEAP_TABLE, leapSecondsBetween, taiMinusUtc } from '../lib/leapSeconds';
import { LOCALES } from '../i18n/locales';
import { LocaleNote } from '../i18n/LocaleNote';
import { useI18n } from '../i18n/useLocale';
import { LEAP_SECONDS_MESSAGES } from '../i18n/messages/leapSeconds';
import { HOME, LocalFaq, SiteLink } from '../i18n/batches/t05Ui';

const clockFmt = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false, timeZone: 'UTC' });

export default function LeapSecondsPage() {
  const { locale } = useI18n();
  const m = LEAP_SECONDS_MESSAGES[locale];
  usePageTitle(m.metaTitle);
  const nowMs = useNow(1000);
  const now = new Date(nowMs);
  const tai = taiMinusUtc(now) ?? 37;
  const gps = gpsMinusUtc(now) ?? 18;
  const birthId = useId();
  const [birth, setBirth] = useState('');
  const birthDate = /^\d{4}-\d{2}-\d{2}$/.test(birth) ? new Date(`${birth}T12:00:00Z`) : null;
  const lived = birthDate && birthDate.getTime() < nowMs ? leapSecondsBetween(birthDate, now) : null;
  const byYear = LEAP_SECONDS.reduce<Record<string, number>>((a, d) => ({ ...a, [d.slice(0, 4)]: (a[d.slice(0, 4)] ?? 0) + 1 }), {});
  const lastYear = Math.max(2026, now.getUTCFullYear());
  const years = Array.from({ length: lastYear - 1972 + 1 }, (_, i) => String(1972 + i));
  const fmt = (iso: string) => new Intl.DateTimeFormat(LOCALES[locale].intl, { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${iso}T12:00:00Z`));

  return (
    <div>
      <PageHeader
        crumbs={[HOME[locale], ...(locale === 'en' ? [{ label: m.crumbSeasons, to: '/seasons' }] : []), { label: m.crumb }]}
        title={m.title}
        lede={m.lede}
      />

      <section aria-labelledby="sum-heading" className="mt-8 border-l-4 border-trace bg-surface px-5 py-5">
        <h2 id="sum-heading" className="text-2xl">{m.sumHeading}</h2>
        <ul className="mt-3 list-disc pl-5">
          {m.sum.map((x) => (
            <li key={x}>{x}</li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="clocks-heading" className="mt-10">
        <h2 id="clocks-heading" className="text-2xl">{m.clocksHeading}</h2>
        <dl className="mt-4 grid max-w-3xl gap-4 sm:grid-cols-3">
          {(
            [
              [m.clocks.utc[0], 0, m.clocks.utc[1]],
              [m.clocks.gps[0], gps, m.clocks.gps[1](gps)],
              [m.clocks.tai[0], tai, m.clocks.tai[1](tai)],
            ] as const
          ).map(([label, off, note]) => (
            <div key={label} className="rounded-2xl border border-border bg-surface p-4">
              <dt className="text-sm text-muted">{label}</dt>
              <dd className="mt-1 font-display text-3xl tabular-nums">{clockFmt.format(new Date(nowMs + off * 1000))}</dd>
              <dd className="mt-1 text-sm text-muted">{note}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-2 max-w-prose text-sm text-muted">{m.clocksNote(tai)}</p>
      </section>

      <section aria-labelledby="life-heading" className="mt-10">
        <h2 id="life-heading" className="text-2xl">{m.lifeHeading}</h2>
        <form className="mt-3" onSubmit={(e) => e.preventDefault()}>
          <label htmlFor={birthId} className="block text-sm font-medium">{m.birthday}</label>
          <input id={birthId} type="date" value={birth} max={now.toISOString().slice(0, 10)} onChange={(e) => setBirth(e.target.value)} className="mt-1 rounded-lg border border-border bg-transparent px-3 py-2" />
        </form>
        <p className="mt-3 text-lg" aria-live="polite">
          {lived === null ? m.lifePrompt : lived === 0 ? m.lifeNone : m.lived(lived)}
        </p>
      </section>

      <section aria-labelledby="years-heading" className="mt-10">
        <h2 id="years-heading" className="text-2xl">{m.yearsHeading}</h2>
        <div className="mt-4 flex max-w-3xl flex-wrap gap-1" role="img" aria-label={m.yearsLabel(lastYear, LEAP_SECONDS.length)}>
          {years.map((y) => (
            <span key={y} title={m.yearTitle(y, byYear[y] ?? 0)} className={`flex h-8 w-8 items-center justify-center rounded text-[10px] ${byYear[y] ? 'bg-trace text-white' : 'border border-border text-muted'}`}>
              {y.slice(2)}
            </span>
          ))}
        </div>
        <p className="mt-2 text-sm text-muted">{m.yearsNote}</p>
        <details className="mt-4 max-w-3xl">
          <summary className="cursor-pointer">{m.tableSummary(LEAP_SECONDS.length)}</summary>
          <div className="mt-3 overflow-x-auto" role="region" aria-label={m.tableRegion} tabIndex={0}>
            <table className="w-full min-w-[28rem] text-left">
              <caption className="sr-only">{m.tableCaption}</caption>
              <thead className="text-sm text-muted">
                <tr>
                  <th scope="col" className="py-2 pr-3 font-medium">{m.cols[0]}</th>
                  <th scope="col" className="py-2 pr-3 font-medium">{m.cols[1]}</th>
                  <th scope="col" className="py-2 pr-3 font-medium">{m.cols[2]}</th>
                  <th scope="col" className="py-2 font-medium">{m.cols[3]}</th>
                </tr>
              </thead>
              <tbody>
                {LEAP_TABLE.map((l, i) => {
                  const g = gpsMinusUtc(l.effective);
                  return (
                    <tr key={l.date} className="border-t border-border">
                      <td className="py-1.5 pr-3 tabular-nums">{i + 1}</td>
                      <th scope="row" className="py-1.5 pr-3 font-normal">{fmt(l.date)}</th>
                      <td className="py-1.5 pr-3 tabular-nums">{l.taiMinusUtc} s</td>
                      <td className="py-1.5 tabular-nums">{g === null ? '—' : `${g} s`}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p className="mt-2 text-sm text-muted">{m.tableNote}</p>
        </details>
      </section>

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">{m.whyHeading}</h2>
        {m.why.map((x) => (
          <p key={x} className="mt-3">
            {x}
          </p>
        ))}
        <p className="mt-3">
          {m.seeAlso[0]}
          <SiteLink en="/seasons">{m.seeAlso[1]}</SiteLink>
          {m.seeAlso[2]}
          <SiteLink en="/sunrise-sunset">{m.seeAlso[3]}</SiteLink>
          {m.seeAlso[4]}
        </p>
        <p className="mt-3 text-sm text-muted">{m.sources}</p>
      </section>
      <LocalFaq locale={locale} items={m.faq} />
      <LocaleNote />
    </div>
  );
}
