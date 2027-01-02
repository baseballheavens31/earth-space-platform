import { searchDocs } from '@esi/core';
import { describe, expect, it } from 'vitest';
import { STATIC_SEARCH_DOCS } from './searchIndex';

const first = (q: string) => searchDocs(q, STATIC_SEARCH_DOCS, 3)[0]?.doc.href;

describe('site search finds pages by everyday words', () => {
  it.each([
    ['compass', '/magnetic-declination'],
    ['magnetic poles', '/magnetic-declination'],
    ['rocket launch', '/rocket-launch-schedule'],
    ['golden hour', '/golden-hour'],
    ['tides', '/tide-times'],
    ['shooting stars tonight', '/meteor-showers'],
    ['what is a shooting star', '/blog/shooting-star'],
    ['solar eclipse', '/eclipses'],
    ['birds', '/wildlife'],
    ['satellite photo', '/earth-from-space'],
    ['northern lights', '/aurora-forecast'],
  ])('%s → %s', (q, href) => {
    expect(first(q)).toBe(href);
  });
  it('sends glossary entries to their own page, not the magnitude explainer', () => {
    const volcano = STATIC_SEARCH_DOCS.find((d) => d.id === 'concept:volcano-alert-level');
    expect(volcano?.href).toBe('/volcanoes');
    expect(STATIC_SEARCH_DOCS.find((d) => d.id === 'concept:eclipse')?.href).toBe('/eclipses');
    expect(STATIC_SEARCH_DOCS.find((d) => d.id === 'concept:meteor-shower')?.href).toBe('/meteor-showers');
  });
});
