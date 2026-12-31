/**
 * A helicorder (the "drum" view seismic networks post): a long recording cut into rows of equal length,
 * all drawn at one common scale so a busy hour stands out against quiet ones.
 */
export interface HeliRow {
  startMs: number;
  /** Per bucket, the lowest and highest motion, scaled to -1..1 (clipped); NaN where there is no data. */
  lo: number[];
  hi: number[];
}

/** The value below which `q` of the absolute values fall (NaNs ignored); 0 if there are none. */
export function absQuantile(values: ArrayLike<number>, q: number): number {
  const a: number[] = [];
  for (let i = 0; i < values.length; i++) {
    const v = values[i]!;
    if (!Number.isNaN(v)) a.push(Math.abs(v));
  }
  if (!a.length) return 0;
  a.sort((x, y) => x - y);
  return a[Math.min(a.length - 1, Math.floor(a.length * q))]!;
}

/**
 * Cut demeaned `values` (sampled at `sampleRate` per second from `startMs`) into rows of `rowMs`, from
 * `fromMs` to `toMs`, each row reduced to `buckets` min/max pairs. The scale is shared by every row: a
 * row-scale `gain` times the 99.5th percentile of the whole record, so rare spikes are clipped.
 */
export function helicorderRows(
  values: ArrayLike<number>,
  startMs: number,
  sampleRate: number,
  fromMs: number,
  toMs: number,
  rowMs: number,
  buckets: number,
  gain = 3,
): HeliRow[] {
  const peak = absQuantile(values, 0.995) * gain || 1;
  const clip = (x: number) => Math.max(-1, Math.min(1, x / peak));
  const rows: HeliRow[] = [];
  const perBucketMs = rowMs / buckets;
  for (let r0 = fromMs; r0 < toMs; r0 += rowMs) {
    const lo: number[] = [];
    const hi: number[] = [];
    for (let b = 0; b < buckets; b++) {
      const t0 = r0 + b * perBucketMs;
      const i0 = Math.max(0, Math.ceil(((t0 - startMs) / 1000) * sampleRate));
      const i1 = Math.min(values.length, Math.ceil(((t0 + perBucketMs - startMs) / 1000) * sampleRate));
      let mn = Infinity;
      let mx = -Infinity;
      for (let i = i0; i < i1; i++) {
        const v = values[i]!;
        if (Number.isNaN(v)) continue;
        if (v < mn) mn = v;
        if (v > mx) mx = v;
      }
      if (mn === Infinity) {
        lo.push(NaN);
        hi.push(NaN);
      } else {
        lo.push(clip(mn));
        hi.push(clip(mx));
      }
    }
    rows.push({ startMs: r0, lo, hi });
  }
  return rows;
}
