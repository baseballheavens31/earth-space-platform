/** Sea temperature and waves (/sea-temperature and twins): Open-Meteo marine forecast. */
import type { Locale } from '../locales';
import type { FromPoint, SwimFeel, Wetsuit } from '../../lib/seaTemp';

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
  vsUsual: (diff: string, warmer: boolean) => string;
  usualSame: string;
  wetsuitLabel: string;
  wetsuit: Record<Wetsuit, string>;
  monthsHeading: string;
  monthsLede: (years: string) => string;
  monthsCols: { month: string; usual: string; range: string; feel: string };
  warmest: (month: string, temp: string) => string;
  swimMonths: (months: string) => string;
  swimNone: string;
  monthsLoading: string;
  monthsUnavailable: string;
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
  metaTitle: 'Sea temperature today, by month, and waves for any coast',
  description:
    'How warm the sea is today at any coast, against the usual; the sea temperature in every month, what wetsuit to wear, and the waves for the next seven days.',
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
  vsUsual: (d, w) => `${d} ${w ? 'warmer' : 'cooler'} than usual for this time of year.`,
  usualSame: 'About usual for this time of year.',
  wetsuitLabel: 'Wetsuit',
  wetsuit: {
    none: 'None needed for most people',
    rash: 'A rash vest or thin 1 to 2 mm top',
    shorty: 'A shorty or 2 mm suit',
    w32: 'A 3/2 mm full suit',
    w43: 'A 4/3 mm full suit, boots if you feel the cold',
    w54: 'A 5/4 mm full suit with boots and gloves',
    w65: 'A 6/5 mm suit with hood, boots and gloves',
  },
  monthsHeading: 'Sea temperature by month',
  monthsLede: (y) => `The usual sea temperature here in each month, from daily satellite and model data for ${y}.`,
  monthsCols: { month: 'Month', usual: 'Usual', range: 'Coolest to warmest year', feel: 'For a swim' },
  warmest: (m, t) => `Warmest in ${m}, at about ${t}.`,
  swimMonths: (ms) => `20 °C (68 °F) or more, comfortable for most swimmers: ${ms}.`,
  swimNone: 'The sea here does not usually reach 20 °C (68 °F), so most swimmers will want a wetsuit all year.',
  monthsLoading: 'Loading past sea temperatures…',
  monthsUnavailable: 'Past sea temperatures could not be loaded. Try again in a few minutes.',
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
  metaTitle: 'Temperatura del agua del mar hoy, por meses y previsión de olas',
  description:
    'A qué temperatura está el mar hoy en cualquier costa frente a lo normal, la temperatura de cada mes, qué neopreno usar y las olas de los próximos siete días.',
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
  vsUsual: (d, w) => `${d} más ${w ? 'cálida' : 'fría'} de lo normal para esta época del año.`,
  usualSame: 'Más o menos lo normal para esta época del año.',
  wetsuitLabel: 'Neopreno',
  wetsuit: {
    none: 'No hace falta para la mayoría',
    rash: 'Una licra o un top fino de 1 a 2 mm',
    shorty: 'Un shorty o traje de 2 mm',
    w32: 'Un traje completo de 3/2 mm',
    w43: 'Un traje completo de 4/3 mm, con escarpines si eres friolero',
    w54: 'Un traje de 5/4 mm con escarpines y guantes',
    w65: 'Un traje de 6/5 mm con capucha, escarpines y guantes',
  },
  monthsHeading: 'Temperatura del mar por meses',
  monthsLede: (y) => `La temperatura habitual del mar aquí cada mes, a partir de datos diarios de satélite y modelo de ${y}.`,
  monthsCols: { month: 'Mes', usual: 'Habitual', range: 'Año más frío a más cálido', feel: 'Para nadar' },
  warmest: (m, t) => `Más cálida en ${m}, con unos ${t}.`,
  swimMonths: (ms) => `20 °C o más, agradable para la mayoría: ${ms}.`,
  swimNone: 'El mar aquí no suele llegar a 20 °C, así que la mayoría querrá neopreno todo el año.',
  monthsLoading: 'Cargando temperaturas del mar de años anteriores…',
  monthsUnavailable: 'No se pudieron cargar las temperaturas pasadas. Vuelve a intentarlo en unos minutos.',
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
  metaTitle: 'Temperatura da água do mar hoje, por mês e previsão de ondas',
  description:
    'Qual a temperatura do mar hoje em qualquer litoral comparada ao normal, a temperatura de cada mês, qual neoprene usar e as ondas dos próximos sete dias.',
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
  vsUsual: (d, w) => `${d} mais ${w ? 'quente' : 'fria'} que o normal para esta época do ano.`,
  usualSame: 'Mais ou menos o normal para esta época do ano.',
  wetsuitLabel: 'Roupa de neoprene',
  wetsuit: {
    none: 'Não é preciso para a maioria',
    rash: 'Uma lycra ou top fino de 1 a 2 mm',
    shorty: 'Um long john curto ou roupa de 2 mm',
    w32: 'Uma roupa longa de 3/2 mm',
    w43: 'Uma roupa longa de 4/3 mm, com botas se você sente frio',
    w54: 'Uma roupa de 5/4 mm com botas e luvas',
    w65: 'Uma roupa de 6/5 mm com capuz, botas e luvas',
  },
  monthsHeading: 'Temperatura do mar por mês',
  monthsLede: (y) => `A temperatura habitual do mar aqui em cada mês, com dados diários de satélite e modelo de ${y}.`,
  monthsCols: { month: 'Mês', usual: 'Habitual', range: 'Ano mais frio ao mais quente', feel: 'Para nadar' },
  warmest: (m, t) => `Mais quente em ${m}, por volta de ${t}.`,
  swimMonths: (ms) => `20 °C ou mais, agradável para a maioria: ${ms}.`,
  swimNone: 'O mar aqui não costuma chegar a 20 °C, então a maioria vai querer neoprene o ano todo.',
  monthsLoading: 'Carregando temperaturas do mar de anos anteriores…',
  monthsUnavailable: 'Não foi possível carregar as temperaturas passadas. Tente de novo em alguns minutos.',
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
  metaTitle: 'Wassertemperatur im Meer heute, nach Monaten und Wellen',
  description:
    'Wie warm das Meer heute an jeder Küste ist, verglichen mit sonst, die Wassertemperatur jedes Monats, welcher Neoprenanzug passt, und die Wellen für sieben Tage.',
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
  vsUsual: (d, w) => `${d} ${w ? 'wärmer' : 'kühler'} als sonst um diese Jahreszeit.`,
  usualSame: 'Etwa wie sonst um diese Jahreszeit.',
  wetsuitLabel: 'Neoprenanzug',
  wetsuit: {
    none: 'Für die meisten nicht nötig',
    rash: 'Ein Lycra-Shirt oder dünnes 1- bis 2-mm-Oberteil',
    shorty: 'Ein Shorty oder 2-mm-Anzug',
    w32: 'Ein 3/2-mm-Fullsuit',
    w43: 'Ein 4/3-mm-Fullsuit, Schuhe, wenn Sie leicht frieren',
    w54: 'Ein 5/4-mm-Anzug mit Schuhen und Handschuhen',
    w65: 'Ein 6/5-mm-Anzug mit Haube, Schuhen und Handschuhen',
  },
  monthsHeading: 'Wassertemperatur nach Monaten',
  monthsLede: (y) => `Die übliche Wassertemperatur hier in jedem Monat, aus täglichen Satelliten- und Modelldaten von ${y}.`,
  monthsCols: { month: 'Monat', usual: 'Üblich', range: 'Kühlstes bis wärmstes Jahr', feel: 'Zum Schwimmen' },
  warmest: (m, t) => `Am wärmsten im ${m}, mit etwa ${t}.`,
  swimMonths: (ms) => `20 °C oder mehr, angenehm für die meisten: ${ms}.`,
  swimNone: 'Das Meer erreicht hier meist keine 20 °C; die meisten wollen das ganze Jahr einen Neoprenanzug.',
  monthsLoading: 'Wassertemperaturen der letzten Jahre werden geladen…',
  monthsUnavailable: 'Die früheren Wassertemperaturen konnten nicht geladen werden. Versuchen Sie es in ein paar Minuten noch einmal.',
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
  metaTitle: 'Température de la mer aujourd’hui, par mois et vagues',
  description:
    'La température de la mer aujourd’hui sur toute côte par rapport à l’habitude, celle de chaque mois, quelle combinaison porter et les vagues sur sept jours.',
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
  vsUsual: (d, w) => `${d} de ${w ? 'plus' : 'moins'} que d’habitude à cette période de l’année.`,
  usualSame: 'À peu près comme d’habitude à cette période de l’année.',
  wetsuitLabel: 'Combinaison',
  wetsuit: {
    none: 'Inutile pour la plupart des gens',
    rash: 'Un lycra ou un haut fin de 1 à 2 mm',
    shorty: 'Un shorty ou une combinaison de 2 mm',
    w32: 'Une intégrale 3/2 mm',
    w43: 'Une intégrale 4/3 mm, des chaussons si vous êtes frileux',
    w54: 'Une 5/4 mm avec chaussons et gants',
    w65: 'Une 6/5 mm avec cagoule, chaussons et gants',
  },
  monthsHeading: 'Température de la mer par mois',
  monthsLede: (y) =>
    `La température habituelle de la mer ici chaque mois, d’après les données quotidiennes de satellite et de modèle pour ${y}.`,
  monthsCols: { month: 'Mois', usual: 'Habituelle', range: 'Année la plus fraîche à la plus chaude', feel: 'Pour se baigner' },
  warmest: (m, t) => `La plus chaude en ${m}, autour de ${t}.`,
  swimMonths: (ms) => `20 °C ou plus, agréable pour la plupart des nageurs : ${ms}.`,
  swimNone: 'La mer n’atteint généralement pas 20 °C ici : la plupart voudront une combinaison toute l’année.',
  monthsLoading: 'Chargement des températures passées de la mer…',
  monthsUnavailable: 'Les températures passées n’ont pas pu être chargées. Réessayez dans quelques minutes.',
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
