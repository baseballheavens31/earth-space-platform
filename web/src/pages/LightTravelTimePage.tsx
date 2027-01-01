import { useEffect, useId, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { PageHeader } from '../components/PageHeader';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { distanceFromEarthKm, lightSeconds, WORLDS } from '../lib/batch4';
import { earthDistanceRange, parseDay, sunToBodyKm, type Range } from '../lib/lightTime';
import { useI18n } from '../i18n/useLocale';
import { LocaleNote } from '../i18n/LocaleNote';
import { LIGHT_TIME_MESSAGES } from '../i18n/messages/lightTime';
import { Rich, T06Faq, t06Crumbs } from '../i18n/batches/t06Ui';

const RANGE_YEARS = 20;
const MI = 1.609344;

const LY_KM = 9.4607e12;

// Distances to stars and galaxies in light years, from NASA and ESA Gaia-era measurements (rounded).
const FAR = [
  { id: 'proxima', ly: 4.24 },
  { id: 'sirius', ly: 8.6 },
  { id: 'vega', ly: 25 },
  { id: 'betelgeuse', ly: 550 },
  { id: 'orion', ly: 1_340 },
  { id: 'centre', ly: 26_000 },
  { id: 'andromeda', ly: 2_500_000 },
] as const;

export default function LightTravelTimePage() {
  const { locale } = useI18n();
  const m = LIGHT_TIME_MESSAGES[locale];
  usePageTitle(m.metaTitle);
  const formatLightTime = m.lt;
  const nowMs = useNow(60_000);
  const [sp, setSp] = useSearchParams();
  const dateId = useId(),
    unitId = useId();
  const dateParam = sp.get('date');
  const picked = useMemo(() => parseDay(dateParam), [dateParam]);
  // English pages default to miles, translated pages to kilometres; ?u= holds the other choice.
  const defaultUnit: 'mi' | 'km' = locale === 'en' ? 'mi' : 'km';
  const uParam = sp.get('u');
  const unit: 'mi' | 'km' = uParam === 'km' || uParam === 'mi' ? uParam : defaultUnit;
  const set = (k: string, v: string) => {
    const n = new URLSearchParams(sp);
    if (v) n.set(k, v);
    else n.delete(k);
    setSp(n, { replace: true });
  };
  const now = useMemo(() => picked ?? new Date(nowMs), [picked, nowMs]);
  const list = useMemo(
    () => [
      { id: 'moon', name: m.body.moon },
      { id: 'sun', name: m.body.sun },
      ...WORLDS.filter((w) => !['earth', 'moon'].includes(w.id)).map((w) => ({ id: w.id, name: m.body[w.id as keyof typeof m.body] ?? w.name })),
    ],
    [m],
  );
  const near = useMemo(
    () => list.map((b) => ({ ...b, km: distanceFromEarthKm(b.id, now)!, fromSunKm: sunToBodyKm(b.id, now) })).sort((a, b) => a.km - b.km),
    [list, now],
  );
  const sun = near.find((b) => b.id === 'sun')!;
  const dist = (km: number) => m.dist(unit === 'km' ? km : km / MI, unit);

  // Closest and farthest over the next 20 years: a few hundred milliseconds of sums, so worked out one body at a time after the page shows.
  const startYear = new Date(nowMs).getUTCFullYear();
  const [ranges, setRanges] = useState<Record<string, Range>>({});
  useEffect(() => {
    let cancelled = false;
    const from = new Date(Date.UTC(startYear, 0, 1));
    const ids = list.map((b) => b.id);
    let i = 0;
    const next = () => {
      if (cancelled || i >= ids.length) return;
      const id = ids[i++]!;
      const r = earthDistanceRange(id, from, RANGE_YEARS);
      if (r) setRanges((prev) => ({ ...prev, [id]: r }));
      setTimeout(next, 0);
    };
    const t = setTimeout(next, 50);
    return () => {
      cancelled = true;
      clearTimeout(t);
    };
  }, [list, startYear]);
  const rangeDone = Object.keys(ranges).length === list.length;

  return (
    <div>
      <PageHeader
        crumbs={t06Crumbs(locale, [{ label: 'Home', to: '/' }, { label: 'The planets', to: '/planets' }, { label: 'Light travel time' }], m.crumb)}
        title={m.title}
        lede={m.lede}
      />

      <section aria-labelledby="sun-heading" className="mt-8 border-l-4 border-trace bg-surface px-5 py-5" aria-live="polite">
        <h2 id="sun-heading" className="text-2xl">
          {picked ? m.sunPicked(picked, formatLightTime(lightSeconds(sun.km))) : m.sunNow(formatLightTime(lightSeconds(sun.km), true))}
        </h2>
        <p className="mt-2">{m.sunPara(dist(sun.km), picked !== null)}</p>
      </section>

      <form className="mt-8 flex flex-wrap items-end gap-4" onSubmit={(e) => e.preventDefault()}>
        <div>
          <label htmlFor={dateId} className="block text-sm font-medium">
            {m.dateLabel}
          </label>
          <input
            id={dateId}
            type="date"
            min="1900-01-01"
            max="2100-12-31"
            value={picked ? picked.toISOString().slice(0, 10) : new Date(nowMs).toISOString().slice(0, 10)}
            onChange={(e) => set('date', e.target.value)}
            className="mt-1 rounded-lg border border-border bg-transparent px-3 py-2"
          />
        </div>
        <div>
          <label htmlFor={unitId} className="block text-sm font-medium">
            {m.unitLabel}
          </label>
          <select
            id={unitId}
            value={unit}
            onChange={(e) => set('u', e.target.value === defaultUnit ? '' : e.target.value)}
            className="mt-1 rounded-lg border border-border bg-transparent px-3 py-2"
          >
            <option value="mi">{m.miles}</option>
            <option value="km">{m.kilometres}</option>
          </select>
        </div>
        {picked && (
          <button type="button" onClick={() => set('date', '')} className="rounded-lg border border-border px-3 py-2">
            {m.backToNow}
          </button>
        )}
      </form>

      <section aria-labelledby="near-heading" className="mt-8">
        <h2 id="near-heading" className="text-2xl">
          {m.nearHeading(picked)}
        </h2>
        <div className="mt-3 overflow-x-auto" role="region" aria-label={m.tableRegion} tabIndex={0}>
          <table className="w-full min-w-[40rem] max-w-4xl text-left">
            <caption className="sr-only">{m.caption}</caption>
            <thead className="text-sm text-muted">
              <tr>
                <th scope="col" className="py-2 pr-3 font-medium">{m.cols.looking}</th>
                <th scope="col" className="py-2 pr-3 font-medium">{m.cols.distance}</th>
                <th scope="col" className="py-2 pr-3 font-medium">{m.cols.left}</th>
                <th scope="col" className="py-2 pr-3 font-medium">{m.cols.radio}</th>
                <th scope="col" className="py-2 font-medium">{m.cols.sunlight}</th>
              </tr>
            </thead>
            <tbody>
              {near.map((b) => (
                <tr key={b.id} className="border-t border-border">
                  <th scope="row" className="py-2 pr-3 font-normal">{b.name}</th>
                  <td className="py-2 pr-3 tabular-nums">{dist(b.km)}</td>
                  <td className="py-2 pr-3 tabular-nums">{m.ago(formatLightTime(lightSeconds(b.km), true))}</td>
                  <td className="py-2 pr-3 tabular-nums">{formatLightTime(2 * lightSeconds(b.km))}</td>
                  <td className="py-2 tabular-nums">{b.id === 'sun' ? '—' : formatLightTime(lightSeconds(b.fromSunKm!))}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-2 text-sm text-muted">{m.radioNote(picked !== null)}</p>
      </section>

      <section aria-labelledby="range-heading" className="mt-10">
        <h2 id="range-heading" className="text-2xl">
          {m.rangeHeading(startYear, startYear + RANGE_YEARS - 1)}
        </h2>
        <p className="mt-2 max-w-prose">{m.rangeIntro}</p>
        <div className="mt-3 overflow-x-auto" role="region" aria-label={m.rangeRegion} tabIndex={0}>
          <table className="w-full min-w-[36rem] max-w-3xl text-left" aria-busy={!rangeDone}>
            <caption className="sr-only">{m.rangeCaption(RANGE_YEARS)}</caption>
            <thead className="text-sm text-muted">
              <tr>
                <th scope="col" className="py-2 pr-3 font-medium">{m.rangeCols.body}</th>
                <th scope="col" className="py-2 pr-3 font-medium">{m.rangeCols.shortest}</th>
                <th scope="col" className="py-2 font-medium">{m.rangeCols.longest}</th>
              </tr>
            </thead>
            <tbody>
              {list.map((b) => {
                const r = ranges[b.id];
                const showDates = b.id !== 'moon' && b.id !== 'sun';
                return (
                  <tr key={b.id} className="border-t border-border">
                    <th scope="row" className="py-2 pr-3 font-normal">{b.name}</th>
                    <td className="py-2 pr-3 tabular-nums">
                      {r ? (
                        <>
                          {formatLightTime(lightSeconds(r.minKm))}
                          <span className="block text-sm text-muted">
                            {dist(r.minKm)}
                            {showDates ? `, ${m.month(r.minAt)}` : b.id === 'sun' ? `, ${m.earlyJan}` : `, ${m.closestPerigee}`}
                          </span>
                        </>
                      ) : (
                        <span className="text-muted">{m.working}</span>
                      )}
                    </td>
                    <td className="py-2 tabular-nums">
                      {r ? (
                        <>
                          {formatLightTime(lightSeconds(r.maxKm))}
                          <span className="block text-sm text-muted">
                            {dist(r.maxKm)}
                            {showDates ? `, ${m.month(r.maxAt)}` : b.id === 'sun' ? `, ${m.earlyJul}` : `, ${m.farthestApogee}`}
                          </span>
                        </>
                      ) : (
                        <span className="text-muted">{m.working}</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p className="mt-2 text-sm text-muted">{m.rangeNote(RANGE_YEARS)}</p>
      </section>

      <section aria-labelledby="far-heading" className="mt-10">
        <h2 id="far-heading" className="text-2xl">
          {m.farHeading}
        </h2>
        <ul className="mt-3 max-w-2xl list-none p-0">
          {FAR.map((f) => (
            <li key={f.id} className="border-t border-border py-3">
              <span className="font-medium">{m.far[f.id].name}</span>
              {m.farPre}
              <strong>{formatLightTime(f.ly * 365.25 * 86_400, true)}</strong>
              {m.farPost}
              <span className="block text-sm text-muted">
                {m.far[f.id].note}; {m.sci(unit === 'km' ? f.ly * LY_KM : (f.ly * LY_KM) / MI, unit)}
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">{m.whyHeading}</h2>
        <p className="mt-3">{m.why1}</p>
        <p className="mt-3">
          <Rich text={m.why2} />
        </p>
        <p className="mt-3 text-sm text-muted">{m.credit}</p>
      </section>
      <T06Faq locale={locale} items={m.faq} />
      <LocaleNote />
    </div>
  );
}
