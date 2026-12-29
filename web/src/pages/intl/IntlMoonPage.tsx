import { FullMoonMonthsNav } from '../../components/FullMoonMonthsNav';
import { useEffect, useMemo, useState } from 'react';
import { fullMoons } from '@esi/core/calendar';
import { upcomingLunarEclipses } from '@esi/core/eclipses';
import { moonState } from '@esi/core/sky';
import { MoonDisc } from '../../components/MoonDisc';
import { PageHeader } from '../../components/PageHeader';
import { useNow } from '../../hooks/useNow';
import { usePageTitle } from '../../hooks/usePageTitle';
import { LocaleNote } from '../../i18n/LocaleNote';
import { LOCALES } from '../../i18n/locales';
import { ECLIPSE_MESSAGES } from '../../i18n/messages/eclipse';
import { MOON_MESSAGES, isMoonLocale } from '../../i18n/messages/moon';
import { WIDGET_MESSAGES } from '../../i18n/messages/widgets';
import { useI18n } from '../../i18n/useLocale';
import NotFound from '../NotFound';

/** Moon phase today and the next full Moons, for Portuguese, German and French. */
export default function IntlMoonPage() {
  const { locale, f } = useI18n();
  const m = isMoonLocale(locale) ? MOON_MESSAGES[locale] : null;
  usePageTitle(m?.title ?? null);
  const nowMs = useNow(60_000);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  // Prerendered HTML is in UTC; the browser then switches to the reader's own time zone.
  const tz = mounted ? Intl.DateTimeFormat().resolvedOptions().timeZone : 'UTC';
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const day = now.toISOString().slice(0, 10);
  const rows = useMemo(() => {
    const start = new Date(`${day}T00:00:00Z`);
    const eclipses = upcomingLunarEclipses(start, 4);
    return fullMoons(start, 13).map((x) => ({
      ...x,
      eclipse: eclipses.find((e) => Math.abs(e.peak.getTime() - x.time.getTime()) < 86_400_000) ?? null,
    }));
  }, [day]);
  if (!m) return <NotFound />;
  const moon = moonState(now);
  const next = rows[0]!;
  const daysTo = Math.max(0, Math.round((next.time.getTime() - nowMs) / 86_400_000));
  const intl = LOCALES[locale].intl;
  const date = (d: Date, opts: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(intl, { timeZone: tz, ...opts }).format(d);
  const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

  return (
    <div>
      <PageHeader
        crumbs={[{ label: ECLIPSE_MESSAGES[locale].crumbs.home, to: LOCALES[locale].prefix }, { label: m.crumb }]}
        title={m.title}
        lede={m.lede}
      />
      <section aria-labelledby="today" className="flex flex-wrap items-center gap-8 bg-surface px-5 py-6">
        <MoonDisc fraction={moon.illuminatedFraction} waxing={moon.waxing} size={140} />
        <div>
          <h2 id="today" className="text-sm font-medium text-muted">
            {m.today}
          </h2>
          <p className="mt-1 font-display text-4xl">{WIDGET_MESSAGES[locale].phases[moon.phaseName] ?? moon.phaseName}</p>
          <p className="mt-2">{m.litLine(f.pct(moon.illuminatedFraction), moon.waxing, f.num(moon.ageDays, 1))}</p>
          <p className="mt-1 text-muted">{m.nextFull(date(next.time, { weekday: 'long', day: 'numeric', month: 'long' }), daysTo)}</p>
        </div>
      </section>

      <section aria-labelledby="full" className="mt-12">
        <h2 id="full" className="font-display text-2xl">
          {m.listHeading}
        </h2>
        <p className="mt-2 text-sm text-muted">{mounted ? m.localTimes : m.utcTimes}</p>
        <ul className="mt-4 list-none divide-y divide-border p-0">
          {rows.map((x) => (
            <li key={x.time.toISOString()} className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 py-3">
              <span className="font-medium">{cap(date(x.time, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }))}</span>
              <span className="text-muted">
                {date(x.time, { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })}
                {x.size === 'supermoon' && ` · ${m.supermoon}`}
                {x.size === 'micromoon' && ` · ${m.micromoon}`}
                {x.eclipse && ` · ${m.lunarEclipse(x.eclipse.kind)}`}
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-12 max-w-prose">
        <h2 className="font-display text-2xl">{m.whyHeading}</h2>
        {m.why.map((p) => (
          <p key={p.slice(0, 24)} className="mt-3">
            {p}
          </p>
        ))}
        <p className="mt-3 text-sm text-muted">{m.credit}</p>
      </section>
      <FullMoonMonthsNav />
      <LocaleNote />
    </div>
  );
}
