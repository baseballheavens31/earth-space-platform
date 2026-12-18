import { useCallback, useState } from 'react';
import { fetchSpeciesPhoto } from '@esi/core';
import { usePolled } from '../hooks/usePolled';
import { GBIF_BASE } from '../lib/config';

/**
 * A photo of a species from a record near the place, only if the photo itself is CC0 or CC BY 4.0, with the
 * photographer credited and linked to the record. Reserves no space and shows nothing when there is no photo.
 */
export function SpeciesPhoto({ speciesKey, name, lat, lon }: { speciesKey: string; name: string; lat: number; lon: number }) {
  const q = usePolled(
    useCallback(
      (s: AbortSignal) => fetchSpeciesPhoto(speciesKey, lat, lon, new Date(), { signal: s, base: GBIF_BASE }),
      [speciesKey, lat, lon],
    ),
    24 * 60 * 60_000,
    'a species photo',
    `${speciesKey},${lat},${lon}`,
  );
  const [failed, setFailed] = useState(false);
  const p = q.data;
  if (!p || failed) return null;
  return (
    <figure className="mt-3 overflow-hidden rounded-xl border border-border bg-surface-2">
      <img
        src={p.src}
        alt={`Photo of ${name}`}
        loading="lazy"
        decoding="async"
        onError={() => setFailed(true)}
        className="aspect-[4/3] w-full object-cover"
      />
      <figcaption className="px-3 py-2 text-xs text-muted">
        {name}, recorded nearby. Photo: {p.credit} ({p.licence}),{' '}
        <a href={p.recordUrl} target="_blank" rel="noreferrer">
          record on GBIF
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
        .
      </figcaption>
    </figure>
  );
}
