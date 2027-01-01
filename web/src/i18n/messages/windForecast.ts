/** Wind forecast near me (/wind-forecast and twins): hourly speed, gusts and direction for two days. */
import type { Locale } from '../locales';

export interface WindForecastMessages {
  path: string;
  home: string;
  crumb: string;
  metaTitle: string;
  description: string;
  title: string;
  lede: string;
  loading: string;
  unavailable: string;
  /** Shown instead of the technical error in translations. */
  errorText: string;
  noForecast: (place: string) => string;
  /** Speed unit shown on this page: mph in English, km/h elsewhere. */
  unit: string;
  windiest: (when: string, speed: string, gust: string | null) => string;
  /** Direction (16-point abbreviation) or null when variable; Beaufort label and force. */
  from: (dir: string | null, label: string, force: number) => string;
  gustWarning: string;
  chartRegion: string;
  chartLabel: string;
  legend: (max: string) => string;
  feelHeading: string;
  feel: string[];
  /** [text](/path) links; pages only in English say so. */
  explain: string;
  sourceModel: string;
  sourceNws: string;
  /** Beaufort forces 0 to 12, as used mid-sentence. */
  beaufort: string[];
  /** 16 compass points from north, clockwise. */
  compass: string[];
}

const en: WindForecastMessages = {
  path: '/wind-forecast',
  home: 'Home',
  crumb: 'Wind forecast',
  metaTitle: 'Wind forecast near me: speed, gusts and direction by hour',
  description:
    'Hour-by-hour wind speed, gusts and direction for the next two days for any place, with the windiest time and what each wind speed feels like.',
  title: 'Wind forecast near me',
  lede: 'Hour-by-hour wind speed, gusts and direction for the next two days, anywhere (from the National Weather Service in the US and a global weather model elsewhere), with the windiest time and what each wind speed feels like.',
  loading: 'Loading the wind forecast…',
  unavailable: 'The wind forecast is unavailable',
  errorText: 'The forecast service did not answer. Try again in a few minutes.',
  noForecast: (place) => `The wind forecast covers the United States. There is none for ${place}.`,
  unit: 'mph',
  windiest: (when, speed, gust) => `Windiest: ${when}, ${speed} mph${gust ? ` gusting ${gust}` : ''}`,
  from: (dir, label, force) => `From the ${dir ?? 'variable direction'}: ${label.toLowerCase()} (Beaufort force ${force}).`,
  gustWarning: 'Gusts this strong can bring down branches and cause power cuts.',
  chartRegion: 'Hourly wind chart, scrolls sideways on small screens',
  chartLabel: 'Hourly wind speed and gusts for the next 48 hours.',
  legend: (max) => `Solid bars: average wind; pale bars: gusts; arrows point where the wind is blowing to. Tallest bar ${max} mph.`,
  feelHeading: 'What wind speeds feel like',
  feel: [
    'Under 8 mph: leaves rustle; you feel it on your face.',
    '8 to 12 mph: leaves and small twigs move all the time; a light flag stretches out.',
    '13 to 18 mph: small branches move, dust and loose paper blow about.',
    '19 to 24 mph: small trees in leaf begin to sway; whitecaps form on lakes.',
    '25 to 31 mph: large branches sway; umbrellas are hard to use.',
    '32 to 46 mph: whole trees move and walking is difficult.',
    '47 mph and up: branches break and some damage to roofs is possible.',
  ],
  explain:
    'Wind direction is where the wind comes from: a north wind blows from the north. Gusts are short bursts, usually 30 to 50% stronger than the average. See also the [barometer](/barometric-pressure) and [weather alerts](/alerts) for wind advisories.',
  sourceModel:
    'Outside the US: hourly values from the Open-Meteo weather model (CC BY 4.0) for this spot, not a station reading. Winds are for 10 m (33 ft) above open ground.',
  sourceNws: 'Data: National Weather Service forecast grid (2.5 km), converted from km/h. Winds are for 10 m (33 ft) above open ground.',
  beaufort: [
    'Calm',
    'Light air',
    'Light breeze',
    'Gentle breeze',
    'Moderate breeze',
    'Fresh breeze',
    'Strong breeze',
    'Near gale',
    'Gale',
    'Strong gale',
    'Storm',
    'Violent storm',
    'Hurricane force',
  ],
  compass: ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'],
};

const es: WindForecastMessages = {
  path: '/es/prevision-del-viento',
  home: 'Inicio',
  crumb: 'Previsión del viento',
  metaTitle: 'Previsión del viento por horas: velocidad, rachas y dirección',
  description:
    'Velocidad del viento, rachas y dirección hora a hora para los próximos dos días en cualquier lugar, con el momento de más viento y qué se siente.',
  title: 'Previsión del viento por horas',
  lede: 'Velocidad del viento, rachas y dirección hora a hora para los próximos dos días en cualquier lugar (del Servicio Meteorológico Nacional en EE. UU. y de un modelo meteorológico global en el resto del mundo), con el momento de más viento y qué se siente con cada velocidad.',
  loading: 'Cargando la previsión del viento…',
  unavailable: 'La previsión del viento no está disponible',
  errorText: 'El servicio de previsión no respondió. Inténtalo de nuevo dentro de unos minutos.',
  noForecast: (place) => `No hay previsión del viento disponible para ${place}.`,
  unit: 'km/h',
  windiest: (when, speed, gust) => `Más viento: ${when}, ${speed} km/h${gust ? ` con rachas de ${gust}` : ''}`,
  from: (dir, label, force) =>
    `${dir ? `Viento del ${dir}` : 'Dirección variable'}: ${label} (fuerza ${force} en la escala de Beaufort).`,
  gustWarning: 'Rachas así de fuertes pueden derribar ramas y provocar cortes de luz.',
  chartRegion: 'Gráfico del viento por horas; en pantallas pequeñas se desplaza de lado',
  chartLabel: 'Velocidad media del viento y rachas hora a hora durante las próximas 48 horas.',
  legend: (max) =>
    `Barras sólidas: viento medio; barras claras: rachas; las flechas apuntan hacia donde sopla el viento. La barra más alta es de ${max} km/h.`,
  feelHeading: 'Qué se siente con cada velocidad del viento',
  feel: [
    'Menos de 13 km/h: las hojas susurran y notas el aire en la cara.',
    'De 13 a 19 km/h: las hojas y las ramitas se mueven sin parar; una bandera ligera se extiende.',
    'De 20 a 29 km/h: se mueven las ramas pequeñas y vuelan el polvo y los papeles.',
    'De 30 a 39 km/h: los árboles pequeños con hojas empiezan a balancearse y se forman crestas blancas en los lagos.',
    'De 40 a 50 km/h: se balancean las ramas grandes y cuesta usar el paraguas.',
    'De 51 a 74 km/h: se mueven árboles enteros y cuesta caminar.',
    '75 km/h o más: se rompen ramas y pueden producirse daños en algunos tejados.',
  ],
  explain:
    'La dirección del viento indica de dónde viene: un viento del norte sopla desde el norte. Las rachas son golpes de viento breves, normalmente entre un 30 y un 50 % más fuertes que el viento medio. Consulta también el [barómetro](/barometric-pressure) y los [avisos meteorológicos de EE. UU.](/alerts) (en inglés).',
  sourceModel:
    'Fuera de EE. UU.: valores por horas del modelo meteorológico de Open-Meteo (CC BY 4.0) para este punto, no medidas de una estación. El viento se da a 10 m sobre terreno despejado.',
  sourceNws:
    'Datos: rejilla de previsión del Servicio Meteorológico Nacional de EE. UU. (2,5 km). El viento se da a 10 m sobre terreno despejado.',
  beaufort: [
    'calma',
    'ventolina',
    'brisa muy débil',
    'brisa débil',
    'brisa moderada',
    'brisa fresca',
    'brisa fuerte',
    'viento fuerte',
    'temporal',
    'temporal fuerte',
    'temporal duro',
    'temporal muy duro',
    'huracán',
  ],
  compass: ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSO', 'SO', 'OSO', 'O', 'ONO', 'NO', 'NNO'],
};

const pt: WindForecastMessages = {
  path: '/pt/previsao-do-vento',
  home: 'Início',
  crumb: 'Previsão do vento',
  metaTitle: 'Previsão do vento por hora: velocidade, rajadas e direção',
  description:
    'Velocidade do vento, rajadas e direção hora a hora nos próximos dois dias em qualquer lugar, com o horário de vento mais forte.',
  title: 'Previsão do vento por hora',
  lede: 'Velocidade do vento, rajadas e direção hora a hora nos próximos dois dias em qualquer lugar (do Serviço Nacional de Meteorologia nos EUA e de um modelo meteorológico global no resto do mundo), com o horário de vento mais forte e o que cada velocidade significa na prática.',
  loading: 'Carregando a previsão do vento…',
  unavailable: 'A previsão do vento não está disponível',
  errorText: 'O serviço de previsão não respondeu. Tente de novo em alguns minutos.',
  noForecast: (place) => `Não há previsão do vento disponível para ${place}.`,
  unit: 'km/h',
  windiest: (when, speed, gust) => `Vento mais forte: ${when}, ${speed} km/h${gust ? ` com rajadas de ${gust}` : ''}`,
  from: (dir, label, force) => `${dir ? `Vento de ${dir}` : 'Direção variável'}: ${label} (força ${force} na escala de Beaufort).`,
  gustWarning: 'Rajadas tão fortes podem derrubar galhos e causar falta de energia.',
  chartRegion: 'Gráfico do vento por hora; em telas pequenas, role para o lado',
  chartLabel: 'Velocidade média do vento e rajadas hora a hora nas próximas 48 horas.',
  legend: (max) =>
    `Barras cheias: vento médio; barras claras: rajadas; as setas apontam para onde o vento está soprando. A barra mais alta é de ${max} km/h.`,
  feelHeading: 'O que cada velocidade de vento significa',
  feel: [
    'Menos de 13 km/h: as folhas farfalham e você sente o vento no rosto.',
    'De 13 a 19 km/h: folhas e raminhos se mexem o tempo todo, e uma bandeira leve se estende.',
    'De 20 a 29 km/h: os galhos finos se mexem, e poeira e papéis soltos voam.',
    'De 30 a 39 km/h: árvores pequenas com folhas começam a balançar, e surgem cristas brancas nos lagos.',
    'De 40 a 50 km/h: os galhos grossos balançam e fica difícil usar guarda-chuva.',
    'De 51 a 74 km/h: árvores inteiras se movem e fica difícil caminhar.',
    '75 km/h ou mais: galhos se quebram e pode haver danos em alguns telhados.',
  ],
  explain:
    'A direção do vento indica de onde ele vem: um vento norte sopra do norte. Rajadas são picos curtos, em geral de 30% a 50% mais fortes que o vento médio. Veja também o [barômetro](/barometric-pressure) e os [alertas meteorológicos dos EUA](/alerts) (em inglês).',
  sourceModel:
    'Fora dos EUA: valores horários do modelo meteorológico Open-Meteo (CC BY 4.0) para este ponto, não leituras de uma estação. O vento é medido a 10 m acima de terreno aberto.',
  sourceNws:
    'Dados: grade de previsão do Serviço Nacional de Meteorologia dos EUA (2,5 km). O vento é medido a 10 m acima de terreno aberto.',
  beaufort: [
    'calmaria',
    'aragem',
    'brisa leve',
    'brisa fraca',
    'brisa moderada',
    'brisa forte',
    'vento fresco',
    'vento forte',
    'ventania',
    'ventania forte',
    'tempestade',
    'tempestade violenta',
    'furacão',
  ],
  compass: ['N', 'NNE', 'NE', 'ENE', 'L', 'ESE', 'SE', 'SSE', 'S', 'SSO', 'SO', 'OSO', 'O', 'ONO', 'NO', 'NNO'],
};

const de: WindForecastMessages = {
  path: '/de/windvorhersage',
  home: 'Startseite',
  crumb: 'Windvorhersage',
  metaTitle: 'Windvorhersage stündlich: Windstärke, Böen und Windrichtung',
  description:
    'Windgeschwindigkeit, Böen und Windrichtung Stunde für Stunde für die nächsten zwei Tage an jedem Ort, mit der windigsten Zeit des Tages.',
  title: 'Windvorhersage für Ihren Ort',
  lede: 'Windgeschwindigkeit, Böen und Windrichtung Stunde für Stunde für die nächsten zwei Tage, überall auf der Welt (in den USA vom National Weather Service, sonst aus einem globalen Wettermodell), mit der windigsten Zeit und wie sich jede Windstärke anfühlt.',
  loading: 'Windvorhersage wird geladen…',
  unavailable: 'Die Windvorhersage ist nicht verfügbar',
  errorText: 'Der Vorhersagedienst hat nicht geantwortet. Versuchen Sie es in ein paar Minuten erneut.',
  noForecast: (place) => `Für ${place} ist keine Windvorhersage verfügbar.`,
  unit: 'km/h',
  windiest: (when, speed, gust) => `Am windigsten: ${when}, ${speed} km/h${gust ? `, Böen bis ${gust}` : ''}`,
  from: (dir, label, force) => `${dir ? `Wind aus ${dir}` : 'Wechselnde Windrichtung'}: ${label} (Windstärke ${force} Beaufort).`,
  gustWarning: 'So starke Böen können Äste abbrechen und Stromausfälle verursachen.',
  chartRegion: 'Stündliches Winddiagramm, auf kleinen Bildschirmen seitlich scrollbar',
  chartLabel: 'Mittlerer Wind und Böen Stunde für Stunde für die nächsten 48 Stunden.',
  legend: (max) =>
    `Volle Balken: mittlerer Wind; helle Balken: Böen; die Pfeile zeigen, wohin der Wind weht. Höchster Balken ${max} km/h.`,
  feelHeading: 'Wie sich Windgeschwindigkeiten anfühlen',
  feel: [
    'Unter 13 km/h: Blätter rascheln, man spürt den Wind im Gesicht.',
    '13 bis 19 km/h: Blätter und dünne Zweige bewegen sich ständig, eine leichte Fahne streckt sich.',
    '20 bis 29 km/h: dünne Zweige bewegen sich, Staub und loses Papier wirbeln auf.',
    '30 bis 39 km/h: kleine belaubte Bäume beginnen zu schwanken, auf Seen bilden sich Schaumkronen.',
    '40 bis 50 km/h: große Äste schwanken, Regenschirme sind kaum zu benutzen.',
    '51 bis 74 km/h: ganze Bäume bewegen sich, das Gehen wird schwierig.',
    'Ab 75 km/h: Äste brechen, an manchen Dächern sind Schäden möglich.',
  ],
  explain:
    'Die Windrichtung gibt an, woher der Wind kommt: Nordwind weht aus dem Norden. Böen sind kurze Windstöße, meist 30 bis 50 % stärker als der mittlere Wind. Siehe auch das [Barometer](/barometric-pressure) und die [Wetterwarnungen für die USA](/alerts) (auf Englisch).',
  sourceModel:
    'Außerhalb der USA: Stundenwerte aus dem Wettermodell von Open-Meteo (CC BY 4.0) für diesen Punkt, keine Stationsmessung. Wind in 10 m Höhe über freiem Gelände.',
  sourceNws:
    'Daten: Vorhersageraster des US-Wetterdienstes National Weather Service (2,5 km). Wind in 10 m Höhe über freiem Gelände.',
  beaufort: [
    'Windstille',
    'leiser Zug',
    'leichte Brise',
    'schwache Brise',
    'mäßige Brise',
    'frische Brise',
    'starker Wind',
    'steifer Wind',
    'stürmischer Wind',
    'Sturm',
    'schwerer Sturm',
    'orkanartiger Sturm',
    'Orkan',
  ],
  compass: ['N', 'NNO', 'NO', 'ONO', 'O', 'OSO', 'SO', 'SSO', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'],
};

const fr: WindForecastMessages = {
  path: '/fr/prevision-du-vent',
  home: 'Accueil',
  crumb: 'Prévisions du vent',
  metaTitle: 'Prévisions du vent heure par heure : vitesse, rafales, direction',
  description:
    'Vitesse du vent, rafales et direction heure par heure pour les deux prochains jours, partout, avec le moment le plus venteux et ce qu’on ressent.',
  title: 'Prévisions du vent près de chez vous',
  lede: 'Vitesse du vent, rafales et direction heure par heure pour les deux prochains jours, partout dans le monde (du service météo national aux États-Unis, d’un modèle météo mondial ailleurs), avec le moment le plus venteux et ce que l’on ressent à chaque vitesse.',
  loading: 'Chargement des prévisions du vent…',
  unavailable: 'Les prévisions du vent ne sont pas disponibles',
  errorText: 'Le service de prévision n’a pas répondu. Réessayez dans quelques minutes.',
  noForecast: (place) => `Aucune prévision du vent n’est disponible pour ${place}.`,
  unit: 'km/h',
  windiest: (when, speed, gust) => `Le plus venteux : ${when}, ${speed} km/h${gust ? `, rafales à ${gust}` : ''}`,
  from: (dir, label, force) =>
    `${dir ? `Vent de ${dir}` : 'Direction variable'} : ${label} (force ${force} sur l’échelle de Beaufort).`,
  gustWarning: 'Des rafales aussi fortes peuvent faire tomber des branches et provoquer des coupures de courant.',
  chartRegion: 'Graphique du vent heure par heure, défilement horizontal sur petit écran',
  chartLabel: 'Vent moyen et rafales heure par heure pour les 48 prochaines heures.',
  legend: (max) =>
    `Barres pleines : vent moyen ; barres claires : rafales ; les flèches indiquent vers où souffle le vent. Barre la plus haute : ${max} km/h.`,
  feelHeading: 'Ce que l’on ressent selon la vitesse du vent',
  feel: [
    'Moins de 13 km/h : les feuilles bruissent, on sent l’air sur le visage.',
    'De 13 à 19 km/h : les feuilles et les brindilles bougent sans arrêt, un drapeau léger se déploie.',
    'De 20 à 29 km/h : les petites branches bougent, la poussière et les papiers s’envolent.',
    'De 30 à 39 km/h : les petits arbres feuillus commencent à se balancer, des moutons se forment sur les lacs.',
    'De 40 à 50 km/h : les grosses branches se balancent, le parapluie devient difficile à tenir.',
    'De 51 à 74 km/h : les arbres entiers bougent et la marche devient difficile.',
    '75 km/h et plus : des branches cassent et certains toits peuvent être endommagés.',
  ],
  explain:
    'La direction du vent indique d’où il vient : un vent du nord souffle depuis le nord. Les rafales sont de brèves pointes, en général 30 à 50 % plus fortes que le vent moyen. Voir aussi le [baromètre](/barometric-pressure) et les [alertes météo aux États-Unis](/alerts) (en anglais).',
  sourceModel:
    'Hors des États-Unis : valeurs horaires du modèle météo Open-Meteo (CC BY 4.0) pour ce point, et non le relevé d’une station. Vent à 10 m au-dessus d’un terrain dégagé.',
  sourceNws:
    'Données : grille de prévision du service météo national des États-Unis (National Weather Service, 2,5 km). Vent à 10 m au-dessus d’un terrain dégagé.',
  beaufort: [
    'calme',
    'très légère brise',
    'légère brise',
    'petite brise',
    'jolie brise',
    'bonne brise',
    'vent frais',
    'grand frais',
    'coup de vent',
    'fort coup de vent',
    'tempête',
    'violente tempête',
    'ouragan',
  ],
  compass: ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSO', 'SO', 'OSO', 'O', 'ONO', 'NO', 'NNO'],
};

export const WIND_FORECAST_MESSAGES: Record<Locale, WindForecastMessages> = { en, es, pt, de, fr };
