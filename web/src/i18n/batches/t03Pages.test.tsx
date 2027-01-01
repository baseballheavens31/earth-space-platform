/**
 * Batch t03: the translated pages with their data loaded (fetch answered from small fixtures), so the
 * sentences they work out from the data are checked in every language.
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import type { ComponentType } from 'react';
import { MemoryRouter } from 'react-router-dom';
import ElNinoPage from '../../pages/ElNinoPage';
import EarthquakeHistoryPage from '../../pages/EarthquakeHistoryPage';
import QuakeSizeComparerPage from '../../pages/QuakeSizeComparerPage';
import EarthquakeRiskPage from '../../pages/EarthquakeRiskPage';

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

type Route = [RegExp, unknown];
/** Answers fetch from the first route whose pattern matches the address. */
function serve(routes: Route[]) {
  vi.stubGlobal(
    'fetch',
    vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      const hit = routes.find(([re]) => re.test(url));
      if (!hit) return new Response('not found', { status: 404 });
      return new Response(JSON.stringify(hit[1]), { status: 200, headers: { 'Content-Type': 'application/json' } });
    }),
  );
}
const cached = (id: string, body: unknown) => [{ dataset_id: id, source_url: 'test', fetched_at: new Date().toISOString(), body }];

async function page(Page: ComponentType, path: string, ready: RegExp) {
  render(
    <MemoryRouter initialEntries={[path]}>
      <Page />
    </MemoryRouter>,
  );
  await screen.findAllByText(ready, undefined, { timeout: 4000 }).catch((e) => { console.log("BODY:", document.body.textContent); throw e; });
  const text = document.body.textContent!.replace(/\s+/g, ' ');
  if (process.env.T03_DUMP) (await import('node:fs')).appendFileSync(process.env.T03_DUMP, `\n=== ${path}\n${text}\n`);
  return text;
}

const ONI = ['SEAS YR TOTAL ANOM', ' DJF 2016 29.0 2.5', ' JFM 2016 28.6 2.1', ' SON 2026 27.4 0.9', ' OND 2026 27.6 1.2', ' NDJ 2026 27.7 1.3']
  .map((l) => l.replace(/ (\d{4}) /, '  $1   '))
  .join('\n');
const WEEKLY = ['02DEC2026     24.9 1.9     27.0 1.6     28.1 1.4     29.5 0.7', '09DEC2026     25.0 1.8     27.1 1.6     28.2 1.6     29.6 0.8'].join('\n');
const DISCUSSION =
  '<p>ENSO Alert System Status: <a href="#">El Niño Advisory</a></p><p><strong>Synopsis: El Niño is expected to continue into spring.</strong></p><p>issued by CLIMATE PREDICTION CENTER 11 December 2026</p>';
const ENSO = cached('cpc-enso', { oni: ONI, weekly: WEEKLY, discussion: DISCUSSION });

describe('El Niño page in each language', () => {
  const cases: [string, RegExp, RegExp[]][] = [
    ['/el-nino', /Strong El Niño/, [/NOAA status: El Niño Advisory\./, /\+1\.6 °C/, /Dec–Feb 2016/]],
    ['/es/fenomeno-el-nino', /El Niño fuerte/, [/Estado según la NOAA: aviso de El Niño\./, /\+1,6 °C/, /11 de diciembre de 2026/, /dic–feb 2016/]],
    ['/pt/fenomeno-el-nino', /El Niño forte/, [/Status da NOAA: alerta de El Niño\./, /em inglês/, /\(agora\)/]],
    ['/de/el-nino', /Starker El Niño/, [/Status laut NOAA: El-Niño-Warnung\./, /11\. Dezember 2026/, /Die stärksten El-Niño-Episoden/]],
    ['/fr/el-nino', /El Niño fort/, [/Statut selon la NOAA : alerte El Niño\./, /déc\.–févr\. 2016/, /Questions fréquentes/]],
  ];
  for (const [path, ready, want] of cases)
    it(path, async () => {
      serve([[/provider_cache/, ENSO]]);
      const t = await page(ElNinoPage, path, ready);
      for (const w of want) expect(t).toMatch(w);
      expect(t).not.toMatch(/undefined|NaN/);
    });
});

/** A made-up USGS event (test data only, not a real earthquake). */
const quake = (id: string, mag: number, lat: number, lon: number, depth: number, time: string, place: string) => ({
  type: 'Feature',
  id,
  properties: { mag, place, time: Date.parse(time), updated: Date.parse(time), url: '', detail: '', status: 'reviewed', tsunami: 0, sig: 500, net: 'us', magType: 'mww', type: 'earthquake', title: `M ${mag} - ${place}` },
  geometry: { type: 'Point', coordinates: [lon, lat, depth] },
});
const feed = (features: unknown[]) => ({ type: 'FeatureCollection', metadata: { generated: Date.now(), title: 'TEST', status: 200, count: features.length }, features });
const NEAR = feed([
  quake('t1', 6.8, 35.9, 140.1, 30, '2011-03-11T06:00:00Z', '40 km NE of Testville, Japan'),
  quake('t2', 5.2, 35.5, 139.5, 10, '2025-06-01T00:00:00Z', '12 km SSW of Fixture, Japan'),
  quake('t3', 7.1, 36.6, 141.0, 20, '1923-09-01T02:58:00Z', 'Testbay, Japan'),
]);

describe('earthquake history in each language', () => {
  const at = '?lat=35.7&lon=139.7&name=Tokio';
  const cases: [string, RegExp, RegExp[]][] = [
    ['/earthquake-history', /Most recent/, [/Magnitude 7\.1/, /miles away/, /3 since 1975|2 since 1975/]],
    ['/es/historial-de-terremotos', /El más reciente/, [/Magnitud 7,1/, /a 12 km SSO de Fixture, Japan/, /el 11 de marzo de 2011/, /primero los más recientes/]],
    ['/pt/historico-de-terremotos', /O mais recente/, [/Magnitude 7,1/, /a 12 km SSO de Fixture, Japan/, /em 11 de março de 2011/]],
    ['/de/historische-erdbeben', /Das letzte/, [/Magnitude 7,1/, /12 km SSW von Fixture, Japan/, /am 11\. März 2011/, /km entfernt/]],
    ['/fr/historique-des-seismes', /Le plus récent/, [/Magnitude 7,1/, /à 12 km SSO de Fixture, Japan/, /le 11 mars 2011/]],
  ];
  for (const [path, ready, want] of cases)
    it(path, async () => {
      serve([[/fdsnws\/event/, NEAR]]);
      const t = await page(EarthquakeHistoryPage, path + at, ready);
      for (const w of want) expect(t).toMatch(w);
      expect(t).not.toMatch(/undefined|NaN/);
    });
});

describe('earthquake size comparer in each language', () => {
  const BIG = feed([quake('b1', 9.5, -38.1, -73.0, 25, '1960-05-22T19:11:00Z', 'Bio-Bio, Chile')]);
  const MONTH = feed([quake('m1', 6.4, 35.5, 139.5, 10, '2026-12-20T00:00:00Z', '30 km W of Fixture, Japan')]);
  const cases: [string, RegExp, RegExp[]][] = [
    ['/earthquake-size-comparer', /is the bigger one/, [/M 9\.5 Bio-Bio, Chile, 1960/, /miles/]],
    ['/es/comparador-de-terremotos', /el más grande de los dos/, [/M 9,5 Bio-Bio, Chile, 1960/, /a 30 km O de Fixture, Japan/, /veces la energía liberada/]],
    ['/pt/comparador-de-terremotos', /o maior dos dois/, [/M 6,4 a 30 km O de Fixture, Japan/, /vezes por ano|a cada/]],
    ['/de/erdbeben-vergleichen', /Stärker:/, [/Megatonnen TNT|Kilotonnen TNT/, /Hiroshima-Bomben/]],
    ['/fr/comparateur-de-seismes', /Le plus fort :/, [/bombes d’Hiroshima/, /Très grand séisme/]],
  ];
  for (const [path, ready, want] of cases)
    it(path, async () => {
      serve([
        [/minmagnitude=8\.5/, BIG],
        [/summary\/4\.5_month|4\.5_month/, MONTH],
      ]);
      const t = await page(QuakeSizeComparerPage, path, ready);
      for (const w of want) expect(t).toMatch(w);
      expect(t).not.toMatch(/undefined|NaN/);
    });
});

describe('earthquake risk in each language', () => {
  const at = '?lat=34.05&lon=-118.24&name=Los%20Angeles';
  const DESIGN = { response: { data: { pgam: 0.82, sdc: 'D' } } };
  const RECENT = feed([quake('r1', 3.1, 34.1, -118.3, 8, new Date(Date.now() - 5 * 3_600_000).toISOString(), '5 km NW of Fixture, CA')]);
  const PAST = feed([quake('p1', 6.7, 34.2, -118.5, 18, '1994-01-17T12:30:00Z', '1 km NNW of Testridge, CA'), quake('p2', 5.1, 34.0, -118.1, 10, '2008-07-29T18:42:00Z', 'Fixture Hills, CA')]);
  const cases: [string, RegExp, RegExp[]][] = [
    ['/earthquake-risk', /Seismic design category D: high hazard/, [/82% of gravity/, /one every/, /5 h ago/]],
    ['/es/riesgo-sismico', /Categoría de diseño sísmico D: peligro alto/, [/82 % de la gravedad/, /hace 5 horas/, /a 5 km NO de Fixture, CA/, /agáchate, cúbrete y sujétate/]],
    ['/pt/risco-sismico', /Categoria de projeto sísmico D: perigo alto/, [/82% da gravidade/, /há 5 horas/, /um a cada/]],
    ['/de/erdbebenrisiko', /Erdbeben-Bemessungskategorie D: hohe Gefährdung/, [/82 % der Erdbeschleunigung/, /vor 5 Stunden/, /alle .* Jahre/]],
    ['/fr/risque-sismique', /Catégorie de conception sismique D : aléa élevé/, [/82 % de la pesanteur/, /il y a 5 heures/, /tous les .* ans/]],
  ];
  for (const [path, ready, want] of cases)
    it(path, async () => {
      serve([
        [/designmaps/, DESIGN],
        [/event\/1\/count.*minmagnitude=5/, { count: 12 }],
        [/event\/1\/count.*minmagnitude=6/, { count: 3 }],
        [/minmagnitude=2\.5/, RECENT],
        [/minmagnitude=4\.5/, PAST],
      ]);
      const t = await page(EarthquakeRiskPage, path + at, ready);
      for (const w of want) expect(t).toMatch(w);
      expect(t).not.toMatch(/undefined|NaN/);
    });
});
