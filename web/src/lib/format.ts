export function formatRelative(iso: string, nowMs: number = Date.now()): string {
  const t = new Date(iso).getTime();
  if (Number.isNaN(t)) return 'unknown time';
  const diff = Math.round((nowMs - t) / 1000);
  if (diff < 60) return 'just now';
  const m = Math.floor(diff / 60);
  if (m < 60) return `${m} min ago`;
  const h = Math.floor(m / 60);
  if (h < 48) return `${h} h ago`;
  return `${Math.floor(h / 24)} days ago`;
}

const localFmt = new Intl.DateTimeFormat(undefined, {
  year: 'numeric',
  month: 'short',
  day: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  timeZoneName: 'short',
});

export function formatLocal(iso: string): string {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? 'unknown time' : localFmt.format(d);
}

export function formatUtc(iso: string): string {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? 'unknown time' : `${d.toISOString().slice(0, 16).replace('T', ' ')} UTC`;
}

export function formatUtcTime(iso: string): string {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? 'unknown' : `${d.toISOString().slice(11, 16)} UTC`;
}

export function formatMag(m: number | null | undefined): string {
  return m === null || m === undefined ? '—' : m.toFixed(1);
}

export function formatDepth(km: number | null | undefined): string {
  if (km === null || km === undefined) return 'Not reported';
  return `${km.toFixed(Math.abs(km) < 10 ? 1 : 0)} km`;
}

export function minutesBetween(aIso: string, bMs: number = Date.now()): number {
  return Math.max(0, Math.round((bMs - new Date(aIso).getTime()) / 60000));
}
