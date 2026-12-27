import { useEffect, useState } from 'react';
import { PageHeader } from '../components/PageHeader';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { ErrorState, LoadingBlock } from '../components/States';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { NRI_BASE } from '../lib/config';
import { NRI_FIELDS, parseTract, type Rating, type TractRisk } from '../lib/hazardRisk';
import { LocaleNote } from '../i18n/LocaleNote';
import { useI18n } from '../i18n/useLocale';
import { HAZARD_RISK_MESSAGES } from '../i18n/messages/hazardRisk';

/** Same five-step ramp FEMA uses, darker text for contrast. */
const RATING_STYLE: Partial<Record<Rating, string>> = {
  veryHigh: 'bg-[#c7362b] text-white',
  relHigh: 'bg-[#f29a76] text-[#4a1206]',
  relModerate: 'bg-[#fbe3a6] text-[#5c4100]',
  relLow: 'bg-[#cfe3f2] text-[#123c5c]',
  veryLow: 'bg-[#e6edf2] text-[#2c3e4c]',
};

type State = { kind: 'loading' } | { kind: 'error' } | { kind: 'outside' } | { kind: 'ok'; tract: TractRisk };

export default function HazardRiskPage() {
  const { locale, f } = useI18n();
  const m = HAZARD_RISK_MESSAGES[locale];
  usePageTitle(m.metaTitle);
  const now = new Date(useNow(60_000));
  const { place, setPlace } = usePlace();
  const [state, setState] = useState<State>({ kind: 'loading' });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const ctl = new AbortController();
    setState({ kind: 'loading' });
    fetch(
      `${NRI_BASE}/National_Risk_Index_Census_Tracts/FeatureServer/0/query?geometry=${place.lon.toFixed(5)},${place.lat.toFixed(5)}&geometryType=esriGeometryPoint&inSR=4326&spatialRel=esriSpatialRelIntersects&outFields=${NRI_FIELDS}&returnGeometry=false&f=json`,
      { signal: ctl.signal },
    )
      .then(async (r) => {
        if (!r.ok) throw new Error(String(r.status));
        const j = (await r.json()) as { error?: unknown; features?: { attributes: Record<string, unknown> }[] };
        if (j.error || !Array.isArray(j.features)) throw new Error('bad response');
        const tract = parseTract(j.features[0]?.attributes);
        setState(tract ? { kind: 'ok', tract } : { kind: 'outside' });
      })
      .catch((e) => {
        if ((e as Error).name !== 'AbortError') setState({ kind: 'error' });
      });
    return () => ctl.abort();
  }, [place.lat, place.lon, attempt]);

  const pct = (score: number | null) => (score == null ? '' : f.pct(Math.min(score, 99.5) / 100));
  const t = state.kind === 'ok' ? state.tract : null;
  const overallRated = t && RATING_STYLE[t.overall.rating] && t.overall.score != null;

  return (
    <article>
      <PageHeader
        crumbs={[{ label: m.home, to: locale === 'en' ? '/' : `/${locale}` }, { label: m.crumb }]}
        title={m.title}
        lede={m.lede}
      />
      <PlacePicker place={place} setPlace={setPlace} now={now} />

      {state.kind === 'loading' && <LoadingBlock label={m.loading} />}
      {state.kind === 'error' && <ErrorState title={m.unavailable} message={m.retry} onRetry={() => setAttempt((a) => a + 1)} />}
      {state.kind === 'outside' && <p className="mt-8 max-w-prose">{m.outside}</p>}
      {t && (
        <>
          <section aria-labelledby="overall" className="mt-8 max-w-prose">
            <h2 id="overall" className="text-xl">
              {m.overallHeading}
            </h2>
            <p className="mt-2 font-display text-2xl">
              {overallRated ? m.overall(m.ratings[t.overall.rating], pct(t.overall.score)) : m.overallNone}
            </p>
            <p className="mt-2 text-sm text-muted">{m.where(t.tract, t.county, t.state)}</p>
          </section>

          {t.rated.length > 0 && (
            <section aria-labelledby="rated" className="mt-10">
              <h2 id="rated" className="text-xl">
                {m.ratedHeading}
              </h2>
              <div className="mt-3 overflow-x-auto" tabIndex={0} aria-labelledby="rated">
                <table className="min-w-[30rem] text-left">
                  <thead>
                    <tr className="text-sm text-muted">
                      <th scope="col" className="py-2 pr-4 font-normal">
                        {m.hazardCol}
                      </th>
                      <th scope="col" className="py-2 pr-4 font-normal">
                        {m.ratingCol}
                      </th>
                      <th scope="col" className="py-2 font-normal">
                        {m.scoreCol}
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {t.rated.map((r) => (
                      <tr key={r.hazard} className="border-t border-border">
                        <th scope="row" className="py-2 pr-4 font-medium">
                          {m.hazards[r.hazard]}
                        </th>
                        <td className="py-2 pr-4">
                          <span className={`inline-block rounded-md px-2 py-0.5 text-sm ${RATING_STYLE[r.rating]}`}>
                            {m.ratings[r.rating]}
                          </span>
                        </td>
                        <td className="py-2">
                          <span className="flex items-center gap-3">
                            <span aria-hidden="true" className="block h-2 w-28 shrink-0 rounded-full bg-surface-2">
                              <span className="block h-2 rounded-full bg-text/70" style={{ width: `${Math.max(2, r.score ?? 0)}%` }} />
                            </span>
                            <span className="text-sm">{m.percentile(pct(r.score))}</span>
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {t.unrated.length > 0 && (
            <section aria-labelledby="unrated" className="mt-10 max-w-prose">
              <h2 id="unrated" className="text-xl">
                {m.unratedHeading}
              </h2>
              <p className="mt-2">
                {t.unrated
                  .map((r) => `${m.hazards[r.hazard]} (${locale === 'de' ? m.ratings[r.rating] : m.ratings[r.rating].toLowerCase()})`)
                  .join(', ')}
                .
              </p>
              <p className="mt-2 text-sm text-muted">{m.unratedText}</p>
            </section>
          )}
        </>
      )}

      <section aria-labelledby="about" className="mt-12 max-w-prose">
        <h2 id="about" className="text-xl">
          {m.aboutHeading}
        </h2>
        <p className="mt-3">{m.about}</p>
        <p className="mt-3">{m.notWarning}</p>
        <p className="mt-3 text-sm text-muted">{m.credit(locale === 'en' && t ? t.version : '')}</p>
      </section>
      <LocaleNote />
    </article>
  );
}
