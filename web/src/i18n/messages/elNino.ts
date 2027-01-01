/** El Niño and La Niña (/el-nino and twins): this week's Pacific, NOAA's status, every episode since 1950. */
import type { Locale } from '../locales';
import type { Faq } from '../../lib/faqs';

export type EnsoPhaseName = 'El Niño' | 'La Niña' | 'Neutral';
export type EnsoStrength = 'weak' | 'moderate' | 'strong' | 'very strong';

export interface ElNinoMessages {
  path: string;
  home: string;
  crumb: string;
  metaTitle: string;
  description: string;
  title: string;
  lede: string;
  loading: string;
  errorTitle: string;
  errorMessage: string | null;
  rightNow: string;
  neutral: string;
  phaseNow: (phase: 'El Niño' | 'La Niña', strength: EnsoStrength) => string;
  /** NOAA's alert status, by its English wording; unknown wording is shown as NOAA wrote it. */
  statuses: Record<string, string>;
  statusLine: (status: string) => string;
  /** Shown before NOAA's synopsis on translated pages, where it stays in English. */
  synopsisLabel: string | null;
  issued: (date: string) => string;
  source: string;
  latestWeek: (week: string) => string;
  oniSeason: (season: string) => string;
  comparedRecord: string;
  recordHigh: string;
  recordLow: string;
  recordIs: (value: string, season: string) => string;
  recordNote: string;
  weeklyHeading: string;
  weeklyNote: string;
  weeklyLabel: (weeks: string, value: string, week: string) => string;
  historyHeading: string;
  historyNote: string;
  oniLabel: (year: string) => string;
  legendWarm: string;
  legendCool: string;
  legendNeutral: string;
  strongestHeading: string;
  tableCaption: (phase: string) => string;
  cols: [string, string, string];
  ongoing: string;
  episodeRule: string;
  effectsHeading: string;
  effectsIntro: string;
  effects: { term: string; text: string }[];
  whatHeading: string;
  what: string;
  measureHeading: string;
  /** Parts with NOAA's product names in italics. */
  measure: { text: string; em?: boolean }[];
  data: { before: string; discussion: string; oni: string; after: string };
  faqHeading: string;
  faq: Faq[];
}

const en: ElNinoMessages = {
  path: '/el-nino',
  home: 'Home',
  crumb: 'El Niño and La Niña',
  metaTitle: 'El Niño now: strength, forecast and what it means',
  description:
    "Is it El Niño or La Niña now? This week's Pacific temperature, NOAA's official status and forecast, every episode since 1950, and the usual effects on weather.",
  title: 'El Niño and La Niña now',
  lede: 'How warm or cool the tropical Pacific is right now, NOAA’s official status and forecast, how this event compares with past ones, and what it usually means for weather.',
  loading: 'Loading NOAA’s El Niño data…',
  errorTitle: 'The El Niño data is unavailable',
  errorMessage: null,
  rightNow: 'Right now',
  neutral: 'Neither El Niño nor La Niña',
  phaseNow: (p, s) => `${s.charAt(0).toUpperCase()}${s.slice(1)} ${p}`,
  statuses: {},
  statusLine: (s) => `NOAA status: ${s}.`,
  synopsisLabel: null,
  issued: (d) => ` (Climate Prediction Center, ${d}.)`,
  source: 'NOAA Climate Prediction Center (copied daily)',
  latestWeek: (w) => `Niño 3.4, latest week (${w})`,
  oniSeason: (s) => `Oceanic Niño Index, ${s}`,
  comparedRecord: 'Compared with the record since 1950',
  recordHigh: 'The highest three-month value on record',
  recordLow: 'The lowest three-month value on record',
  recordIs: (v, s) => `The record is ${v} (${s})`,
  recordNote: 'Recent values can be revised slightly as NOAA finalises its data. The weekly reading runs ahead of the three-month index.',
  weeklyHeading: 'The last two years, week by week',
  weeklyNote: 'How far the sea surface in the Niño 3.4 region of the central Pacific is above or below its 1991–2020 average for the time of year.',
  weeklyLabel: (n, v, w) => `Bar chart of weekly Niño 3.4 sea temperature anomaly for the last ${n} weeks, most recently ${v} in the week of ${w}.`,
  historyHeading: 'Every El Niño and La Niña since 1950',
  historyNote: 'The Oceanic Niño Index: the same temperature averaged over three months, which is how NOAA decides whether an episode happened.',
  oniLabel: (y) => `Bar chart of the Oceanic Niño Index for every three-month season since ${y}. The table of the strongest episodes below gives the peaks.`,
  legendWarm: 'El Niño level (+0.5 °C or more)',
  legendCool: 'La Niña level (−0.5 °C or less)',
  legendNeutral: 'Neutral',
  strongestHeading: 'The strongest episodes',
  tableCaption: (p) => `Strongest ${p} episodes since 1950, with dates and peak Oceanic Niño Index`,
  cols: ['Episode', 'Peak', 'When'],
  ongoing: ' (now)',
  episodeRule:
    'An episode is at least five overlapping three-month seasons in a row at +0.5 °C or above (El Niño) or −0.5 °C or below (La Niña), NOAA’s rule. An episode still under way counts here even before it reaches five.',
  effectsHeading: 'What El Niño usually means for weather',
  effectsIntro:
    'El Niño shifts where the tropical Pacific’s rain and storms form, which nudges the jet streams and weather patterns far away. These are tendencies, not guarantees: every event plays out differently, and the effects are strongest from about December to March.',
  effects: [
    {
      term: 'United States in winter',
      text: 'Wetter and stormier across the southern states, from California to Florida. Milder and often drier across the northern states and the Ohio Valley, with less snow in many northern areas.',
    },
    {
      term: 'Hurricanes',
      text: 'Fewer Atlantic hurricanes, because stronger upper winds tear storms apart; more and stronger storms in the eastern and central Pacific. See [storms being tracked now](/hurricane-tracker).',
    },
    {
      term: 'Around the world',
      text: 'Drier than usual in Indonesia, the Philippines, much of Australia and southern Africa, and often a weaker Indian monsoon; heavy rain and flooding on the coasts of Peru and Ecuador.',
    },
    {
      term: 'Global temperature',
      text: 'The Pacific releases heat to the air, so the year after a strong El Niño peak is often among the warmest on record. See [global temperature since 1850](/climate).',
    },
  ],
  whatHeading: 'What El Niño and La Niña are',
  what: 'Normally the trade winds push warm surface water west across the Pacific toward Indonesia, and cold water wells up off South America. In an El Niño the trade winds weaken and warm water spreads back east across the central and eastern Pacific. In a La Niña the trade winds strengthen and the eastern Pacific turns cooler than usual. Together they are called ENSO (El Niño–Southern Oscillation), and each phase usually lasts 9 to 12 months, returning every two to seven years.',
  measureHeading: 'How NOAA measures it',
  measure: [
    {
      text: 'NOAA watches the sea surface temperature in the Niño 3.4 region, a box of the central Pacific from 5° N to 5° S and 170° W to 120° W. An El Niño is declared when the three-month average is at least 0.5 °C above normal and the atmosphere responds (weaker trade winds, rain shifting east). NOAA issues an ',
    },
    { text: 'El Niño Watch', em: true },
    { text: ' when one is favoured to develop, and an ' },
    { text: 'El Niño Advisory', em: true },
    { text: ' when one is under way.' },
  ],
  data: {
    before: 'Data: ',
    discussion: 'NOAA Climate Prediction Center ENSO discussion',
    oni: 'Oceanic Niño Index',
    after: ' and weekly Niño region data. Typical effects follow NOAA’s summaries.',
  },
  faqHeading: 'Questions people ask',
  faq: [],
};

const es: ElNinoMessages = {
  path: '/es/fenomeno-el-nino',
  home: 'Inicio',
  crumb: 'El Niño y La Niña',
  metaTitle: 'Fenómeno El Niño hoy: intensidad, pronóstico y efectos',
  description:
    '¿Hay El Niño o La Niña ahora? La temperatura del Pacífico esta semana, el estado oficial y el pronóstico de la NOAA, cada episodio desde 1950 y sus efectos.',
  title: 'El Niño y La Niña',
  lede: 'Lo cálido o frío que está ahora el Pacífico tropical, el estado oficial y el pronóstico de la NOAA, cómo se compara este episodio con los anteriores y qué suele suponer para el tiempo.',
  loading: 'Cargando los datos de El Niño de la NOAA…',
  errorTitle: 'Los datos de El Niño no están disponibles',
  errorMessage: 'No se pudieron cargar los datos de la NOAA. Inténtalo de nuevo en unos minutos.',
  rightNow: 'Ahora mismo',
  neutral: 'Ni El Niño ni La Niña',
  phaseNow: (p, s) =>
    p === 'El Niño'
      ? `El Niño ${{ weak: 'débil', moderate: 'moderado', strong: 'fuerte', 'very strong': 'muy fuerte' }[s]}`
      : `La Niña ${{ weak: 'débil', moderate: 'moderada', strong: 'fuerte', 'very strong': 'muy fuerte' }[s]}`,
  statuses: {
    'El Niño Watch': 'vigilancia de El Niño',
    'El Niño Advisory': 'aviso de El Niño',
    'Final El Niño Advisory': 'último aviso de El Niño',
    'La Niña Watch': 'vigilancia de La Niña',
    'La Niña Advisory': 'aviso de La Niña',
    'Final La Niña Advisory': 'último aviso de La Niña',
    'Not Active': 'sin alerta activa',
  },
  statusLine: (s) => `Estado según la NOAA: ${s}.`,
  synopsisLabel: 'Resumen de la NOAA, en inglés:',
  issued: (d) => ` (Centro de Predicción Climática, ${d}.)`,
  source: 'Centro de Predicción Climática de la NOAA (copia diaria)',
  latestWeek: (w) => `Niño 3.4, última semana (${w})`,
  oniSeason: (s) => `Índice Oceánico de El Niño, ${s}`,
  comparedRecord: 'Comparado con el récord desde 1950',
  recordHigh: 'El valor trimestral más alto registrado',
  recordLow: 'El valor trimestral más bajo registrado',
  recordIs: (v, s) => `El récord es ${v} (${s})`,
  recordNote: 'Los valores recientes pueden corregirse un poco cuando la NOAA cierra sus datos. La lectura semanal va por delante del índice trimestral.',
  weeklyHeading: 'Los dos últimos años, semana a semana',
  weeklyNote: 'Cuánto está la superficie del mar en la región Niño 3.4 del Pacífico central por encima o por debajo de su media de 1991–2020 para esa época del año.',
  weeklyLabel: (n, v, w) => `Gráfico de barras de la anomalía semanal de la temperatura del mar en Niño 3.4 en las últimas ${n} semanas; la más reciente, ${v} en la semana del ${w}.`,
  historyHeading: 'Cada El Niño y La Niña desde 1950',
  historyNote: 'El Índice Oceánico de El Niño: la misma temperatura promediada en tres meses, que es lo que usa la NOAA para decidir si hubo un episodio.',
  oniLabel: (y) => `Gráfico de barras del Índice Oceánico de El Niño para cada trimestre desde ${y}. La tabla de los episodios más fuertes, más abajo, da los máximos.`,
  legendWarm: 'Nivel de El Niño (+0,5 °C o más)',
  legendCool: 'Nivel de La Niña (−0,5 °C o menos)',
  legendNeutral: 'Neutral',
  strongestHeading: 'Los episodios más fuertes',
  tableCaption: (p) => `Los episodios de ${p} más fuertes desde 1950, con sus fechas y el máximo del Índice Oceánico de El Niño`,
  cols: ['Episodio', 'Máximo', 'Cuándo'],
  ongoing: ' (ahora)',
  episodeRule:
    'Un episodio son al menos cinco trimestres solapados seguidos a +0,5 °C o más (El Niño) o a −0,5 °C o menos (La Niña), según la regla de la NOAA. Un episodio aún en curso cuenta aquí aunque no haya llegado a cinco.',
  effectsHeading: 'Qué suele suponer El Niño para el tiempo',
  effectsIntro:
    'El Niño cambia el lugar donde se forman la lluvia y las tormentas del Pacífico tropical, lo que desplaza las corrientes en chorro y el tiempo en lugares muy lejanos. Son tendencias, no certezas: cada episodio es distinto, y los efectos son más fuertes más o menos de diciembre a marzo.',
  effects: [
    {
      term: 'Estados Unidos en invierno',
      text: 'Más lluvia y tormentas en los estados del sur, de California a Florida. Más templado y a menudo más seco en los estados del norte y el valle del Ohio, con menos nieve en muchas zonas del norte.',
    },
    {
      term: 'Huracanes',
      text: 'Menos huracanes en el Atlántico, porque los vientos en altura, más fuertes, deshacen las tormentas; más tormentas, y más fuertes, en el Pacífico oriental y central. Mira las [tormentas que se siguen ahora](/es/huracanes).',
    },
    {
      term: 'En el resto del mundo',
      text: 'Más seco de lo normal en Indonesia, Filipinas, gran parte de Australia y el sur de África, y a menudo un monzón indio más débil; lluvias intensas e inundaciones en las costas de Perú y Ecuador.',
    },
    {
      term: 'Temperatura global',
      text: 'El Pacífico cede calor al aire, así que el año siguiente al máximo de un El Niño fuerte suele estar entre los más cálidos registrados. Mira la [temperatura global desde 1850 (en inglés)](/climate).',
    },
  ],
  whatHeading: 'Qué son El Niño y La Niña',
  what: 'Normalmente los vientos alisios empujan el agua cálida de la superficie hacia el oeste del Pacífico, hacia Indonesia, y frente a Sudamérica aflora agua fría. Con El Niño los alisios se debilitan y el agua cálida vuelve a extenderse hacia el este por el Pacífico central y oriental. Con La Niña los alisios se refuerzan y el Pacífico oriental se enfría más de lo normal. Juntos se llaman ENSO (El Niño-Oscilación del Sur), y cada fase suele durar de 9 a 12 meses y se repite cada dos a siete años.',
  measureHeading: 'Cómo lo mide la NOAA',
  measure: [
    {
      text: 'La NOAA vigila la temperatura de la superficie del mar en la región Niño 3.4, un recuadro del Pacífico central entre 5° N y 5° S y entre 170° O y 120° O. Se declara El Niño cuando la media de tres meses está al menos 0,5 °C por encima de lo normal y la atmósfera responde (alisios más débiles, lluvia que se desplaza al este). La NOAA emite una ',
    },
    { text: 'vigilancia de El Niño (El Niño Watch)', em: true },
    { text: ' cuando es probable que se forme, y un ' },
    { text: 'aviso de El Niño (El Niño Advisory)', em: true },
    { text: ' cuando ya está en marcha.' },
  ],
  data: {
    before: 'Datos: ',
    discussion: 'discusión sobre ENSO del Centro de Predicción Climática de la NOAA',
    oni: 'Índice Oceánico de El Niño',
    after: ' y datos semanales de las regiones Niño. Los efectos típicos siguen los resúmenes de la NOAA.',
  },
  faqHeading: 'Preguntas frecuentes',
  faq: [
    {
      q: '¿Qué es El Niño?',
      a: 'Un calentamiento del Pacífico tropical oriental que ocurre cada pocos años y cambia el tiempo en todo el mundo: a menudo más lluvia en el sur de Estados Unidos y en Perú, más sequía en Australia e Indonesia, y un mundo más cálido en conjunto. La Niña es la fase opuesta, más fría.',
    },
    {
      q: '¿Cuánto dura El Niño?',
      a: 'Normalmente de 9 a 12 meses, a veces más, y vuelve cada 2 a 7 años.',
    },
  ],
};

const pt: ElNinoMessages = {
  path: '/pt/fenomeno-el-nino',
  home: 'Início',
  crumb: 'El Niño e La Niña',
  metaTitle: 'Fenômeno El Niño hoje: intensidade, previsão e efeitos',
  description:
    'É El Niño ou La Niña agora? A temperatura do Pacífico nesta semana, o status oficial e a previsão da NOAA, cada episódio desde 1950 e os efeitos habituais no tempo.',
  title: 'El Niño e La Niña',
  lede: 'Quão quente ou frio está o Pacífico tropical agora, o status oficial e a previsão da NOAA, como este episódio se compara com os anteriores e o que ele costuma significar para o tempo.',
  loading: 'Carregando os dados de El Niño da NOAA…',
  errorTitle: 'Os dados de El Niño não estão disponíveis',
  errorMessage: 'Não foi possível carregar os dados da NOAA. Tente de novo em alguns minutos.',
  rightNow: 'Agora',
  neutral: 'Nem El Niño nem La Niña',
  phaseNow: (p, s) =>
    p === 'El Niño'
      ? `El Niño ${{ weak: 'fraco', moderate: 'moderado', strong: 'forte', 'very strong': 'muito forte' }[s]}`
      : `La Niña ${{ weak: 'fraca', moderate: 'moderada', strong: 'forte', 'very strong': 'muito forte' }[s]}`,
  statuses: {
    'El Niño Watch': 'vigilância de El Niño',
    'El Niño Advisory': 'alerta de El Niño',
    'Final El Niño Advisory': 'último alerta de El Niño',
    'La Niña Watch': 'vigilância de La Niña',
    'La Niña Advisory': 'alerta de La Niña',
    'Final La Niña Advisory': 'último alerta de La Niña',
    'Not Active': 'nenhum alerta ativo',
  },
  statusLine: (s) => `Status da NOAA: ${s}.`,
  synopsisLabel: 'Resumo da NOAA, em inglês:',
  issued: (d) => ` (Centro de Previsão Climática, ${d}.)`,
  source: 'Centro de Previsão Climática da NOAA (cópia diária)',
  latestWeek: (w) => `Niño 3.4, última semana (${w})`,
  oniSeason: (s) => `Índice Oceânico do Niño, ${s}`,
  comparedRecord: 'Em comparação com o recorde desde 1950',
  recordHigh: 'O maior valor trimestral já registrado',
  recordLow: 'O menor valor trimestral já registrado',
  recordIs: (v, s) => `O recorde é ${v} (${s})`,
  recordNote: 'Os valores recentes podem ser revisados um pouco quando a NOAA fecha os dados. A leitura semanal vem à frente do índice trimestral.',
  weeklyHeading: 'Os últimos dois anos, semana a semana',
  weeklyNote: 'Quanto a superfície do mar na região Niño 3.4 do Pacífico central está acima ou abaixo da média de 1991–2020 para a época do ano.',
  weeklyLabel: (n, v, w) => `Gráfico de barras da anomalia semanal da temperatura do mar no Niño 3.4 nas últimas ${n} semanas; a mais recente, ${v}, na semana de ${w}.`,
  historyHeading: 'Todos os El Niño e La Niña desde 1950',
  historyNote: 'O Índice Oceânico do Niño: a mesma temperatura em média de três meses, que é como a NOAA decide se houve um episódio.',
  oniLabel: (y) => `Gráfico de barras do Índice Oceânico do Niño para cada trimestre desde ${y}. A tabela dos episódios mais fortes, abaixo, traz os picos.`,
  legendWarm: 'Nível de El Niño (+0,5 °C ou mais)',
  legendCool: 'Nível de La Niña (−0,5 °C ou menos)',
  legendNeutral: 'Neutro',
  strongestHeading: 'Os episódios mais fortes',
  tableCaption: (p) => `Os episódios de ${p} mais fortes desde 1950, com datas e o pico do Índice Oceânico do Niño`,
  cols: ['Episódio', 'Pico', 'Quando'],
  ongoing: ' (agora)',
  episodeRule:
    'Um episódio são pelo menos cinco trimestres sobrepostos seguidos a +0,5 °C ou mais (El Niño) ou a −0,5 °C ou menos (La Niña), pela regra da NOAA. Um episódio ainda em andamento conta aqui mesmo antes de chegar a cinco.',
  effectsHeading: 'O que o El Niño costuma significar para o tempo',
  effectsIntro:
    'O El Niño muda o lugar onde se formam a chuva e as tempestades do Pacífico tropical, o que desloca as correntes de jato e o tempo em lugares distantes. São tendências, não garantias: cada episódio é diferente, e os efeitos são mais fortes mais ou menos de dezembro a março.',
  effects: [
    {
      term: 'Estados Unidos no inverno',
      text: 'Mais chuva e tempestades nos estados do sul, da Califórnia à Flórida. Mais ameno e muitas vezes mais seco nos estados do norte e no vale do Ohio, com menos neve em muitas áreas do norte.',
    },
    {
      term: 'Furacões',
      text: 'Menos furacões no Atlântico, porque os ventos mais fortes em altitude desmancham as tempestades; mais tempestades, e mais fortes, no Pacífico leste e central. Veja as [tempestades acompanhadas agora (em inglês)](/hurricane-tracker).',
    },
    {
      term: 'No resto do mundo',
      text: 'Mais seco que o normal na Indonésia, nas Filipinas, em boa parte da Austrália e no sul da África, e muitas vezes uma monção indiana mais fraca; chuva forte e enchentes no litoral do Peru e do Equador.',
    },
    {
      term: 'Temperatura global',
      text: 'O Pacífico libera calor para o ar, então o ano seguinte ao pico de um El Niño forte costuma estar entre os mais quentes já registrados. Veja a [temperatura global desde 1850 (em inglês)](/climate).',
    },
  ],
  whatHeading: 'O que são El Niño e La Niña',
  what: 'Normalmente os ventos alísios empurram a água quente da superfície para oeste no Pacífico, em direção à Indonésia, e água fria sobe do fundo perto da América do Sul. No El Niño os alísios enfraquecem e a água quente volta a se espalhar para leste pelo Pacífico central e oriental. Na La Niña os alísios se fortalecem e o Pacífico oriental fica mais frio que o normal. Juntos eles se chamam ENOS (El Niño-Oscilação Sul), e cada fase costuma durar de 9 a 12 meses e volta a cada dois a sete anos.',
  measureHeading: 'Como a NOAA mede',
  measure: [
    {
      text: 'A NOAA acompanha a temperatura da superfície do mar na região Niño 3.4, um retângulo do Pacífico central de 5° N a 5° S e de 170° O a 120° O. Declara-se El Niño quando a média de três meses fica pelo menos 0,5 °C acima do normal e a atmosfera responde (alísios mais fracos, chuva se deslocando para leste). A NOAA emite uma ',
    },
    { text: 'vigilância de El Niño (El Niño Watch)', em: true },
    { text: ' quando é provável que ele se forme, e um ' },
    { text: 'alerta de El Niño (El Niño Advisory)', em: true },
    { text: ' quando ele já está em andamento.' },
  ],
  data: {
    before: 'Dados: ',
    discussion: 'discussão sobre o ENOS do Centro de Previsão Climática da NOAA',
    oni: 'Índice Oceânico do Niño',
    after: ' e dados semanais das regiões Niño. Os efeitos típicos seguem os resumos da NOAA.',
  },
  faqHeading: 'Perguntas frequentes',
  faq: [
    {
      q: 'O que é o El Niño?',
      a: 'Um aquecimento do Pacífico tropical oriental a cada poucos anos que muda o tempo no mundo todo: muitas vezes mais chuva no sul dos EUA e no Peru, mais seca na Austrália e na Indonésia, e um mundo mais quente no geral. A La Niña é a fase oposta, mais fria.',
    },
    {
      q: 'Quanto tempo dura o El Niño?',
      a: 'Normalmente de 9 a 12 meses, às vezes mais, e volta a cada 2 a 7 anos.',
    },
  ],
};

const de: ElNinoMessages = {
  path: '/de/el-nino',
  home: 'Startseite',
  crumb: 'El Niño und La Niña',
  metaTitle: 'El Niño aktuell: Stärke, Prognose und Folgen',
  description:
    'Herrscht gerade El Niño oder La Niña? Die Pazifik-Temperatur dieser Woche, Status und Prognose der NOAA, jede Episode seit 1950 und die üblichen Folgen fürs Wetter.',
  title: 'El Niño und La Niña',
  lede: 'Wie warm oder kühl der tropische Pazifik gerade ist, der offizielle Status und die Prognose der NOAA, wie diese Episode im Vergleich zu früheren dasteht und was sie meist fürs Wetter bedeutet.',
  loading: 'El-Niño-Daten der NOAA werden geladen…',
  errorTitle: 'Die El-Niño-Daten sind nicht verfügbar',
  errorMessage: 'Die Daten der NOAA konnten nicht geladen werden. Bitte versuchen Sie es in ein paar Minuten erneut.',
  rightNow: 'Gerade jetzt',
  neutral: 'Weder El Niño noch La Niña',
  phaseNow: (p, s) =>
    p === 'El Niño'
      ? `${{ weak: 'Schwacher', moderate: 'Mäßiger', strong: 'Starker', 'very strong': 'Sehr starker' }[s]} El Niño`
      : `${{ weak: 'Schwache', moderate: 'Mäßige', strong: 'Starke', 'very strong': 'Sehr starke' }[s]} La Niña`,
  statuses: {
    'El Niño Watch': 'El-Niño-Vorwarnung',
    'El Niño Advisory': 'El-Niño-Warnung',
    'Final El Niño Advisory': 'letzte El-Niño-Warnung',
    'La Niña Watch': 'La-Niña-Vorwarnung',
    'La Niña Advisory': 'La-Niña-Warnung',
    'Final La Niña Advisory': 'letzte La-Niña-Warnung',
    'Not Active': 'keine Warnung aktiv',
  },
  statusLine: (s) => `Status laut NOAA: ${s}.`,
  synopsisLabel: 'Zusammenfassung der NOAA, auf Englisch:',
  issued: (d) => ` (Climate Prediction Center, ${d}.)`,
  source: 'Climate Prediction Center der NOAA (täglich kopiert)',
  latestWeek: (w) => `Niño 3.4, letzte Woche (${w})`,
  oniSeason: (s) => `Ozeanischer Niño-Index, ${s}`,
  comparedRecord: 'Im Vergleich zum Rekord seit 1950',
  recordHigh: 'Der höchste Dreimonatswert seit Messbeginn',
  recordLow: 'Der niedrigste Dreimonatswert seit Messbeginn',
  recordIs: (v, s) => `Der Rekord liegt bei ${v} (${s})`,
  recordNote: 'Neue Werte können sich noch leicht ändern, wenn die NOAA ihre Daten abschließt. Der Wochenwert läuft dem Dreimonatsindex voraus.',
  weeklyHeading: 'Die letzten zwei Jahre, Woche für Woche',
  weeklyNote: 'Wie weit die Meeresoberfläche in der Region Niño 3.4 im zentralen Pazifik über oder unter ihrem Mittel von 1991–2020 für die Jahreszeit liegt.',
  weeklyLabel: (n, v, w) => `Balkendiagramm der wöchentlichen Abweichung der Meerestemperatur in Niño 3.4 in den letzten ${n} Wochen, zuletzt ${v} in der Woche vom ${w}.`,
  historyHeading: 'Jeder El Niño und jede La Niña seit 1950',
  historyNote: 'Der Ozeanische Niño-Index: dieselbe Temperatur, über drei Monate gemittelt. Danach entscheidet die NOAA, ob eine Episode stattfand.',
  oniLabel: (y) => `Balkendiagramm des Ozeanischen Niño-Index für jede Dreimonatszeit seit ${y}. Die Tabelle der stärksten Episoden unten nennt die Höchstwerte.`,
  legendWarm: 'El-Niño-Bereich (+0,5 °C oder mehr)',
  legendCool: 'La-Niña-Bereich (−0,5 °C oder weniger)',
  legendNeutral: 'Neutral',
  strongestHeading: 'Die stärksten Episoden',
  tableCaption: (p) => `Die stärksten ${p.replace(' ', '-')}-Episoden seit 1950, mit Zeitraum und Höchstwert des Ozeanischen Niño-Index`,
  cols: ['Episode', 'Höchstwert', 'Wann'],
  ongoing: ' (aktuell)',
  episodeRule:
    'Eine Episode sind mindestens fünf überlappende Dreimonatszeiten in Folge mit +0,5 °C oder mehr (El Niño) oder −0,5 °C oder weniger (La Niña), nach der Regel der NOAA. Eine laufende Episode zählt hier schon, bevor sie fünf erreicht.',
  effectsHeading: 'Was El Niño meist fürs Wetter bedeutet',
  effectsIntro:
    'El Niño verschiebt, wo sich Regen und Gewitter über dem tropischen Pazifik bilden. Das lenkt die Jetstreams und Wetterlagen weit entfernt um. Es sind Tendenzen, keine Gewissheiten: Jede Episode verläuft anders, und die Folgen sind etwa von Dezember bis März am stärksten.',
  effects: [
    {
      term: 'USA im Winter',
      text: 'Nasser und stürmischer in den Südstaaten, von Kalifornien bis Florida. Milder und oft trockener in den Nordstaaten und im Ohio-Tal, mit weniger Schnee in vielen nördlichen Gebieten.',
    },
    {
      term: 'Hurrikane',
      text: 'Weniger Hurrikane im Atlantik, weil stärkere Höhenwinde die Stürme zerreißen; mehr und stärkere Stürme im östlichen und zentralen Pazifik. Siehe die [aktuell beobachteten Stürme (auf Englisch)](/hurricane-tracker).',
    },
    {
      term: 'Weltweit',
      text: 'Trockener als üblich in Indonesien, auf den Philippinen, in weiten Teilen Australiens und im südlichen Afrika, oft auch ein schwächerer indischer Monsun; Starkregen und Überschwemmungen an den Küsten von Peru und Ecuador.',
    },
    {
      term: 'Globale Temperatur',
      text: 'Der Pazifik gibt Wärme an die Luft ab, daher gehört das Jahr nach dem Höhepunkt eines starken El Niño oft zu den wärmsten seit Messbeginn. Siehe die [globale Temperatur seit 1850 (auf Englisch)](/climate).',
    },
  ],
  whatHeading: 'Was El Niño und La Niña sind',
  what: 'Normalerweise treiben die Passatwinde warmes Oberflächenwasser über den Pazifik nach Westen Richtung Indonesien, und vor Südamerika quillt kaltes Wasser auf. Bei El Niño schwächen sich die Passate ab, und warmes Wasser breitet sich wieder nach Osten über den zentralen und östlichen Pazifik aus. Bei La Niña werden die Passate stärker, und der östliche Pazifik wird kühler als üblich. Zusammen heißen sie ENSO (El Niño-Southern Oscillation); jede Phase dauert meist 9 bis 12 Monate und kehrt alle zwei bis sieben Jahre wieder.',
  measureHeading: 'Wie die NOAA misst',
  measure: [
    {
      text: 'Die NOAA beobachtet die Meeresoberflächentemperatur in der Region Niño 3.4, einem Feld im zentralen Pazifik von 5° N bis 5° S und von 170° W bis 120° W. Ein El Niño wird ausgerufen, wenn das Dreimonatsmittel mindestens 0,5 °C über dem Normalwert liegt und die Atmosphäre reagiert (schwächere Passate, Regen verlagert sich nach Osten). Die NOAA gibt eine ',
    },
    { text: 'Vorwarnung (El Niño Watch)', em: true },
    { text: ' aus, wenn sich einer wahrscheinlich bildet, und eine ' },
    { text: 'Warnung (El Niño Advisory)', em: true },
    { text: ', wenn er eingesetzt hat.' },
  ],
  data: {
    before: 'Daten: ',
    discussion: 'ENSO-Lagebericht des Climate Prediction Center der NOAA',
    oni: 'Ozeanischer Niño-Index',
    after: ' und wöchentliche Daten der Niño-Regionen. Die typischen Folgen stützen sich auf die Zusammenfassungen der NOAA.',
  },
  faqHeading: 'Häufige Fragen',
  faq: [
    {
      q: 'Was ist El Niño?',
      a: 'Eine Erwärmung des östlichen tropischen Pazifiks alle paar Jahre, die das Wetter weltweit verändert: oft mehr Regen im Süden der USA und in Peru, mehr Trockenheit in Australien und Indonesien und insgesamt eine wärmere Welt. La Niña ist die entgegengesetzte, kühlere Phase.',
    },
    {
      q: 'Wie lange dauert El Niño?',
      a: 'Meist 9 bis 12 Monate, manchmal länger; er kehrt alle 2 bis 7 Jahre wieder.',
    },
  ],
};

const fr: ElNinoMessages = {
  path: '/fr/el-nino',
  home: 'Accueil',
  crumb: 'El Niño et La Niña',
  metaTitle: 'El Niño en ce moment : intensité, prévisions et effets',
  description:
    'El Niño ou La Niña en ce moment ? La température du Pacifique cette semaine, le statut et la prévision de la NOAA, chaque épisode depuis 1950 et leurs effets.',
  title: 'El Niño et La Niña',
  lede: 'À quel point le Pacifique tropical est chaud ou froid en ce moment, le statut officiel et la prévision de la NOAA, la comparaison avec les épisodes passés, et ce que cela signifie en général pour la météo.',
  loading: 'Chargement des données El Niño de la NOAA…',
  errorTitle: 'Les données El Niño ne sont pas disponibles',
  errorMessage: 'Impossible de charger les données de la NOAA. Réessayez dans quelques minutes.',
  rightNow: 'En ce moment',
  neutral: 'Ni El Niño ni La Niña',
  phaseNow: (p, s) =>
    p === 'El Niño'
      ? `El Niño ${{ weak: 'faible', moderate: 'modéré', strong: 'fort', 'very strong': 'très fort' }[s]}`
      : `La Niña ${{ weak: 'faible', moderate: 'modérée', strong: 'forte', 'very strong': 'très forte' }[s]}`,
  statuses: {
    'El Niño Watch': 'veille El Niño',
    'El Niño Advisory': 'alerte El Niño',
    'Final El Niño Advisory': 'dernière alerte El Niño',
    'La Niña Watch': 'veille La Niña',
    'La Niña Advisory': 'alerte La Niña',
    'Final La Niña Advisory': 'dernière alerte La Niña',
    'Not Active': 'aucune alerte en cours',
  },
  statusLine: (s) => `Statut selon la NOAA : ${s}.`,
  synopsisLabel: 'Résumé de la NOAA, en anglais :',
  issued: (d) => ` (Climate Prediction Center, ${d}.)`,
  source: 'Climate Prediction Center de la NOAA (copie quotidienne)',
  latestWeek: (w) => `Niño 3.4, dernière semaine (${w})`,
  oniSeason: (s) => `Indice océanique El Niño (ONI), ${s}`,
  comparedRecord: 'Par rapport au record depuis 1950',
  recordHigh: 'La valeur trimestrielle la plus haute jamais relevée',
  recordLow: 'La valeur trimestrielle la plus basse jamais relevée',
  recordIs: (v, s) => `Le record est de ${v} (${s})`,
  recordNote: 'Les valeurs récentes peuvent être un peu révisées quand la NOAA finalise ses données. La mesure hebdomadaire est en avance sur l’indice trimestriel.',
  weeklyHeading: 'Les deux dernières années, semaine par semaine',
  weeklyNote: 'De combien la surface de la mer dans la région Niño 3.4 du Pacifique central est au-dessus ou en dessous de sa moyenne 1991–2020 pour la saison.',
  weeklyLabel: (n, v, w) => `Diagramme en barres de l’anomalie hebdomadaire de température de la mer en Niño 3.4 sur les ${n} dernières semaines ; la plus récente, ${v}, la semaine du ${w}.`,
  historyHeading: 'Chaque El Niño et La Niña depuis 1950',
  historyNote: 'L’indice océanique El Niño (ONI) : la même température en moyenne sur trois mois, qui permet à la NOAA de dire si un épisode a eu lieu.',
  oniLabel: (y) => `Diagramme en barres de l’indice océanique El Niño pour chaque trimestre depuis ${y}. Le tableau des épisodes les plus forts, plus bas, donne les pics.`,
  legendWarm: 'Niveau El Niño (+0,5 °C ou plus)',
  legendCool: 'Niveau La Niña (−0,5 °C ou moins)',
  legendNeutral: 'Neutre',
  strongestHeading: 'Les épisodes les plus forts',
  tableCaption: (p) => `Les épisodes ${p} les plus forts depuis 1950, avec leurs dates et le pic de l’indice océanique El Niño`,
  cols: ['Épisode', 'Pic', 'Quand'],
  ongoing: ' (en cours)',
  episodeRule:
    'Un épisode, c’est au moins cinq trimestres glissants d’affilée à +0,5 °C ou plus (El Niño) ou à −0,5 °C ou moins (La Niña), selon la règle de la NOAA. Un épisode en cours compte ici même avant d’en atteindre cinq.',
  effectsHeading: 'Ce qu’El Niño signifie en général pour la météo',
  effectsIntro:
    'El Niño déplace les zones où se forment la pluie et les orages du Pacifique tropical, ce qui décale les courants-jets et le temps qu’il fait très loin de là. Ce sont des tendances, pas des certitudes : chaque épisode se déroule différemment, et les effets sont les plus forts de décembre à mars environ.',
  effects: [
    {
      term: 'États-Unis en hiver',
      text: 'Plus humide et plus orageux dans les États du Sud, de la Californie à la Floride. Plus doux et souvent plus sec dans les États du Nord et la vallée de l’Ohio, avec moins de neige dans de nombreuses régions du Nord.',
    },
    {
      term: 'Ouragans',
      text: 'Moins d’ouragans dans l’Atlantique, car des vents d’altitude plus forts déchirent les tempêtes ; plus de tempêtes, et plus fortes, dans le Pacifique est et central. Voyez les [tempêtes suivies en ce moment](/fr/ouragans).',
    },
    {
      term: 'Dans le reste du monde',
      text: 'Plus sec que d’habitude en Indonésie, aux Philippines, dans une grande partie de l’Australie et en Afrique australe, et souvent une mousson indienne plus faible ; fortes pluies et inondations sur les côtes du Pérou et de l’Équateur.',
    },
    {
      term: 'Température mondiale',
      text: 'Le Pacifique cède de la chaleur à l’air : l’année qui suit le pic d’un fort El Niño compte donc souvent parmi les plus chaudes jamais mesurées. Voyez la [température mondiale depuis 1850 (en anglais)](/climate).',
    },
  ],
  whatHeading: 'Ce que sont El Niño et La Niña',
  what: 'Normalement, les alizés poussent l’eau chaude de surface vers l’ouest du Pacifique, vers l’Indonésie, et de l’eau froide remonte au large de l’Amérique du Sud. Pendant El Niño, les alizés faiblissent et l’eau chaude reflue vers l’est, sur le Pacifique central et oriental. Pendant La Niña, les alizés se renforcent et le Pacifique oriental devient plus froid que d’habitude. Ensemble, on les appelle ENSO (El Niño-oscillation australe) ; chaque phase dure en général 9 à 12 mois et revient tous les deux à sept ans.',
  measureHeading: 'Comment la NOAA le mesure',
  measure: [
    {
      text: 'La NOAA surveille la température de surface de la mer dans la région Niño 3.4, un rectangle du Pacifique central entre 5° N et 5° S et entre 170° O et 120° O. Un El Niño est déclaré quand la moyenne sur trois mois dépasse la normale d’au moins 0,5 °C et que l’atmosphère réagit (alizés plus faibles, pluie décalée vers l’est). La NOAA émet une ',
    },
    { text: 'veille El Niño (El Niño Watch)', em: true },
    { text: ' quand un épisode devrait se former, et une ' },
    { text: 'alerte El Niño (El Niño Advisory)', em: true },
    { text: ' quand il est en cours.' },
  ],
  data: {
    before: 'Données : ',
    discussion: 'bulletin ENSO du Climate Prediction Center de la NOAA',
    oni: 'indice océanique El Niño',
    after: ' et données hebdomadaires des régions Niño. Les effets typiques suivent les synthèses de la NOAA.',
  },
  faqHeading: 'Questions fréquentes',
  faq: [
    {
      q: 'Qu’est-ce qu’El Niño ?',
      a: 'Un réchauffement du Pacifique tropical oriental tous les quelques ans qui modifie la météo dans le monde entier : souvent plus de pluie dans le sud des États-Unis et au Pérou, plus de sécheresse en Australie et en Indonésie, et un monde globalement plus chaud. La Niña est la phase inverse, plus froide.',
    },
    {
      q: 'Combien de temps dure El Niño ?',
      a: 'En général 9 à 12 mois, parfois plus, et il revient tous les 2 à 7 ans.',
    },
  ],
};

export const EL_NINO_MESSAGES: Record<Locale, ElNinoMessages> = { en, es, pt, de, fr };
