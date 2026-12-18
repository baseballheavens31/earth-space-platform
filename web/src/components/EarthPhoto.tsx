import { useCallback, useState } from 'react';
import { epicFacing, epicRegion, fetchEpic, lonFromUtcOffset } from '@esi/core';
import { usePolled } from '../hooks/usePolled';
import { EPIC_BASE } from '../lib/config';

const fmt = (iso: string) =>
  new Intl.DateTimeFormat('en-US', {
    month: 'long',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    timeZone: 'UTC',
    timeZoneName: 'short',
  }).format(new Date(iso));

/**
 * The latest whole-Earth photo from NASA's EPIC camera, choosing the one that shows the viewer's side of the
 * planet (from `lon`, or the device's time zone). Takes its space up front so nothing jumps when it loads;
 * if NASA can't be reached it shows nothing at all.
 */
export default function EarthPhoto({ lon, className = '' }: { lon?: number; className?: string }) {
  const q = usePolled(
    useCallback((s: AbortSignal) => fetchEpic(s, EPIC_BASE), []),
    3 * 60 * 60_000,
    'the NASA Earth photo',
  );
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  const facing = lon ?? lonFromUtcOffset(-new Date().getTimezoneOffset());
  const img = q.data ? epicFacing(q.data, facing) : null;
  if ((!q.loading && !img) || failed) return null;
  return (
    <figure className={className}>
      <div className="relative aspect-square overflow-hidden rounded-full bg-[#03060d] shadow-[0_0_80px_-20px_rgba(90,209,230,0.45)]">
        {img && (
          <>
            <img
              src={img.thumbUrl}
              alt=""
              aria-hidden="true"
              className="absolute inset-0 h-full w-full scale-[1.08] object-cover blur-md"
            />
            <img
              src={img.imageUrl}
              alt={`Photograph of the whole sunlit Earth from about 1.5 million kilometres, taken by NASA's EPIC camera on ${fmt(img.taken)}, centred over ${epicRegion(img.centreLon)}.`}
              width={1024}
              height={1024}
              decoding="async"
              onLoad={() => setLoaded(true)}
              onError={() => setFailed(true)}
              className={`absolute inset-0 h-full w-full scale-[1.08] object-cover transition-opacity duration-700 motion-reduce:transition-none ${loaded ? 'opacity-100' : 'opacity-0'}`}
            />
          </>
        )}
      </div>
      {img && (
        <figcaption className="mt-3 text-center text-sm text-muted">
          Earth on {fmt(img.taken)}, from 1.5 million km away. Photo: NASA EPIC camera on NOAA's DSCOVR spacecraft.
        </figcaption>
      )}
    </figure>
  );
}
