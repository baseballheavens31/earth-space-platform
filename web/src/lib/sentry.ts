/** JPL Sentry impact-risk summary, as written by ops.refresh_sentry(). */
export interface SentryEntry {
  des: string;
  name: string;
  ip: number;
  palermo: number;
  torino: number | null;
  diameterKm: number | null;
  firstYear: number | null;
  lastYear: number | null;
  impacts: number;
  lastObs: string | null;
}
export interface SentrySummary {
  count: number;
  torinoAbove0: number;
  over140m: number;
  over1km: number;
  highest: SentryEntry[];
  largest: SentryEntry[];
  soonest: SentryEntry[];
}

const num = (v: unknown) => {
  const n = typeof v === 'string' ? Number(v) : v;
  return typeof n === 'number' && Number.isFinite(n) ? n : null;
};

function entry(raw: unknown): SentryEntry | null {
  const r = raw as Record<string, unknown>;
  if (!r || typeof r.des !== 'string') return null;
  const [a, b] = String(r.rng ?? '')
    .split('-')
    .map((s) => num(s));
  const fullname = typeof r.fullname === 'string' ? r.fullname.trim() : r.des;
  return {
    des: r.des,
    name: fullname.replace(/^\((.*)\)$/, '$1'),
    ip: num(r.ip) ?? 0,
    palermo: num(r.ps) ?? -99,
    torino: num(r.ts),
    diameterKm: num(r.d),
    firstYear: a ?? null,
    lastYear: b ?? a ?? null,
    impacts: num(r.n) ?? 0,
    lastObs: typeof r.last_obs === 'string' ? r.last_obs.slice(0, 10) : null,
  };
}

export function parseSentry(body: unknown): SentrySummary | null {
  const b = body as Record<string, unknown>;
  if (!b || num(b.count) === null) return null;
  const list = (v: unknown) => (Array.isArray(v) ? v.map(entry).filter((e): e is SentryEntry => e !== null) : []);
  return {
    count: num(b.count)!,
    torinoAbove0: num(b.torinoAbove0) ?? 0,
    over140m: num(b.over140m) ?? 0,
    over1km: num(b.over1km) ?? 0,
    highest: list(b.highest),
    largest: list(b.largest),
    soonest: list(b.soonest),
  };
}

/** "1 in 3,000" style odds, with the matching percentage for very small or larger chances. */
export function oddsWords(ip: number): string {
  if (!(ip > 0)) return 'no known chance';
  if (ip >= 0.01) return `${(ip * 100).toFixed(ip >= 0.1 ? 0 : 1)}%`;
  const n = 1 / ip;
  const two = (v: number) => Number(v.toPrecision(2));
  if (n >= 1e9) return `1 in ${two(n / 1e9)} billion`;
  if (n >= 1e6) return `1 in ${two(n / 1e6)} million`;
  return `1 in ${two(n).toLocaleString('en-US')}`;
}

export function sizeWords(km: number | null): string {
  if (km === null) return 'size unknown';
  return km >= 1
    ? `about ${km.toFixed(1)} km`
    : km >= 0.1
      ? `about ${Math.round(km * 100) * 10} m`
      : `about ${Math.max(1, Math.round(km * 1000))} m`;
}

export function yearsWords(e: SentryEntry): string {
  if (e.firstYear === null) return 'unknown';
  return e.lastYear !== null && e.lastYear !== e.firstYear ? `${e.firstYear} to ${e.lastYear}` : String(e.firstYear);
}
