import { useMemo } from 'react';
import { showerViewing, upcomingShowerPeaks } from '@esi/core/meteors';
import type { Place } from '../lib/places';

const fmtNight = (d: Date, tz: string | null) =>
  new Intl.DateTimeFormat('en-US', { timeZone: tz ?? undefined, weekday: 'short', month: 'long', day: 'numeric', year: 'numeric' }).format(
    d,
  );
const fmtTime = (d: Date, tz: string | null) =>
  new Intl.DateTimeFormat('en-US', {
    timeZone: tz ?? undefined,
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(d);
const monthDay = (md: string) =>
  new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', month: 'short', day: 'numeric' }).format(new Date(`2001-${md}T12:00:00Z`));
const MOON = { little: 'little moonlight', some: 'some moonlight', strong: 'bright moonlight' } as const;

export function MeteorShowers({ place, now }: { place: Place; now: Date }) {
  const day = now.toISOString().slice(0, 10);
  const rows = useMemo(
    () => upcomingShowerPeaks(new Date(`${day}T00:00:00Z`)).map((p) => ({ p, v: showerViewing(p, place.lat, place.lon) })),
    [day, place.lat, place.lon],
  );
  const tz = place.tz;
  return (
    <>
      <p className="mt-2 max-w-3xl text-muted">
        The ten major yearly showers, soonest first. Rates are the most you could hope for under a truly dark sky with the shower's radiant
        at its highest; from towns and cities expect far fewer. No equipment needed: lie back and look at a wide patch of sky.
      </p>
      <ol className="mt-6 list-none space-y-5 p-0">
        {rows.map(({ p, v }) => (
          <li key={p.shower.code} className="grid gap-1 border-t border-border pt-4 sm:grid-cols-[15rem_minmax(0,1fr)] sm:gap-6">
            <div>
              <h3 className="font-display text-xl">{p.shower.name}</h3>
              <p className="text-sm text-muted">Peak {fmtNight(p.peak, tz)}</p>
            </div>
            <div>
              {v.maxRadiantAltitude <= 0 ? (
                <p className="text-muted">Not visible from {place.name}: the radiant never rises here.</p>
              ) : !v.best ? (
                <p className="text-muted">
                  Hard to see from {place.name} at the peak: the sky does not get fully dark while the radiant is up.
                </p>
              ) : (
                <p>
                  Best around {fmtTime(v.best.time, tz)}, with the radiant {Math.round(v.best.radiantAltitude)}° up: up to about{' '}
                  <strong>{v.darkSkyRate} meteors an hour</strong> in a dark sky.
                  {v.maxRadiantAltitude < 30 && ' The radiant stays low here, so rates are reduced.'}
                </p>
              )}
              <p className="mt-1 text-sm text-muted">
                {Math.round(p.moonFraction * 100)}% Moon at peak ({MOON[p.moonInterference]}
                {v.best ? (v.best.moonUp ? ', up at the best time' : ', set at the best time') : ''}). Active{' '}
                {monthDay(p.shower.activity[0])} to {monthDay(p.shower.activity[1])}. {p.shower.speedKms} km/s; debris from{' '}
                {p.shower.parent}.
              </p>
            </div>
          </li>
        ))}
      </ol>
      <p className="mt-6 max-w-3xl text-sm text-muted">
        Shower peaks, radiants and rates from the{' '}
        <a href="https://www.imo.net/resources/calendar/" target="_blank" rel="noreferrer">
          International Meteor Organization's Meteor Shower Calendar
        </a>
        ; peak dates, moonlight and radiant heights for your place are calculated in your browser. Peaks can be a day early or late, and
        some years bring outbursts or quieter returns.
      </p>
    </>
  );
}
