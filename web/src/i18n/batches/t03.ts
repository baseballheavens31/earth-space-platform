/**
 * Batch t03 of translated pages: their entries for the shared tables (twins, menu names). Kept apart so
 * batches translated at the same time do not edit the same lines. Plain data only: no message imports.
 */
import type { Locale } from '../locales';

type Twin = Partial<Record<Locale, string>> & { en: string };

export const T03_TWINS: Twin[] = [
  { en: '/earth-layers', es: '/es/capas-de-la-tierra', pt: '/pt/camadas-da-terra', de: '/de/aufbau-der-erde', fr: '/fr/couches-de-la-terre' },
  {
    en: '/earthquake-size-comparer',
    es: '/es/comparador-de-terremotos',
    pt: '/pt/comparador-de-terremotos',
    de: '/de/erdbeben-vergleichen',
    fr: '/fr/comparateur-de-seismes',
  },
  { en: '/earth-from-space', es: '/es/tierra-desde-el-espacio', pt: '/pt/terra-vista-do-espaco', de: '/de/erde-aus-dem-all', fr: '/fr/terre-vue-de-l-espace' },
  { en: '/elevation', es: '/es/altitud', pt: '/pt/altitude', de: '/de/hoehe-ueber-meeresspiegel', fr: '/fr/altitude' },
  { en: '/el-nino', es: '/es/fenomeno-el-nino', pt: '/pt/fenomeno-el-nino', de: '/de/el-nino', fr: '/fr/el-nino' },
  { en: '/earthquake-history', es: '/es/historial-de-terremotos', pt: '/pt/historico-de-terremotos', de: '/de/historische-erdbeben', fr: '/fr/historique-des-seismes' },
  { en: '/earthquake-risk', es: '/es/riesgo-sismico', pt: '/pt/risco-sismico', de: '/de/erdbebenrisiko', fr: '/fr/risque-sismique' },
];

/** Short names for the footer list of pages in each language. */
export const T03_NAV: Record<Exclude<Locale, 'en'>, Record<string, string>> = {
  es: { '/es/capas-de-la-tierra': 'Capas de la Tierra' , '/es/comparador-de-terremotos': 'Comparador de terremotos', '/es/tierra-desde-el-espacio': 'La Tierra desde el espacio', '/es/altitud': 'Altitud', '/es/fenomeno-el-nino': 'El Niño y La Niña', '/es/historial-de-terremotos': 'Historial de terremotos', '/es/riesgo-sismico': 'Riesgo sísmico' },
  pt: { '/pt/camadas-da-terra': 'Camadas da Terra' , '/pt/comparador-de-terremotos': 'Comparador de terremotos', '/pt/terra-vista-do-espaco': 'A Terra vista do espaço', '/pt/altitude': 'Altitude', '/pt/fenomeno-el-nino': 'El Niño e La Niña', '/pt/historico-de-terremotos': 'Histórico de terremotos', '/pt/risco-sismico': 'Risco sísmico' },
  de: { '/de/aufbau-der-erde': 'Aufbau der Erde' , '/de/erdbeben-vergleichen': 'Erdbeben vergleichen', '/de/erde-aus-dem-all': 'Erde aus dem All', '/de/hoehe-ueber-meeresspiegel': 'Höhe über dem Meer', '/de/el-nino': 'El Niño und La Niña', '/de/historische-erdbeben': 'Historische Erdbeben', '/de/erdbebenrisiko': 'Erdbebenrisiko' },
  fr: { '/fr/couches-de-la-terre': 'Couches de la Terre' , '/fr/comparateur-de-seismes': 'Comparateur de séismes', '/fr/terre-vue-de-l-espace': 'La Terre vue de l’espace', '/fr/altitude': 'Altitude', '/fr/el-nino': 'El Niño et La Niña', '/fr/historique-des-seismes': 'Historique des séismes', '/fr/risque-sismique': 'Risque sismique' },
};

/** Cards on each language's home page. */
export const T03_HUB: Record<Exclude<Locale, 'en'>, { to: string; title: string; text: string }[]> = {
  es: [
    { to: '/es/capas-de-la-tierra', title: 'Capas de la Tierra', text: 'Un viaje hasta el centro de la Tierra: la profundidad, la temperatura y la presión de cada capa.' },
    { to: '/es/comparador-de-terremotos', title: 'Comparador de terremotos', text: 'Cuántas veces más energía libera un terremoto que otro, en bombas de Hiroshima y en falla rota.' },
    { to: '/es/tierra-desde-el-espacio', title: 'La Tierra desde el espacio', text: 'La imagen satelital más reciente de tu zona: nubes, nieve, humo, polvo e inundaciones.' },
    { to: '/es/altitud', title: 'Altitud', text: 'A cuántos metros sobre el nivel del mar está cualquier lugar, y qué supone para el aire y el agua.' },
    { to: '/es/fenomeno-el-nino', title: 'El Niño y La Niña', text: 'Si hay El Niño o La Niña ahora, el estado oficial de la NOAA y cada episodio desde 1950.' },
    { to: '/es/historial-de-terremotos', title: 'Historial de terremotos', text: 'Cada terremoto fuerte cerca de tu lugar desde 1900: cada cuánto ocurren, el mayor y el más cercano.' },
    { to: '/es/riesgo-sismico', title: 'Riesgo sísmico', text: 'Cuánto podría temblar donde vives y la probabilidad de un gran terremoto cerca en 30 años.' },
  ],
  pt: [
    { to: '/pt/camadas-da-terra', title: 'Camadas da Terra', text: 'Uma viagem até o centro da Terra: a profundidade, a temperatura e a pressão de cada camada.' },
    { to: '/pt/comparador-de-terremotos', title: 'Comparador de terremotos', text: 'Quantas vezes mais energia um terremoto libera que outro, em bombas de Hiroshima e em falha rompida.' },
    { to: '/pt/terra-vista-do-espaco', title: 'A Terra vista do espaço', text: 'A imagem de satélite mais recente da sua região: nuvens, neve, fumaça, poeira e enchentes.' },
    { to: '/pt/altitude', title: 'Altitude', text: 'A quantos metros acima do nível do mar fica qualquer lugar, e o que isso muda no ar e na água.' },
    { to: '/pt/fenomeno-el-nino', title: 'El Niño e La Niña', text: 'Se é El Niño ou La Niña agora, o status oficial da NOAA e cada episódio desde 1950.' },
    { to: '/pt/historico-de-terremotos', title: 'Histórico de terremotos', text: 'Cada terremoto forte perto do seu lugar desde 1900: a frequência, o maior e o mais próximo.' },
    { to: '/pt/risco-sismico', title: 'Risco sísmico', text: 'Quão forte pode tremer onde você mora e a chance de um grande terremoto por perto em 30 anos.' },
  ],
  de: [
    { to: '/de/aufbau-der-erde', title: 'Aufbau der Erde', text: 'Eine Reise zum Erdmittelpunkt: Tiefe, Temperatur und Druck jeder Schicht.' },
    { to: '/de/erdbeben-vergleichen', title: 'Erdbeben vergleichen', text: 'Wie viel mehr Energie ein Beben freisetzt als ein anderes, in Hiroshima-Bomben und Bruchlänge.' },
    { to: '/de/erde-aus-dem-all', title: 'Erde aus dem All', text: 'Das neueste Satellitenbild Ihrer Gegend: Wolken, Schnee, Rauch, Staub und Hochwasser.' },
    { to: '/de/hoehe-ueber-meeresspiegel', title: 'Höhe über dem Meer', text: 'Wie hoch jeder Ort über dem Meer liegt und was das für Luft und kochendes Wasser bedeutet.' },
    { to: '/de/el-nino', title: 'El Niño und La Niña', text: 'Ob gerade El Niño oder La Niña herrscht, der Status der NOAA und jede Episode seit 1950.' },
    { to: '/de/historische-erdbeben', title: 'Historische Erdbeben', text: 'Jedes starke Erdbeben nahe Ihrem Ort seit 1900: wie oft, das stärkste und das nächste.' },
    { to: '/de/erdbebenrisiko', title: 'Erdbebenrisiko', text: 'Wie stark es bei Ihnen beben könnte und wie wahrscheinlich ein starkes Beben in 30 Jahren ist.' },
  ],
  fr: [
    { to: '/fr/couches-de-la-terre', title: 'Couches de la Terre', text: 'Un voyage jusqu’au centre de la Terre : profondeur, température et pression de chaque couche.' },
    { to: '/fr/comparateur-de-seismes', title: 'Comparateur de séismes', text: 'Combien de fois plus d’énergie un séisme libère qu’un autre, en bombes d’Hiroshima et en faille rompue.' },
    { to: '/fr/terre-vue-de-l-espace', title: 'La Terre vue de l’espace', text: 'La dernière image satellite de chez vous : nuages, neige, fumée, poussière et inondations.' },
    { to: '/fr/altitude', title: 'Altitude', text: 'À quelle hauteur au-dessus de la mer se trouve chaque lieu, et ce que cela change pour l’air et l’eau.' },
    { to: '/fr/el-nino', title: 'El Niño et La Niña', text: 'El Niño ou La Niña en ce moment, le statut officiel de la NOAA et chaque épisode depuis 1950.' },
    { to: '/fr/historique-des-seismes', title: 'Historique des séismes', text: 'Chaque séisme fort près de chez vous depuis 1900 : leur fréquence, le plus fort et le plus proche.' },
    { to: '/fr/risque-sismique', title: 'Risque sismique', text: 'À quel point le sol pourrait trembler chez vous, et la probabilité d’un fort séisme en 30 ans.' },
  ],
};
