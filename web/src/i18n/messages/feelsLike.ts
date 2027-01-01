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
  useWeather: string;
  filledFrom: (place: string, time: string) => string;
  weatherLoading: string;
  weatherFailed: string;
  changePlace: string;
  heatChartHeading: string;
  heatChartLede: string;
  windChartHeading: string;
  windChartLede: string;
  airTemp: string;
  humidity: string;
  windSpeed: string;
  heatShort: Record<HeatLevel, string>;
  coldShort: Record<ColdLevel, string>;
  howHeading: string;
  how: string;
  limits: string;
  credit: string;
  nowHeading: string;
  nowLine: (place: string, time: string, temp: string, wind: string) => string;
  nowChill: (value: string) => string;
  nowNoChill: string;
  nowNoFrost: string;
  chartKey: string;
  nwsNote: string;
  safetyHeading: string;
  safety: string[];
  safetySource: string;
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
  outOfRange:
    'Enter an air temperature between -60 °C and 50 °C (-76 °F and 122 °F); the formulas are not meant for anything outside that.',
  heat: {
    caution: 'Caution: tiredness is possible with long exposure and activity.',
    extremeCaution: 'Extreme caution: heat cramps and heat exhaustion are possible.',
    danger: 'Danger: heat cramps and heat exhaustion are likely; heat stroke is possible with long exposure.',
    extremeDanger: 'Extreme danger: heat stroke is highly likely.',
  },
  cold: {
    cold: 'Cold: dress in layers and cover exposed skin.',
    frost30: 'Frostbite risk: exposed skin can freeze in about 30 minutes or less.',
    frost10: 'High frostbite risk: exposed skin can freeze in about 10 minutes or less.',
    frost5: 'Very high frostbite risk: exposed skin can freeze in about 5 minutes or less.',
  },
  useWeather: 'Use the weather now',
  filledFrom: (p, t) => `Filled in with the weather in ${p} at ${t}.`,
  weatherLoading: 'Loading the weather now…',
  weatherFailed: 'The weather now could not be loaded. Type the numbers in instead.',
  changePlace: 'Change place',
  heatChartHeading: 'Heat index chart',
  heatChartLede:
    'How hot it feels in the shade for each air temperature and relative humidity, with the US National Weather Service risk levels. Full sun can add up to 8 °C (15 °F).',
  windChartHeading: 'Wind chill chart',
  windChartLede: 'How cold it feels on exposed skin for each air temperature and wind speed, with how soon frostbite can set in.',
  airTemp: 'Air temperature',
  humidity: 'Humidity',
  windSpeed: 'Wind',
  heatShort: { caution: 'Caution', extremeCaution: 'Extreme caution', danger: 'Danger', extremeDanger: 'Extreme danger' },
  coldShort: {
    cold: 'Uncomfortably cold',
    frost30: 'Frostbite within 30 min',
    frost10: 'Frostbite within 10 min',
    frost5: 'Frostbite within 5 min',
  },
  howHeading: 'How it is worked out',
  how: 'Wind chill uses the formula adopted in 2001 by the US National Weather Service and Environment Canada, for wind measured 10 m above the ground; it applies at 10 °C (50 °F) or colder. The heat index uses the National Weather Service’s regression, for temperatures of 27 °C (80 °F) or more, measured in the shade. Warning bands follow the National Weather Service: its heat index categories, and for frostbite the 30, 10 and 5 minute bands of its wind chill chart.',
  limits:
    'Direct sun can make it feel up to 8 °C (15 °F) hotter than the heat index. Children, older people and anyone unwell are at risk sooner. Follow your local weather service’s warnings.',
  credit: 'Formulas: US National Weather Service and Environment Canada.',
  nowHeading: 'Wind chill and frostbite risk now',
  nowLine: (p, t, temp, wind) => `${p}, ${t}: air ${temp}, wind ${wind}.`,
  nowChill: (v) => `Wind chill ${v}.`,
  nowNoChill: 'Wind chill does not apply right now: it needs 10 °C (50 °F) or colder and wind above 5 km/h (3 mph).',
  nowNoFrost: 'Frostbite is not expected within 30 minutes, but cover up if you will be out for long.',
  chartKey: 'Light shading: frostbite within 30 minutes. Stripes: within 10 minutes. Cross-hatching: within 5 minutes.',
  nwsNote:
    'Frostbite times follow the US National Weather Service wind chill chart, for the people most prone to frostbite, with dry, bare skin. We work out each band from the frostbite model behind that chart, so a cell right at a band edge can differ by one step from the printed chart.',
  safetyHeading: 'Cold safety: frostbite and hypothermia',
  safety: [
    'Frostbite: the skin goes numb and turns white, greyish-yellow or waxy, and may feel firm. Fingers, toes, ears, cheeks and the nose are hit first. Get indoors, take off wet clothing and warm the area gently with body heat or warm (not hot) water. Do not rub it, and do not use a heater, fire or heating pad: numb skin burns easily. Avoid walking on frostbitten feet.',
    'Hypothermia: the body drops below 35 °C (95 °F). Signs are shivering, exhaustion, confusion, fumbling hands, memory loss, slurred speech and drowsiness; babies may have bright red, cold skin and very little energy. Hypothermia is an emergency: call emergency services.',
    'While you wait for help: move the person somewhere warm, remove wet clothing and warm the centre of the body first (chest, neck, head and groin) with dry blankets or skin-to-skin contact. Give a warm drink only if they are fully awake, and never alcohol.',
    'Get medical help for frostbite with blisters or skin that stays numb, hard or discoloured, and always for hypothermia. Children, older people and anyone who is ill, exhausted or has been drinking are at risk sooner.',
  ],
  safetySource: 'Based on guidance from the US National Weather Service and the US Centers for Disease Control and Prevention (CDC).',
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
    frost30: 'Riesgo de congelación: la piel expuesta puede congelarse en unos 30 minutos o menos.',
    frost10: 'Riesgo alto de congelación: la piel expuesta puede congelarse en unos 10 minutos o menos.',
    frost5: 'Riesgo muy alto de congelación: la piel expuesta puede congelarse en unos 5 minutos o menos.',
  },
  useWeather: 'Usar el tiempo de ahora',
  filledFrom: (p, t) => `Rellenado con el tiempo en ${p} a las ${t}.`,
  weatherLoading: 'Cargando el tiempo de ahora…',
  weatherFailed: 'No se pudo cargar el tiempo de ahora. Escribe los valores a mano.',
  changePlace: 'Cambiar de lugar',
  heatChartHeading: 'Tabla del índice de calor',
  heatChartLede:
    'El calor que se siente a la sombra para cada temperatura y humedad relativa, con los niveles de riesgo del Servicio Meteorológico Nacional de EE. UU. Al sol puede sumar hasta 8 °C.',
  windChartHeading: 'Tabla de sensación térmica por viento',
  windChartLede:
    'El frío que se siente en la piel expuesta para cada temperatura y velocidad del viento, y lo pronto que puede aparecer la congelación.',
  airTemp: 'Temperatura',
  humidity: 'Humedad',
  windSpeed: 'Viento',
  heatShort: { caution: 'Precaución', extremeCaution: 'Precaución extrema', danger: 'Peligro', extremeDanger: 'Peligro extremo' },
  coldShort: {
    cold: 'Frío incómodo',
    frost30: 'Congelación en 30 min o menos',
    frost10: 'Congelación en 10 min o menos',
    frost5: 'Congelación en 5 min o menos',
  },
  howHeading: 'Cómo se calcula',
  how: 'El enfriamiento por viento usa la fórmula adoptada en 2001 por el Servicio Meteorológico Nacional de EE. UU. y el servicio meteorológico de Canadá, para viento medido a 10 m del suelo; se aplica a 10 °C o menos. El índice de calor usa la regresión del Servicio Meteorológico Nacional, para 27 °C o más, medidos a la sombra. Los niveles de aviso siguen al Servicio Meteorológico Nacional de EE. UU.: sus categorías del índice de calor y, para la congelación, las franjas de 30, 10 y 5 minutos de su tabla de sensación térmica.',
  limits:
    'El sol directo puede hacer que se sientan hasta 8 °C más que el índice de calor. Los niños, las personas mayores y quien esté enfermo corren riesgo antes. Sigue los avisos de tu servicio meteorológico.',
  credit: 'Fórmulas: Servicio Meteorológico Nacional de EE. UU. y Environment Canada.',
  nowHeading: 'Sensación térmica y riesgo de congelación ahora',
  nowLine: (p, t, temp, wind) => `${p}, ${t}: aire a ${temp}, viento de ${wind}.`,
  nowChill: (v) => `Sensación térmica por viento: ${v}.`,
  nowNoChill: 'Ahora no se aplica el enfriamiento por viento: necesita 10 °C o menos y viento de más de 5 km/h.',
  nowNoFrost: 'No se espera congelación en 30 minutos, pero abrígate si vas a estar mucho tiempo fuera.',
  chartKey: 'Sombreado claro: congelación en 30 minutos o menos. Rayas: en 10 minutos o menos. Cuadrícula: en 5 minutos o menos.',
  nwsNote:
    'Los tiempos de congelación siguen la tabla de sensación térmica del Servicio Meteorológico Nacional de EE. UU., para las personas más propensas a congelarse y con la piel seca y descubierta. Calculamos cada franja con el modelo de congelación en el que se basa esa tabla, así que una casilla justo en el límite puede diferir en un nivel de la tabla impresa.',
  safetyHeading: 'Frío: congelación e hipotermia',
  safety: [
    'Congelación: la piel se adormece y se vuelve blanca, amarillo grisácea o cerosa, y puede notarse dura. Los dedos de las manos y los pies, las orejas, las mejillas y la nariz son lo primero. Entra en un lugar cerrado, quítate la ropa mojada y calienta la zona con suavidad con el calor del cuerpo o con agua tibia (no caliente). No la frotes ni uses estufas, fuego o almohadillas térmicas: la piel insensible se quema con facilidad. Evita caminar con los pies congelados.',
    'Hipotermia: la temperatura del cuerpo baja de 35 °C. Las señales son temblores, agotamiento, confusión, torpeza en las manos, pérdida de memoria, habla arrastrada y somnolencia; los bebés pueden tener la piel fría y muy roja y muy poca energía. La hipotermia es una emergencia: llama a los servicios de emergencia.',
    'Mientras llega la ayuda: lleva a la persona a un lugar cálido, quítale la ropa mojada y calienta primero el centro del cuerpo (pecho, cuello, cabeza e ingles) con mantas secas o con contacto piel con piel. Dale una bebida tibia solo si está totalmente despierta, y nunca alcohol.',
    'Busca atención médica si la congelación deja ampollas o la piel sigue insensible, dura o de otro color, y siempre en caso de hipotermia. Los niños, las personas mayores y quien esté enfermo, agotado o haya bebido alcohol corren riesgo antes.',
  ],
  safetySource: 'Basado en las recomendaciones del Servicio Meteorológico Nacional de EE. UU. y de los Centros para el Control y la Prevención de Enfermedades (CDC).',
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
    frost30: 'Risco de congelamento: a pele exposta pode congelar em cerca de 30 minutos ou menos.',
    frost10: 'Risco alto de congelamento: a pele exposta pode congelar em cerca de 10 minutos ou menos.',
    frost5: 'Risco muito alto de congelamento: a pele exposta pode congelar em cerca de 5 minutos ou menos.',
  },
  useWeather: 'Usar o tempo de agora',
  filledFrom: (p, t) => `Preenchido com o tempo em ${p} às ${t}.`,
  weatherLoading: 'Carregando o tempo de agora…',
  weatherFailed: 'Não foi possível carregar o tempo de agora. Digite os valores.',
  changePlace: 'Mudar de lugar',
  heatChartHeading: 'Tabela do índice de calor',
  heatChartLede:
    'O calor sentido à sombra para cada temperatura e umidade relativa, com os níveis de risco do Serviço Nacional de Meteorologia dos EUA. Ao sol pode somar até 8 °C.',
  windChartHeading: 'Tabela de sensação térmica com vento',
  windChartLede: 'O frio sentido na pele exposta para cada temperatura e velocidade do vento, e em quanto tempo pode haver congelamento.',
  airTemp: 'Temperatura',
  humidity: 'Umidade',
  windSpeed: 'Vento',
  heatShort: { caution: 'Atenção', extremeCaution: 'Atenção extrema', danger: 'Perigo', extremeDanger: 'Perigo extremo' },
  coldShort: {
    cold: 'Frio desconfortável',
    frost30: 'Congelamento em até 30 min',
    frost10: 'Congelamento em até 10 min',
    frost5: 'Congelamento em até 5 min',
  },
  howHeading: 'Como é calculado',
  how: 'O resfriamento pelo vento usa a fórmula adotada em 2001 pelo Serviço Nacional de Meteorologia dos EUA e pelo serviço meteorológico do Canadá, para vento medido a 10 m do chão; vale a 10 °C ou menos. O índice de calor usa a regressão do Serviço Nacional de Meteorologia, para 27 °C ou mais, medidos à sombra. Os níveis de alerta seguem o Serviço Nacional de Meteorologia dos EUA: suas categorias do índice de calor e, para o congelamento, as faixas de 30, 10 e 5 minutos da sua tabela de sensação térmica.',
  limits:
    'O sol direto pode fazer a sensação ficar até 8 °C acima do índice de calor. Crianças, idosos e pessoas doentes correm risco antes. Siga os alertas do serviço de meteorologia da sua região.',
  credit: 'Fórmulas: Serviço Nacional de Meteorologia dos EUA e Environment Canada.',
  nowHeading: 'Sensação térmica e risco de congelamento agora',
  nowLine: (p, t, temp, wind) => `${p}, ${t}: ar a ${temp}, vento de ${wind}.`,
  nowChill: (v) => `Sensação térmica com vento: ${v}.`,
  nowNoChill: 'Agora o resfriamento pelo vento não se aplica: ele exige 10 °C ou menos e vento acima de 5 km/h.',
  nowNoFrost: 'Não se espera congelamento em 30 minutos, mas agasalhe-se se você for ficar muito tempo fora.',
  chartKey: 'Sombreado claro: congelamento em até 30 minutos. Listras: em até 10 minutos. Quadriculado: em até 5 minutos.',
  nwsNote:
    'Os tempos de congelamento seguem a tabela de sensação térmica do Serviço Nacional de Meteorologia dos EUA, para as pessoas mais propensas a congelamento, com a pele seca e descoberta. Calculamos cada faixa com o modelo de congelamento por trás dessa tabela, então uma célula bem no limite pode diferir em um nível da tabela impressa.',
  safetyHeading: 'Frio: congelamento e hipotermia',
  safety: [
    'Congelamento: a pele fica dormente e branca, amarelo-acinzentada ou com aspecto de cera, e pode ficar firme. Dedos das mãos e dos pés, orelhas, bochechas e nariz são atingidos primeiro. Vá para um lugar fechado, tire a roupa molhada e aqueça a área com cuidado com o calor do corpo ou com água morna (não quente). Não esfregue e não use aquecedor, fogo ou bolsa térmica: a pele dormente queima com facilidade. Evite andar com os pés congelados.',
    'Hipotermia: a temperatura do corpo cai abaixo de 35 °C. Os sinais são tremores, exaustão, confusão, mãos desajeitadas, perda de memória, fala arrastada e sonolência; bebês podem ter a pele fria e muito vermelha e pouquíssima energia. Hipotermia é uma emergência: ligue para o serviço de emergência.',
    'Enquanto a ajuda não chega: leve a pessoa para um lugar quente, tire a roupa molhada e aqueça primeiro o centro do corpo (peito, pescoço, cabeça e virilha) com cobertores secos ou contato pele a pele. Dê uma bebida morna só se ela estiver totalmente acordada, e nunca álcool.',
    'Procure atendimento médico se o congelamento causar bolhas ou se a pele continuar dormente, dura ou com outra cor, e sempre em caso de hipotermia. Crianças, idosos e quem estiver doente, exausto ou tiver bebido correm risco antes.',
  ],
  safetySource: 'Baseado nas orientações do Serviço Nacional de Meteorologia dos EUA e dos Centros de Controle e Prevenção de Doenças (CDC).',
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
    frost30: 'Erfrierungsgefahr: Freie Haut kann in etwa 30 Minuten oder schneller erfrieren.',
    frost10: 'Hohe Erfrierungsgefahr: Freie Haut kann in etwa 10 Minuten oder schneller erfrieren.',
    frost5: 'Sehr hohe Erfrierungsgefahr: Freie Haut kann in etwa 5 Minuten oder schneller erfrieren.',
  },
  useWeather: 'Aktuelles Wetter verwenden',
  filledFrom: (p, t) => `Mit dem Wetter in ${p} um ${t} Uhr ausgefüllt.`,
  weatherLoading: 'Aktuelles Wetter wird geladen…',
  weatherFailed: 'Das aktuelle Wetter konnte nicht geladen werden. Geben Sie die Werte selbst ein.',
  changePlace: 'Ort ändern',
  heatChartHeading: 'Hitzeindex-Tabelle',
  heatChartLede:
    'Wie heiß es sich im Schatten anfühlt, für jede Lufttemperatur und relative Luftfeuchte, mit den Risikostufen des US-Wetterdienstes. Volle Sonne kann bis zu 8 °C dazugeben.',
  windChartHeading: 'Windchill-Tabelle',
  windChartLede:
    'Wie kalt es sich auf ungeschützter Haut anfühlt, für jede Lufttemperatur und Windgeschwindigkeit, und wie schnell Erfrierungen drohen.',
  airTemp: 'Lufttemperatur',
  humidity: 'Luftfeuchte',
  windSpeed: 'Wind',
  heatShort: { caution: 'Vorsicht', extremeCaution: 'Erhöhte Vorsicht', danger: 'Gefahr', extremeDanger: 'Extreme Gefahr' },
  coldShort: {
    cold: 'Unangenehm kalt',
    frost30: 'Erfrierungen in bis zu 30 Min.',
    frost10: 'Erfrierungen in bis zu 10 Min.',
    frost5: 'Erfrierungen in bis zu 5 Min.',
  },
  howHeading: 'So wird gerechnet',
  how: 'Der Windchill nutzt die Formel, die der US-Wetterdienst und der kanadische Wetterdienst 2001 eingeführt haben, für Wind in 10 m Höhe; sie gilt bei 10 °C oder kälter. Der Hitzeindex nutzt die Regression des US-Wetterdienstes, für 27 °C oder mehr, im Schatten gemessen. Die Warnstufen folgen dem US-Wetterdienst: seinen Hitzeindex-Stufen und, für Erfrierungen, den Stufen von 30, 10 und 5 Minuten seiner Windchill-Tabelle.',
  limits:
    'Direkte Sonne kann es um bis zu 8 °C heißer wirken lassen als der Hitzeindex. Kinder, ältere und kranke Menschen sind früher gefährdet. Beachten Sie die Warnungen Ihres Wetterdienstes.',
  credit: 'Formeln: US National Weather Service und Environment Canada.',
  nowHeading: 'Windchill und Erfrierungsgefahr jetzt',
  nowLine: (p, t, temp, wind) => `${p}, ${t} Uhr: Luft ${temp}, Wind ${wind}.`,
  nowChill: (v) => `Windchill ${v}.`,
  nowNoChill: 'Der Windchill gilt gerade nicht: Er setzt 10 °C oder kälter und Wind über 5 km/h voraus.',
  nowNoFrost: 'Erfrierungen sind innerhalb von 30 Minuten nicht zu erwarten, aber ziehen Sie sich warm an, wenn Sie lange draußen sind.',
  chartKey: 'Helle Schattierung: Erfrierungen in bis zu 30 Minuten. Streifen: in bis zu 10 Minuten. Kreuzschraffur: in bis zu 5 Minuten.',
  nwsNote:
    'Die Erfrierungszeiten folgen der Windchill-Tabelle des US-Wetterdienstes, für die Menschen, die am leichtesten Erfrierungen bekommen, bei trockener, ungeschützter Haut. Wir berechnen jede Stufe mit dem Erfrierungsmodell hinter dieser Tabelle; ein Feld genau an einer Grenze kann daher um eine Stufe von der gedruckten Tabelle abweichen.',
  safetyHeading: 'Kälte: Erfrierungen und Unterkühlung',
  safety: [
    'Erfrierungen: Die Haut wird taub und weiß, gelblich-grau oder wachsartig und fühlt sich eventuell fest an. Finger, Zehen, Ohren, Wangen und Nase sind zuerst betroffen. Gehen Sie nach drinnen, ziehen Sie nasse Kleidung aus und wärmen Sie die Stelle behutsam mit Körperwärme oder lauwarmem (nicht heißem) Wasser. Nicht reiben und keine Heizung, kein Feuer und kein Heizkissen verwenden: Taube Haut verbrennt leicht. Laufen Sie möglichst nicht auf erfrorenen Füßen.',
    'Unterkühlung: Die Körpertemperatur sinkt unter 35 °C. Anzeichen sind Zittern, Erschöpfung, Verwirrtheit, ungeschickte Hände, Gedächtnislücken, verwaschene Sprache und Schläfrigkeit; Babys können hellrote, kalte Haut haben und sehr matt sein. Unterkühlung ist ein Notfall: Rufen Sie den Notruf.',
    'Bis Hilfe kommt: Bringen Sie die Person ins Warme, ziehen Sie nasse Kleidung aus und wärmen Sie zuerst die Körpermitte (Brust, Hals, Kopf und Leisten) mit trockenen Decken oder Haut-an-Haut-Kontakt. Geben Sie ein warmes Getränk nur, wenn die Person ganz wach ist, und niemals Alkohol.',
    'Holen Sie ärztliche Hilfe bei Erfrierungen mit Blasen oder Haut, die taub, hart oder verfärbt bleibt, und bei Unterkühlung immer. Kinder, ältere Menschen und alle, die krank oder erschöpft sind oder Alkohol getrunken haben, sind früher gefährdet.',
  ],
  safetySource: 'Nach den Hinweisen des US-Wetterdienstes (National Weather Service) und der US-Gesundheitsbehörde CDC.',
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
    frost30: 'Risque de gelure : la peau exposée peut geler en 30 minutes environ, voire moins.',
    frost10: 'Risque élevé de gelure : la peau exposée peut geler en 10 minutes environ, voire moins.',
    frost5: 'Risque très élevé de gelure : la peau exposée peut geler en 5 minutes environ, voire moins.',
  },
  useWeather: 'Utiliser la météo actuelle',
  filledFrom: (p, t) => `Rempli avec la météo à ${p} à ${t}.`,
  weatherLoading: 'Chargement de la météo actuelle…',
  weatherFailed: 'La météo actuelle n’a pas pu être chargée. Saisissez les valeurs vous-même.',
  changePlace: 'Changer de lieu',
  heatChartHeading: 'Tableau de l’indice de chaleur',
  heatChartLede:
    'La chaleur ressentie à l’ombre pour chaque température et humidité relative, avec les niveaux de risque du service météorologique américain. En plein soleil, ajoutez jusqu’à 8 °C.',
  windChartHeading: 'Tableau du refroidissement éolien',
  windChartLede: 'Le froid ressenti sur la peau exposée pour chaque température et vitesse du vent, et le délai avant les gelures.',
  airTemp: 'Température',
  humidity: 'Humidité',
  windSpeed: 'Vent',
  heatShort: { caution: 'Prudence', extremeCaution: 'Prudence extrême', danger: 'Danger', extremeDanger: 'Danger extrême' },
  coldShort: {
    cold: 'Froid inconfortable',
    frost30: 'Gelures en 30 min ou moins',
    frost10: 'Gelures en 10 min ou moins',
    frost5: 'Gelures en 5 min ou moins',
  },
  howHeading: 'Comment c’est calculé',
  how: 'Le refroidissement éolien utilise la formule adoptée en 2001 par le service météorologique des États-Unis et Environnement Canada, pour un vent mesuré à 10 m du sol ; elle s’applique à 10 °C ou moins. L’indice de chaleur utilise la régression du service météorologique américain, pour 27 °C ou plus, mesurés à l’ombre. Les niveaux d’alerte suivent le service météorologique des États-Unis : ses catégories d’indice de chaleur et, pour les gelures, les seuils de 30, 10 et 5 minutes de son tableau du refroidissement éolien.',
  limits:
    'Le plein soleil peut donner un ressenti jusqu’à 8 °C au-dessus de l’indice de chaleur. Les enfants, les personnes âgées et les malades sont exposés plus tôt. Suivez les vigilances de votre service météorologique.',
  credit: 'Formules : National Weather Service (États-Unis) et Environnement Canada.',
  nowHeading: 'Refroidissement éolien et risque de gelure maintenant',
  nowLine: (p, t, temp, wind) => `${p}, ${t} : air à ${temp}, vent de ${wind}.`,
  nowChill: (v) => `Refroidissement éolien : ${v}.`,
  nowNoChill: 'Le refroidissement éolien ne s’applique pas en ce moment : il faut 10 °C ou moins et un vent de plus de 5 km/h.',
  nowNoFrost: 'Pas de gelure attendue en 30 minutes, mais couvrez-vous si vous restez longtemps dehors.',
  chartKey: 'Ombrage clair : gelures en 30 minutes ou moins. Rayures : en 10 minutes ou moins. Quadrillage : en 5 minutes ou moins.',
  nwsNote:
    'Les délais de gelure suivent le tableau du refroidissement éolien du service météorologique des États-Unis, pour les personnes les plus sensibles au froid, peau sèche et nue. Nous calculons chaque seuil avec le modèle de gelure sur lequel repose ce tableau : une case juste à la limite peut donc différer d’un niveau du tableau imprimé.',
  safetyHeading: 'Grand froid : gelures et hypothermie',
  safety: [
    'Gelures : la peau s’engourdit et devient blanche, jaune grisâtre ou cireuse, et peut sembler ferme. Les doigts, les orteils, les oreilles, les joues et le nez sont touchés en premier. Mettez-vous à l’abri, retirez les vêtements mouillés et réchauffez doucement la zone avec la chaleur du corps ou de l’eau tiède (pas chaude). Ne frottez pas et n’utilisez ni radiateur, ni feu, ni coussin chauffant : une peau engourdie brûle facilement. Évitez de marcher sur des pieds gelés.',
    'Hypothermie : la température du corps descend sous 35 °C. Les signes sont des frissons, un épuisement, une confusion, des mains maladroites, des pertes de mémoire, une élocution pâteuse et une somnolence ; un bébé peut avoir la peau froide et rouge vif et très peu d’énergie. L’hypothermie est une urgence : appelez les secours.',
    'En attendant les secours : mettez la personne au chaud, retirez ses vêtements mouillés et réchauffez d’abord le centre du corps (poitrine, cou, tête et aine) avec des couvertures sèches ou un contact peau à peau. Donnez une boisson chaude seulement si elle est bien éveillée, et jamais d’alcool.',
    'Consultez un médecin si une gelure forme des cloques ou si la peau reste engourdie, dure ou décolorée, et toujours en cas d’hypothermie. Les enfants, les personnes âgées et toute personne malade, épuisée ou ayant bu de l’alcool sont à risque plus tôt.',
  ],
  safetySource: 'D’après les conseils du service météorologique des États-Unis (National Weather Service) et des Centres pour le contrôle et la prévention des maladies (CDC).',
};

export const FEELS_LIKE_MESSAGES: Record<Locale, FeelsLikeMessages> = { en, es, pt, de, fr };
