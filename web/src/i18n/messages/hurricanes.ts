/**
 * Active hurricanes page in French, written for the French Antilles (Guadeloupe, Martinique, Saint-Martin,
 * Saint-Barthélemy) and French Guiana. Spanish has its own hand-written page (pages/es/EsHuracanesPage.tsx).
 * Safety texts are in docs/native-review.md.
 */
export type HurricaneLocale = 'fr';

const fr = {
  home: 'Accueil',
  and: 'et',
  title: 'Ouragans et tempêtes tropicales en cours',
  crumb: 'Ouragans',
  lede: 'Les tempêtes suivies en ce moment par le National Hurricane Center américain (NHC) dans l’Atlantique, la mer des Caraïbes, le golfe du Mexique et le Pacifique est et central.',
  /** Safety: who to follow. Météo-France and the prefecture decide vigilance and alerts in the Antilles. */
  safety:
    'En cas de consigne de la préfecture, suivez-la. Cette page résume les avis du NHC et peut avoir du retard : aux Antilles et en Guyane, la vigilance et l’alerte cyclonique sont celles de Météo-France et de la préfecture.',
  officialLink: 'Vigilance Météo-France Antilles-Guyane',
  officialUrl: 'https://meteofrance.mq/fr/vigilance-meteo-antilles',
  loading: 'Chargement des tempêtes…',
  unavailable: 'La liste des tempêtes n’est pas disponible',
  retry: 'Réessayez dans quelques minutes.',
  networkError: 'Impossible de charger la liste des tempêtes.',
  noneHeading: 'Aucune tempête en cours',
  noneInSeason: 'C’est la saison des ouragans, mais le NHC ne suit aucune tempête en ce moment.',
  noneOutOfSeason:
    'Hors saison, c’est normal. La saison cyclonique de l’Atlantique, Antilles comprises, va du 1er juin au 30 novembre ; celle du Pacifique est commence le 15 mai.',
  basins: {
    Atlantic: 'Atlantique',
    'Eastern Pacific': 'Pacifique est',
    'Central Pacific': 'Pacifique central',
    Unknown: 'Bassin inconnu',
  } as Record<string, string>,
  strength: (kt: number | null) => {
    if (kt == null) return 'Intensité inconnue';
    if (kt >= 137) return 'Ouragan de catégorie 5';
    if (kt >= 113) return 'Ouragan de catégorie 4';
    if (kt >= 96) return 'Ouragan de catégorie 3';
    if (kt >= 83) return 'Ouragan de catégorie 2';
    if (kt >= 64) return 'Ouragan de catégorie 1';
    if (kt >= 34) return 'Tempête tropicale';
    return 'Dépression tropicale';
  },
  wind: 'Vent maximal soutenu',
  pressure: 'Pression',
  movement: 'Déplacement',
  moving: (dir: string, kmh: number) => `Vers le ${dir} à ${kmh} km/h`,
  stationary: 'Presque stationnaire ou inconnu',
  dirs: ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSO', 'SO', 'OSO', 'O', 'ONO', 'NO', 'NNO'],
  west: 'O',
  position: 'Position',
  updated: 'Mis à jour',
  warnings: 'Des avis ou des veilles du NHC sont en vigueur pour des zones terrestres.',
  advisory: 'Avis officiel du NHC (en anglais)',
  categoriesHeading: 'Les catégories',
  categories:
    'Une tempête tropicale a des vents soutenus de 63 km/h ou plus. À partir de 119 km/h, c’est un ouragan, classé de la catégorie 1 à la catégorie 5 (252 km/h ou plus) sur l’échelle de Saffir-Simpson. On parle d’ouragan majeur à partir de la catégorie 3. Le vent n’est pas le seul danger : la submersion marine et les inondations dues aux pluies font le plus de victimes.',
  seeAlso: 'Voir aussi',
  mapLink: 'la carte avec le cône de prévision',
  historyLink: 'l’historique des ouragans près de chez vous',
  inEnglish: '(en anglais)',
  source: 'Source : National Hurricane Center (NOAA/NHC), États-Unis.',
};

export type HurricaneMessages = typeof fr;
export const HURRICANE_MESSAGES: Record<HurricaneLocale, HurricaneMessages> = { fr };
export const isHurricaneLocale = (l: string): l is HurricaneLocale => l in HURRICANE_MESSAGES;
