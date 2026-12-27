/** Pollen forecast for Europe (/pollen and twins): CAMS European ensemble via Open-Meteo. */
import type { Locale } from '../locales';

export type PollenType = 'alder' | 'birch' | 'grass' | 'mugwort' | 'olive' | 'ragweed';
export type PollenLevel = 'none' | 'low' | 'moderate' | 'high';

export interface PollenMessages {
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
  offSeason: string;
  types: Record<PollenType, string>;
  levels: Record<PollenLevel, string>;
  peak: (n: string) => string;
  day: string;
  scaleHeading: string;
  scale: string;
  healthNote: string;
  credit: string;
}

const en: PollenMessages = {
  path: '/pollen',
  home: 'Home',
  crumb: 'Pollen forecast',
  metaTitle: 'Pollen forecast for Europe: birch, grass, olive, ragweed',
  description:
    'The pollen forecast for the next four days anywhere in Europe: alder, birch, grass, mugwort, olive and ragweed, from the Copernicus CAMS forecast.',
  title: 'Pollen forecast',
  lede: 'How much tree, grass and weed pollen is expected in the air over the next four days, for any place in Europe.',
  loading: 'Loading the pollen forecast…',
  unavailable: 'The pollen forecast is unavailable',
  retry: 'Try again in a few minutes.',
  outside:
    'The pollen forecast covers Europe, from Portugal and Iceland to western Russia, and the Mediterranean coast of Africa. There is no free, openly licensed pollen forecast for other regions yet.',
  offSeason: 'No pollen expected in the next four days. Outside the season, pollen is forecast only once plants start flowering.',
  types: { alder: 'Alder', birch: 'Birch', grass: 'Grass', mugwort: 'Mugwort', olive: 'Olive', ragweed: 'Ragweed' },
  levels: { none: 'None', low: 'Low', moderate: 'Moderate', high: 'High' },
  peak: (n) => `up to ${n} grains/m³`,
  day: 'Day',
  scaleHeading: 'What the levels mean',
  scale:
    'Levels use the thresholds of the European Academy of Allergy and Clinical Immunology, as on the EU’s pollen viewer. For alder, birch, olive and mugwort, 10 grains per cubic metre of air marks the pollen season and 100 the peak; for grass and ragweed, 3 and 50. Moderate means within the season, high means peak levels. The highest hour of each day is shown.',
  healthNote: 'Sensitive people can react even to low levels. If you have asthma, follow your own care plan.',
  credit: 'Forecast: CAMS European air quality ensemble (Copernicus Atmosphere Monitoring Service) via Open-Meteo.',
};

const es: PollenMessages = {
  path: '/es/polen',
  home: 'Inicio',
  crumb: 'Previsión de polen',
  metaTitle: 'Previsión de polen en Europa: gramíneas, olivo, abedul, ambrosía',
  description:
    'La previsión de polen de los próximos cuatro días en cualquier lugar de Europa: aliso, abedul, gramíneas, artemisa, olivo y ambrosía, según Copernicus CAMS.',
  title: 'Previsión de polen',
  lede: 'Cuánto polen de árboles, gramíneas y malezas se espera en el aire en los próximos cuatro días, en cualquier lugar de Europa.',
  loading: 'Cargando la previsión de polen…',
  unavailable: 'La previsión de polen no está disponible',
  retry: 'Vuelve a intentarlo en unos minutos.',
  outside:
    'La previsión de polen cubre Europa, de Portugal e Islandia al oeste de Rusia, y la costa mediterránea de África. No incluye las Canarias. Todavía no hay una previsión de polen gratuita y de licencia abierta para otras regiones.',
  offSeason:
    'No se espera polen en los próximos cuatro días. Fuera de temporada, el polen solo se pronostica cuando las plantas empiezan a florecer.',
  types: { alder: 'Aliso', birch: 'Abedul', grass: 'Gramíneas', mugwort: 'Artemisa', olive: 'Olivo', ragweed: 'Ambrosía' },
  levels: { none: 'Nulo', low: 'Bajo', moderate: 'Moderado', high: 'Alto' },
  peak: (n) => `hasta ${n} granos/m³`,
  day: 'Día',
  scaleHeading: 'Qué significan los niveles',
  scale:
    'Los niveles usan los umbrales de la Academia Europea de Alergia e Inmunología Clínica, como el visor de polen de la UE. Para aliso, abedul, olivo y artemisa, 10 granos por metro cúbico de aire marcan la temporada de polen y 100 el pico; para gramíneas y ambrosía, 3 y 50. Moderado significa dentro de la temporada y alto, niveles de pico. Se muestra la hora más alta de cada día.',
  healthNote: 'Las personas sensibles pueden reaccionar incluso con niveles bajos. Si tienes asma, sigue tu propio plan de tratamiento.',
  credit: 'Previsión: conjunto europeo de calidad del aire de CAMS (Servicio de Vigilancia Atmosférica de Copernicus) vía Open-Meteo.',
};

const pt: PollenMessages = {
  path: '/pt/polen',
  home: 'Início',
  crumb: 'Previsão de pólen',
  metaTitle: 'Previsão de pólen na Europa: gramíneas, oliveira, bétula',
  description:
    'A previsão de pólen para os próximos quatro dias em qualquer lugar da Europa: amieiro, bétula, gramíneas, artemísia, oliveira e ambrósia, do Copernicus CAMS.',
  title: 'Previsão de pólen',
  lede: 'Quanto pólen de árvores, gramíneas e ervas é esperado no ar nos próximos quatro dias, em qualquer lugar da Europa.',
  loading: 'Carregando a previsão de pólen…',
  unavailable: 'A previsão de pólen não está disponível',
  retry: 'Tente de novo em alguns minutos.',
  outside:
    'A previsão de pólen cobre a Europa, de Portugal e da Islândia ao oeste da Rússia, e a costa mediterrânea da África. Ainda não há uma previsão de pólen gratuita e de licença aberta para outras regiões, incluindo o Brasil.',
  offSeason:
    'Nenhum pólen esperado nos próximos quatro dias. Fora da temporada, o pólen só é previsto quando as plantas começam a florescer.',
  types: { alder: 'Amieiro', birch: 'Bétula', grass: 'Gramíneas', mugwort: 'Artemísia', olive: 'Oliveira', ragweed: 'Ambrósia' },
  levels: { none: 'Nenhum', low: 'Baixo', moderate: 'Moderado', high: 'Alto' },
  peak: (n) => `até ${n} grãos/m³`,
  day: 'Dia',
  scaleHeading: 'O que significam os níveis',
  scale:
    'Os níveis usam os limites da Academia Europeia de Alergia e Imunologia Clínica, como o visualizador de pólen da UE. Para amieiro, bétula, oliveira e artemísia, 10 grãos por metro cúbico de ar marcam a temporada de pólen e 100 o pico; para gramíneas e ambrósia, 3 e 50. Moderado significa dentro da temporada e alto, níveis de pico. É mostrada a hora mais alta de cada dia.',
  healthNote: 'Pessoas sensíveis podem reagir mesmo a níveis baixos. Se você tem asma, siga o seu plano de tratamento.',
  credit: 'Previsão: conjunto europeu de qualidade do ar do CAMS (Serviço de Monitoramento da Atmosfera Copernicus) via Open-Meteo.',
};

const de: PollenMessages = {
  path: '/de/pollenflug',
  home: 'Startseite',
  crumb: 'Pollenflug',
  metaTitle: 'Pollenflug-Vorhersage für Europa: Birke, Gräser, Erle, Ambrosia',
  description:
    'Die Pollenflug-Vorhersage für die nächsten vier Tage überall in Europa: Erle, Birke, Gräser, Beifuß, Olive und Ambrosia, aus der Copernicus-CAMS-Vorhersage.',
  title: 'Pollenflug-Vorhersage',
  lede: 'Wie viele Baum-, Gräser- und Kräuterpollen in den nächsten vier Tagen in der Luft erwartet werden, für jeden Ort in Europa.',
  loading: 'Pollenflug-Vorhersage wird geladen…',
  unavailable: 'Die Pollenflug-Vorhersage ist nicht verfügbar',
  retry: 'Versuchen Sie es in einigen Minuten noch einmal.',
  outside:
    'Die Pollenflug-Vorhersage deckt Europa ab, von Portugal und Island bis ins westliche Russland, dazu die Mittelmeerküste Afrikas. Für andere Regionen gibt es noch keine kostenlose, offen lizenzierte Vorhersage.',
  offSeason:
    'In den nächsten vier Tagen werden keine Pollen erwartet. Außerhalb der Saison werden Pollen erst vorhergesagt, wenn die Pflanzen blühen.',
  types: { alder: 'Erle', birch: 'Birke', grass: 'Gräser', mugwort: 'Beifuß', olive: 'Olive', ragweed: 'Ambrosia' },
  levels: { none: 'Keine', low: 'Gering', moderate: 'Mäßig', high: 'Stark' },
  peak: (n) => `bis ${n} Körner/m³`,
  day: 'Tag',
  scaleHeading: 'Was die Stufen bedeuten',
  scale:
    'Die Stufen folgen den Grenzwerten der Europäischen Akademie für Allergologie und klinische Immunologie, wie der Pollen-Viewer der EU. Für Erle, Birke, Olive und Beifuß markieren 10 Körner pro Kubikmeter Luft die Pollensaison und 100 die Spitze; für Gräser und Ambrosia 3 und 50. Mäßig heißt innerhalb der Saison, stark heißt Spitzenwerte. Gezeigt wird die stärkste Stunde jedes Tages.',
  healthNote:
    'Empfindliche Menschen können schon auf geringe Werte reagieren. Wenn Sie Asthma haben, folgen Sie Ihrem eigenen Behandlungsplan.',
  credit: 'Vorhersage: CAMS-Ensemble für die europäische Luftqualität (Copernicus-Dienst zur Überwachung der Atmosphäre) über Open-Meteo.',
};

const fr: PollenMessages = {
  path: '/fr/pollens',
  home: 'Accueil',
  crumb: 'Prévision des pollens',
  metaTitle: 'Prévision des pollens en Europe : bouleau, graminées, ambroisie',
  description:
    'La prévision des pollens pour les quatre prochains jours partout en Europe : aulne, bouleau, graminées, armoise, olivier et ambroisie, d’après Copernicus CAMS.',
  title: 'Prévision des pollens',
  lede: 'La quantité de pollens d’arbres, de graminées et d’herbacées attendue dans l’air ces quatre prochains jours, pour n’importe quel lieu d’Europe.',
  loading: 'Chargement de la prévision des pollens…',
  unavailable: 'La prévision des pollens n’est pas disponible',
  retry: 'Réessayez dans quelques minutes.',
  outside:
    'La prévision des pollens couvre l’Europe, du Portugal et de l’Islande à l’ouest de la Russie, ainsi que la côte méditerranéenne de l’Afrique. Il n’existe pas encore de prévision gratuite et sous licence ouverte pour les autres régions.',
  offSeason: 'Aucun pollen attendu ces quatre prochains jours. Hors saison, les pollens ne sont prévus qu’une fois les plantes en fleur.',
  types: { alder: 'Aulne', birch: 'Bouleau', grass: 'Graminées', mugwort: 'Armoise', olive: 'Olivier', ragweed: 'Ambroisie' },
  levels: { none: 'Nul', low: 'Faible', moderate: 'Modéré', high: 'Élevé' },
  peak: (n) => `jusqu’à ${n} grains/m³`,
  day: 'Jour',
  scaleHeading: 'Ce que signifient les niveaux',
  scale:
    'Les niveaux suivent les seuils de l’Académie européenne d’allergologie et d’immunologie clinique, comme la visionneuse de pollens de l’UE. Pour l’aulne, le bouleau, l’olivier et l’armoise, 10 grains par mètre cube d’air marquent la saison pollinique et 100 le pic ; pour les graminées et l’ambroisie, 3 et 50. Modéré signifie en pleine saison, élevé signifie des niveaux de pic. L’heure la plus chargée de chaque jour est affichée.',
  healthNote:
    'Les personnes sensibles peuvent réagir même à de faibles niveaux. Si vous êtes asthmatique, suivez votre propre plan de soins.',
  credit: 'Prévision : ensemble européen de qualité de l’air du CAMS (service Copernicus de surveillance de l’atmosphère) via Open-Meteo.',
};

export const POLLEN_MESSAGES: Record<Locale, PollenMessages> = { en, es, pt, de, fr };
