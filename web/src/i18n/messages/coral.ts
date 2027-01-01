/** Coral bleaching alerts today (/coral-bleaching and twins), from NOAA Coral Reef Watch. Reef names stay as NOAA gives them. */
import type { Locale } from '../locales';
import type { Faq } from '../../lib/faqs';

type Level = { label: string; rule: string; meaning: string };

export interface CoralMessages {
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
  /** Alert levels 0 to 7 (No stress … Alert level 5), in lib/batch2.ts order. */
  levels: Level[];
  regions: Record<'all' | 'us' | 'caribbean' | 'gbr' | 'indian', string>;
  water: (sst: string, anomaly: string, dhw: string) => string;
  noaaChart: string;
  atRisk: (n: number, of: number) => string;
  satelliteFor: (date: string | null) => string;
  nearHeading: (place: string) => string;
  away: (d: string) => string;
  listHeading: string;
  regionGroup: string;
  searchLabel: string;
  searchPlaceholder: string;
  noMatch: (q: string) => string;
  matches: (n: number) => string;
  showing: (n: number) => string;
  source: string;
  levelsHeading: string;
  why: string;
  eventsHeading: string;
  eventsIntro: string;
  eventsCaption: string;
  eventsCols: [string, string];
  /** "2023–2025" and "by mid-2025" in lib/coralNear.ts GLOBAL_EVENTS. */
  eventYears: Record<string, string>;
  eventNote: Record<string, string>;
  about: (pct: string) => string;
  fourth: string;
  /** [before, oceans link, after] */
  oceans: [string, string, string];
  credit: string;
  faq: Faq[];
}

const en: CoralMessages = {
  path: '/coral-bleaching',
  metaTitle: 'Coral bleaching alerts today: reef heat stress',
  description:
    'Which coral reefs are hot enough to bleach today, from NOAA Coral Reef Watch satellites: alert levels 1 to 5, water temperature and heating weeks.',
  pageTitle: 'Coral bleaching alerts today',
  crumb: 'Coral bleaching',
  title: 'Coral bleaching alerts today',
  lede: 'Heat stress on the world’s coral reefs right now, from NOAA Coral Reef Watch satellites: which reef regions are hot enough for bleaching, and how bad it could get.',
  loading: 'Checking reef heat stress…',
  errorTitle: 'Reef data is unavailable',
  errorText: '',
  levels: [],
  regions: { all: 'Everywhere', us: 'US reefs', caribbean: 'Caribbean', gbr: 'Great Barrier Reef', indian: 'Indian Ocean and Red Sea' },
  water: (t, a, d) => `Water ${t}°C (${a}° from normal), ${d} degree heating weeks.`,
  noaaChart: 'NOAA chart',
  atRisk: (n, o) => `${n} of ${o} reef regions are at bleaching alert level 1 or higher`,
  satelliteFor: (d) => `Satellite data for ${d ?? 'the latest day'}.`,
  nearHeading: (p) => `Reefs nearest ${p}`,
  away: (d) => `${d} away`,
  listHeading: 'Reef regions, most stressed first',
  regionGroup: 'Region',
  searchLabel: 'Find a reef region by name',
  searchPlaceholder: 'e.g. Florida Keys, Maldives, Okinawa',
  noMatch: (q) => `No reef region matches “${q}”.`,
  matches: (n) => `${n} reef ${n === 1 ? 'region matches' : 'regions match'}.`,
  showing: (n) => `Showing the 40 most stressed of ${n}.`,
  source: 'NOAA Coral Reef Watch',
  levelsHeading: 'What the alert levels mean',
  why: 'Corals bleach when water stays too warm for too long: they push out the algae that feed them and turn white. A bleached coral is not dead, and can recover if the water cools in time. Degree heating weeks add up how far, and for how long, the water has been above the reef’s usual warmest month over the last 12 weeks. Four is enough for widespread bleaching; eight or more and corals start to die.',
  eventsHeading: 'Global bleaching events',
  eventsIntro:
    'A global bleaching event is when reefs in all three ocean basins, the Atlantic, Pacific and Indian, bleach in the same stretch of time. NOAA has recorded four, each reaching more of the world’s reefs than the one before:',
  eventsCaption: 'Share of the world’s reef area under bleaching-level heat stress in each global event',
  eventsCols: ['Event', 'Reef area under bleaching-level heat'],
  eventYears: {},
  eventNote: {},
  about: (p) => `about ${p}%`,
  fourth:
    'The fourth event began in early 2023 and was confirmed by NOAA and the International Coral Reef Initiative in April 2024; in June 2026 NOAA said it had likely ended in mid-2025. Heat is the main cause, but corals can also bleach in unusually cold water, very bright sun, low tides that leave them exposed, or after floods of fresh, muddy water.',
  oceans: ['See sea temperatures and ocean conditions on the ', 'oceans page', '.'],
  credit:
    'Data: NOAA Coral Reef Watch 5 km regional virtual stations, copied every 6 hours. Satellite heat stress, not bleaching seen by divers; each region shows its most stressed spot. Past events: NOAA Coral Reef Watch satellite heat stress; the 2023–2025 figure as reported by NOAA in June 2026.',
  faq: [],
};

const es: CoralMessages = {
  path: '/es/blanqueamiento-de-corales',
  metaTitle: 'Blanqueamiento de corales hoy: alertas de estrés térmico',
  description:
    'Qué arrecifes de coral tienen hoy agua lo bastante cálida para blanquearse, según los satélites Coral Reef Watch de la NOAA: niveles de alerta, temperatura y DHW.',
  pageTitle: 'Blanqueamiento de corales hoy: alertas de estrés térmico',
  crumb: 'Blanqueamiento de corales',
  title: 'Alertas de blanqueamiento de corales hoy',
  lede: 'El estrés térmico de los arrecifes de coral del mundo en este momento, según los satélites Coral Reef Watch de la NOAA: qué regiones tienen el agua lo bastante cálida para que haya blanqueamiento y cuánto podría empeorar.',
  loading: 'Consultando el estrés térmico de los arrecifes…',
  errorTitle: 'Los datos de los arrecifes no están disponibles',
  errorText: 'No se pudieron cargar los datos de Coral Reef Watch. Inténtalo de nuevo en unos minutos.',
  levels: [
    { label: 'Sin estrés', rule: 'HotSpot de 0 o menos', meaning: 'No se espera blanqueamiento.' },
    { label: 'Vigilancia', rule: 'HotSpot entre 0 y 1 °C', meaning: 'El agua está un poco por encima del máximo habitual de verano.' },
    { label: 'Aviso', rule: 'HotSpot de 1 °C o más, menos de 4 DHW', meaning: 'Riesgo de blanqueamiento posible.' },
    { label: 'Alerta nivel 1', rule: 'de 4 a 8 DHW', meaning: 'Riesgo de blanqueamiento en todo el arrecife.' },
    { label: 'Alerta nivel 2', rule: 'de 8 a 12 DHW', meaning: 'Riesgo de blanqueamiento en todo el arrecife y de muerte de los corales sensibles al calor.' },
    { label: 'Alerta nivel 3', rule: 'de 12 a 16 DHW', meaning: 'Riesgo de que mueran muchas especies de coral.' },
    { label: 'Alerta nivel 4', rule: 'de 16 a 20 DHW', meaning: 'Riesgo de mortandad grave en todas las especies, más de la mitad de los corales.' },
    { label: 'Alerta nivel 5', rule: '20 DHW o más', meaning: 'Riesgo de que mueran casi todos los corales, más del 80 %.' },
  ],
  regions: { all: 'Todo el mundo', us: 'Arrecifes de EE. UU.', caribbean: 'Caribe', gbr: 'Gran Barrera de Coral', indian: 'Océano Índico y mar Rojo' },
  water: (t, a, d) => `Agua a ${t} °C (${a} °C respecto a lo normal), ${d} semanas-grado de calentamiento (DHW).`,
  noaaChart: 'Gráfico de la NOAA (en inglés)',
  atRisk: (n, o) => `${n} de ${o} regiones de arrecifes están en alerta de blanqueamiento de nivel 1 o superior`,
  satelliteFor: (d) => (d ? `Datos de satélite del ${d}.` : 'Datos de satélite del último día disponible.'),
  nearHeading: (p) => `Arrecifes más cercanos a ${p}`,
  away: (d) => `a ${d}`,
  listHeading: 'Regiones de arrecifes, de la más afectada a la menos',
  regionGroup: 'Región',
  searchLabel: 'Busca una región de arrecifes por su nombre',
  searchPlaceholder: 'p. ej., Florida Keys, Maldives, Okinawa',
  noMatch: (q) => `Ninguna región de arrecifes coincide con «${q}».`,
  matches: (n) => (n === 1 ? '1 región de arrecifes coincide.' : `${n} regiones de arrecifes coinciden.`),
  showing: (n) => `Se muestran las 40 más afectadas de ${n}.`,
  source: 'NOAA Coral Reef Watch',
  levelsHeading: 'Qué significan los niveles de alerta',
  why: 'Los corales se blanquean cuando el agua se mantiene demasiado cálida durante demasiado tiempo: expulsan las algas que los alimentan y se vuelven blancos. Un coral blanqueado no está muerto y puede recuperarse si el agua se enfría a tiempo. Las semanas-grado de calentamiento (DHW) suman cuánto y durante cuánto tiempo ha estado el agua por encima del mes más cálido habitual del arrecife en las últimas 12 semanas. Con 4 basta para un blanqueamiento extendido; con 8 o más, los corales empiezan a morir.',
  eventsHeading: 'Episodios mundiales de blanqueamiento',
  eventsIntro:
    'Hay un episodio mundial de blanqueamiento cuando los arrecifes de las tres grandes cuencas oceánicas, el Atlántico, el Pacífico y el Índico, se blanquean en el mismo periodo. La NOAA ha registrado cuatro, y cada uno ha alcanzado más arrecifes del mundo que el anterior:',
  eventsCaption: 'Proporción de la superficie mundial de arrecifes con estrés térmico de nivel de blanqueamiento en cada episodio',
  eventsCols: ['Episodio', 'Superficie de arrecifes con calor de nivel de blanqueamiento'],
  eventYears: { '2023–2025': '2023–2025' },
  eventNote: { 'by mid-2025': 'hasta mediados de 2025' },
  about: (p) => `alrededor del ${p} %`,
  fourth:
    'El cuarto episodio empezó a principios de 2023 y lo confirmaron la NOAA y la Iniciativa Internacional sobre los Arrecifes de Coral (ICRI) en abril de 2024; en junio de 2026 la NOAA indicó que probablemente terminó a mediados de 2025. El calor es la causa principal, pero los corales también pueden blanquearse con agua anormalmente fría, sol muy intenso, mareas bajas que los dejan al aire o tras crecidas de agua dulce y turbia.',
  oceans: ['Consulta la temperatura del mar y el estado del océano en la ', 'página de los océanos (en inglés)', '.'],
  credit:
    'Datos: estaciones virtuales regionales de 5 km de NOAA Coral Reef Watch, copiadas cada 6 horas. Es estrés térmico medido por satélite, no blanqueamiento observado por buceadores; cada región muestra su punto más afectado. Episodios anteriores: estrés térmico por satélite de NOAA Coral Reef Watch; la cifra de 2023–2025 es la que comunicó la NOAA en junio de 2026.',
  faq: [
    {
      q: '¿Qué causa el blanqueamiento de los corales?',
      a: 'El agua que se mantiene inusualmente cálida durante semanas hace que los corales expulsen las algas que viven en ellos y les dan color y alimento. Los corales blanqueados pueden recuperarse si el calor pasa, pero mueren si dura.',
    },
    {
      q: '¿Qué es una semana-grado de calentamiento?',
      a: 'Una medida del estrés térmico: cuánto y durante cuánto tiempo ha estado el agua por encima del máximo habitual del verano a lo largo de 12 semanas. A partir de 4 es probable el blanqueamiento, y a partir de 8 se extiende con muerte de corales.',
    },
    {
      q: '¿Hay algún arrecife de coral cerca de mí con blanqueamiento?',
      a: 'Elige tu lugar y la página muestra las tres regiones de arrecifes de la NOAA más cercanas con su nivel de alerta, la temperatura del agua y las semanas-grado de calentamiento. También puedes buscar cualquier región por su nombre.',
    },
  ],
};

const pt: CoralMessages = {
  path: '/pt/branqueamento-de-corais',
  metaTitle: 'Branqueamento de corais hoje: alertas de estresse térmico',
  description:
    'Quais recifes de coral estão hoje com água quente o bastante para branquear, pelos satélites Coral Reef Watch da NOAA: níveis de alerta, temperatura da água e DHW.',
  pageTitle: 'Branqueamento de corais hoje: alertas de estresse térmico',
  crumb: 'Branqueamento de corais',
  title: 'Alertas de branqueamento de corais hoje',
  lede: 'O estresse térmico dos recifes de coral do mundo agora, pelos satélites Coral Reef Watch da NOAA: quais regiões estão com a água quente o bastante para branquear e quanto isso pode piorar.',
  loading: 'Verificando o estresse térmico dos recifes…',
  errorTitle: 'Os dados dos recifes não estão disponíveis',
  errorText: 'Não foi possível carregar os dados do Coral Reef Watch. Tente de novo em alguns minutos.',
  levels: [
    { label: 'Sem estresse', rule: 'HotSpot de 0 ou menos', meaning: 'Não se espera branqueamento.' },
    { label: 'Observação', rule: 'HotSpot entre 0 e 1 °C', meaning: 'A água está um pouco acima do máximo usual do verão.' },
    { label: 'Aviso', rule: 'HotSpot de 1 °C ou mais, abaixo de 4 DHW', meaning: 'Risco de possível branqueamento.' },
    { label: 'Alerta nível 1', rule: '4 a 8 DHW', meaning: 'Risco de branqueamento em todo o recife.' },
    { label: 'Alerta nível 2', rule: '8 a 12 DHW', meaning: 'Risco de branqueamento em todo o recife, com morte de corais sensíveis ao calor.' },
    { label: 'Alerta nível 3', rule: '12 a 16 DHW', meaning: 'Risco de morte de muitas espécies de coral.' },
    { label: 'Alerta nível 4', rule: '16 a 20 DHW', meaning: 'Risco de mortes graves em todas as espécies, mais da metade dos corais.' },
    { label: 'Alerta nível 5', rule: '20 DHW ou mais', meaning: 'Risco de morte de quase todos os corais, mais de 80%.' },
  ],
  regions: { all: 'Todos', us: 'Recifes dos EUA', caribbean: 'Caribe', gbr: 'Grande Barreira de Coral', indian: 'Oceano Índico e mar Vermelho' },
  water: (t, a, d) => `Água a ${t} °C (${a} °C em relação ao normal), ${d} graus-semana de aquecimento (DHW).`,
  noaaChart: 'Gráfico da NOAA (em inglês)',
  atRisk: (n, o) => `${n} de ${o} regiões de recifes estão em alerta de branqueamento nível 1 ou acima`,
  satelliteFor: (d) => (d ? `Dados de satélite de ${d}.` : 'Dados de satélite do último dia disponível.'),
  nearHeading: (p) => `Recifes mais próximos (${p})`,
  away: (d) => `a ${d}`,
  listHeading: 'Regiões de recifes, da mais afetada à menos',
  regionGroup: 'Região',
  searchLabel: 'Procure uma região de recifes pelo nome',
  searchPlaceholder: 'ex.: Florida Keys, Maldives, Okinawa',
  noMatch: (q) => `Nenhuma região de recifes corresponde a “${q}”.`,
  matches: (n) => (n === 1 ? '1 região de recifes encontrada.' : `${n} regiões de recifes encontradas.`),
  showing: (n) => `Mostrando as 40 mais afetadas de ${n}.`,
  source: 'NOAA Coral Reef Watch',
  levelsHeading: 'O que significam os níveis de alerta',
  why: 'Os corais branqueiam quando a água fica quente demais por tempo demais: eles expulsam as algas que os alimentam e ficam brancos. Um coral branqueado não está morto e pode se recuperar se a água esfriar a tempo. Os graus-semana de aquecimento (DHW) somam quanto e por quanto tempo a água ficou acima do mês mais quente usual do recife nas últimas 12 semanas. Com 4 já há branqueamento generalizado; com 8 ou mais, os corais começam a morrer.',
  eventsHeading: 'Eventos globais de branqueamento',
  eventsIntro:
    'Um evento global de branqueamento acontece quando recifes das três grandes bacias oceânicas, Atlântico, Pacífico e Índico, branqueiam no mesmo período. A NOAA registrou quatro, cada um atingindo mais recifes do mundo que o anterior:',
  eventsCaption: 'Parcela da área mundial de recifes sob estresse térmico em nível de branqueamento em cada evento global',
  eventsCols: ['Evento', 'Área de recifes com calor em nível de branqueamento'],
  eventYears: { '2023–2025': '2023–2025' },
  eventNote: { 'by mid-2025': 'até meados de 2025' },
  about: (p) => `cerca de ${p}%`,
  fourth:
    'O quarto evento começou no início de 2023 e foi confirmado pela NOAA e pela Iniciativa Internacional de Recifes de Coral (ICRI) em abril de 2024; em junho de 2026, a NOAA disse que ele provavelmente terminou em meados de 2025. O calor é a causa principal, mas os corais também podem branquear com água anormalmente fria, sol muito forte, marés baixas que os deixam expostos ou depois de enxurradas de água doce e barrenta.',
  oceans: ['Veja a temperatura do mar e as condições do oceano na ', 'página dos oceanos (em inglês)', '.'],
  credit:
    'Dados: estações virtuais regionais de 5 km do NOAA Coral Reef Watch, copiadas a cada 6 horas. É estresse térmico medido por satélite, não branqueamento visto por mergulhadores; cada região mostra o seu ponto mais afetado. Eventos anteriores: estresse térmico por satélite do NOAA Coral Reef Watch; o número de 2023–2025 é o divulgado pela NOAA em junho de 2026.',
  faq: [
    {
      q: 'O que causa o branqueamento dos corais?',
      a: 'Água que fica anormalmente quente por semanas faz os corais expulsarem as algas que vivem neles e lhes dão cor e alimento. Corais branqueados podem se recuperar se o calor passar, mas morrem se ele durar.',
    },
    {
      q: 'O que é um grau-semana de aquecimento?',
      a: 'Uma medida do estresse térmico: quanto e por quanto tempo a água ficou acima do máximo usual do verão ao longo de 12 semanas. A partir de 4 o branqueamento é provável; a partir de 8 ele se generaliza, com morte de corais.',
    },
    {
      q: 'Há algum recife de coral perto de mim com branqueamento?',
      a: 'Escolha o seu lugar e a página mostra as três regiões de recifes da NOAA mais próximas, com o nível de alerta, a temperatura da água e os graus-semana de aquecimento. Você também pode procurar qualquer região pelo nome.',
    },
  ],
};

const de: CoralMessages = {
  path: '/de/korallenbleiche',
  metaTitle: 'Korallenbleiche heute: Hitzestress-Warnungen für Riffe',
  description:
    'Welche Korallenriffe heute warm genug für eine Bleiche sind, nach den Satelliten von NOAA Coral Reef Watch: Alarmstufen, Wassertemperatur und Grad-Erwärmungswochen.',
  pageTitle: 'Korallenbleiche heute: Hitzestress-Warnungen für Riffe',
  crumb: 'Korallenbleiche',
  title: 'Warnungen vor Korallenbleiche heute',
  lede: 'Der Hitzestress der Korallenriffe weltweit in diesem Moment, nach den Satelliten von NOAA Coral Reef Watch: welche Riffregionen warm genug für eine Bleiche sind und wie schlimm es werden könnte.',
  loading: 'Hitzestress der Riffe wird abgerufen…',
  errorTitle: 'Riffdaten sind nicht verfügbar',
  errorText: 'Die Daten von Coral Reef Watch ließen sich nicht laden. Versuchen Sie es in ein paar Minuten noch einmal.',
  levels: [
    { label: 'Kein Stress', rule: 'HotSpot 0 oder weniger', meaning: 'Keine Bleiche zu erwarten.' },
    { label: 'Beobachtung', rule: 'HotSpot zwischen 0 und 1 °C', meaning: 'Das Wasser liegt etwas über dem üblichen Sommerhöchstwert.' },
    { label: 'Warnung', rule: 'HotSpot 1 °C oder mehr, unter 4 DHW', meaning: 'Risiko einer möglichen Bleiche.' },
    { label: 'Alarmstufe 1', rule: '4 bis 8 DHW', meaning: 'Risiko einer Bleiche am ganzen Riff.' },
    { label: 'Alarmstufe 2', rule: '8 bis 12 DHW', meaning: 'Risiko einer Bleiche am ganzen Riff, hitzeempfindliche Korallen sterben.' },
    { label: 'Alarmstufe 3', rule: '12 bis 16 DHW', meaning: 'Risiko, dass viele Korallenarten sterben.' },
    { label: 'Alarmstufe 4', rule: '16 bis 20 DHW', meaning: 'Risiko schwerer Verluste bei allen Arten, über die Hälfte der Korallen.' },
    { label: 'Alarmstufe 5', rule: '20 DHW oder mehr', meaning: 'Risiko, dass fast alle Korallen sterben, über 80 %.' },
  ],
  regions: { all: 'Überall', us: 'US-Riffe', caribbean: 'Karibik', gbr: 'Great Barrier Reef', indian: 'Indischer Ozean und Rotes Meer' },
  water: (t, a, d) => `Wasser ${t} °C (${a} °C gegenüber normal), ${d} Grad-Erwärmungswochen (DHW).`,
  noaaChart: 'NOAA-Diagramm (auf Englisch)',
  atRisk: (n, o) => `${n} von ${o} Riffregionen haben Bleiche-Alarmstufe 1 oder höher`,
  satelliteFor: (d) => (d ? `Satellitendaten vom ${d}.` : 'Satellitendaten des letzten verfügbaren Tages.'),
  nearHeading: (p) => `Riffe am nächsten an ${p}`,
  away: (d) => `${d} entfernt`,
  listHeading: 'Riffregionen, die am stärksten belasteten zuerst',
  regionGroup: 'Region',
  searchLabel: 'Riffregion nach Namen suchen',
  searchPlaceholder: 'z. B. Florida Keys, Maldives, Okinawa',
  noMatch: (q) => `Keine Riffregion passt zu „${q}“.`,
  matches: (n) => (n === 1 ? '1 Riffregion gefunden.' : `${n} Riffregionen gefunden.`),
  showing: (n) => `Angezeigt werden die 40 am stärksten belasteten von ${n}.`,
  source: 'NOAA Coral Reef Watch',
  levelsHeading: 'Was die Alarmstufen bedeuten',
  why: 'Korallen bleichen aus, wenn das Wasser zu lange zu warm bleibt: Sie stoßen die Algen ab, die sie ernähren, und werden weiß. Eine gebleichte Koralle ist nicht tot und kann sich erholen, wenn das Wasser rechtzeitig abkühlt. Die Grad-Erwärmungswochen (DHW) summieren, wie weit und wie lange das Wasser in den letzten 12 Wochen über dem üblichen wärmsten Monat des Riffs lag. Vier reichen für eine großflächige Bleiche; ab acht beginnen Korallen zu sterben.',
  eventsHeading: 'Globale Korallenbleichen',
  eventsIntro:
    'Eine globale Bleiche liegt vor, wenn Riffe in allen drei Ozeanbecken, Atlantik, Pazifik und Indischem Ozean, im selben Zeitraum ausbleichen. Die NOAA hat vier verzeichnet, jede erfasste mehr Riffe der Welt als die vorige:',
  eventsCaption: 'Anteil der weltweiten Rifffläche unter Hitzestress auf Bleiche-Niveau bei jedem globalen Ereignis',
  eventsCols: ['Ereignis', 'Rifffläche mit Hitze auf Bleiche-Niveau'],
  eventYears: { '2023–2025': '2023–2025' },
  eventNote: { 'by mid-2025': 'bis Mitte 2025' },
  about: (p) => `etwa ${p} %`,
  fourth:
    'Das vierte Ereignis begann Anfang 2023 und wurde im April 2024 von der NOAA und der International Coral Reef Initiative (ICRI) bestätigt; im Juni 2026 teilte die NOAA mit, dass es wahrscheinlich Mitte 2025 endete. Hitze ist die Hauptursache, doch Korallen können auch bei ungewöhnlich kaltem Wasser, sehr starker Sonne, Niedrigwasser, das sie freilegt, oder nach Fluten von trübem Süßwasser ausbleichen.',
  oceans: ['Meerestemperaturen und Zustand der Ozeane finden Sie auf der ', 'Ozeanseite (auf Englisch)', '.'],
  credit:
    'Daten: regionale virtuelle 5-km-Stationen von NOAA Coral Reef Watch, alle 6 Stunden kopiert. Satellitengemessener Hitzestress, keine von Tauchern beobachtete Bleiche; jede Region zeigt ihren am stärksten belasteten Punkt. Frühere Ereignisse: Hitzestress nach Satellitendaten von NOAA Coral Reef Watch; der Wert für 2023–2025 wie von der NOAA im Juni 2026 veröffentlicht.',
  faq: [
    {
      q: 'Wodurch entsteht Korallenbleiche?',
      a: 'Bleibt das Wasser wochenlang ungewöhnlich warm, stoßen Korallen die Algen ab, die in ihnen leben und ihnen Farbe und Nahrung geben. Gebleichte Korallen können sich erholen, wenn die Hitze vorübergeht, sterben aber, wenn sie anhält.',
    },
    {
      q: 'Was ist eine Grad-Erwärmungswoche?',
      a: 'Ein Maß für Hitzestress: wie weit und wie lange das Wasser über 12 Wochen über dem üblichen Sommerhöchstwert lag. Ab 4 ist eine Bleiche wahrscheinlich, ab 8 wird sie großflächig und Korallen sterben.',
    },
    {
      q: 'Gibt es ein Korallenriff mit Bleiche in meiner Nähe?',
      a: 'Wählen Sie Ihren Ort, und die Seite zeigt die drei nächsten NOAA-Riffregionen mit Alarmstufe, Wassertemperatur und Grad-Erwärmungswochen. Sie können auch jede Riffregion nach Namen suchen.',
    },
  ],
};

const fr: CoralMessages = {
  path: '/fr/blanchissement-des-coraux',
  metaTitle: 'Blanchissement des coraux : alertes de stress thermique du jour',
  description:
    'Quels récifs coralliens ont aujourd’hui une eau assez chaude pour blanchir, selon les satellites Coral Reef Watch de la NOAA : niveaux d’alerte, température, DHW.',
  pageTitle: 'Blanchissement des coraux : alertes de stress thermique du jour',
  crumb: 'Blanchissement des coraux',
  title: 'Alertes au blanchissement des coraux aujourd’hui',
  lede: 'Le stress thermique des récifs coralliens du monde en ce moment, d’après les satellites Coral Reef Watch de la NOAA : quelles régions ont une eau assez chaude pour blanchir, et jusqu’où cela pourrait aller.',
  loading: 'Vérification du stress thermique des récifs…',
  errorTitle: 'Les données sur les récifs ne sont pas disponibles',
  errorText: 'Impossible de charger les données de Coral Reef Watch. Réessayez dans quelques minutes.',
  levels: [
    { label: 'Pas de stress', rule: 'HotSpot de 0 ou moins', meaning: 'Aucun blanchissement attendu.' },
    { label: 'Veille', rule: 'HotSpot entre 0 et 1 °C', meaning: 'L’eau est un peu au-dessus du maximum estival habituel.' },
    { label: 'Avertissement', rule: 'HotSpot de 1 °C ou plus, moins de 4 DHW', meaning: 'Risque de blanchissement possible.' },
    { label: 'Alerte niveau 1', rule: '4 à 8 DHW', meaning: 'Risque de blanchissement sur tout le récif.' },
    { label: 'Alerte niveau 2', rule: '8 à 12 DHW', meaning: 'Risque de blanchissement sur tout le récif, avec mort des coraux sensibles à la chaleur.' },
    { label: 'Alerte niveau 3', rule: '12 à 16 DHW', meaning: 'Risque de mort de nombreuses espèces de coraux.' },
    { label: 'Alerte niveau 4', rule: '16 à 20 DHW', meaning: 'Risque de forte mortalité chez toutes les espèces, plus de la moitié des coraux.' },
    { label: 'Alerte niveau 5', rule: '20 DHW ou plus', meaning: 'Risque de mort de presque tous les coraux, plus de 80 %.' },
  ],
  regions: { all: 'Partout', us: 'Récifs des États-Unis', caribbean: 'Caraïbes', gbr: 'Grande Barrière de corail', indian: 'Océan Indien et mer Rouge' },
  water: (t, a, d) => `Eau à ${t} °C (${a} °C par rapport à la normale), ${d} degrés-semaines de chauffe (DHW).`,
  noaaChart: 'Graphique de la NOAA (en anglais)',
  atRisk: (n, o) => `${n} régions de récifs sur ${o} sont en alerte au blanchissement de niveau 1 ou plus`,
  satelliteFor: (d) => (d ? `Données satellite du ${d}.` : 'Données satellite du dernier jour disponible.'),
  nearHeading: (p) => `Récifs les plus proches (${p})`,
  away: (d) => `à ${d}`,
  listHeading: 'Régions de récifs, de la plus touchée à la moins touchée',
  regionGroup: 'Région',
  searchLabel: 'Chercher une région de récifs par son nom',
  searchPlaceholder: 'p. ex. Florida Keys, Maldives, Okinawa',
  noMatch: (q) => `Aucune région de récifs ne correspond à « ${q} ».`,
  matches: (n) => (n === 1 ? '1 région de récifs correspond.' : `${n} régions de récifs correspondent.`),
  showing: (n) => `Affichage des 40 plus touchées sur ${n}.`,
  source: 'NOAA Coral Reef Watch',
  levelsHeading: 'Ce que signifient les niveaux d’alerte',
  why: 'Les coraux blanchissent quand l’eau reste trop chaude trop longtemps : ils expulsent les algues qui les nourrissent et deviennent blancs. Un corail blanchi n’est pas mort et peut se rétablir si l’eau se refroidit à temps. Les degrés-semaines de chauffe (DHW) additionnent de combien et pendant combien de temps l’eau a dépassé le mois habituellement le plus chaud du récif au cours des 12 dernières semaines. À 4, le blanchissement devient étendu ; à partir de 8, les coraux commencent à mourir.',
  eventsHeading: 'Épisodes mondiaux de blanchissement',
  eventsIntro:
    'On parle d’épisode mondial de blanchissement quand des récifs des trois grands bassins océaniques, Atlantique, Pacifique et Indien, blanchissent au cours de la même période. La NOAA en a recensé quatre, chacun touchant une plus grande part des récifs du monde que le précédent :',
  eventsCaption: 'Part de la surface mondiale des récifs soumise à un stress thermique de niveau blanchissement lors de chaque épisode mondial',
  eventsCols: ['Épisode', 'Surface de récifs exposée à une chaleur de niveau blanchissement'],
  eventYears: { '2023–2025': '2023–2025' },
  eventNote: { 'by mid-2025': 'à la mi-2025' },
  about: (p) => `environ ${p} %`,
  fourth:
    'Le quatrième épisode a commencé début 2023 et a été confirmé par la NOAA et l’Initiative internationale pour les récifs coralliens (ICRI) en avril 2024 ; en juin 2026, la NOAA a indiqué qu’il s’était probablement achevé mi-2025. La chaleur en est la cause principale, mais les coraux peuvent aussi blanchir dans une eau anormalement froide, sous un soleil très intense, lors de marées basses qui les laissent à découvert ou après des crues d’eau douce et boueuse.',
  oceans: ['Voyez la température de la mer et l’état des océans sur la ', 'page des océans (en anglais)', '.'],
  credit:
    'Données : stations virtuelles régionales de 5 km de NOAA Coral Reef Watch, copiées toutes les 6 heures. Il s’agit du stress thermique mesuré par satellite, pas du blanchissement observé par des plongeurs ; chaque région montre son point le plus touché. Épisodes passés : stress thermique satellitaire de NOAA Coral Reef Watch ; le chiffre de 2023–2025 est celui publié par la NOAA en juin 2026.',
  faq: [
    {
      q: 'Qu’est-ce qui provoque le blanchissement des coraux ?',
      a: 'Une eau anormalement chaude pendant des semaines pousse les coraux à expulser les algues qui vivent en eux et leur donnent couleur et nourriture. Les coraux blanchis peuvent se rétablir si la chaleur passe, mais meurent si elle dure.',
    },
    {
      q: 'Qu’est-ce qu’un degré-semaine de chauffe ?',
      a: 'Une mesure du stress thermique : de combien et pendant combien de temps l’eau a dépassé le maximum estival habituel sur 12 semaines. Le blanchissement est probable à partir de 4, et généralisé avec mortalité à partir de 8.',
    },
    {
      q: 'Y a-t-il un récif corallien touché par le blanchissement près de chez moi ?',
      a: 'Choisissez votre lieu : la page indique les trois régions de récifs de la NOAA les plus proches, avec leur niveau d’alerte, la température de l’eau et les degrés-semaines de chauffe. Vous pouvez aussi chercher n’importe quelle région par son nom.',
    },
  ],
};

export const CORAL_MESSAGES: Record<Locale, CoralMessages> = { en, es, pt, de, fr };
