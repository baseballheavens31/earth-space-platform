/** Worldwide air quality (/world-air-quality and twins): Open-Meteo air quality API (CAMS). */
import type { Locale } from '../locales';
import type { AqiBand, EuBand } from '../../lib/worldAir';

type Pollutant = 'pm2_5' | 'pm10' | 'ozone' | 'nitrogen_dioxide' | 'sulphur_dioxide' | 'carbon_monoxide';

export interface WorldAirMessages {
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
  nowHeading: string;
  usAqi: (v: string) => string;
  euAqi: (v: string, level: string) => string;
  bands: Record<AqiBand, string>;
  advice: Record<AqiBand, string>;
  eu: Record<EuBand, string>;
  pollutantsHeading: string;
  pollutants: Record<Pollutant, string>;
  daysHeading: string;
  worstHour: (v: string, band: string) => string;
  main: (pollutant: string) => string;
  whoCol: string;
  whoTimes: (x: string) => string;
  whoUnder: string;
  whoNote: string;
  hoursHeading: string;
  chartLabel: (from: string, to: string, lo: string, hi: string) => string;
  cleanest: (start: string, end: string, aqi: string, band: string) => string;
  allGood: string;
  today: string;
  usNote: string;
  usLink: string;
  aboutHeading: string;
  about: string;
  credit: string;
}

const en: WorldAirMessages = {
  path: '/world-air-quality',
  home: 'Home',
  crumb: 'Air quality',
  metaTitle: 'Air quality anywhere in the world: AQI now and forecast',
  description:
    'The air quality index now and for the next four days anywhere in the world, with fine particles, ozone and nitrogen dioxide, and what each level means.',
  title: 'Air quality anywhere in the world',
  lede: 'How clean the air is now and over the next four days, for any place in the world, and what that means for being outdoors.',
  loading: 'Loading the air quality forecast…',
  unavailable: 'The air quality forecast is unavailable',
  retry: 'Try again in a few minutes.',
  nowHeading: 'Now',
  usAqi: (v) => `US AQI ${v}`,
  euAqi: (v, l) => `European index ${v} (${l})`,
  bands: {
    good: 'Good',
    moderate: 'Moderate',
    sensitive: 'Unhealthy for sensitive groups',
    unhealthy: 'Unhealthy',
    veryUnhealthy: 'Very unhealthy',
    hazardous: 'Hazardous',
  },
  advice: {
    good: 'Air quality is satisfactory, with little or no risk.',
    moderate: 'Acceptable. People unusually sensitive to air pollution should consider cutting back on long or heavy exertion outdoors.',
    sensitive: 'People with heart or lung disease, older adults, children and teenagers should reduce long or heavy exertion outdoors.',
    unhealthy: 'Everyone may begin to feel effects. Sensitive groups should avoid long or heavy exertion outdoors; others should cut back.',
    veryUnhealthy: 'Health alert: everyone may have more serious effects. Avoid long or heavy exertion outdoors.',
    hazardous: 'Emergency conditions: everyone should avoid physical activity outdoors.',
  },
  eu: { good: 'good', fair: 'fair', moderate: 'moderate', poor: 'poor', veryPoor: 'very poor', extremelyPoor: 'extremely poor' },
  pollutantsHeading: 'Pollutants now',
  pollutants: {
    pm2_5: 'Fine particles (PM2.5)',
    pm10: 'Particles (PM10)',
    ozone: 'Ozone',
    nitrogen_dioxide: 'Nitrogen dioxide',
    sulphur_dioxide: 'Sulphur dioxide',
    carbon_monoxide: 'Carbon monoxide',
  },
  daysHeading: 'Next days',
  worstHour: (v, b) => `Worst hour: AQI ${v}, ${b}`,
  main: (p) => `Main pollutant now: ${p}.`,
  whoCol: 'Compared with the WHO guideline',
  whoTimes: (x) => `${x} × the guideline`,
  whoUnder: 'below the guideline',
  whoNote:
    'WHO guideline levels are 24-hour averages (ozone: 8 hours); a reading now is compared for scale, not to say the guideline is broken.',
  hoursHeading: 'Hour by hour',
  chartLabel: (a, b, lo, hi) => `US AQI each hour from ${a} to ${b}: lowest ${lo}, highest ${hi}.`,
  cleanest: (a, b, v, band) => `Cleanest air left today: ${a} to ${b}, AQI about ${v} (${band}).`,
  allGood: 'The air stays good all day today.',
  today: 'Today',
  usNote: 'In the United States, readings from official AirNow monitors and air quality alerts are here:',
  usLink: 'US air quality from AirNow monitors',
  aboutHeading: 'About these numbers',
  about:
    'These are model values from the Copernicus Atmosphere Monitoring Service (CAMS), about 11 km across in Europe and 40 km elsewhere, not readings from a monitor near you. They can miss a nearby fire, a busy road or a local inversion. The US AQI and its health advice follow the US Environmental Protection Agency; the European index follows the European Environment Agency. Follow local air quality alerts.',
  credit: 'Data: Copernicus Atmosphere Monitoring Service via Open-Meteo, CC BY 4.0. Health advice: US EPA.',
};

const es: WorldAirMessages = {
  path: '/es/calidad-del-aire',
  home: 'Inicio',
  crumb: 'Calidad del aire',
  metaTitle: 'Calidad del aire en cualquier lugar del mundo: índice y previsión',
  description:
    'El índice de calidad del aire ahora y en los próximos cuatro días en cualquier lugar del mundo, con partículas finas, ozono y NO₂, y qué supone cada nivel.',
  title: 'Calidad del aire',
  lede: 'Lo limpio que está el aire ahora y en los próximos cuatro días en cualquier lugar del mundo, y qué supone para estar al aire libre.',
  loading: 'Cargando la previsión de calidad del aire…',
  unavailable: 'La previsión de calidad del aire no está disponible',
  retry: 'Vuelve a intentarlo en unos minutos.',
  nowHeading: 'Ahora',
  usAqi: (v) => `Índice AQI de EE. UU.: ${v}`,
  euAqi: (v, l) => `Índice europeo: ${v} (${l})`,
  bands: {
    good: 'Buena',
    moderate: 'Moderada',
    sensitive: 'Dañina para grupos sensibles',
    unhealthy: 'Dañina para la salud',
    veryUnhealthy: 'Muy dañina para la salud',
    hazardous: 'Peligrosa',
  },
  advice: {
    good: 'La calidad del aire es satisfactoria, con poco o ningún riesgo.',
    moderate:
      'Aceptable. Las personas especialmente sensibles a la contaminación deberían plantearse reducir el esfuerzo prolongado o intenso al aire libre.',
    sensitive:
      'Las personas con enfermedades cardíacas o pulmonares, los mayores, los niños y los adolescentes deberían reducir el esfuerzo prolongado o intenso al aire libre.',
    unhealthy:
      'Cualquiera puede empezar a notar efectos. Los grupos sensibles deberían evitar el esfuerzo prolongado o intenso al aire libre y el resto, reducirlo.',
    veryUnhealthy: 'Alerta sanitaria: todos pueden sufrir efectos más graves. Evita el esfuerzo prolongado o intenso al aire libre.',
    hazardous: 'Condiciones de emergencia: todos deberían evitar la actividad física al aire libre.',
  },
  eu: {
    good: 'buena',
    fair: 'razonablemente buena',
    moderate: 'regular',
    poor: 'desfavorable',
    veryPoor: 'muy desfavorable',
    extremelyPoor: 'extremadamente desfavorable',
  },
  pollutantsHeading: 'Contaminantes ahora',
  pollutants: {
    pm2_5: 'Partículas finas (PM2,5)',
    pm10: 'Partículas (PM10)',
    ozone: 'Ozono',
    nitrogen_dioxide: 'Dióxido de nitrógeno',
    sulphur_dioxide: 'Dióxido de azufre',
    carbon_monoxide: 'Monóxido de carbono',
  },
  daysHeading: 'Próximos días',
  worstHour: (v, b) => `Peor hora: AQI ${v}, ${b}`,
  main: (p) => `Contaminante principal ahora: ${p}.`,
  whoCol: 'Comparado con la guía de la OMS',
  whoTimes: (x) => `${x} veces la guía`,
  whoUnder: 'por debajo de la guía',
  whoNote:
    'Los niveles guía de la OMS son medias de 24 horas (ozono: 8 horas); el valor actual se compara como referencia, no para decir que se supera la guía.',
  hoursHeading: 'Hora a hora',
  chartLabel: (a, b, lo, hi) => `AQI de EE. UU. cada hora de ${a} a ${b}: mínimo ${lo}, máximo ${hi}.`,
  cleanest: (a, b, v, band) => `Aire más limpio lo que queda de hoy: de ${a} a ${b}, AQI de unos ${v} (${band}).`,
  allGood: 'El aire se mantiene bueno todo el día de hoy.',
  today: 'Hoy',
  usNote: 'En Estados Unidos, las mediciones de las estaciones oficiales AirNow y los avisos de calidad del aire están aquí (en inglés):',
  usLink: 'Calidad del aire en EE. UU. según AirNow',
  aboutHeading: 'Sobre estas cifras',
  about:
    'Son valores de modelo del Servicio de Vigilancia Atmosférica de Copernicus (CAMS), con celdas de unos 11 km en Europa y 40 km en el resto del mundo, no mediciones de una estación cercana. Pueden pasar por alto un incendio próximo, una carretera con mucho tráfico o una inversión térmica local. El AQI de EE. UU. y sus consejos siguen a la Agencia de Protección Ambiental de EE. UU.; el índice europeo, a la Agencia Europea de Medio Ambiente. Sigue los avisos locales de calidad del aire.',
  credit: 'Datos: Servicio de Vigilancia Atmosférica de Copernicus vía Open-Meteo, CC BY 4.0. Consejos de salud: EPA de EE. UU.',
};

const pt: WorldAirMessages = {
  path: '/pt/qualidade-do-ar',
  home: 'Início',
  crumb: 'Qualidade do ar',
  metaTitle: 'Qualidade do ar em qualquer lugar do mundo: índice e previsão',
  description:
    'O índice de qualidade do ar agora e nos próximos quatro dias em qualquer lugar do mundo, com partículas finas, ozônio e NO₂, e o que cada nível significa.',
  title: 'Qualidade do ar',
  lede: 'O quanto o ar está limpo agora e nos próximos quatro dias em qualquer lugar do mundo, e o que isso significa para ficar ao ar livre.',
  loading: 'Carregando a previsão da qualidade do ar…',
  unavailable: 'A previsão da qualidade do ar não está disponível',
  retry: 'Tente de novo em alguns minutos.',
  nowHeading: 'Agora',
  usAqi: (v) => `Índice AQI dos EUA: ${v}`,
  euAqi: (v, l) => `Índice europeu: ${v} (${l})`,
  bands: {
    good: 'Boa',
    moderate: 'Moderada',
    sensitive: 'Ruim para grupos sensíveis',
    unhealthy: 'Ruim para a saúde',
    veryUnhealthy: 'Muito ruim para a saúde',
    hazardous: 'Perigosa',
  },
  advice: {
    good: 'A qualidade do ar é satisfatória, com pouco ou nenhum risco.',
    moderate: 'Aceitável. Pessoas muito sensíveis à poluição devem pensar em reduzir esforços longos ou intensos ao ar livre.',
    sensitive:
      'Pessoas com doenças cardíacas ou pulmonares, idosos, crianças e adolescentes devem reduzir esforços longos ou intensos ao ar livre.',
    unhealthy:
      'Qualquer pessoa pode começar a sentir efeitos. Grupos sensíveis devem evitar esforços longos ou intensos ao ar livre, e os demais devem reduzi-los.',
    veryUnhealthy: 'Alerta de saúde: todos podem ter efeitos mais graves. Evite esforços longos ou intensos ao ar livre.',
    hazardous: 'Condições de emergência: todos devem evitar atividade física ao ar livre.',
  },
  eu: { good: 'boa', fair: 'razoável', moderate: 'moderada', poor: 'ruim', veryPoor: 'muito ruim', extremelyPoor: 'extremamente ruim' },
  pollutantsHeading: 'Poluentes agora',
  pollutants: {
    pm2_5: 'Partículas finas (PM2,5)',
    pm10: 'Partículas (PM10)',
    ozone: 'Ozônio',
    nitrogen_dioxide: 'Dióxido de nitrogênio',
    sulphur_dioxide: 'Dióxido de enxofre',
    carbon_monoxide: 'Monóxido de carbono',
  },
  daysHeading: 'Próximos dias',
  worstHour: (v, b) => `Pior hora: AQI ${v}, ${b}`,
  main: (p) => `Principal poluente agora: ${p}.`,
  whoCol: 'Comparado com a diretriz da OMS',
  whoTimes: (x) => `${x} vezes a diretriz`,
  whoUnder: 'abaixo da diretriz',
  whoNote:
    'Os níveis de referência da OMS são médias de 24 horas (ozônio: 8 horas); o valor atual é comparado como referência, não para dizer que a diretriz foi ultrapassada.',
  hoursHeading: 'Hora a hora',
  chartLabel: (a, b, lo, hi) => `AQI dos EUA a cada hora de ${a} a ${b}: mínimo ${lo}, máximo ${hi}.`,
  cleanest: (a, b, v, band) => `Ar mais limpo no resto do dia: das ${a} às ${b}, AQI por volta de ${v} (${band}).`,
  allGood: 'O ar continua bom o dia todo hoje.',
  today: 'Hoje',
  usNote: 'Nos Estados Unidos, as medições das estações oficiais AirNow e os alertas de qualidade do ar estão aqui (em inglês):',
  usLink: 'Qualidade do ar nos EUA pelo AirNow',
  aboutHeading: 'Sobre estes números',
  about:
    'São valores de modelo do Serviço de Monitoramento da Atmosfera do Copernicus (CAMS), com células de cerca de 11 km na Europa e 40 km no resto do mundo, e não medições de uma estação perto de você. Podem não captar um incêndio próximo, uma via movimentada ou uma inversão térmica local. O AQI dos EUA e suas recomendações seguem a Agência de Proteção Ambiental dos EUA; o índice europeu segue a Agência Europeia do Ambiente. Siga os alertas locais de qualidade do ar.',
  credit: 'Dados: Serviço de Monitoramento da Atmosfera do Copernicus via Open-Meteo, CC BY 4.0. Recomendações de saúde: EPA dos EUA.',
};

const de: WorldAirMessages = {
  path: '/de/luftqualitaet',
  home: 'Startseite',
  crumb: 'Luftqualität',
  metaTitle: 'Luftqualität an jedem Ort der Welt: Index jetzt und Vorhersage',
  description:
    'Der Luftqualitätsindex jetzt und für vier Tage an jedem Ort der Welt, mit Feinstaub, Ozon und Stickstoffdioxid und was jede Stufe bedeutet.',
  title: 'Luftqualität',
  lede: 'Wie sauber die Luft jetzt und in den nächsten vier Tagen an jedem Ort der Welt ist, und was das für den Aufenthalt im Freien bedeutet.',
  loading: 'Luftqualitätsvorhersage wird geladen…',
  unavailable: 'Die Luftqualitätsvorhersage ist nicht erreichbar',
  retry: 'Versuchen Sie es in ein paar Minuten noch einmal.',
  nowHeading: 'Jetzt',
  usAqi: (v) => `US-AQI ${v}`,
  euAqi: (v, l) => `Europäischer Index ${v} (${l})`,
  bands: {
    good: 'Gut',
    moderate: 'Mäßig',
    sensitive: 'Ungesund für empfindliche Gruppen',
    unhealthy: 'Ungesund',
    veryUnhealthy: 'Sehr ungesund',
    hazardous: 'Gefährlich',
  },
  advice: {
    good: 'Die Luftqualität ist zufriedenstellend, mit wenig oder keinem Risiko.',
    moderate: 'Akzeptabel. Besonders empfindliche Menschen sollten lange oder schwere Anstrengung im Freien eher einschränken.',
    sensitive:
      'Menschen mit Herz- oder Lungenerkrankungen, Ältere, Kinder und Jugendliche sollten lange oder schwere Anstrengung im Freien einschränken.',
    unhealthy:
      'Jeder kann Auswirkungen spüren. Empfindliche Gruppen sollten lange oder schwere Anstrengung im Freien vermeiden, alle anderen sie einschränken.',
    veryUnhealthy: 'Gesundheitswarnung: Alle können stärkere Auswirkungen haben. Vermeiden Sie lange oder schwere Anstrengung im Freien.',
    hazardous: 'Notlage: Alle sollten körperliche Aktivität im Freien vermeiden.',
  },
  eu: {
    good: 'gut',
    fair: 'befriedigend',
    moderate: 'mäßig',
    poor: 'schlecht',
    veryPoor: 'sehr schlecht',
    extremelyPoor: 'extrem schlecht',
  },
  pollutantsHeading: 'Schadstoffe jetzt',
  pollutants: {
    pm2_5: 'Feinstaub (PM2,5)',
    pm10: 'Feinstaub (PM10)',
    ozone: 'Ozon',
    nitrogen_dioxide: 'Stickstoffdioxid',
    sulphur_dioxide: 'Schwefeldioxid',
    carbon_monoxide: 'Kohlenmonoxid',
  },
  daysHeading: 'Nächste Tage',
  worstHour: (v, b) => `Schlechteste Stunde: AQI ${v}, ${b}`,
  main: (p) => `Hauptschadstoff jetzt: ${p}.`,
  whoCol: 'Im Vergleich zum WHO-Richtwert',
  whoTimes: (x) => `${x}-facher Richtwert`,
  whoUnder: 'unter dem Richtwert',
  whoNote:
    'Die WHO-Richtwerte sind 24-Stunden-Mittel (Ozon: 8 Stunden); der aktuelle Wert dient nur zum Vergleich und heißt nicht, dass der Richtwert überschritten ist.',
  hoursHeading: 'Stündlich',
  chartLabel: (a, b, lo, hi) => `US-AQI jede Stunde von ${a} bis ${b}: niedrigster Wert ${lo}, höchster ${hi}.`,
  cleanest: (a, b, v, band) => `Sauberste Luft für den Rest des Tages: ${a} bis ${b} Uhr, AQI etwa ${v} (${band}).`,
  allGood: 'Die Luft bleibt heute den ganzen Tag gut.',
  today: 'Heute',
  usNote: 'Für die USA gibt es hier Messwerte der offiziellen AirNow-Stationen und Luftqualitätswarnungen (auf Englisch):',
  usLink: 'Luftqualität in den USA von AirNow',
  aboutHeading: 'Zu diesen Werten',
  about:
    'Das sind Modellwerte des Copernicus-Dienstes zur Überwachung der Atmosphäre (CAMS) mit etwa 11 km großen Feldern in Europa und 40 km anderswo, keine Messungen einer Station in Ihrer Nähe. Ein nahes Feuer, eine stark befahrene Straße oder eine örtliche Inversion können darin fehlen. Der US-AQI und seine Hinweise folgen der US-Umweltbehörde EPA, der europäische Index der Europäischen Umweltagentur. Beachten Sie örtliche Luftqualitätswarnungen.',
  credit: 'Daten: Copernicus-Dienst zur Überwachung der Atmosphäre über Open-Meteo, CC BY 4.0. Gesundheitshinweise: US-EPA.',
};

const fr: WorldAirMessages = {
  path: '/fr/qualite-de-l-air',
  home: 'Accueil',
  crumb: 'Qualité de l’air',
  metaTitle: 'Qualité de l’air partout dans le monde : indice et prévisions',
  description:
    'L’indice de qualité de l’air maintenant et sur quatre jours partout dans le monde, avec particules fines, ozone et NO₂, et ce que signifie chaque niveau.',
  title: 'Qualité de l’air',
  lede: 'À quel point l’air est propre maintenant et dans les quatre prochains jours partout dans le monde, et ce que cela signifie pour sortir.',
  loading: 'Chargement des prévisions de qualité de l’air…',
  unavailable: 'Les prévisions de qualité de l’air sont indisponibles',
  retry: 'Réessayez dans quelques minutes.',
  nowHeading: 'En ce moment',
  usAqi: (v) => `Indice AQI américain : ${v}`,
  euAqi: (v, l) => `Indice européen : ${v} (${l})`,
  bands: {
    good: 'Bonne',
    moderate: 'Modérée',
    sensitive: 'Mauvaise pour les personnes sensibles',
    unhealthy: 'Mauvaise pour la santé',
    veryUnhealthy: 'Très mauvaise pour la santé',
    hazardous: 'Dangereuse',
  },
  advice: {
    good: 'La qualité de l’air est satisfaisante, avec peu ou pas de risque.',
    moderate:
      'Acceptable. Les personnes particulièrement sensibles à la pollution devraient envisager de limiter les efforts longs ou intenses en extérieur.',
    sensitive:
      'Les personnes atteintes de maladies cardiaques ou pulmonaires, les personnes âgées, les enfants et les adolescents devraient limiter les efforts longs ou intenses en extérieur.',
    unhealthy:
      'Chacun peut commencer à ressentir des effets. Les personnes sensibles devraient éviter les efforts longs ou intenses en extérieur, les autres les limiter.',
    veryUnhealthy: 'Alerte sanitaire : tout le monde peut subir des effets plus graves. Évitez les efforts longs ou intenses en extérieur.',
    hazardous: 'Situation d’urgence : tout le monde devrait éviter l’activité physique en extérieur.',
  },
  eu: {
    good: 'bonne',
    fair: 'moyenne',
    moderate: 'dégradée',
    poor: 'mauvaise',
    veryPoor: 'très mauvaise',
    extremelyPoor: 'extrêmement mauvaise',
  },
  pollutantsHeading: 'Polluants en ce moment',
  pollutants: {
    pm2_5: 'Particules fines (PM2,5)',
    pm10: 'Particules (PM10)',
    ozone: 'Ozone',
    nitrogen_dioxide: 'Dioxyde d’azote',
    sulphur_dioxide: 'Dioxyde de soufre',
    carbon_monoxide: 'Monoxyde de carbone',
  },
  daysHeading: 'Prochains jours',
  worstHour: (v, b) => `Pire heure : AQI ${v}, ${b}`,
  main: (p) => `Polluant principal en ce moment : ${p}.`,
  whoCol: 'Par rapport à la valeur guide de l’OMS',
  whoTimes: (x) => `${x} fois la valeur guide`,
  whoUnder: 'sous la valeur guide',
  whoNote:
    'Les valeurs guides de l’OMS sont des moyennes sur 24 heures (ozone : 8 heures) ; la mesure actuelle sert de repère, pas à dire que la valeur guide est dépassée.',
  hoursHeading: 'Heure par heure',
  chartLabel: (a, b, lo, hi) => `AQI américain heure par heure de ${a} à ${b} : minimum ${lo}, maximum ${hi}.`,
  cleanest: (a, b, v, band) => `Air le plus propre pour le reste de la journée : de ${a} à ${b}, AQI d’environ ${v} (${band}).`,
  allGood: 'L’air reste bon toute la journée.',
  today: 'Aujourd’hui',
  usNote: 'Aux États-Unis, les mesures des stations officielles AirNow et les alertes à la pollution sont ici (en anglais) :',
  usLink: 'Qualité de l’air aux États-Unis selon AirNow',
  aboutHeading: 'À propos de ces chiffres',
  about:
    'Ce sont des valeurs de modèle du service Copernicus de surveillance de l’atmosphère (CAMS), sur des mailles d’environ 11 km en Europe et 40 km ailleurs, et non des mesures d’une station proche. Elles peuvent manquer un incendie voisin, une route très fréquentée ou une inversion de température locale. L’AQI américain et ses conseils suivent l’Agence américaine de protection de l’environnement ; l’indice européen suit l’Agence européenne pour l’environnement. Suivez les alertes locales à la pollution.',
  credit: 'Données : service Copernicus de surveillance de l’atmosphère via Open-Meteo, CC BY 4.0. Conseils de santé : EPA (États-Unis).',
};

export const WORLD_AIR_MESSAGES: Record<Locale, WorldAirMessages> = { en, es, pt, de, fr };
