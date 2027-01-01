/** CO₂, global temperature and sea ice (/climate and twins; components/SeaIce). */
import type { Locale } from '../locales';

type Pole = 'north' | 'south';

export interface ClimateMessages {
  path: string;
  home: string;
  crumb: string;
  metaTitle: string;
  description: string;
  title: string;
  lede: string;
  retry: string | null;
  co2Heading: string;
  co2Loading: string;
  co2Unavailable: string;
  co2Lead: (p: { month: string; year: number; ppm: string; change: string; first: string; firstYear: number }) => string;
  vsPre: string;
  higher: (pct: string) => string;
  preNote: (ppm: string) => string;
  tenYears: string;
  since: (month: string, year: number) => string;
  perYear: string;
  inDecade: (ppm: string, decade: number) => string;
  against: (ppm: string, decade: number) => string;
  co2ChartLabel: string;
  monthly: string;
  trend: string;
  ppmUnit: string;
  byDecade: string;
  decadeRow: (decade: number, partial: boolean, years: number) => string;
  aYear: (ppm: string) => string;
  showYearly: string;
  yearlyRegion: string;
  yearlyCaption: string;
  colYear: string;
  colAverage: string;
  colRise: string;
  tempHeading: string;
  tempLoading: string;
  tempUnavailable: string;
  warmest: (year: number, c: string) => string;
  decades: (recent: string, early: string) => string;
  /** "0.52 °C above" / "below". */
  signedC: (c: string, above: boolean) => string;
  tempChartLabel: string;
  warmer: string;
  cooler: string;
  topTen: (years: string) => string;
  showEvery: string;
  everyRegion: string;
  everyCaption: string;
  colDiff: string;
  iceHeading: string;
  iceIntro: string;
  moreHeading: string;
  /** "[text](/path): note" */
  more: string[];
  readHeading: string;
  read: [term: string, text: string][];
  dataLabel: string;
  newTab: string;
  sources: [co2: string, people: string, temp: string, ice: string, iceWho: string, note: string];
  and: string;
  ice: {
    loading: string;
    unavailable: string;
    source: string;
    average: string;
    unit: string;
    names: Record<Pole, string>;
    /** Followed by the extent in bold. */
    covered: (date: string) => string;
    vsAverage: (diff: string, below: boolean) => string;
    minimum: (year: number, extent: string, date: string, rank: number, years: number) => string;
    record: (year: number, extent: string) => string;
    chartLabel: (name: string, thisYear: string, lastYear: string) => string;
    showMinimums: string;
    minRegion: (name: string) => string;
    minCaption: (name: string) => string;
    colYear: string;
    colLowest: string;
    colDate: string;
    mkm: (v: string) => string;
  };
}

const en: ClimateMessages = {
  path: '/climate',
  home: 'Home',
  crumb: 'Climate',
  metaTitle: 'Climate: carbon dioxide and temperature',
  description:
    'Carbon dioxide at Mauna Loa since 1958, global temperature since 1850, and Arctic and Antarctic sea ice since 1978, from NOAA and NSIDC.',
  title: 'Carbon dioxide and a warming planet',
  lede: "Long, trusted measurements of the climate: carbon dioxide in the air above Hawaii since 1958, Earth's average temperature since 1850, and polar sea ice since 1978.",
  retry: null,
  co2Heading: 'Carbon dioxide at Mauna Loa',
  co2Loading: 'Loading the CO2 record from NOAA…',
  co2Unavailable: 'The CO2 record is unavailable',
  co2Lead: ({ month, year, ppm, change, first, firstYear }) =>
    `In ${month} ${year} the air at Mauna Loa held ${ppm} ppm of carbon dioxide, ${change} ppm more than a year earlier and up from ${first} ppm when measurements began in ${firstYear}.`,
  vsPre: 'Against before the industrial age',
  higher: (p) => `${p}% higher`,
  preNote: (p) => `about ${p} ppm in 1750`,
  tenYears: 'In ten years',
  since: (m, y) => `since ${m} ${y}`,
  perYear: 'Average rise per year',
  inDecade: (p, d) => `${p} ppm in the ${d}s`,
  against: (p, d) => `against ${p} ppm in the ${d}s`,
  co2ChartLabel: 'Line chart of monthly carbon dioxide at Mauna Loa since 1958. A table of yearly values follows.',
  monthly: 'Monthly average (the yearly wiggle is plants growing and dying back in the Northern Hemisphere)',
  trend: 'Trend, with the seasonal cycle removed',
  ppmUnit: 'Parts per million (ppm).',
  byDecade: 'How fast carbon dioxide is rising, by decade',
  decadeRow: (d, partial, y) => `${d}s${partial ? ` (${y} years so far)` : ''}`,
  aYear: (p) => `+${p} ppm a year`,
  showYearly: 'Show yearly averages as a table',
  yearlyRegion: 'Yearly CO2 table, scrollable',
  yearlyCaption: 'Yearly average carbon dioxide at Mauna Loa, complete years only',
  colYear: 'Year',
  colAverage: 'Average (ppm)',
  colRise: 'Rise on year before (ppm)',
  tempHeading: 'Global temperature',
  tempLoading: 'Loading the temperature record from NOAA…',
  tempUnavailable: 'The temperature record is unavailable',
  warmest: (y, c) => `${y} was the warmest year in NOAA's record, ${c}\u00a0°C above the 20th-century average.`,
  decades: (r, e) => ` The last ten years averaged ${r} it; 1880 to 1909 averaged ${e} it.`,
  signedC: (c, above) => `${c}\u00a0°C ${above ? 'above' : 'below'}`,
  tempChartLabel: 'Bar chart of yearly global temperature compared with the 1901 to 2000 average. A table follows.',
  warmer: 'Warmer than the 1901 to 2000 average',
  cooler: 'Cooler than that average',
  topTen: (y) => `The ten warmest years: ${y}.`,
  showEvery: 'Show every year as a table',
  everyRegion: 'Yearly temperature table, scrollable',
  everyCaption: 'Global land and ocean temperature compared with the 1901 to 2000 average',
  colDiff: 'Difference from 1901 to 2000 average',
  iceHeading: 'Sea ice',
  iceIntro:
    'Satellites have measured the area of ocean covered by sea ice at both poles every day since late 1978. Arctic ice is smallest in September and Antarctic ice in February.',
  moreHeading: 'More climate records',
  more: [
    '[Global temperature](/global-temperature): this year so far, month by month, and how fast the world is warming',
    '[Methane](/methane): the second greenhouse gas, and how fast it is rising',
    '[Ozone hole](/ozone-layer): its size every year since 1979',
    '[Greenland melt](/greenland-melt): this season’s surface melt against the record',
    '[El Niño and La Niña](/el-nino): the state of the Pacific now',
    '[Coral bleaching](/coral-bleaching): ocean heat stress on reefs',
    '[Sea level rise map](/sea-level-rise-map): what a higher sea would cover',
    '[Carbon cycle](/carbon-cycle): where the carbon goes',
  ],
  readHeading: 'How to read this',
  read: [
    [
      'Why Mauna Loa',
      'The observatory sits high on a Hawaiian volcano, far from cities and forests, so it measures well-mixed air that represents a large part of the globe. Its record, started by Charles David Keeling in 1958, is the longest continuous direct measurement of carbon dioxide.',
    ],
    [
      'Why a yearly wiggle',
      'Each northern spring and summer, plants take in carbon dioxide; in autumn and winter they release it. Comparing with the same month a year earlier cancels this cycle.',
    ],
    [
      'What "above average" means',
      'NOAA reports each year as a difference from the 1901 to 2000 average. Other agencies use other baselines, such as 1850 to 1900, so their numbers differ by a fixed amount even when they agree on the warming.',
    ],
    [
      'What sea ice "extent" means',
      'The total area of ocean where at least 15% of the surface is covered by ice. It says nothing about how thick the ice is. Arctic ice has shrunk clearly since 1979; Antarctic ice changed little until 2016 and has been mostly low since.',
    ],
    [
      'Why single years vary',
      'Natural swings such as El Niño and La Niña and large volcanic eruptions push individual years up or down. The long-term rise is clearest over decades.',
    ],
  ],
  dataLabel: 'Data:',
  newTab: '(opens in a new tab)',
  sources: [
    'NOAA Global Monitoring Laboratory, Mauna Loa CO2',
    ' (Dr. Xin Lan, NOAA/GML, and Dr. Ralph Keeling, Scripps Institution of Oceanography) and ',
    'NOAA NCEI Climate at a Glance',
    'NSIDC Sea Ice Index, version 4',
    ' (Fetterer and others, National Snow and Ice Data Center). ',
    "NOAA files are read directly in your browser; sea ice is copied once a day by our server because NSIDC's files cannot be read from a browser. Recent values are provisional and can be revised.",
  ],
  and: ', and the ',
  ice: {
    loading: 'Loading sea ice data…',
    unavailable: 'Sea ice data is unavailable',
    source: 'NSIDC Sea Ice Index (copied daily by our server)',
    average: '1981 to 2010 average',
    unit: 'Million km².',
    names: { north: 'Arctic', south: 'Antarctic' },
    covered: (d) => `On ${d}, sea ice covered`,
    vsAverage: (d, below) => `, ${d} ${below ? 'below' : 'above'} the 1981 to 2010 average for that date`,
    minimum: (y, e, d, rank, n) => {
      const suffix = rank % 100 >= 11 && rank % 100 <= 13 ? 'th' : (({ 1: 'st', 2: 'nd', 3: 'rd' } as Record<number, string>)[rank % 10] ?? 'th');
      return `The ${y} minimum was ${e} on ${d}, the ${rank === 1 ? 'lowest' : `${rank}${suffix} lowest`} of ${n} years since 1979.`;
    },
    record: (y, e) => ` The record low is ${y}, at ${e}.`,
    chartLabel: (n, t, l) =>
      `${n} sea ice extent through the year: ${t}, ${l} and the 1981 to 2010 average. A summary is above the chart and yearly minimums are in a table below.`,
    showMinimums: "Show every year's minimum",
    minRegion: (n) => `${n} yearly minimums, scrollable`,
    minCaption: (n) => `${n} sea ice: lowest daily extent each year`,
    colYear: 'Year',
    colLowest: 'Lowest extent (million km²)',
    colDate: 'Date',
    mkm: (v) => `${v}\u00a0million\u00a0km²`,
  },
};

const es: ClimateMessages = {
  path: '/es/cambio-climatico',
  home: 'Inicio',
  crumb: 'Cambio climático',
  metaTitle: 'Cambio climático: CO₂, temperatura global y hielo marino',
  description:
    'El CO₂ en Mauna Loa desde 1958, la temperatura global desde 1850 y el hielo marino del Ártico y la Antártida desde 1978, con datos de la NOAA y el NSIDC.',
  title: 'El dióxido de carbono y un planeta que se calienta',
  lede: 'Mediciones largas y fiables del clima: el dióxido de carbono en el aire de Hawái desde 1958, la temperatura media de la Tierra desde 1850 y el hielo marino de los polos desde 1978.',
  retry: 'No se pudieron cargar los datos. Vuelve a intentarlo en unos minutos.',
  co2Heading: 'Dióxido de carbono en Mauna Loa',
  co2Loading: 'Cargando el registro de CO₂ de la NOAA…',
  co2Unavailable: 'El registro de CO₂ no está disponible',
  co2Lead: ({ month, year, ppm, change, first, firstYear }) =>
    `En ${month} de ${year} el aire de Mauna Loa tenía ${ppm} ppm de dióxido de carbono, ${change} ppm más que un año antes, frente a las ${first} ppm de cuando empezaron las mediciones, en ${firstYear}.`,
  vsPre: 'Frente a la era preindustrial',
  higher: (p) => `${p} más`,
  preNote: (p) => `unas ${p} ppm en 1750`,
  tenYears: 'En diez años',
  since: (m, y) => `desde ${m} de ${y}`,
  perYear: 'Subida media por año',
  inDecade: (p, d) => `${p} ppm en la década de ${d}`,
  against: (p, d) => `frente a ${p} ppm en la década de ${d}`,
  co2ChartLabel: 'Gráfico de líneas del dióxido de carbono mensual en Mauna Loa desde 1958. Después hay una tabla con los valores anuales.',
  monthly: 'Media mensual (la ondulación anual se debe a que las plantas crecen y se marchitan en el hemisferio norte)',
  trend: 'Tendencia, sin el ciclo estacional',
  ppmUnit: 'Partes por millón (ppm).',
  byDecade: 'A qué ritmo sube el dióxido de carbono, por décadas',
  decadeRow: (d, partial, y) => `Década de ${d}${partial ? ` (${y === 1 ? '1 año' : `${y} años`} por ahora)` : ''}`,
  aYear: (p) => `+${p} ppm al año`,
  showYearly: 'Ver las medias anuales en una tabla',
  yearlyRegion: 'Tabla anual de CO₂, desplazable',
  yearlyCaption: 'Dióxido de carbono medio anual en Mauna Loa, solo años completos',
  colYear: 'Año',
  colAverage: 'Media (ppm)',
  colRise: 'Subida respecto al año anterior (ppm)',
  tempHeading: 'Temperatura global',
  tempLoading: 'Cargando el registro de temperatura de la NOAA…',
  tempUnavailable: 'El registro de temperatura no está disponible',
  warmest: (y, c) => `${y} fue el año más cálido del registro de la NOAA, ${c}\u00a0°C por encima de la media del siglo XX.`,
  decades: (r, e) => ` Los últimos diez años estuvieron de media ${r} de esa media; de 1880 a 1909, ${e}.`,
  signedC: (c, above) => `${c}\u00a0°C por ${above ? 'encima' : 'debajo'}`,
  tempChartLabel: 'Gráfico de barras de la temperatura global de cada año comparada con la media de 1901 a 2000. Después hay una tabla.',
  warmer: 'Más cálido que la media de 1901 a 2000',
  cooler: 'Más frío que esa media',
  topTen: (y) => `Los diez años más cálidos: ${y}.`,
  showEvery: 'Ver todos los años en una tabla',
  everyRegion: 'Tabla anual de temperatura, desplazable',
  everyCaption: 'Temperatura global de tierra y océano comparada con la media de 1901 a 2000',
  colDiff: 'Diferencia con la media de 1901 a 2000',
  iceHeading: 'Hielo marino',
  iceIntro:
    'Los satélites miden cada día desde finales de 1978 la superficie de océano cubierta por hielo marino en los dos polos. El hielo del Ártico llega a su mínimo en septiembre y el de la Antártida, en febrero.',
  moreHeading: 'Más datos del clima',
  more: [
    '[Cambio climático en tu ciudad](/es/cambio-climatico-local): cuánto se ha calentado el lugar donde vives desde 1950',
    '[Ciclo del carbono](/es/ciclo-del-carbono): adónde va el carbono',
    '[Temperatura global (en inglés)](/global-temperature): este año hasta ahora, mes a mes, y a qué ritmo se calienta el mundo',
    '[Metano (en inglés)](/methane): el segundo gas de efecto invernadero y a qué ritmo sube',
    '[Agujero de ozono (en inglés)](/ozone-layer): su tamaño cada año desde 1979',
    '[El Niño y La Niña (en inglés)](/el-nino): el estado del Pacífico ahora',
    '[Blanqueamiento de corales (en inglés)](/coral-bleaching): el estrés por calor del océano en los arrecifes',
    '[Mapa de la subida del mar (en inglés)](/sea-level-rise-map): qué cubriría un mar más alto',
  ],
  readHeading: 'Cómo leer estos datos',
  read: [
    [
      'Por qué Mauna Loa',
      'El observatorio está en lo alto de un volcán de Hawái, lejos de ciudades y bosques, así que mide aire bien mezclado que representa una gran parte del planeta. Su registro, iniciado por Charles David Keeling en 1958, es la medición directa continua de dióxido de carbono más larga que existe.',
    ],
    [
      'Por qué la ondulación anual',
      'Cada primavera y verano del hemisferio norte las plantas absorben dióxido de carbono; en otoño e invierno lo liberan. Comparar con el mismo mes del año anterior elimina este ciclo.',
    ],
    [
      'Qué significa «por encima de la media»',
      'La NOAA da cada año como diferencia con la media de 1901 a 2000. Otras agencias usan otros periodos de referencia, como 1850 a 1900, así que sus cifras difieren en una cantidad fija aunque coincidan en el calentamiento.',
    ],
    [
      'Qué significa la «extensión» del hielo marino',
      'La superficie total de océano en la que al menos el 15 % está cubierto de hielo. No dice nada del grosor del hielo. El hielo del Ártico ha menguado claramente desde 1979; el de la Antártida cambió poco hasta 2016 y desde entonces ha estado casi siempre bajo.',
    ],
    [
      'Por qué varían los años sueltos',
      'Las oscilaciones naturales, como El Niño y La Niña, y las grandes erupciones volcánicas suben o bajan años concretos. La subida a largo plazo se ve con claridad a lo largo de décadas.',
    ],
  ],
  dataLabel: 'Datos:',
  newTab: '(se abre en una pestaña nueva)',
  sources: [
    'NOAA Global Monitoring Laboratory, Mauna Loa CO2',
    ' (Xin Lan, NOAA/GML, y Ralph Keeling, Scripps Institution of Oceanography); ',
    'NOAA NCEI Climate at a Glance',
    'NSIDC Sea Ice Index, versión 4',
    ' (Fetterer y otros, National Snow and Ice Data Center). ',
    'Los archivos de la NOAA se leen directamente en tu navegador; el hielo marino lo copia una vez al día nuestro servidor, porque los archivos del NSIDC no se pueden leer desde un navegador. Los valores recientes son provisionales y pueden revisarse.',
  ],
  and: ', y el ',
  ice: {
    loading: 'Cargando los datos de hielo marino…',
    unavailable: 'Los datos de hielo marino no están disponibles',
    source: 'NSIDC Sea Ice Index (copiado a diario por nuestro servidor)',
    average: 'Media de 1981 a 2010',
    unit: 'Millones de km².',
    names: { north: 'Ártico', south: 'Antártida' },
    covered: (d) => `El ${d}, el hielo marino cubría`,
    vsAverage: (d, below) => `, ${d} por ${below ? 'debajo' : 'encima'} de la media de 1981 a 2010 para esa fecha`,
    minimum: (y, e, d, rank, n) =>
      `El mínimo de ${y} fue de ${e}, el ${d}: ${rank === 1 ? 'el más bajo' : `el ${rank}.º más bajo`} de los ${n} años desde 1979.`,
    record: (y, e) => ` El mínimo récord es el de ${y}, con ${e}.`,
    chartLabel: (n, t, l) =>
      `Extensión del hielo marino (${n}) a lo largo del año: ${t}, ${l} y la media de 1981 a 2010. Hay un resumen encima del gráfico y una tabla con los mínimos anuales debajo.`,
    showMinimums: 'Ver el mínimo de cada año',
    minRegion: (n) => `Mínimos anuales (${n}), desplazable`,
    minCaption: (n) => `Hielo marino (${n}): extensión diaria más baja de cada año`,
    colYear: 'Año',
    colLowest: 'Extensión mínima (millones de km²)',
    colDate: 'Fecha',
    mkm: (v) => `${v}\u00a0millones de\u00a0km²`,
  },
};

const pt: ClimateMessages = {
  path: '/pt/mudancas-climaticas',
  home: 'Início',
  crumb: 'Mudanças climáticas',
  metaTitle: 'Mudanças climáticas: CO₂, temperatura global e gelo marinho',
  description:
    'O dióxido de carbono em Mauna Loa desde 1958, a temperatura global desde 1850 e o gelo marinho do Ártico e da Antártida desde 1978, com dados da NOAA e do NSIDC.',
  title: 'O dióxido de carbono e um planeta mais quente',
  lede: 'Medições longas e confiáveis do clima: o dióxido de carbono no ar do Havaí desde 1958, a temperatura média da Terra desde 1850 e o gelo marinho dos polos desde 1978.',
  retry: 'Não foi possível carregar os dados. Tente de novo em alguns minutos.',
  co2Heading: 'Dióxido de carbono em Mauna Loa',
  co2Loading: 'Carregando o registro de CO₂ da NOAA…',
  co2Unavailable: 'O registro de CO₂ não está disponível',
  co2Lead: ({ month, year, ppm, change, first, firstYear }) =>
    `Em ${month} de ${year} o ar de Mauna Loa tinha ${ppm} ppm de dióxido de carbono, ${change} ppm a mais que um ano antes, contra ${first} ppm no início das medições, em ${firstYear}.`,
  vsPre: 'Em relação à era pré-industrial',
  higher: (p) => `${p} a mais`,
  preNote: (p) => `cerca de ${p} ppm em 1750`,
  tenYears: 'Em dez anos',
  since: (m, y) => `desde ${m} de ${y}`,
  perYear: 'Alta média por ano',
  inDecade: (p, d) => `${p} ppm na década de ${d}`,
  against: (p, d) => `contra ${p} ppm na década de ${d}`,
  co2ChartLabel: 'Gráfico de linhas do dióxido de carbono mensal em Mauna Loa desde 1958. Depois há uma tabela com os valores anuais.',
  monthly: 'Média mensal (a ondulação anual vem das plantas que crescem e secam no hemisfério norte)',
  trend: 'Tendência, sem o ciclo das estações',
  ppmUnit: 'Partes por milhão (ppm).',
  byDecade: 'Com que rapidez o dióxido de carbono sobe, por década',
  decadeRow: (d, partial, y) => `Década de ${d}${partial ? ` (${y === 1 ? '1 ano' : `${y} anos`} até agora)` : ''}`,
  aYear: (p) => `+${p} ppm por ano`,
  showYearly: 'Ver as médias anuais numa tabela',
  yearlyRegion: 'Tabela anual de CO₂, com rolagem',
  yearlyCaption: 'Dióxido de carbono médio anual em Mauna Loa, só anos completos',
  colYear: 'Ano',
  colAverage: 'Média (ppm)',
  colRise: 'Alta em relação ao ano anterior (ppm)',
  tempHeading: 'Temperatura global',
  tempLoading: 'Carregando o registro de temperatura da NOAA…',
  tempUnavailable: 'O registro de temperatura não está disponível',
  warmest: (y, c) => `${y} foi o ano mais quente do registro da NOAA, ${c}\u00a0°C acima da média do século XX.`,
  decades: (r, e) => ` Os últimos dez anos ficaram em média ${r} dessa média; de 1880 a 1909, ${e}.`,
  signedC: (c, above) => `${c}\u00a0°C ${above ? 'acima' : 'abaixo'}`,
  tempChartLabel: 'Gráfico de barras da temperatura global de cada ano em relação à média de 1901 a 2000. Depois há uma tabela.',
  warmer: 'Mais quente que a média de 1901 a 2000',
  cooler: 'Mais frio que essa média',
  topTen: (y) => `Os dez anos mais quentes: ${y}.`,
  showEvery: 'Ver todos os anos numa tabela',
  everyRegion: 'Tabela anual de temperatura, com rolagem',
  everyCaption: 'Temperatura global da terra e do oceano em relação à média de 1901 a 2000',
  colDiff: 'Diferença em relação à média de 1901 a 2000',
  iceHeading: 'Gelo marinho',
  iceIntro:
    'Desde o fim de 1978 os satélites medem todos os dias a área de oceano coberta por gelo marinho nos dois polos. O gelo do Ártico chega ao mínimo em setembro, e o da Antártida, em fevereiro.',
  moreHeading: 'Mais dados do clima',
  more: [
    '[Mudança climática na sua cidade](/pt/mudanca-climatica-local): quanto o lugar onde você vive esquentou desde 1950',
    '[Ciclo do carbono](/pt/ciclo-do-carbono): para onde vai o carbono',
    '[Temperatura global (em inglês)](/global-temperature): este ano até agora, mês a mês, e a velocidade do aquecimento',
    '[Metano (em inglês)](/methane): o segundo gás de efeito estufa e a velocidade com que aumenta',
    '[Buraco na camada de ozônio (em inglês)](/ozone-layer): o tamanho a cada ano desde 1979',
    '[El Niño e La Niña (em inglês)](/el-nino): como está o Pacífico agora',
    '[Branqueamento de corais (em inglês)](/coral-bleaching): o estresse térmico do oceano nos recifes',
    '[Mapa da subida do mar (em inglês)](/sea-level-rise-map): o que um mar mais alto cobriria',
  ],
  readHeading: 'Como ler estes dados',
  read: [
    [
      'Por que Mauna Loa',
      'O observatório fica no alto de um vulcão do Havaí, longe de cidades e florestas, e por isso mede um ar bem misturado que representa boa parte do planeta. O registro, iniciado por Charles David Keeling em 1958, é a mais longa medição direta e contínua de dióxido de carbono.',
    ],
    [
      'Por que a ondulação anual',
      'A cada primavera e verão do hemisfério norte as plantas absorvem dióxido de carbono; no outono e no inverno, elas o liberam. Comparar com o mesmo mês do ano anterior anula esse ciclo.',
    ],
    [
      'O que quer dizer “acima da média”',
      'A NOAA informa cada ano como a diferença em relação à média de 1901 a 2000. Outras agências usam outros períodos de referência, como 1850 a 1900, por isso os números delas diferem por um valor fixo mesmo quando concordam sobre o aquecimento.',
    ],
    [
      'O que quer dizer “extensão” do gelo marinho',
      'A área total de oceano em que pelo menos 15% da superfície está coberta de gelo. Não diz nada sobre a espessura do gelo. O gelo do Ártico encolheu claramente desde 1979; o da Antártida mudou pouco até 2016 e desde então tem ficado quase sempre baixo.',
    ],
    [
      'Por que cada ano varia',
      'Oscilações naturais como El Niño e La Niña e grandes erupções vulcânicas empurram anos isolados para cima ou para baixo. A alta de longo prazo fica clara ao longo das décadas.',
    ],
  ],
  dataLabel: 'Dados:',
  newTab: '(abre numa nova aba)',
  sources: [
    'NOAA Global Monitoring Laboratory, Mauna Loa CO2',
    ' (Xin Lan, NOAA/GML, e Ralph Keeling, Scripps Institution of Oceanography); ',
    'NOAA NCEI Climate at a Glance',
    'NSIDC Sea Ice Index, versão 4',
    ' (Fetterer e outros, National Snow and Ice Data Center). ',
    'Os arquivos da NOAA são lidos direto no seu navegador; o gelo marinho é copiado uma vez por dia pelo nosso servidor, porque os arquivos do NSIDC não podem ser lidos por um navegador. Os valores recentes são provisórios e podem ser revisados.',
  ],
  and: '; e o ',
  ice: {
    loading: 'Carregando os dados de gelo marinho…',
    unavailable: 'Os dados de gelo marinho não estão disponíveis',
    source: 'NSIDC Sea Ice Index (copiado diariamente pelo nosso servidor)',
    average: 'Média de 1981 a 2010',
    unit: 'Milhões de km².',
    names: { north: 'Ártico', south: 'Antártida' },
    covered: (d) => `Em ${d}, o gelo marinho cobria`,
    vsAverage: (d, below) => `, ${d} ${below ? 'abaixo' : 'acima'} da média de 1981 a 2010 para essa data`,
    minimum: (y, e, d, rank, n) =>
      `O mínimo de ${y} foi de ${e}, em ${d}: ${rank === 1 ? 'o mais baixo' : `o ${rank}º mais baixo`} dos ${n} anos desde 1979.`,
    record: (y, e) => ` O recorde de baixa é de ${y}, com ${e}.`,
    chartLabel: (n, t, l) =>
      `Extensão do gelo marinho (${n}) ao longo do ano: ${t}, ${l} e a média de 1981 a 2010. Há um resumo acima do gráfico e uma tabela com os mínimos anuais abaixo.`,
    showMinimums: 'Ver o mínimo de cada ano',
    minRegion: (n) => `Mínimos anuais (${n}), com rolagem`,
    minCaption: (n) => `Gelo marinho (${n}): menor extensão diária de cada ano`,
    colYear: 'Ano',
    colLowest: 'Menor extensão (milhões de km²)',
    colDate: 'Data',
    mkm: (v) => `${v}\u00a0${Number(v.replace(',', '.')) < 2 ? 'milhão' : 'milhões'} de\u00a0km²`,
  },
};

const de: ClimateMessages = {
  path: '/de/klimawandel',
  home: 'Startseite',
  crumb: 'Klimawandel',
  metaTitle: 'Klimawandel in Zahlen: CO₂, globale Temperatur und Meereis',
  description:
    'Kohlendioxid am Mauna Loa seit 1958, die globale Temperatur seit 1850 und das Meereis in Arktis und Antarktis seit 1978, nach Daten von NOAA und NSIDC.',
  title: 'Kohlendioxid und ein Planet, der sich erwärmt',
  lede: 'Lange, verlässliche Messreihen zum Klima: Kohlendioxid in der Luft über Hawaii seit 1958, die mittlere Temperatur der Erde seit 1850 und das Meereis an den Polen seit 1978.',
  retry: 'Die Daten konnten nicht geladen werden. Bitte versuchen Sie es in ein paar Minuten erneut.',
  co2Heading: 'Kohlendioxid am Mauna Loa',
  co2Loading: 'Die CO₂-Messreihe der NOAA wird geladen…',
  co2Unavailable: 'Die CO₂-Messreihe ist nicht verfügbar',
  co2Lead: ({ month, year, ppm, change, first, firstYear }) =>
    `Im ${month} ${year} enthielt die Luft am Mauna Loa ${ppm} ppm Kohlendioxid, ${change} ppm mehr als ein Jahr zuvor; zu Beginn der Messungen ${firstYear} waren es ${first} ppm.`,
  vsPre: 'Gegenüber der vorindustriellen Zeit',
  higher: (p) => `${p} höher`,
  preNote: (p) => `etwa ${p} ppm im Jahr 1750`,
  tenYears: 'In zehn Jahren',
  since: (m, y) => `seit ${m} ${y}`,
  perYear: 'Mittlerer Anstieg pro Jahr',
  inDecade: (p, d) => `${p} ppm in den ${d}er-Jahren`,
  against: (p, d) => `gegenüber ${p} ppm in den ${d}er-Jahren`,
  co2ChartLabel: 'Liniendiagramm des monatlichen Kohlendioxids am Mauna Loa seit 1958. Darunter folgt eine Tabelle der Jahreswerte.',
  monthly: 'Monatsmittel (das jährliche Auf und Ab kommt vom Wachsen und Welken der Pflanzen auf der Nordhalbkugel)',
  trend: 'Trend, ohne den Jahresgang',
  ppmUnit: 'Teile pro Million (ppm).',
  byDecade: 'Wie schnell das Kohlendioxid steigt, nach Jahrzehnten',
  decadeRow: (d, partial, y) => `${d}er-Jahre${partial ? ` (bisher ${y === 1 ? '1 Jahr' : `${y} Jahre`})` : ''}`,
  aYear: (p) => `+${p} ppm pro Jahr`,
  showYearly: 'Jahresmittel als Tabelle zeigen',
  yearlyRegion: 'Jahrestabelle CO₂, scrollbar',
  yearlyCaption: 'Jahresmittel des Kohlendioxids am Mauna Loa, nur vollständige Jahre',
  colYear: 'Jahr',
  colAverage: 'Mittel (ppm)',
  colRise: 'Anstieg gegenüber dem Vorjahr (ppm)',
  tempHeading: 'Globale Temperatur',
  tempLoading: 'Die Temperaturmessreihe der NOAA wird geladen…',
  tempUnavailable: 'Die Temperaturmessreihe ist nicht verfügbar',
  warmest: (y, c) => `${y} war das wärmste Jahr in der Messreihe der NOAA, ${c}\u00a0°C über dem Mittel des 20. Jahrhunderts.`,
  decades: (r, e) => ` Die letzten zehn Jahre lagen im Mittel ${r} diesem Mittel, die Jahre 1880 bis 1909 ${e} ihm.`,
  signedC: (c, above) => `${c}\u00a0°C ${above ? 'über' : 'unter'}`,
  tempChartLabel: 'Balkendiagramm der globalen Jahrestemperatur im Vergleich zum Mittel 1901 bis 2000. Darunter folgt eine Tabelle.',
  warmer: 'Wärmer als das Mittel 1901 bis 2000',
  cooler: 'Kühler als dieses Mittel',
  topTen: (y) => `Die zehn wärmsten Jahre: ${y}.`,
  showEvery: 'Alle Jahre als Tabelle zeigen',
  everyRegion: 'Jahrestabelle Temperatur, scrollbar',
  everyCaption: 'Globale Land- und Meerestemperatur im Vergleich zum Mittel 1901 bis 2000',
  colDiff: 'Abweichung vom Mittel 1901 bis 2000',
  iceHeading: 'Meereis',
  iceIntro:
    'Seit Ende 1978 messen Satelliten jeden Tag, wie viel Meeresfläche an beiden Polen von Meereis bedeckt ist. Das arktische Eis ist im September am kleinsten, das antarktische im Februar.',
  moreHeading: 'Weitere Klimadaten',
  more: [
    '[Klimawandel vor Ort](/de/klimawandel-vor-ort): wie stark sich Ihr Wohnort seit 1950 erwärmt hat',
    '[Kohlenstoffkreislauf](/de/kohlenstoffkreislauf): wohin der Kohlenstoff geht',
    '[Globale Temperatur (auf Englisch)](/global-temperature): dieses Jahr bisher, Monat für Monat, und wie schnell sich die Welt erwärmt',
    '[Methan (auf Englisch)](/methane): das zweitwichtigste Treibhausgas und wie schnell es zunimmt',
    '[Ozonloch (auf Englisch)](/ozone-layer): seine Größe in jedem Jahr seit 1979',
    '[El Niño und La Niña (auf Englisch)](/el-nino): der Zustand des Pazifiks jetzt',
    '[Korallenbleiche (auf Englisch)](/coral-bleaching): Hitzestress der Ozeane an den Riffen',
    '[Karte zum Meeresspiegelanstieg (auf Englisch)](/sea-level-rise-map): was ein höheres Meer überfluten würde',
  ],
  readHeading: 'So lesen Sie die Daten',
  read: [
    [
      'Warum der Mauna Loa',
      'Das Observatorium liegt hoch auf einem Vulkan auf Hawaii, fern von Städten und Wäldern, und misst deshalb gut durchmischte Luft, die für einen großen Teil der Erde steht. Seine Messreihe, 1958 von Charles David Keeling begonnen, ist die längste ununterbrochene direkte Messung von Kohlendioxid.',
    ],
    [
      'Warum das jährliche Auf und Ab',
      'In jedem Frühling und Sommer der Nordhalbkugel nehmen Pflanzen Kohlendioxid auf, im Herbst und Winter geben sie es wieder ab. Der Vergleich mit demselben Monat des Vorjahres hebt diesen Kreislauf auf.',
    ],
    [
      'Was „über dem Mittel“ heißt',
      'Die NOAA gibt jedes Jahr als Abweichung vom Mittel 1901 bis 2000 an. Andere Einrichtungen nehmen andere Bezugszeiträume, etwa 1850 bis 1900; ihre Zahlen unterscheiden sich deshalb um einen festen Betrag, auch wenn sie bei der Erwärmung übereinstimmen.',
    ],
    [
      'Was „Ausdehnung“ beim Meereis heißt',
      'Die gesamte Meeresfläche, auf der mindestens 15 % der Oberfläche mit Eis bedeckt sind. Über die Dicke des Eises sagt sie nichts. Das arktische Eis ist seit 1979 deutlich geschrumpft; das antarktische hat sich bis 2016 wenig verändert und ist seitdem meist niedrig.',
    ],
    [
      'Warum einzelne Jahre schwanken',
      'Natürliche Schwankungen wie El Niño und La Niña und große Vulkanausbrüche treiben einzelne Jahre nach oben oder unten. Der langfristige Anstieg zeigt sich deutlich über Jahrzehnte.',
    ],
  ],
  dataLabel: 'Daten:',
  newTab: '(öffnet in einem neuen Tab)',
  sources: [
    'NOAA Global Monitoring Laboratory, Mauna Loa CO2',
    ' (Dr. Xin Lan, NOAA/GML, und Dr. Ralph Keeling, Scripps Institution of Oceanography); ',
    'NOAA NCEI Climate at a Glance',
    'NSIDC Sea Ice Index, Version 4',
    ' (Fetterer und andere, National Snow and Ice Data Center). ',
    'Die Dateien der NOAA werden direkt in Ihrem Browser gelesen; die Meereisdaten kopiert unser Server einmal am Tag, weil sich die Dateien des NSIDC nicht im Browser lesen lassen. Neuere Werte sind vorläufig und können korrigiert werden.',
  ],
  and: '; außerdem ',
  ice: {
    loading: 'Meereisdaten werden geladen…',
    unavailable: 'Die Meereisdaten sind nicht verfügbar',
    source: 'NSIDC Sea Ice Index (täglich von unserem Server kopiert)',
    average: 'Mittel 1981 bis 2010',
    unit: 'Millionen km².',
    names: { north: 'Arktis', south: 'Antarktis' },
    covered: (d) => `Am ${d} bedeckte das Meereis`,
    vsAverage: (d, below) => `, ${d} ${below ? 'unter' : 'über'} dem Mittel 1981 bis 2010 für dieses Datum`,
    minimum: (y, e, d, rank, n) =>
      `Das Minimum ${y} lag bei ${e} am ${d}: ${rank === 1 ? `der niedrigste Wert der ${n} Jahre seit 1979` : `Platz ${rank} unter den niedrigsten Werten der ${n} Jahre seit 1979`}.`,
    record: (y, e) => ` Der Rekordtiefstand stammt von ${y}, mit ${e}.`,
    chartLabel: (n, t, l) =>
      `Meereisausdehnung (${n}) im Jahresverlauf: ${t}, ${l} und das Mittel 1981 bis 2010. Eine Zusammenfassung steht über dem Diagramm, die Jahresminima in einer Tabelle darunter.`,
    showMinimums: 'Das Minimum jedes Jahres zeigen',
    minRegion: (n) => `Jahresminima (${n}), scrollbar`,
    minCaption: (n) => `Meereis (${n}): niedrigste tägliche Ausdehnung jedes Jahres`,
    colYear: 'Jahr',
    colLowest: 'Niedrigste Ausdehnung (Millionen km²)',
    colDate: 'Datum',
    mkm: (v) => `${v}\u00a0Millionen\u00a0km²`,
  },
};

const fr: ClimateMessages = {
  path: '/fr/changement-climatique',
  home: 'Accueil',
  crumb: 'Changement climatique',
  metaTitle: 'Changement climatique : CO₂, température mondiale, banquise',
  description:
    'Le dioxyde de carbone au Mauna Loa depuis 1958, la température mondiale depuis 1850 et la banquise arctique et antarctique depuis 1978, d’après la NOAA et le NSIDC.',
  title: 'Le dioxyde de carbone et une planète qui se réchauffe',
  lede: 'Des mesures longues et fiables du climat : le dioxyde de carbone dans l’air d’Hawaï depuis 1958, la température moyenne de la Terre depuis 1850 et la banquise des deux pôles depuis 1978.',
  retry: 'Les données n’ont pas pu être chargées. Réessayez dans quelques minutes.',
  co2Heading: 'Le dioxyde de carbone au Mauna Loa',
  co2Loading: 'Chargement des mesures de CO₂ de la NOAA…',
  co2Unavailable: 'Les mesures de CO₂ ne sont pas disponibles',
  co2Lead: ({ month, year, ppm, change, first, firstYear }) =>
    `En ${month} ${year}, l’air du Mauna Loa contenait ${ppm} ppm de dioxyde de carbone, ${change} ppm de plus qu’un an plus tôt, contre ${first} ppm au début des mesures en ${firstYear}.`,
  vsPre: 'Par rapport à l’ère préindustrielle',
  higher: (p) => `${p} de plus`,
  preNote: (p) => `environ ${p} ppm en 1750`,
  tenYears: 'En dix ans',
  since: (m, y) => `depuis ${m} ${y}`,
  perYear: 'Hausse moyenne par an',
  inDecade: (p, d) => `${p} ppm dans les années ${d}`,
  against: (p, d) => `contre ${p} ppm dans les années ${d}`,
  co2ChartLabel: 'Courbe du dioxyde de carbone mensuel au Mauna Loa depuis 1958. Un tableau des valeurs annuelles suit.',
  monthly: 'Moyenne mensuelle (l’ondulation annuelle vient des plantes qui poussent puis dépérissent dans l’hémisphère Nord)',
  trend: 'Tendance, sans le cycle saisonnier',
  ppmUnit: 'Parties par million (ppm).',
  byDecade: 'À quelle vitesse le dioxyde de carbone augmente, par décennie',
  decadeRow: (d, partial, y) => `Années ${d}${partial ? ` (${y === 1 ? '1 an' : `${y} ans`} pour l’instant)` : ''}`,
  aYear: (p) => `+${p} ppm par an`,
  showYearly: 'Afficher les moyennes annuelles dans un tableau',
  yearlyRegion: 'Tableau annuel du CO₂, défilant',
  yearlyCaption: 'Dioxyde de carbone moyen annuel au Mauna Loa, années complètes seulement',
  colYear: 'Année',
  colAverage: 'Moyenne (ppm)',
  colRise: 'Hausse par rapport à l’année précédente (ppm)',
  tempHeading: 'Température mondiale',
  tempLoading: 'Chargement des mesures de température de la NOAA…',
  tempUnavailable: 'Les mesures de température ne sont pas disponibles',
  warmest: (y, c) => `${y} a été l’année la plus chaude des relevés de la NOAA, ${c}\u00a0°C au-dessus de la moyenne du XXᵉ siècle.`,
  decades: (r, e) => ` Les dix dernières années se situent en moyenne ${r} de cette moyenne ; les années 1880 à 1909, ${e}.`,
  signedC: (c, above) => `${c}\u00a0°C ${above ? 'au-dessus' : 'en dessous'}`,
  tempChartLabel: 'Diagramme en barres de la température mondiale de chaque année par rapport à la moyenne 1901-2000. Un tableau suit.',
  warmer: 'Plus chaud que la moyenne 1901-2000',
  cooler: 'Plus froid que cette moyenne',
  topTen: (y) => `Les dix années les plus chaudes : ${y}.`,
  showEvery: 'Afficher toutes les années dans un tableau',
  everyRegion: 'Tableau annuel des températures, défilant',
  everyCaption: 'Température mondiale des terres et des océans par rapport à la moyenne 1901-2000',
  colDiff: 'Écart à la moyenne 1901-2000',
  iceHeading: 'Banquise',
  iceIntro:
    'Depuis la fin de 1978, des satellites mesurent chaque jour la surface d’océan couverte de glace de mer aux deux pôles. La banquise arctique est à son minimum en septembre, l’antarctique en février.',
  moreHeading: 'Autres données sur le climat',
  more: [
    '[Climat local](/fr/climat-local) : de combien votre ville s’est réchauffée depuis 1950',
    '[Cycle du carbone](/fr/cycle-du-carbone) : où va le carbone',
    '[Température mondiale (en anglais)](/global-temperature) : l’année en cours, mois par mois, et la vitesse du réchauffement',
    '[Méthane (en anglais)](/methane) : le deuxième gaz à effet de serre et la vitesse de sa hausse',
    '[Trou dans la couche d’ozone (en anglais)](/ozone-layer) : sa taille chaque année depuis 1979',
    '[El Niño et La Niña (en anglais)](/el-nino) : l’état du Pacifique aujourd’hui',
    '[Blanchissement des coraux (en anglais)](/coral-bleaching) : le stress thermique des océans sur les récifs',
    '[Carte de la montée des eaux (en anglais)](/sea-level-rise-map) : ce qu’une mer plus haute recouvrirait',
  ],
  readHeading: 'Comment lire ces données',
  read: [
    [
      'Pourquoi le Mauna Loa',
      'L’observatoire est perché sur un volcan d’Hawaï, loin des villes et des forêts : il mesure un air bien mélangé, représentatif d’une grande partie du globe. Sa série, lancée par Charles David Keeling en 1958, est la plus longue mesure directe et continue du dioxyde de carbone.',
    ],
    [
      'Pourquoi une ondulation annuelle',
      'Chaque printemps et chaque été de l’hémisphère Nord, les plantes absorbent du dioxyde de carbone ; en automne et en hiver, elles le relâchent. Comparer avec le même mois de l’année précédente efface ce cycle.',
    ],
    [
      'Ce que veut dire « au-dessus de la moyenne »',
      'La NOAA exprime chaque année comme un écart à la moyenne 1901-2000. D’autres organismes utilisent d’autres périodes de référence, comme 1850-1900 : leurs chiffres diffèrent donc d’une valeur fixe même quand ils s’accordent sur le réchauffement.',
    ],
    [
      'Ce que veut dire l’« étendue » de la banquise',
      'La surface totale d’océan dont au moins 15 % est couvert de glace. Elle ne dit rien de l’épaisseur de la glace. La banquise arctique a nettement reculé depuis 1979 ; l’antarctique a peu changé jusqu’en 2016 et reste le plus souvent basse depuis.',
    ],
    [
      'Pourquoi les années varient',
      'Les oscillations naturelles comme El Niño et La Niña et les grandes éruptions volcaniques font monter ou baisser certaines années. La hausse de long terme se voit nettement sur plusieurs décennies.',
    ],
  ],
  dataLabel: 'Données :',
  newTab: '(ouvre dans un nouvel onglet)',
  sources: [
    'NOAA Global Monitoring Laboratory, Mauna Loa CO2',
    ' (Dr Xin Lan, NOAA/GML, et Dr Ralph Keeling, Scripps Institution of Oceanography) ; ',
    'NOAA NCEI Climate at a Glance',
    'NSIDC Sea Ice Index, version 4',
    ' (Fetterer et al., National Snow and Ice Data Center). ',
    'Les fichiers de la NOAA sont lus directement dans votre navigateur ; les données de banquise sont copiées une fois par jour par notre serveur, car les fichiers du NSIDC ne peuvent pas être lus depuis un navigateur. Les valeurs récentes sont provisoires et peuvent être révisées.',
  ],
  and: ' ; et ',
  ice: {
    loading: 'Chargement des données de banquise…',
    unavailable: 'Les données de banquise ne sont pas disponibles',
    source: 'NSIDC Sea Ice Index (copié chaque jour par notre serveur)',
    average: 'Moyenne 1981-2010',
    unit: 'Millions de km².',
    names: { north: 'Arctique', south: 'Antarctique' },
    covered: (d) => `Le ${d}, la banquise couvrait`,
    vsAverage: (d, below) => `, ${d} ${below ? 'de moins' : 'de plus'} que la moyenne 1981-2010 pour cette date`,
    minimum: (y, e, d, rank, n) =>
      `Le minimum de ${y} a été de ${e}, le ${d} : ${rank === 1 ? 'le plus bas' : `le ${rank}ᵉ plus bas`} des ${n} années depuis 1979.`,
    record: (y, e) => ` Le record de faiblesse date de ${y}, avec ${e}.`,
    chartLabel: (n, t, l) =>
      `Étendue de la banquise (${n}) au fil de l’année : ${t}, ${l} et la moyenne 1981-2010. Un résumé figure au-dessus du graphique et les minimums annuels dans un tableau en dessous.`,
    showMinimums: 'Afficher le minimum de chaque année',
    minRegion: (n) => `Minimums annuels (${n}), défilant`,
    minCaption: (n) => `Banquise (${n}) : étendue journalière la plus basse de chaque année`,
    colYear: 'Année',
    colLowest: 'Étendue la plus basse (millions de km²)',
    colDate: 'Date',
    mkm: (v) => `${v}\u00a0${Number(v.replace(',', '.')) < 2 ? 'million' : 'millions'} de\u00a0km²`,
  },
};

export const CLIMATE_MESSAGES: Record<Locale, ClimateMessages> = { en, es, pt, de, fr };
