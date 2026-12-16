import { magnitudeClass } from '@esi/core';
import { formatMag } from '../lib/format';

const STYLE: Record<string, string> = {
  micro: 'bg-surface-2 border-border',
  minor: 'bg-surface-2 border-border',
  light: 'bg-[#12385a] border-[#3f86c4] light:bg-[#dcebf8] light:border-[#2f6fa8]',
  moderate: 'bg-[#4a3a0e] border-[#d9a53a] light:bg-[#fbecc4] light:border-[#a87412]',
  strong: 'bg-[#5a1f17] border-[#e8806f] light:bg-[#fbdcd5] light:border-[#c2331c]',
  major: 'bg-[#6b1d14] border-[#ff9a8a] font-extrabold light:bg-[#f7c6bb] light:border-[#9e2410]',
  great: 'bg-[#6b1d14] border-[#ff9a8a] font-extrabold light:bg-[#f7c6bb] light:border-[#9e2410]',
};

/**
 * Magnitude chip. The number is the information; colour is only reinforcement,
 * and the class name is available to screen readers and on hover.
 */
export function MagnitudeBadge({ magnitude, large = false }: { magnitude: number | null; large?: boolean }) {
  if (magnitude === null) {
    return (
      <span
        className="inline-flex min-w-[3.25rem] items-center justify-center rounded-lg border border-border bg-surface-2 px-2 py-1 text-sm text-muted"
        title="No magnitude reported"
      >
        M —<span className="sr-only"> not reported</span>
      </span>
    );
  }
  const cls = magnitudeClass(magnitude);
  return (
    <span
      className={`inline-flex items-center justify-center rounded-lg border font-semibold tabular-nums ${STYLE[cls.id] ?? ''} ${
        large ? 'min-w-[4.5rem] px-3 py-2 text-2xl' : 'min-w-[3.25rem] px-2 py-1 text-sm'
      }`}
      title={`${cls.label} (${cls.rangeLabel})`}
    >
      <span aria-hidden="true">M</span>
      {formatMag(magnitude)}
      <span className="sr-only"> magnitude, {cls.label} class</span>
    </span>
  );
}
