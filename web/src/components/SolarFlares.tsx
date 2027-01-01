import { useCallback, useMemo } from 'react';
import { fetchFlares, fetchXrays, flareClass, rScale, type Flare, type XrayPoint } from '@esi/core';
import { DataFreshness } from './DataFreshness';
import { ErrorState, LoadingBlock } from './States';
import { usePolled } from '../hooks/usePolled';
import { SWPC_BASE, SWPC_REFRESH_MS } from '../lib/config';
import { formatRelative, formatUtc } from '../lib/format';
import { useI18n } from '../i18n/useLocale';
import { SUN_TODAY_MESSAGES, type FlareMessages, type RLevel } from '../i18n/messages/sunToday';
import { ago, LocalError, LocalFreshness } from '../i18n/batches/t11Ui';

const SOURCE = 'NOAA Space Weather Prediction Center (GOES satellite)';
const LOG_MIN = -8; // A1
const LOG_MAX = -3; // X10
const W = 1000;
const H = 240;
const BANDS = ['A', 'B', 'C', 'M', 'X'];

function XrayChart({ points, flares, t }: { points: XrayPoint[]; flares: Flare[]; t: FlareMessages }) {
  const t0 = Date.parse(points[0]!.time);
  const t1 = Date.parse(points.at(-1)!.time);
  const span = Math.max(1, t1 - t0);
  const x = (t: number) => ((t - t0) / span) * W;
  const y = (f: number) => H - ((Math.min(LOG_MAX, Math.max(LOG_MIN, Math.log10(f))) - LOG_MIN) / (LOG_MAX - LOG_MIN)) * H;
  const segs: string[] = [];
  let cur = '';
  let prev = -Infinity;
  for (const p of points) {
    const t = Date.parse(p.time);
    if (t - prev > 5 * 60_000 && cur) {
      segs.push(cur);
      cur = '';
    }
    prev = t;
    cur += `${cur ? 'L' : 'M'}${x(t).toFixed(1)},${y(p.fluxWm2).toFixed(1)}`;
  }
  if (cur) segs.push(cur);
  const peaks = flares.filter((f) => f.peak && Date.parse(f.peak) >= t0 && f.peakFluxWm2 && f.peakFluxWm2 >= 1e-6);
  const hours = [];
  for (let h = Math.ceil(t0 / 21_600_000) * 21_600_000; h <= t1; h += 21_600_000) hours.push(h);

  return (
    <figure className="m-0">
      <div className="flex gap-2">
        <div className="relative w-6 shrink-0 text-right text-sm font-bold text-muted" aria-hidden="true">
          {BANDS.map((b, i) => (
            <span
              key={b}
              className="absolute right-0 -translate-y-1/2"
              style={{ top: `${((LOG_MAX - (LOG_MIN + i + 0.5)) / (LOG_MAX - LOG_MIN)) * 100}%` }}
            >
              {b}
            </span>
          ))}
        </div>
        <div
          className="paper relative h-64 flex-1 overflow-hidden"
          role="img"
          aria-label={t.chartAria}
        >
          <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="absolute inset-0 h-full w-full" aria-hidden="true">
            <rect x="0" width={W} y={y(1e-3)} height={y(1e-5) - y(1e-3)} fill="var(--color-trace)" fillOpacity="0.09" />
            {[1e-7, 1e-6, 1e-5, 1e-4].map((f) => (
              <line
                key={f}
                x1="0"
                x2={W}
                y1={y(f)}
                y2={y(f)}
                stroke="#0a1020"
                strokeOpacity="0.45"
                strokeDasharray="6 5"
                vectorEffect="non-scaling-stroke"
              />
            ))}
            {hours.map((h) => (
              <line key={h} x1={x(h)} x2={x(h)} y1="0" y2={H} stroke="#0a1020" strokeOpacity="0.2" vectorEffect="non-scaling-stroke" />
            ))}
            {segs.map((d, i) => (
              <path key={i} d={d} fill="none" stroke="var(--color-trace)" strokeWidth="2" vectorEffect="non-scaling-stroke" />
            ))}
          </svg>
          {peaks.map((f) => (
            <span
              key={f.begin}
              className="absolute -translate-x-1/2 -translate-y-full rounded-sm bg-[#0a1020] px-1 text-xs font-bold text-white"
              style={{ left: `${(x(Date.parse(f.peak!)) / W) * 100}%`, top: `calc(${(y(f.peakFluxWm2!) / H) * 100}% - 6px)` }}
              aria-hidden="true"
            >
              {f.peakClass}
            </span>
          ))}
        </div>
      </div>
      <div className="relative ml-8 mt-2 h-5 text-xs text-muted" aria-hidden="true">
        {hours.map((h) => (
          <span key={h} className="absolute -translate-x-1/2 whitespace-nowrap" style={{ left: `${(x(h) / W) * 100}%` }}>
            {new Date(h).toISOString().slice(11, 16)} UTC
          </span>
        ))}
      </div>
      <figcaption className="ml-8 mt-2 text-sm text-muted">
        {t.chartCaption}
      </figcaption>
    </figure>
  );
}

const fmtDuration = (f: Flare, t: FlareMessages) => {
  if (!f.end) return t.inProgress;
  const m = Math.round((Date.parse(f.end) - Date.parse(f.begin)) / 60_000);
  return m >= 60 ? t.duration(Math.floor(m / 60), m % 60) : t.duration(0, m);
};

export function SolarFlares({ nowMs }: { nowMs: number }) {
  const { locale, f: fmt } = useI18n();
  const t = SUN_TODAY_MESSAGES[locale].flares;
  const en = locale === 'en';
  const when = (iso: string) => (en ? formatRelative(iso, nowMs) : ago(locale, iso, nowMs));
  const utc = (iso: string) => (en ? formatUtc(iso) : `${fmt.day(new Date(iso), 'UTC')}, ${fmt.utcTime(new Date(iso))}`);
  const cls = (flux: number) => flareClass(flux) ?? t.belowA1;
  const xr = usePolled(
    useCallback((signal: AbortSignal) => fetchXrays({ baseUrl: SWPC_BASE, signal }), []),
    SWPC_REFRESH_MS,
    'X-ray data',
  );
  const fl = usePolled(
    useCallback((signal: AbortSignal) => fetchFlares({ baseUrl: SWPC_BASE, signal }), []),
    SWPC_REFRESH_MS,
    'the flare list',
  );
  const latest = xr.data?.points.at(-1) ?? null;
  const flares = useMemo(() => [...(fl.data?.points ?? [])].reverse(), [fl.data]);
  const biggest = useMemo(
    () => flares.reduce<Flare | null>((m, f) => ((f.peakFluxWm2 ?? 0) > (m?.peakFluxWm2 ?? 0) ? f : m), null),
    [flares],
  );
  const dayPeak = xr.data?.points.reduce((m, p) => Math.max(m, p.fluxWm2), 0) ?? 0;
  const ongoing = flares.find((f) => f.ongoing);

  return (
    <>
      {xr.loading && <LoadingBlock className="mt-4" label={t.loadingXrays} />}
      {!xr.data && xr.error && !xr.loading && (
        <div className="mt-4">
          {en ? (
            <ErrorState title={t.xraysUnavailable} message={xr.error.message} onRetry={xr.refresh} />
          ) : (
            <LocalError locale={locale} title={t.xraysUnavailable} message={t.errorMessage} onRetry={xr.refresh} />
          )}
        </div>
      )}
      {xr.data && latest && (
        <>
          <div className="mt-3">
            {en ? (
              <DataFreshness
                fetchedAt={xr.data.fetchedAt}
                generatedAt={null}
                sourceName={SOURCE}
                refreshing={xr.refreshing}
                onRefresh={xr.refresh}
              />
            ) : (
              <LocalFreshness locale={locale} fetchedAt={xr.data.fetchedAt} sourceName={t.source} refreshing={xr.refreshing} onRefresh={xr.refresh} />
            )}
          </div>
          {en ? (
            <p className="mt-6 max-w-3xl text-lg">
              The Sun's X-ray level is <strong className="font-display text-2xl">{flareClass(latest.fluxWm2) ?? 'below A1'}</strong>, measured{' '}
              {formatRelative(latest.time, nowMs)}. The highest level in the past day was {flareClass(dayPeak) ?? 'below A1'}:{' '}
              {rScale(dayPeak).level === 0 ? 'no radio blackout' : rScale(dayPeak).label}.
              {ongoing && <> A flare that began {formatRelative(ongoing.begin, nowMs)} is still in progress.</>}
            </p>
          ) : (
            <p className="mt-6 max-w-3xl text-lg">
              {t.levelLead} <strong className="font-display text-2xl">{cls(latest.fluxWm2)}</strong>
              {t.levelRest(when(latest.time), cls(dayPeak), t.blackout[rScale(dayPeak).level as RLevel])}
              {ongoing && t.ongoing(when(ongoing.begin))}
            </p>
          )}
          <div className="mt-6">
            <XrayChart points={xr.data.points} flares={fl.data?.points ?? []} t={t} />
          </div>
        </>
      )}

      <h3 className="mt-10 font-display text-2xl">{t.weekHeading}</h3>
      {fl.loading && <LoadingBlock className="mt-4" label={t.loadingFlares} />}
      {!fl.data && fl.error && !fl.loading && (
        <div className="mt-4">
          {en ? (
            <ErrorState title={t.flaresUnavailable} message={fl.error.message} onRetry={fl.refresh} />
          ) : (
            <LocalError locale={locale} title={t.flaresUnavailable} message={t.errorMessage} onRetry={fl.refresh} />
          )}
        </div>
      )}
      {fl.data && flares.length === 0 && <p className="mt-3 text-muted">{t.noFlares}</p>}
      {fl.data && flares.length > 0 && (
        <>
          <p className="mt-3 max-w-3xl">
            {en ? (
              <>
                {flares.length} {flares.length === 1 ? 'flare' : 'flares'}
                {biggest?.peakClass && (
                  <>
                    ; the largest was <strong>{biggest.peakClass}</strong> on {formatUtc(biggest.peak ?? biggest.begin)}
                    {rScale(biggest.peakFluxWm2 ?? 0).level > 0 ? (
                      <>, an {rScale(biggest.peakFluxWm2!).label}</>
                    ) : (
                      ', too weak to cause a radio blackout'
                    )}
                  </>
                )}
                .
              </>
            ) : (
              <>
                {t.count(flares.length)}
                {biggest?.peakClass &&
                  t.largest(biggest.peakClass, utc(biggest.peak ?? biggest.begin)) +
                    (rScale(biggest.peakFluxWm2 ?? 0).level > 0 ? t.biggestBlackout(t.blackout[rScale(biggest.peakFluxWm2!).level as RLevel]) : t.tooWeak)}
                .
              </>
            )}
          </p>
          <details className="mt-3">
            <summary className="cursor-pointer text-accent">{t.showAll(flares.length)}</summary>
            <div
              className="mt-3 max-h-96 overflow-auto rounded-md border border-border"
              role="region"
              aria-label={t.listAria}
              tabIndex={0}
            >
              <table className="w-full text-left text-sm">
                <caption className="sr-only">{t.caption}</caption>
                <thead className="sticky top-0 bg-surface-2 text-muted">
                  <tr>
                    <th scope="col" className="px-3 py-2 font-medium">
                      {t.cols.cls}
                    </th>
                    <th scope="col" className="px-3 py-2 font-medium">
                      {t.cols.peak}
                    </th>
                    <th scope="col" className="px-3 py-2 font-medium">
                      {t.cols.duration}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {flares.map((f) => (
                    <tr key={f.begin} className="border-t border-border">
                      <td className="px-3 py-1.5 font-bold tabular-nums">{f.peakClass ?? t.rising}</td>
                      <td className="px-3 py-1.5 tabular-nums">{f.peak ? (en ? formatUtc(f.peak) : utc(f.peak)) : '—'}</td>
                      <td className="px-3 py-1.5">{fmtDuration(f, t)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </details>
        </>
      )}
    </>
  );
}
