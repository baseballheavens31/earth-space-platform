import { describe, expect, it } from 'vitest';
import { isPrerender, longDateIn, prerendering, PRERENDER_PLACE } from './prerender';

describe('prerender flag', () => {
  it('is on only inside prerendering(), and off again after an error', () => {
    expect(isPrerender()).toBe(false);
    expect(prerendering(() => isPrerender())).toBe(true);
    expect(isPrerender()).toBe(false);
    expect(() =>
      prerendering(() => {
        throw new Error('boom');
      }),
    ).toThrow('boom');
    expect(isPrerender()).toBe(false);
    expect(prerendering(() => prerendering(() => 1) + Number(isPrerender()))).toBe(2);
  });
  it('prerenders for New York in its own zone', () => {
    expect(PRERENDER_PLACE.id).toBe('new-york');
    expect(PRERENDER_PLACE.tz).toBe('America/New_York');
  });
});

describe('longDateIn', () => {
  // The daily rebuild runs at 06:17 UTC: still 1 January in New York (01:17 EST).
  const build = new Date('2027-01-01T06:17:00Z');
  it('names the day in the place’s zone, not UTC', () => {
    expect(longDateIn('en', build, 'America/New_York')).toBe('January 1, 2027');
    // 03:00 UTC on 1 January is 10 PM on 31 December in New York.
    expect(longDateIn('en', new Date('2027-01-01T03:00:00Z'), 'America/New_York')).toBe('December 31, 2026');
    expect(longDateIn('en', new Date('2027-01-01T03:00:00Z'), null)).toBe('January 1, 2027');
  });
  it('speaks each language', () => {
    expect(longDateIn('es', build, 'America/New_York')).toBe('1 de enero de 2027');
    expect(longDateIn('pt', build, 'America/New_York')).toBe('1 de janeiro de 2027');
    expect(longDateIn('de', build, 'America/New_York')).toBe('1. Januar 2027');
    expect(longDateIn('fr', build, 'America/New_York')).toBe('1er janvier 2027');
    expect(longDateIn('fr', new Date('2027-01-15T12:00:00Z'), 'Europe/Paris')).toBe('15 janvier 2027');
  });
});
