/** Fog and visibility (/fog-visibility and twins). Distances outside English are metric. */
import type { Faq } from '../../lib/faqs';
import type { Locale } from '../locales';

/** visWord() in lib/batch7 gives these. */
export type VisWord = 'Dense fog' | 'Fog' | 'Mist or haze' | 'Slightly hazy' | 'Clear';

export interface FogMessages {
  path: string;
  metaTitle: string;
  description: string;
  home: string;
  crumbParent: string;
  crumb: string;
  title: string;
  lede: string;
  loading: string;
  unavailable: string;
  noNws: (place: string) => string;
  vis: Record<VisWord, string>;
  sumHeading: (word: string, distance: string) => string;
  noReading: string;
  spread: (deg: string, close: boolean) => string;
  modelAt: (time: string) => string;
  readingAt: (time: string, station: string | null) => string;
  fcHeading: string;
  noFog: string;
  noForecast: string;
  spellRange: (from: string, to: string) => string;
  spell: (word: string, distance: string) => string;
  aboutHeading: string;
  about: string;
  driving: string;
  modelNote: string;
  nwsNote: string;
  faq: Faq[];
}

const en: FogMessages = {
  path: '/fog-visibility',
  metaTitle: 'Fog and visibility near me: now and the next 48 hours',
  description:
    'How far you can see right now and when fog is expected over the next two days, for any place, with what each level of visibility means.',
  home: 'Home',
  crumbParent: 'Weather',
  crumb: 'Fog and visibility',
  title: 'Fog and visibility near me',
  lede: 'How far you can see right now and when fog is expected over the next two days, anywhere: from the nearest weather station and the National Weather Service in the US, and a global weather model elsewhere.',
  loading: 'Checking visibility…',
  unavailable: 'Visibility data is unavailable',
  noNws: (p) => `These readings cover the United States. There is no National Weather Service data for ${p}.`,
  vis: { 'Dense fog': 'Dense fog', Fog: 'Fog', 'Mist or haze': 'Mist or haze', 'Slightly hazy': 'Slightly hazy', Clear: 'Clear' },
  sumHeading: (w, d) => `${w}: visibility ${d}`,
  noReading: 'No visibility reading right now',
  spread: (d, c) => `The air is ${d} above its dew point${c ? ', close enough for fog to form if it cools a little more' : ''}. `,
  modelAt: (t) => `Model value for ${t}.`,
  readingAt: (t, s) => `Reading at ${t}${s ? `, ${s}` : ''}.`,
  fcHeading: 'Fog in the forecast',
  noFog: 'No fog is expected in the next two days.',
  noForecast: 'The visibility forecast is not available here.',
  spellRange: (a, b) => `${a} to ${b}`,
  spell: (w, d) => `${w.toLowerCase()}, down to ${d}`,
  aboutHeading: 'About fog',
  about:
    'Fog is a cloud at ground level. It forms when air cools to its dew point, most often on clear, calm nights, in valleys and near water. The National Weather Service issues a dense fog advisory when visibility falls to a quarter of a mile or less across a wide area.',
  driving:
    'Driving in fog: use low beams (high beams reflect back), slow down, leave extra room, and never stop in a travel lane. See [humidity and dew point](/dew-point) and [weather alerts](/alerts).',
  modelNote: 'Outside the US: hourly values from the Open-Meteo weather model (CC BY 4.0) for this spot, not a station reading.',
  nwsNote: 'Data: National Weather Service station observations and the forecast grid’s visibility layer.',
  faq: [],
};

const es: FogMessages = {
  path: '/es/niebla-y-visibilidad',
  metaTitle: 'Niebla y visibilidad cerca de mí: ahora y en 48 horas',
  description:
    'Cuánto se ve ahora mismo y cuándo se espera niebla en los próximos dos días, en cualquier lugar, con lo que significa cada nivel de visibilidad.',
  home: 'Inicio',
  crumbParent: 'El tiempo',
  crumb: 'Niebla y visibilidad',
  title: 'Niebla y visibilidad cerca de mí',
  lede: 'Cuánto se ve ahora mismo y cuándo se espera niebla en los próximos dos días, en cualquier lugar: con la estación meteorológica más cercana y el Servicio Meteorológico Nacional en EE. UU., y con un modelo meteorológico mundial en el resto del mundo.',
  loading: 'Comprobando la visibilidad…',
  unavailable: 'Los datos de visibilidad no están disponibles',
  noNws: (p) => `Estos datos cubren Estados Unidos. No hay datos del Servicio Meteorológico Nacional para ${p}.`,
  vis: { 'Dense fog': 'Niebla densa', Fog: 'Niebla', 'Mist or haze': 'Neblina o calima', 'Slightly hazy': 'Algo brumoso', Clear: 'Despejado' },
  sumHeading: (w, d) => `${w}: visibilidad de ${d}`,
  noReading: 'Ahora mismo no hay dato de visibilidad',
  spread: (d, c) =>
    `El aire está ${d} por encima de su punto de rocío${c ? ', tan cerca que puede formarse niebla si se enfría un poco más' : ''}. `,
  modelAt: (t) => `Valor del modelo para ${t}.`,
  readingAt: (t, s) => `Medición de ${t}${s ? `, ${s}` : ''}.`,
  fcHeading: 'Niebla en la previsión',
  noFog: 'No se espera niebla en los próximos dos días.',
  noForecast: 'La previsión de visibilidad no está disponible aquí.',
  spellRange: (a, b) => `${a} a ${b}`,
  spell: (w, d) => `${w.toLowerCase()}, hasta ${d}`,
  aboutHeading: 'Sobre la niebla',
  about:
    'La niebla es una nube a ras de suelo. Se forma cuando el aire se enfría hasta su punto de rocío, sobre todo en noches despejadas y sin viento, en valles y cerca del agua. En EE. UU., el Servicio Meteorológico Nacional emite un aviso por niebla densa cuando la visibilidad baja a unos 400 metros o menos en una zona amplia.',
  driving:
    'Al conducir con niebla: usa las luces de cruce (las largas se reflejan y deslumbran), reduce la velocidad, deja más distancia y no te detengas nunca en un carril de circulación. Consulta también [humedad y punto de rocío](/dew-point) y [avisos meteorológicos](/alerts).',
  modelNote: 'Fuera de EE. UU.: valores horarios del modelo meteorológico Open-Meteo (CC BY 4.0) para este punto, no mediciones de una estación.',
  nwsNote: 'Datos: observaciones de estaciones del National Weather Service y capa de visibilidad de su rejilla de previsión.',
  faq: [
    {
      q: '¿Cuándo se forma la niebla?',
      a: 'Cuando el aire se enfría hasta su punto de rocío, a menudo en noches despejadas y sin viento, en valles y cerca del agua. Suele levantarse unas horas después del amanecer, cuando el suelo se calienta.',
    },
    {
      q: '¿Qué visibilidad se considera niebla?',
      a: 'Oficialmente, una visibilidad de menos de 1 km; si el aire húmedo y velado aún deja ver más lejos, se llama neblina. Los avisos por niebla densa suelen emitirse con visibilidades de menos de unos 400 m.',
    },
  ],
};

const pt: FogMessages = {
  path: '/pt/neblina-e-visibilidade',
  metaTitle: 'Neblina e visibilidade perto de mim: agora e em 48 horas',
  description:
    'Até onde dá para enxergar agora e quando há previsão de neblina nos próximos dois dias, em qualquer lugar, com o que significa cada nível de visibilidade.',
  home: 'Início',
  crumbParent: 'Previsão do tempo',
  crumb: 'Neblina e visibilidade',
  title: 'Neblina e visibilidade perto de mim',
  lede: 'Até onde dá para enxergar agora e quando há previsão de neblina nos próximos dois dias, em qualquer lugar: pela estação meteorológica mais próxima e pelo Serviço Nacional de Meteorologia nos EUA, e por um modelo meteorológico global no resto do mundo.',
  loading: 'Verificando a visibilidade…',
  unavailable: 'Os dados de visibilidade estão indisponíveis',
  noNws: (p) => `Estes dados cobrem os Estados Unidos. Não há dados do Serviço Nacional de Meteorologia para este local: ${p}.`,
  vis: { 'Dense fog': 'Neblina densa', Fog: 'Neblina', 'Mist or haze': 'Névoa seca ou úmida', 'Slightly hazy': 'Levemente enevoado', Clear: 'Céu limpo' },
  sumHeading: (w, d) => `${w}: visibilidade de ${d}`,
  noReading: 'Nenhuma leitura de visibilidade no momento',
  spread: (d, c) =>
    `O ar está ${d} acima do ponto de orvalho${c ? ', perto o bastante para formar neblina se esfriar mais um pouco' : ''}. `,
  modelAt: (t) => `Valor do modelo para ${t}.`,
  readingAt: (t, s) => `Leitura de ${t}${s ? `, ${s}` : ''}.`,
  fcHeading: 'Neblina na previsão',
  noFog: 'Não há previsão de neblina nos próximos dois dias.',
  noForecast: 'A previsão de visibilidade não está disponível aqui.',
  spellRange: (a, b) => `${a} a ${b}`,
  spell: (w, d) => `${w.toLowerCase()}, até ${d}`,
  aboutHeading: 'Sobre a neblina',
  about:
    'Neblina é uma nuvem rente ao chão. Ela se forma quando o ar esfria até o ponto de orvalho, principalmente em noites limpas e sem vento, em vales e perto da água. Nos EUA, o Serviço Nacional de Meteorologia emite um aviso de neblina densa quando a visibilidade cai para cerca de 400 metros ou menos numa área extensa.',
  driving:
    'Dirigindo com neblina: use o farol baixo (o alto reflete de volta e ofusca), reduza a velocidade, aumente a distância e nunca pare numa faixa de rolamento. Veja também [umidade e ponto de orvalho](/dew-point) e [alertas meteorológicos](/alerts).',
  modelNote: 'Fora dos EUA: valores de hora em hora do modelo meteorológico Open-Meteo (CC BY 4.0) para este ponto, não leituras de uma estação.',
  nwsNote: 'Dados: observações de estações do National Weather Service e camada de visibilidade da grade de previsão.',
  faq: [
    {
      q: 'Quando a neblina se forma?',
      a: 'Quando o ar esfria até o ponto de orvalho, muitas vezes em noites limpas e sem vento, em vales e perto da água. Ela costuma se dissipar algumas horas depois do nascer do sol, quando o chão esquenta.',
    },
    {
      q: 'Que visibilidade conta como neblina?',
      a: 'Oficialmente, visibilidade abaixo de 1 km; quando o ar úmido e embaçado ainda deixa ver mais longe, é névoa. Avisos de neblina densa costumam ser emitidos com visibilidade abaixo de cerca de 400 m.',
    },
  ],
};

const de: FogMessages = {
  path: '/de/nebel-sichtweite',
  metaTitle: 'Nebel und Sichtweite in meiner Nähe: jetzt und 48 Stunden',
  description:
    'Wie weit Sie gerade sehen können und wann in den nächsten zwei Tagen Nebel erwartet wird, für jeden Ort, mit der Bedeutung jeder Sichtweite.',
  home: 'Startseite',
  crumbParent: 'Wetter',
  crumb: 'Nebel und Sichtweite',
  title: 'Nebel und Sichtweite in meiner Nähe',
  lede: 'Wie weit Sie gerade sehen können und wann in den nächsten zwei Tagen Nebel erwartet wird, überall: in den USA von der nächsten Wetterstation und dem Nationalen Wetterdienst, anderswo aus einem globalen Wettermodell.',
  loading: 'Sichtweite wird geprüft …',
  unavailable: 'Die Sichtweitendaten sind nicht verfügbar',
  noNws: (p) => `Diese Messwerte decken die Vereinigten Staaten ab. Für ${p} gibt es keine Daten des Nationalen Wetterdienstes der USA.`,
  vis: { 'Dense fog': 'Dichter Nebel', Fog: 'Nebel', 'Mist or haze': 'Dunst', 'Slightly hazy': 'Leicht diesig', Clear: 'Klare Sicht' },
  sumHeading: (w, d) => `${w}: Sichtweite ${d}`,
  noReading: 'Gerade kein Sichtweiten-Messwert',
  spread: (d, c) => `Die Luft liegt ${d} über ihrem Taupunkt${c ? ', so nah, dass sich Nebel bilden kann, wenn sie noch etwas abkühlt' : ''}. `,
  modelAt: (t) => `Modellwert für ${t}.`,
  readingAt: (t, s) => `Messung von ${t}${s ? `, ${s}` : ''}.`,
  fcHeading: 'Nebel in der Vorhersage',
  noFog: 'In den nächsten zwei Tagen wird kein Nebel erwartet.',
  noForecast: 'Für diesen Ort gibt es keine Sichtweitenvorhersage.',
  spellRange: (a, b) => `${a} bis ${b}`,
  spell: (w, d) => `${w}, bis auf ${d}`,
  aboutHeading: 'Über Nebel',
  about:
    'Nebel ist eine Wolke am Boden. Er entsteht, wenn Luft bis zu ihrem Taupunkt abkühlt, meist in klaren, windstillen Nächten, in Tälern und in Gewässernähe. In den USA gibt der Nationale Wetterdienst eine Warnung vor dichtem Nebel heraus, wenn die Sichtweite großflächig auf etwa 400 Meter oder weniger sinkt.',
  driving:
    'Autofahren bei Nebel: Abblendlicht einschalten (Fernlicht wird zurückgeworfen und blendet), langsamer fahren, mehr Abstand halten und nie auf der Fahrbahn anhalten. Siehe auch [Luftfeuchtigkeit und Taupunkt](/dew-point) und [Wetterwarnungen](/alerts).',
  modelNote: 'Außerhalb der USA: Stundenwerte aus dem Wettermodell von Open-Meteo (CC BY 4.0) für diesen Punkt, keine Stationsmessung.',
  nwsNote: 'Daten: Stationsbeobachtungen des National Weather Service und die Sichtweitenebene seines Vorhersagegitters.',
  faq: [
    {
      q: 'Wann bildet sich Nebel?',
      a: 'Wenn Luft bis zu ihrem Taupunkt abkühlt, oft in klaren, windstillen Nächten, in Tälern und in Gewässernähe. Meist löst er sich einige Stunden nach Sonnenaufgang auf, wenn sich der Boden erwärmt.',
    },
    {
      q: 'Ab welcher Sichtweite spricht man von Nebel?',
      a: 'Offiziell bei einer Sichtweite unter 1 km; reicht die Sicht in der feuchten, trüben Luft weiter, spricht man von feuchtem Dunst. Warnungen vor dichtem Nebel gibt es meist bei Sichtweiten unter etwa 400 m.',
    },
  ],
};

const fr: FogMessages = {
  path: '/fr/brouillard-visibilite',
  metaTitle: 'Brouillard et visibilité près de chez moi : maintenant et 48 h',
  description:
    'Jusqu’où l’on voit en ce moment et quand le brouillard est attendu dans les deux prochains jours, partout, avec ce que veut dire chaque niveau de visibilité.',
  home: 'Accueil',
  crumbParent: 'Météo',
  crumb: 'Brouillard et visibilité',
  title: 'Brouillard et visibilité près de chez moi',
  lede: 'Jusqu’où l’on voit en ce moment et quand le brouillard est attendu dans les deux prochains jours, partout : d’après la station météo la plus proche et le Service météorologique national aux États-Unis, et un modèle météo mondial ailleurs.',
  loading: 'Vérification de la visibilité…',
  unavailable: 'Les données de visibilité sont indisponibles',
  noNws: (p) => `Ces relevés couvrent les États-Unis. Il n’y a pas de données du Service météorologique national pour ${p}.`,
  vis: { 'Dense fog': 'Brouillard dense', Fog: 'Brouillard', 'Mist or haze': 'Brume', 'Slightly hazy': 'Légèrement brumeux', Clear: 'Visibilité dégagée' },
  sumHeading: (w, d) => `${w} : visibilité de ${d}`,
  noReading: 'Pas de mesure de visibilité en ce moment',
  spread: (d, c) =>
    `L’air est ${d} au-dessus de son point de rosée${c ? ', assez près pour que le brouillard se forme s’il se refroidit encore un peu' : ''}. `,
  modelAt: (t) => `Valeur du modèle pour ${t}.`,
  readingAt: (t, s) => `Mesure de ${t}${s ? `, ${s}` : ''}.`,
  fcHeading: 'Le brouillard dans la prévision',
  noFog: 'Aucun brouillard n’est attendu dans les deux prochains jours.',
  noForecast: 'La prévision de visibilité n’est pas disponible ici.',
  spellRange: (a, b) => `${a} à ${b}`,
  spell: (w, d) => `${w.toLowerCase()}, jusqu’à ${d}`,
  aboutHeading: 'À propos du brouillard',
  about:
    'Le brouillard est un nuage au ras du sol. Il se forme quand l’air se refroidit jusqu’à son point de rosée, le plus souvent par nuit claire et calme, dans les vallées et près de l’eau. Aux États-Unis, le Service météorologique national émet un avis de brouillard dense quand la visibilité tombe à environ 400 mètres ou moins sur une large zone.',
  driving:
    'Conduire dans le brouillard : allumez les feux de croisement (les feux de route se réfléchissent et éblouissent), ralentissez, augmentez les distances et ne vous arrêtez jamais sur une voie de circulation. Voir aussi [humidité et point de rosée](/dew-point) et [alertes météo](/alerts).',
  modelNote: 'Hors des États-Unis : valeurs horaires du modèle météo Open-Meteo (CC BY 4.0) pour ce point, et non mesures d’une station.',
  nwsNote: 'Données : observations des stations du National Weather Service et couche de visibilité de sa grille de prévision.',
  faq: [
    {
      q: 'Quand le brouillard se forme-t-il ?',
      a: 'Quand l’air se refroidit jusqu’à son point de rosée, souvent par nuit claire et calme, dans les vallées et près de l’eau. Il se lève en général quelques heures après le lever du soleil, quand le sol se réchauffe.',
    },
    {
      q: 'À partir de quelle visibilité parle-t-on de brouillard ?',
      a: 'Officiellement, quand la visibilité est inférieure à 1 km ; si l’air humide et voilé laisse voir plus loin, on parle de brume. Les avis de brouillard dense sont en général émis pour une visibilité inférieure à environ 400 m.',
    },
  ],
};

export const FOG_MESSAGES: Record<Locale, FogMessages> = { en, es, pt, de, fr };
