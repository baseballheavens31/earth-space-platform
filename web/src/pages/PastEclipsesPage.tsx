import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { PageHeader } from '../components/PageHeader';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { FIRST_YEAR, pastEclipses, type PastEclipse, type PastLunar, type PastSolar } from '../lib/pastEclipses';
import { alternates } from '../i18n/twins';
import { LocaleNote } from '../i18n/LocaleNote';
import { useI18n } from '../i18n/useLocale';
import { cityName } from '../i18n/places';
import { PAST_ECLIPSES_MESSAGES } from '../i18n/messages/pastEclipses';
import { clockTime, listOf, longDate } from '../i18n/batches/t07Format';
import { T07Faq } from '../i18n/batches/T07Faq';

export default function PastEclipsesPage() {
  const { locale, f } = useI18n();
  const m = PAST_ECLIPSES_MESSAGES[locale];
  usePageTitle(m.metaTitle);
  const nowMs = useNow(24 * 3_600_000);
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const { place, setPlace } = usePlace();
  const [rows, setRows] = useState<PastEclipse[] | null>(null);
  const [kind, setKind] = useState<'all' | 'solar' | 'lunar'>('all');
  const day = Math.floor(nowMs / 86_400_000);
  useEffect(() => {
    setRows(null);
    const id = setTimeout(() => setRows(pastEclipses(place.lat, place.lon, new Date())), 30);
    return () => clearTimeout(id);
  }, [place.lat, place.lon, day]);
  const tz = place.tz ?? undefined;
  const fmt = (d: Date) => longDate(d, locale, tz);
  const clock = (d: Date) => clockTime(d, locale, tz);
  const placeName = place.id === 'custom' ? place.name : cityName(place.name, locale);
  const link = (en: string) => alternates(en)[locale] ?? en;
  const all = rows ?? [];
  const solar = all.filter((r): r is PastSolar => r.body === 'solar');
  const lunar = all.filter((r): r is PastLunar => r.body === 'lunar');
  const shown = all.filter((r) => kind === 'all' || r.body === kind);
  const central = solar.filter((r) => r.centralSeconds !== null);
  const lastTotalLunar = lunar.find((r) => r.kind === 'total');

  const solarDetail = (r: PastSolar) => {
    const parts: string[] = [];
    if (r.centralSeconds !== null) parts.push(m.centralLasted(r.kind, m.spoken(r.centralSeconds)));
    parts.push(
      m.solarTimes(
        r.start.up ? clock(r.start.time) : null,
        r.peak.up ? { time: clock(r.peak.time), alt: Math.round(r.peak.altitude) } : null,
        r.end.up ? clock(r.end.time) : null,
      ),
    );
    return parts.join(' ');
  };
  const lunarDetail = (r: PastLunar) => {
    const parts: string[] = [];
    if (r.totalSeconds !== null) parts.push(m.lunarTotal(m.spoken(r.totalSeconds)));
    parts.push(m.lunarPeak(clock(r.date), r.altitude > 0 ? Math.round(r.altitude) : null));
    if (r.visibility === 'part') parts.push(m.lunarPart);
    return parts.join(' ');
  };

  return (
    <div>
      <PageHeader
        crumbs={[{ label: m.home, to: locale === 'en' ? '/' : `/${locale}` }, { label: m.eclipsesCrumb, to: link('/eclipses') }, { label: m.crumb }]}
        title={m.title}
        lede={m.lede}
      />
      <PlacePicker place={place} setPlace={setPlace} now={now} />

      {!rows && <p className="mt-6" role="status">{m.working(now.getUTCFullYear() - FIRST_YEAR)}</p>}
      {rows && (
        <>
          <section aria-labelledby="sum-heading" aria-live="polite" className="mt-8 border-l-4 border-trace bg-surface px-5 py-5">
            <h2 id="sum-heading" className="text-2xl">
              {m.heading(solar.length, lunar.length, placeName, FIRST_YEAR)}
            </h2>
            {solar[0] && (
              <p className="mt-2">{m.lastSolar(fmt(solar[0].date), solar[0].kind, f.pct(solar[0].obscuration), solar[0].peak.up)}</p>
            )}
            {lunar[0] && (
              <p className="mt-2">{m.lastLunar(fmt(lunar[0].date), lunar[0].kind, lastTotalLunar && lastTotalLunar !== lunar[0] ? fmt(lastTotalLunar.date) : null)}</p>
            )}
            <p className="mt-2">
              {central.length
                ? m.central(
                    central.map((t) => ({ date: fmt(t.date), kind: t.kind })),
                    (items) => listOf(items, locale),
                  )
                : m.noCentral(placeName, FIRST_YEAR)}{' '}
              <Link to={link('/eclipses')}>{m.nextLink}</Link>.
            </p>
          </section>

          <div role="group" aria-label={m.show} className="mt-8 flex flex-wrap gap-2">
            {(['all', 'solar', 'lunar'] as const).map((k) => (
              <button key={k} type="button" aria-pressed={kind === k} onClick={() => setKind(k)} className={`rounded-lg border px-3 py-1.5 ${kind === k ? 'border-accent bg-surface font-medium' : 'border-border'}`}>
                {m.filters[k]}
              </button>
            ))}
          </div>
          <ul className="mt-4 max-w-4xl list-none p-0">
            {shown.map((r) => (
              <li key={`${r.body}-${r.date.getTime()}`} className="grid gap-1 border-t border-border py-2 sm:grid-cols-[12rem_minmax(0,1fr)]">
                <span className="tabular-nums">{fmt(r.date)}</span>
                <span>
                  <span className="font-medium">
                    {m.row(r.kind, r.body, r.body === 'solar' ? f.pct(r.obscuration) : '')}
                  </span>
                  <span className="block text-sm text-muted">{r.body === 'solar' ? solarDetail(r) : lunarDetail(r)}</span>
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-sm text-muted">{m.timesNote(placeName, !place.tz)}</p>
        </>
      )}

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">{m.rareHeading}</h2>
        <p className="mt-3">{m.rare}</p>
        <p className="mt-3">
          {m.seeBefore}
          <Link to={link('/eclipses')}>{m.seeLink}</Link>
          {m.seeAfter}
        </p>
        <p className="mt-3 text-sm text-muted">{m.credit}</p>
      </section>
      {locale !== 'en' && <T07Faq heading={m.faqHeading} items={m.faq} />}
      <LocaleNote />
    </div>
  );
}
