/** "Feels like" calculator: wind chill and heat index (/feels-like-temperature and twins). */
import type { Locale } from '../locales';
import type { ColdLevel, HeatLevel } from '../../lib/feelsLike';

export interface FeelsLikeMessages {
  path: string;
  home: string;
  crumb: string;
  metaTitle: string;
  description: string;
  title: string;
  lede: string;
  unitsLabel: string;
  metric: string;
  imperial: string;
  tempLabel: string;
  windLabel: string;
  humidityLabel: string;
  feelsLike: (value: string) => string;
  byWind: string;
  byHeat: string;
  same: string;
  calmNote: string;
  outOfRange: string;
  heat: Record<HeatLevel, string>;
  cold: Record<ColdLevel, string>;
  howHeading: string;
  how: string;
  limits: string;
  credit: string;
}

const en: FeelsLikeMessages = {
  path: '/feels-like-temperature',
  home: 'Home',
  crumb: 'Feels-like temperature',
  metaTitle: 'Feels-like temperature calculator: wind chill and heat index',
  description:
    'Work out the feels-like temperature: wind chill from temperature and wind, heat index from temperature and humidity, with frostbite and heat warnings.',
  title: 'Feels-like temperature',
  lede: 'Enter the temperature with the wind or the humidity to see how cold or how hot it really feels.',
  unitsLabel: 'Units',
  metric: '°C, km/h',
  imperial: '°F, mph',
  tempLabel: 'Air temperature',
  windLabel: 'Wind speed',
  humidityLabel: 'Relative humidity (%)',
  feelsLike: (v) => `Feels like ${v}`,
  byWind: 'Wind chill: the wind carries heat away from skin faster.',
  byHeat: 'Heat index: humid air slows the cooling from sweat.',
  same: 'Between about 10 °C and 27 °C (50 °F and 80 °F) neither wind chill nor heat index applies, so it feels like the air temperature.',
  calmNote: 'Wind chill needs some wind: above 5 km/h (3 mph).',
  outOfRange: 'Enter an air temperature between -60 °C and 50 °C (-76 °F and 122 °F); the formulas are not meant for anything outside that.',
  heat: {
    caution: 'Caution: tiredness is possible with long exposure and activity.',
    extremeCaution: 'Extreme caution: heat cramps and heat exhaustion are possible.',
    danger: 'Danger: heat cramps and heat exhaustion are likely; heat stroke is possible with long exposure.',
    extremeDanger: 'Extreme danger: heat stroke is highly likely.',
  },
  cold: {
    cold: 'Cold: dress in layers and cover exposed skin.',
    frost30: 'Frostbite risk: exposed skin can freeze in 10 to 30 minutes.',
    frost10: 'High frostbite risk: exposed skin can freeze in 5 to 10 minutes.',
    frost5: 'Very high frostbite risk: exposed skin can freeze in under 5 minutes.',
  },
  howHeading: 'How it is worked out',
  how: 'Wind chill uses the formula adopted in 2001 by the US National Weather Service and Environment Canada, for wind measured 10 m above the ground; it applies at 10 °C (50 °F) or colder. The heat index uses the National Weather Service’s regression, for temperatures of 27 °C (80 °F) or more, measured in the shade. Warning bands follow the National Weather Service for heat and Environment Canada for frostbite.',
  limits:
    'Direct sun can make it feel up to 8 °C (15 °F) hotter than the heat index. Children, older people and anyone unwell are at risk sooner. Follow your local weather service’s warnings.',
  credit: 'Formulas: US National Weather Service and Environment Canada.',
};

const es: FeelsLikeMessages = {
  path: '/es/sensacion-termica',
  home: 'Inicio',
  crumb: 'Sensación térmica',
  metaTitle: 'Calculadora de sensación térmica: viento y humedad',
  description:
    'Calcula la sensación térmica: el enfriamiento por viento a partir de temperatura y viento, y el índice de calor a partir de temperatura y humedad, con avisos.',
  title: 'Sensación térmica',
  lede: 'Introduce la temperatura con el viento o la humedad para ver cuánto frío o calor se siente de verdad.',
  unitsLabel: 'Unidades',
  metric: '°C, km/h',
  imperial: '°F, mph',
  tempLabel: 'Temperatura del aire',
  windLabel: 'Velocidad del viento',
  humidityLabel: 'Humedad relativa (%)',
  feelsLike: (v) => `Sensación de ${v}`,
  byWind: 'Enfriamiento por viento: el viento se lleva antes el calor de la piel.',
  byHeat: 'Índice de calor: el aire húmedo frena el enfriamiento por el sudor.',
  same: 'Entre unos 10 °C y 27 °C no se aplican ni el enfriamiento por viento ni el índice de calor, así que la sensación es la temperatura del aire.',
  calmNote: 'El enfriamiento por viento necesita algo de viento: más de 5 km/h.',
  outOfRange: 'Introduce una temperatura del aire entre -60 °C y 50 °C; las fórmulas no sirven fuera de ese rango.',
  heat: {
    caution: 'Precaución: puede haber fatiga con exposición y actividad prolongadas.',
    extremeCaution: 'Precaución extrema: pueden darse calambres y agotamiento por calor.',
    danger: 'Peligro: los calambres y el agotamiento por calor son probables; el golpe de calor es posible con exposición prolongada.',
    extremeDanger: 'Peligro extremo: el golpe de calor es muy probable.',
  },
  cold: {
    cold: 'Frío: abrígate por capas y cubre la piel expuesta.',
    frost30: 'Riesgo de congelación: la piel expuesta puede congelarse en 10 a 30 minutos.',
    frost10: 'Riesgo alto de congelación: la piel expuesta puede congelarse en 5 a 10 minutos.',
    frost5: 'Riesgo muy alto de congelación: la piel expuesta puede congelarse en menos de 5 minutos.',
  },
  howHeading: 'Cómo se calcula',
  how: 'El enfriamiento por viento usa la fórmula adoptada en 2001 por el Servicio Meteorológico Nacional de EE. UU. y el servicio meteorológico de Canadá, para viento medido a 10 m del suelo; se aplica a 10 °C o menos. El índice de calor usa la regresión del Servicio Meteorológico Nacional, para 27 °C o más, medidos a la sombra. Los niveles de aviso siguen al servicio de EE. UU. para el calor y al de Canadá para la congelación.',
  limits:
    'El sol directo puede hacer que se sientan hasta 8 °C más que el índice de calor. Los niños, las personas mayores y quien esté enfermo corren riesgo antes. Sigue los avisos de tu servicio meteorológico.',
  credit: 'Fórmulas: Servicio Meteorológico Nacional de EE. UU. y Environment Canada.',
};

const pt: FeelsLikeMessages = {
  path: '/pt/sensacao-termica',
  home: 'Início',
  crumb: 'Sensação térmica',
  metaTitle: 'Calculadora de sensação térmica: vento e umidade',
  description:
    'Calcule a sensação térmica: o resfriamento pelo vento a partir de temperatura e vento, e o índice de calor a partir de temperatura e umidade, com alertas.',
  title: 'Sensação térmica',
  lede: 'Informe a temperatura com o vento ou a umidade para ver quanto frio ou calor realmente se sente.',
  unitsLabel: 'Unidades',
  metric: '°C, km/h',
  imperial: '°F, mph',
  tempLabel: 'Temperatura do ar',
  windLabel: 'Velocidade do vento',
  humidityLabel: 'Umidade relativa (%)',
  feelsLike: (v) => `Sensação de ${v}`,
  byWind: 'Resfriamento pelo vento: o vento tira o calor da pele mais rápido.',
  byHeat: 'Índice de calor: o ar úmido atrapalha o resfriamento pelo suor.',
  same: 'Entre cerca de 10 °C e 27 °C não se aplicam nem o resfriamento pelo vento nem o índice de calor, então a sensação é a temperatura do ar.',
  calmNote: 'O resfriamento pelo vento precisa de algum vento: acima de 5 km/h.',
  outOfRange: 'Informe uma temperatura do ar entre -60 °C e 50 °C; as fórmulas não valem fora dessa faixa.',
  heat: {
    caution: 'Atenção: pode haver cansaço com exposição e atividade prolongadas.',
    extremeCaution: 'Atenção extrema: cãibras e exaustão pelo calor são possíveis.',
    danger: 'Perigo: cãibras e exaustão pelo calor são prováveis; insolação é possível com exposição prolongada.',
    extremeDanger: 'Perigo extremo: insolação é muito provável.',
  },
  cold: {
    cold: 'Frio: vista-se em camadas e cubra a pele exposta.',
    frost30: 'Risco de congelamento: a pele exposta pode congelar em 10 a 30 minutos.',
    frost10: 'Risco alto de congelamento: a pele exposta pode congelar em 5 a 10 minutos.',
    frost5: 'Risco muito alto de congelamento: a pele exposta pode congelar em menos de 5 minutos.',
  },
  howHeading: 'Como é calculado',
  how: 'O resfriamento pelo vento usa a fórmula adotada em 2001 pelo Serviço Nacional de Meteorologia dos EUA e pelo serviço meteorológico do Canadá, para vento medido a 10 m do chão; vale a 10 °C ou menos. O índice de calor usa a regressão do Serviço Nacional de Meteorologia, para 27 °C ou mais, medidos à sombra. Os níveis de alerta seguem o serviço dos EUA para o calor e o do Canadá para o congelamento.',
  limits:
    'O sol direto pode fazer a sensação ficar até 8 °C acima do índice de calor. Crianças, idosos e pessoas doentes correm risco antes. Siga os alertas do serviço de meteorologia da sua região.',
  credit: 'Fórmulas: Serviço Nacional de Meteorologia dos EUA e Environment Canada.',
};

const de: FeelsLikeMessages = {
  path: '/de/gefuehlte-temperatur',
  home: 'Startseite',
  crumb: 'Gefühlte Temperatur',
  metaTitle: 'Gefühlte Temperatur berechnen: Windchill und Hitzeindex',
  description:
    'Berechnen Sie die gefühlte Temperatur: Windchill aus Temperatur und Wind, Hitzeindex aus Temperatur und Luftfeuchte, mit Hinweisen zu Erfrierung und Hitze.',
  title: 'Gefühlte Temperatur',
  lede: 'Geben Sie die Temperatur mit Wind oder Luftfeuchte ein und sehen Sie, wie kalt oder heiß es sich wirklich anfühlt.',
  unitsLabel: 'Einheiten',
  metric: '°C, km/h',
  imperial: '°F, mph',
  tempLabel: 'Lufttemperatur',
  windLabel: 'Windgeschwindigkeit',
  humidityLabel: 'Relative Luftfeuchte (%)',
  feelsLike: (v) => `Gefühlt ${v}`,
  byWind: 'Windchill: Der Wind trägt die Wärme schneller von der Haut weg.',
  byHeat: 'Hitzeindex: Feuchte Luft bremst die Kühlung durch Schweiß.',
  same: 'Zwischen etwa 10 °C und 27 °C gelten weder Windchill noch Hitzeindex, gefühlt ist es also so warm wie die Luft.',
  calmNote: 'Windchill braucht etwas Wind: mehr als 5 km/h.',
  outOfRange: 'Geben Sie eine Lufttemperatur zwischen -60 °C und 50 °C ein; außerhalb davon gelten die Formeln nicht.',
  heat: {
    caution: 'Vorsicht: Bei längerem Aufenthalt und Anstrengung ist Erschöpfung möglich.',
    extremeCaution: 'Erhöhte Vorsicht: Hitzekrämpfe und Hitzeerschöpfung sind möglich.',
    danger: 'Gefahr: Hitzekrämpfe und Hitzeerschöpfung sind wahrscheinlich, bei längerem Aufenthalt ist ein Hitzschlag möglich.',
    extremeDanger: 'Extreme Gefahr: Ein Hitzschlag ist sehr wahrscheinlich.',
  },
  cold: {
    cold: 'Kalt: Ziehen Sie sich im Zwiebellook an und bedecken Sie freie Haut.',
    frost30: 'Erfrierungsgefahr: Freie Haut kann in 10 bis 30 Minuten erfrieren.',
    frost10: 'Hohe Erfrierungsgefahr: Freie Haut kann in 5 bis 10 Minuten erfrieren.',
    frost5: 'Sehr hohe Erfrierungsgefahr: Freie Haut kann in weniger als 5 Minuten erfrieren.',
  },
  howHeading: 'So wird gerechnet',
  how: 'Der Windchill nutzt die Formel, die der US-Wetterdienst und der kanadische Wetterdienst 2001 eingeführt haben, für Wind in 10 m Höhe; sie gilt bei 10 °C oder kälter. Der Hitzeindex nutzt die Regression des US-Wetterdienstes, für 27 °C oder mehr, im Schatten gemessen. Die Warnstufen folgen dem US-Wetterdienst für Hitze und dem kanadischen Wetterdienst für Erfrierungen.',
  limits:
    'Direkte Sonne kann es um bis zu 8 °C heißer wirken lassen als der Hitzeindex. Kinder, ältere und kranke Menschen sind früher gefährdet. Beachten Sie die Warnungen Ihres Wetterdienstes.',
  credit: 'Formeln: US National Weather Service und Environment Canada.',
};

const fr: FeelsLikeMessages = {
  path: '/fr/temperature-ressentie',
  home: 'Accueil',
  crumb: 'Température ressentie',
  metaTitle: 'Calcul de la température ressentie : vent et humidité',
  description:
    'Calculez la température ressentie : refroidissement éolien à partir de la température et du vent, indice de chaleur à partir de l’humidité, avec les risques.',
  title: 'Température ressentie',
  lede: 'Saisissez la température avec le vent ou l’humidité pour voir à quel point il fait vraiment froid ou chaud.',
  unitsLabel: 'Unités',
  metric: '°C, km/h',
  imperial: '°F, mph',
  tempLabel: 'Température de l’air',
  windLabel: 'Vitesse du vent',
  humidityLabel: 'Humidité relative (%)',
  feelsLike: (v) => `Ressenti ${v}`,
  byWind: 'Refroidissement éolien : le vent emporte plus vite la chaleur de la peau.',
  byHeat: 'Indice de chaleur : l’air humide freine le rafraîchissement par la transpiration.',
  same: 'Entre environ 10 °C et 27 °C, ni le refroidissement éolien ni l’indice de chaleur ne s’appliquent : le ressenti est la température de l’air.',
  calmNote: 'Le refroidissement éolien demande un peu de vent : plus de 5 km/h.',
  outOfRange: 'Saisissez une température de l’air entre -60 °C et 50 °C ; les formules ne valent pas au-delà.',
  heat: {
    caution: 'Prudence : fatigue possible en cas d’exposition et d’effort prolongés.',
    extremeCaution: 'Prudence extrême : crampes et épuisement dus à la chaleur possibles.',
    danger: 'Danger : crampes et épuisement dus à la chaleur probables ; coup de chaleur possible en cas d’exposition prolongée.',
    extremeDanger: 'Danger extrême : coup de chaleur très probable.',
  },
  cold: {
    cold: 'Froid : habillez-vous en couches et couvrez la peau exposée.',
    frost30: 'Risque de gelure : la peau exposée peut geler en 10 à 30 minutes.',
    frost10: 'Risque élevé de gelure : la peau exposée peut geler en 5 à 10 minutes.',
    frost5: 'Risque très élevé de gelure : la peau exposée peut geler en moins de 5 minutes.',
  },
  howHeading: 'Comment c’est calculé',
  how: 'Le refroidissement éolien utilise la formule adoptée en 2001 par le service météorologique des États-Unis et Environnement Canada, pour un vent mesuré à 10 m du sol ; elle s’applique à 10 °C ou moins. L’indice de chaleur utilise la régression du service météorologique américain, pour 27 °C ou plus, mesurés à l’ombre. Les niveaux d’alerte suivent le service américain pour la chaleur et Environnement Canada pour les gelures.',
  limits:
    'Le plein soleil peut donner un ressenti jusqu’à 8 °C au-dessus de l’indice de chaleur. Les enfants, les personnes âgées et les malades sont exposés plus tôt. Suivez les vigilances de votre service météorologique.',
  credit: 'Formules : National Weather Service (États-Unis) et Environnement Canada.',
};

export const FEELS_LIKE_MESSAGES: Record<Locale, FeelsLikeMessages> = { en, es, pt, de, fr };
