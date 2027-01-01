import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import * as A from 'astronomy-engine';
import { showerViewing, solarLongitudeTime } from '@esi/core/meteors';
import { PageHeader } from '../components/PageHeader';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { OPEN_METEO_FORECAST_BASE } from '../lib/config';
import { constellations } from '../lib/constellations';
import { meteorBase, nextPeak, RADIANT_CONSTELLATION, showerBySlug } from '../lib/meteorShowerPages';
import { conName } from '../i18n/constellationLocale';
import { LOCALES } from '../i18n/locales';
import { LocaleNote } from '../i18n/LocaleNote';
import { COMMON_MESSAGES } from '../i18n/messages/common';
import { METEOR_MESSAGES, showerName } from '../i18n/messages/meteors';
import { METEOR_SHOWER_MESSAGES } from '../i18n/messages/meteorShower';
import { cityName } from '../i18n/places';
import { CONSTELLATION_PAGES } from '../i18n/twins';
import { useI18n } from '../i18n/useLocale';
import NotFound from './NotFound';
import { FaqSection } from '../components/PageFaq';
import { meteorShowerFaq } from '../lib/skyEventFaq';
import { useReady } from '../lib/prerender';

const CONS = new Map(constellations().map((c) => [c.slug, c]));

export default function MeteorShowerPage() {
  const { shower: slug = '' } = useParams();
  const s = showerBySlug(slug);
  const { locale, f } = useI18n();
  const m = METEOR_SHOWER_MESSAGES[locale];
  const mm = METEOR_MESSAGES[locale];
  const intl = locale === 'en' ? 'en-US' : LOCALES[locale].intl;
  const nowMs = useNow(60_000);
  const { place, setPlace } = usePlace();
  // In the prerendered HTML too: for New York (or the address's place) on the build day (lib/prerender.ts).
  const mounted = useReady();
  const today = new Date(new Date(nowMs).toISOString().slice(0, 10) + 'T00:00:00Z');
  const peak = s ? nextPeak(s, today) : null;
  const name = s ? showerName(s.name, locale) : '';
  usePageTitle(s && peak ? m.metaTitle(name, peak.peak.getUTCFullYear()) : '');

  const viewing = useMemo(
    () => (mounted && peak ? showerViewing(peak, place.lat, place.lon) : null),
    [mounted, peak?.peak.getTime(), place.lat, place.lon],
  ); // eslint-disable-line react-hooks/exhaustive-deps
  const best = viewing?.best ?? null;
  const soon = best && best.time.getTime() - nowMs < 6.5 * 86_400_000 && best.time.getTime() > nowMs;
  const [cloud, setCloud] = useState<number | null | 'error'>(null);
  useEffect(() => {
    if (!soon || !best) return;
    const ctl = new AbortController();
    setCloud(null);
    fetch(
      `${OPEN_METEO_FORECAST_BASE}/v1/forecast?latitude=${place.lat.toFixed(3)}&longitude=${place.lon.toFixed(3)}&hourly=cloud_cover&forecast_days=7&timezone=GMT`,
      { signal: ctl.signal },
    )
      .then(async (r) => {
        if (!r.ok) throw new Error(String(r.status));
        const j = (await r.json()) as { hourly?: { time: string[]; cloud_cover: (number | null)[] } };
        const key = new Date(Math.round(best.time.getTime() / 3_600_000) * 3_600_000).toISOString().slice(0, 13);
        const i = j.hourly?.time.findIndex((t) => t.startsWith(key)) ?? -1;
        const v = i >= 0 ? j.hourly!.cloud_cover[i] : null;
        setCloud(typeof v === 'number' ? v : 'error');
      })
      .catch((e) => {
        if ((e as Error).name !== 'AbortError') setCloud('error');
      });
    return () => ctl.abort();
  }, [soon, best?.time.getTime(), place.lat, place.lon]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!s || !peak) return <NotFound />;

  const con = CONS.get(RADIANT_CONSTELLATION[s.code]!);
  const dayMonth = (d: Date, tz?: string | null) =>
    new Intl.DateTimeFormat(intl, { timeZone: tz ?? 'UTC', month: 'long', day: 'numeric' }).format(d);
  const monthDay = (md: string) =>
    new Intl.DateTimeFormat(intl, { timeZone: 'UTC', month: 'long', day: 'numeric' }).format(new Date(`2001-${md}T12:00:00Z`));
  const full = (d: Date) =>
    new Intl.DateTimeFormat(intl, {
      timeZone: place.tz ?? undefined,
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    }).format(d);
  const placeName = place.id === 'custom' ? place.name : cityName(place.name, locale);
  const year = peak.peak.getUTCFullYear();
  const years = Array.from({ length: 5 }, (_, k) => {
    const t = solarLongitudeTime(
      s.solarLongitude,
      new Date(Date.UTC(year + k, 0, 1) - (s.activity[0] > s.activity[1] ? 40 : 0) * 86_400_000),
    );
    return { t, moon: A.Illumination(A.Body.Moon, t).phase_fraction };
  });
  const homeLabel = locale === 'en' ? 'Home' : Object.values(COMMON_MESSAGES[locale].chrome.nav)[0]!;

  return (
    <article>
      <PageHeader
        crumbs={[
          { label: homeLabel, to: locale === 'en' ? '/' : LOCALES[locale].prefix },
          { label: locale === 'en' ? 'Meteor showers' : mm.crumb, to: meteorBase(locale) },
          { label: name },
        ]}
        title={m.title(name, year)}
        lede={m.lede(name, dayMonth(peak.peak))}
      />

      <dl className="mt-6 grid max-w-3xl gap-x-8 gap-y-3 sm:grid-cols-2" id="shower-facts">
        <div>
          <dt className="text-sm text-muted">{m.facts.peak}</dt>
          <dd className="font-display text-xl">{mounted ? full(peak.peak) : dayMonth(peak.peak)}</dd>
        </div>
        <div>
          <dt className="text-sm text-muted">{m.facts.active}</dt>
          <dd>{m.activeRange(monthDay(s.activity[0]), monthDay(s.activity[1]))}</dd>
        </div>
        <div>
          <dt className="text-sm text-muted">{m.facts.rate}</dt>
          <dd>{m.rateValue(f.int(s.zhr))}</dd>
        </div>
        <div>
          <dt className="text-sm text-muted">{m.facts.speed}</dt>
          <dd>{m.speedValue(f.int(s.speedKms))}</dd>
        </div>
        <div>
          <dt className="text-sm text-muted">{m.facts.parent}</dt>
          <dd>{mm.parents[s.parent] ?? s.parent}</dd>
        </div>
        {con && (
          <div>
            <dt className="text-sm text-muted">{m.facts.radiant}</dt>
            <dd>
              {m.radiantIn}{' '}
              <Link to={`${CONSTELLATION_PAGES[locale]}/${con.slug}`}>{locale === 'en' ? con.latin : conName(con, locale)}</Link>
            </dd>
          </div>
        )}
      </dl>

      <section aria-labelledby="your-night" className="mt-10" id="shower-local">
        <h2 id="your-night" className="text-2xl">
          {m.yourHeading(mounted ? placeName : '…')}
        </h2>
        <div className="mt-3">
          <PlacePicker place={place} setPlace={setPlace} now={new Date(nowMs)} />
        </div>
        {!viewing ? (
          <p className="mt-4 text-muted">{m.loading}</p>
        ) : best ? (
          <div className="mt-4 max-w-prose space-y-2">
            <p className="font-display text-xl">{m.best(f.time(best.time, place.tz), `${Math.round(best.radiantAltitude)}°`)}</p>
            <p>{m.expected(f.int(Math.max(1, viewing.darkSkyRate)))}</p>
            <p>{m.moon(f.pct(peak.moonFraction), best.moonUp)}</p>
            {soon && cloud != null && <p>{cloud === 'error' ? m.cloudsUnavailable : m.clouds(f.pct(cloud / 100))}</p>}
          </div>
        ) : (
          <p className="mt-4 max-w-prose">{m.noDark(placeName)}</p>
        )}
      </section>

      {/* What is special about this shower this year, and where on Earth it is worth looking: in the prerendered page. */}
      <div className="mt-8 max-w-prose space-y-3" id="shower-outlook">
        <p>
          {(() => {
            const next = years.slice(1);
            const darkest = next.reduce((a, b) => (b.moon < a.moon ? b : a), next[0]!);
            const better = darkest.moon < years[0]!.moon - 0.2 && years[0]!.moon >= 0.3;
            return m.outlook(year, f.pct(years[0]!.moon), years[0]!.moon, better ? darkest.t.getUTCFullYear() : null, f.pct(darkest.moon));
          })()}
        </p>
        <p>{m.hemisphere(s.decDeg, Math.round(90 - Math.abs(s.decDeg)))}</p>
      </div>

      <section aria-labelledby="years" className="mt-10 max-w-prose">
        <h2 id="years" className="text-2xl">
          {m.yearsHeading}
        </h2>
        <table className="mt-3 text-left tabular-nums" id="shower-years">
          <thead>
            <tr className="text-sm text-muted">
              <th scope="col" className="py-1 pr-6 font-normal">
                {m.yearsCols.year}
              </th>
              <th scope="col" className="py-1 pr-6 font-normal">
                {m.yearsCols.peak}
              </th>
              <th scope="col" className="py-1 font-normal">
                {m.yearsCols.moon}
              </th>
            </tr>
          </thead>
          <tbody>
            {years.map((y) => (
              <tr key={y.t.toISOString()} className="border-t border-border">
                <th scope="row" className="py-1 pr-6 text-left font-medium">
                  {y.t.getUTCFullYear()}
                </th>
                <td className="py-1 pr-6">{dayMonth(y.t)}</td>
                <td className="py-1">{f.pct(y.moon)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section aria-labelledby="tips" className="mt-10 max-w-prose">
        <h2 id="tips" className="text-2xl">
          {m.tipsHeading}
        </h2>
        <ul className="mt-3 list-disc space-y-2 pl-5">
          {m.tips.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
        <p className="mt-6 text-sm text-muted">
          {mm.sourceCredit}{' '}
          <a href="https://www.imo.net/resources/calendar/" target="_blank" rel="noreferrer">
            {mm.sourceLink}
          </a>
        </p>
      </section>
      <FaqSection items={meteorShowerFaq(slug, today, locale)} locale={locale} />
      <LocaleNote />
    </article>
  );
}
