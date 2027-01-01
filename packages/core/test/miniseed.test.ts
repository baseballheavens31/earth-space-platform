import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { mergeMseed, parseMseed } from '../src/miniseed';

const dir = new URL('./fixtures/mseed/', import.meta.url);
const expected = JSON.parse(readFileSync(new URL('expected.json', dir), 'utf8'));
const load = (f: string) => {
  const b = readFileSync(new URL(f, dir));
  return b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength);
};

describe('miniSEED reader (files written by ObsPy)', () => {
  for (const f of ['steim1_be', 'steim1_le', 'steim2_be', 'steim2_le', 'int32_be', 'int32_le']) {
    it(`decodes ${f}`, () => {
      const recs = parseMseed(load(`${f}.mseed`));
      expect(recs[0]).toMatchObject({ network: 'IU', station: 'HRV', location: '00', channel: 'LHZ', sampleRate: 1 });
      expect(recs[0]?.startMs).toBe(Date.parse('2026-12-20T20:00:00Z'));
      const t = mergeMseed(recs)!;
      expect(t.values.length).toBe(expected.n);
      expect(Array.from(t.values.slice(0, 5))).toEqual(expected.first);
      expect(Array.from(t.values.slice(-5))).toEqual(expected.last);
      expect(t.values.reduce((a, b) => a + b, 0)).toBe(expected.sum);
      expect(Math.max(...t.values)).toBe(expected.max);
    });
  }
  it('stops cleanly on an empty or junk body', () => {
    expect(parseMseed(new ArrayBuffer(0))).toEqual([]);
    expect(parseMseed(new TextEncoder().encode('Error 404: not found'.padEnd(600, ' ')).buffer)).toEqual([]);
  });
});
