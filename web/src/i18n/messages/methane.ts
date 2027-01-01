/** Methane in the atmosphere (/methane and twins), from NOAA's global record. */
import type { Faq } from '../../lib/faqs';
import type { Locale } from '../locales';
import { formats } from '../format';
import { dtf } from '../batches/t06Format';

export interface MethaneMessages {
  path: string;
  metaTitle: string;
  description: string;
  crumb: string;
  title: string;
  lede: string;
  loading: string;
  unavailable: string;
  retry: string;
  httpError: (status: number) => string;
  badFile: string;
  /** Shown on translated pages whatever went wrong. */
  failed: string;
  /** One decimal, the language's decimal mark. */
  n1: (v: number) => string;
  /** "+12.3" / "−0.4" with a real minus sign. */
  signed: (v: number) => string;
  /** "May 2026" for a data month (1 to 12). */
  month: (year: number, month: number) => string;
  headline: (ppb: number, year: number, month: number) => string;
  versus: (times: number, pre: number, last: { year: number; rise: number } | null, fastest: { year: number; rise: number } | null) => string;
  sameMonth: (oneYear: { v: number; year: number; month: number } | null, tenYears: { v: number; year: number; month: number } | null) => string;
  chartLabel: (from: number, fromYear: number, to: number, toYear: number) => string;
  chartCaption: (from: number, to: number) => string;
  riseHeading: string;
  riseIntro: string;
  riseLabel: (from: number, to: number, max: number, maxYear: number) => string;
  riseCaption: string;
  decadeHeading: string;
  decade: (decade: number, partial: boolean, years: number) => string;
  perYear: (v: number) => string;
  lastYears: (n: number) => string;
  tableLast: string;
  tableAll: string;
  showAll: (since: number) => string;
  cols: { year: string; mean: string; rise: string };
  whyHeading: string;
  why1: string;
  why2: string;
  credit: string;
  faq: Faq[];
}

const EN_MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const enSigned = (v: number) => `${v >= 0 ? '+' : '−'}${Math.abs(v).toFixed(1)}`;

const en: MethaneMessages = {
  path: '/methane',
  metaTitle: 'Methane in the atmosphere: the global record from NOAA',
  description:
    'Global methane in the air now, how fast it is rising each year, and why it matters for warming, from NOAA\u2019s worldwide air sampling since 1983.',
  crumb: 'Methane',
  title: 'Methane in the atmosphere',
  lede: 'How much methane is in the air worldwide, how fast it is rising, and why it matters, from NOAA’s global network of air samples.',
  loading: 'Loading NOAA’s methane record…',
  unavailable: 'The methane record is unavailable',
  retry: 'Try again',
  httpError: (s) => `NOAA’s methane record did not load (HTTP ${s}).`,
  badFile: 'NOAA’s methane file was empty or in an unexpected format.',
  failed: 'NOAA’s methane record could not be loaded. Try again later.',
  n1: (v) => v.toFixed(1),
  signed: enSigned,
  month: (y, m) => `${EN_MONTHS[m - 1]} ${y}`,
  headline: (v, y, m) => `${v.toFixed(1)} parts per billion in ${EN_MONTHS[m - 1]} ${y}`,
  versus: (times, pre, last, fastest) =>
    `That is about ${times.toFixed(1)} times the level before the industrial age (about ${pre} ppb in 1750)${last ? `. In ${last.year} the yearly average rose ${last.rise.toFixed(1)} ppb` : ''}${fastest ? `; the fastest rise on record was ${fastest.rise.toFixed(1)} ppb in ${fastest.year}` : ''}.`,
  sameMonth: (a, b) =>
    `Against the same month earlier: ${[a && `${enSigned(a.v)} ppb on ${EN_MONTHS[a.month - 1]} ${a.year}`, b && `${enSigned(b.v)} ppb on ${EN_MONTHS[b.month - 1]} ${b.year}`].filter(Boolean).join('; ')}.`,
  chartLabel: (a, ay, b, by) => `Global methane rose from ${a.toFixed(0)} parts per billion in ${ay} to ${b.toFixed(0)} in ${by}`,
  chartCaption: (a, b) =>
    `Monthly global average (thin line) and the trend with the seasonal cycle removed (thick line), in parts per billion, ${a} to ${b}.`,
  riseHeading: 'How fast it is rising',
  riseIntro:
    'Each bar is how much the year’s average went up on the year before. This growth rate is the number scientists watch: it fell almost to zero around 2000 and has been far higher since 2007.',
  riseLabel: (a, b, max, y) =>
    `Yearly rise in methane, ${a} to ${b}; the largest was ${max.toFixed(1)} parts per billion in ${y}. The table below lists every year.`,
  riseCaption: 'Yearly rise in parts per billion (ppb); the record year is highlighted.',
  decadeHeading: 'Average rise per year, by decade',
  decade: (d, partial, years) => `${d}s${partial ? ` (${years} years so far)` : ''}`,
  perYear: (v) => `${enSigned(v)} ppb a year`,
  lastYears: (n) => `The last ${n} years`,
  tableLast: 'Yearly methane table, last years, scrollable',
  tableAll: 'Yearly methane table, every year, scrollable',
  showAll: (y) => `Show every year since ${y}`,
  cols: { year: 'Year', mean: 'Average (ppb)', rise: 'Rise (ppb)' },
  whyHeading: 'Why methane matters',
  why1: 'Methane traps far more heat than carbon dioxide, molecule for molecule, but breaks down in about a decade, so cutting it slows warming quickly. It comes from wetlands, farm animals, rice paddies, landfills, and leaks from oil, gas and coal. Levels barely rose in the early 2000s, then climbed again from 2007, with record jumps in 2020 and 2021; scientists link much of the recent rise to microbes in warm, wet tropical wetlands and farms, with fossil fuels and waste adding more.',
  why2: 'See carbon dioxide on the [climate page](/climate) and how carbon moves between air, land and sea in the [carbon cycle](/carbon-cycle).',
  credit:
    'Data: NOAA Global Monitoring Laboratory, global monthly mean methane from the marine surface sites of its cooperative air sampling network (Lan, Thoning and Dlugokencky). The newest months are preliminary and can change. Pre-industrial level: IPCC Sixth Assessment Report.',
  faq: [],
};

function local(l: Exclude<Locale, 'en'>) {
  const f = formats(l);
  const n1 = (v: number) => f.num(v, 1);
  const signed = (v: number) => `${v >= 0 ? '+' : '−'}${f.num(Math.abs(v), 1)}`;
  const month = (y: number, m: number) => dtf(l, { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(Date.UTC(y, m - 1, 15)));
  return { f, n1, signed, month };
}

const es: MethaneMessages = (() => {
  const { f, n1, signed, month } = local('es');
  return {
    path: '/es/metano-en-la-atmosfera',
    metaTitle: 'Metano en la atmósfera: el registro mundial de la NOAA',
    description:
      'El metano en el aire de todo el mundo ahora, cuánto sube cada año y por qué importa para el calentamiento, según los muestreos de aire de la NOAA desde 1983.',
    crumb: 'Metano',
    title: 'Metano en la atmósfera',
    lede: 'Cuánto metano hay en el aire de todo el mundo, lo rápido que aumenta y por qué importa, según la red mundial de muestras de aire de la NOAA.',
    loading: 'Cargando el registro de metano de la NOAA…',
    unavailable: 'El registro de metano no está disponible',
    retry: 'Volver a intentarlo',
    httpError: (s) => `No se pudo cargar el registro de metano de la NOAA (HTTP ${s}).`,
    badFile: 'El archivo de metano de la NOAA estaba vacío o tenía un formato inesperado.',
    failed: 'No se pudo cargar el registro de metano de la NOAA. Inténtalo de nuevo más tarde.',
    n1,
    signed,
    month,
    headline: (v, y, m) => `${n1(v)} partes por mil millones en ${month(y, m)}`,
    versus: (times, pre, last, fastest) =>
      `Es unas ${n1(times)} veces el nivel anterior a la era industrial (unos ${f.int(pre)} ppb en 1750)${last ? `. En ${last.year}, la media anual subió ${n1(last.rise)} ppb` : ''}${fastest ? `; la mayor subida registrada fue de ${n1(fastest.rise)} ppb, en ${fastest.year}` : ''}.`,
    sameMonth: (a, b) =>
      `Frente al mismo mes de otros años: ${[a && `${signed(a.v)} ppb respecto a ${month(a.year, a.month)}`, b && `${signed(b.v)} ppb respecto a ${month(b.year, b.month)}`].filter(Boolean).join('; ')}.`,
    chartLabel: (a, ay, b, by) => `El metano mundial pasó de ${f.int(a)} partes por mil millones en ${ay} a ${f.int(b)} en ${by}`,
    chartCaption: (a, b) =>
      `Media mundial mensual (línea fina) y tendencia sin el ciclo estacional (línea gruesa), en partes por mil millones, de ${a} a ${b}.`,
    riseHeading: 'Lo rápido que sube',
    riseIntro:
      'Cada barra indica cuánto subió la media del año respecto al anterior. Esta tasa de crecimiento es la cifra que siguen los científicos: bajó casi a cero hacia el año 2000 y desde 2007 es mucho más alta.',
    riseLabel: (a, b, max, y) =>
      `Subida anual del metano, de ${a} a ${b}; la mayor fue de ${n1(max)} partes por mil millones en ${y}. La tabla de abajo recoge todos los años.`,
    riseCaption: 'Subida anual en partes por mil millones (ppb); el año récord aparece resaltado.',
    decadeHeading: 'Subida media anual por décadas',
    decade: (d, partial, years) => `Años ${d}${partial ? ` (${years} ${years === 1 ? 'año' : 'años'} por ahora)` : ''}`,
    perYear: (v) => `${signed(v)} ppb al año`,
    lastYears: (n) => `Los últimos ${n} años`,
    tableLast: 'Tabla anual del metano, últimos años, desplazable',
    tableAll: 'Tabla anual del metano, todos los años, desplazable',
    showAll: (y) => `Ver todos los años desde ${y}`,
    cols: { year: 'Año', mean: 'Media (ppb)', rise: 'Subida (ppb)' },
    whyHeading: 'Por qué importa el metano',
    why1: 'El metano atrapa mucho más calor que el dióxido de carbono, molécula a molécula, pero se descompone en una década más o menos, así que reducirlo frena el calentamiento enseguida. Procede de los humedales, el ganado, los arrozales, los vertederos y las fugas de petróleo, gas y carbón. Los niveles apenas subieron a principios de los 2000, volvieron a crecer desde 2007 y tuvieron subidas récord en 2020 y 2021; los científicos atribuyen gran parte del aumento reciente a microbios de humedales tropicales cálidos y húmedos y de la agricultura, a lo que se suman los combustibles fósiles y los residuos.',
    why2: 'Consulta el dióxido de carbono en la [página del clima (en inglés)](/climate) y cómo se mueve el carbono entre el aire, la tierra y el mar en el [ciclo del carbono (en inglés)](/carbon-cycle).',
    credit:
      'Datos: NOAA Global Monitoring Laboratory, media mensual mundial del metano en las estaciones marinas de superficie de su red cooperativa de muestreo de aire (Lan, Thoning y Dlugokencky). Los meses más recientes son provisionales y pueden cambiar. Nivel preindustrial: Sexto Informe de Evaluación del IPCC.',
    faq: [
      {
        q: '¿Por qué importa el metano?',
        a: 'En 20 años, el metano atrapa unas 80 veces más calor que el CO2, aunque se descompone en una década más o menos. Ha causado aproximadamente un tercio del calentamiento hasta ahora. Procede de humedales, agricultura, vertederos y la industria del petróleo y el gas.',
      },
      {
        q: '¿A qué ritmo sube el metano?',
        a: 'La subida anual cayó casi a cero hacia el año 2000, volvió a acelerarse desde 2007 y batió récords en 2020 y 2021. El gráfico de barras muestra la subida de cada año desde que empezó el registro mundial de la NOAA, y la lista da la media de cada década.',
      },
    ],
  };
})();

const pt: MethaneMessages = (() => {
  const { f, n1, signed, month } = local('pt');
  return {
    path: '/pt/metano-na-atmosfera',
    metaTitle: 'Metano na atmosfera: o registro global da NOAA',
    description:
      'O metano no ar do mundo todo agora, quanto ele sobe a cada ano e por que isso importa para o aquecimento, pelas amostras de ar da NOAA desde 1983.',
    crumb: 'Metano',
    title: 'Metano na atmosfera',
    lede: 'Quanto metano há no ar do mundo todo, a rapidez com que ele aumenta e por que isso importa, pela rede global de amostras de ar da NOAA.',
    loading: 'Carregando o registro de metano da NOAA…',
    unavailable: 'O registro de metano não está disponível',
    retry: 'Tentar de novo',
    httpError: (s) => `Não foi possível carregar o registro de metano da NOAA (HTTP ${s}).`,
    badFile: 'O arquivo de metano da NOAA veio vazio ou num formato inesperado.',
    failed: 'Não foi possível carregar o registro de metano da NOAA. Tente de novo mais tarde.',
    n1,
    signed,
    month,
    headline: (v, y, m) => `${n1(v)} partes por bilhão em ${month(y, m)}`,
    versus: (times, pre, last, fastest) =>
      `Isso é cerca de ${n1(times)} vezes o nível de antes da era industrial (cerca de ${f.int(pre)} ppb em 1750)${last ? `. Em ${last.year}, a média anual subiu ${n1(last.rise)} ppb` : ''}${fastest ? `; a maior alta já registrada foi de ${n1(fastest.rise)} ppb, em ${fastest.year}` : ''}.`,
    sameMonth: (a, b) =>
      `Em relação ao mesmo mês de outros anos: ${[a && `${signed(a.v)} ppb sobre ${month(a.year, a.month)}`, b && `${signed(b.v)} ppb sobre ${month(b.year, b.month)}`].filter(Boolean).join('; ')}.`,
    chartLabel: (a, ay, b, by) => `O metano global passou de ${f.int(a)} partes por bilhão em ${ay} para ${f.int(b)} em ${by}`,
    chartCaption: (a, b) =>
      `Média global mensal (linha fina) e tendência sem o ciclo sazonal (linha grossa), em partes por bilhão, de ${a} a ${b}.`,
    riseHeading: 'A rapidez com que sobe',
    riseIntro:
      'Cada barra mostra quanto a média do ano subiu em relação ao ano anterior. Essa taxa de crescimento é o número que os cientistas acompanham: ela caiu quase a zero por volta de 2000 e está muito mais alta desde 2007.',
    riseLabel: (a, b, max, y) =>
      `Alta anual do metano, de ${a} a ${b}; a maior foi de ${n1(max)} partes por bilhão em ${y}. A tabela abaixo lista todos os anos.`,
    riseCaption: 'Alta anual em partes por bilhão (ppb); o ano recorde aparece em destaque.',
    decadeHeading: 'Alta média por ano, por década',
    decade: (d, partial, years) => `Anos ${d}${partial ? ` (${years} ${years === 1 ? 'ano' : 'anos'} até agora)` : ''}`,
    perYear: (v) => `${signed(v)} ppb por ano`,
    lastYears: (n) => `Os últimos ${n} anos`,
    tableLast: 'Tabela anual do metano, últimos anos, rolável',
    tableAll: 'Tabela anual do metano, todos os anos, rolável',
    showAll: (y) => `Mostrar todos os anos desde ${y}`,
    cols: { year: 'Ano', mean: 'Média (ppb)', rise: 'Alta (ppb)' },
    whyHeading: 'Por que o metano importa',
    why1: 'O metano retém muito mais calor que o dióxido de carbono, molécula por molécula, mas se decompõe em cerca de uma década, então cortá-lo freia o aquecimento rapidamente. Ele vem de áreas alagadas, do gado, dos arrozais, dos aterros e de vazamentos de petróleo, gás e carvão. Os níveis quase não subiram no começo dos anos 2000, voltaram a crescer a partir de 2007 e tiveram altas recordes em 2020 e 2021; os cientistas ligam boa parte da alta recente a micróbios de áreas alagadas tropicais quentes e úmidas e da agropecuária, com os combustíveis fósseis e os resíduos somando mais.',
    why2: 'Veja o dióxido de carbono na [página do clima (em inglês)](/climate) e como o carbono circula entre o ar, a terra e o mar no [ciclo do carbono (em inglês)](/carbon-cycle).',
    credit:
      'Dados: NOAA Global Monitoring Laboratory, média global mensal de metano nas estações marinhas de superfície da sua rede cooperativa de amostragem do ar (Lan, Thoning e Dlugokencky). Os meses mais recentes são preliminares e podem mudar. Nível pré-industrial: Sexto Relatório de Avaliação do IPCC.',
    faq: [
      {
        q: 'Por que o metano importa?',
        a: 'Em 20 anos, o metano retém cerca de 80 vezes mais calor que o CO2, embora se decomponha em cerca de uma década. Ele causou mais ou menos um terço do aquecimento até agora. As fontes incluem áreas alagadas, agropecuária, aterros e a indústria de petróleo e gás.',
      },
      {
        q: 'Com que rapidez o metano está subindo?',
        a: 'A alta anual caiu quase a zero por volta de 2000, voltou a acelerar a partir de 2007 e bateu recordes em 2020 e 2021. O gráfico de barras mostra a alta de cada ano desde o início do registro global da NOAA, e a lista dá a média de cada década.',
      },
    ],
  };
})();

const de: MethaneMessages = (() => {
  const { f, n1, signed, month } = local('de');
  return {
    path: '/de/methan-in-der-atmosphaere',
    metaTitle: 'Methan in der Atmosphäre: die weltweiten Messwerte der NOAA',
    description:
      'Wie viel Methan weltweit in der Luft ist, wie schnell es jedes Jahr steigt und warum das für die Erwärmung zählt, nach den Luftproben der NOAA seit 1983.',
    crumb: 'Methan',
    title: 'Methan in der Atmosphäre',
    lede: 'Wie viel Methan weltweit in der Luft ist, wie schnell es zunimmt und warum das wichtig ist, nach dem weltweiten Messnetz der NOAA für Luftproben.',
    loading: 'Die Methan-Messreihe der NOAA wird geladen …',
    unavailable: 'Die Methan-Messreihe ist nicht verfügbar',
    retry: 'Erneut versuchen',
    httpError: (s) => `Die Methan-Messreihe der NOAA wurde nicht geladen (HTTP ${s}).`,
    badFile: 'Die Methan-Datei der NOAA war leer oder hatte ein unerwartetes Format.',
    failed: 'Die Methan-Messreihe der NOAA konnte nicht geladen werden. Versuchen Sie es später noch einmal.',
    n1,
    signed,
    month,
    headline: (v, y, m) => `${n1(v)} ppb (Milliardstel) im ${month(y, m)}`,
    versus: (times, pre, last, fastest) =>
      `Das ist etwa das ${n1(times)}-Fache des vorindustriellen Werts (etwa ${f.int(pre)} ppb im Jahr 1750)${last ? `. ${last.year} stieg der Jahresmittelwert um ${n1(last.rise)} ppb` : ''}${fastest ? `; der stärkste gemessene Anstieg waren ${n1(fastest.rise)} ppb im Jahr ${fastest.year}` : ''}.`,
    sameMonth: (a, b) =>
      `Im Vergleich zum selben Monat früher: ${[a && `${signed(a.v)} ppb gegenüber ${month(a.year, a.month)}`, b && `${signed(b.v)} ppb gegenüber ${month(b.year, b.month)}`].filter(Boolean).join('; ')}.`,
    chartLabel: (a, ay, b, by) => `Das weltweite Methan stieg von ${f.int(a)} ppb im Jahr ${ay} auf ${f.int(b)} ppb im Jahr ${by}`,
    chartCaption: (a, b) =>
      `Weltweiter Monatsmittelwert (dünne Linie) und Trend ohne Jahresgang (dicke Linie), in ppb (Milliardstel), ${a} bis ${b}.`,
    riseHeading: 'Wie schnell es steigt',
    riseIntro:
      'Jeder Balken zeigt, um wie viel der Jahresmittelwert gegenüber dem Vorjahr gestiegen ist. Auf diese Wachstumsrate achten die Fachleute: Um das Jahr 2000 fiel sie fast auf null, seit 2007 ist sie viel höher.',
    riseLabel: (a, b, max, y) =>
      `Jährlicher Anstieg des Methans, ${a} bis ${b}; der größte waren ${n1(max)} ppb im Jahr ${y}. Die Tabelle unten listet jedes Jahr auf.`,
    riseCaption: 'Jährlicher Anstieg in ppb (Milliardstel); das Rekordjahr ist hervorgehoben.',
    decadeHeading: 'Durchschnittlicher Anstieg pro Jahr, nach Jahrzehnten',
    decade: (d, partial, years) => `${d}er${partial ? ` (bisher ${years} ${years === 1 ? 'Jahr' : 'Jahre'})` : ''}`,
    perYear: (v) => `${signed(v)} ppb pro Jahr`,
    lastYears: (n) => `Die letzten ${n} Jahre`,
    tableLast: 'Jahrestabelle Methan, letzte Jahre, scrollbar',
    tableAll: 'Jahrestabelle Methan, alle Jahre, scrollbar',
    showAll: (y) => `Alle Jahre seit ${y} zeigen`,
    cols: { year: 'Jahr', mean: 'Mittelwert (ppb)', rise: 'Anstieg (ppb)' },
    whyHeading: 'Warum Methan wichtig ist',
    why1: 'Methan hält pro Molekül weit mehr Wärme zurück als Kohlendioxid, wird aber in etwa einem Jahrzehnt abgebaut; weniger Methan bremst die Erwärmung deshalb schnell. Es stammt aus Feuchtgebieten, von Nutztieren, aus Reisfeldern, Deponien und Lecks bei Öl, Gas und Kohle. Anfang der 2000er-Jahre stieg der Gehalt kaum, ab 2007 wieder deutlich, mit Rekordsprüngen 2020 und 2021; Fachleute führen einen Großteil des jüngsten Anstiegs auf Mikroben in warmen, nassen tropischen Feuchtgebieten und in der Landwirtschaft zurück, dazu kommen fossile Brennstoffe und Abfälle.',
    why2: 'Kohlendioxid finden Sie auf der [Klimaseite (auf Englisch)](/climate), und wie Kohlenstoff zwischen Luft, Land und Meer wandert, im [Kohlenstoffkreislauf (auf Englisch)](/carbon-cycle).',
    credit:
      'Daten: NOAA Global Monitoring Laboratory, weltweiter Monatsmittelwert des Methans an den Meeresstationen seines kooperativen Luftprobennetzes (Lan, Thoning und Dlugokencky). Die neuesten Monate sind vorläufig und können sich ändern. Vorindustrieller Wert: Sechster Sachstandsbericht des IPCC.',
    faq: [
      {
        q: 'Warum ist Methan wichtig?',
        a: 'Über 20 Jahre hält Methan etwa 80-mal mehr Wärme zurück als CO2, wird aber in etwa einem Jahrzehnt abgebaut. Es hat bisher rund ein Drittel der Erwärmung verursacht. Quellen sind Feuchtgebiete, Landwirtschaft, Deponien sowie Öl und Gas.',
      },
      {
        q: 'Wie schnell steigt Methan?',
        a: 'Der jährliche Anstieg fiel um das Jahr 2000 fast auf null, zog ab 2007 wieder an und erreichte 2020 und 2021 Rekorde. Das Balkendiagramm zeigt den Anstieg jedes Jahres seit Beginn der weltweiten NOAA-Messreihe, die Liste den Mittelwert jedes Jahrzehnts.',
      },
    ],
  };
})();

const fr: MethaneMessages = (() => {
  const { f, n1, signed, month } = local('fr');
  return {
    path: '/fr/methane-atmosphere',
    metaTitle: 'Méthane dans l’atmosphère : le relevé mondial de la NOAA',
    description:
      'Le méthane dans l’air du monde entier, sa hausse chaque année et pourquoi il compte pour le réchauffement, d’après les prélèvements d’air de la NOAA depuis 1983.',
    crumb: 'Méthane',
    title: 'Le méthane dans l’atmosphère',
    lede: 'La quantité de méthane dans l’air du monde entier, la vitesse à laquelle elle augmente et pourquoi c’est important, d’après le réseau mondial de prélèvements d’air de la NOAA.',
    loading: 'Chargement du relevé de méthane de la NOAA…',
    unavailable: 'Le relevé de méthane n’est pas disponible',
    retry: 'Réessayer',
    httpError: (s) => `Le relevé de méthane de la NOAA n’a pas pu être chargé (HTTP ${s}).`,
    badFile: 'Le fichier de méthane de la NOAA était vide ou dans un format inattendu.',
    failed: 'Le relevé de méthane de la NOAA n’a pas pu être chargé. Réessayez plus tard.',
    n1,
    signed,
    month,
    headline: (v, y, m) => `${n1(v)} parties par milliard en ${month(y, m)}`,
    versus: (times, pre, last, fastest) =>
      `C’est environ ${n1(times)} fois le niveau d’avant l’ère industrielle (environ ${f.int(pre)} ppb en 1750)${last ? `. En ${last.year}, la moyenne annuelle a augmenté de ${n1(last.rise)} ppb` : ''}${fastest ? ` ; la plus forte hausse enregistrée a été de ${n1(fastest.rise)} ppb, en ${fastest.year}` : ''}.`,
    sameMonth: (a, b) =>
      `Par rapport au même mois d’autres années : ${[a && `${signed(a.v)} ppb par rapport à ${month(a.year, a.month)}`, b && `${signed(b.v)} ppb par rapport à ${month(b.year, b.month)}`].filter(Boolean).join(' ; ')}.`,
    chartLabel: (a, ay, b, by) => `Le méthane mondial est passé de ${f.int(a)} parties par milliard en ${ay} à ${f.int(b)} en ${by}`,
    chartCaption: (a, b) =>
      `Moyenne mondiale mensuelle (trait fin) et tendance sans le cycle saisonnier (trait épais), en parties par milliard, de ${a} à ${b}.`,
    riseHeading: 'À quelle vitesse il augmente',
    riseIntro:
      'Chaque barre montre de combien la moyenne de l’année a augmenté par rapport à l’année précédente. C’est ce taux de croissance que suivent les scientifiques : il est tombé presque à zéro vers 2000 et il est bien plus élevé depuis 2007.',
    riseLabel: (a, b, max, y) =>
      `Hausse annuelle du méthane, de ${a} à ${b} ; la plus forte a été de ${n1(max)} parties par milliard en ${y}. Le tableau ci-dessous donne chaque année.`,
    riseCaption: 'Hausse annuelle en parties par milliard (ppb) ; l’année record est mise en évidence.',
    decadeHeading: 'Hausse moyenne par an, par décennie',
    decade: (d, partial, years) => `Années ${d}${partial ? ` (${years} ${years < 2 ? 'an' : 'ans'} pour l’instant)` : ''}`,
    perYear: (v) => `${signed(v)} ppb par an`,
    lastYears: (n) => `Les ${n} dernières années`,
    tableLast: 'Tableau annuel du méthane, dernières années, défilant',
    tableAll: 'Tableau annuel du méthane, toutes les années, défilant',
    showAll: (y) => `Afficher toutes les années depuis ${y}`,
    cols: { year: 'Année', mean: 'Moyenne (ppb)', rise: 'Hausse (ppb)' },
    whyHeading: 'Pourquoi le méthane compte',
    why1: 'Le méthane retient bien plus de chaleur que le dioxyde de carbone, molécule pour molécule, mais il se décompose en une dizaine d’années : le réduire freine donc vite le réchauffement. Il provient des zones humides, de l’élevage, des rizières, des décharges et des fuites liées au pétrole, au gaz et au charbon. Les niveaux ont à peine augmenté au début des années 2000, puis sont repartis à la hausse dès 2007, avec des bonds records en 2020 et 2021 ; les scientifiques attribuent une grande part de la hausse récente aux microbes des zones humides tropicales chaudes et de l’agriculture, les combustibles fossiles et les déchets en ajoutant encore.',
    why2: 'Le dioxyde de carbone est sur la [page climat (en anglais)](/climate), et le trajet du carbone entre l’air, les terres et la mer sur le [cycle du carbone (en anglais)](/carbon-cycle).',
    credit:
      'Données : NOAA Global Monitoring Laboratory, moyenne mondiale mensuelle du méthane aux stations marines de surface de son réseau coopératif de prélèvements d’air (Lan, Thoning et Dlugokencky). Les mois les plus récents sont provisoires et peuvent changer. Niveau préindustriel : sixième rapport d’évaluation du GIEC.',
    faq: [
      {
        q: 'Pourquoi le méthane est-il important ?',
        a: 'Sur 20 ans, le méthane retient environ 80 fois plus de chaleur que le CO2, même s’il se décompose en une dizaine d’années. Il a causé à peu près un tiers du réchauffement jusqu’ici. Ses sources sont notamment les zones humides, l’agriculture, les décharges et l’industrie pétrolière et gazière.',
      },
      {
        q: 'À quelle vitesse le méthane augmente-t-il ?',
        a: 'La hausse annuelle est tombée presque à zéro vers 2000, est repartie à partir de 2007 et a battu des records en 2020 et 2021. Le diagramme en barres montre la hausse de chaque année depuis le début du relevé mondial de la NOAA, et la liste donne la moyenne de chaque décennie.',
      },
    ],
  };
})();

export const METHANE_MESSAGES: Record<Locale, MethaneMessages> = { en, es, pt, de, fr };
