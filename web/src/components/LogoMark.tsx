import { useId } from 'react';
import { LOGO_LAND, LOGO_PULSE } from '../lib/logoPaths';

/**
 * Brand mark: Earth (blue sea, green land) with a fine seismograph pulse across it and a soft atmosphere
 * glow. The pulse is the site's idea in one line: the planet's activity, live.
 */
export function LogoMark({ className = '', thin = false }: { className?: string; thin?: boolean }) {
  const id = useId().replace(/:/g, '');
  const w = thin ? 1.4 : 2.6;
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id={`${id}g`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0.62" stopColor="#5fb0ff" stopOpacity="0.6" />
          <stop offset="1" stopColor="#5fb0ff" stopOpacity="0" />
        </radialGradient>
        <clipPath id={`${id}c`}>
          <circle cx="32" cy="32" r="25" />
        </clipPath>
        <clipPath id={`${id}p`}>
          <circle cx="32" cy="32" r="22" />
        </clipPath>
      </defs>
      <circle cx="32" cy="32" r="27" fill={`url(#${id}g)`} />
      <g transform="translate(32 32) scale(0.88) translate(-32 -32)">
        <g clipPath={`url(#${id}c)`}>
          <circle cx="32" cy="32" r="25" fill="#1d5fbf" />
          <path d={LOGO_LAND} fill="#5fbf7a" />
        </g>
      </g>
      <g clipPath={`url(#${id}p)`}>
        <path d={LOGO_PULSE} fill="none" stroke="#000" strokeOpacity="0.25" strokeWidth={w + 1.3} strokeLinejoin="round" strokeLinecap="round" />
        <path d={LOGO_PULSE} fill="none" stroke="#ffd23f" strokeWidth={w} strokeLinejoin="round" strokeLinecap="round" />
      </g>
    </svg>
  );
}
