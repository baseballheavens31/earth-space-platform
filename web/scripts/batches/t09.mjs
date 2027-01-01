// Breadcrumb parents for the batch t09 translations (spread into prerender.mjs's PARENT): each page sits under its language's home page.
const PATHS = [
  '/es/planetas-retrogrados', '/pt/planetas-retrogrados', '/de/ruecklaeufige-planeten', '/fr/planetes-retrogrades',
  '/es/longitud-de-la-sombra', '/pt/comprimento-da-sombra', '/de/schattenlaenge', '/fr/longueur-de-l-ombre',
  '/es/solsticios-y-equinoccios', '/pt/solsticios-e-equinocios', '/de/sonnenwende-und-tagundnachtgleiche', '/fr/solstices-et-equinoxes',
  '/es/cinturon-de-fuego-del-pacifico', '/pt/circulo-de-fogo-do-pacifico', '/de/pazifischer-feuerring', '/fr/ceinture-de-feu-du-pacifique',
  '/es/lanzamientos-de-cohetes', '/pt/lancamentos-de-foguetes', '/de/raketenstarts', '/fr/lancements-de-fusees',
];
export const T09_PARENT = Object.fromEntries(PATHS.map((p) => [p, p.slice(0, 3)]));
