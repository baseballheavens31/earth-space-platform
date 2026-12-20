import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { scoreNight, type SeriesValue } from '@esi/core';
import { nightSky, type NightSky } from '@esi/core/nights';
import { PageHeader } from '../components/PageHeader';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { useNow } from '../hooks/useNow';
import { useNwsWeather } from '../hooks/useNwsWeather';
import { usePageTitle } from '../hooks/usePageTitle';
import { startOfLocalDay } from '../lib/places';

const meanCloud = (s: SeriesValue[], a: Date, b: Date): number | null => {
  const vals: number[] = [];
  for (let t = a.getTime(); t < b.getTime(); t += 30 * 60_000) {
    const v = s.find((x) => t >= x.start && t < x.end)?.value;
    if (v !== undefined) vals.push(v);
  }
  return vals.length >= 2 ? vals.reduce((p, c) => p + c, 0) / vals.length : null;
};
const LABEL_COLOR = { Excellent: '#2e7d32', Good: '#5b8c2a', Fair: '#c58a00', Poor: '#8a94a6' } as const;

export default function StargazingPage() {
  usePageTitle('Stargazing forecast');
  const nowMs = useNow(30 * 60_000);
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const { place, setPlace } = usePlace();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const wx = useNwsWeather(place.lat, place.lon);

  const nights = useMemo(() => {
    if (!mounted) return null;
    const today = startOfLocalDay(now, place.tz);
    return Array.from({ length: 7 }, (_, i) => nightSky(place.lat, place.lon, new Date(today.getTime() + (i * 24 + 12) * 3_600_000)));
  }, [mounted, now, place.lat, place.lon, place.tz]);

  const scored = useMemo(
    () =>
      nights?.map((n: NightSky) => {
        const cloud = n.darkStart && n.darkEnd && wx.data ? meanCloud(wx.data.skyCover, n.darkStart, n.darkEnd) : null;
        return { n, cloud, ...scoreNight(cloud, n.moonLit, n.moonUpShare) };
      }) ?? null,
    [nights, wx.data],
  );
  const best = scored?.filter((s) => s.n.darkHours > 0).reduce<(typeof scored)[number] | null>((a, b) => (!a || b.score > a.score ? b : a), null);
  const fmt = (d: Date, o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('en-US', { timeZone: place.tz ?? undefined, ...o }).format(d);
  const anyCloud = scored?.some((s) => s.cloud !== null);

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Sky', to: '/sky' }, { label: 'Stargazing' }]}
        title="Stargazing forecast"
        lede="The best night this week to see the stars from your place, from the cloud forecast, the Moon’s brightness and how long it is truly dark."
      />
      <PlacePicker place={place} setPlace={setPlace} now={now} />

      {!scored ? (
        <p className="mt-8 text-muted">Working out the nights…</p>
      ) : (
        <>
          {best && (
            <section aria-labelledby="best-heading" className="mt-8 border-l-4 border-trace bg-surface px-5 py-5">
              <h2 id="best-heading" className="text-sm font-medium text-muted">
                Best night this week
              </h2>
              <p className="mt-1 font-display text-3xl">
                {fmt(best.n.noon, { weekday: 'long', month: 'short', day: 'numeric' })}: {best.label} ({best.score}/100)
              </p>
              <p className="mt-2">
                Dark from {fmt(best.n.darkStart!, { hour: 'numeric', minute: '2-digit' })} to {fmt(best.n.darkEnd!, { hour: 'numeric', minute: '2-digit' })}
                {best.cloud !== null ? `, about ${Math.round(best.cloud)}% cloud` : ''}, Moon {Math.round(best.n.moonLit * 100)}% lit
                {best.n.moonUpShare > 0.05 ? ` and up for ${Math.round(best.n.moonUpShare * 100)}% of the dark hours` : ' and below the horizon'}.
              </p>
            </section>
          )}
          {!anyCloud && (
            <p className="mt-4 max-w-3xl text-muted">
              {wx.loading ? 'Loading the cloud forecast…' : `No cloud forecast for ${place.name} (the National Weather Service covers the US), so the scores use darkness and moonlight only. Check your local cloud forecast too.`}
            </p>
          )}

          <section aria-labelledby="week-heading" className="mt-12">
            <h2 id="week-heading" className="text-3xl">
              The next 7 nights
            </h2>
            <ul className="mt-5 list-none p-0">
              {scored.map((s) => (
                <li key={s.n.noon.toISOString()} className="grid grid-cols-[7rem_1fr] items-center gap-4 border-t border-border py-3 sm:grid-cols-[9rem_6rem_1fr]">
                  <span className="font-medium">{fmt(s.n.noon, { weekday: 'short', month: 'short', day: 'numeric' })}</span>
                  <span className="inline-flex items-center gap-2 font-display text-xl">
                    {s.n.darkHours > 0 && <span className="h-3 w-3 shrink-0 rounded-full" style={{ background: LABEL_COLOR[s.label] }} aria-hidden="true" />}
                    {s.n.darkHours === 0 ? '—' : `${s.label}`}
                  </span>
                  <span className="col-span-2 text-sm text-muted sm:col-span-1">
                    {s.n.darkHours === 0
                      ? 'No full darkness (the Sun stays within 18° of the horizon).'
                      : `${s.score}/100 · ${s.n.darkHours.toFixed(1)} h dark · ${s.cloud !== null ? `${Math.round(s.cloud)}% cloud` : 'cloud unknown'} · Moon ${Math.round(s.n.moonLit * 100)}% lit, up ${Math.round(s.n.moonUpShare * 100)}% of the dark`}
                  </span>
                </li>
              ))}
            </ul>
            <p className="mt-3 max-w-3xl text-sm text-muted">
              Score out of 100: the share of clear sky, reduced by moonlight (a full Moon up all night takes off 70%, because it hides all but the
              brightest stars; the Moon and planets are still worth a look). “Dark” means the Sun is more than 18° below the horizon, when the faintest stars show. City lights matter too: get as far from them as you can.
            </p>
          </section>
          <p className="mt-6 text-sm text-muted">
            What to look for: <Link to="/sky">planets tonight</Link>, <Link to="/sky-chart">the star chart</Link>, <Link to="/meteor-showers">meteor showers</Link>, <Link to="/satellites">the space station</Link>.
          </p>
        </>
      )}
    </div>
  );
}
