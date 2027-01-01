import { useEffect, useMemo, useState } from 'react';
import { PageHeader } from '../components/PageHeader';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { milkyWayNights, milkyWaySeasons, type MilkyWayNight } from '../lib/batch8';
import { useI18n } from '../i18n/useLocale';
import { LocaleNote } from '../i18n/LocaleNote';
import { cityName } from '../i18n/places';
import { MILKY_WAY_MESSAGES } from '../i18n/messages/milkyWay';
import { Rich, T06Faq, t06Crumbs } from '../i18n/batches/t06Ui';

export default function MilkyWayCalendarPage() {
  const { locale } = useI18n();
  const t = MILKY_WAY_MESSAGES[locale];
  usePageTitle(t.metaTitle);
  const nowMs = useNow(6 * 3_600_000);
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const { place, setPlace } = usePlace();
  const placeName = place.id === 'custom' ? place.name : cityName(place.name, locale);
  const [nights, setNights] = useState<MilkyWayNight[] | null>(null);
  const day = Math.floor(nowMs / 86_400_000);
  useEffect(() => {
    setNights(null);
    const id = setTimeout(() => setNights(milkyWayNights(place.lat, place.lon, new Date(day * 86_400_000), 365)), 30);
    return () => clearTimeout(id);
  }, [place.lat, place.lon, day]);
  const byMonth = useMemo(() => {
    if (!nights) return [];
    const m = new Map<string, { key: string; label: string; visible: number; good: MilkyWayNight[] }>();
    for (const n of nights) {
      const d = n.date;
      const key = `${d.getUTCFullYear()}-${d.getUTCMonth()}`;
      const e = m.get(key) ?? { key, label: t.month(d), visible: 0, good: [] };
      if (n.minutes >= 60) e.visible++;
      if (n.moonFree >= 60) e.good.push(n);
      m.set(key, e);
    }
    return [...m.values()];
  }, [nights, t]);
  const next = nights?.find((n) => n.moonFree >= 60);
  const seasons = useMemo(() => (nights ? milkyWaySeasons(nights) : []), [nights]);
  /** A month's best nights: most moon-free time first, then the core highest. */
  const top = (good: MilkyWayNight[]) => [...good].sort((a, b) => b.moonFree - a.moonFree || b.bestAlt - a.bestAlt);
  const hours = t.hours;
  const hoursLong = t.hoursLong;
  const tz = place.tz ?? undefined;
  const fmt = (d: Date) => t.day(d, tz);
  const time = (d: Date) => t.time(d, tz);
  const dayFmt = (d: Date) => t.dayYear(d, tz);
  // The window ends at the last 20-minute check, so it runs 20 minutes past it.
  const span = (n: MilkyWayNight) => (n.start && n.end ? t.span(time(n.start), time(new Date(n.end.getTime() + 20 * 60_000))) : '');

  return (
    <div>
      <PageHeader
        crumbs={t06Crumbs(locale, [{ label: 'Home', to: '/' }, { label: 'Stargazing', to: '/stargazing-forecast' }, { label: 'Milky Way calendar' }], t.crumb)}
        title={t.title}
        lede={t.lede}
      />
      <PlacePicker place={place} setPlace={setPlace} now={now} />

      {!nights && <p className="mt-6">{t.working}</p>}
      {nights && (
        <>
          <section aria-labelledby="sum-heading" className="mt-8 border-l-4 border-trace bg-surface px-5 py-5">
            <h2 id="sum-heading" className="text-2xl">
              {next ? t.nextGood(fmt(next.date)) : t.notHigh(placeName)}
            </h2>
            {next?.bestTime && (
              <p className="mt-2">{t.nextLine(span(next), time(next.bestTime), next.bestAlt, t.toward(next.bestAz), hoursLong(next.moonFree))}</p>
            )}
            {seasons.length > 0 && (
              <p className="mt-2">
                {t.season(
                  placeName,
                  seasons.map((r) => t.range(dayFmt(r.from.date), dayFmt(r.to.date))),
                )}
              </p>
            )}
          </section>

          <section aria-labelledby="cal-heading" className="mt-10">
            <h2 id="cal-heading" className="text-2xl">
              {t.monthHeading}
            </h2>
            <div className="mt-3 overflow-x-auto" tabIndex={0} role="region" aria-label={t.region}>
              <table className="w-full min-w-[40rem] max-w-4xl border-collapse text-left">
                <caption className="sr-only">{t.caption(placeName)}</caption>
                <thead>
                  <tr className="border-b border-border text-sm text-muted">
                    <th scope="col" className="py-2 pr-4 font-medium">{t.cols.month}</th>
                    <th scope="col" className="py-2 pr-4 font-medium">{t.cols.good}</th>
                    <th scope="col" className="py-2 pr-4 font-medium">{t.cols.best}</th>
                    <th scope="col" className="py-2 pr-4 font-medium">{t.cols.visible}</th>
                    <th scope="col" className="py-2 font-medium">{t.cols.highest}</th>
                  </tr>
                </thead>
                <tbody>
                  {byMonth.map((m) => {
                    const best = top(m.good);
                    const b = best[0];
                    return (
                      <tr key={m.key} className="border-b border-border align-top">
                        <th scope="row" className="py-2 pr-4 font-medium">{m.label}</th>
                        <td className="py-2 pr-4 tabular-nums">{m.good.length}</td>
                        <td className="py-2 pr-4">
                          {b ? best.slice(0, 3).sort((x, y) => x.date.getTime() - y.date.getTime()).map((n) => fmt(n.date)).join(', ') : m.visible ? t.moonInWay : t.notUp}
                        </td>
                        <td className="py-2 pr-4 tabular-nums">{b ? `${span(b)} (${hours(b.moonFree)})` : '—'}</td>
                        <td className="py-2 tabular-nums">{b?.bestTime ? t.highest(b.bestAlt, t.compass(b.bestAz), time(b.bestTime)) : '—'}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <p className="mt-2 text-sm text-muted">{t.goodNote(placeName)}</p>
          </section>
        </>
      )}

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">{t.seeingHeading}</h2>
        <p className="mt-3">{t.seeing1}</p>
        <p className="mt-3">
          <Rich text={t.seeing2} />
        </p>
        <p className="mt-3 text-sm text-muted">{t.credit}</p>
      </section>
      <T06Faq locale={locale} items={t.faq} />
      <LocaleNote />
    </div>
  );
}
