import { useCallback, useMemo } from 'react';
import { inNwsCoverage, ProviderError } from '@esi/core';
import { PageHeader } from '../components/PageHeader';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { LoadingBlock } from '../components/States';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { usePolled } from '../hooks/usePolled';
import { EPQS_BASE, OPEN_METEO_FORECAST_BASE } from '../lib/config';
import { nearbyGrid, surroundings } from '../lib/elevationNearby';
import { LOCALES } from '../i18n/locales';
import { LocaleNote } from '../i18n/LocaleNote';
import { cityName } from '../i18n/places';
import { useI18n } from '../i18n/useLocale';
import { ELEVATION_MESSAGES, type Compass } from '../i18n/messages/elevation';
import { LocalError, LocalFaq, pctFmt, Rich } from '../i18n/batches/t03Ui';

export default function ElevationPage() {
  const { locale } = useI18n();
  const m = ELEVATION_MESSAGES[locale];
  usePageTitle(m.metaTitle);
  const intl = LOCALES[locale].intl;
  const int = (n: number) => Math.round(n).toLocaleString(intl);
  const dec1 = (n: number) => n.toLocaleString(intl, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const nowMs = useNow(60 * 60_000);
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const { place, setPlace } = usePlace();
  const placeName = place.id === 'custom' ? place.name : cityName(place.name, locale);
  const covered = inNwsCoverage(place.lat, place.lon);
  const q = usePolled(
    useCallback(
      async (signal: AbortSignal) => {
        if (!covered) {
          // Outside the US: Open-Meteo's elevation service (Copernicus 90 m terrain model, CC BY 4.0).
          const r = await fetch(`${OPEN_METEO_FORECAST_BASE}/v1/elevation?latitude=${place.lat.toFixed(5)}&longitude=${place.lon.toFixed(5)}`, { signal });
          if (!r.ok) throw new ProviderError('http', `The elevation service responded with an error (HTTP ${r.status}).`, r.status);
          const m = Number(((await r.json()) as { elevation?: unknown[] }).elevation?.[0]);
          return Number.isFinite(m) && m > -500 ? { ft: m / 0.3048, resolution: 90, source: 'copernicus' as const } : null;
        }
        let res: Response;
        try {
          res = await fetch(`${EPQS_BASE}/json?x=${place.lon.toFixed(5)}&y=${place.lat.toFixed(5)}&units=Feet&wkid=4326`, { signal });
        } catch {
          throw new ProviderError('network', 'Could not reach the USGS elevation service.');
        }
        if (!res.ok) throw new ProviderError('http', `The USGS elevation service responded with an error (HTTP ${res.status}).`, res.status);
        const j = (await res.json()) as { value?: unknown; resolution?: unknown };
        const ft = Number(j.value);
        return Number.isFinite(ft) && ft > -1000 ? { ft, resolution: Number(j.resolution) || null, source: 'usgs' as const } : null;
      },
      [place.lat, place.lon, covered],
    ),
    24 * 3_600_000,
    'elevation',
    `${place.lat},${place.lon}`,
  );
  const around = usePolled(
    useCallback(
      async (signal: AbortSignal) => {
        // The land within 5 km, from the Copernicus 90 m terrain model (Open-Meteo, CC BY 4.0), so all points come from one source.
        const grid = nearbyGrid(place.lat, place.lon);
        const lat = grid.map((p) => p.lat.toFixed(5)).join(',');
        const lon = grid.map((p) => p.lon.toFixed(5)).join(',');
        let r: Response;
        try {
          r = await fetch(`${OPEN_METEO_FORECAST_BASE}/v1/elevation?latitude=${lat}&longitude=${lon}`, { signal });
        } catch (e) {
          if ((e as Error).name === 'AbortError') throw e;
          throw new ProviderError('network', 'Could not reach the elevation service.');
        }
        if (!r.ok) throw new ProviderError('http', `The elevation service responded with an error (HTTP ${r.status}).`, r.status);
        return surroundings(grid, ((await r.json()) as { elevation?: unknown[] }).elevation ?? []);
      },
      [place.lat, place.lon],
    ),
    24 * 3_600_000,
    'nearby elevation',
    `${place.lat},${place.lon}`,
  );
  const land = around.data ?? null;
  const ftOf = (x: number) => (m.feet ? `${int(x / 0.3048)} ft (${int(x)} m)` : `${int(x)} m`);
  const where = (km: number, dir: string) => (dir === 'here' ? m.here : m.where(dec1(km), dec1(km * 0.621371), dir as Compass));
  const ft = q.data?.ft ?? null;
  const air = ft === null ? null : Math.round(100 * Math.pow(1 - 2.25577e-5 * ft * 0.3048, 5.25588)); // % of sea-level air pressure
  const boil = ft === null ? null : Math.round(212 - ft / 500); // about 1 °F lower per 500 ft

  return (
    <div>
      <PageHeader
        crumbs={[{ label: m.home, to: locale === 'en' ? '/' : `/${locale}` }, ...(m.parent ? [m.parent] : []), { label: m.crumb }]}
        title={m.title}
        lede={m.lede}
      />
      <PlacePicker place={place} setPlace={setPlace} now={now} />

      {q.loading && !q.data && <LoadingBlock label={m.loading} />}
      {q.error && !q.data && <LocalError locale={locale} title={m.errorTitle} message={m.errorMessage ?? q.error.message} onRetry={q.refresh} />}
      {q.data === null && !q.loading && !q.error && <p className="mt-8 text-muted">{m.noValue}</p>}

      {ft !== null && (
        <>
          <section aria-labelledby="el-heading" className="mt-8 border-l-4 border-trace bg-surface px-5 py-5">
            <h2 id="el-heading" className="text-sm font-medium text-muted">
              {m.heading(placeName)}
            </h2>
            <p className="mt-1 font-display text-4xl tabular-nums">
              {m.feet ? (
                <>
                  {int(ft)} ft <span className="text-2xl text-muted">({int(ft * 0.3048)} m)</span>
                </>
              ) : (
                <>
                  {int(ft * 0.3048)} m{covered && <span className="text-2xl text-muted"> ({int(ft)} ft)</span>}
                </>
              )}
            </p>
            <p className="mt-2">{ft < 0 ? m.belowSea : ft < 20 ? m.nearSea : ''}</p>
          </section>

          <dl className="mt-8 grid gap-x-10 gap-y-5 sm:grid-cols-3">
            <div className="border-t border-border pt-3">
              <dt className="text-sm text-muted">{m.airPressure}</dt>
              <dd className="mt-1 font-display text-2xl">{m.airValue(pctFmt(intl, air! / 100))}</dd>
              <dd className="text-sm text-muted">{m.airNote}</dd>
            </div>
            <div className="border-t border-border pt-3">
              <dt className="text-sm text-muted">{m.boilsAt}</dt>
              <dd className="mt-1 font-display text-2xl">
                {m.feet ? `${boil}°F (${Math.round(((boil! - 32) * 5) / 9)}°C)` : `${int(((212 - ft / 500 - 32) * 5) / 9)} °C`}
              </dd>
              <dd className="text-sm text-muted">{m.boilNote}</dd>
            </div>
            <div className="border-t border-border pt-3">
              <dt className="text-sm text-muted">{m.temperature}</dt>
              <dd className="mt-1 font-display text-2xl">
                {m.cooler(m.feet ? `${Math.max(0, Math.round((ft / 1000) * 3.5))}°F` : `${Math.max(0, Math.round(((ft * 0.3048) / 1000) * 6.5))} °C`)}
              </dd>
              <dd className="text-sm text-muted">{m.coolerNote}</dd>
            </div>
          </dl>

          {land && (
            <section aria-labelledby="around-heading" className="mt-10">
              <h2 id="around-heading" className="text-2xl">
                {m.aroundHeading}
              </h2>
              <p className="mt-1 text-sm text-muted">{m.aroundNote(int(land.count))}</p>
              <dl id="around" className="mt-4 grid gap-x-10 gap-y-5 sm:grid-cols-3">
                <div className="border-t border-border pt-3">
                  <dt className="text-sm text-muted">{m.highest}</dt>
                  <dd className="mt-1 font-display text-2xl tabular-nums">{ftOf(land.highest.m)}</dd>
                  <dd className="text-sm text-muted">{where(land.highest.km, land.highest.direction)}</dd>
                </div>
                <div className="border-t border-border pt-3">
                  <dt className="text-sm text-muted">{m.lowest}</dt>
                  <dd className="mt-1 font-display text-2xl tabular-nums">{ftOf(land.lowest.m)}</dd>
                  <dd className="text-sm text-muted">
                    {where(land.lowest.km, land.lowest.direction)}
                    {land.lowest.m <= 0 ? m.openWater : ''}
                  </dd>
                </div>
                <div className="border-t border-border pt-3">
                  <dt className="text-sm text-muted">{m.higherThan}</dt>
                  <dd className="mt-1 font-display text-2xl tabular-nums">{m.higherValue(pctFmt(intl, land.higherThan))}</dd>
                  <dd className="text-sm text-muted">{land.reliefM < 15 ? m.flat : m.relief(ftOf(land.reliefM))}</dd>
                </div>
              </dl>
              <p className="mt-3 max-w-prose text-sm text-muted">
                {m.aroundUse}
              </p>
            </section>
          )}

          <section aria-labelledby="cmp-heading" className="mt-10">
            <h2 id="cmp-heading" className="text-2xl">
              {m.compareHeading}
            </h2>
            <ul className="mt-3 list-none p-0">
              {[...m.compare.map(([n, h]) => [n, h, false] as const), [m.you(placeName), Math.round(m.feet ? ft : ft * 0.3048), true] as const]
                .sort((a, b) => a[1] - b[1])
                .map(([n, h, you]) => (
                  <li key={n} className={`flex justify-between gap-4 border-t border-border py-2 ${you ? 'font-semibold' : ''}`}>
                    <span>{n}</span>
                    <span className="tabular-nums">
                      {int(h)} {m.feet ? 'ft' : 'm'}
                    </span>
                  </li>
                ))}
            </ul>
          </section>
        </>
      )}

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">{m.aboutHeading}</h2>
        <p className="mt-3">
          {q.data?.source === 'copernicus' ? m.aboutCopernicus : m.aboutUsgs} {m.aboutEstimates}
        </p>
        <p className="mt-3">
          <Rich text={m.seaLevelLink} />
        </p>
        <p className="mt-3 text-sm text-muted">{m.sources}</p>
      </section>
      <LocalFaq locale={locale} heading={m.faqHeading} items={m.faq} />
      <LocaleNote />
    </div>
  );
}
