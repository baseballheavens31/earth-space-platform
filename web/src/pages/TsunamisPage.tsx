import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink } from 'lucide-react';
import { fetchNwsAlertsByEvent, parseTsunamiBulletins, TSUNAMI_EVENTS, type TsunamiBulletin } from '@esi/core';
import { DataFreshness } from '../components/DataFreshness';
import { PageHeader } from '../components/PageHeader';
import { TsunamiDiagram } from '../components/TsunamiDiagram';
import { QuakeCheck, TsunamiCentres, TsunamiRecords } from '../components/TsunamiHistory';
import { ErrorState, LoadingBlock } from '../components/States';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { usePolled } from '../hooks/usePolled';
import { fetchCached } from '../lib/cache';
import { NWS_BASE } from '../lib/config';
import { formatRelative } from '../lib/format';

const fmt = (iso: string) =>
  new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    timeZoneName: 'short',
  }).format(new Date(iso));
const LEVEL_LABEL: Record<TsunamiBulletin['level'], string> = {
  warning: 'Tsunami warning',
  advisory: 'Tsunami advisory',
  watch: 'Tsunami watch',
  threat: 'Tsunami threat message',
  information: 'Information statement',
  cancellation: 'Cancellation',
  other: 'Bulletin',
};

function Bulletin({ b, nowMs }: { b: TsunamiBulletin; nowMs: number }) {
  const urgent =
    (b.level === 'warning' || b.level === 'advisory' || b.level === 'watch' || b.level === 'threat') &&
    nowMs - Date.parse(b.issued) < 24 * 3_600_000;
  return (
    <li className={`border-l-4 bg-surface px-5 py-4 ${urgent ? 'border-[#b3261e]' : 'border-border'}`}>
      <p className="text-sm text-muted">{b.center}</p>
      <h3 className="mt-1 font-display text-2xl">
        {LEVEL_LABEL[b.level]}: {b.region}
      </h3>
      <p className="mt-1">
        {b.magnitude !== null ? `Preliminary earthquake magnitude ${b.magnitude.toFixed(1)}. ` : ''}
        Issued {fmt(b.issued)} ({formatRelative(b.issued, nowMs)}).
      </p>
      {b.note && <p className="mt-1 font-medium">{b.note}</p>}
      {b.bulletinUrl && (
        <p className="mt-2 text-sm">
          <a href={b.bulletinUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 py-1">
            Full bulletin <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="sr-only">(opens in a new tab)</span>
          </a>
        </p>
      )}
    </li>
  );
}

export default function TsunamisPage() {
  usePageTitle('Tsunami warnings and bulletins now');
  const nowMs = useNow(60_000);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const bulletins = usePolled(
    useCallback(async (signal: AbortSignal) => {
      const c = await fetchCached('tsunami-bulletins', signal);
      return { fetchedAt: c.fetchedAt, list: parseTsunamiBulletins(c.body) };
    }, []),
    2 * 60_000,
    'tsunami bulletins',
  );
  const alerts = usePolled(
    useCallback((s: AbortSignal) => fetchNwsAlertsByEvent(TSUNAMI_EVENTS, s, NWS_BASE), []),
    2 * 60_000,
    'US tsunami alerts',
  );

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Tsunamis' }]}
        title="Tsunamis"
        lede="Tsunami warnings in force for US coasts, whether this week\u2019s big earthquakes caused a tsunami, the official warning centre for every coast, and NOAA\u2019s record of recent and deadly tsunamis."
      />
      <div className="max-w-3xl border-l-4 border-[#b3261e] pl-5">
        <p className="font-medium">Natural warnings come first. Don't wait for an official one.</p>
        <p className="mt-1 text-muted">
          At the coast, if you feel strong or long shaking, see the sea pull back unusually far, or hear a loud roar from the ocean, move to
          high ground or inland right away, on foot if you can. Stay away until officials say it is safe: a tsunami is a series of waves,
          and the first is often not the largest. This page can lag official alerts; emergency alerts, sirens, radio and local officials
          come first.
        </p>
      </div>

      <section aria-labelledby="us-heading" className="mt-12">
        <h2 id="us-heading" className="text-3xl">
          In force on US coasts
        </h2>
        {alerts.loading && <LoadingBlock className="mt-4" label="Loading US tsunami alerts…" />}
        {!alerts.data && alerts.error && !alerts.loading && (
          <div className="mt-4">
            <ErrorState title="US alerts are unavailable" message={alerts.error.message} onRetry={alerts.refresh} />
          </div>
        )}
        {alerts.data && mounted && (
          <>
            {alerts.data.length === 0 ? (
              <p className="mt-4 font-display text-2xl leading-snug sm:text-3xl" style={{ fontWeight: 420 }}>
                No tsunami warnings, advisories or watches are in force for US coasts.
              </p>
            ) : (
              <ul className="mt-4 list-none space-y-3 p-0">
                {alerts.data.map((a) => (
                  <li key={a.id} className="border-l-4 border-[#b3261e] bg-surface px-4 py-3">
                    <p className="font-display text-xl">{a.event}</p>
                    <p>{a.area}</p>
                    <p className="text-sm text-muted">
                      {a.sender}
                      {(a.ends ?? a.expires) ? `, until ${fmt((a.ends ?? a.expires)!)}` : ''}.
                    </p>
                  </li>
                ))}
              </ul>
            )}
            <p className="mt-2 text-sm text-muted">From the National Weather Service, checked every 2 minutes while this page is open.</p>
          </>
        )}
      </section>

      <QuakeCheck bulletins={bulletins.data?.list ?? null} nowMs={nowMs} />

      <section aria-labelledby="latest-heading" className="mt-14">
        <h2 id="latest-heading" className="text-3xl">
          Latest bulletins
        </h2>
        {bulletins.loading && <LoadingBlock className="mt-4" label="Loading bulletins…" />}
        {!bulletins.data && bulletins.error && !bulletins.loading && (
          <div className="mt-4">
            <ErrorState title="Bulletins are unavailable" message={bulletins.error.message} onRetry={bulletins.refresh} />
          </div>
        )}
        {bulletins.data && mounted && (
          <>
            <div className="mt-3">
              <DataFreshness
                fetchedAt={bulletins.data.fetchedAt}
                generatedAt={null}
                sourceName="U.S. Tsunami Warning Centers (copied every 5 minutes)" copyStaleAfterMinutes={20}
                refreshing={bulletins.refreshing}
                onRefresh={bulletins.refresh}
              />
            </div>
            <ul className="mt-4 list-none space-y-4 p-0">
              {bulletins.data.list.map((b) => (
                <Bulletin key={`${b.center}-${b.issued}`} b={b} nowMs={nowMs} />
              ))}
            </ul>
            <p className="mt-3 text-sm text-muted">
              The National Tsunami Warning Center (Palmer, Alaska) covers the continental US, Alaska and Canada; the Pacific Tsunami Warning
              Center (Honolulu) covers Hawaii, US Pacific territories, Puerto Rico and the Virgin Islands, and advises other countries. Each
              feed holds its most recent bulletin. See also <Link to="/earthquakes">earthquakes worldwide</Link>.
            </p>
          </>
        )}
      </section>

      <TsunamiCentres />

      <TsunamiRecords />

      <section aria-labelledby="how-heading" className="mt-16">
        <h2 id="how-heading" className="text-3xl">
          Why a small wave at sea becomes a big one at the coast
        </h2>
        <TsunamiDiagram />
      </section>

      <section aria-labelledby="levels-heading" className="mt-16">
        <h2 id="levels-heading" className="text-3xl">
          What the alerts mean
        </h2>
        <dl className="mt-6 grid gap-x-10 gap-y-8 sm:grid-cols-2">
          <div className="border-t border-border pt-4">
            <dt className="font-display text-xl">Warning</dt>
            <dd className="mt-1 text-muted">
              A dangerous tsunami with widespread flooding is expected or possible. Move to high ground or inland now.
            </dd>
          </div>
          <div className="border-t border-border pt-4">
            <dt className="font-display text-xl">Advisory</dt>
            <dd className="mt-1 text-muted">
              Strong currents and waves are expected, dangerous to anyone in or near the water. Get out of the water and away from beaches
              and harbours.
            </dd>
          </div>
          <div className="border-t border-border pt-4">
            <dt className="font-display text-xl">Watch</dt>
            <dd className="mt-1 text-muted">
              A distant earthquake may have caused a tsunami that could reach the area. Stay alert and be ready to act.
            </dd>
          </div>
          <div className="border-t border-border pt-4">
            <dt className="font-display text-xl">Information statement</dt>
            <dd className="mt-1 text-muted">
              An earthquake happened, but there is no tsunami threat, or the threat is for another part of the ocean.
            </dd>
          </div>
        </dl>
      </section>
    </div>
  );
}
