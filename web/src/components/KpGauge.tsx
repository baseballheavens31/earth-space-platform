import { kpThirds } from '../lib/spaceWeather';

/** Semicircle gauge for the planetary Kp index, 0 to 9, coloured by NOAA's storm levels (G1 starts at Kp 5). */
export function KpGauge({ kp, size = 132 }: { kp: number; size?: number }) {
  const r = 50;
  const arc = (a0: number, a1: number) => {
    const p = (k: number) => {
      const a = Math.PI * (1 - k / 9);
      return `${60 + r * Math.cos(a)},${60 - r * Math.sin(a)}`;
    };
    return `M${p(a0)} A${r},${r} 0 0 1 ${p(a1)}`;
  };
  const bands: [number, number, string][] = [
    [0, 4, '#3ba55c'],
    [4, 5, '#c9b22b'],
    [5, 6, '#f5a623'],
    [6, 7, '#f07b1d'],
    [7, 8, '#e0412b'],
    [8, 9, '#9b1c4f'],
  ];
  const a = Math.PI * (1 - Math.min(9, Math.max(0, kp)) / 9);
  return (
    <svg viewBox="0 0 120 68" width={size} height={(size * 68) / 120} role="img" aria-label={`Kp ${kpThirds(kp)} on a scale of 0 to 9`}>
      {bands.map(([a0, a1, c]) => (
        <path key={a0} d={arc(a0, a1)} stroke={c} strokeWidth={10} fill="none" />
      ))}
      <line
        x1={60}
        y1={60}
        x2={60 + 42 * Math.cos(a)}
        y2={60 - 42 * Math.sin(a)}
        stroke="currentColor"
        strokeWidth={3}
        strokeLinecap="round"
      />
      <circle cx={60} cy={60} r={4} fill="currentColor" />
      <text x={6} y={67} fontSize={8} fill="currentColor" opacity={0.7}>
        0
      </text>
      <text x={110} y={67} fontSize={8} fill="currentColor" opacity={0.7}>
        9
      </text>
    </svg>
  );
}
