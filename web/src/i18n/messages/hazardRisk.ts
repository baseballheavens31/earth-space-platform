/** Natural hazard risk for a US place (/natural-hazard-risk and twins): FEMA National Risk Index by census tract. */
import type { Locale } from '../locales';
import type { Hazard, Rating } from '../../lib/hazardRisk';

export interface HazardRiskMessages {
  path: string;
  home: string;
  crumb: string;
  metaTitle: string;
  description: string;
  title: string;
  lede: string;
  loading: string;
  unavailable: string;
  retry: string;
  outside: string;
  overallHeading: string;
  overall: (rating: string, pct: string) => string;
  overallNone: string;
  where: (tract: string, county: string, state: string) => string;
  ratedHeading: string;
  percentile: (pct: string) => string;
  hazardCol: string;
  ratingCol: string;
  scoreCol: string;
  unratedHeading: string;
  unratedText: string;
  hazards: Record<Hazard, string>;
  ratings: Record<Rating, string>;
  aboutHeading: string;
  about: string;
  notWarning: string;
  credit: (version: string) => string;
}

const en: HazardRiskMessages = {
  path: '/natural-hazard-risk',
  home: 'Home',
  crumb: 'Natural hazard risk',
  metaTitle: 'Natural hazard risk for any US place: FEMA National Risk Index',
  description:
    'How a US neighborhood’s risk from 18 natural hazards, from earthquakes to tornadoes, compares with the rest of the country. From FEMA’s National Risk Index.',
  title: 'Natural hazard risk',
  lede: 'How the risk from 18 natural hazards in your neighborhood compares with every other neighborhood in the United States.',
  loading: 'Looking up the risk index…',
  unavailable: 'The risk index is unavailable',
  retry: 'Try again in a few minutes.',
  outside: 'The National Risk Index covers the 50 states, Washington DC and the US territories. Pick a place in the United States.',
  overallHeading: 'Overall',
  overall: (rating, pct) => `${rating}: higher than ${pct} of US census tracts.`,
  overallNone: 'No overall rating for this tract.',
  where: (tract, county, state) => `Census tract ${tract}, ${county}, ${state}.`,
  ratedHeading: 'Hazard by hazard',
  percentile: (pct) => `higher than ${pct} of tracts`,
  hazardCol: 'Hazard',
  ratingCol: 'Rating',
  scoreCol: 'Compared with the US',
  unratedHeading: 'Not rated here',
  unratedText: 'These hazards are not expected here, cause no expected losses, or lack the data for a rating.',
  hazards: {
    AVLN: 'Avalanche',
    CFLD: 'Coastal flooding',
    CWAV: 'Cold wave',
    DRGT: 'Drought',
    ERQK: 'Earthquake',
    HAIL: 'Hail',
    HWAV: 'Heat wave',
    HRCN: 'Hurricane',
    ISTM: 'Ice storm',
    IFLD: 'Inland flooding',
    LNDS: 'Landslide',
    LTNG: 'Lightning',
    SWND: 'Strong wind',
    TRND: 'Tornado',
    TSUN: 'Tsunami',
    VLCN: 'Volcanic activity',
    WFIR: 'Wildfire',
    WNTW: 'Winter weather',
  },
  ratings: {
    veryHigh: 'Very high',
    relHigh: 'Relatively high',
    relModerate: 'Relatively moderate',
    relLow: 'Relatively low',
    veryLow: 'Very low',
    none: 'No rating',
    na: 'Not applicable',
    insufficient: 'Not enough data',
  },
  aboutHeading: 'What the ratings mean',
  about:
    'FEMA rates risk from how often each hazard happens, how much it could damage buildings, farms and lives, how vulnerable the community is socially, and how well it can recover. The ratings compare neighborhoods with each other; they are not the chance of a disaster or a measure for one building. The percentage is the share of US census tracts with a lower score.',
  notWarning:
    'This is a long-term planning index, not a warning. For flood insurance zones see FEMA’s flood maps; for warnings follow the National Weather Service and local officials.',
  credit: (v) => `Data: FEMA National Risk Index${v ? `, ${v} release` : ''}, by census tract. US government work, public domain.`,
};

const es: HazardRiskMessages = {
  path: '/es/riesgo-desastres-naturales',
  home: 'Inicio',
  crumb: 'Riesgo de desastres naturales',
  metaTitle: 'Riesgo de desastres naturales en EE. UU.: índice de FEMA',
  description:
    'Cómo se compara el riesgo de 18 amenazas naturales en un barrio de EE. UU., de terremotos a tornados, con el resto del país. Índice Nacional de Riesgo de FEMA.',
  title: 'Riesgo de desastres naturales',
  lede: 'Cómo se compara el riesgo de 18 amenazas naturales en tu barrio con el de todos los demás barrios de Estados Unidos.',
  loading: 'Consultando el índice de riesgo…',
  unavailable: 'El índice de riesgo no está disponible',
  retry: 'Vuelve a intentarlo en unos minutos.',
  outside:
    'El Índice Nacional de Riesgo cubre los 50 estados, Washington D. C. y los territorios de EE. UU. Elige un lugar de Estados Unidos.',
  overallHeading: 'En general',
  overall: (rating, pct) => `${rating}: más alto que el ${pct} de los sectores censales de EE. UU.`,
  overallNone: 'Este sector censal no tiene calificación general.',
  where: (tract, county, state) => `Sector censal ${tract}, condado de ${county}, ${state}.`,
  ratedHeading: 'Amenaza por amenaza',
  percentile: (pct) => `más alto que el ${pct} de los sectores`,
  hazardCol: 'Amenaza',
  ratingCol: 'Calificación',
  scoreCol: 'Frente al resto de EE. UU.',
  unratedHeading: 'Sin calificación aquí',
  unratedText: 'Estas amenazas no se esperan aquí, no causan pérdidas previstas o no tienen datos suficientes para calificarlas.',
  hazards: {
    AVLN: 'Avalancha',
    CFLD: 'Inundación costera',
    CWAV: 'Ola de frío',
    DRGT: 'Sequía',
    ERQK: 'Terremoto',
    HAIL: 'Granizo',
    HWAV: 'Ola de calor',
    HRCN: 'Huracán',
    ISTM: 'Tormenta de hielo',
    IFLD: 'Inundación interior',
    LNDS: 'Deslizamiento de tierra',
    LTNG: 'Rayos',
    SWND: 'Viento fuerte',
    TRND: 'Tornado',
    TSUN: 'Tsunami',
    VLCN: 'Actividad volcánica',
    WFIR: 'Incendio forestal',
    WNTW: 'Tiempo invernal',
  },
  ratings: {
    veryHigh: 'Muy alto',
    relHigh: 'Relativamente alto',
    relModerate: 'Relativamente moderado',
    relLow: 'Relativamente bajo',
    veryLow: 'Muy bajo',
    none: 'Sin calificación',
    na: 'No aplica',
    insufficient: 'Datos insuficientes',
  },
  aboutHeading: 'Qué significan las calificaciones',
  about:
    'FEMA calcula el riesgo a partir de la frecuencia de cada amenaza, los daños que podría causar a edificios, cultivos y vidas, la vulnerabilidad social de la comunidad y su capacidad de recuperarse. Las calificaciones comparan barrios entre sí; no son la probabilidad de un desastre ni una medida para un edificio concreto. El porcentaje es la parte de los sectores censales de EE. UU. con una puntuación más baja.',
  notWarning:
    'Es un índice de planificación a largo plazo, no un aviso. Para las zonas del seguro de inundación consulta los mapas de inundación de FEMA; para los avisos, sigue al Servicio Meteorológico Nacional y a las autoridades locales.',
  credit: (v) =>
    `Datos: Índice Nacional de Riesgo de FEMA${v ? ` (versión ${v})` : ''}, por sector censal. Obra del Gobierno de EE. UU., de dominio público.`,
};

const pt: HazardRiskMessages = {
  path: '/pt/risco-desastres-naturais',
  home: 'Início',
  crumb: 'Risco de desastres naturais',
  metaTitle: 'Risco de desastres naturais nos EUA: índice da FEMA',
  description:
    'Como o risco de 18 ameaças naturais num bairro dos EUA, de terremotos a tornados, se compara ao resto do país. Índice Nacional de Risco da FEMA.',
  title: 'Risco de desastres naturais',
  lede: 'Como o risco de 18 ameaças naturais no seu bairro se compara ao de todos os outros bairros dos Estados Unidos.',
  loading: 'Consultando o índice de risco…',
  unavailable: 'O índice de risco não está disponível',
  retry: 'Tente de novo em alguns minutos.',
  outside: 'O Índice Nacional de Risco cobre os 50 estados, Washington DC e os territórios dos EUA. Escolha um lugar nos Estados Unidos.',
  overallHeading: 'No geral',
  overall: (rating, pct) => `${rating}: maior que ${pct} dos setores censitários dos EUA.`,
  overallNone: 'Este setor censitário não tem classificação geral.',
  where: (tract, county, state) => `Setor censitário ${tract}, condado de ${county}, ${state}.`,
  ratedHeading: 'Ameaça por ameaça',
  percentile: (pct) => `maior que ${pct} dos setores`,
  hazardCol: 'Ameaça',
  ratingCol: 'Classificação',
  scoreCol: 'Em relação aos EUA',
  unratedHeading: 'Sem classificação aqui',
  unratedText: 'Estas ameaças não são esperadas aqui, não causam perdas previstas ou não têm dados suficientes para uma classificação.',
  hazards: {
    AVLN: 'Avalanche',
    CFLD: 'Inundação costeira',
    CWAV: 'Onda de frio',
    DRGT: 'Seca',
    ERQK: 'Terremoto',
    HAIL: 'Granizo',
    HWAV: 'Onda de calor',
    HRCN: 'Furacão',
    ISTM: 'Tempestade de gelo',
    IFLD: 'Enchente',
    LNDS: 'Deslizamento de terra',
    LTNG: 'Raios',
    SWND: 'Vento forte',
    TRND: 'Tornado',
    TSUN: 'Tsunami',
    VLCN: 'Atividade vulcânica',
    WFIR: 'Incêndio florestal',
    WNTW: 'Tempo de inverno',
  },
  ratings: {
    veryHigh: 'Muito alto',
    relHigh: 'Relativamente alto',
    relModerate: 'Relativamente moderado',
    relLow: 'Relativamente baixo',
    veryLow: 'Muito baixo',
    none: 'Sem classificação',
    na: 'Não se aplica',
    insufficient: 'Dados insuficientes',
  },
  aboutHeading: 'O que as classificações significam',
  about:
    'A FEMA calcula o risco pela frequência de cada ameaça, pelos danos que ela poderia causar a construções, plantações e vidas, pela vulnerabilidade social da comunidade e por sua capacidade de se recuperar. As classificações comparam bairros entre si; não são a probabilidade de um desastre nem uma medida para um imóvel específico. A porcentagem é a parcela dos setores censitários dos EUA com pontuação mais baixa.',
  notWarning:
    'É um índice de planejamento de longo prazo, não um alerta. Para as zonas do seguro contra enchentes, veja os mapas de inundação da FEMA; para alertas, siga o Serviço Nacional de Meteorologia e as autoridades locais.',
  credit: (v) =>
    `Dados: Índice Nacional de Risco da FEMA${v ? ` (versão ${v})` : ''}, por setor censitário. Obra do governo dos EUA, em domínio público.`,
};

const de: HazardRiskMessages = {
  path: '/de/naturgefahren-usa',
  home: 'Startseite',
  crumb: 'Naturgefahren in den USA',
  metaTitle: 'Naturgefahren in den USA: Risikoindex der FEMA für jeden Ort',
  description:
    'Wie das Risiko durch 18 Naturgefahren, von Erdbeben bis Tornado, an einem Ort in den USA im Landesvergleich dasteht. Nach dem Risikoindex der FEMA.',
  title: 'Naturgefahren in den USA',
  lede: 'Wie das Risiko durch 18 Naturgefahren in einem Wohnviertel im Vergleich zu allen anderen Vierteln der USA abschneidet.',
  loading: 'Risikoindex wird abgefragt…',
  unavailable: 'Der Risikoindex ist nicht erreichbar',
  retry: 'Versuchen Sie es in ein paar Minuten noch einmal.',
  outside: 'Der National Risk Index umfasst die 50 Bundesstaaten, Washington DC und die US-Außengebiete. Wählen Sie einen Ort in den USA.',
  overallHeading: 'Insgesamt',
  overall: (rating, pct) => `${rating}: höher als in ${pct} der US-Zensusbezirke.`,
  overallNone: 'Für diesen Zensusbezirk gibt es keine Gesamtbewertung.',
  where: (tract, county, state) => `Zensusbezirk ${tract}, County ${county}, ${state}.`,
  ratedHeading: 'Gefahr für Gefahr',
  percentile: (pct) => `höher als in ${pct} der Bezirke`,
  hazardCol: 'Gefahr',
  ratingCol: 'Bewertung',
  scoreCol: 'Im US-Vergleich',
  unratedHeading: 'Hier nicht bewertet',
  unratedText: 'Diese Gefahren sind hier nicht zu erwarten, verursachen keine erwarteten Schäden oder es fehlen Daten für eine Bewertung.',
  hazards: {
    AVLN: 'Lawine',
    CFLD: 'Küstenhochwasser',
    CWAV: 'Kältewelle',
    DRGT: 'Dürre',
    ERQK: 'Erdbeben',
    HAIL: 'Hagel',
    HWAV: 'Hitzewelle',
    HRCN: 'Hurrikan',
    ISTM: 'Eissturm',
    IFLD: 'Binnenhochwasser',
    LNDS: 'Erdrutsch',
    LTNG: 'Blitzschlag',
    SWND: 'Sturm',
    TRND: 'Tornado',
    TSUN: 'Tsunami',
    VLCN: 'Vulkanismus',
    WFIR: 'Waldbrand',
    WNTW: 'Winterwetter',
  },
  ratings: {
    veryHigh: 'Sehr hoch',
    relHigh: 'Relativ hoch',
    relModerate: 'Relativ mittel',
    relLow: 'Relativ niedrig',
    veryLow: 'Sehr niedrig',
    none: 'Keine Bewertung',
    na: 'Nicht zutreffend',
    insufficient: 'Zu wenige Daten',
  },
  aboutHeading: 'Was die Bewertungen bedeuten',
  about:
    'Die FEMA berechnet das Risiko aus der Häufigkeit jeder Gefahr, den möglichen Schäden an Gebäuden, Landwirtschaft und Menschenleben, der sozialen Verwundbarkeit der Gemeinde und ihrer Fähigkeit, sich zu erholen. Die Bewertungen vergleichen Wohngebiete untereinander; sie sind weder die Wahrscheinlichkeit einer Katastrophe noch ein Maß für ein einzelnes Gebäude. Der Prozentsatz ist der Anteil der US-Zensusbezirke mit niedrigerem Wert.',
  notWarning:
    'Dies ist ein Index für die langfristige Planung, keine Warnung. Hochwasser-Versicherungszonen zeigen die Hochwasserkarten der FEMA; Warnungen geben der National Weather Service und die örtlichen Behörden heraus.',
  credit: (v) => `Daten: FEMA National Risk Index${v ? ` (Stand ${v})` : ''}, nach Zensusbezirk. Werk der US-Regierung, gemeinfrei.`,
};

const fr: HazardRiskMessages = {
  path: '/fr/risques-naturels-usa',
  home: 'Accueil',
  crumb: 'Risques naturels aux États-Unis',
  metaTitle: 'Risques naturels aux États-Unis : l’indice de la FEMA par lieu',
  description:
    'Comment le risque de 18 aléas naturels, des séismes aux tornades, se situe dans un quartier des États-Unis. D’après l’indice national de la FEMA.',
  title: 'Risques naturels aux États-Unis',
  lede: 'Comment le risque de 18 aléas naturels dans un quartier se compare à celui de tous les autres quartiers des États-Unis.',
  loading: 'Consultation de l’indice de risque…',
  unavailable: 'L’indice de risque est indisponible',
  retry: 'Réessayez dans quelques minutes.',
  outside: 'Le National Risk Index couvre les 50 États, Washington DC et les territoires américains. Choisissez un lieu aux États-Unis.',
  overallHeading: 'Dans l’ensemble',
  overall: (rating, pct) => `${rating} : plus élevé que dans ${pct} des secteurs de recensement américains.`,
  overallNone: 'Pas de note globale pour ce secteur de recensement.',
  where: (tract, county, state) => `Secteur de recensement ${tract}, comté de ${county}, ${state}.`,
  ratedHeading: 'Aléa par aléa',
  percentile: (pct) => `plus élevé que dans ${pct} des secteurs`,
  hazardCol: 'Aléa',
  ratingCol: 'Note',
  scoreCol: 'Par rapport aux États-Unis',
  unratedHeading: 'Non noté ici',
  unratedText: 'Ces aléas ne sont pas attendus ici, ne causent pas de pertes prévues ou manquent de données pour être notés.',
  hazards: {
    AVLN: 'Avalanche',
    CFLD: 'Submersion marine',
    CWAV: 'Vague de froid',
    DRGT: 'Sécheresse',
    ERQK: 'Séisme',
    HAIL: 'Grêle',
    HWAV: 'Vague de chaleur',
    HRCN: 'Ouragan',
    ISTM: 'Tempête de verglas',
    IFLD: 'Inondation',
    LNDS: 'Glissement de terrain',
    LTNG: 'Foudre',
    SWND: 'Vent violent',
    TRND: 'Tornade',
    TSUN: 'Tsunami',
    VLCN: 'Activité volcanique',
    WFIR: 'Feu de forêt',
    WNTW: 'Intempéries hivernales',
  },
  ratings: {
    veryHigh: 'Très élevé',
    relHigh: 'Plutôt élevé',
    relModerate: 'Plutôt modéré',
    relLow: 'Plutôt faible',
    veryLow: 'Très faible',
    none: 'Pas de note',
    na: 'Sans objet',
    insufficient: 'Données insuffisantes',
  },
  aboutHeading: 'Ce que signifient les notes',
  about:
    'La FEMA calcule le risque à partir de la fréquence de chaque aléa, des dégâts qu’il pourrait causer aux bâtiments, aux cultures et aux vies, de la vulnérabilité sociale de la population et de sa capacité à se relever. Les notes comparent les quartiers entre eux ; ce ne sont ni la probabilité d’une catastrophe ni une mesure pour un bâtiment donné. Le pourcentage est la part des secteurs de recensement américains ayant un score plus bas.',
  notWarning:
    'C’est un indice de planification à long terme, pas une alerte. Pour les zones d’assurance inondation, consultez les cartes de la FEMA ; pour les alertes, suivez le National Weather Service et les autorités locales.',
  credit: (v) =>
    `Données : FEMA National Risk Index${v ? ` (version ${v})` : ''}, par secteur de recensement. Œuvre du gouvernement américain, domaine public.`,
};

export const HAZARD_RISK_MESSAGES: Record<Locale, HazardRiskMessages> = { en, es, pt, de, fr };
