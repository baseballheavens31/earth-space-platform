import { useCallback, useEffect, useMemo, useState } from 'react';
import { inNwsCoverage } from '@esi/core';
import { PageHeader } from '../components/PageHeader';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { LoadingBlock } from '../components/States';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { usePolled } from '../hooks/usePolled';
import { callRpc } from '../lib/cache';
import { cToF, meanAnnualExtremeMin, plantsFor, ZONE_TABLE, zoneFromF, zoneNumber } from '../lib/hardinessZones';
import { loadSeries } from './FrostDatesGlobalPage';
import type { Locale } from '../i18n/locales';
import { LocaleNote } from '../i18n/LocaleNote';
import { useI18n } from '../i18n/useLocale';
import { HARDINESS_MESSAGES, type HardinessMessages } from '../i18n/messages/hardiness';
import { HOME, LocalError, LocalFaq, SiteLink, useSiteLink } from '../i18n/batches/t05Ui';

const toC = (f: number) => Math.round(((f - 32) * 5) / 9);
/** A °F value as the page shows it: °F in English, °C elsewhere. */
const tempIn = (l: Locale, f: number) => (l === 'en' ? `${f}°F` : `${new Intl.NumberFormat(l).format(toC(f))} °C`);

function ZoneScale({ zone, m, locale }: { zone: string; m: HardinessMessages; locale: Locale }) {
  const en = locale === 'en';
  const nf = new Intl.NumberFormat(locale === 'en' ? 'en-US' : locale);
  return (
    <div className="mt-5">
      <ol className="flex list-none gap-px p-0" aria-label={m.scaleLabel(zone)}>
        {ZONE_TABLE.map((z) => (
          <li
            key={z.zone}
            className={`h-6 flex-1 ${z.zone === zone ? 'ring-2 ring-[#0a1020] ring-offset-1' : ''}`}
            style={{ background: ZONE_COLORS[String(zoneNumber(z.zone))] ?? '#888' }}
            title={en ? m.scaleItem(z.zone, String(z.loF), String(z.hiF), false) : m.scaleItem(z.zone, nf.format(toC(z.loF)), `${nf.format(toC(z.hiF))} °C`, false)}
          >
            <span className="sr-only">
              {en ? m.scaleItem(z.zone, String(z.loF), String(z.hiF), z.zone === zone) : m.scaleItem(z.zone, nf.format(toC(z.loF)), `${nf.format(toC(z.hiF))} °C`, z.zone === zone)}
            </span>
          </li>
        ))}
      </ol>
      <div className="mt-1 flex justify-between text-xs text-muted" aria-hidden="true">
        <span>1a · {en ? '−60°F' : tempIn(locale, -60).replace('-', '−')}</span>
        <span>7a · {en ? '0°F' : tempIn(locale, 0).replace('-', '−')}</span>
        <span>13b · {tempIn(locale, 70)}</span>
      </div>
    </div>
  );
}

function PlantList({ zone, m }: { zone: string; m: HardinessMessages }) {
  const p = plantsFor(zone);
  const name = (x: { name: string }) => m.plants[x.name] ?? x.name;
  return (
    <section aria-labelledby="plants-heading" className="mt-10 max-w-4xl">
      <h2 id="plants-heading" className="text-2xl">
        {m.plantsHeading(zoneNumber(zone))}
      </h2>
      <p className="mt-1 text-sm text-muted">{m.plantsNote}</p>
      <div className="mt-4 grid gap-6 sm:grid-cols-3">
        <div>
          <h3 className="font-medium">{m.thrives}</h3>
          <ul className="mt-2 list-none space-y-1 p-0 text-sm" id="plants-good">
            {p.good.map((x) => (
              <li key={x.name}>
                {name(x)} <span className="text-muted">{m.goodLine(m.kinds[x.kind], x.min, x.max)}</span>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="font-medium">{m.tooCold}</h3>
          <ul className="mt-2 list-none space-y-1 p-0 text-sm" id="plants-cold">
            {p.tooCold.length === 0 && <li className="text-muted">{m.none}</li>}
            {p.tooCold.map((x) => (
              <li key={x.name}>
                {name(x)} <span className="text-muted">{m.coldLine(x.min)}</span>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="font-medium">{m.tooWarm}</h3>
          <ul className="mt-2 list-none space-y-1 p-0 text-sm" id="plants-warm">
            {p.tooWarm.length === 0 && <li className="text-muted">{m.none}</li>}
            {p.tooWarm.map((x) => (
              <li key={x.name}>
                {name(x)} <span className="text-muted">{m.warmLine(x.max)}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <p className="mt-3 text-sm text-muted">{m.mildNote}</p>
    </section>
  );
}

type Zone = { zip: string; zone: string; trange: string; km?: number };
const ZONE_COLORS: Record<string, string> = {
  '1': '#d6d6ff',
  '2': '#a8a8ff',
  '3': '#c97ef0',
  '4': '#7a6ff0',
  '5': '#4fa3e8',
  '6': '#43c9b0',
  '7': '#68c25a',
  '8': '#c8d84a',
  '9': '#f2c94c',
  '10': '#f2994a',
  '11': '#eb5757',
  '12': '#d63a5a',
  '13': '#b02a5e',
};
const zoneNum = (z: string) => z.replace(/[ab]$/, '');
const celsius = (r: string) =>
  r
    .split(' to ')
    .map((n) => Math.round(((Number(n) - 32) * 5) / 9))
    .join(' to ');

export default function HardinessZonePage() {
  const { locale } = useI18n();
  const m = HARDINESS_MESSAGES[locale];
  const en = locale === 'en';
  const link = useSiteLink();
  usePageTitle(m.metaTitle);
  const nf = new Intl.NumberFormat(en ? 'en-US' : locale);
  /** The RPC's "0 to 5" (°F) range in the page's words and units. */
  const rangeText = (r: string) => {
    if (en) return `${r}°F (${celsius(r)}°C)`;
    const [lo, hi] = r.split(' to ').map(Number) as [number, number];
    return `${m.range(nf.format(toC(lo)), nf.format(toC(hi)), '°C')} (${m.range(nf.format(lo), nf.format(hi), '°F')})`;
  };
  const nowMs = useNow(60 * 60_000);
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const { place, setPlace } = usePlace();
  const [zipInput, setZipInput] = useState('');
  const [zip, setZip] = useState<string | null>(null);
  const covered = inNwsCoverage(place.lat, place.lon);
  const q = usePolled(
    useCallback(
      async (signal: AbortSignal) => {
        if (zip) return (await callRpc<Zone[]>('hardiness_for_zip', { p_zip: zip }, signal))[0] ?? null;
        if (!covered) return null;
        return (await callRpc<Zone[]>('hardiness_at', { p_lat: place.lat, p_lon: place.lon }, signal))[0] ?? null;
      },
      [zip, place.lat, place.lon, covered],
    ),
    7 * 86_400_000,
    'hardiness zone',
    `${zip ?? ''}|${place.lat},${place.lon}`,
  );
  const z = q.data;
  const [est, setEst] = useState<{ zone: string; f: number; years: number } | null | 'loading' | 'error'>(null);
  useEffect(() => {
    if (zip || covered) {
      setEst(null);
      return;
    }
    let live = true;
    setEst('loading');
    loadSeries(place.lat, place.lon)
      .then((sr) => {
        const m = meanAnnualExtremeMin(sr.dates, sr.tmin);
        if (live) setEst(m ? { zone: zoneFromF(cToF(m.c)), f: cToF(m.c), years: m.years } : 'error');
      })
      .catch(() => live && setEst('error'));
    return () => {
      live = false;
    };
  }, [zip, covered, place.lat, place.lon]);

  return (
    <div>
      <PageHeader
        crumbs={[HOME[locale], ...(link('/climate').note ? [] : [{ label: m.crumbClimate, to: link('/climate').to }]), { label: m.crumb }]}
        title={m.title}
        lede={m.lede}
      />
      <PlacePicker
        place={place}
        setPlace={(p) => {
          setZip(null);
          setPlace(p);
        }}
        now={now}
      />
      <form
        className="mt-4 flex flex-wrap items-end gap-3"
        onSubmit={(e) => {
          e.preventDefault();
          const v = zipInput.trim();
          if (/^\d{5}$/.test(v)) setZip(v);
        }}
      >
        <label className="flex flex-col text-sm">
          <span className="text-muted">{m.zipLabel}</span>
          <input
            value={zipInput}
            onChange={(e) => setZipInput(e.target.value)}
            inputMode="numeric"
            pattern="\d{5}"
            maxLength={5}
            className="mt-1 w-32 rounded-lg border border-border bg-transparent px-3 py-2"
          />
        </label>
        <button type="submit" className="rounded-lg border border-border px-4 py-2 hover:border-accent">
          {m.lookUp}
        </button>
      </form>

      {!zip && !covered && (
        <>
          <p className="mt-8 max-w-3xl text-muted">{m.outsideUs(place.name)}</p>
          {est === 'loading' && <LoadingBlock label={m.estLoading} />}
          {est === 'error' && <p className="mt-4 text-muted">{m.estError}</p>}
          {est && typeof est === 'object' && (
            <>
              <section
                aria-labelledby="est-heading"
                className="mt-6 border-l-8 bg-surface px-5 py-5"
                style={{ borderColor: ZONE_COLORS[String(zoneNumber(est.zone))] ?? '#888888' }}
              >
                <h2 id="est-heading" className="text-sm font-medium text-muted">
                  {m.estHeading(place.name, est.years)}
                </h2>
                <p className="mt-1 font-display text-5xl">{m.zone(est.zone)}</p>
                <p className="mt-2 text-lg">
                  {m.estColdest(
                    en
                      ? `${Math.round(est.f)}°F (${Math.round(((est.f - 32) * 5) / 9)}°C)`
                      : `${nf.format(Math.round(((est.f - 32) * 5) / 9))} °C (${nf.format(Math.round(est.f))} °F)`,
                  )}
                </p>
                <p className="mt-2 max-w-prose text-sm">{m.estNote}</p>
                <ZoneScale zone={est.zone} m={m} locale={locale} />
              </section>
              <PlantList zone={est.zone} m={m} />
            </>
          )}
        </>
      )}
      {q.loading && !q.data && (zip || covered) && <LoadingBlock label={m.loading} />}
      {q.error && !q.data && <LocalError locale={locale} title={m.unavailable} message={q.error.message} onRetry={q.refresh} />}
      {!q.loading && !q.error && q.data === null && (zip || covered) && <p className="mt-8 text-muted">{zip ? m.noZip(zip) : m.noArea}</p>}

      {z && (
        <section
          aria-labelledby="zone-heading"
          className="mt-8 border-l-8 bg-surface px-5 py-5"
          style={{ borderColor: ZONE_COLORS[zoneNum(z.zone)] ?? '#888888' }}
        >
          <h2 id="zone-heading" className="text-sm font-medium text-muted">
            {zip ? m.zipHeading(z.zip) : m.placeZipHeading(place.name, z.zip)}
          </h2>
          <p className="mt-1 font-display text-5xl">{m.zone(z.zone)}</p>
          <p className="mt-2 text-lg">{m.coldest(rangeText(z.trange))}</p>
          <p className="mt-2 max-w-prose">{m.survive(zoneNum(z.zone), z.zone.endsWith('a') ? 'a' : z.zone.endsWith('b') ? 'b' : null)}</p>
          <ZoneScale zone={z.zone} m={m} locale={locale} />
        </section>
      )}
      {z && <PlantList zone={z.zone} m={m} />}

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">{m.meansHeading}</h2>
        <p className="mt-3">{m.means[0]}</p>
        <p className="mt-3">
          {m.means[1][0]}
          <SiteLink en="/frost-dates">{m.means[1][1]}</SiteLink>
          {m.means[1][2]}
        </p>
        <p className="mt-3 text-sm text-muted">{m.means[2]}</p>
      </section>
      <LocalFaq locale={locale} items={m.faq} />
      <LocaleNote />
    </div>
  );
}
