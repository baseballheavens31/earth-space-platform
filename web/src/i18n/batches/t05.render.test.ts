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
});
