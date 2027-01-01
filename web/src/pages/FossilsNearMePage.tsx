import { useCallback, useMemo } from 'react';
import { ProviderError } from '@esi/core';
import { PageHeader } from '../components/PageHeader';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { LoadingBlock } from '../components/States';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { usePolled } from '../hooks/usePolled';
import { ageText, parseFossils, tally } from '../lib/batch6';
import { LOCALES } from '../i18n/locales';
import { LocaleNote } from '../i18n/LocaleNote';
import { useI18n } from '../i18n/useLocale';
import { FOSSIL_MESSAGES, type FossilMessages, type PeriodName } from '../i18n/messages/fossils';
import { LocalError, LocalFaq, Rich } from '../i18n/batches/t04-shared';
import { PBDB_BASE } from '../lib/config';
import { countByPeriod } from '../lib/deepTime';

const PAD = 0.5; // degrees: about 35 miles north–south

async function loadFossils(lat: number, lon: number, signal: AbortSignal) {
  const p = new URLSearchParams({
    lngmin: (lon - PAD).toFixed(3),
    lngmax: (lon + PAD).toFixed(3),
    latmin: (lat - PAD).toFixed(3),
    latmax: (lat + PAD).toFixed(3),
    show: 'class,coords',
    limit: '2000',
  });
  let r: Response;
  try {
    r = await fetch(`${PBDB_BASE}/occs/list.json?${p.toString()}`, { signal });
  } catch (e) {
    if ((e as Error).name === 'AbortError') throw e;
    throw new ProviderError('network', 'Could not reach the Paleobiology Database.');
  }
  if (!r.ok) throw new ProviderError('http', `The Paleobiology Database responded with an error (HTTP ${r.status}).`, r.status);
  return parseFossils(await r.json(), lat, lon);
}


/** "Late Cretaceous", "Pleistocene" and the like in the page's language; stage names the list does not know stay as given. */
function intervalName(name: string, t: FossilMessages): string {
  const base = (b: string): string | null => t.periods[b as PeriodName]?.name ?? (t.epochs as Record<string, string>)[b] ?? null;
  const m = /^(Early|Middle|Late) (.+)$/.exec(name);
  if (m) {
    const b = base(m[2]!);
    return b ? t.part(m[1] as 'Early' | 'Middle' | 'Late', b) : name;
  }
  return base(name) ?? name;
}

export default function FossilsNearMePage() {
  const { locale, f } = useI18n();
  const t = FOSSIL_MESSAGES[locale];
  const en = locale === 'en';
  usePageTitle(en ? 'Fossils found near me' : t.metaTitle);
  const age = (ma: number | null) =>
    en
      ? ageText(ma)
      : ma === null
        ? t.age.unknown
        : ma >= 1000
          ? t.age.billion(f.num(ma / 1000, 1))
          : ma >= 1
            ? t.age.million(f.int(Math.round(ma)))
            : t.age.years(f.int(Math.round(ma * 1e6)));
  const interval = (name: string | null) => (en || !name ? name : intervalName(name, t));
  const nowMs = useNow(24 * 3_600_000);
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const { place, setPlace } = usePlace();
  const q = usePolled(useCallback((s: AbortSignal) => loadFossils(place.lat, place.lon, s), [place.lat, place.lon]), 24 * 3_600_000, 'fossil records', `${place.lat},${place.lon}`);
  const fossils = q.data ?? [];
  const groups = tally(fossils, (f) => f.phylum).slice(0, 8);
  const ages = tally(fossils, (f) => f.interval).slice(0, 6);
  const nearest = [...fossils].sort((a, b) => a.km - b.km).filter((f, i, arr) => arr.findIndex((x) => x.taxon === f.taxon) === i).slice(0, 12);
  const periods = countByPeriod(fossils);
  const maxPeriod = Math.max(1, ...periods.map((p) => p.n));
  const oldest = fossils.reduce<(typeof fossils)[number] | null>((a, f) => (f.earlyMa !== null && (!a || f.earlyMa > (a.earlyMa ?? 0)) ? f : a), null);

  return (
    <div>
      <PageHeader
        crumbs={
          en
            ? [{ label: t.home, to: '/' }, { label: t.crumbParent, to: '/rocks-under-me' }, { label: t.crumb }]
            : [{ label: t.home, to: LOCALES[locale].prefix }, { label: t.crumb }]
        }
        title={t.title}
        lede={t.lede}
      />
      <PlacePicker place={place} setPlace={setPlace} now={now} />

      {q.loading && !q.data && <LoadingBlock label={t.loading} />}
      {q.error && !q.data && <LocalError locale={locale} title={t.unavailable} message={q.error.message} onRetry={q.refresh} />}
      {q.data && fossils.length === 0 && <p className="mt-6 max-w-prose border-l-4 border-border bg-surface px-5 py-4">{t.none(place.name)}</p>}

      {fossils.length > 0 && (
        <>
          <section aria-labelledby="sum-heading" className="mt-8 border-l-4 border-trace bg-surface px-5 py-5">
            <h2 id="sum-heading" className="text-2xl">
              {t.sumHeading(f.int(fossils.length), fossils.length >= 2000)}
            </h2>
            {oldest && <p className="mt-2">{t.oldest(oldest.taxon, age(oldest.earlyMa), interval(oldest.interval))}</p>}
          </section>

          <div className="mt-10 grid gap-8 md:grid-cols-2">
            <section aria-labelledby="groups-heading">
              <h2 id="groups-heading" className="text-2xl">{t.groupsHeading}</h2>
              <ul className="mt-3 list-none p-0">
                {groups.map(([g, n]) => (
                  <li key={g} className="flex justify-between gap-3 border-t border-border py-2">
                    <span>{t.plain[g] ?? g}</span>
                    <span className="tabular-nums text-muted">{f.int(n)}</span>
                  </li>
                ))}
              </ul>
            </section>
            <section aria-labelledby="ages-heading">
              <h2 id="ages-heading" className="text-2xl">{t.agesHeading}</h2>
              <ul className="mt-3 list-none p-0">
                {ages.map(([g, n]) => (
                  <li key={g} className="flex justify-between gap-3 border-t border-border py-2">
                    <span>{interval(g)}</span>
                    <span className="tabular-nums text-muted">{f.int(n)}</span>
                  </li>
                ))}
              </ul>
            </section>
          </div>

          {periods.length > 0 && (
            <section aria-labelledby="time-heading" className="mt-10">
              <h2 id="time-heading" className="text-2xl">{t.timeHeading}</h2>
              <p className="mt-1 text-sm text-muted">{t.timeNote}</p>
              <ul id="periods" className="mt-3 max-w-3xl list-none p-0">
                {periods.map((p) => (
                  <li key={p.name} className="border-t border-border py-3">
                    <div className="flex items-baseline justify-between gap-3">
                      <span className="font-medium">{t.periods[p.name as PeriodName]?.name ?? p.name}</span>
                      <span className="tabular-nums text-muted">{t.records(p.n, f.int(p.n))}</span>
                    </div>
                    <div className="mt-1 h-2 rounded bg-trace" style={{ width: `${Math.max(2, (p.n / maxPeriod) * 100)}%` }} aria-hidden="true" />
                    <p className="mt-1 text-sm text-muted">{t.periods[p.name as PeriodName]?.life ?? p.life}</p>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section aria-labelledby="near-heading" className="mt-10">
            <h2 id="near-heading" className="text-2xl">{t.nearHeading}</h2>
            <ul className="mt-3 max-w-3xl list-none p-0">
              {nearest.map((x) => (
                <li key={`${x.taxon}-${x.lat}`} className="border-t border-border py-2">
                  <span className="font-medium italic">{x.taxon}</span>
                  <span className="block text-sm text-muted">
                    {[x.cls, interval(x.interval), t.away(x.km)].filter(Boolean).join('; ')}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        </>
      )}

      <section aria-labelledby="rules-heading" className="mt-12 max-w-prose">
        <h2 id="rules-heading" className="text-2xl">
          {t.rulesHeading}
        </h2>
        <ul className="mt-3 list-none p-0">
          {t.rules.map((r) => (
            <li key={r.where} className="border-t border-border py-2">
              <span className="font-medium">{r.where}</span> {r.text}
            </li>
          ))}
        </ul>
        <p className="mt-2 text-sm text-muted">{t.rulesNote}</p>
      </section>

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">{t.aboutHeading}</h2>
        {t.about.map((p) => (
          <p key={p} className="mt-3">
            <Rich text={p} locale={locale} />
          </p>
        ))}
        <p className="mt-3 text-sm text-muted">{t.credit}</p>
      </section>
      <LocalFaq locale={locale} items={t.faq} />
      <LocaleNote />
    </div>
  );
}
