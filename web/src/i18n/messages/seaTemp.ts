/** Sea temperature and waves (/sea-temperature and twins): Open-Meteo marine forecast. */
import type { Locale } from '../locales';
import type { FromPoint, SwimFeel } from '../../lib/seaTemp';

export interface SeaTempMessages {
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
  noSea: string;
  nowHeading: string;
  waterTemp: string;
  waves: string;
  waveLine: (height: string, from: string, period: string) => string;
  calm: string;
  offshore: (km: string) => string;
  feel: Record<SwimFeel, string>;
  weekHeading: string;
  cols: { day: string; water: string; waves: string; from: string; period: string };
  from: Record<FromPoint, string>;
  safetyHeading: string;
  safety: string;
  howHeading: string;
  how: string;
  credit: string;
}

const en: SeaTempMessages = {
  path: '/sea-temperature',
  home: 'Home',
  crumb: 'Sea temperature',
  metaTitle: 'Sea temperature today and wave forecast for any coast',
  description:
    'How warm the sea is today at any coast in the world, how it will feel for a swim, and the wave height, direction and period for the next seven days.',
  title: 'Sea temperature and waves',
  lede: 'How warm the sea is near you today, and how big the waves will be this week.',
  loading: 'Loading the sea forecast…',
  unavailable: 'The sea forecast is unavailable',
  retry: 'Try again in a few minutes.',
  noSea: 'There is no sea at this spot in the ocean model. Pick a place on the coast, or a beach.',
  nowHeading: 'Right now',
  waterTemp: 'Water temperature',
  waves: 'Waves',
  waveLine: (h, f, p) => `${h} from the ${f}, every ${p}`,
  calm: 'Almost calm',
  offshore: (km) => `For the sea about ${km} offshore.`,
  feel: {
    icy: 'Very cold: dangerous without a wetsuit, even for a short dip.',
    cold: 'Cold: cold-water shock is likely; most swimmers want a wetsuit.',
    cool: 'Cool: bracing at first, comfortable for many once moving.',
    mild: 'Mild: comfortable for most swimmers.',
    warm: 'Warm: like a heated pool.',
  },
  weekHeading: 'The next seven days',
  cols: { day: 'Day', water: 'Water', waves: 'Highest waves', from: 'From', period: 'Period' },
  from: { N: 'north', NE: 'north-east', E: 'east', SE: 'south-east', S: 'south', SW: 'south-west', W: 'west', NW: 'north-west' },
  safetyHeading: 'Before you swim',
  safety:
    'These are values for the open sea, not a beach safety report. Rip currents, shore breaks and water quality are not shown. Swim where lifeguards are on duty and follow their flags.',
  howHeading: 'Where the numbers come from',
  how: 'Sea surface temperature and waves come from ocean forecast models run by Météo-France, ECMWF and others, combined by Open-Meteo on a grid of about 5 to 25 km. Near the shore, in bays and in harbours the water can be a few degrees warmer or colder, and waves smaller, than the model shows. Wave height is the significant height: the average of the highest third of waves. Some waves are bigger.',
  credit: 'Marine forecast: Open-Meteo (Météo-France, ECMWF, DWD and NOAA models), CC BY 4.0.',
};

const es: SeaTempMessages = {
  path: '/es/temperatura-del-mar',
  home: 'Inicio',
  crumb: 'Temperatura del mar',
  metaTitle: 'Temperatura del agua del mar hoy y previsión de olas',
  description:
    'A qué temperatura está el mar hoy en cualquier costa del mundo, qué sensación dará al bañarse, y la altura, dirección y periodo de las olas para siete días.',
  title: 'Temperatura del mar y olas',
  lede: 'A qué temperatura está hoy el mar cerca de ti y cómo serán las olas esta semana.',
  loading: 'Cargando la previsión del mar…',
  unavailable: 'La previsión del mar no está disponible',
  retry: 'Vuelve a intentarlo en unos minutos.',
  noSea: 'En este punto no hay mar en el modelo oceánico. Elige un lugar de la costa o una playa.',
  nowHeading: 'Ahora',
  waterTemp: 'Temperatura del agua',
  waves: 'Olas',
  waveLine: (h, f, p) => `${h} del ${f}, cada ${p}`,
  calm: 'Casi en calma',
  offshore: (km) => `Para el mar a unos ${km} de la costa.`,
  feel: {
    icy: 'Muy fría: peligrosa sin traje de neopreno, incluso para un baño corto.',
    cold: 'Fría: es probable el choque por agua fría; la mayoría prefiere neopreno.',
    cool: 'Fresca: impresiona al entrar, agradable para muchos una vez en movimiento.',
    mild: 'Templada: agradable para la mayoría.',
    warm: 'Cálida: como una piscina climatizada.',
  },
  weekHeading: 'Los próximos siete días',
  cols: { day: 'Día', water: 'Agua', waves: 'Olas máximas', from: 'Procedencia', period: 'Periodo' },
  from: { N: 'norte', NE: 'noreste', E: 'este', SE: 'sureste', S: 'sur', SW: 'suroeste', W: 'oeste', NW: 'noroeste' },
  safetyHeading: 'Antes de bañarte',
  safety:
    'Son valores para mar abierto, no un parte de seguridad de la playa. No incluyen corrientes de resaca, rompientes ni calidad del agua. Báñate donde haya socorristas y respeta sus banderas.',
  howHeading: 'De dónde salen los datos',
  how: 'La temperatura del mar y las olas proceden de modelos oceánicos de Météo-France, el ECMWF y otros, combinados por Open-Meteo en una malla de unos 5 a 25 km. Cerca de la orilla, en bahías y puertos, el agua puede estar unos grados más cálida o más fría, y las olas ser más pequeñas, que en el modelo. La altura de ola es la significativa: la media del tercio de olas más altas. Algunas olas son mayores.',
  credit: 'Previsión marina: Open-Meteo (modelos de Météo-France, ECMWF, DWD y NOAA), CC BY 4.0.',
};

const pt: SeaTempMessages = {
  path: '/pt/temperatura-do-mar',
  home: 'Início',
  crumb: 'Temperatura do mar',
  metaTitle: 'Temperatura da água do mar hoje e previsão de ondas',
  description:
    'Qual a temperatura do mar hoje em qualquer litoral do mundo, como vai ser o banho, e a altura, direção e período das ondas nos próximos sete dias.',
  title: 'Temperatura do mar e ondas',
  lede: 'Qual a temperatura do mar perto de você hoje e como vão estar as ondas nesta semana.',
  loading: 'Carregando a previsão do mar…',
  unavailable: 'A previsão do mar não está disponível',
  retry: 'Tente de novo em alguns minutos.',
  noSea: 'Não há mar neste ponto no modelo oceânico. Escolha um lugar no litoral ou uma praia.',
  nowHeading: 'Agora',
  waterTemp: 'Temperatura da água',
  waves: 'Ondas',
  waveLine: (h, f, p) => `${h} vindas ${f}, a cada ${p}`,
  calm: 'Quase calmo',
  offshore: (km) => `Para o mar a cerca de ${km} da costa.`,
  feel: {
    icy: 'Muito fria: perigosa sem roupa de neoprene, mesmo para um mergulho rápido.',
    cold: 'Fria: o choque térmico é provável; a maioria prefere neoprene.',
    cool: 'Fresca: dá um susto no início, agradável para muitos depois de nadar um pouco.',
    mild: 'Agradável: confortável para a maioria.',
    warm: 'Quente: como uma piscina aquecida.',
  },
  weekHeading: 'Os próximos sete dias',
  cols: { day: 'Dia', water: 'Água', waves: 'Ondas máximas', from: 'Direção', period: 'Período' },
  from: {
    N: 'do norte',
    NE: 'do nordeste',
    E: 'do leste',
    SE: 'do sudeste',
    S: 'do sul',
    SW: 'do sudoeste',
    W: 'do oeste',
    NW: 'do noroeste',
  },
  safetyHeading: 'Antes de entrar no mar',
  safety:
    'São valores de mar aberto, não um boletim de segurança da praia. Correntes de retorno, arrebentação e qualidade da água não aparecem aqui. Nade onde houver salva-vidas e respeite as bandeiras.',
  howHeading: 'De onde vêm os números',
  how: 'A temperatura do mar e as ondas vêm de modelos oceânicos da Météo-France, do ECMWF e de outros, combinados pelo Open-Meteo numa grade de cerca de 5 a 25 km. Perto da praia, em baías e portos, a água pode estar alguns graus mais quente ou mais fria, e as ondas menores, do que no modelo. A altura de onda é a significativa: a média do terço de ondas mais altas. Algumas ondas são maiores.',
  credit: 'Previsão marinha: Open-Meteo (modelos da Météo-France, ECMWF, DWD e NOAA), CC BY 4.0.',
};

const de: SeaTempMessages = {
  path: '/de/wassertemperatur-meer',
  home: 'Startseite',
  crumb: 'Wassertemperatur im Meer',
  metaTitle: 'Wassertemperatur im Meer heute und Wellenvorhersage',
  description:
    'Wie warm das Meer heute an jeder Küste der Welt ist, wie sich das Baden anfühlt, und Wellenhöhe, Richtung und Periode für die nächsten sieben Tage.',
  title: 'Wassertemperatur und Wellen',
  lede: 'Wie warm das Meer in Ihrer Nähe heute ist und wie hoch die Wellen diese Woche werden.',
  loading: 'Meeresvorhersage wird geladen…',
  unavailable: 'Die Meeresvorhersage ist nicht erreichbar',
  retry: 'Versuchen Sie es in ein paar Minuten noch einmal.',
  noSea: 'An dieser Stelle gibt es im Ozeanmodell kein Meer. Wählen Sie einen Ort an der Küste oder einen Strand.',
  nowHeading: 'Jetzt',
  waterTemp: 'Wassertemperatur',
  waves: 'Wellen',
  waveLine: (h, f, p) => `${h} aus ${f}, alle ${p}`,
  calm: 'Fast ruhig',
  offshore: (km) => `Für das Meer etwa ${km} vor der Küste.`,
  feel: {
    icy: 'Sehr kalt: ohne Neoprenanzug gefährlich, selbst für kurzes Baden.',
    cold: 'Kalt: Kälteschock ist wahrscheinlich, die meisten wollen einen Neoprenanzug.',
    cool: 'Frisch: anfangs kühl, für viele angenehm, sobald man schwimmt.',
    mild: 'Angenehm: für die meisten gut zum Schwimmen.',
    warm: 'Warm: wie ein beheiztes Becken.',
  },
  weekHeading: 'Die nächsten sieben Tage',
  cols: { day: 'Tag', water: 'Wasser', waves: 'Höchste Wellen', from: 'Richtung', period: 'Periode' },
  from: { N: 'Norden', NE: 'Nordosten', E: 'Osten', SE: 'Südosten', S: 'Süden', SW: 'Südwesten', W: 'Westen', NW: 'Nordwesten' },
  safetyHeading: 'Vor dem Baden',
  safety:
    'Das sind Werte für das offene Meer, kein Sicherheitsbericht für den Strand. Brandungsrückströmungen, Shorebreak und Wasserqualität sind nicht enthalten. Baden Sie dort, wo Rettungsschwimmer Dienst haben, und achten Sie auf ihre Flaggen.',
  howHeading: 'Woher die Zahlen kommen',
  how: 'Wassertemperatur und Wellen stammen aus Ozeanmodellen von Météo-France, EZMW und anderen, die Open-Meteo auf einem Raster von etwa 5 bis 25 km zusammenführt. In Strandnähe, in Buchten und Häfen kann das Wasser einige Grad wärmer oder kälter und die Wellen kleiner sein als im Modell. Die Wellenhöhe ist die signifikante Höhe: der Mittelwert des höchsten Drittels der Wellen. Einzelne Wellen sind höher.',
  credit: 'Meeresvorhersage: Open-Meteo (Modelle von Météo-France, EZMW, DWD und NOAA), CC BY 4.0.',
};

const fr: SeaTempMessages = {
  path: '/fr/temperature-de-la-mer',
  home: 'Accueil',
  crumb: 'Température de la mer',
  metaTitle: 'Température de l’eau de mer aujourd’hui et prévision des vagues',
  description:
    'La température de la mer aujourd’hui sur toutes les côtes du monde, la sensation à la baignade, et la hauteur, direction et période des vagues sur sept jours.',
  title: 'Température de la mer et vagues',
  lede: 'La température de la mer près de chez vous aujourd’hui, et la taille des vagues cette semaine.',
  loading: 'Chargement de la prévision marine…',
  unavailable: 'La prévision marine est indisponible',
  retry: 'Réessayez dans quelques minutes.',
  noSea: 'Il n’y a pas de mer à cet endroit dans le modèle océanique. Choisissez un lieu sur la côte ou une plage.',
  nowHeading: 'En ce moment',
  waterTemp: 'Température de l’eau',
  waves: 'Vagues',
  waveLine: (h, f, p) => `${h} venant ${f}, toutes les ${p}`,
  calm: 'Presque calme',
  offshore: (km) => `Pour la mer à environ ${km} au large.`,
  feel: {
    icy: 'Très froide : dangereuse sans combinaison, même pour une courte baignade.',
    cold: 'Froide : choc thermique probable, la plupart des nageurs veulent une combinaison.',
    cool: 'Fraîche : saisissante au début, agréable pour beaucoup une fois en mouvement.',
    mild: 'Douce : agréable pour la plupart des nageurs.',
    warm: 'Chaude : comme une piscine chauffée.',
  },
  weekHeading: 'Les sept prochains jours',
  cols: { day: 'Jour', water: 'Eau', waves: 'Vagues max.', from: 'Provenance', period: 'Période' },
  from: {
    N: 'du nord',
    NE: 'du nord-est',
    E: 'de l’est',
    SE: 'du sud-est',
    S: 'du sud',
    SW: 'du sud-ouest',
    W: 'de l’ouest',
    NW: 'du nord-ouest',
  },
  safetyHeading: 'Avant de vous baigner',
  safety:
    'Ce sont des valeurs pour la pleine mer, pas un bulletin de sécurité de plage. Les courants d’arrachement, le shorebreak et la qualité de l’eau n’y figurent pas. Baignez-vous dans les zones surveillées et respectez les drapeaux.',
  howHeading: 'D’où viennent les chiffres',
  how: 'La température de surface et les vagues viennent des modèles océaniques de Météo-France, du CEPMMT et d’autres, combinés par Open-Meteo sur une grille d’environ 5 à 25 km. Près du rivage, dans les baies et les ports, l’eau peut être de quelques degrés plus chaude ou plus froide, et les vagues plus petites, que dans le modèle. La hauteur indiquée est la hauteur significative : la moyenne du tiers des vagues les plus hautes. Certaines vagues sont plus grandes.',
  credit: 'Prévision marine : Open-Meteo (modèles de Météo-France, CEPMMT, DWD et NOAA), CC BY 4.0.',
};

export const SEA_TEMP_MESSAGES: Record<Locale, SeaTempMessages> = { en, es, pt, de, fr };
