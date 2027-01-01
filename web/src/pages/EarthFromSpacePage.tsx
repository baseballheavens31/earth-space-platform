import { lazy, Suspense, useEffect, useId, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { GIBS_SATELLITES, gibsTileTemplate, recentImageryDays, type GibsSatellite } from '@esi/core';
import { PageHeader } from '../components/PageHeader';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { LoadingBlock } from '../components/States';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { GIBS_BASE } from '../lib/config';
import { LOCALES } from '../i18n/locales';
import { LocaleNote } from '../i18n/LocaleNote';
import { cityName } from '../i18n/places';
import { useI18n } from '../i18n/useLocale';
import { EARTH_FROM_SPACE_MESSAGES } from '../i18n/messages/earthFromSpace';
import { LocalFaq, Rich } from '../i18n/batches/t03Ui';

const ImageryMap = lazy(() => import('../components/ImageryMap'));
/** Earliest day offered for each satellite: kept well inside each layer's archive on NASA GIBS. */
const FIRST_DAY: Record<GibsSatellite, string> = { 'noaa-20': '2020-01-01', 'noaa-21': '2025-01-01' };
export default function EarthFromSpacePage() {
  const { locale } = useI18n();
  const m = EARTH_FROM_SPACE_MESSAGES[locale];
  usePageTitle(m.metaTitle);
  const dayLabel = (iso: string) =>
    new Intl.DateTimeFormat(LOCALES[locale].intl, { timeZone: 'UTC', weekday: 'short', month: 'short', day: 'numeric' }).format(
      new Date(`${iso}T12:00:00Z`),
    );
  const nowMs = useNow(30 * 60_000);
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const { place, setPlace } = usePlace();
  const placeName = place.id === 'custom' ? place.name : cityName(place.name, locale);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const days = useMemo(() => recentImageryDays(now, 7), [now]);
  const [sp, setSp] = useSearchParams();
  const dateId = useId();
  const [sat, setSat] = useState<GibsSatellite>('noaa-20');
  const asked = sp.get('d') ?? '';
  // Any day from the satellite's first to yesterday; ISO dates compare correctly as text.
  const chosen = /^\d{4}-\d{2}-\d{2}$/.test(asked) && asked >= FIRST_DAY[sat] && asked <= days[0]! ? asked : days[0]!;
  const setDay = (d: string | null) => {
    const next = new URLSearchParams(sp);
    if (d && d !== days[0]) next.set('d', d);
    else next.delete('d');
    setSp(next, { replace: true });
  };

  return (
    <div>
      <PageHeader
        crumbs={[{ label: m.home, to: locale === 'en' ? '/' : `/${locale}` }, { label: m.crumb }]}
        title={m.title}
        lede={m.lede}
      />
      <PlacePicker place={place} setPlace={setPlace} now={now} />

      <section aria-labelledby="view-heading" className="mt-10">
        <h2 id="view-heading" className="text-3xl">
          {mounted ? m.viewHeading(placeName, `${dayLabel(chosen)}${days.includes(chosen) ? '' : `, ${chosen.slice(0, 4)}`}`) : m.yourPlace}
        </h2>
        <div className="mt-4 flex flex-wrap items-end gap-6">
          <fieldset>
            <legend className="text-sm text-muted">{m.dayLegend}</legend>
            <div className="mt-1 flex flex-wrap gap-1.5">
              {days.map((d) => (
                <button
                  key={d}
                  type="button"
                  aria-pressed={d === chosen}
                  onClick={() => setDay(d)}
                  className={`rounded-md border px-2.5 py-1.5 text-sm ${d === chosen ? 'border-trace bg-surface-2 font-medium' : 'border-border'}`}
                >
                  {dayLabel(d)}
                </button>
              ))}
            </div>
          </fieldset>
          <label htmlFor={dateId} className="text-sm">
            <span className="block text-muted">{m.anyDate}</span>
            <input
              id={dateId}
              type="date"
              min={FIRST_DAY[sat]}
              max={days[0]}
              value={mounted ? chosen : ''}
              onChange={(e) => setDay(e.target.value || null)}
              className="mt-1 rounded-md border border-border bg-surface px-2 py-1.5"
            />
          </label>
          <label className="text-sm">
            <span className="block text-muted">{m.satellite}</span>
            <select
              value={sat}
              onChange={(e) => setSat(e.target.value as GibsSatellite)}
              className="mt-1 rounded-md border border-border bg-surface px-2 py-1.5"
            >
              {Object.entries(GIBS_SATELLITES).map(([k, v]) => (
                <option key={k} value={k}>
                  {v.label}
                </option>
              ))}
            </select>
          </label>
        </div>
        <div className="mt-4">
          {mounted ? (
            <Suspense fallback={<LoadingBlock label={m.loadingMap} />}>
              <ImageryMap
                tiles={gibsTileTemplate(sat, chosen, GIBS_BASE)}
                lat={place.lat}
                lon={place.lon}
                ariaLabel={m.mapLabel(placeName, dayLabel(chosen))}
              />
            </Suspense>
          ) : (
            <div className="h-[28rem] rounded-md border border-border" />
          )}
        </div>
        <p className="mt-3 max-w-3xl text-sm text-muted">
          {m.passNote(GIBS_SATELLITES[sat].label, m.passLocal[sat])}
        </p>
      </section>

      <section aria-labelledby="read-heading" className="mt-16">
        <h2 id="read-heading" className="text-3xl">
          {m.readHeading}
        </h2>
        <dl className="mt-6 grid gap-x-10 gap-y-8 sm:grid-cols-2">
          {m.read.map((r) => (
            <div key={r.term} className="border-t border-border pt-4">
              <dt className="font-display text-xl">{r.term}</dt>
              <dd className="mt-1 text-muted">
                <Rich text={r.text} />
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <p className="mt-12 max-w-3xl text-sm text-muted">
        {m.credit.before}
        <a href="https://earthdata.nasa.gov/gibs" target="_blank" rel="noreferrer">
          {m.credit.link}
        </a>
        {m.credit.after}
      </p>
      <LocalFaq locale={locale} heading={m.faqHeading} items={m.faq} />
      <LocaleNote />
    </div>
  );
}
