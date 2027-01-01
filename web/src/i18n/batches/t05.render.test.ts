import { describe, expect, it } from 'vitest';
import { render } from '../../entry-server';

const text = async (path: string) => {
  const html = await render(path);
  return html.slice(html.indexOf('<main'), html.indexOf('</main>')).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
};

describe('t05 pages render in each language', () => {
  it('leap seconds', async () => {
    expect(await text('/leap-seconds')).toMatch(/How many leap seconds have you lived through\?/);
    const es = await text('/es/segundo-intercalar');
    expect(es).toMatch(/¿Cuántos segundos intercalares has vivido\?/);
    expect(es).toMatch(/Preguntas frecuentes/);
    expect(await text('/pt/segundo-bissexto')).toMatch(/Quantos segundos bissextos você já viveu\?/);
    expect(await text('/de/schaltsekunde')).toMatch(/Wie viele Schaltsekunden haben Sie erlebt\?/);
    const fr = await text('/fr/seconde-intercalaire');
    expect(fr).toMatch(/31 déc\. 2016/);
    for (const t of [es, fr]) expect(t).not.toMatch(/undefined|NaN|Leap second/);
  }, 60000);
  it('space station passes', async () => {
    expect(await text('/iss-tracker')).toMatch(/with a reminder you can add to your calendar/);
    const es = await text('/es/paso-de-la-iss');
    expect(es).toMatch(/Cuándo ver pasar la Estación Espacial/);
    expect(es).toMatch(/Preguntas frecuentes/);
    expect(await text('/pt/passagem-da-iss')).toMatch(/Perguntas frequentes/);
    expect(await text('/de/iss-sichtbar')).toMatch(/Wie schnell fliegt die ISS/);
    expect(await text('/fr/passage-iss')).toMatch(/Quand voir passer la Station spatiale/);
    expect(es).not.toMatch(/undefined|NaN|Space station/);
  }, 60000);
  it('ISS transits', async () => {
    expect(await text('/iss-transits')).toMatch(/Never look at the Sun, or point binoculars/);
    const es = await text('/es/transito-de-la-iss');
    expect(es).toMatch(/No mires nunca al Sol/);
    expect(es).toMatch(/50 km/);
    expect(await text('/pt/transito-da-iss')).toMatch(/Nunca olhe para o Sol/);
    expect(await text('/de/iss-transit')).toMatch(/Im Umkreis von/);
    expect(await text('/fr/transit-iss')).toMatch(/Ne regardez jamais le Soleil/);
    expect(es).not.toMatch(/undefined|NaN|miles/);
  }, 60000);
  it('launch history', async () => {
    expect(await text('/launch-history')).toMatch(/The last 100 orbital launch attempts around the world/);
    const es = await text('/es/lanzamientos-recientes');
    expect(es).toMatch(/Los últimos 100 intentos de lanzamiento orbital/);
    expect(es).toMatch(/los próximos lanzamientos/);
    expect(await text('/pt/lancamentos-recentes')).toMatch(/Sobre a lista/);
    expect(await text('/de/letzte-raketenstarts')).toMatch(/Zur Liste/);
    expect(await text('/fr/lancements-recents')).toMatch(/À propos de la liste/);
    expect(es).not.toMatch(/undefined|NaN|About the list/);
  }, 60000);
  it('earthquake magnitude', async () => {
    const en = await text('/learn/magnitude');
    expect(en).toMatch(/A magnitude 7\.0 earthquake releases about 31\.6 times more energy/);
    expect(en).toMatch(/Terms you will meet on earthquake pages/);
    const es = await text('/es/magnitud-de-un-terremoto');
    expect(es).toMatch(/Un terremoto de magnitud 7,0 libera unas 31,6 veces más energía que uno de magnitud 6,0/);
    expect(es).toMatch(/Réplica/);
    const de = await text('/de/erdbeben-magnitude');
    expect(de).toMatch(/etwa 31,6-mal so viel Energie frei wie eines der Magnitude 6,0/);
    const fr = await text('/fr/magnitude-seisme');
    expect(fr).toMatch(/Magnitude de moment/);
    expect(await text('/pt/magnitude-de-terremoto')).toMatch(/Termos que você vai encontrar/);
    for (const t of [es, de, fr]) expect(t).not.toMatch(/undefined|NaN|Moment magnitude|tons of TNT/);
  }, 60000);
  it('hardiness zone', async () => {
    expect(await text('/hardiness-zone')).toMatch(/What the zone means/);
    const es = await text('/es/zona-de-rusticidad');
    expect(es).toMatch(/Qué significa la zona/);
    expect(es).toMatch(/fechas de heladas/);
    expect(await text('/pt/zona-de-rusticidade')).toMatch(/O que a zona quer dizer/);
    expect(await text('/de/winterhaertezone')).toMatch(/Was die Zone bedeutet/);
    expect(await text('/fr/zone-de-rusticite')).toMatch(/Ce que signifie la zone/);
    expect(es).not.toMatch(/undefined|NaN|What the zone/);
  }, 60000);
});
