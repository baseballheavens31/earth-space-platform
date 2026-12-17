import { ExternalLink } from 'lucide-react';
import { cToF, msToKt, msToMph, mToFt, seaState, type BuoyObs } from '@esi/core';
import { compassPoint } from '@esi/core/sky';

const ago = (iso: string, nowMs: number) => {
  const m = Math.max(0, Math.round((nowMs - Date.parse(iso)) / 60_000));
  return m < 60 ? `${m} min ago` : `${Math.floor(m / 60)} h ${m % 60} min ago`;
};
const distance = (km: number) => `${Math.round(km * 0.621371)} mi (${Math.round(km)} km)`;

/** One line per reading a buoy actually reported; missing readings are not shown as zero. */
export function buoyReadings(b: BuoyObs): string[] {
  const out: string[] = [];
  if (b.waveM !== null)
    out.push(
      `Waves ${mToFt(b.waveM).toFixed(1)} ft (${b.waveM.toFixed(1)} m), ${seaState(b.waveM)}${b.wavePeriodS !== null ? `, every ${Math.round(b.wavePeriodS)} s` : ''}`,
    );
  if (b.windMs !== null)
    out.push(
      `Wind ${Math.round(msToMph(b.windMs))} mph (${Math.round(msToKt(b.windMs))} kt)${b.windDir !== null ? ` from the ${compassPoint(b.windDir)}` : ''}${
        b.gustMs !== null ? `, gusts ${Math.round(msToMph(b.gustMs))} mph` : ''
      }`,
    );
  if (b.waterC !== null) out.push(`Water ${Math.round(cToF(b.waterC))}°F (${b.waterC.toFixed(1)}°C)`);
  if (b.airC !== null) out.push(`Air ${Math.round(cToF(b.airC))}°F (${b.airC.toFixed(1)}°C)`);
  if (b.pressureHpa !== null) out.push(`Pressure ${b.pressureHpa.toFixed(1)} hPa`);
  return out;
}

export function BuoyList({ buoys, nowMs }: { buoys: (BuoyObs & { distanceKm?: number })[]; nowMs: number }) {
  return (
    <ul className="mt-3 list-none space-y-4 p-0">
      {buoys.map((b) => (
        <li key={b.id} className="border-t border-border pt-3">
          <p className="font-medium">
            <a
              href={`https://www.ndbc.noaa.gov/station_page.php?station=${encodeURIComponent(b.id)}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1"
            >
              Station {b.id.toUpperCase()} <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="sr-only">(NOAA station page, opens in a new tab)</span>
            </a>
            <span className="ml-2 text-sm font-normal text-muted">
              {b.distanceKm !== undefined ? `${distance(b.distanceKm)} away, ` : ''}
              {ago(b.time, nowMs)}
            </span>
          </p>
          <ul className="mt-1 list-none p-0 text-sm">
            {buoyReadings(b).map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </li>
      ))}
    </ul>
  );
}
