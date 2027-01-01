import { useId, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { moonState } from '@esi/core/sky';
import { PageHeader } from '../components/PageHeader';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { MOON_FEATURES, nearTerminator, subsolarSelenographic } from '../lib/batch11';
import { eveningOf, flip, terminatorNights } from '../lib/moonNights';
import { useI18n } from '../i18n/useLocale';
import { LocaleNote } from '../i18n/LocaleNote';
import { twinFor } from '../i18n/twins';
import { MOON_MAP_MESSAGES } from '../i18n/messages/moonMap';
import { Rich, T06Faq, t06Crumbs } from '../i18n/batches/t06Ui';
import { cityName } from '../i18n/places';
import { PrerenderNote } from '../components/PlacePicker';
import { localMidnight } from '../lib/localDate';
import { isPrerender, PRERENDER_PLACE, useReady } from '../lib/prerender';

const R = 160;
const D = Math.PI / 180;

export default function MoonTonightPage() {
  const { locale, f: nf } = useI18n();
  const t = MOON_MAP_MESSAGES[locale];
  usePageTitle(locale === 'en' ? 'Moon map tonight: craters and seas to see along the terminator' : t.metaTitle);
  const nowMs = useNow(30 * 60_000);
  // In the prerendered HTML too, for 9 pm in New York on the build day (lib/prerender.ts): the Moon looks the same from
  // everywhere at one moment, but "tonight" needs a zone, and the build machine's own is no one's evening.
  const mounted = useReady();
  const pre = isPrerender();
  const preTz = pre ? PRERENDER_PLACE.tz : null;
  const preEvening = useMemo(() => {
    if (!pre) return null;
    const [y, mo, d] = new Intl.DateTimeFormat('en-CA', { timeZone: preTz ?? 'UTC' }).format(new Date(nowMs)).split('-').map(Number) as [number, number, number];
    return localMidnight(y, mo, d, preTz).getTime() + 21 * 3_600_000;
  }, [pre, preTz, nowMs]);
  const [sp, setSp] = useSearchParams();
  const dateId = useId();
  const southId = useId();
  const picked = eveningOf(sp.get('d') ?? '');
  const pickedMs = picked?.getTime() ?? null;
  const south = sp.get('view') === 'south';
  const setParam = (k: string, v: string) => {
    const next = new URLSearchParams(sp);
    if (v) next.set(k, v);
    else next.delete(k);
    setSp(next, { replace: true });
  };
  const now = useMemo(() => (pickedMs !== null ? new Date(pickedMs) : new Date(preEvening ?? nowMs)), [nowMs, pickedMs, preEvening]);
  const pad = (n: number) => String(n).padStart(2, '0');
  const ymd = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const nightWord = picked ? t.night(picked) : null;
  // The week ahead, at 9 pm each evening from the chosen night (or tonight).
  const weekStart = useMemo(() => {
    if (preEvening !== null && pickedMs === null) return preEvening;
    const base = pickedMs !== null ? new Date(pickedMs) : new Date(nowMs);
    return new Date(base.getFullYear(), base.getMonth(), base.getDate(), 21, 0).getTime();
  }, [pickedMs, Math.floor(nowMs / 3_600_000), preEvening]); // eslint-disable-line react-hooks/exhaustive-deps
  const week = useMemo(() => (mounted ? terminatorNights(new Date(weekStart), 7) : []), [mounted, weekStart]);
  const dayFmt = t.weekDay;
  const pct = (x: number) => (locale === 'en' ? `${Math.round(x * 100)}%` : nf.pct(Math.round(x * 100) / 100));
  const ls = subsolarSelenographic(now);
  const m = moonState(now);
  const features = mounted ? nearTerminator(now) : [];
  // Lit area: points on the near side within 90° of the subsolar point, as an outline sampled around the disc.
  const litPath = useMemo(() => {
    const pts: string[] = [];
    for (let lat = -90; lat <= 90; lat += 3) {
      // Terminator longitude east of the subsolar point is ls ± 90°; clamp to the visible hemisphere (|lon| ≤ 90).
      const lon = Math.max(-90, Math.min(90, ls + 90));
      const p = flip({ x: R * Math.cos(lat * D) * Math.sin(lon * D), y: -R * Math.sin(lat * D) }, south);
      pts.push(`${p.x.toFixed(1)},${p.y.toFixed(1)}`);
    }
    for (let lat = 90; lat >= -90; lat -= 3) {
      const lon = Math.max(-90, Math.min(90, ls - 90));
      const p = flip({ x: R * Math.cos(lat * D) * Math.sin(lon * D), y: -R * Math.sin(lat * D) }, south);
      pts.push(`${p.x.toFixed(1)},${p.y.toFixed(1)}`);
    }
    return `M${pts.join('L')}Z`;
  }, [ls, south]);
  const xy = (lat: number, lon: number) => flip({ x: R * Math.cos(lat * D) * Math.sin(lon * D), y: -R * Math.sin(lat * D) }, south);
  const lit = (lon: number) => Math.cos((lon - ls) * D) > 0;

  return (
    <div>
      <PageHeader
        crumbs={t06Crumbs(
          locale,
          [{ label: 'Home', to: '/' }, { label: 'Moon calendar', to: '/moon-calendar' }, { label: 'Moon map tonight' }],
          t.crumb,
          { label: t.calendarCrumb, to: twinFor('/moon-calendar', locale) ?? '/moon-calendar' },
        )}
        title={t.title}
        lede={t.lede}
      />

      <div className="mt-8 grid items-start gap-8 md:grid-cols-[minmax(0,24rem)_1fr]">
        <svg viewBox={`${-R - 12} ${-R - 12} ${2 * R + 24} ${2 * R + 24}`} className="w-full" role="img" aria-label={t.mapLabel(pct(m.illuminatedFraction), south)}>
          <circle r={R} fill="#22262e" />
          {mounted && <path d={litPath} fill="#d9d4c4" />}
          {mounted &&
            MOON_FEATURES.map((f) => {
              const p = xy(f.lat, f.lon);
              return f.kind === 'sea' ? (
                <text key={f.name} x={p.x} y={p.y} textAnchor="middle" fontSize="9" fill={lit(f.lon) ? '#3b3a36' : '#8a8f9c'}>{t.seaLabel(f.name)}</text>
              ) : (
                <g key={f.name}>
                  <circle cx={p.x} cy={p.y} r={features.some((x) => x.name === f.name) ? 4.5 : 2.5} fill={features.some((x) => x.name === f.name) ? '#c0271a' : lit(f.lon) ? '#6d6a60' : '#4a4f5c'}>
                    <title>{f.name}</title>
                  </circle>
                  {features.some((x) => x.name === f.name) && (
                    <text x={p.x > 0 ? p.x - 4 : p.x + 4} y={p.y + 15} textAnchor={p.x > 0 ? 'end' : 'start'} fontSize="10" fontWeight="600" fill={lit(f.lon) ? '#7a1a10' : '#f0b8b0'}>{f.name}</text>
                  )}
                </g>
              );
            })}
        </svg>
        <div>
          <div className="mb-5 flex flex-wrap items-end gap-3">
            <label htmlFor={dateId} className="flex flex-col text-sm">
              {t.dateLabel}
              <input id={dateId} type="date" min="1900-01-01" max="2100-12-31" value={picked ? ymd(picked) : preTz ? new Intl.DateTimeFormat('en-CA', { timeZone: preTz }).format(new Date(nowMs)) : mounted ? ymd(new Date(nowMs)) : ''} onChange={(e) => setParam('d', e.target.value)} className="mt-1 rounded-lg border border-border bg-transparent px-3 py-2 text-base" />
            </label>
            {picked && (
              <button type="button" onClick={() => setParam('d', '')} className="rounded-lg border border-border px-3 py-2">
                {t.backToTonight}
              </button>
            )}
            <span className="flex items-center gap-2 py-2">
              <input id={southId} type="checkbox" checked={south} onChange={(e) => setParam('view', e.target.checked ? 'south' : '')} className="h-4 w-4" />
              <label htmlFor={southId}>{t.southView}</label>
            </span>
          </div>
          <section aria-labelledby="sum-heading" aria-live="polite" className="border-l-4 border-trace bg-surface px-5 py-5">
            <h2 id="sum-heading" className="text-2xl">
              {t.summary(nightWord, t.phase(m.phaseName), pct(m.illuminatedFraction))}
            </h2>
            <p className="mt-2">
              {/* Craters are worked out in the browser: say nothing until then, rather than "none" in the prerendered page. */}
              {!mounted
                ? null
                : features.length
                  ? t.best(nightWord !== null, features.map((f) => `${f.name} (${t.edge[f.edge]})`).join(', '))
                  : t.noneOnLine(nightWord !== null)}
            </p>
            <p className="mt-2 text-sm text-muted">{t.dotsNote}</p>
            {!picked && <PrerenderNote place={cityName(PRERENDER_PLACE.name, locale)} now={new Date(nowMs)} tz={preTz} className="mt-2 text-sm text-muted" />}
          </section>
          <h3 className="mt-6 text-xl">{t.seasHeading}</h3>
          <p className="mt-1">
            {MOON_FEATURES.filter((f) => f.kind === 'sea' && lit(f.lon))
              .map((f) => t.sea(f.name))
              .join(', ')
              .replace(/^./, (c) => c.toUpperCase()) || t.noSeas}
          </p>
        </div>
      </div>

      {week.length > 0 && (
        <section aria-labelledby="week-heading" className="mt-12">
          <h2 id="week-heading" className="text-2xl">{t.weekHeading}</h2>
          <p className="mt-2 max-w-prose">{t.weekIntro}</p>
          <ul className="mt-3 max-w-3xl list-none p-0">
            {week.map((n) => (
              <li key={n.time.getTime()} className="grid gap-1 border-t border-border py-2 sm:grid-cols-[9rem_12rem_minmax(0,1fr)]">
                <span className="font-medium">{dayFmt(n.time, preTz)}</span>
                <span>
                  {t.phase(n.phaseName)}, {pct(n.lit)}
                </span>
                <span>
                  {n.craters.length
                    ? n.craters.map((c) => `${c.name} (${t.edge[c.edge]})`).join(', ')
                    : n.lit > 0.95
                      ? t.weekFull
                      : n.lit < 0.05
                        ? t.weekNew
                        : t.weekNone}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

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
