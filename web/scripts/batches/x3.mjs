// Breadcrumb parents for pages whose on-page trail shows a section between home and the page (spread into
// prerender.mjs's PARENT and SHORT), so the BreadcrumbList matches: impact calculator under Asteroids,
// brightest stars under Constellations, carbon cycle under Climate, in English and in every translation.
const TRAILS = [
  // [page, parent, parent's short name as the on-page breadcrumb shows it]
  ['/asteroid-impact-calculator', '/asteroids', 'Asteroids'],
  ['/es/simulador-impacto-asteroide', '/es/asteroides-cerca-de-la-tierra', 'Asteroides'],
  ['/pt/simulador-impacto-asteroide', '/pt/asteroides-proximos-da-terra', 'Asteroides'],
  ['/de/asteroideneinschlag-rechner', '/de/erdnahe-asteroiden', 'Asteroiden'],
  ['/fr/simulateur-impact-asteroide', '/fr/asteroides-proches-de-la-terre', 'Astéroïdes'],
  ['/brightest-stars', '/constellations', 'Constellations'],
  ['/es/estrellas-mas-brillantes', '/es/constelaciones', 'Constelaciones'],
  ['/pt/estrelas-mais-brilhantes', '/pt/constelacoes', 'Constelações'],
  ['/de/hellste-sterne', '/de/sternbilder', 'Sternbilder'],
  ['/fr/etoiles-les-plus-brillantes', '/fr/constellations', 'Constellations'],
  ['/carbon-cycle', '/climate', 'Climate'],
  ['/es/ciclo-del-carbono', '/es/cambio-climatico', 'Cambio climático'],
  ['/pt/ciclo-do-carbono', '/pt/mudancas-climaticas', 'Mudanças climáticas'],
  ['/de/kohlenstoffkreislauf', '/de/klimawandel', 'Klimawandel'],
  ['/fr/cycle-du-carbone', '/fr/changement-climatique', 'Changement climatique'],
  ['/wet-bulb-temperature', '/weather', 'Weather'],
  ['/growing-degree-days', '/climate-normals', 'Climate normals'],
];
export const X3_PARENT = Object.fromEntries(TRAILS.map(([page, parent]) => [page, parent]));
export const X3_SHORT = Object.fromEntries(TRAILS.map(([, parent, name]) => [parent, name]));
