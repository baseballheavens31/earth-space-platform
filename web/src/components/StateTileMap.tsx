/**
 * A tile map of the US: one equal square per state, laid out roughly where the state is. Equal tiles keep small
 * states readable. Each tile is a button, so the map is usable with a keyboard and screen reader; the table on
 * the page has the same figures.
 */
export const STATE_TILES: Record<string, [number, number]> = {
  AK: [0, 0], ME: [0, 11],
  VT: [1, 10], NH: [1, 11],
  WA: [2, 1], ID: [2, 2], MT: [2, 3], ND: [2, 4], MN: [2, 5], IL: [2, 6], WI: [2, 7], MI: [2, 8], NY: [2, 9], RI: [2, 10], MA: [2, 11],
  OR: [3, 1], NV: [3, 2], WY: [3, 3], SD: [3, 4], IA: [3, 5], IN: [3, 6], OH: [3, 7], PA: [3, 8], NJ: [3, 9], CT: [3, 10],
  CA: [4, 1], UT: [4, 2], CO: [4, 3], NE: [4, 4], MO: [4, 5], KY: [4, 6], WV: [4, 7], VA: [4, 8], MD: [4, 9], DE: [4, 10],
  AZ: [5, 2], NM: [5, 3], KS: [5, 4], AR: [5, 5], TN: [5, 6], NC: [5, 7], SC: [5, 8], DC: [5, 9],
  OK: [6, 4], LA: [6, 5], MS: [6, 6], AL: [6, 7], GA: [6, 8],
  HI: [7, 0], TX: [7, 4], FL: [7, 9], PR: [7, 11],
};

export interface StateTile {
  code: string;
  name: string;
  /** Fill colour. */
  color: string;
  /** Whether the label should be light (on a dark fill). */
  darkFill: boolean;
  /** Short text inside the tile, e.g. "34%". */
  value: string;
  /** Full description for assistive technology. */
  label: string;
}

export function StateTileMap({ tiles, onSelect, selected }: { tiles: StateTile[]; onSelect?: (code: string) => void; selected?: string }) {
  const byCode = new Map(tiles.map((t) => [t.code, t]));
  return (
    <div className="grid max-w-3xl grid-cols-12 gap-1" role="group" aria-label="Map of states: choose one to show it in the table">
      {Object.entries(STATE_TILES).map(([code, [row, col]]) => {
        const t = byCode.get(code);
        if (!t) return null;
        return (
          <button
            key={code}
            type="button"
            onClick={() => onSelect?.(code)}
            aria-pressed={selected === code}
            className={`flex aspect-square flex-col items-center justify-center rounded-sm border text-[0.6rem] leading-tight sm:text-xs ${
              selected === code ? 'border-text ring-2 ring-text' : 'border-border'
            } ${t.darkFill ? 'text-white' : 'text-[#111827]'}`}
            style={{ gridRow: row + 1, gridColumn: col + 1, background: t.color }}
          >
            <span className="font-semibold">{code}</span>
            <span className="tabular-nums">{t.value}</span>
            <span className="sr-only">{t.label}</span>
          </button>
        );
      })}
    </div>
  );
}
