/** Barometric pressure near me (/barometric-pressure and twins). */
import type { Locale } from '../locales';

/** lib/batch7 pressureWord(), in its order: high, normal, low, very low. */
export const PRESSURE_WORDS_EN = ['High: usually settled, dry weather', 'Normal', 'Low: unsettled weather is likely', 'Very low: a strong storm is nearby'];
/** lib/batch7 tendency().word values. */
export const TENDENCY_EN = ['steady', 'rising', 'falling', 'quickly rising', 'quickly falling'] as const;
/** lib/pressureOutlook word values, in its order. */
export const OUTLOOK_EN = [
  'falling fast over the next day: wind and rain are likely',
  'falling over the next day: the weather is likely to turn more unsettled',
  'rising fast over the next day: clearing, often breezy at first',
  'rising over the next day: settling down',
  'steady over the next day: little change in the weather',
];
type Tendency = (typeof TENDENCY_EN)[number];

export interface BarometerMessages {
  path: string;
  home: string;
  /** Weather crumb (English site only). */
  crumbParent: string | null;
  crumb: string;
  metaTitle: string;
  description: string;
  title: string;
  lede: string;
  loading: string;
  unavailable: string;
  /** Shown instead of the provider's message outside English. */
  retry: string | null;
  noStation: (place: string) => string;
  /** Headline: the reading and its trend. */
  headline: (hpa: string, inHg: string, trend: string | null) => string;
  subline: (hpa: string, inHg: string) => string;
  tendency: Record<Tendency, string>;
  /** PRESSURE_WORDS_EN, in the same order. */
  words: [string, string, string, string];
  falling: string;
  rising: string;
  steady: string;
  /** day and time: weekday and clock time in the page's language (English: one string in day). */
  station: (name: string, id: string, km: number, day: string, time: string) => string;
  chartLabel: string;
  hoursAgo: string;
  now: string;
  chartCaption: string;
  aheadHeading: string;
  /** OUTLOOK_EN index, signed hPa change, inHg change. */
  outlook: (i: number, change: string, inHg: string) => string;
  sharpDrop: (drop: string, day: string, time: string) => string;
  outlookLabel: (hpa: string, day: string) => string;
  outlookCaption: (place: string) => string;
  howHeading: string;
  /** "[text](/path)" becomes a link. */
  how: [string, string];
  sourceModel: string;
  sourceNws: string;
}

const en: BarometerMessages = {
  path: '/barometric-pressure',
  home: 'Home',
  crumbParent: 'Weather',
  crumb: 'Barometer',
  metaTitle: 'Barometric pressure near me: now and the last two days',
  description:
    'Air pressure now at the nearest National Weather Service station, whether it is rising or falling, the last two days on a chart and what it means.',
  title: 'Barometric pressure near me',
  lede: 'Air pressure now at the nearest National Weather Service station and where it is heading over the next three days, for any place, whether it is rising or falling, with what the changes usually mean for the weather.',
  loading: 'Reading the barometer…',
  unavailable: 'Pressure readings are unavailable',
  retry: null,
  noStation: (p) =>
    `No US weather station is reporting pressure near ${p}; the forecast below covers every place. Station readings cover the United States.`,
  headline: (_h, inHg, t) => `${inHg} inHg${t ? `, ${t}` : ''}`,
  subline: (h) => `${h} hPa (millibars), adjusted to sea level`,
  tendency: { steady: 'steady', rising: 'rising', falling: 'falling', 'quickly rising': 'quickly rising', 'quickly falling': 'quickly falling' },
  words: ['High: usually settled, dry weather', 'Normal', 'Low: unsettled weather is likely', 'Very low: a strong storm is nearby'],
  falling: 'Falling pressure often means clouds, wind and rain on the way.',
  rising: 'Rising pressure usually brings clearing and calmer weather.',
  steady: 'Steady pressure usually means the current weather will hold for a while.',
  station: (name, id, km, t) => `${name} (${id}), ${Math.round(km * 0.621371)} miles away; reading at ${t}.`,
  chartLabel: 'Pressure over the last 48 hours.',
  hoursAgo: '48 hours ago',
  now: 'now',
  chartCaption: 'Sea-level pressure in inches of mercury, from hourly readings.',
  aheadHeading: 'The next three days',
  outlook: (i, c, inHg) => `Pressure is ${OUTLOOK_EN[i]} (${c} hPa, ${inHg} inHg).`,
  sharpDrop: (d, w) => ` Watch for a sharp drop of ${d} hPa in three hours from about ${w}, the sign of a storm or strong front.`,
  outlookLabel: (h, d) => `Sea-level pressure from two days ago to three days ahead; lowest ahead ${h} hPa on ${d}.`,
  outlookCaption: (p) =>
    `Sea-level pressure in hectopascals: the past two days (solid) and the forecast (dashed), from the Open-Meteo weather model for ${p}.`,
  howHeading: 'How to read a barometer',
  how: [
    'Normal sea-level pressure is about 29.92 inches (1013 hPa). Highs above about 30.2 inches bring sinking air and fair weather; lows below about 29.8 bring rising air, clouds and rain. The trend matters more than the number: a fall of more than 0.06 inches (2 hPa) in three hours often means a storm is approaching. Readings are adjusted to sea level so places at different heights can be compared.',
    'Some people with migraines or arthritis say they feel big pressure drops. See the [forecast](/weather) and [wind forecast](/wind-forecast) for what comes next.',
  ],
  sourceModel:
    'Data: the Open-Meteo weather model (CC BY 4.0) for this spot, past and forecast hours; outside the US there are no NWS station readings.',
  sourceNws:
    'Data: National Weather Service station observations (api.weather.gov), readings preliminary; the three-day outlook from the Open-Meteo weather model (CC BY 4.0).',
};

const es: BarometerMessages = {
  path: '/es/presion-atmosferica',
  home: 'Inicio',
  crumbParent: null,
  crumb: 'Presión atmosférica',
  metaTitle: 'Presión atmosférica hoy en tu ciudad: si sube o baja',
  description:
    'La presión atmosférica ahora en tu ciudad, si sube o baja, los dos últimos días y los tres próximos en un gráfico, y qué suelen anunciar los cambios.',
  title: 'Presión atmosférica en tu ciudad',
  lede: 'La presión atmosférica ahora y hacia dónde va en los próximos tres días en cualquier lugar, si está subiendo o bajando, y qué suelen significar los cambios para el tiempo.',
  loading: 'Leyendo el barómetro…',
  unavailable: 'Los datos de presión no están disponibles',
  retry: 'No se pudieron cargar los datos. Vuelve a intentarlo en unos minutos.',
  noStation: (p) =>
    `Ninguna estación meteorológica de EE. UU. informa de la presión cerca de ${p}; la previsión de abajo vale para cualquier lugar.`,
  headline: (h, _i, t) => `${h} hPa${t ? `, ${t}` : ''}`,
  subline: () => 'Hectopascales (milibares), presión reducida al nivel del mar',
  tendency: { steady: 'estable', rising: 'subiendo', falling: 'bajando', 'quickly rising': 'subiendo rápido', 'quickly falling': 'bajando rápido' },
  words: ['Alta: suele haber tiempo estable y seco', 'Normal', 'Baja: es probable que el tiempo sea inestable', 'Muy baja: hay una tormenta fuerte cerca'],
  falling: 'Cuando la presión baja, suelen llegar nubes, viento y lluvia.',
  rising: 'Cuando la presión sube, el cielo suele despejarse y el tiempo se calma.',
  steady: 'Con la presión estable, el tiempo actual suele mantenerse un tiempo.',
  station: (name, id, km, d, t) => `${name} (${id}), a ${Math.round(km)} km; lectura del ${d} a las ${t}.`,
  chartLabel: 'Presión en las últimas 48 horas.',
  hoursAgo: 'hace 48 horas',
  now: 'ahora',
  chartCaption: 'Presión al nivel del mar en hectopascales, con lecturas cada hora.',
  aheadHeading: 'Los próximos tres días',
  outlook: (i, c) =>
    `${
      [
        'La presión bajará rápido durante el próximo día: es probable que haya viento y lluvia',
        'La presión bajará durante el próximo día: es probable que el tiempo se vuelva más inestable',
        'La presión subirá rápido durante el próximo día: se despejará, a menudo con viento al principio',
        'La presión subirá durante el próximo día: el tiempo se irá estabilizando',
        'La presión se mantendrá estable durante el próximo día: pocos cambios en el tiempo',
      ][i]
    } (${c} hPa en 24 horas).`,
  sharpDrop: (d, day, t) => ` Atención a una caída brusca de ${d} hPa en tres horas a partir del ${day} hacia las ${t}, señal de una tormenta o de un frente fuerte.`,
  outlookLabel: (h, d) => `Presión al nivel del mar desde hace dos días hasta dentro de tres; la más baja prevista, ${h} hPa, el ${d}.`,
  outlookCaption: (p) =>
    `Presión al nivel del mar en hectopascales: los dos últimos días (línea continua) y la previsión (discontinua), del modelo meteorológico Open-Meteo para ${p}.`,
  howHeading: 'Cómo leer un barómetro',
  how: [
    'La presión normal al nivel del mar ronda los 1013 hPa. Las altas presiones, por encima de unos 1020 hPa, traen aire que desciende y buen tiempo; las bajas, por debajo de unos 1010 hPa, traen aire que asciende, nubes y lluvia. La tendencia importa más que el número: una caída de más de 2 hPa en tres horas suele indicar que se acerca una tormenta. Las lecturas se reducen al nivel del mar para poder comparar lugares a distintas alturas.',
    'Algunas personas con migraña o artrosis dicen notar las bajadas fuertes de presión. Mira la [previsión del tiempo](/es/el-tiempo) y la [previsión del viento (en inglés)](/wind-forecast) para saber qué viene.',
  ],
  sourceModel:
    'Datos: modelo meteorológico Open-Meteo (CC BY 4.0) para este punto, horas pasadas y previstas; fuera de EE. UU. no hay lecturas de estaciones del Servicio Meteorológico Nacional (NWS).',
  sourceNws:
    'Datos: observaciones de estaciones del Servicio Meteorológico Nacional de EE. UU. (api.weather.gov), lecturas provisionales; la previsión a tres días, del modelo meteorológico Open-Meteo (CC BY 4.0).',
};

const pt: BarometerMessages = {
  path: '/pt/pressao-atmosferica',
  home: 'Início',
  crumbParent: null,
  crumb: 'Pressão atmosférica',
  metaTitle: 'Pressão atmosférica hoje na sua cidade: subindo ou caindo',
  description:
    'A pressão atmosférica agora na sua cidade, se está subindo ou caindo, os dois últimos dias e os três próximos num gráfico, e o que as mudanças anunciam.',
  title: 'Pressão atmosférica na sua cidade',
  lede: 'A pressão atmosférica agora e como ela deve ficar nos próximos três dias em qualquer lugar, se está subindo ou caindo, e o que as mudanças costumam significar para o tempo.',
  loading: 'Lendo o barômetro…',
  unavailable: 'Os dados de pressão não estão disponíveis',
  retry: 'Não foi possível carregar os dados. Tente de novo em alguns minutos.',
  noStation: (p) =>
    `Nenhuma estação meteorológica dos EUA informa a pressão perto do local escolhido (${p}); a previsão abaixo vale para qualquer lugar.`,
  headline: (h, _i, t) => `${h} hPa${t ? `, ${t}` : ''}`,
  subline: () => 'Hectopascais (milibares), pressão ajustada ao nível do mar',
  tendency: { steady: 'estável', rising: 'subindo', falling: 'caindo', 'quickly rising': 'subindo rápido', 'quickly falling': 'caindo rápido' },
  words: ['Alta: costuma trazer tempo firme e seco', 'Normal', 'Baixa: o tempo deve ficar instável', 'Muito baixa: há uma tempestade forte por perto'],
  falling: 'Pressão em queda costuma trazer nuvens, vento e chuva.',
  rising: 'Pressão em alta costuma trazer céu mais limpo e tempo mais calmo.',
  steady: 'Com a pressão estável, o tempo atual costuma continuar por um tempo.',
  station: (name, id, km, d, t) => `${name} (${id}), a ${Math.round(km)} km; leitura de ${d}, às ${t}.`,
  chartLabel: 'Pressão nas últimas 48 horas.',
  hoursAgo: '48 horas atrás',
  now: 'agora',
  chartCaption: 'Pressão ao nível do mar em hectopascais, com leituras de hora em hora.',
  aheadHeading: 'Os próximos três dias',
  outlook: (i, c) =>
    `${
      [
        'A pressão vai cair rápido no próximo dia: vento e chuva são prováveis',
        'A pressão vai cair no próximo dia: o tempo deve ficar mais instável',
        'A pressão vai subir rápido no próximo dia: o céu deve abrir, muitas vezes com vento no começo',
        'A pressão vai subir no próximo dia: o tempo vai firmando',
        'A pressão deve ficar estável no próximo dia: pouca mudança no tempo',
      ][i]
    } (${c} hPa em 24 horas).`,
  sharpDrop: (d, day, t) => ` Atenção a uma queda brusca de ${d} hPa em três horas a partir de ${day}, por volta das ${t}, sinal de tempestade ou de uma frente forte.`,
  outlookLabel: (h, d) => `Pressão ao nível do mar de dois dias atrás até daqui a três dias; a mais baixa prevista é de ${h} hPa (${d}).`,
  outlookCaption: (p) =>
    `Pressão ao nível do mar em hectopascais: os dois últimos dias (linha contínua) e a previsão (tracejada), do modelo meteorológico Open-Meteo. Local: ${p}.`,
  howHeading: 'Como ler um barômetro',
  how: [
    'A pressão normal ao nível do mar é de cerca de 1013 hPa. Altas pressões, acima de uns 1020 hPa, trazem ar descendente e tempo bom; baixas pressões, abaixo de uns 1010 hPa, trazem ar ascendente, nuvens e chuva. A tendência importa mais que o número: uma queda de mais de 2 hPa em três horas muitas vezes indica que uma tempestade está chegando. As leituras são ajustadas ao nível do mar para comparar lugares em altitudes diferentes.',
    'Algumas pessoas com enxaqueca ou artrite dizem sentir as quedas fortes de pressão. Veja a [previsão do tempo](/pt/previsao-do-tempo) e a [previsão do vento (em inglês)](/wind-forecast) para saber o que vem por aí.',
  ],
  sourceModel:
    'Dados: modelo meteorológico Open-Meteo (CC BY 4.0) para este ponto, horas passadas e previstas; fora dos EUA não há leituras de estações do Serviço Nacional de Meteorologia (NWS).',
  sourceNws:
    'Dados: observações de estações do Serviço Nacional de Meteorologia dos EUA (api.weather.gov), leituras preliminares; a previsão de três dias, do modelo meteorológico Open-Meteo (CC BY 4.0).',
};

const de: BarometerMessages = {
  path: '/de/luftdruck',
  home: 'Startseite',
  crumbParent: null,
  crumb: 'Luftdruck',
  metaTitle: 'Luftdruck aktuell an Ihrem Ort: steigend oder fallend',
  description:
    'Der Luftdruck jetzt an Ihrem Ort, ob er steigt oder fällt, die letzten zwei und die nächsten drei Tage als Grafik und was die Änderungen meist bedeuten.',
  title: 'Luftdruck an Ihrem Ort',
  lede: 'Der Luftdruck jetzt und wohin er sich in den nächsten drei Tagen entwickelt, für jeden Ort, ob er steigt oder fällt, und was die Änderungen meist für das Wetter bedeuten.',
  loading: 'Das Barometer wird abgelesen…',
  unavailable: 'Luftdruckwerte sind nicht verfügbar',
  retry: 'Die Daten konnten nicht geladen werden. Bitte versuchen Sie es in ein paar Minuten erneut.',
  noStation: (p) =>
    `Keine US-Wetterstation meldet den Luftdruck in der Nähe des gewählten Orts (${p}); die Vorhersage unten gilt für jeden Ort.`,
  headline: (h, _i, t) => `${h} hPa${t ? `, ${t}` : ''}`,
  subline: () => 'Hektopascal (Millibar), auf Meereshöhe reduziert',
  tendency: { steady: 'gleichbleibend', rising: 'steigend', falling: 'fallend', 'quickly rising': 'rasch steigend', 'quickly falling': 'rasch fallend' },
  words: ['Hoch: meist beständiges, trockenes Wetter', 'Normal', 'Tief: wechselhaftes Wetter ist wahrscheinlich', 'Sehr tief: ein kräftiger Sturm ist in der Nähe'],
  falling: 'Fallender Luftdruck kündigt oft Wolken, Wind und Regen an.',
  rising: 'Steigender Luftdruck bringt meist Aufklaren und ruhigeres Wetter.',
  steady: 'Bei gleichbleibendem Luftdruck hält sich das aktuelle Wetter meist eine Weile.',
  station: (name, id, km, d, t) => `${name} (${id}), ${Math.round(km)} km entfernt; Messung von ${d}, ${t} Uhr.`,
  chartLabel: 'Luftdruck in den letzten 48 Stunden.',
  hoursAgo: 'vor 48 Stunden',
  now: 'jetzt',
  chartCaption: 'Luftdruck auf Meereshöhe in Hektopascal, aus stündlichen Messungen.',
  aheadHeading: 'Die nächsten drei Tage',
  outlook: (i, c) =>
    `${
      [
        'Der Luftdruck fällt im Lauf des nächsten Tages rasch: Wind und Regen sind wahrscheinlich',
        'Der Luftdruck fällt im Lauf des nächsten Tages: Das Wetter wird wahrscheinlich wechselhafter',
        'Der Luftdruck steigt im Lauf des nächsten Tages rasch: Es klart auf, anfangs oft windig',
        'Der Luftdruck steigt im Lauf des nächsten Tages: Das Wetter beruhigt sich',
        'Der Luftdruck bleibt im Lauf des nächsten Tages gleich: Das Wetter ändert sich kaum',
      ][i]
    } (${c} hPa in 24 Stunden).`,
  sharpDrop: (d, day, t) => ` Achten Sie auf einen starken Druckabfall um ${d} hPa in drei Stunden ab ${day} gegen ${t} Uhr, ein Zeichen für einen Sturm oder eine kräftige Front.`,
  outlookLabel: (h, d) => `Luftdruck auf Meereshöhe von vor zwei Tagen bis in drei Tagen; der tiefste erwartete Wert ist ${h} hPa am ${d}.`,
  outlookCaption: (p) =>
    `Luftdruck auf Meereshöhe in Hektopascal: die letzten zwei Tage (durchgezogen) und die Vorhersage (gestrichelt), aus dem Wettermodell Open-Meteo. Ort: ${p}.`,
  howHeading: 'So lesen Sie ein Barometer',
  how: [
    'Normaler Luftdruck auf Meereshöhe liegt bei etwa 1013 hPa. Hochdruck über etwa 1020 hPa bringt absinkende Luft und schönes Wetter; Tiefdruck unter etwa 1010 hPa bringt aufsteigende Luft, Wolken und Regen. Der Trend zählt mehr als der Wert: Ein Fall um mehr als 2 hPa in drei Stunden bedeutet oft, dass ein Sturm naht. Die Werte werden auf Meereshöhe umgerechnet, damit sich Orte in verschiedener Höhe vergleichen lassen.',
    'Manche Menschen mit Migräne oder Arthrose sagen, dass sie starke Luftdruckabfälle spüren. Was als Nächstes kommt, zeigen die [Wettervorhersage](/de/wetter) und die [Windvorhersage (auf Englisch)](/wind-forecast).',
  ],
  sourceModel:
    'Daten: Wettermodell Open-Meteo (CC BY 4.0) für diesen Punkt, vergangene und vorhergesagte Stunden; außerhalb der USA gibt es keine Stationsmessungen des US-Wetterdienstes (NWS).',
  sourceNws:
    'Daten: Stationsmessungen des US-Wetterdienstes National Weather Service (api.weather.gov), vorläufige Werte; die Dreitagesvorhersage aus dem Wettermodell Open-Meteo (CC BY 4.0).',
};

const fr: BarometerMessages = {
  path: '/fr/pression-atmospherique',
  home: 'Accueil',
  crumbParent: null,
  crumb: 'Pression atmosphérique',
  metaTitle: 'Pression atmosphérique chez vous : en hausse ou en baisse',
  description:
    'La pression atmosphérique chez vous, si elle monte ou baisse, les deux derniers jours et les trois prochains en graphique, et ce que cela annonce.',
  title: 'Pression atmosphérique chez vous',
  lede: 'La pression atmosphérique maintenant et son évolution sur les trois prochains jours, partout dans le monde : si elle monte ou baisse, et ce que ces changements annoncent d’habitude pour le temps.',
  loading: 'Lecture du baromètre…',
  unavailable: 'Les mesures de pression ne sont pas disponibles',
  retry: 'Les données n’ont pas pu être chargées. Réessayez dans quelques minutes.',
  noStation: (p) =>
    `Aucune station météo américaine ne mesure la pression près du lieu choisi (${p}) ; la prévision ci-dessous vaut pour tous les lieux.`,
  headline: (h, _i, t) => `${h} hPa${t ? `, ${t}` : ''}`,
  subline: () => 'Hectopascals (millibars), pression ramenée au niveau de la mer',
  tendency: { steady: 'stable', rising: 'en hausse', falling: 'en baisse', 'quickly rising': 'en hausse rapide', 'quickly falling': 'en baisse rapide' },
  words: ['Haute : temps en général stable et sec', 'Normale', 'Basse : temps instable probable', 'Très basse : une forte tempête est proche'],
  falling: 'Une pression qui baisse annonce souvent nuages, vent et pluie.',
  rising: 'Une pression qui monte amène en général un ciel qui se dégage et un temps plus calme.',
  steady: 'Une pression stable signifie en général que le temps actuel va durer un moment.',
  station: (name, id, km, d, t) => `${name} (${id}), à ${Math.round(km)} km ; mesure du ${d} à ${t}.`,
  chartLabel: 'Pression sur les dernières 48 heures.',
  hoursAgo: 'il y a 48 heures',
  now: 'maintenant',
  chartCaption: 'Pression au niveau de la mer en hectopascals, d’après les mesures horaires.',
  aheadHeading: 'Les trois prochains jours',
  outlook: (i, c) =>
    `${
      [
        'La pression va baisser vite dans les prochaines 24 heures : vent et pluie probables',
        'La pression va baisser dans les prochaines 24 heures : le temps devrait devenir plus instable',
        'La pression va monter vite dans les prochaines 24 heures : éclaircies, souvent avec du vent au début',
        'La pression va monter dans les prochaines 24 heures : le temps se calme',
        'La pression restera stable dans les prochaines 24 heures : peu de changement de temps',
      ][i]
    } (${c} hPa en 24 heures).`,
  sharpDrop: (d, day, t) => ` Attention à une chute brutale de ${d} hPa en trois heures à partir de ${day}, vers ${t}, signe d’une tempête ou d’un front actif.`,
  outlookLabel: (h, d) => `Pression au niveau de la mer d’il y a deux jours jusqu’à dans trois jours ; la plus basse prévue, ${h} hPa, le ${d}.`,
  outlookCaption: (p) =>
    `Pression au niveau de la mer en hectopascals : les deux derniers jours (trait plein) et la prévision (pointillés), d’après le modèle météo Open-Meteo. Lieu : ${p}.`,
  howHeading: 'Comment lire un baromètre',
  how: [
    'La pression normale au niveau de la mer est d’environ 1013 hPa. Les hautes pressions, au-dessus de 1020 hPa environ, amènent de l’air qui descend et du beau temps ; les basses pressions, en dessous de 1010 hPa environ, de l’air qui monte, des nuages et de la pluie. La tendance compte plus que la valeur : une baisse de plus de 2 hPa en trois heures annonce souvent une tempête. Les mesures sont ramenées au niveau de la mer pour comparer des lieux à des altitudes différentes.',
    'Certaines personnes sujettes aux migraines ou à l’arthrose disent ressentir les fortes baisses de pression. Consultez la [météo](/fr/meteo) et les [prévisions de vent (en anglais)](/wind-forecast) pour la suite.',
  ],
  sourceModel:
    'Données : modèle météo Open-Meteo (CC BY 4.0) pour ce point, heures passées et prévues ; hors des États-Unis, il n’y a pas de mesures des stations du service météo américain (NWS).',
  sourceNws:
    'Données : observations des stations du service météo américain, le National Weather Service (api.weather.gov), mesures provisoires ; la prévision à trois jours, du modèle météo Open-Meteo (CC BY 4.0).',
};

export const BAROMETER_MESSAGES: Record<Locale, BarometerMessages> = { en, es, pt, de, fr };
