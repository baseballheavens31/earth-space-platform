import { useI18n } from '../i18n/useLocale';
import { TSUNAMI_MESSAGES } from '../i18n/messages/tsunamis';

/**
 * How a tsunami changes on its way to the coast: low and fast over the deep ocean, slowing and piling up in
 * shallow water. Speeds follow the shallow-water rule (speed = square root of gravity × depth). Drawn from
 * first principles for this site; the text beside each stage carries the facts for screen readers.
 */
export function TsunamiDiagram() {
  const m = TSUNAMI_MESSAGES[useI18n().locale];
  const stages = [80, 330, 540].map((x, i) => ({ x, ...m.stages[i]! }));
  return (
    <figure className="mt-6">
      <svg viewBox="0 0 680 220" className="w-full" role="img" aria-labelledby="tsu-title tsu-desc">
        <title id="tsu-title">{m.diagramTitle}</title>
        <desc id="tsu-desc">{m.diagramDesc}</desc>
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
          {m.towards}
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
      <figcaption className="mt-2 text-sm text-muted">{m.diagramCaption}</figcaption>
    </figure>
  );
}
