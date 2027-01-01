/** UV index today (/uv-index and twins): hourly and weekly UV, protection times and time to burn. Health wording: see docs/native-review.md. */
import type { Locale } from '../locales';
import type { Faq } from '../../lib/faqs';

/** WHO categories by rounded UV index: 0–2, 3–5, 6–7, 8–10, 11+. */
export type UvBand = 'low' | 'moderate' | 'high' | 'veryHigh' | 'extreme';
export const uvBand = (uvi: number): UvBand => {
  const u = Math.round(uvi);
  return u <= 2 ? 'low' : u <= 5 ? 'moderate' : u <= 7 ? 'high' : u <= 10 ? 'veryHigh' : 'extreme';
};

export interface UvMessages {
  path: string;
  home: string;
  crumb: string;
  metaTitle: string;
  description: string;
  title: string;
  lede: string;
  bands: Record<UvBand, { label: string; advice: string }>;
  peakIn: (place: string) => string;
  tooLow: string;
  around: (time: string) => string;
  protect: (from: string, to: string) => string;
  hoursHeading: string;
  chartAria: (place: string, peak: number, time: string) => string;
  srcForecast: string;
  srcNws: string;
  srcClear: string;
  reflect: string;
  weekHeading: string;
  today: string;
  burnHeading: string;
  yourSkin: string;
  skins: [string, string, string, string, string, string];
  noBurn: string;
  burn: (peak: number, min: number) => string;
  burnNote: string;
  scaleHeading: string;
  scale: string;
  links: { text: string; to: string }[];
  faq: Faq[];
}

const en: UvMessages = {
  path: '/uv-index',
  home: 'Home',
  crumb: 'UV index',
  metaTitle: 'UV index today and this week, and how long until you burn',
  description:
    'The UV index at your place hour by hour today and for the next seven days, allowing for cloud and ozone, when to protect your skin, and time to burn.',
  title: 'UV index today',
  lede: 'How strong the Sun’s ultraviolet light will be at your place today, hour by hour and through the week, when you need protection, and how long before your skin burns.',
  bands: {
    low: { label: 'Low', advice: 'No protection needed for most people.' },
    moderate: { label: 'Moderate', advice: 'Seek shade around midday; wear a hat and sunscreen.' },
    high: { label: 'High', advice: 'Protection needed: shade, hat, sunglasses and sunscreen, and less time in the midday sun.' },
    veryHigh: { label: 'Very high', advice: 'Extra protection: avoid the midday sun and cover up.' },
    extreme: { label: 'Extreme', advice: 'Avoid being outside around midday; unprotected skin burns very quickly.' },
  },
  peakIn: (p) => `Today’s peak in ${p}`,
  tooLow: 'The Sun stays too low today for meaningful UV.',
  around: (t) => `Around ${t}.`,
  protect: (a, b) => ` Protection is recommended from about ${a} to ${b}.`,
  hoursHeading: 'Hour by hour',
  chartAria: (p, u, t) => `Bar chart of the UV index each hour today in ${p}, peaking at ${u} around ${t}.`,
  srcForecast: 'Forecast from Open-Meteo (ECMWF and Copernicus CAMS models), which allows for cloud and the ozone layer.',
  srcNws: 'Estimated from the Sun’s height and the National Weather Service cloud forecast.',
  srcClear: 'Clear-sky estimate from the Sun’s height (no cloud forecast for this place, so cloudy hours will be lower).',
  reflect: 'Snow, water and sand reflect UV and raise it; high altitude adds about 10% per 1,000 m.',
  weekHeading: 'Highest UV each day this week',
  today: 'Today',
  burnHeading: 'How long before you burn',
  yourSkin: 'Your skin',
  skins: ['Very fair, always burns', 'Fair, burns easily', 'Medium, sometimes burns', 'Olive, rarely burns', 'Brown, very rarely burns', 'Dark brown or black'],
  noBurn: 'Burning is unlikely today: the UV stays very low.',
  burn: (u, min) => `At today’s peak of ${u}, unprotected skin like yours may start to redden after about ${min} minutes.`,
  burnNote:
    'A rough guide from the UV dose that reddens each skin type. Sunscreen used properly stretches it (SPF 30 by up to about 30 times in tests, far less in real use), and sand, water and snow shorten it. Children and anyone on light-sensitising medicines burn sooner.',
  scaleHeading: 'What the numbers mean',
  scale:
    'The UV index follows the World Health Organization scale. Fair skin can burn in under 15 minutes at a UV index of 10 or more. UV passes through light cloud, so a hazy day can still burn.',
  links: [],
  faq: [],
};

const es: UvMessages = {
  path: '/es/indice-uv',
  home: 'Inicio',
  crumb: 'Índice UV',
  metaTitle: 'Índice UV hoy y esta semana, y cuánto tardas en quemarte',
  description:
    'El índice UV en tu ubicación hora a hora hoy y los próximos siete días, con nubes y ozono, cuándo proteger la piel y en cuánto tiempo te quemas.',
  title: 'Índice UV hoy',
  lede: 'Qué intensidad tendrá hoy la radiación ultravioleta del Sol donde estás, hora a hora y a lo largo de la semana, cuándo necesitas protegerte y cuánto tarda tu piel en quemarse.',
  bands: {
    low: { label: 'Bajo', advice: 'La mayoría de las personas no necesita protección.' },
    moderate: { label: 'Moderado', advice: 'Busca la sombra en las horas centrales del día; usa sombrero y protector solar.' },
    high: { label: 'Alto', advice: 'Hace falta protección: sombra, sombrero, gafas de sol y protector solar, y menos tiempo al sol de mediodía.' },
    veryHigh: { label: 'Muy alto', advice: 'Protección extra: evita el sol de mediodía y cúbrete la piel.' },
    extreme: { label: 'Extremo', advice: 'Evita estar al aire libre en las horas centrales del día; la piel sin proteger se quema muy rápido.' },
  },
  peakIn: (p) => `Máximo de hoy en ${p}`,
  tooLow: 'Hoy el Sol está demasiado bajo para que haya una radiación UV apreciable.',
  around: (t) => `Hacia las ${t}.`,
  protect: (a, b) => ` Se recomienda protegerse más o menos de las ${a} a las ${b}.`,
  hoursHeading: 'Hora a hora',
  chartAria: (p, u, t) => `Gráfico de barras del índice UV de cada hora de hoy en ${p}, con un máximo de ${u} hacia las ${t}.`,
  srcForecast: 'Previsión de Open-Meteo (modelos del ECMWF y del CAMS de Copernicus), que tiene en cuenta las nubes y la capa de ozono.',
  srcNws: 'Estimación a partir de la altura del Sol y de la previsión de nubosidad del Servicio Meteorológico Nacional de EE. UU.',
  srcClear: 'Estimación con cielo despejado a partir de la altura del Sol (no hay previsión de nubes para este lugar, así que las horas nubladas tendrán un índice más bajo).',
  reflect: 'La nieve, el agua y la arena reflejan la radiación UV y la aumentan; en altitud sube un 10 % por cada 1000 m, aproximadamente.',
  weekHeading: 'Índice UV máximo de cada día de la semana',
  today: 'Hoy',
  burnHeading: 'Cuánto tardas en quemarte',
  yourSkin: 'Tu piel',
  skins: [
    'Muy clara, siempre se quema',
    'Clara, se quema con facilidad',
    'Intermedia, a veces se quema',
    'Morena clara, rara vez se quema',
    'Morena, casi nunca se quema',
    'Muy oscura o negra',
  ],
  noBurn: 'Es poco probable quemarse hoy: la radiación UV se mantiene muy baja.',
  burn: (u, min) => `Con el máximo de hoy, ${u}, una piel como la tuya sin protección puede empezar a enrojecer a los ${min} minutos, aproximadamente.`,
  burnNote:
    'Es una guía aproximada, basada en la dosis de UV que enrojece cada tipo de piel. El protector solar bien aplicado alarga ese tiempo (un FPS 30, hasta unas 30 veces en pruebas de laboratorio, mucho menos en la vida real), y la arena, el agua y la nieve lo acortan. Los niños y quienes toman medicamentos fotosensibilizantes se queman antes.',
  scaleHeading: 'Qué significan los números',
  scale:
    'El índice UV sigue la escala de la Organización Mundial de la Salud. Una piel clara puede quemarse en menos de 15 minutos con un índice de 10 o más. La radiación UV atraviesa las nubes finas, así que en un día con bruma también te puedes quemar.',
  links: [
    { text: 'Consulta también ', to: '' },
    { text: 'el tiempo hora a hora', to: '/es/el-tiempo' },
    { text: ' y ', to: '' },
    { text: 'la sensación térmica', to: '/es/sensacion-termica' },
    { text: '.', to: '' },
  ],
  faq: [
    {
      q: '¿Qué índice UV es alto?',
      a: 'De 0 a 2 es bajo; de 3 a 5, moderado; de 6 a 7, alto; de 8 a 10, muy alto, y de 11 en adelante, extremo. A partir de 3, protégete del sol en las horas centrales del día.',
    },
    {
      q: '¿Te puedes quemar en un día nublado?',
      a: 'Sí. Las nubes finas o dispersas dejan pasar la mayor parte de la radiación UV, y algunas incluso la aumentan al reflejarla. La previsión del índice UV tiene en cuenta las nubes.',
    },
    {
      q: '¿A qué hora es más fuerte la radiación UV?',
      a: 'Alrededor del mediodía solar, normalmente entre las 11:00 y las 15:00 más o menos, según el horario de verano y tu posición dentro del huso horario.',
    },
  ],
};

const pt: UvMessages = {
  path: '/pt/indice-uv',
  home: 'Início',
  crumb: 'Índice UV',
  metaTitle: 'Índice UV hoje e nesta semana, e em quanto tempo você se queima',
  description:
    'O índice UV no seu local hora a hora hoje e nos próximos sete dias, com nuvens e ozônio, quando proteger a pele e em quanto tempo ela pode queimar.',
  title: 'Índice UV hoje',
  lede: 'A intensidade da radiação ultravioleta do Sol hoje onde você está, hora a hora e ao longo da semana, quando é preciso se proteger e quanto tempo a sua pele leva para queimar.',
  bands: {
    low: { label: 'Baixo', advice: 'A maioria das pessoas não precisa de proteção.' },
    moderate: { label: 'Moderado', advice: 'Procure a sombra perto do meio-dia; use chapéu e protetor solar.' },
    high: { label: 'Alto', advice: 'É preciso se proteger: sombra, chapéu, óculos escuros e protetor solar, e menos tempo ao sol do meio-dia.' },
    veryHigh: { label: 'Muito alto', advice: 'Proteção extra: evite o sol do meio-dia e cubra a pele.' },
    extreme: { label: 'Extremo', advice: 'Evite ficar ao ar livre perto do meio-dia; a pele desprotegida queima muito rápido.' },
  },
  peakIn: (p) => `Pico de hoje: ${p}`,
  tooLow: 'Hoje o Sol fica baixo demais para uma radiação UV significativa.',
  around: (t) => `Por volta das ${t}.`,
  protect: (a, b) => ` Recomenda-se proteção mais ou menos das ${a} às ${b}.`,
  hoursHeading: 'Hora a hora',
  chartAria: (p, u, t) => `Gráfico de barras do índice UV de cada hora de hoje (${p}), com pico de ${u} por volta das ${t}.`,
  srcForecast: 'Previsão do Open-Meteo (modelos do ECMWF e do CAMS do Copernicus), que considera as nuvens e a camada de ozônio.',
  srcNws: 'Estimativa a partir da altura do Sol e da previsão de nebulosidade do Serviço Meteorológico Nacional dos EUA.',
  srcClear: 'Estimativa com céu limpo a partir da altura do Sol (não há previsão de nuvens para este lugar, então as horas nubladas terão índice mais baixo).',
  reflect: 'Neve, água e areia refletem a radiação UV e a aumentam; em altitude, ela sobe cerca de 10% a cada 1.000 m.',
  weekHeading: 'Índice UV máximo de cada dia da semana',
  today: 'Hoje',
  burnHeading: 'Em quanto tempo você se queima',
  yourSkin: 'Sua pele',
  skins: [
    'Muito clara, sempre queima',
    'Clara, queima com facilidade',
    'Morena clara, às vezes queima',
    'Morena, raramente queima',
    'Morena escura, quase nunca queima',
    'Negra',
  ],
  noBurn: 'É improvável se queimar hoje: a radiação UV fica muito baixa.',
  burn: (u, min) => `Com o pico de hoje, ${u}, uma pele como a sua sem proteção pode começar a ficar vermelha depois de uns ${min} minutos.`,
  burnNote:
    'É um guia aproximado, baseado na dose de UV que avermelha cada tipo de pele. O protetor solar bem aplicado aumenta esse tempo (um FPS 30, até cerca de 30 vezes em testes de laboratório, bem menos no uso real), e areia, água e neve o reduzem. Crianças e quem usa medicamentos fotossensibilizantes se queimam mais cedo.',
  scaleHeading: 'O que os números significam',
  scale:
    'O índice UV segue a escala da Organização Mundial da Saúde. Uma pele clara pode queimar em menos de 15 minutos com índice 10 ou mais. A radiação UV atravessa nuvens finas, então mesmo num dia nublado ou com névoa dá para se queimar.',
  links: [
    { text: 'Veja também ', to: '' },
    { text: 'a previsão do tempo hora a hora', to: '/pt/previsao-do-tempo' },
    { text: ' e ', to: '' },
    { text: 'a sensação térmica', to: '/pt/sensacao-termica' },
    { text: '.', to: '' },
  ],
  faq: [
    {
      q: 'Qual índice UV é alto?',
      a: 'De 0 a 2 é baixo; de 3 a 5, moderado; de 6 a 7, alto; de 8 a 10, muito alto; e 11 ou mais, extremo. A partir de 3, proteja-se do sol nas horas do meio do dia.',
    },
    {
      q: 'Dá para se queimar num dia nublado?',
      a: 'Sim. Nuvens finas ou esparsas deixam passar a maior parte da radiação UV, e algumas até a aumentam ao refleti-la. A previsão do índice UV leva as nuvens em conta.',
    },
    {
      q: 'Em que horário a radiação UV é mais forte?',
      a: 'Perto do meio-dia solar, em geral entre 11h e 15h, mais ou menos, dependendo do horário de verão e da sua posição no fuso horário.',
    },
  ],
};

const de: UvMessages = {
  path: '/de/uv-index',
  home: 'Startseite',
  crumb: 'UV-Index',
  metaTitle: 'UV-Index heute und diese Woche, und wann Sie Sonnenbrand bekommen',
  description:
    'Der UV-Index an Ihrem Ort heute Stunde für Stunde und für sieben Tage, mit Wolken und Ozon, wann Sie sich schützen sollten, und Zeit bis zum Sonnenbrand.',
  title: 'UV-Index heute',
  lede: 'Wie stark die ultraviolette Strahlung der Sonne heute an Ihrem Ort ist, Stunde für Stunde und über die Woche, wann Sie Schutz brauchen und wie lange es bis zum Sonnenbrand dauert.',
  bands: {
    low: { label: 'Niedrig', advice: 'Für die meisten Menschen ist kein Schutz nötig.' },
    moderate: { label: 'Mäßig', advice: 'Suchen Sie mittags Schatten; tragen Sie Hut und Sonnenschutzmittel.' },
    high: { label: 'Hoch', advice: 'Schutz erforderlich: Schatten, Hut, Sonnenbrille und Sonnenschutzmittel, und weniger Zeit in der Mittagssonne.' },
    veryHigh: { label: 'Sehr hoch', advice: 'Besonderer Schutz: Meiden Sie die Mittagssonne und bedecken Sie die Haut.' },
    extreme: { label: 'Extrem', advice: 'Bleiben Sie mittags möglichst drinnen; ungeschützte Haut verbrennt sehr schnell.' },
  },
  peakIn: (p) => `Höchstwert heute in ${p}`,
  tooLow: 'Die Sonne steht heute zu tief für nennenswerte UV-Strahlung.',
  around: (t) => `Gegen ${t} Uhr.`,
  protect: (a, b) => ` Schutz wird etwa von ${a} bis ${b} Uhr empfohlen.`,
  hoursHeading: 'Stunde für Stunde',
  chartAria: (p, u, t) => `Balkendiagramm des UV-Index für jede Stunde heute in ${p}, mit einem Höchstwert von ${u} gegen ${t} Uhr.`,
  srcForecast: 'Vorhersage von Open-Meteo (Modelle von EZMW und Copernicus CAMS), die Wolken und die Ozonschicht berücksichtigt.',
  srcNws: 'Geschätzt aus dem Sonnenstand und der Bewölkungsvorhersage des US-Wetterdienstes (National Weather Service).',
  srcClear: 'Schätzung für wolkenlosen Himmel aus dem Sonnenstand (für diesen Ort gibt es keine Bewölkungsvorhersage, bewölkte Stunden liegen also niedriger).',
  reflect: 'Schnee, Wasser und Sand reflektieren UV-Strahlung und erhöhen sie; in der Höhe nimmt sie um etwa 10 % pro 1000 m zu.',
  weekHeading: 'Höchster UV-Index an jedem Tag dieser Woche',
  today: 'Heute',
  burnHeading: 'Wie lange bis zum Sonnenbrand',
  yourSkin: 'Ihr Hauttyp',
  skins: [
    'Sehr hell, verbrennt immer',
    'Hell, verbrennt leicht',
    'Mittel, verbrennt manchmal',
    'Oliv, verbrennt selten',
    'Braun, verbrennt sehr selten',
    'Dunkelbraun oder schwarz',
  ],
  noBurn: 'Ein Sonnenbrand ist heute unwahrscheinlich: Die UV-Strahlung bleibt sehr niedrig.',
  burn: (u, min) => `Beim heutigen Höchstwert von ${u} kann sich ungeschützte Haut wie Ihre nach etwa ${min} Minuten röten.`,
  burnNote:
    'Eine grobe Richtschnur aus der UV-Dosis, die jeden Hauttyp rötet. Richtig aufgetragenes Sonnenschutzmittel verlängert die Zeit (LSF 30 im Test um bis zu etwa das 30-Fache, im Alltag deutlich weniger), Sand, Wasser und Schnee verkürzen sie. Kinder und Menschen, die lichtempfindlich machende Medikamente nehmen, verbrennen schneller.',
  scaleHeading: 'Was die Zahlen bedeuten',
  scale:
    'Der UV-Index folgt der Skala der Weltgesundheitsorganisation. Helle Haut kann bei einem UV-Index von 10 oder mehr in weniger als 15 Minuten verbrennen. UV-Strahlung dringt durch dünne Wolken, daher ist auch an einem diesigen Tag ein Sonnenbrand möglich.',
  links: [
    { text: 'Siehe auch ', to: '' },
    { text: 'das Wetter Stunde für Stunde', to: '/de/wetter' },
    { text: ' und ', to: '' },
    { text: 'die gefühlte Temperatur', to: '/de/gefuehlte-temperatur' },
    { text: '.', to: '' },
  ],
  faq: [
    {
      q: 'Ab welchem Wert ist der UV-Index hoch?',
      a: '0 bis 2 ist niedrig, 3 bis 5 mäßig, 6 bis 7 hoch, 8 bis 10 sehr hoch und ab 11 extrem. Ab 3 sollten Sie sich um die Mittagszeit vor der Sonne schützen.',
    },
    {
      q: 'Kann man bei bewölktem Himmel einen Sonnenbrand bekommen?',
      a: 'Ja. Dünne oder lückenhafte Wolken lassen den größten Teil der UV-Strahlung durch, manche verstärken sie sogar durch Reflexion. Die UV-Vorhersage berücksichtigt die Bewölkung.',
    },
    {
      q: 'Wann ist die UV-Strahlung am stärksten?',
      a: 'Um den Sonnenhöchststand, meist etwa zwischen 11 und 15 Uhr, je nach Sommerzeit und Lage innerhalb der Zeitzone.',
    },
  ],
};

const fr: UvMessages = {
  path: '/fr/indice-uv',
  home: 'Accueil',
  crumb: 'Indice UV',
  metaTitle: 'Indice UV du jour et de la semaine, et temps avant coup de soleil',
  description:
    'L’indice UV chez vous heure par heure aujourd’hui et sur sept jours, nuages et ozone compris, quand protéger votre peau et au bout de combien de temps elle brûle.',
  title: 'Indice UV aujourd’hui',
  lede: 'L’intensité du rayonnement ultraviolet du Soleil aujourd’hui là où vous êtes, heure par heure et sur la semaine, quand vous protéger et au bout de combien de temps votre peau risque de brûler.',
  bands: {
    low: { label: 'Faible', advice: 'Aucune protection nécessaire pour la plupart des gens.' },
    moderate: { label: 'Modéré', advice: 'Cherchez l’ombre autour de midi ; portez un chapeau et de la crème solaire.' },
    high: { label: 'Élevé', advice: 'Protection nécessaire : ombre, chapeau, lunettes de soleil et crème solaire, et moins de temps au soleil de midi.' },
    veryHigh: { label: 'Très élevé', advice: 'Protection renforcée : évitez le soleil de midi et couvrez-vous.' },
    extreme: { label: 'Extrême', advice: 'Évitez de sortir autour de midi ; une peau non protégée brûle très vite.' },
  },
  peakIn: (p) => `Maximum du jour : ${p}`,
  tooLow: 'Le Soleil reste trop bas aujourd’hui pour un rayonnement UV notable.',
  around: (t) => `Vers ${t}.`,
  protect: (a, b) => ` Une protection est conseillée d’environ ${a} à ${b}.`,
  hoursHeading: 'Heure par heure',
  chartAria: (p, u, t) => `Graphique en barres de l’indice UV de chaque heure aujourd’hui (${p}), avec un maximum de ${u} vers ${t}.`,
  srcForecast: 'Prévision d’Open-Meteo (modèles du CEPMMT et de Copernicus CAMS), qui tient compte des nuages et de la couche d’ozone.',
  srcNws: 'Estimation d’après la hauteur du Soleil et la prévision de nébulosité du service météorologique national des États-Unis.',
  srcClear: 'Estimation par ciel clair d’après la hauteur du Soleil (pas de prévision de nuages pour ce lieu : les heures nuageuses seront plus basses).',
  reflect: 'La neige, l’eau et le sable réfléchissent les UV et les renforcent ; en altitude, ils augmentent d’environ 10 % tous les 1 000 m.',
  weekHeading: 'Indice UV maximal de chaque jour de la semaine',
  today: 'Aujourd’hui',
  burnHeading: 'Au bout de combien de temps vous brûlez',
  yourSkin: 'Votre peau',
  skins: [
    'Très claire, brûle toujours',
    'Claire, brûle facilement',
    'Intermédiaire, brûle parfois',
    'Mate, brûle rarement',
    'Brune, brûle très rarement',
    'Très foncée ou noire',
  ],
  noBurn: 'Un coup de soleil est peu probable aujourd’hui : les UV restent très faibles.',
  burn: (u, min) => `Au maximum d’aujourd’hui, ${u}, une peau comme la vôtre sans protection peut commencer à rougir au bout d’environ ${min} minutes.`,
  burnNote:
    'Un repère approximatif, tiré de la dose d’UV qui fait rougir chaque type de peau. Une crème solaire bien appliquée allonge ce temps (un indice 30 jusqu’à environ 30 fois en laboratoire, beaucoup moins en conditions réelles), et le sable, l’eau et la neige le raccourcissent. Les enfants et les personnes sous médicaments photosensibilisants brûlent plus vite.',
  scaleHeading: 'Ce que signifient les chiffres',
  scale:
    'L’indice UV suit l’échelle de l’Organisation mondiale de la santé. Une peau claire peut brûler en moins de 15 minutes à partir d’un indice de 10. Les UV traversent les nuages légers : même par temps voilé, on peut attraper un coup de soleil.',
  links: [
    { text: 'Voir aussi ', to: '' },
    { text: 'la météo heure par heure', to: '/fr/meteo' },
    { text: ' et ', to: '' },
    { text: 'la température ressentie', to: '/fr/temperature-ressentie' },
    { text: '.', to: '' },
  ],
  faq: [
    {
      q: 'À partir de quand l’indice UV est-il élevé ?',
      a: 'De 0 à 2, il est faible ; de 3 à 5, modéré ; de 6 à 7, élevé ; de 8 à 10, très élevé ; à partir de 11, extrême. Dès 3, protégez-vous du soleil en milieu de journée.',
    },
    {
      q: 'Peut-on attraper un coup de soleil par temps nuageux ?',
      a: 'Oui. Les nuages fins ou épars laissent passer l’essentiel des UV, et certains les renforcent même par réflexion. La prévision de l’indice UV tient compte des nuages.',
    },
    {
      q: 'À quelle heure les UV sont-ils les plus forts ?',
      a: 'Autour du midi solaire, en général entre 11 h et 15 h environ, selon l’heure d’été et votre position dans le fuseau horaire.',
    },
  ],
};

export const UV_MESSAGES: Record<Locale, UvMessages> = { en, es, pt, de, fr };
