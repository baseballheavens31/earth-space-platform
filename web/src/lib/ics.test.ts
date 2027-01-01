import { describe, expect, it } from 'vitest';
import { icsCalendar, icsEscape, icsEvent, icsFold, icsStamp } from './ics';

const enc = new TextEncoder();
const now = new Date('2027-01-01T00:00:00Z');
/** Undo folding (RFC 5545 §3.1): a CRLF followed by one space is removed. */
const unfold = (s: string) => s.replace(/\r\n /g, '');

describe('icsEvent', () => {
  it('writes a valid event with a 10-minute reminder and escapes text', () => {
    const s = icsEvent({
      uid: 'iss-1@test',
      start: new Date('2027-01-05T18:02:30Z'),
      end: new Date('2027-01-05T18:08:00Z'),
      title: 'ISS pass, 72° high',
      description: 'Appears in the west; look up',
      now,
    });
    expect(s).toContain('DTSTART:20270105T180230Z\r\n');
    expect(s).toContain('DTEND:20270105T180800Z\r\n');
    expect(s).toContain('SUMMARY:ISS pass\\, 72° high\r\n');
    expect(s).toContain('DESCRIPTION:Appears in the west\\; look up\r\n');
    expect(s).toContain('TRIGGER:-PT10M');
    expect(s.startsWith('BEGIN:VCALENDAR\r\n')).toBe(true);
  });
});

describe('icsStamp', () => {
  it('writes UTC with a Z and no milliseconds, whatever the zone of the Date', () => {
    expect(icsStamp(new Date('2027-03-20T20:24:43.453Z'))).toBe('20270320T202443Z');
    // A time given with an offset is converted to UTC.
    expect(icsStamp(new Date('2027-03-20T16:24:43-04:00'))).toBe('20270320T202443Z');
  });
});

describe('icsEscape', () => {
  it('escapes backslash first, then semicolons, commas and every kind of line break', () => {
    expect(icsEscape('a\\b')).toBe('a\\\\b');
    expect(icsEscape('x;y,z')).toBe('x\\;y\\,z');
    expect(icsEscape('one\ntwo\r\nthree\rfour')).toBe('one\\ntwo\\nthree\\nfour');
    // A backslash already before a comma is escaped itself, not treated as an escape.
    expect(icsEscape('\\,')).toBe('\\\\\\,');
    // Colons need no escaping in TEXT.
    expect(icsEscape('https://planetarynow.com/seasons')).toBe('https://planetarynow.com/seasons');
  });
});

describe('icsFold', () => {
  it('leaves lines of 75 octets alone', () => {
    const l = 'X'.repeat(75);
    expect(icsFold(l)).toBe(l);
  });
  it('folds longer lines at 75 octets with CRLF and a space, and unfolds to the original', () => {
    const l = `DESCRIPTION:${'abcdefghij'.repeat(20)}`;
    const f = icsFold(l);
    const parts = f.split('\r\n');
    expect(parts.length).toBe(3);
    expect(parts.every((p) => enc.encode(p).length <= 75)).toBe(true);
    expect(enc.encode(parts[0]!).length).toBe(75);
    expect(parts.slice(1).every((p) => p.startsWith(' '))).toBe(true);
    expect(unfold(f)).toBe(l);
  });
  it('counts octets, not characters, and never splits a multi-byte character', () => {
    const l = `SUMMARY:${'°é☾'.repeat(30)}`; // 2 + 2 + 3 bytes each
    const f = icsFold(l);
    for (const p of f.split('\r\n')) {
      expect(enc.encode(p).length).toBeLessThanOrEqual(75);
      expect(p).not.toContain('\uFFFD');
    }
    expect(unfold(f)).toBe(l);
  });
});

describe('icsCalendar', () => {
  const events = [
    {
      uid: '2027-03-20-march-equinox@planetarynow.com',
      start: new Date('2027-03-20T20:24:43Z'),
      title: 'March equinox',
      description: 'Spring begins in the north, autumn in the south.\nhttps://planetarynow.com/seasons',
      url: 'https://planetarynow.com/seasons',
    },
    {
      uid: '2027-02-20-penumbral-lunar-eclipse@planetarynow.com',
      start: new Date('2027-02-20T21:11:00Z'),
      end: new Date('2027-02-21T01:17:00Z'),
      title: 'Penumbral lunar eclipse',
      description: 'A long description that runs well past seventy-five octets, so it must be folded onto the next line.',
    },
  ];
  const s = icsCalendar(events, { name: 'Astronomy calendar 2027', now });

  it('uses CRLF for every line break and ends with one', () => {
    expect(s.endsWith('END:VCALENDAR\r\n')).toBe(true);
    expect(s.replace(/\r\n/g, '')).not.toMatch(/[\r\n]/);
  });
  it('folds every line to 75 octets or fewer', () => {
    expect(s.split('\r\n').every((l) => enc.encode(l).length <= 75)).toBe(true);
  });
  it('has one VCALENDAR with the required properties and one VEVENT per event', () => {
    const u = unfold(s);
    expect(u.match(/^BEGIN:VCALENDAR$/gm)?.length).toBe(1);
    expect(u).toMatch(/^VERSION:2\.0\r$/m);
    expect(u).toMatch(/^PRODID:-\/\/Planetary Now\/\/Sky\/\/EN\r$/m);
    expect(u.match(/^BEGIN:VEVENT\r$/gm)?.length).toBe(2);
    expect(u.match(/^END:VEVENT\r$/gm)?.length).toBe(2);
    expect(u.match(/^DTSTAMP:20270101T000000Z\r$/gm)?.length).toBe(2);
    expect(u).toContain('X-WR-CALNAME:Astronomy calendar 2027\r\n');
  });
  it('writes times in UTC, DTEND only when the event has a length, and escapes the description', () => {
    const u = unfold(s);
    expect(u).toContain('DTSTART:20270320T202443Z\r\n');
    expect(u).toContain('DTSTART:20270220T211100Z\r\nDTEND:20270221T011700Z\r\n');
    expect(u.match(/^DTEND:/gm)?.length).toBe(1);
    expect(u).toContain('DESCRIPTION:Spring begins in the north\\, autumn in the south.\\nhttps://planetarynow.com/seasons\r\n');
    expect(u).toContain('URL:https://planetarynow.com/seasons\r\n');
    expect(u).toContain('UID:2027-03-20-march-equinox@planetarynow.com\r\n');
  });
  it('is the same text for the same events and time stamp', () => {
    expect(icsCalendar(events, { name: 'Astronomy calendar 2027', now })).toBe(s);
  });
});
