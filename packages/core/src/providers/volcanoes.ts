/**
 * US volcano alert levels from the USGS Volcano Hazards Program's notification system (HANS).
 * Both endpoints send CORS `*`, so browsers read them directly. HANS gives names and levels but no
 * coordinates, so nothing here is placed on a map.
 *
 * USGS assigns two levels to each monitored volcano: a ground-hazard Alert Level (NORMAL, ADVISORY,
 * WATCH, WARNING) and an Aviation Color Code (GREEN, YELLOW, ORANGE, RED).
 */
import { ProviderError } from '../types';

import { HANS_DEFAULT_BASE } from '../endpoints';
export { HANS_DEFAULT_BASE };
export const hansUrls = (base = HANS_DEFAULT_BASE) => ({
  monitored: `${base}/volcano/getMonitoredVolcanoes`,
  notices: `${base}/notice/getNewestOrRecent`,
});

export const ALERT_LEVELS = ['NORMAL', 'ADVISORY', 'WATCH', 'WARNING'] as const;
export const COLOR_CODES = ['GREEN', 'YELLOW', 'ORANGE', 'RED'] as const;
export type AlertLevel = (typeof ALERT_LEVELS)[number] | 'UNASSIGNED';
export type ColorCode = (typeof COLOR_CODES)[number] | 'UNASSIGNED';

export interface Volcano {
  vnum: string;
  name: string;
  observatory: string;
  alertLevel: AlertLevel;
  colorCode: ColorCode;
  /** When the notice that set the current level was sent (ISO). */
  levelSince: string | null;
  noticeUrl: string | null;
}

export interface VolcanoNoticeSection {
  vnum: string | null;
  name: string;
  synopsis: string;
  alertLevel: AlertLevel;
  colorCode: ColorCode;
}
export interface VolcanoNotice {
  id: string;
  sent: string;
  type: string;
  observatory: string;
  url: string | null;
  sections: VolcanoNoticeSection[];
}

const str = (v: unknown) => (typeof v === 'string' && v.trim() ? v.trim() : null);
const level = (v: unknown): AlertLevel => {
  const s = str(v)?.toUpperCase();
  return (ALERT_LEVELS as readonly string[]).includes(s ?? '') ? (s as AlertLevel) : 'UNASSIGNED';
};
const color = (v: unknown): ColorCode => {
  const s = str(v)?.toUpperCase();
  return (COLOR_CODES as readonly string[]).includes(s ?? '') ? (s as ColorCode) : 'UNASSIGNED';
};
/** Links are only kept if they point at the USGS volcano site, so a bad record cannot send people elsewhere. */
const usgsUrl = (v: unknown) => {
  const s = str(v);
  if (!s) return null;
  try {
    const u = new URL(s);
    return u.protocol === 'https:' && u.hostname === 'volcanoes.usgs.gov' ? u.href : null;
  } catch {
    return null;
  }
};
const sentIso = (unix: unknown, utc: unknown): string | null => {
  if (typeof unix === 'number' && Number.isFinite(unix) && unix > 0) return new Date(unix * 1000).toISOString();
  const s = str(utc);
  if (s && /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(s)) return new Date(`${s.replace(' ', 'T')}Z`).toISOString();
  return null;
};

/** Higher is more serious; used to sort. */
export function severity(v: { alertLevel: AlertLevel; colorCode: ColorCode }): number {
  return Math.max(ALERT_LEVELS.indexOf(v.alertLevel as never), COLOR_CODES.indexOf(v.colorCode as never));
}

export function parseMonitored(json: unknown): { volcanoes: Volcano[]; rejected: number } {
  if (!Array.isArray(json)) throw new ProviderError('schema', 'USGS volcano list came back in an unexpected format.');
  const volcanoes: Volcano[] = [];
  let rejected = 0;
  const seen = new Set<string>();
  for (const row of json as Record<string, unknown>[]) {
    const vnum = str(row?.vnum);
    const name = str(row?.volcano_name);
    // Entries without a volcano number are observatory-wide notices ("Alaskan Volcanoes"), not volcanoes.
    if (!vnum || !name || seen.has(vnum)) {
      rejected += 1;
      continue;
    }
    seen.add(vnum);
    volcanoes.push({
      vnum,
      name,
      observatory: str(row.obs_fullname) ?? 'USGS',
      alertLevel: level(row.alert_level),
      colorCode: color(row.color_code),
      levelSince: sentIso(row.sent_unixtime, row.sent_utc),
      noticeUrl: usgsUrl(row.notice_url),
    });
  }
  volcanoes.sort((a, b) => severity(b) - severity(a) || a.name.localeCompare(b.name));
  return { volcanoes, rejected };
}

export function parseNotices(json: unknown): VolcanoNotice[] {
  if (!Array.isArray(json)) throw new ProviderError('schema', 'USGS volcano notices came back in an unexpected format.');
  const out: VolcanoNotice[] = [];
  for (const row of json as Record<string, unknown>[]) {
    const id = str(row?.noticeIdentifier);
    const sent = sentIso(row?.sent_unixtime, row?.sentUtc);
    if (!id || !sent) continue;
    const sections = (Array.isArray(row.sections) ? (row.sections as Record<string, unknown>[]) : [])
      .map((s) => ({
        vnum: str(s?.vnum),
        name: str(s?.volcanoName) ?? '',
        synopsis: str(s?.synopsis) ?? '',
        alertLevel: level(s?.alertLevel),
        colorCode: color(s?.colorCode),
      }))
      .filter((s) => s.name);
    out.push({
      id,
      sent,
      type: str(row.noticeType) ?? 'Notice',
      observatory: str(row.obsFullname) ?? 'USGS',
      url: usgsUrl(row.notice_url),
      sections,
    });
  }
  return out.sort((a, b) => b.sent.localeCompare(a.sent));
}

/** The newest notice section that mentions a volcano and has a synopsis. */
export function latestNoticeFor(notices: VolcanoNotice[], vnum: string): { notice: VolcanoNotice; section: VolcanoNoticeSection } | null {
  for (const notice of notices) {
    const section = notice.sections.find((s) => s.vnum === vnum && s.synopsis);
    if (section) return { notice, section };
  }
  return null;
}

/** Smithsonian Global Volcanism Program page for a volcano number. */
export const gvpUrl = (vnum: string) => (/^\d{6}$/.test(vnum) ? `https://volcano.si.edu/volcano.cfm?vn=${vnum}` : null);

async function getJson(url: string, signal?: AbortSignal): Promise<unknown> {
  let res: Response;
  try {
    res = await fetch(url, { signal });
  } catch (err) {
    if ((err as { name?: string })?.name === 'AbortError') throw new ProviderError('aborted', 'Request cancelled.');
    throw new ProviderError('network', 'Could not reach the USGS volcano service. Check your connection and try again.');
  }
  if (!res.ok) throw new ProviderError('http', `The USGS volcano service responded with an error (HTTP ${res.status}).`, res.status);
  try {
    return await res.json();
  } catch {
    throw new ProviderError('schema', 'The USGS volcano service returned data that was not valid JSON.');
  }
}

export async function fetchMonitoredVolcanoes(signal?: AbortSignal, base?: string) {
  return { ...parseMonitored(await getJson(hansUrls(base).monitored, signal)), fetchedAt: new Date().toISOString() };
}
export async function fetchVolcanoNotices(signal?: AbortSignal, base?: string) {
  return parseNotices(await getJson(hansUrls(base).notices, signal));
}
