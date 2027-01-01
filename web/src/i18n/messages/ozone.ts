/** The ozone hole, year by year (/ozone-layer and twins), from NASA Ozone Watch. */
import type { Locale } from '../locales';
import { faqFor, type Faq } from '../../lib/faqs';
import { ordinal } from '../../lib/climateRecords';

export interface OzoneMessages {
  path: string;
  metaTitle: string;
  description: string;
  home: string;
  climateCrumb: string;
  crumb: string;
  title: string;
  lede: string;
  loading: string;
  unavailable: string;
  latestLabel: (year: number) => string;
  mkm2: (area: string) => string;
  ofNorthAmerica: (pct: string) => string;
  biggest: string;
  millionKm2: string;
  averages: string;
  vs: (a: string, b: string) => string;
  span: (from: number, to: number) => string;
  rankHeading: (year: number, rank: number, of: number) => string;
  smallest: string;
  fewSmaller: (n: number) => string;
  lowest: (du: string, rank: number, low: string, lowYear: number) => string;
  bigNote: string;
  chartHeading: string;
  chartNote: string;
  chartLabel: (first: number, last: number, peakYear: number, peakArea: string) => string;
  bar: (year: number, area: string, du: string) => string;
  showTable: string;
  tableRegion: string;
  caption: string;
  cols: { year: string; area: string; rank: string; low: string };
  rankCell: (rank: number) => string;
  whatHeading: string;
  what1: string;
  what2: string;
  uvBefore: string;
  uvLink: string;
  uvAfter: string;
  credit: string;
  faqHeading: string;
  faq: Faq[];
}

const en: OzoneMessages = {
  path: '/ozone-layer',
  metaTitle: 'The ozone hole, year by year',
  description:
    'How big the Antarctic ozone hole has been each year since 1979 from NASA satellites, the record years, and why the ozone layer is slowly recovering.',
  home: 'Home',
  climateCrumb: 'Climate',
  crumb: 'Ozone layer',
  title: 'The ozone hole, year by year',
  lede: 'How big the ozone hole over Antarctica has been every spring since 1979, from NASA satellite measurements, and why it is slowly healing.',
  loading: 'Loading ozone records…',
  unavailable: 'Ozone records are unavailable',
  latestLabel: (y) => `${y} ozone hole, average size`,
  mkm2: (a) => `${a} million km²`,
  ofNorthAmerica: (p) => `${p} of the area of North America`,
  biggest: 'Biggest on record',
  millionKm2: 'million km²',
  averages: 'Average, last 10 years vs 1995–2010',
  vs: (a, b) => `${a} vs ${b}`,
  span: (f, t) => `million km², ${f}–${t}`,
  rankHeading: (y, r, of) => `${y}: the ${ordinal(r)} largest ozone hole in ${of} years of records`,
  smallest: 'No year since 1992, when the hole reached its modern size, has had a smaller one. ',
  fewSmaller: (n) =>
    `Since 1992, when the hole reached its modern size, only ${n} ${n === 1 ? 'year has' : 'years have'} had a smaller one. `,
  lowest: (du, r, low, ly) =>
    `The lowest ozone measured over Antarctica that season was ${du} Dobson units, the ${ordinal(r)} lowest on record (the lowest of all was ${low} in ${ly}; about 220 is where scientists start calling it a hole).`,
  bigNote:
    ' A large hole is not by itself a sign the recovery has stalled: a cold, steady polar vortex makes a big hole even as the chemicals that cause it decline.',
  chartHeading: 'Size each year',
  chartNote: 'Average area from 7 September to 13 October, when the hole is largest. No data for 1995.',
  chartLabel: (f, l, py, pa) =>
    `Bar chart of ozone hole size from ${f} to ${l}: it grew fast through the 1980s, peaked around ${py} at ${pa} million square kilometres, and has been smaller on average since.`,
  bar: (y, a, du) => `${y}: ${a} million km², lowest ozone ${du} DU`,
  showTable: 'Show every year as a table',
  tableRegion: 'Ozone hole every year, scrollable',
  caption: 'Antarctic ozone hole each year: average area and lowest ozone, with ranks',
  cols: { year: 'Year', area: 'Area (million km²)', rank: 'Size rank', low: 'Lowest ozone (DU)' },
  rankCell: (r) => `${ordinal(r)} largest`,
  whatHeading: 'What the ozone hole is',
  what1:
    'The ozone layer, 15 to 35 km up, absorbs most of the Sun’s harmful ultraviolet light. Every southern spring (September to November), chlorine and bromine from old refrigerants and sprays destroy ozone over Antarctica, thinning it into a “hole”. The 1987 Montreal Protocol phased those chemicals out, and the hole has been shrinking slowly since about 2000.',
  what2:
    'Weather in the stratosphere makes it vary a lot from year to year: 2019 was unusually small because a sudden warming high above Antarctica stopped ozone loss early. The latest United Nations assessment (2022) expects the Antarctic ozone layer to recover to 1980 levels around 2066.',
  uvBefore: 'The hole is mainly over Antarctica, but ozone also matters for everyday sunburn risk: see the ',
  uvLink: 'UV index',
  uvAfter: ' for your place.',
  credit: 'Source: NASA Ozone Watch (TOMS, OMI and OMPS satellite data, gaps filled from NASA GMAO reanalysis).',
  faqHeading: 'Questions people ask',
  faq: faqFor('/ozone-layer'),
};

const es: OzoneMessages = {
  path: '/es/capa-de-ozono',
  metaTitle: 'Agujero de la capa de ozono: su tamaño año a año',
  description:
    'Lo grande que ha sido el agujero de ozono de la Antártida cada año desde 1979 según los satélites de la NASA, los años récord y por qué la capa de ozono se recupera.',
  home: 'Inicio',
  climateCrumb: 'Clima',
  crumb: 'Capa de ozono',
  title: 'El agujero de ozono, año a año',
  lede: 'Lo grande que ha sido el agujero de ozono sobre la Antártida cada primavera austral desde 1979, según las mediciones de los satélites de la NASA, y por qué se está cerrando poco a poco.',
  loading: 'Cargando los registros de ozono…',
  unavailable: 'Los registros de ozono no están disponibles',
  latestLabel: (y) => `Agujero de ozono de ${y}, tamaño medio`,
  mkm2: (a) => `${a} millones de km²`,
  ofNorthAmerica: (p) => `El ${p} de la superficie de América del Norte`,
  biggest: 'El mayor registrado',
  millionKm2: 'millones de km²',
  averages: 'Media de los últimos 10 años frente a 1995–2010',
  vs: (a, b) => `${a} frente a ${b}`,
  span: (f, t) => `millones de km², ${f}–${t}`,
  rankHeading: (y, r, of) =>
    r === 1
      ? `${y}: el mayor agujero de ozono en ${of} años de registros`
      : `${y}: el ${r}.º mayor agujero de ozono en ${of} años de registros`,
  smallest: 'Ningún año desde 1992, cuando el agujero alcanzó su tamaño actual, ha tenido uno más pequeño. ',
  fewSmaller: (n) =>
    `Desde 1992, cuando el agujero alcanzó su tamaño actual, solo ${n === 1 ? 'un año ha tenido' : `${n} años han tenido`} uno más pequeño. `,
  lowest: (du, r, low, ly) =>
    `El ozono más bajo medido sobre la Antártida esa temporada fue de ${du} unidades Dobson, ${r === 1 ? 'el más bajo' : `el ${r}.º más bajo`} registrado (el mínimo absoluto fue ${low} en ${ly}; hacia 220 es donde los científicos empiezan a hablar de agujero).`,
  bigNote:
    ' Un agujero grande no significa por sí solo que la recuperación se haya estancado: un vórtice polar frío y estable produce un agujero grande aunque las sustancias que lo causan estén disminuyendo.',
  chartHeading: 'Tamaño de cada año',
  chartNote: 'Superficie media del 7 de septiembre al 13 de octubre, cuando el agujero es mayor. No hay datos de 1995.',
  chartLabel: (f, l, py, pa) =>
    `Gráfico de barras del tamaño del agujero de ozono de ${f} a ${l}: creció rápido en los años ochenta, tocó techo hacia ${py} con ${pa} millones de kilómetros cuadrados y desde entonces ha sido menor de media.`,
  bar: (y, a, du) => `${y}: ${a} millones de km², ozono mínimo ${du} UD`,
  showTable: 'Ver todos los años en una tabla',
  tableRegion: 'El agujero de ozono cada año, con desplazamiento',
  caption: 'Agujero de ozono antártico cada año: superficie media y ozono mínimo, con su puesto',
  cols: { year: 'Año', area: 'Superficie (millones de km²)', rank: 'Puesto por tamaño', low: 'Ozono mínimo (UD)' },
  rankCell: (r) => (r === 1 ? 'el mayor' : `${r}.º mayor`),
  whatHeading: 'Qué es el agujero de ozono',
  what1:
    'La capa de ozono, entre 15 y 35 km de altura, absorbe la mayor parte de la luz ultravioleta dañina del Sol. Cada primavera austral (de septiembre a noviembre), el cloro y el bromo de antiguos refrigerantes y aerosoles destruyen el ozono sobre la Antártida y lo adelgazan hasta formar un «agujero». El Protocolo de Montreal de 1987 eliminó esas sustancias, y el agujero se reduce lentamente desde alrededor de 2000.',
  what2:
    'El tiempo en la estratosfera hace que varíe mucho de un año a otro: 2019 fue especialmente pequeño porque un calentamiento repentino muy por encima de la Antártida frenó pronto la pérdida de ozono. La última evaluación de las Naciones Unidas (2022) prevé que la capa de ozono antártica vuelva a los niveles de 1980 hacia 2066.',
  uvBefore:
    'El agujero está sobre todo sobre la Antártida, pero el ozono también influye en el riesgo diario de quemaduras solares: consulta el ',
  uvLink: 'índice UV (en inglés)',
  uvAfter: ' de tu lugar.',
  credit: 'Fuente: NASA Ozone Watch (datos de los satélites TOMS, OMI y OMPS; huecos completados con el reanálisis GMAO de la NASA).',
  faqHeading: 'Preguntas frecuentes',
  faq: [
    {
      q: '¿Se está cerrando el agujero de ozono?',
      a: 'Sí, poco a poco. Desde que el Protocolo de Montreal de 1987 prohibió los CFC, las sustancias que destruyen el ozono han ido disminuyendo en la atmósfera. Los científicos prevén que la capa de ozono antártica vuelva a los niveles de 1980 hacia 2066.',
    },
    {
      q: '¿Por qué el agujero de ozono está sobre la Antártida?',
      a: 'El frío extremo forma allí nubes estratosféricas polares, donde el cloro de los CFC se transforma en una forma que destruye el ozono cuando vuelve la luz del Sol en primavera (de septiembre a noviembre).',
    },
    {
      q: '¿Cómo se mide el tamaño del agujero de ozono?',
      a: 'Como la superficie donde el ozono total por encima baja de 220 unidades Dobson, en promedio del 7 de septiembre al 13 de octubre, cuando el agujero es mayor. La NASA lo calcula con mediciones de satélite; la tabla de arriba da cada año desde 1979 con su puesto.',
    },
  ],
};

const pt: OzoneMessages = {
  path: '/pt/camada-de-ozonio',
  metaTitle: 'Buraco na camada de ozônio: o tamanho ano a ano',
  description:
    'O tamanho do buraco de ozônio da Antártida a cada ano desde 1979, pelos satélites da NASA, os anos recordes e por que a camada de ozônio está se recuperando.',
  home: 'Início',
  climateCrumb: 'Clima',
  crumb: 'Camada de ozônio',
  title: 'O buraco na camada de ozônio, ano a ano',
  lede: 'O tamanho do buraco de ozônio sobre a Antártida a cada primavera do hemisfério sul desde 1979, pelas medições dos satélites da NASA, e por que ele está se fechando aos poucos.',
  loading: 'Carregando os registros de ozônio…',
  unavailable: 'Os registros de ozônio não estão disponíveis',
  latestLabel: (y) => `Buraco de ozônio de ${y}, tamanho médio`,
  mkm2: (a) => `${a} milhões de km²`,
  ofNorthAmerica: (p) => `${p} da área da América do Norte`,
  biggest: 'O maior já registrado',
  millionKm2: 'milhões de km²',
  averages: 'Média dos últimos 10 anos e de 1995–2010',
  vs: (a, b) => `${a} contra ${b}`,
  span: (f, t) => `milhões de km², ${f}–${t}`,
  rankHeading: (y, r, of) =>
    r === 1
      ? `${y}: o maior buraco de ozônio em ${of} anos de registros`
      : `${y}: o ${r}º maior buraco de ozônio em ${of} anos de registros`,
  smallest: 'Nenhum ano desde 1992, quando o buraco chegou ao tamanho atual, teve um menor. ',
  fewSmaller: (n) => `Desde 1992, quando o buraco chegou ao tamanho atual, só ${n === 1 ? 'um ano teve' : `${n} anos tiveram`} um menor. `,
  lowest: (du, r, low, ly) =>
    `O ozônio mais baixo medido sobre a Antártida naquela temporada foi de ${du} unidades Dobson, ${r === 1 ? 'o mais baixo' : `o ${r}º mais baixo`} já registrado (o mínimo de todos foi ${low} em ${ly}; por volta de 220 é onde os cientistas começam a falar em buraco).`,
  bigNote:
    ' Um buraco grande não é, por si só, sinal de que a recuperação parou: um vórtice polar frio e estável produz um buraco grande mesmo com a redução das substâncias que o causam.',
  chartHeading: 'Tamanho a cada ano',
  chartNote: 'Área média de 7 de setembro a 13 de outubro, quando o buraco é maior. Sem dados para 1995.',
  chartLabel: (f, l, py, pa) =>
    `Gráfico de barras do tamanho do buraco de ozônio de ${f} a ${l}: cresceu rápido nos anos 1980, chegou ao máximo por volta de ${py} com ${pa} milhões de quilômetros quadrados e desde então tem sido menor, em média.`,
  bar: (y, a, du) => `${y}: ${a} milhões de km², ozônio mínimo ${du} UD`,
  showTable: 'Mostrar todos os anos numa tabela',
  tableRegion: 'Buraco de ozônio a cada ano, com rolagem',
  caption: 'Buraco de ozônio da Antártida a cada ano: área média e ozônio mínimo, com a posição',
  cols: { year: 'Ano', area: 'Área (milhões de km²)', rank: 'Posição por tamanho', low: 'Ozônio mínimo (UD)' },
  rankCell: (r) => (r === 1 ? 'o maior' : `${r}º maior`),
  whatHeading: 'O que é o buraco na camada de ozônio',
  what1:
    'A camada de ozônio, entre 15 e 35 km de altura, absorve a maior parte da luz ultravioleta nociva do Sol. Toda primavera do hemisfério sul (de setembro a novembro), o cloro e o bromo de antigos gases de geladeira e aerossóis destroem o ozônio sobre a Antártida e afinam a camada até formar um “buraco”. O Protocolo de Montreal, de 1987, eliminou essas substâncias, e o buraco vem diminuindo devagar desde por volta de 2000.',
  what2:
    'O tempo na estratosfera faz o buraco variar muito de um ano para outro: 2019 foi bem pequeno porque um aquecimento repentino muito acima da Antártida interrompeu cedo a perda de ozônio. A avaliação mais recente das Nações Unidas (2022) prevê que a camada de ozônio da Antártida volte aos níveis de 1980 por volta de 2066.',
  uvBefore: 'O buraco fica principalmente sobre a Antártida, mas o ozônio também importa para o risco diário de queimadura de sol: veja o ',
  uvLink: 'índice UV (em inglês)',
  uvAfter: ' do seu lugar.',
  credit: 'Fonte: NASA Ozone Watch (dados dos satélites TOMS, OMI e OMPS; lacunas preenchidas com a reanálise GMAO da NASA).',
  faqHeading: 'Perguntas frequentes',
  faq: [
    {
      q: 'O buraco na camada de ozônio está se fechando?',
      a: 'Sim, devagar. Desde que o Protocolo de Montreal, de 1987, proibiu os CFCs, as substâncias que destroem o ozônio vêm diminuindo no ar. Os cientistas esperam que a camada de ozônio da Antártida volte aos níveis de 1980 por volta de 2066.',
    },
    {
      q: 'Por que o buraco de ozônio fica sobre a Antártida?',
      a: 'O frio extremo forma ali nuvens estratosféricas polares, onde o cloro dos CFCs se transforma numa forma que destrói o ozônio quando a luz do Sol volta na primavera (de setembro a novembro).',
    },
    {
      q: 'Como se mede o tamanho do buraco de ozônio?',
      a: 'Como a área onde o ozônio total acima cai abaixo de 220 unidades Dobson, na média de 7 de setembro a 13 de outubro, quando o buraco é maior. A NASA calcula isso com medições de satélite; a tabela acima mostra cada ano desde 1979 com a sua posição.',
    },
  ],
};

const de: OzoneMessages = {
  path: '/de/ozonloch',
  metaTitle: 'Ozonloch: Größe jedes Jahr seit 1979',
  description:
    'Wie groß das Ozonloch über der Antarktis seit 1979 jedes Jahr war, nach NASA-Satelliten, die Rekordjahre und warum sich die Ozonschicht langsam erholt.',
  home: 'Startseite',
  climateCrumb: 'Klima',
  crumb: 'Ozonschicht',
  title: 'Das Ozonloch, Jahr für Jahr',
  lede: 'Wie groß das Ozonloch über der Antarktis seit 1979 in jedem Südfrühling war, nach Satellitenmessungen der NASA, und warum es sich langsam schließt.',
  loading: 'Ozondaten werden geladen…',
  unavailable: 'Die Ozondaten sind nicht verfügbar',
  latestLabel: (y) => `Ozonloch ${y}, mittlere Größe`,
  mkm2: (a) => `${a} Mio. km²`,
  ofNorthAmerica: (p) => `${p} der Fläche Nordamerikas`,
  biggest: 'Größtes seit Messbeginn',
  millionKm2: 'Mio. km²',
  averages: 'Mittel der letzten 10 Jahre gegenüber 1995–2010',
  vs: (a, b) => `${a} gegenüber ${b}`,
  span: (f, t) => `Mio. km², ${f}–${t}`,
  rankHeading: (y, r, of) =>
    r === 1 ? `${y}: das größte Ozonloch in ${of} Jahren Messungen` : `${y}: das ${r}.-größte Ozonloch in ${of} Jahren Messungen`,
  smallest: 'Seit 1992, als das Loch seine heutige Größe erreichte, gab es kein kleineres. ',
  fewSmaller: (n) =>
    `Seit 1992, als das Loch seine heutige Größe erreichte, ${n === 1 ? 'war es nur in einem Jahr' : `war es nur in ${n} Jahren`} kleiner. `,
  lowest: (du, r, low, ly) =>
    `Der niedrigste Ozonwert über der Antarktis lag in dieser Saison bei ${du} Dobson-Einheiten, ${r === 1 ? 'dem niedrigsten Wert' : `dem ${r}.-niedrigsten Wert`} seit Messbeginn (der niedrigste überhaupt war ${low} im Jahr ${ly}; ab etwa 220 sprechen Fachleute von einem Loch).`,
  bigNote:
    ' Ein großes Loch heißt für sich genommen nicht, dass die Erholung stockt: Ein kalter, stabiler Polarwirbel erzeugt ein großes Loch, auch wenn die verursachenden Stoffe abnehmen.',
  chartHeading: 'Größe in jedem Jahr',
  chartNote: 'Mittlere Fläche vom 7. September bis 13. Oktober, wenn das Loch am größten ist. Für 1995 gibt es keine Daten.',
  chartLabel: (f, l, py, pa) =>
    `Balkendiagramm der Größe des Ozonlochs von ${f} bis ${l}: Es wuchs in den 1980er-Jahren schnell, erreichte um ${py} mit ${pa} Millionen Quadratkilometern seinen Höchstwert und ist seitdem im Mittel kleiner.`,
  bar: (y, a, du) => `${y}: ${a} Mio. km², niedrigster Ozonwert ${du} DU`,
  showTable: 'Alle Jahre als Tabelle zeigen',
  tableRegion: 'Das Ozonloch in jedem Jahr, scrollbar',
  caption: 'Ozonloch über der Antarktis in jedem Jahr: mittlere Fläche und niedrigster Ozonwert, mit Rang',
  cols: { year: 'Jahr', area: 'Fläche (Mio. km²)', rank: 'Rang nach Größe', low: 'Niedrigster Ozonwert (DU)' },
  rankCell: (r) => `${r}.`,
  whatHeading: 'Was das Ozonloch ist',
  what1:
    'Die Ozonschicht in 15 bis 35 km Höhe schluckt den größten Teil des schädlichen UV-Lichts der Sonne. In jedem Südfrühling (September bis November) zerstören Chlor und Brom aus alten Kältemitteln und Sprays das Ozon über der Antarktis und dünnen die Schicht zu einem „Loch“ aus. Das Montrealer Protokoll von 1987 hat diese Stoffe verboten, und seit etwa 2000 schrumpft das Loch langsam.',
  what2:
    'Das Wetter in der Stratosphäre lässt die Größe von Jahr zu Jahr stark schwanken: 2019 war ungewöhnlich klein, weil eine plötzliche Erwärmung hoch über der Antarktis den Ozonabbau früh stoppte. Die jüngste Bewertung der Vereinten Nationen (2022) erwartet, dass die Ozonschicht über der Antarktis um 2066 wieder das Niveau von 1980 erreicht.',
  uvBefore: 'Das Loch liegt vor allem über der Antarktis, doch Ozon spielt auch für das tägliche Sonnenbrandrisiko eine Rolle: siehe ',
  uvLink: 'UV-Index (auf Englisch)',
  uvAfter: ' für Ihren Ort.',
  credit: 'Quelle: NASA Ozone Watch (Satellitendaten von TOMS, OMI und OMPS, Lücken aus der GMAO-Reanalyse der NASA gefüllt).',
  faqHeading: 'Häufige Fragen',
  faq: [
    {
      q: 'Schließt sich das Ozonloch?',
      a: 'Ja, langsam. Seit das Montrealer Protokoll von 1987 FCKW verboten hat, nehmen die ozonzerstörenden Stoffe in der Luft ab. Fachleute erwarten, dass die Ozonschicht über der Antarktis um 2066 wieder das Niveau von 1980 erreicht.',
    },
    {
      q: 'Warum ist das Ozonloch über der Antarktis?',
      a: 'Die extreme Kälte dort bildet polare Stratosphärenwolken, in denen Chlor aus FCKW in eine Form umgewandelt wird, die Ozon zerstört, sobald im Frühling (September bis November) die Sonne zurückkehrt.',
    },
    {
      q: 'Wie wird die Größe des Ozonlochs gemessen?',
      a: 'Als die Fläche, in der die gesamte Ozonmenge darüber unter 220 Dobson-Einheiten fällt, gemittelt vom 7. September bis 13. Oktober, wenn das Loch am größten ist. Die NASA berechnet sie aus Satellitenmessungen; die Tabelle oben nennt jedes Jahr seit 1979 mit seinem Rang.',
    },
  ],
};

const fr: OzoneMessages = {
  path: '/fr/couche-d-ozone',
  metaTitle: 'Trou dans la couche d’ozone : sa taille année par année',
  description:
    'La taille du trou d’ozone antarctique chaque année depuis 1979 d’après les satellites de la NASA, les années record et pourquoi la couche d’ozone se reconstitue.',
  home: 'Accueil',
  climateCrumb: 'Climat',
  crumb: 'Couche d’ozone',
  title: 'Le trou d’ozone, année par année',
  lede: 'La taille du trou d’ozone au-dessus de l’Antarctique à chaque printemps austral depuis 1979, d’après les mesures satellite de la NASA, et pourquoi il se résorbe lentement.',
  loading: 'Chargement des mesures d’ozone…',
  unavailable: 'Les mesures d’ozone ne sont pas disponibles',
  latestLabel: (y) => `Trou d’ozone de ${y}, taille moyenne`,
  mkm2: (a) => `${a} millions de km²`,
  ofNorthAmerica: (p) => `${p} de la superficie de l’Amérique du Nord`,
  biggest: 'Le plus grand jamais mesuré',
  millionKm2: 'millions de km²',
  averages: 'Moyenne des 10 dernières années et de 1995–2010',
  vs: (a, b) => `${a} contre ${b}`,
  span: (f, t) => `millions de km², ${f}–${t}`,
  rankHeading: (y, r, of) =>
    r === 1
      ? `${y} : le plus grand trou d’ozone en ${of} ans de mesures`
      : `${y} : le ${r}e plus grand trou d’ozone en ${of} ans de mesures`,
  smallest: 'Aucune année depuis 1992, quand le trou a atteint sa taille actuelle, n’en a eu un plus petit. ',
  fewSmaller: (n) =>
    `Depuis 1992, quand le trou a atteint sa taille actuelle, ${n === 1 ? 'une seule année en a eu' : `seules ${n} années en ont eu`} un plus petit. `,
  lowest: (du, r, low, ly) =>
    `L’ozone le plus bas mesuré au-dessus de l’Antarctique cette saison-là était de ${du} unités Dobson, ${r === 1 ? 'le plus bas' : `le ${r}e plus bas`} jamais mesuré (le minimum absolu était de ${low} en ${ly} ; c’est vers 220 que les scientifiques parlent de trou).`,
  bigNote:
    ' Un grand trou ne signifie pas à lui seul que le rétablissement s’est arrêté : un vortex polaire froid et stable creuse un grand trou même quand les produits qui le causent diminuent.',
  chartHeading: 'La taille de chaque année',
  chartNote: 'Superficie moyenne du 7 septembre au 13 octobre, quand le trou est le plus grand. Pas de données pour 1995.',
  chartLabel: (f, l, py, pa) =>
    `Graphique en barres de la taille du trou d’ozone de ${f} à ${l} : il a grandi vite dans les années 1980, a culminé vers ${py} avec ${pa} millions de kilomètres carrés et reste en moyenne plus petit depuis.`,
  bar: (y, a, du) => `${y} : ${a} millions de km², ozone minimal ${du} UD`,
  showTable: 'Afficher toutes les années dans un tableau',
  tableRegion: 'Le trou d’ozone chaque année, défilant',
  caption: 'Trou d’ozone antarctique chaque année : superficie moyenne et ozone minimal, avec le rang',
  cols: { year: 'Année', area: 'Superficie (millions de km²)', rank: 'Rang par taille', low: 'Ozone minimal (UD)' },
  rankCell: (r) => (r === 1 ? 'le plus grand' : `${r}e plus grand`),
  whatHeading: 'Qu’est-ce que le trou d’ozone ?',
  what1:
    'La couche d’ozone, entre 15 et 35 km d’altitude, absorbe l’essentiel du rayonnement ultraviolet nocif du Soleil. Chaque printemps austral (de septembre à novembre), le chlore et le brome d’anciens réfrigérants et aérosols détruisent l’ozone au-dessus de l’Antarctique et l’amincissent en un « trou ». Le protocole de Montréal de 1987 a supprimé ces produits, et le trou rétrécit lentement depuis 2000 environ.',
  what2:
    'La météo de la stratosphère le fait beaucoup varier d’une année à l’autre : 2019 a été exceptionnellement petit, car un réchauffement soudain très haut au-dessus de l’Antarctique a stoppé tôt la perte d’ozone. La dernière évaluation des Nations unies (2022) prévoit que la couche d’ozone antarctique retrouve son niveau de 1980 vers 2066.',
  uvBefore:
    'Le trou se situe surtout au-dessus de l’Antarctique, mais l’ozone compte aussi pour le risque quotidien de coup de soleil : consultez l’',
  uvLink: 'indice UV (en anglais)',
  uvAfter: ' de votre lieu.',
  credit: 'Source : NASA Ozone Watch (données des satellites TOMS, OMI et OMPS, lacunes comblées par la réanalyse GMAO de la NASA).',
  faqHeading: 'Questions fréquentes',
  faq: [
    {
      q: 'Le trou dans la couche d’ozone se résorbe-t-il ?',
      a: 'Oui, lentement. Depuis que le protocole de Montréal de 1987 a interdit les CFC, les produits qui détruisent l’ozone diminuent dans l’air. Les scientifiques prévoient que la couche d’ozone antarctique retrouve son niveau de 1980 vers 2066.',
    },
    {
      q: 'Pourquoi le trou d’ozone se trouve-t-il au-dessus de l’Antarctique ?',
      a: 'Le froid extrême y forme des nuages stratosphériques polaires, où le chlore des CFC est transformé en une forme qui détruit l’ozone quand le Soleil revient au printemps (de septembre à novembre).',
    },
    {
      q: 'Comment mesure-t-on la taille du trou d’ozone ?',
      a: 'C’est la superficie où l’ozone total au-dessus tombe sous 220 unités Dobson, en moyenne du 7 septembre au 13 octobre, quand le trou est le plus grand. La NASA la calcule à partir de mesures satellite ; le tableau ci-dessus donne chaque année depuis 1979 avec son rang.',
    },
  ],
};

export const OZONE_MESSAGES: Record<Locale, OzoneMessages> = { en, es, pt, de, fr };
