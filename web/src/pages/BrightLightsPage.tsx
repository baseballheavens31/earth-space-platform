import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { PageHeader } from '../components/PageHeader';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { brightLights, DIRECTIONS, inDirection, skyLight, STAR_INFO, type Direction, type LightId } from '../lib/brightLights';
import { constellations } from '../lib/constellations';
import { conName, conPath } from '../i18n/constellationLocale';
import { LocaleNote } from '../i18n/LocaleNote';
import { BRIGHT_LIGHTS_MESSAGES } from '../i18n/messages/brightLights';
import { useI18n } from '../i18n/useLocale';

const HOURS = [0, 1, 2, 3];

export default function BrightLightsPage() {
  const { locale, f } = useI18n();
  const m = BRIGHT_LIGHTS_MESSAGES[locale];
  usePageTitle(m.metaTitle);
  const nowMs = useNow(60_000);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const { place, setPlace } = usePlace();
  const [hours, setHours] = useState(0);
  const [dir, setDir] = useState<Direction | 'any'>('any');
  const at = useMemo(() => new Date(nowMs + hours * 3_600_000), [nowMs, hours]);
  const sky = useMemo(() => (mounted ? brightLights(place.lat, place.lon, at) : null), [mounted, place.lat, place.lon, at]);
  const byAbbr = useMemo(() => new Map(constellations().map((c) => [c.abbr, c])), []);

  const shown = sky ? sky.lights.filter((l) => dir === 'any' || inDirection(l.azimuthDeg, dir)) : [];
  const nameOf = (id: LightId) => (id in m.names ? m.names[id as keyof typeof m.names] : id);
  const dirOf = (az: number) => m.directions[DIRECTIONS[Math.round((((az % 360) + 360) % 360) / 45) % 8]!];
  const signed = (n: number) => (n < 0 ? `−${f.num(Math.abs(n), 1)}` : f.num(n, 1));

  return (
    <article>
      <PageHeader
        crumbs={[{ label: m.home, to: locale === 'en' ? '/' : `/${locale}` }, { label: m.crumb }]}
        title={m.title}
        lede={m.lede}
      />
      <PlacePicker place={place} setPlace={setPlace} now={new Date(nowMs)} />

      <div className="mt-6 flex flex-wrap items-end gap-6">
        <label className="flex flex-col gap-1 text-sm">
          {m.whenLabel}
          <select
            value={hours}
            onChange={(e) => setHours(Number(e.target.value))}
            className="rounded-lg border border-border bg-surface px-3 py-2 text-base"
          >
            {HOURS.map((h) => (
              <option key={h} value={h}>
                {m.whenOptions(h)}
              </option>
            ))}
          </select>
        </label>
        <fieldset>
          <legend className="text-sm">{m.directionLabel}</legend>
          <div className="mt-1 flex flex-wrap gap-1.5">
            {(['any', ...DIRECTIONS] as const).map((d) => (
              <button
                key={d}
                type="button"
                aria-pressed={dir === d}
                onClick={() => setDir(d)}
                className={`rounded-full border px-3 py-1.5 text-sm ${dir === d ? 'border-accent bg-accent text-on-accent' : 'border-border hover:border-accent'}`}
              >
                {d === 'any' ? m.anyDirection : m.directions[d]}
              </button>
            ))}
          </div>
        </fieldset>
      </div>

      {!sky && <p className="mt-8 text-muted">{m.working}</p>}
      {sky && (
        <section aria-labelledby="lights" className="mt-8">
          <p className="max-w-prose">{m.sky[skyLight(sky.sunAltitudeDeg)]}</p>
          <h2 id="lights" className="mt-4 text-xl" aria-live="polite">
            {m.listHeading(shown.length)}
          </h2>
          {shown.length === 0 && <p className="mt-3 max-w-prose">{m.nothingThere}</p>}
          <ol id="light-list" className="mt-3 divide-y divide-border border-y border-border">
            {shown.map((l) => {
              const info = STAR_INFO[l.id];
              const con = info ? byAbbr.get(info[0]) : undefined;
              const tip = l.id in m.tips ? m.tips[l.id as keyof typeof m.tips] : null;
              return (
                <li key={l.id} className="py-3">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                    <h3 className="font-display text-lg">{nameOf(l.id)}</h3>
                    <span className="text-sm">
                      {l.altitudeDeg >= 80 ? m.overhead : m.where(dirOf(l.azimuthDeg), `${f.int(Math.round(l.altitudeDeg))}°`)}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-muted">
                    {l.kind === 'moon' && m.kinds.moon}
                    {l.kind === 'planet' && m.kinds.planet}
                    {l.kind === 'star' && info && con && (
                      <>
                        {m.kinds.star(m.colours[info[1]])} <Link to={conPath(con.slug, locale)}>{conName(con, locale)}</Link>
                      </>
                    )}
                    {', '}
                    {m.brightness(signed(Math.round(l.magnitude * 10) / 10))}
                  </p>
                  {tip && <p className="mt-1 max-w-prose">{tip}</p>}
                </li>
              );
            })}
          </ol>
        </section>
      )}

      <section aria-labelledby="notlisted" className="mt-12 max-w-prose">
        <h2 id="notlisted" className="text-xl">
          {m.notListedHeading}
        </h2>
        <ul className="mt-3 list-disc space-y-2 pl-5">
          {m.notListed.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
        <p className="mt-3">
          <Link to="/iss-tracker">{m.satellitesLink}</Link>
        </p>
      </section>
      <section aria-labelledby="how" className="mt-10 max-w-prose">
        <h2 id="how" className="text-xl">
          {m.howHeading}
        </h2>
        <p className="mt-3">{m.how}</p>
        <p className="mt-3 text-sm text-muted">{m.credit}</p>
      </section>
      <LocaleNote />
    </article>
  );
}
