/**
 * A small miniSEED 2 reader: enough to draw a seismogram from FDSN dataselect responses in the
 * browser. Handles fixed headers in either byte order, blockette 1000, and the encodings real
 * stations send (Steim-1, Steim-2, 16/32-bit integers, 32/64-bit floats).
 */
export interface MseedRecord {
  network: string;
  station: string;
  location: string;
  channel: string;
  /** Time of the first sample, ms since 1970. */
  startMs: number;
  sampleRate: number;
  samples: Int32Array | Float64Array;
}

export interface MseedTrace {
  id: string;
  startMs: number;
  sampleRate: number;
  /** One value per sample; NaN where a gap fell between records. */
  values: Float64Array;
}

const text = (b: Uint8Array, a: number, n: number) => String.fromCharCode(...Array.from(b.subarray(a, a + n))).trim();

function sampleRate(factor: number, mult: number): number {
  let r = factor > 0 ? factor : factor < 0 ? -1 / factor : 0;
  if (mult > 0) r *= mult;
  else if (mult < 0) r /= -mult;
  return r;
}

/** Steim-1 and Steim-2: 64-byte frames of 16 words; word 0 holds 2-bit codes for the other 15. */
function steim(view: DataView, off: number, len: number, n: number, little: boolean, level: 1 | 2): Int32Array {
  const diffs: number[] = [];
  let x0 = 0;
  const frames = Math.floor(len / 64);
  for (let f = 0; f < frames && diffs.length < n + 1; f++) {
    const base = off + f * 64;
    const ctrl = view.getUint32(base, little);
    for (let w = 1; w < 16; w++) {
      const code = (ctrl >>> (30 - 2 * w)) & 3;
      const p = base + w * 4;
      if (f === 0 && w === 1) x0 = view.getInt32(p, little);
      if (f === 0 && (w === 1 || w === 2)) continue; // forward and reverse integration constants
      if (code === 0) continue;
      if (code === 1) {
        for (let k = 0; k < 4; k++) diffs.push(view.getInt8(p + k));
        continue;
      }
      const word = view.getUint32(p, little);
      if (level === 1) {
        if (code === 2) diffs.push(view.getInt16(p, little), view.getInt16(p + 2, little));
        else diffs.push(view.getInt32(p, little));
        continue;
      }
      const dnib = word >>> 30;
      const unpack = (count: number, bits: number) => {
        for (let k = count - 1; k >= 0; k--) {
          const v = (word >>> (k * bits)) & ((1 << bits) - 1);
          diffs.push(v & (1 << (bits - 1)) ? v - (1 << bits) : v);
        }
      };
      if (code === 2) {
        if (dnib === 1) unpack(1, 30);
        else if (dnib === 2) unpack(2, 15);
        else if (dnib === 3) unpack(3, 10);
      } else if (dnib === 0) unpack(5, 6);
      else if (dnib === 1) unpack(6, 5);
      else if (dnib === 2) unpack(7, 4);
    }
  }
  const out = new Int32Array(n);
  if (n === 0) return out;
  out[0] = x0;
  // The first difference links to the previous record, so the series starts from x0.
  for (let i = 1; i < n && i < diffs.length; i++) out[i] = out[i - 1]! + diffs[i]!;
  return out;
}

export function parseMseed(buf: ArrayBuffer): MseedRecord[] {
  const bytes = new Uint8Array(buf);
  const view = new DataView(buf);
  const u8 = (i: number) => bytes[i] ?? 0;
  const out: MseedRecord[] = [];
  let pos = 0;
  while (pos + 48 <= bytes.length) {
    // A valid record has a data quality letter at byte 6.
    if (!'DRQM'.includes(String.fromCharCode(u8(pos + 6)))) break;
    let little = false;
    const yBig = view.getUint16(pos + 20, false);
    if (yBig < 1900 || yBig > 2100) little = true;
    const year = view.getUint16(pos + 20, little);
    const day = view.getUint16(pos + 22, little);
    const hour = u8(pos + 24), minute = u8(pos + 25), second = u8(pos + 26);
    const frac = view.getUint16(pos + 28, little);
    const n = view.getUint16(pos + 30, little);
    const rate = sampleRate(view.getInt16(pos + 32, little), view.getInt16(pos + 34, little));
    const dataOff = view.getUint16(pos + 44, little);
    let next = view.getUint16(pos + 46, little);
    let encoding = -1;
    let dataLittle = little;
    let recLen = 512;
    let corr = view.getInt32(pos + 40, little); // time correction, 0.0001 s
    const activity = u8(pos + 36);
    if (activity & 2) corr = 0; // already applied
    while (next >= 48 && next + 8 <= 4096 && pos + next + 8 <= bytes.length) {
      const type = view.getUint16(pos + next, little);
      if (type === 1000) {
        encoding = u8(pos + next + 4);
        dataLittle = u8(pos + next + 5) === 0;
        recLen = 2 ** u8(pos + next + 6);
      }
      const nn = view.getUint16(pos + next + 2, little);
      if (nn === 0 || nn <= next) break;
      next = nn;
    }
    if (recLen < 128 || recLen > 65536) break;
    const startMs = Date.UTC(year, 0, 1, hour, minute, second) + (day - 1) * 86_400_000 + (frac + corr) / 10;
    const dLen = recLen - dataOff;
    let samples: Int32Array | Float64Array = new Int32Array(0);
    const at = pos + dataOff;
    if (pos + recLen <= bytes.length && n > 0) {
      if (encoding === 10) samples = steim(view, at, dLen, n, dataLittle, 1);
      else if (encoding === 11) samples = steim(view, at, dLen, n, dataLittle, 2);
      else if (encoding === 1) samples = Int32Array.from({ length: n }, (_, i) => view.getInt16(at + i * 2, dataLittle));
      else if (encoding === 3) samples = Int32Array.from({ length: n }, (_, i) => view.getInt32(at + i * 4, dataLittle));
      else if (encoding === 4) samples = Float64Array.from({ length: n }, (_, i) => view.getFloat32(at + i * 4, dataLittle));
      else if (encoding === 5) samples = Float64Array.from({ length: n }, (_, i) => view.getFloat64(at + i * 8, dataLittle));
    }
    if (samples.length && rate > 0)
      out.push({
        network: text(bytes, pos + 18, 2),
        station: text(bytes, pos + 8, 5),
        location: text(bytes, pos + 13, 2),
        channel: text(bytes, pos + 15, 3),
        startMs,
        sampleRate: rate,
        samples,
      });
    pos += recLen;
  }
  return out;
}

/** Joins the records of the first channel into one evenly spaced series, with NaN for gaps. */
export function mergeMseed(records: MseedRecord[]): MseedTrace | null {
  if (records.length === 0) return null;
  const id = (r: MseedRecord) => `${r.network}.${r.station}.${r.location}.${r.channel}`;
  const first = id(records[0]!);
  const rs = records.filter((r) => id(r) === first).sort((a, b) => a.startMs - b.startMs);
  const rate = rs[0]!.sampleRate;
  const startMs = rs[0]!.startMs;
  const last = rs[rs.length - 1]!;
  const total = Math.round(((last.startMs - startMs) / 1000) * rate) + last.samples.length;
  if (total <= 0 || total > 2_000_000) return null;
  const values = new Float64Array(total).fill(NaN);
  for (const r of rs) {
    const at = Math.round(((r.startMs - startMs) / 1000) * rate);
    for (let i = 0; i < r.samples.length && at + i < total; i++) values[at + i] = r.samples[i]!;
  }
  return { id: first, startMs, sampleRate: rate, values };
}

/** Removes the mean (ignoring gaps) so the trace sits on a centre line. */
export function demean(values: Float64Array): Float64Array {
  let s = 0, c = 0;
  for (const v of values) if (!Number.isNaN(v)) { s += v; c++; }
  const m = c ? s / c : 0;
  return values.map((v) => (Number.isNaN(v) ? NaN : v - m));
}
