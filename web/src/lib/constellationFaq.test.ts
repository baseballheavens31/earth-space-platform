import { describe, expect, it } from 'vitest';
import { constellationBySlug, constellations, type Constellation } from './constellations';
import { constellationFaq } from './constellationFaq';
import { dsoLocal, meaningSentence } from '../i18n/messages/constellationFaq';

const LANGS = ['es', 'pt', 'de', 'fr'] as const;
const con = (slug: string) => constellationBySlug(slug) as Constellation;
const text = (c: Constellation, l: (typeof LANGS)[number]) => constellationFaq(c, l).map((f) => `${f.q} ${f.a}`).join(' ');
/** English words that never belong in the other four (names of stars and catalogues are checked apart). */
const ENGLISH = /\b(the|and|of|is|it|from|with|brightest|stars?|evenings?|Nebula|Cluster|Galaxy|Cloud|undefined|null|NaN)\b/;

describe('constellation FAQ', () => {
  it('keeps the English text as it was', () => {
    const faq = constellationFaq(con('orion'));
    expect(constellationFaq(con('orion'), 'en')).toEqual(faq);
    expect(faq[0]!.q).toBe('When can you see Orion?');
    expect(faq[0]!.a).toBe(
      'Orion is best on January evenings, when it is highest in the sky around 9 pm. It is in the evening sky for roughly two months either side, from about November to March; earlier in the year it rises late at night, and later it sets soon after dark. Stars rise about four minutes earlier each night. See it tonight on the [star chart](/sky-chart).',
    );
    expect(faq.find((f) => f.q.startsWith('What deep-sky'))!.a).toBe(
      'The 3 on our list are M42 (Orion Nebula), M78 and M43 (De Mairan’s Nebula). M42 can be seen without a telescope from a dark site; binoculars show it better.',
    );
    expect(constellationFaq(con('crux')).find((f) => f.q.startsWith('Where does'))!.a).toMatch(/^The name means “the Cross”\. /);
  });

  it('asks the questions the way people search, with the right article', () => {
    const q = (slug: string, l: (typeof LANGS)[number]) => constellationFaq(con(slug), l).map((f) => f.q);
    expect(q('orion', 'es')).toContain('¿Cómo encontrar Orión en el cielo?');
    expect(q('ursa-major', 'es')).toContain('¿Cuál es la estrella más brillante de la Osa Mayor?');
    expect(q('orion', 'pt')).toContain('Como encontrar o Órion no céu?');
    expect(q('ursa-major', 'pt')).toContain('Qual é a estrela mais brilhante da Ursa Maior?');
    expect(q('orion', 'de')).toContain('Wie findet man das Sternbild Orion?');
    expect(q('ursa-major', 'de')).toContain('Welcher ist der hellste Stern im Sternbild Großer Bär?');
    expect(q('orion', 'fr')).toContain('Comment trouver Orion dans le ciel ?');
    expect(q('ursa-major', 'fr')).toContain('Quelle est l’étoile la plus brillante de la Grande Ourse ?');
    expect(q('crux', 'fr')).toContain('Quels objets du ciel profond trouve-t-on dans la Croix du Sud ?');
    expect(q('cassiopeia', 'es')).toContain('¿Cuál es la mejor época para ver Casiopea?');
    expect(q('canes-venatici', 'es')).toContain('¿Qué tamaño tiene la constelación de los Perros de Caza y cuáles son sus vecinas?');
  });

  it('writes numbers, months, star names and links for each language', () => {
    const o = (l: (typeof LANGS)[number]) => text(con('orion'), l);
    expect(o('es')).toContain('magnitud 0,2');
    expect(o('es')).toContain('en las noches de enero');
    expect(o('es')).toContain('de noviembre a marzo');
    expect(o('es')).toContain('M42 (Nebulosa de Orión)');
    expect(o('es')).toContain('(/es/mapa-estelar)');
    expect(o('pt')).toContain('M42 (Nebulosa de Órion)');
    expect(o('pt')).toContain('(/pt/mapa-celeste)');
    expect(o('de')).toContain('Größe 0,2');
    expect(o('de')).toContain('an Abenden im Januar');
    expect(o('de')).toContain('Beteigeuze');
    expect(o('de')).toContain('M42 (Orionnebel)');
    expect(o('fr')).toContain('les soirs de janvier');
    expect(o('fr')).toContain('Bételgeuse');
    expect(o('fr')).toContain('M42 (Nébuleuse d’Orion)');
    expect(text(con('ursa-major'), 'fr')).toContain('les soirs d’avril');
    expect(text(con('ursa-major'), 'de')).toContain('1.280 Quadratgrad');
    expect(text(con('hercules'), 'es')).toContain('Empieza por Vega');
    expect(text(con('hercules'), 'de')).toContain('Beginnen Sie bei Wega');
    expect(text(con('hercules'), 'fr')).toContain('Partez de Véga');
    expect(text(con('carina'), 'fr')).toContain('Partez de Canopus');
    // The famous ones start from the patterns people learn first, written by hand.
    expect(text(con('crux'), 'fr')).toContain('Alpha et Bêta du Centaure, sont les Pointeurs');
    expect(text(con('orion'), 'es')).toContain('Busca el cinturón de Orión, las Tres Marías');
    expect(text(con('ursa-minor'), 'de')).toContain('Merak über Dubhe');
  });

  it('names the hemisphere and the places, never the reader’s season', () => {
    expect(text(con('crux'), 'pt')).toContain('Ao sul de 34° S ela nunca se põe');
    expect(text(con('crux'), 'pt')).toContain('Dá para vê-la inteira a partir do Brasil.');
    expect(text(con('crux'), 'pt')).toContain('Em Portugal, só parte dela nasce');
    expect(text(con('crux'), 'de')).toContain('In Deutschland, Österreich und der Schweiz geht es nie auf.');
    expect(text(con('crux'), 'es')).toContain('Se ve entera desde Colombia, Chile y Argentina.');
    expect(text(con('cassiopeia'), 'fr')).toContain('Au nord de 43° N, elle ne se couche jamais');
    expect(text(con('ursa-major'), 'pt')).toContain('No Brasil, só parte dela nasce, ou ela só aparece no norte do país');
    // The Summer Triangle is a name, not a season.
    const names = /Sommerdreieck\w*|Triangle d’été|Triángulo de Verano|Triângulo de Verão/g;
    for (const l of LANGS) for (const c of constellations()) expect(text(c, l).replace(names, '')).not.toMatch(/invierno|verano|inverno|verão|Winter|Sommer|hiver|été\b|primavera|otoño|outono|Frühling|Herbstabend|printemps|automne/);
  });

  it('says what the Latin name means where that adds something', () => {
    expect(meaningSentence(con('ursa-major'), 'es')).toBe('El nombre latino, Ursa Major, significa «Osa Mayor». ');
    expect(meaningSentence(con('crux'), 'pt')).toBe('O nome em latim, Crux, significa “Cruz”. ');
    expect(meaningSentence(con('carina'), 'de')).toBe('Der lateinische Name Carina bedeutet „Kiel“. ');
    expect(meaningSentence(con('ursa-major'), 'fr')).toBe('Le nom latin Ursa Major signifie « Grande Ourse ». ');
    expect(meaningSentence(con('orion'), 'es')).toBe('');
    expect(meaningSentence(con('centaurus'), 'es')).toBe('');
  });

  it('translates deep-sky names it knows and drops the rest', () => {
    expect(dsoLocal({ label: 'M42', name: 'Orion Nebula' }, 'fr')).toEqual({ label: 'M42', name: 'Nébuleuse d’Orion' });
    expect(dsoLocal({ label: 'Coalsack', name: 'Coalsack Nebula' }, 'de')).toEqual({ label: 'Kohlensack', name: null });
    expect(dsoLocal({ label: 'NGC 869 and 884', name: 'Double Cluster' }, 'es')).toEqual({ label: 'NGC 869 y 884', name: 'Cúmulo Doble' });
    expect(dsoLocal({ label: 'NGC 3532', name: 'Wishing Well Cluster' }, 'pt')).toEqual({ label: 'NGC 3532', name: null });
  });

  it('has no English left in any language, for all 88', () => {
    for (const l of LANGS)
      for (const c of constellations()) {
        const faq = constellationFaq(c, l);
        expect(faq.length, `${l} ${c.abbr}`).toBe(constellationFaq(c).length);
        for (const f of faq) expect(`${f.q} ${f.a}`, `${l} ${c.abbr}`).not.toMatch(ENGLISH);
      }
  });
});
