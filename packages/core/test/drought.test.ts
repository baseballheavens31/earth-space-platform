import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parseDrought, worstLevel, yearEarlier } from '../src/providers/drought';

const body = JSON.parse(readFileSync(resolve(__dirname, 'recorded/usdm-drought-compact.json'), 'utf8'));

describe('US Drought Monitor (recorded database copy)', () => {
  const d = parseDrought(body);
  it('reads the US series oldest first', () => {
    expect(d.us).toHaveLength(8);
    expect(d.us.at(-1)).toEqual({ date: '2026-12-08', d0: 45.94, d1: 28.5, d2: 13.28, d3: 5.69, d4: 1.44 });
  });
  it('finds the week a year earlier', () => {
    expect(yearEarlier(d.us)).toBeNull(); // 2025-12-09 is not in the trimmed sample
    expect(yearEarlier([...d.us.slice(0, 1), { date: '2025-12-09', d0: 1, d1: 1, d2: 1, d3: 0, d4: 0 }, ...d.us.slice(2)])?.date).toBe(
      '2025-12-09',
    );
  });
  it('gives every state its latest week and the week four weeks earlier, worst first', () => {
    expect(d.states.map((s) => s.state)).toEqual(['TX', 'PR', 'NY', 'CA', 'AK']);
    const tx = d.states[0]!;
    expect(tx).toMatchObject({
      name: 'Texas',
      latest: { date: '2026-12-08', d1: 35.78, d4: 1.78 },
      earlier: { date: '2026-11-10', d1: 54.01 },
    });
  });
  it('names the worst level covering at least 1% of the area', () => {
    const s = Object.fromEntries(d.states.map((x) => [x.state, worstLevel(x.latest)?.code ?? null]));
    expect(s).toEqual({ TX: 'D4', PR: 'D2', NY: 'D1', CA: 'D1', AK: 'D0' });
    expect(worstLevel({ date: '2026-12-08', d0: 0.5, d1: 0, d2: 0, d3: 0, d4: 0 })).toBeNull();
  });
  it('skips bad rows and rejects bad bodies', () => {
    const x = parseDrought({ us: [['2026-12-08', 'Total', 1, 2, 3, 4, 'x']], states: [['2026-12-08', 'ZZ', 1, 1, 1, 1, 1]] });
    expect(x).toEqual({ us: [], states: [] });
    expect(() => parseDrought({})).toThrow();
  });
});
