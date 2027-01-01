/** Humidity and dew point (/dew-point and twins): now, the next two days, a calculator and the comfort chart. */
import type { Locale } from '../locales';
import type { Faq } from '../../lib/faqs';

export interface DewPointMessages {
  path: string;
  metaTitle: string;
  description: string;
  pageTitle: string;
  crumb: string;
  title: string;
  lede: string;
  loading: string;
  errorTitle: string;
  errorText: string;
  noData: (place: string) => string;
  /** Comfort words by the English label. */
  comfort: Record<string, string>;
  heading: (dew: string, comfort: string) => string;
  tempLine: (t: string) => string;
  rhLine: (rh: string) => string;
  modelAt: (time: string) => string;
  readingAt: (time: string, station: string | null) => string;
  comingHeading: string;
  next24: string;
  after24: string;
  /** "Dew point 10–14 °C, comfortable at worst" (the comfort word is shown in bold). */
  dayRange: (range: string) => [before: string, after: string];
  rhRange: (lo: string, hi: string) => string;
  calcHeading: string;
  calcIntro: string;
  unitGroup: string;
  tempLabel: (unit: string) => string;
  rhLabel: string;
  calcPrompt: string;
  calcResultLabel: string;
  calcAfter: (comfort: string) => string;
  chartHeading: string;
  colDew: string;
  colFeel: string;
  below: (a: string) => string;
  andAbove: (a: string) => string;
  between: (a: string, b: string) => string;
  chartNote: string;
  whyHeading: string;
  why1: string;
  /** Second paragraph, with three links: [before, fog link, between, heat link, between, forecast link, after]. */
  why2: [string, string, string, string, string, string, string];
  modelCredit: string;
  nwsCredit: string;
  faq: Faq[];
}

const en: DewPointMessages = {
  path: '/dew-point',
  metaTitle: 'Humidity and dew point near me: how muggy will it feel?',
  description: 'The dew point and relative humidity now for any place, what they feel like, and the comfort forecast for the next two days.',
  pageTitle: 'Humidity and dew point near me: how muggy will it feel?',
  crumb: 'Humidity and dew point',
  title: 'How humid is it? Dew point and comfort',
  lede: 'The dew point is the best measure of how muggy it feels. Here it is now for any place (from the nearest weather station in the US), with relative humidity and the comfort forecast for the next two days.',
  loading: 'Measuring the humidity…',
  errorTitle: 'Humidity data is unavailable',
  errorText: '',
  noData: (p) => `These readings cover the United States. There is no National Weather Service data for ${p}.`,
  comfort: {},
  heading: (d, c) => `Dew point ${d}: ${c}`,
  tempLine: (t) => `Temperature ${t}. `,
  rhLine: (rh) => `Relative humidity ${rh}. `,
  modelAt: (t) => `Model value for ${t}.`,
  readingAt: (t, s) => `Reading at ${t}${s ? `, ${s}` : ''}.`,
  comingHeading: 'Coming up',
  next24: 'Next 24 hours',
  after24: 'The 24 hours after',
  dayRange: (r) => [`Dew point ${r}, `, ' at worst'],
  rhRange: (lo, hi) => `Relative humidity will range from ${lo} to ${hi} over the next two days.`,
  calcHeading: 'Dew point calculator',
  calcIntro: 'Enter the air temperature and relative humidity, from a thermostat or hygrometer for indoors.',
  unitGroup: 'Temperature unit',
  tempLabel: (u) => `Air temperature (°${u})`,
  rhLabel: 'Relative humidity (%)',
  calcPrompt: 'Enter a temperature and a humidity between 1 and 100%.',
  calcResultLabel: 'Dew point: ',
  calcAfter: (c) => `, ${c}. Surfaces colder than that, such as a window or a cold pipe, get wet.`,
  chartHeading: 'Dew point comfort chart',
  colDew: 'Dew point',
  colFeel: 'How it feels',
  below: (a) => `Below ${a}`,
  andAbove: (a) => `${a} and above`,
  between: (a, b) => `${a} to ${b}`,
  chartNote:
    'The same dew point feels the same whatever the temperature: 60°F is about 43% humidity on an 85°F afternoon and 71% in a 70°F room, sticky in both.',
  whyHeading: 'Why dew point beats relative humidity',
  why1: 'Relative humidity compares the moisture in the air with the most it could hold at the current temperature, so it changes all day as the air warms and cools: a cool morning can show 90% and still feel crisp. The dew point is the actual amount of moisture, so it tells you how sticky it feels. Below 55°F is comfortable for most people, 60s feel sticky to muggy, and 70 or more is oppressive.',
  why2: [
    'The dew point is also the temperature the air would need to cool to for dew or fog to form. See ',
    'fog and visibility',
    ', ',
    'heat risk',
    ' and the ',
    'forecast',
    '.',
  ],
  modelCredit: 'Outside the US: hourly values from the Open-Meteo weather model (CC BY 4.0) for this spot, not a station reading.',
  nwsCredit: 'Data: National Weather Service station observations and forecast grid. Comfort scale as used in NWS outreach; people feel humidity differently.',
  faq: [],
};

const es: DewPointMessages = {
  path: '/es/punto-de-rocio',
  metaTitle: 'Punto de rocío y humedad hoy: ¿cuánto bochorno hará?',
  description:
    'El punto de rocío y la humedad relativa ahora en cualquier lugar, qué sensación dan, la previsión de confort para dos días y una calculadora del punto de rocío.',
  pageTitle: 'Punto de rocío y humedad hoy: ¿cuánto bochorno hará?',
  crumb: 'Punto de rocío',
  title: '¿Cuánta humedad hay? Punto de rocío y confort',
  lede: 'El punto de rocío es la mejor medida del bochorno que se siente. Aquí lo tienes ahora para cualquier lugar, con la humedad relativa y la previsión de confort para los próximos dos días.',
  loading: 'Midiendo la humedad…',
  errorTitle: 'Los datos de humedad no están disponibles',
  errorText: 'No se pudo conectar con el servicio meteorológico. Inténtalo de nuevo en unos minutos.',
  noData: (p) => `No hay datos de humedad para ${p}.`,
  comfort: {
    Dry: 'Seco',
    Comfortable: 'Cómodo',
    'Pleasant, a little humid': 'Agradable, algo húmedo',
    Sticky: 'Pegajoso',
    Muggy: 'Bochornoso',
    Oppressive: 'Agobiante',
    Miserable: 'Insoportable',
  },
  heading: (d, c) => `Punto de rocío ${d}: ${c}`,
  tempLine: (t) => `Temperatura ${t}. `,
  rhLine: (rh) => `Humedad relativa ${rh}. `,
  modelAt: (t) => `Valor del modelo para ${t}.`,
  readingAt: (t, s) => `Medición de ${t}${s ? `, ${s}` : ''}.`,
  comingHeading: 'Próximos días',
  next24: 'Próximas 24 horas',
  after24: 'Las 24 horas siguientes',
  dayRange: (r) => [`Punto de rocío ${r}; en el peor momento, `, ''],
  rhRange: (lo, hi) => `La humedad relativa irá del ${lo} al ${hi} en los próximos dos días.`,
  calcHeading: 'Calculadora del punto de rocío',
  calcIntro: 'Escribe la temperatura del aire y la humedad relativa; para interiores, las de un termostato o un higrómetro.',
  unitGroup: 'Unidad de temperatura',
  tempLabel: (u) => `Temperatura del aire (°${u})`,
  rhLabel: 'Humedad relativa (%)',
  calcPrompt: 'Escribe una temperatura y una humedad entre el 1 y el 100 %.',
  calcResultLabel: 'Punto de rocío: ',
  calcAfter: (c) => `, ${c}. Las superficies más frías que eso, como una ventana o una tubería fría, se mojan.`,
  chartHeading: 'Tabla de confort según el punto de rocío',
  colDew: 'Punto de rocío',
  colFeel: 'Sensación',
  below: (a) => `Menos de ${a}`,
  andAbove: (a) => `${a} o más`,
  between: (a, b) => `De ${a} a ${b}`,
  chartNote:
    'El mismo punto de rocío se siente igual sea cual sea la temperatura: 16 °C equivalen a un 43 % de humedad en una tarde de 29 °C y a un 71 % en una habitación a 21 °C, y en los dos casos resulta pegajoso.',
  whyHeading: 'Por qué el punto de rocío dice más que la humedad relativa',
  why1: 'La humedad relativa compara la humedad del aire con la máxima que podría contener a la temperatura actual, así que cambia todo el día a medida que el aire se calienta y se enfría: una mañana fresca puede marcar un 90 % y sentirse seca. El punto de rocío es la cantidad real de humedad, por eso indica lo pegajoso que se siente. Por debajo de 13 °C resulta cómodo para la mayoría; entre 16 y 20 °C, pegajoso o bochornoso, y a partir de 21 °C, agobiante.',
  why2: [
    'El punto de rocío es también la temperatura a la que tendría que enfriarse el aire para que se forme rocío o niebla. Consulta ',
    'niebla y visibilidad (en inglés)',
    ', ',
    'riesgo por calor (en inglés)',
    ' y ',
    'el tiempo',
    '.',
  ],
  modelCredit: 'Fuera de EE. UU.: valores horarios del modelo meteorológico Open-Meteo (CC BY 4.0) para este punto, no mediciones de una estación.',
  nwsCredit:
    'Datos: observaciones de estaciones y rejilla de previsión del Servicio Meteorológico Nacional de EE. UU. La escala de confort es la que usa ese servicio en sus materiales divulgativos; cada persona siente la humedad de forma distinta.',
  faq: [
    {
      q: '¿Con qué punto de rocío hay bochorno?',
      a: 'Por debajo de unos 13 °C el aire se siente seco y cómodo; hacia 16 °C empieza a resultar pegajoso; por encima de 18 °C hay bochorno, y por encima de 21 °C resulta agobiante.',
    },
    {
      q: '¿Qué diferencia hay entre el punto de rocío y la humedad?',
      a: 'La humedad relativa indica lo cerca que está el aire de saturarse a su temperatura actual, así que cambia a lo largo del día cuando el aire se calienta y se enfría. El punto de rocío es la temperatura a la que tendría que enfriarse el aire para que se forme rocío, y dice cuánta humedad hay de verdad.',
    },
  ],
};

const pt: DewPointMessages = {
  path: '/pt/ponto-de-orvalho',
  metaTitle: 'Ponto de orvalho e umidade hoje: vai estar abafado?',
  description:
    'O ponto de orvalho e a umidade relativa agora em qualquer lugar, a sensação que dão, a previsão de conforto para dois dias e uma calculadora do ponto de orvalho.',
  pageTitle: 'Ponto de orvalho e umidade hoje: vai estar abafado?',
  crumb: 'Ponto de orvalho',
  title: 'Qual é a umidade? Ponto de orvalho e conforto',
  lede: 'O ponto de orvalho é a melhor medida de quão abafado está o tempo. Veja o valor agora para qualquer lugar, com a umidade relativa e a previsão de conforto para os próximos dois dias.',
  loading: 'Medindo a umidade…',
  errorTitle: 'Os dados de umidade não estão disponíveis',
  errorText: 'Não foi possível conectar ao serviço meteorológico. Tente de novo em alguns minutos.',
  noData: (p) => `Não há dados de umidade para ${p}.`,
  comfort: {
    Dry: 'Seco',
    Comfortable: 'Confortável',
    'Pleasant, a little humid': 'Agradável, um pouco úmido',
    Sticky: 'Pegajoso',
    Muggy: 'Abafado',
    Oppressive: 'Sufocante',
    Miserable: 'Insuportável',
  },
  heading: (d, c) => `Ponto de orvalho ${d}: ${c}`,
  tempLine: (t) => `Temperatura ${t}. `,
  rhLine: (rh) => `Umidade relativa ${rh}. `,
  modelAt: (t) => `Valor do modelo para ${t}.`,
  readingAt: (t, s) => `Medição de ${t}${s ? `, ${s}` : ''}.`,
  comingHeading: 'Próximos dias',
  next24: 'Próximas 24 horas',
  after24: 'As 24 horas seguintes',
  dayRange: (r) => [`Ponto de orvalho ${r}; no pior momento, `, ''],
  rhRange: (lo, hi) => `A umidade relativa vai variar de ${lo} a ${hi} nos próximos dois dias.`,
  calcHeading: 'Calculadora do ponto de orvalho',
  calcIntro: 'Digite a temperatura do ar e a umidade relativa; para ambientes internos, as de um termostato ou higrômetro.',
  unitGroup: 'Unidade de temperatura',
  tempLabel: (u) => `Temperatura do ar (°${u})`,
  rhLabel: 'Umidade relativa (%)',
  calcPrompt: 'Digite uma temperatura e uma umidade entre 1 e 100%.',
  calcResultLabel: 'Ponto de orvalho: ',
  calcAfter: (c) => `, ${c}. Superfícies mais frias que isso, como uma janela ou um cano frio, ficam molhadas.`,
  chartHeading: 'Tabela de conforto pelo ponto de orvalho',
  colDew: 'Ponto de orvalho',
  colFeel: 'Sensação',
  below: (a) => `Abaixo de ${a}`,
  andAbove: (a) => `${a} ou mais`,
  between: (a, b) => `De ${a} a ${b}`,
  chartNote:
    'O mesmo ponto de orvalho dá a mesma sensação qualquer que seja a temperatura: 16 °C correspondem a cerca de 43% de umidade numa tarde de 29 °C e a 71% num cômodo a 21 °C, pegajoso nos dois casos.',
  whyHeading: 'Por que o ponto de orvalho diz mais que a umidade relativa',
  why1: 'A umidade relativa compara a umidade do ar com o máximo que ele poderia conter na temperatura atual, então muda o dia todo conforme o ar esquenta e esfria: uma manhã fresca pode marcar 90% e ainda parecer seca. O ponto de orvalho é a quantidade real de umidade, por isso mostra quão pegajoso está. Abaixo de 13 °C é confortável para a maioria das pessoas; entre 16 e 20 °C fica pegajoso a abafado; a partir de 21 °C, sufocante.',
  why2: [
    'O ponto de orvalho também é a temperatura até a qual o ar teria de esfriar para formar orvalho ou neblina. Veja ',
    'neblina e visibilidade (em inglês)',
    ', ',
    'risco de calor (em inglês)',
    ' e a ',
    'previsão do tempo',
    '.',
  ],
  modelCredit: 'Fora dos EUA: valores de hora em hora do modelo meteorológico Open-Meteo (CC BY 4.0) para este ponto, não medições de uma estação.',
  nwsCredit:
    'Dados: observações de estações e grade de previsão do Serviço Nacional de Meteorologia dos EUA. Escala de conforto usada nos materiais de divulgação desse serviço; cada pessoa sente a umidade de um jeito.',
  faq: [
    {
      q: 'Com que ponto de orvalho o tempo fica abafado?',
      a: 'Abaixo de uns 13 °C o ar parece seco e confortável; perto de 16 °C começa a ficar pegajoso; acima de 18 °C fica abafado; e acima de 21 °C, sufocante.',
    },
    {
      q: 'Qual a diferença entre ponto de orvalho e umidade?',
      a: 'A umidade relativa indica quão perto o ar está da saturação na temperatura atual, então muda ao longo do dia conforme o ar esquenta e esfria. O ponto de orvalho é a temperatura até a qual o ar teria de esfriar para formar orvalho, e mostra quanta umidade existe de fato.',
    },
  ],
};

const de: DewPointMessages = {
  path: '/de/taupunkt',
  metaTitle: 'Taupunkt und Luftfeuchtigkeit heute: Wie schwül wird es?',
  description:
    'Taupunkt und relative Luftfeuchtigkeit jetzt für jeden Ort, wie sie sich anfühlen, die Schwüle-Vorhersage für zwei Tage und ein Taupunkt-Rechner.',
  pageTitle: 'Taupunkt und Luftfeuchtigkeit heute: Wie schwül wird es?',
  crumb: 'Taupunkt',
  title: 'Wie feucht ist die Luft? Taupunkt und Schwüle',
  lede: 'Der Taupunkt zeigt am besten, wie schwül es sich anfühlt. Hier ist er jetzt für jeden Ort, mit der relativen Luftfeuchtigkeit und der Vorhersage für die nächsten zwei Tage.',
  loading: 'Luftfeuchtigkeit wird gemessen…',
  errorTitle: 'Feuchtedaten sind nicht verfügbar',
  errorText: 'Der Wetterdienst ist gerade nicht erreichbar. Versuchen Sie es in ein paar Minuten noch einmal.',
  noData: (p) => `Für ${p} liegen keine Feuchtedaten vor.`,
  comfort: {
    Dry: 'Trocken',
    Comfortable: 'Angenehm',
    'Pleasant, a little humid': 'Noch angenehm, leicht feucht',
    Sticky: 'Etwas schwül',
    Muggy: 'Schwül',
    Oppressive: 'Drückend schwül',
    Miserable: 'Unerträglich',
  },
  heading: (d, c) => `Taupunkt ${d}: ${c}`,
  tempLine: (t) => `Temperatur ${t}. `,
  rhLine: (rh) => `Relative Luftfeuchtigkeit ${rh}. `,
  modelAt: (t) => `Modellwert für ${t}.`,
  readingAt: (t, s) => `Messung von ${t}${s ? `, ${s}` : ''}.`,
  comingHeading: 'Die nächsten Tage',
  next24: 'Nächste 24 Stunden',
  after24: 'Die 24 Stunden danach',
  dayRange: (r) => [`Taupunkt ${r}, im ungünstigsten Moment `, ''],
  rhRange: (lo, hi) => `Die relative Luftfeuchtigkeit liegt in den nächsten zwei Tagen zwischen ${lo} und ${hi}.`,
  calcHeading: 'Taupunkt-Rechner',
  calcIntro: 'Geben Sie Lufttemperatur und relative Luftfeuchtigkeit ein, für Innenräume etwa von einem Thermostat oder Hygrometer.',
  unitGroup: 'Temperatureinheit',
  tempLabel: (u) => `Lufttemperatur (°${u})`,
  rhLabel: 'Relative Luftfeuchtigkeit (%)',
  calcPrompt: 'Geben Sie eine Temperatur und eine Luftfeuchtigkeit zwischen 1 und 100 % ein.',
  calcResultLabel: 'Taupunkt: ',
  calcAfter: (c) => `, ${c}. Flächen, die kälter sind, etwa ein Fenster oder ein kaltes Rohr, werden nass.`,
  chartHeading: 'Taupunkt-Tabelle: Wie es sich anfühlt',
  colDew: 'Taupunkt',
  colFeel: 'Empfinden',
  below: (a) => `Unter ${a}`,
  andAbove: (a) => `${a} und mehr`,
  between: (a, b) => `${a} bis ${b}`,
  chartNote:
    'Derselbe Taupunkt fühlt sich bei jeder Temperatur gleich an: 16 °C entsprechen etwa 43 % Luftfeuchtigkeit an einem Nachmittag mit 29 °C und 71 % in einem Raum mit 21 °C, beides schwül.',
  whyHeading: 'Warum der Taupunkt mehr sagt als die relative Luftfeuchtigkeit',
  why1: 'Die relative Luftfeuchtigkeit vergleicht die Feuchte in der Luft mit dem Höchstwert, den die Luft bei der aktuellen Temperatur aufnehmen könnte. Sie ändert sich deshalb den ganzen Tag, wenn die Luft wärmer und kühler wird: Ein kühler Morgen kann 90 % zeigen und sich trotzdem frisch anfühlen. Der Taupunkt gibt die tatsächliche Feuchtemenge an und zeigt so, wie schwül es ist. Unter 13 °C ist es für die meisten angenehm, zwischen 16 und 20 °C schwül, ab 21 °C drückend.',
  why2: [
    'Der Taupunkt ist auch die Temperatur, auf die sich die Luft abkühlen müsste, damit sich Tau oder Nebel bildet. Siehe ',
    'Nebel und Sicht (auf Englisch)',
    ', ',
    'Hitzerisiko (auf Englisch)',
    ' und die ',
    'Wettervorhersage',
    '.',
  ],
  modelCredit: 'Außerhalb der USA: stündliche Werte des Wettermodells Open-Meteo (CC BY 4.0) für diesen Punkt, keine Stationsmessung.',
  nwsCredit:
    'Daten: Stationsmessungen und Vorhersageraster des US-Wetterdienstes National Weather Service. Die Einteilung folgt dessen Informationsmaterial; jeder Mensch empfindet Feuchte anders.',
  faq: [
    {
      q: 'Ab welchem Taupunkt ist es schwül?',
      a: 'Unter etwa 13 °C fühlt sich die Luft trocken und angenehm an; um 16 °C wird es leicht schwül, über 18 °C schwül und über 21 °C drückend.',
    },
    {
      q: 'Was ist der Unterschied zwischen Taupunkt und Luftfeuchtigkeit?',
      a: 'Die relative Luftfeuchtigkeit gibt an, wie nah die Luft bei ihrer aktuellen Temperatur an der Sättigung ist. Sie ändert sich deshalb im Lauf des Tages, wenn die Luft wärmer und kühler wird. Der Taupunkt ist die Temperatur, auf die sich die Luft abkühlen müsste, damit sich Tau bildet, und zeigt, wie viel Feuchtigkeit tatsächlich in der Luft ist.',
    },
  ],
};

const fr: DewPointMessages = {
  path: '/fr/point-de-rosee',
  metaTitle: 'Point de rosée et humidité aujourd’hui : fera-t-il lourd ?',
  description:
    'Le point de rosée et l’humidité relative en ce moment partout dans le monde, leur ressenti, le confort prévu sur deux jours et un calculateur.',
  pageTitle: 'Point de rosée et humidité aujourd’hui : fera-t-il lourd ?',
  crumb: 'Point de rosée',
  title: 'Quelle humidité fait-il ? Point de rosée et confort',
  lede: 'Le point de rosée est la meilleure mesure de la sensation de lourdeur. Le voici en ce moment pour n’importe quel lieu, avec l’humidité relative et la prévision de confort pour les deux prochains jours.',
  loading: 'Mesure de l’humidité…',
  errorTitle: 'Les données d’humidité ne sont pas disponibles',
  errorText: 'Impossible de joindre le service météo. Réessayez dans quelques minutes.',
  noData: (p) => `Aucune donnée d’humidité pour ce lieu : ${p}.`,
  comfort: {
    Dry: 'Sec',
    Comfortable: 'Confortable',
    'Pleasant, a little humid': 'Agréable, un peu humide',
    Sticky: 'Moite',
    Muggy: 'Lourd',
    Oppressive: 'Étouffant',
    Miserable: 'Insupportable',
  },
  heading: (d, c) => `Point de rosée ${d} : ${c}`,
  tempLine: (t) => `Température ${t}. `,
  rhLine: (rh) => `Humidité relative ${rh}. `,
  modelAt: (t) => `Valeur du modèle pour ${t}.`,
  readingAt: (t, s) => `Mesure de ${t}${s ? `, ${s}` : ''}.`,
  comingHeading: 'Les prochains jours',
  next24: 'Prochaines 24 heures',
  after24: 'Les 24 heures suivantes',
  dayRange: (r) => [`Point de rosée ${r}, au pire `, ''],
  rhRange: (lo, hi) => `L’humidité relative ira de ${lo} à ${hi} au cours des deux prochains jours.`,
  calcHeading: 'Calculateur de point de rosée',
  calcIntro: 'Saisissez la température de l’air et l’humidité relative, par exemple celles d’un thermostat ou d’un hygromètre à l’intérieur.',
  unitGroup: 'Unité de température',
  tempLabel: (u) => `Température de l’air (°${u})`,
  rhLabel: 'Humidité relative (%)',
  calcPrompt: 'Saisissez une température et une humidité comprise entre 1 et 100 %.',
  calcResultLabel: 'Point de rosée : ',
  calcAfter: (c) => `, ${c}. Les surfaces plus froides, comme une vitre ou un tuyau froid, se couvrent d’eau.`,
  chartHeading: 'Tableau de confort selon le point de rosée',
  colDew: 'Point de rosée',
  colFeel: 'Ressenti',
  below: (a) => `Moins de ${a}`,
  andAbove: (a) => `${a} et plus`,
  between: (a, b) => `De ${a} à ${b}`,
  chartNote:
    'Un même point de rosée donne la même sensation quelle que soit la température : 16 °C correspondent à environ 43 % d’humidité par un après-midi à 29 °C et à 71 % dans une pièce à 21 °C, moite dans les deux cas.',
  whyHeading: 'Pourquoi le point de rosée en dit plus que l’humidité relative',
  why1: 'L’humidité relative compare la vapeur d’eau contenue dans l’air au maximum qu’il pourrait contenir à la température du moment : elle change donc toute la journée, à mesure que l’air se réchauffe et se refroidit. Un matin frais peut afficher 90 % et paraître sec. Le point de rosée mesure la quantité réelle d’humidité : il dit donc à quel point l’air est moite. En dessous de 13 °C, la plupart des gens sont à l’aise ; entre 16 et 20 °C, l’air devient moite puis lourd ; à partir de 21 °C, il est étouffant.',
  why2: [
    'Le point de rosée est aussi la température à laquelle l’air devrait se refroidir pour que se forment rosée ou brouillard. Voir ',
    'brouillard et visibilité (en anglais)',
    ', ',
    'risque de chaleur (en anglais)',
    ' et la ',
    'météo',
    '.',
  ],
  modelCredit: 'Hors des États-Unis : valeurs horaires du modèle météo Open-Meteo (CC BY 4.0) pour ce point, pas une mesure de station.',
  nwsCredit:
    'Données : observations des stations et grille de prévision du National Weather Service (États-Unis). Échelle de confort reprise de ses documents d’information ; chacun ressent l’humidité différemment.',
  faq: [
    {
      q: 'À partir de quel point de rosée fait-il lourd ?',
      a: 'En dessous d’environ 13 °C, l’air paraît sec et confortable ; vers 16 °C, il devient moite ; au-dessus de 18 °C, il fait lourd ; et au-dessus de 21 °C, c’est étouffant.',
    },
    {
      q: 'Quelle différence entre point de rosée et humidité ?',
      a: 'L’humidité relative indique à quel point l’air est proche de la saturation à sa température actuelle : elle varie donc dans la journée quand l’air se réchauffe et se refroidit. Le point de rosée est la température à laquelle l’air devrait se refroidir pour que la rosée se forme, et dit combien d’humidité il y a réellement.',
    },
  ],
};

export const DEW_POINT_MESSAGES: Record<Locale, DewPointMessages> = { en, es, pt, de, fr };
