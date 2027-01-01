/**
 * Batch t03 of translated pages: their entries for the shared tables (twins, menu names). Kept apart so
 * batches translated at the same time do not edit the same lines. Plain data only: no message imports.
 */
import type { Locale } from '../locales';

type Twin = Partial<Record<Locale, string>> & { en: string };

export const T03_TWINS: Twin[] = [
  { en: '/earth-layers', es: '/es/capas-de-la-tierra', pt: '/pt/camadas-da-terra', de: '/de/aufbau-der-erde', fr: '/fr/couches-de-la-terre' },
];

/** Short names for the footer list of pages in each language. */
export const T03_NAV: Record<Exclude<Locale, 'en'>, Record<string, string>> = {
  es: { '/es/capas-de-la-tierra': 'Capas de la Tierra' },
  pt: { '/pt/camadas-da-terra': 'Camadas da Terra' },
  de: { '/de/aufbau-der-erde': 'Aufbau der Erde' },
  fr: { '/fr/couches-de-la-terre': 'Couches de la Terre' },
};

/** Cards on each language's home page. */
export const T03_HUB: Record<Exclude<Locale, 'en'>, { to: string; title: string; text: string }[]> = {
  es: [
    { to: '/es/capas-de-la-tierra', title: 'Capas de la Tierra', text: 'Un viaje hasta el centro de la Tierra: la profundidad, la temperatura y la presión de cada capa.' },
  ],
  pt: [
    { to: '/pt/camadas-da-terra', title: 'Camadas da Terra', text: 'Uma viagem até o centro da Terra: a profundidade, a temperatura e a pressão de cada camada.' },
  ],
  de: [
    { to: '/de/aufbau-der-erde', title: 'Aufbau der Erde', text: 'Eine Reise zum Erdmittelpunkt: Tiefe, Temperatur und Druck jeder Schicht.' },
  ],
  fr: [
    { to: '/fr/couches-de-la-terre', title: 'Couches de la Terre', text: 'Un voyage jusqu’au centre de la Terre : profondeur, température et pression de chaque couche.' },
  ],
};
