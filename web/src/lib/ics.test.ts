import { describe, expect, it } from 'vitest';
import { icsEvent } from './ics';

describe('icsEvent', () => {
  it('writes a valid event with a 10-minute reminder and escapes text', () => {
    const s = icsEvent({
      uid: 'iss-1@test',
      start: new Date('2027-01-05T18:02:30Z'),
      end: new Date('2027-01-05T18:08:00Z'),
      title: 'ISS pass, 72° high',
      description: 'Appears in the west; look up',
      now: new Date('2027-01-01T00:00:00Z'),
    });
    expect(s).toContain('DTSTART:20270105T180230Z\r\n');
    expect(s).toContain('DTEND:20270105T180800Z\r\n');
    expect(s).toContain('SUMMARY:ISS pass\\, 72° high\r\n');
    expect(s).toContain('DESCRIPTION:Appears in the west\\; look up\r\n');
    expect(s).toContain('TRIGGER:-PT10M');
    expect(s.startsWith('BEGIN:VCALENDAR\r\n')).toBe(true);
  });
});
