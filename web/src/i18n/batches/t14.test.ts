import { describe, expect, it } from 'vitest';
import { alternates } from '../twins';
import { faqFor, FAQS } from '../../lib/faqs';
import { simpleRoutes } from '../../lib/simpleRoutes';
import { agencyLabel, PEOPLE_IN_SPACE_MESSAGES as P } from '../messages/peopleInSpace';
import { T14_CARDS, T14_FAQS, T14_NAV, T14_TWINS } from './t14';
import { T14_PAGES } from './t14.meta';
import { T14_ROUTES } from './t14.routes';

const LANGS = ['es', 'pt', 'de', 'fr'] as const;

describe('translation batch t14', () => {
  it('every translated page has a route, a search entry, a menu label, a home card and questions', () => {
    const paths = new Set(simpleRoutes().map((r) => r.path));
    const routed = new Set(T14_ROUTES.map(([p]) => `/${p}`));
    for (const t of T14_TWINS)
      for (const l of LANGS) {
        const p = t[l]!;
        expect(p, `${t.en} ${l}`).toMatch(new RegExp(`^/${l}/[a-z0-9]+(-[a-z0-9]+)*$`));
        expect(paths.has(p), `${p} in simpleRoutes`).toBe(true);
        expect(routed.has(p), `${p} routed`).toBe(true);
        expect(T14_NAV[l][p], `${p} menu`).toBeTruthy();
        expect(T14_CARDS[l].some((c) => c.to === p), `${p} card`).toBe(true);
        expect(alternates(p)).toEqual(t);
        expect(faqFor(p).length, `${p} FAQ`).toBe(faqFor(t.en).length);
      }
    for (const p of Object.keys(T14_FAQS)) expect(FAQS[p]).toBe(T14_FAQS[p]);
  });

  it('message paths match the twins table and links go to translated twins', () => {
    for (const [msgs] of T14_PAGES) {
      const t = T14_TWINS.find((x) => x.en === msgs.en.path)!;
      expect(t, msgs.en.path).toBeTruthy();
      for (const l of LANGS) expect(msgs[l].path).toBe(t[l]);
    }
    for (const l of LANGS)
      for (const x of P[l].links.filter((k) => k.to)) {
        expect(x.to!.startsWith(`/${l}/`), x.to).toBe(true);
        expect(alternates(x.to!).en, x.to).toBeTruthy();
      }
  });

  it('computed sentences read right in every language', () => {
    expect(P.es.flights(1)).toBe('1 vuelo');
    expect(P.es.flights(3)).toBe('3 vuelos');
    expect(P.pt.spacewalks(2)).toBe('2 caminhadas espaciais');
    expect(P.de.flights(2)).toBe('2 Flüge');
    expect(P.fr.years('1,5', 1.5)).toBe('1,5 an');
    expect(P.fr.years('2,1', 2.1)).toBe('2,1 ans');
    expect(P.de.days(1)).toBe('1 Tag');
    expect(P.es.expedition('Expedition 74')).toBe('Expedición 74');
    expect(P.fr.expedition('Shenzhou-21')).toBe('Shenzhou-21');
    expect(P.es.stations['International Space Station']).toBe('Estación Espacial Internacional');
    expect(P.de.launched('6. Feb. 2027', 45)).toBe('Start am 6. Feb. 2027, Tag 45 dieses Flugs. ');
    expect(agencyLabel('es', 'RFSA', 'Russian Federal Space Agency (ROSCOSMOS)')).toBe('Roscosmos');
    expect(agencyLabel('fr', 'CSA', 'Canadian Space Agency')).toBe('ASC');
    expect(agencyLabel('pt', null, null)).toBe('outras');
    for (const l of LANGS) {
      expect(P[l].metaTitle.length).toBeLessThanOrEqual(65);
      expect(P[l].careerYears('1', 1)).not.toBe(P[l].careerYears('2', 2).replace('2', '1'));
    }
  });
});
