import { useState } from 'react';
import { SWPC_IMAGES_BASE } from '../lib/config';

/**
 * The latest image of the Sun in extreme ultraviolet light from the SUVI imager on NOAA's GOES weather
 * satellite. The address always serves the newest picture; a quarter-hour stamp lets the browser fetch a new
 * one at most every 15 minutes. Shows nothing if the image can't be loaded.
 */
export function SunImage({ nowMs, className = '' }: { nowMs: number; className?: string }) {
  const [state, setState] = useState<'loading' | 'ok' | 'failed'>('loading');
  if (state === 'failed') return null;
  const stamp = Math.floor(nowMs / (15 * 60_000));
  return (
    <figure className={className}>
      <div className="relative aspect-square overflow-hidden rounded-full bg-black shadow-[0_0_70px_-15px_rgba(255,170,60,0.55)]">
        <img
          src={`${SWPC_IMAGES_BASE}/animations/suvi/primary/195/latest.png?t=${stamp}`}
          alt="The Sun in extreme ultraviolet light: bright active regions and dark coronal holes on the solar disc, from NOAA's GOES SUVI imager."
          width={640}
          height={640}
          loading="lazy"
          decoding="async"
          onLoad={() => setState('ok')}
          onError={() => setState('failed')}
          className={`h-full w-full scale-[1.06] object-cover transition-opacity duration-700 motion-reduce:transition-none ${state === 'ok' ? 'opacity-100' : 'opacity-0'}`}
        />
      </div>
      <figcaption className="mt-3 text-sm text-muted">
        The Sun right now in extreme ultraviolet light (19.5 nm). Bright patches are active regions, where flares start; dark patches are
        coronal holes, which send fast solar wind towards Earth. Image: NOAA GOES SUVI.
      </figcaption>
    </figure>
  );
}
