/**
 * The Moon's lit portion drawn from the illuminated fraction. Lit on the right while waxing, as seen
 * from the Northern Hemisphere; `southern` mirrors it, as the Moon looks from south of the equator.
 */
export function MoonDisc({
  fraction,
  waxing,
  southern = false,
  size = 160,
}: {
  fraction: number;
  waxing: boolean;
  southern?: boolean;
  size?: number;
}) {
  const r = 48;
  const k = Math.min(1, Math.max(0, fraction));
  const litRight = waxing !== southern;
  // Terminator ellipse half-width; it bulges into the dark half when more than half is lit.
  const rx = Math.abs(1 - 2 * k) * r;
  const sweepOuter = litRight ? 1 : 0;
  const sweepInner = k > 0.5 ? (litRight ? 1 : 0) : litRight ? 0 : 1;
  const d = `M50,${50 - r} A${r},${r} 0 0 ${sweepOuter} 50,${50 + r} A${rx},${r} 0 0 ${sweepInner} 50,${50 - r} Z`;
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} aria-hidden="true" focusable="false">
      <circle cx="50" cy="50" r={r} fill="#1b2740" stroke="#3a4b6e" strokeWidth="0.6" />
      {k > 0.003 && <path d={d} fill="var(--color-paper)" />}
    </svg>
  );
}
