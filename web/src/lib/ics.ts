/**
 * iCalendar files (RFC 5545) for "add to calendar" buttons, built in the browser. Lines end in CRLF, long lines are
 * folded at 75 octets (never inside a UTF-8 character), text values are escaped, and every time is written in UTC
 * with a trailing Z, so calendar apps show it in the reader's own zone.
 */

/** 20270105T180230Z */
export const icsStamp = (d: Date) =>
  d
    .toISOString()
    .replace(/[-:]/g, '')
    .replace(/\.\d{3}/, '');

/** TEXT escaping (RFC 5545 §3.3.11): backslash, semicolon, comma and line breaks. */
export const icsEscape = (s: string) =>
  s
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\r\n|\r|\n/g, '\\n');

const enc = new TextEncoder();
/** Fold one content line (RFC 5545 §3.1): at most 75 octets per line, continuation lines start with one space. */
export function icsFold(line: string): string {
  if (enc.encode(line).length <= 75) return line;
  const out: string[] = [];
  let cur = '';
  let bytes = 0;
  for (const ch of line) {
    const n = enc.encode(ch).length;
    // The first line may hold 75 octets; later lines 74 plus the leading space.
    if (bytes + n > (out.length === 0 ? 75 : 74)) {
      out.push(cur);
      cur = '';
      bytes = 0;
    }
    cur += ch;
    bytes += n;
  }
  out.push(cur);
  return out.join('\r\n ');
}

export interface IcsEvent {
  /** Globally unique and stable for the same event, so importing it again updates rather than duplicates. */
  uid: string;
  start: Date;
  /** Left out for an instant (the event then ends when it starts). */
  end?: Date;
  title: string;
  description: string;
  url?: string;
  /** Minutes before the start for a reminder. */
  alarmMinutes?: number;
}

function vevent(e: IcsEvent, now: Date): string[] {
  const lines = [
    'BEGIN:VEVENT',
    `UID:${e.uid}`,
    `DTSTAMP:${icsStamp(now)}`,
    `DTSTART:${icsStamp(e.start)}`,
    ...(e.end ? [`DTEND:${icsStamp(e.end)}`] : []),
    `SUMMARY:${icsEscape(e.title)}`,
    `DESCRIPTION:${icsEscape(e.description)}`,
    ...(e.url ? [`URL:${e.url}`] : []),
    'TRANSP:TRANSPARENT',
  ];
  if (e.alarmMinutes != null)
    lines.push('BEGIN:VALARM', `TRIGGER:-PT${e.alarmMinutes}M`, 'ACTION:DISPLAY', `DESCRIPTION:${icsEscape(e.title)}`, 'END:VALARM');
  lines.push('END:VEVENT');
  return lines;
}

/** A calendar file with any number of events. */
export function icsCalendar(events: IcsEvent[], opts: { name?: string; product?: string; now?: Date } = {}): string {
  const now = opts.now ?? new Date();
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    `PRODID:-//Planetary Now//${opts.product ?? 'Sky'}//EN`,
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    ...(opts.name ? [`X-WR-CALNAME:${icsEscape(opts.name)}`] : []),
    ...events.flatMap((e) => vevent(e, now)),
    'END:VCALENDAR',
  ];
  return lines.map(icsFold).join('\r\n') + '\r\n';
}

/** A one-event file with a 10-minute reminder (space station passes, launches). */
export function icsEvent(e: { uid: string; start: Date; end: Date; title: string; description: string; now?: Date }): string {
  return icsCalendar([{ ...e, alarmMinutes: 10 }], { product: 'Passes', now: e.now });
}

/** Save a calendar file from the browser. */
export function downloadIcs(text: string, filename: string): void {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text], { type: 'text/calendar;charset=utf-8' }));
  a.download = filename.endsWith('.ics') ? filename : `${filename}.ics`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
