/** Global temperature (/global-temperature and twins). Temperatures are signed strings such as "+1.45 °C". */
import type { Faq } from '../../lib/faqs';
import type { Locale } from '../locales';

export interface GlobalTempMessages {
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
  /** "2026" or "January to November 2026". */
  stretch: (year: number, through: string | null) => string;
  sumHeading: (stretch: string, warmer: string) => string;
  sumText: (c: string, f: string, rank: number, of: number, month: string, year: number, monthWarmer: string) => string;
  chartAria: (from: number, to: number) => string;
  preindustrial: string;
  barTitle: (year: number, vs20th: string, vsPre: string) => string;
  caption: string;
  monthHeading: (year: number) => string;
  monthText: (first: number) => string;
  monthAria: (year: number) => string;
  cols: { month: string; pre: string; vs: string; rank: string };
  monthRank: (rank: number, of: number, month: string) => string;
  rateHeading: string;
  rateText: (since1975: string, since1975F: string, since1850: string, first: number, times: string | null, lastFull: number) => string;
  decade: (d: number) => string;
  abovePre: (t: string) => string;
  warmHeading: string;
  meaningHeading: string;
  meaning: string[];
  credit: string;
  faq: Faq[];
}

const enOrdinal = (n: number) => {
  const s = ['th', 'st', 'nd', 'rd'],
    v = n % 100;
  return `${n}${s[(v - 20) % 10] ?? s[v] ?? s[0]}`;
};

const en: GlobalTempMessages = {
  path: '/global-temperature',
  metaTitle: 'Global temperature: how warm is the world this year?',
  description:
    'How much warmer the whole planet is this year than before the industrial age, month by month since 1850, with the warmest years on record, from NOAA.',
  home: 'Home',
  crumbParent: 'Climate',
  crumb: 'Global temperature',
  title: 'How warm is the world this year?',
  lede: 'The average temperature of the whole planet, land and ocean, month by month since 1850, from NOAA’s global record.',
  loading: 'Loading NOAA’s temperature record…',
  unavailable: 'The temperature record is unavailable',
  stretch: (y, th) => (th ? `January to ${th} ${y}` : String(y)),
  sumHeading: (s, w) => `${s}: ${w} warmer than before the industrial age`,
  sumText: (c, f, r, of, mo, y, mw) =>
    `That is ${c} (${f}) above the 20th-century average and ${r === 1 ? 'the warmest' : `the ${enOrdinal(r)} warmest`} such stretch in ${of} years of records. ${mo} ${y} alone was ${mw} above pre-industrial.`,
  chartAria: (a, b) => `Global temperature by year, ${a} to ${b}, against the 1901 to 2000 average`,
  preindustrial: '1850–1900 average (pre-industrial)',
  barTitle: (y, a, b) => `${y}: ${a} against 1901–2000, ${b} since pre-industrial`,
  caption:
    'Each bar is one year’s global average against NOAA’s 1901–2000 average: blue cooler, red warmer. The dashed line marks the 1850–1900 average, the usual stand-in for pre-industrial.',
  monthHeading: (y) => `${y} month by month`,
  monthText: (f) => `Each month against the same month of every year since ${f}.`,
  monthAria: (y) => `${y} month by month, scrollable`,
  cols: { month: 'Month', pre: 'Above pre-industrial', vs: 'Against 1901–2000', rank: 'Rank' },
  monthRank: (r, of, mo) => (r === 1 ? `Warmest ${mo} on record` : `${enOrdinal(r)} warmest of ${of}`),
  rateHeading: 'How fast the world is warming',
  rateText: (a, af, b, first, times, last) =>
    `Since 1975 the trend has been ${a} per decade (${af}), against ${b} per decade over the whole record since ${first}${times ? `, so recent warming is about ${times} times as fast` : ''}. These are straight-line trends through every complete year up to ${last}.`,
  decade: (d) => `${d}s average`,
  abovePre: (t) => `${t} above pre-industrial`,
  warmHeading: 'Warmest years on record',
  meaningHeading: 'What the numbers mean',
  meaning: [
    'A degree or so sounds small, but this is the average over the whole planet, day and night, for a whole year; the coldest part of the last ice age was only about 6 °C colder than the pre-industrial world. The 1.5 °C figure in the Paris Agreement refers to warming averaged over about 20 years, so one year above it is not the same as passing the limit. Most of the warming since 1850 comes from greenhouse gases released by burning fossil fuels; El Niño years add a temporary boost on top.',
    'See the greenhouse gases behind it on the [climate page](/climate) and [methane](/methane), and the current state of the Pacific on the [El Niño page](/el-nino).',
  ],
  credit:
    'Data: NOAA National Centers for Environmental Information, Climate at a Glance: Global Time Series (NOAAGlobalTemp), land and ocean combined. Recent months are preliminary. Pre-industrial is taken as the 1850–1900 average of the same record.',
  faq: [],
};

const es: GlobalTempMessages = {
  path: '/es/temperatura-global',
  metaTitle: 'Temperatura global: ¿cuánto se ha calentado el mundo este año?',
  description:
    'Cuánto más cálido está el planeta este año que antes de la era industrial, mes a mes desde 1850, con los años más cálidos registrados, según la NOAA.',
  home: 'Inicio',
  crumbParent: 'Clima',
  crumb: 'Temperatura global',
  title: '¿Cuánto se ha calentado el mundo este año?',
  lede: 'La temperatura media de todo el planeta, tierra y océano, mes a mes desde 1850, según el registro mundial de la NOAA.',
  loading: 'Cargando el registro de temperaturas de la NOAA…',
  unavailable: 'El registro de temperaturas no está disponible',
  stretch: (y, th) => (th ? `De enero a ${th} de ${y}` : String(y)),
  sumHeading: (s, w) => `${s}: ${w} más que antes de la era industrial`,
  sumText: (c, f, r, of, mo, y, mw) =>
    `Son ${c} (${f}) por encima de la media del siglo XX: ${r === 1 ? 'el periodo equivalente más cálido' : `el ${r}.º periodo equivalente más cálido`} en ${of} años de registros. Solo ${mo} de ${y} estuvo ${mw} por encima del nivel preindustrial.`,
  chartAria: (a, b) => `Temperatura global por año, de ${a} a ${b}, frente a la media de 1901 a 2000`,
  preindustrial: 'Media 1850–1900 (preindustrial)',
  barTitle: (y, a, b) => `${y}: ${a} frente a 1901–2000, ${b} desde la era preindustrial`,
  caption:
    'Cada barra es la media mundial de un año frente a la media de 1901–2000 de la NOAA: en azul, más frío; en rojo, más cálido. La línea discontinua marca la media de 1850–1900, la referencia habitual para la época preindustrial.',
  monthHeading: (y) => `${y} mes a mes`,
  monthText: (f) => `Cada mes frente al mismo mes de todos los años desde ${f}.`,
  monthAria: (y) => `${y} mes a mes, con desplazamiento`,
  cols: { month: 'Mes', pre: 'Sobre el nivel preindustrial', vs: 'Frente a 1901–2000', rank: 'Puesto' },
  monthRank: (r, of, mo) => (r === 1 ? `El ${mo} más cálido registrado` : `${r}.º más cálido de ${of}`),
  rateHeading: 'A qué velocidad se calienta el mundo',
  rateText: (a, af, b, first, times, last) =>
    `Desde 1975 la tendencia ha sido de ${a} por década (${af}), frente a ${b} por década en todo el registro desde ${first}${times ? `, así que el calentamiento reciente es unas ${times} veces más rápido` : ''}. Son tendencias lineales con todos los años completos hasta ${last}.`,
  decade: (d) => `Media de la década de ${d}`,
  abovePre: (t) => `${t} sobre el nivel preindustrial`,
  warmHeading: 'Los años más cálidos registrados',
  meaningHeading: 'Qué significan las cifras',
  meaning: [
    'Un grado o así parece poco, pero es la media de todo el planeta, de día y de noche, durante un año entero; el momento más frío de la última glaciación fue solo unos 6 °C más frío que el mundo preindustrial. La cifra de 1,5 °C del Acuerdo de París se refiere al calentamiento medio de unos 20 años, así que un año por encima no equivale a superar el límite. La mayor parte del calentamiento desde 1850 se debe a los gases de efecto invernadero liberados al quemar combustibles fósiles; los años de El Niño suman un empujón pasajero.',
    'Mira los gases de efecto invernadero que hay detrás en la [página del clima](/climate) y la del [metano](/methane), y cómo está ahora el Pacífico en la [página de El Niño](/el-nino).',
  ],
  credit:
    'Datos: NOAA National Centers for Environmental Information, Climate at a Glance: Global Time Series (NOAAGlobalTemp), tierra y océano combinados. Los meses recientes son provisionales. Se toma como nivel preindustrial la media de 1850–1900 del mismo registro.',
  faq: [
    {
      q: '¿Es este el año más caluroso registrado?',
      a: 'El recuadro de arriba compara lo que va de año con el mismo periodo de cada año desde 1850, y el gráfico muestra cada año completo. Los diez años más cálidos registrados han sido todos en la última década aproximadamente. En el registro de la NOAA, 2024 quedó unos 1,46 °C por encima de la media de 1850–1900; el registro europeo Copernicus lo situó en unos 1,6 °C, el primer año natural por encima de 1,5 °C en un registro importante.',
    },
    {
      q: '¿Qué es el límite de 1,5 °C?',
      a: 'El objetivo del Acuerdo de París de 2015 de limitar el calentamiento a 1,5 °C por encima del nivel preindustrial, medido como media de 20 años, no de un solo año.',
    },
    {
      q: '¿A qué velocidad se calienta el mundo?',
      a: 'Unos 0,2 °C por década desde mediados de los años setenta, varias veces el ritmo medio desde 1850. La página calcula ambas tendencias con el registro anual de la NOAA y muestra cada década reciente frente al nivel preindustrial.',
    },
  ],
};

const pt: GlobalTempMessages = {
  path: '/pt/temperatura-global',
  metaTitle: 'Temperatura global: quanto o mundo esquentou neste ano?',
  description:
    'Quanto o planeta está mais quente neste ano do que antes da era industrial, mês a mês desde 1850, com os anos mais quentes já registrados, segundo a NOAA.',
  home: 'Início',
  crumbParent: 'Clima',
  crumb: 'Temperatura global',
  title: 'Quanto o mundo esquentou neste ano?',
  lede: 'A temperatura média do planeta inteiro, terra e oceano, mês a mês desde 1850, segundo o registro global da NOAA.',
  loading: 'Carregando o registro de temperatura da NOAA…',
  unavailable: 'O registro de temperatura está indisponível',
  stretch: (y, th) => (th ? `De janeiro a ${th} de ${y}` : String(y)),
  sumHeading: (s, w) => `${s}: ${w} acima da era pré-industrial`,
  sumText: (c, f, r, of, mo, y, mw) =>
    `São ${c} (${f}) acima da média do século 20: ${r === 1 ? 'o período equivalente mais quente' : `o ${r}º período equivalente mais quente`} em ${of} anos de registros. Só ${mo} de ${y} ficou ${mw} acima do nível pré-industrial.`,
  chartAria: (a, b) => `Temperatura global por ano, de ${a} a ${b}, comparada com a média de 1901 a 2000`,
  preindustrial: 'Média 1850–1900 (pré-industrial)',
  barTitle: (y, a, b) => `${y}: ${a} em relação a 1901–2000, ${b} desde a era pré-industrial`,
  caption:
    'Cada barra é a média global de um ano em relação à média de 1901–2000 da NOAA: azul mais frio, vermelho mais quente. A linha tracejada marca a média de 1850–1900, a referência usual para a era pré-industrial.',
  monthHeading: (y) => `${y} mês a mês`,
  monthText: (f) => `Cada mês comparado com o mesmo mês de todos os anos desde ${f}.`,
  monthAria: (y) => `${y} mês a mês, com rolagem`,
  cols: { month: 'Mês', pre: 'Acima do pré-industrial', vs: 'Em relação a 1901–2000', rank: 'Posição' },
  monthRank: (r, of, mo) => (r === 1 ? `${mo.charAt(0).toUpperCase() + mo.slice(1)} mais quente já registrado` : `${r}º mais quente de ${of}`),
  rateHeading: 'Com que rapidez o mundo está esquentando',
  rateText: (a, af, b, first, times, last) =>
    `Desde 1975 a tendência tem sido de ${a} por década (${af}), contra ${b} por década em todo o registro desde ${first}${times ? `, então o aquecimento recente é cerca de ${times} vezes mais rápido` : ''}. São tendências lineares com todos os anos completos até ${last}.`,
  decade: (d) => `Média dos anos ${d}`,
  abovePre: (t) => `${t} acima do pré-industrial`,
  warmHeading: 'Os anos mais quentes já registrados',
  meaningHeading: 'O que os números significam',
  meaning: [
    'Um grau ou pouco mais parece pouco, mas é a média do planeta inteiro, de dia e de noite, durante um ano inteiro; a fase mais fria da última era glacial foi só cerca de 6 °C mais fria que o mundo pré-industrial. O número de 1,5 °C do Acordo de Paris se refere ao aquecimento médio de cerca de 20 anos, então um ano acima dele não é o mesmo que ultrapassar o limite. A maior parte do aquecimento desde 1850 vem dos gases de efeito estufa liberados pela queima de combustíveis fósseis; os anos de El Niño somam um impulso temporário.',
    'Veja os gases de efeito estufa por trás disso na [página do clima](/climate) e na do [metano](/methane), e como está o Pacífico agora na [página do El Niño](/el-nino).',
  ],
  credit:
    'Dados: NOAA National Centers for Environmental Information, Climate at a Glance: Global Time Series (NOAAGlobalTemp), terra e oceano combinados. Os meses recentes são preliminares. O nível pré-industrial é a média de 1850–1900 do mesmo registro.',
  faq: [
    {
      q: 'Este é o ano mais quente já registrado?',
      a: 'O quadro acima compara o ano até agora com o mesmo período de cada ano desde 1850, e o gráfico mostra cada ano completo. Os dez anos mais quentes já registrados aconteceram todos mais ou menos na última década. No registro da NOAA, 2024 ficou cerca de 1,46 °C acima da média de 1850–1900; o registro europeu Copernicus o colocou em cerca de 1,6 °C, o primeiro ano civil acima de 1,5 °C em um registro importante.',
    },
    {
      q: 'O que é o limite de 1,5 °C?',
      a: 'A meta do Acordo de Paris, de 2015, de limitar o aquecimento a 1,5 °C acima dos níveis pré-industriais, medida como uma média de 20 anos, e não de um único ano.',
    },
    {
      q: 'Com que rapidez o mundo está esquentando?',
      a: 'Cerca de 0,2 °C por década desde meados dos anos 1970, várias vezes o ritmo médio desde 1850. A página calcula as duas tendências com o registro anual da NOAA e mostra cada década recente em relação ao nível pré-industrial.',
    },
  ],
};

const de: GlobalTempMessages = {
  path: '/de/globale-temperatur',
  metaTitle: 'Globale Temperatur: Wie warm ist die Welt dieses Jahr?',
  description:
    'Wie viel wärmer die ganze Erde dieses Jahr ist als vor der Industrialisierung, Monat für Monat seit 1850, mit den wärmsten Jahren seit Messbeginn (NOAA).',
  home: 'Startseite',
  crumbParent: 'Klima',
  crumb: 'Globale Temperatur',
  title: 'Wie warm ist die Welt dieses Jahr?',
  lede: 'Die Durchschnittstemperatur des ganzen Planeten, Land und Ozean, Monat für Monat seit 1850, aus dem globalen Datensatz der NOAA.',
  loading: 'Der Temperaturdatensatz der NOAA wird geladen …',
  unavailable: 'Der Temperaturdatensatz ist nicht verfügbar',
  stretch: (y, th) => (th ? `Januar bis ${th} ${y}` : String(y)),
  sumHeading: (s, w) => `${s}: ${w} wärmer als vor der Industrialisierung`,
  sumText: (c, f, r, of, mo, y, mw) =>
    `Das sind ${c} (${f}) über dem Mittel des 20. Jahrhunderts, ${r === 1 ? 'der wärmste' : `der ${r}.-wärmste`} solche Zeitraum in ${of} Jahren mit Messungen. Allein der ${mo} ${y} lag ${mw} über dem vorindustriellen Niveau.`,
  chartAria: (a, b) => `Globale Temperatur pro Jahr, ${a} bis ${b}, im Vergleich zum Mittel 1901 bis 2000`,
  preindustrial: 'Mittel 1850–1900 (vorindustriell)',
  barTitle: (y, a, b) => `${y}: ${a} gegenüber 1901–2000, ${b} gegenüber vorindustriell`,
  caption:
    'Jeder Balken ist das globale Jahresmittel gegenüber dem NOAA-Mittel 1901–2000: blau kühler, rot wärmer. Die gestrichelte Linie zeigt das Mittel 1850–1900, den üblichen Ersatz für vorindustrielle Werte.',
  monthHeading: (y) => `${y} Monat für Monat`,
  monthText: (f) => `Jeder Monat im Vergleich zum selben Monat aller Jahre seit ${f}.`,
  monthAria: (y) => `${y} Monat für Monat, scrollbar`,
  cols: { month: 'Monat', pre: 'Über vorindustriell', vs: 'Gegenüber 1901–2000', rank: 'Rang' },
  monthRank: (r, of, mo) => (r === 1 ? `Wärmster ${mo} seit Messbeginn` : `${r}.-wärmster von ${of}`),
  rateHeading: 'Wie schnell sich die Welt erwärmt',
  rateText: (a, af, b, first, times, last) =>
    `Seit 1975 beträgt der Trend ${a} pro Jahrzehnt (${af}), gegenüber ${b} pro Jahrzehnt im ganzen Datensatz seit ${first}${times ? `; die jüngste Erwärmung ist also etwa ${times}-mal so schnell` : ''}. Das sind lineare Trends über alle vollständigen Jahre bis ${last}.`,
  decade: (d) => `Mittel der ${d}er-Jahre`,
  abovePre: (t) => `${t} über vorindustriell`,
  warmHeading: 'Die wärmsten Jahre seit Messbeginn',
  meaningHeading: 'Was die Zahlen bedeuten',
  meaning: [
    'Ein Grad klingt nach wenig, doch es ist das Mittel über den ganzen Planeten, Tag und Nacht, ein ganzes Jahr lang; der kälteste Abschnitt der letzten Eiszeit war nur etwa 6 °C kälter als die vorindustrielle Welt. Die 1,5 °C des Pariser Abkommens beziehen sich auf die über etwa 20 Jahre gemittelte Erwärmung; ein einzelnes Jahr darüber heißt also noch nicht, dass die Grenze überschritten ist. Der größte Teil der Erwärmung seit 1850 stammt von Treibhausgasen aus der Verbrennung fossiler Brennstoffe; El-Niño-Jahre legen vorübergehend noch etwas drauf.',
    'Die Treibhausgase dahinter zeigen die [Klimaseite](/climate) und [Methan](/methane), den aktuellen Zustand des Pazifiks die [El-Niño-Seite](/el-nino).',
  ],
  credit:
    'Daten: NOAA National Centers for Environmental Information, Climate at a Glance: Global Time Series (NOAAGlobalTemp), Land und Ozean zusammen. Die letzten Monate sind vorläufig. Als vorindustriell gilt das Mittel 1850–1900 desselben Datensatzes.',
  faq: [
    {
      q: 'Ist dieses Jahr das wärmste seit Messbeginn?',
      a: 'Der Kasten oben vergleicht das bisherige Jahr mit demselben Zeitraum jedes Jahres seit 1850, die Grafik zeigt jedes volle Jahr. Die zehn wärmsten Jahre seit Messbeginn liegen alle etwa im letzten Jahrzehnt. Im Datensatz der NOAA lag 2024 etwa 1,46 °C über dem Mittel von 1850–1900; der europäische Copernicus-Datensatz kam auf etwa 1,6 °C, das erste Kalenderjahr über 1,5 °C in einem großen Datensatz.',
    },
    {
      q: 'Was bedeutet die 1,5-Grad-Grenze?',
      a: 'Das Ziel des Pariser Abkommens von 2015, die Erwärmung auf 1,5 °C über dem vorindustriellen Niveau zu begrenzen, gemessen als Mittel über 20 Jahre, nicht in einem einzelnen Jahr.',
    },
    {
      q: 'Wie schnell erwärmt sich die Welt?',
      a: 'Etwa 0,2 °C pro Jahrzehnt seit Mitte der 1970er-Jahre, ein Mehrfaches der durchschnittlichen Rate seit 1850. Die Seite berechnet beide Trends aus den Jahreswerten der NOAA und zeigt jedes der letzten Jahrzehnte gegenüber dem vorindustriellen Niveau.',
    },
  ],
};

const fr: GlobalTempMessages = {
  path: '/fr/temperature-mondiale',
  metaTitle: 'Température mondiale : à quel point la Terre a-t-elle chauffé ?',
  description:
    'De combien la planète est plus chaude cette année qu’avant l’ère industrielle, mois par mois depuis 1850, avec les années les plus chaudes, d’après la NOAA.',
  home: 'Accueil',
  crumbParent: 'Climat',
  crumb: 'Température mondiale',
  title: 'À quel point le monde a-t-il chauffé cette année ?',
  lede: 'La température moyenne de toute la planète, terres et océans, mois par mois depuis 1850, d’après le relevé mondial de la NOAA.',
  loading: 'Chargement du relevé de températures de la NOAA…',
  unavailable: 'Le relevé de températures est indisponible',
  stretch: (y, th) => (th ? `De janvier à ${th} ${y}` : String(y)),
  sumHeading: (s, w) => `${s} : ${w} de plus qu’avant l’ère industrielle`,
  sumText: (c, f, r, of, mo, y, mw) =>
    `Soit ${c} (${f}) au-dessus de la moyenne du XXe siècle : ${r === 1 ? 'la période équivalente la plus chaude' : `la ${r}e période équivalente la plus chaude`} en ${of} ans de relevés. Le seul mois de ${mo} ${y} était ${mw} au-dessus du niveau préindustriel.`,
  chartAria: (a, b) => `Température mondiale par année, de ${a} à ${b}, par rapport à la moyenne 1901 à 2000`,
  preindustrial: 'Moyenne 1850–1900 (préindustriel)',
  barTitle: (y, a, b) => `${y} : ${a} par rapport à 1901–2000, ${b} depuis l’ère préindustrielle`,
  caption:
    'Chaque barre est la moyenne mondiale d’une année par rapport à la moyenne 1901–2000 de la NOAA : en bleu plus froid, en rouge plus chaud. La ligne en pointillés marque la moyenne 1850–1900, la référence habituelle pour l’ère préindustrielle.',
  monthHeading: (y) => `${y} mois par mois`,
  monthText: (f) => `Chaque mois comparé au même mois de toutes les années depuis ${f}.`,
  monthAria: (y) => `${y} mois par mois, défilable`,
  cols: { month: 'Mois', pre: 'Au-dessus du préindustriel', vs: 'Par rapport à 1901–2000', rank: 'Rang' },
  monthRank: (r, of, mo) => (r === 1 ? `Mois de ${mo} le plus chaud jamais mesuré` : `${r}e plus chaud sur ${of}`),
  rateHeading: 'À quelle vitesse le monde se réchauffe',
  rateText: (a, af, b, first, times, last) =>
    `Depuis 1975, la tendance est de ${a} par décennie (${af}), contre ${b} par décennie sur tout le relevé depuis ${first}${times ? ` : le réchauffement récent est donc environ ${times} fois plus rapide` : ''}. Ce sont des tendances linéaires sur toutes les années complètes jusqu’à ${last}.`,
  decade: (d) => `Moyenne des années ${d}`,
  abovePre: (t) => `${t} au-dessus du préindustriel`,
  warmHeading: 'Les années les plus chaudes jamais mesurées',
  meaningHeading: 'Ce que veulent dire les chiffres',
  meaning: [
    'Un degré, cela paraît peu, mais c’est la moyenne sur toute la planète, de jour comme de nuit, pendant une année entière ; le moment le plus froid de la dernière glaciation n’était qu’environ 6 °C plus froid que le monde préindustriel. Le chiffre de 1,5 °C de l’accord de Paris porte sur un réchauffement moyen sur une vingtaine d’années : une seule année au-dessus ne signifie pas que la limite est franchie. L’essentiel du réchauffement depuis 1850 vient des gaz à effet de serre rejetés par la combustion des énergies fossiles ; les années El Niño y ajoutent un coup de pouce passager.',
    'Voyez les gaz à effet de serre en cause sur la [page du climat](/climate) et celle du [méthane](/methane), et l’état actuel du Pacifique sur la [page El Niño](/el-nino).',
  ],
  credit:
    'Données : NOAA National Centers for Environmental Information, Climate at a Glance: Global Time Series (NOAAGlobalTemp), terres et océans réunis. Les derniers mois sont provisoires. Le niveau préindustriel est la moyenne 1850–1900 du même relevé.',
  faq: [
    {
      q: 'Cette année est-elle la plus chaude jamais mesurée ?',
      a: 'L’encadré ci-dessus compare l’année en cours avec la même période de chaque année depuis 1850, et le graphique montre chaque année complète. Les dix années les plus chaudes jamais mesurées se situent toutes à peu près dans la dernière décennie. Dans la série de la NOAA, 2024 était environ 1,46 °C au-dessus de la moyenne de 1850–1900 ; la série européenne Copernicus l’a placée à environ 1,6 °C, la première année civile au-dessus de 1,5 °C dans une grande série.',
    },
    {
      q: 'Qu’est-ce que la limite de 1,5 °C ?',
      a: 'L’objectif de l’accord de Paris de 2015 : limiter le réchauffement à 1,5 °C au-dessus des niveaux préindustriels, mesuré en moyenne sur 20 ans, et non sur une seule année.',
    },
    {
      q: 'À quelle vitesse le monde se réchauffe-t-il ?',
      a: 'Environ 0,2 °C par décennie depuis le milieu des années 1970, plusieurs fois le rythme moyen depuis 1850. La page calcule les deux tendances à partir du relevé annuel de la NOAA et montre chaque décennie récente par rapport au niveau préindustriel.',
    },
  ],
};

export const GLOBAL_TEMP_MESSAGES: Record<Locale, GlobalTempMessages> = { en, es, pt, de, fr };
