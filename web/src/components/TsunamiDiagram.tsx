/**
 * How a tsunami changes on its way to the coast: low and fast over the deep ocean, slowing and piling up in
 * shallow water. Speeds follow the shallow-water rule (speed = square root of gravity × depth). Drawn from
 * first principles for this site; the text beside each stage carries the facts for screen readers.
 */
export function TsunamiDiagram() {
  const stages = [
    { x: 80, depth: '4,000 m deep', speed: 'about 700 km/h', height: 'under 1 m high' },
    { x: 330, depth: '200 m deep', speed: 'about 160 km/h', height: 'a few metres' },
    { x: 540, depth: 'at the shore', speed: '30–50 km/h', height: 'can be 10 m or more' },
  ];
  return (
    <figure className="mt-6">
      <svg viewBox="0 0 680 220" className="w-full" role="img" aria-labelledby="tsu-title tsu-desc">
        <title id="tsu-title">How a tsunami grows as it reaches the coast</title>
        <desc id="tsu-desc">
          Over the deep ocean, about 4,000 metres deep, a tsunami travels at about 700 km/h but is under a metre high. Over 200 metres of
          water it slows to about 160 km/h and grows to a few metres. At the shore it slows to 30 to 50 km/h and can rise 10 metres or more.
        </desc>
        {/* sea floor rising to the coast */}
        <path d="M0 210 L380 200 Q520 170 600 120 L680 70 L680 220 L0 220 Z" fill="var(--color-surface-2)" stroke="var(--color-border)" />
        {/* sea surface with the wave growing */}
        <path
          d="M0 80 L40 80 Q80 74 120 80 L280 80 Q330 64 380 80 L470 80 Q530 30 575 70 Q590 88 600 120"
          fill="none"
          stroke="var(--color-accent)"
          strokeWidth={3}
          strokeLinecap="round"
        />
        <path
          d="M0 80 L40 80 Q80 74 120 80 L280 80 Q330 64 380 80 L470 80 Q530 30 575 70 Q590 88 600 120 L380 200 L0 210 Z"
          fill="var(--color-accent)"
          opacity={0.12}
        />
        {/* direction arrow */}
        <path d="M20 40 H140" stroke="currentColor" strokeWidth={1.5} markerEnd="url(#tsu-arrow)" opacity={0.7} />
        <defs>
          <marker id="tsu-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
            <path d="M0 0 L10 5 L0 10 Z" fill="currentColor" />
          </marker>
        </defs>
        <text x={20} y={32} fontSize={12} fill="currentColor" opacity={0.75}>
          Towards the coast
        </text>
        {stages.map((st) => (
          <g key={st.x} fontSize={12} fill="currentColor">
            <text x={st.x} y={130} fontWeight={600}>
              {st.speed}
            </text>
            <text x={st.x} y={146} opacity={0.75}>
              {st.height}
            </text>
            <text x={st.x} y={162} opacity={0.6}>
              {st.depth}
            </text>
          </g>
        ))}
      </svg>
      <figcaption className="mt-2 text-sm text-muted">
        Not to scale. A tsunami's speed depends only on water depth, so it slows near land and its energy piles up into a much taller wave.
      </figcaption>
    </figure>
  );
}
