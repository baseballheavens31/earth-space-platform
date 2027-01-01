/** Gravitational-wave alerts (/gravitational-waves and twins). */
import type { Faq } from '../../lib/faqs';
import type { Locale } from '../locales';

/** How rare a chance false alarm is, as falseAlarmWords() in lib/serverCopies sorts it. */
export type FarKind = 'unknown' | 'million' | 'years' | 'month' | 'year';

export interface GwMessages {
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
  quiet: (days: string) => string;
  latest: (date: string) => string;
  summary: (sig: number, all: number) => string;
  lastAlert: (id: string, date: string) => string;
  sigHeading: string;
  noneSig: string;
  group: Record<string, string>;
  aSignal: string;
  likely: (what: string, detectors: string, far: string) => string;
  kind: Record<string, string>;
  /** withChance: the sentence form ("… by chance"); without: the table form. */
  far: (kind: FarKind, n: string, withChance: boolean) => string;
  monthHeading: string;
  monthText: (cbc: number, burst: number) => string;
  monthRow: (sig: number, low: number) => string;
  monthLegend: (n: number) => string;
  allHeading: string;
  showAll: (n: string) => string;
  tableAria: string;
  tableCaption: string;
  cols: { alert: string; date: string; kind: string; detectors: string; far: string };
  significantMark: string;
  countHeading: string;
  countText: (total: string, name: string, released: string) => string;
  catalogAria: string;
  catalogCaption: string;
  catalogCols: { name: string; released: string; covers: string; added: string; total: string };
  runsAria: string;
  runsCaption: string;
  runsCols: { run: string; from: string; to: string };
  /** The English catalogue "covers" words and date range words, translated. */
  covers: Record<string, string>;
  yearRange: (a: string, b: string) => string;
  countNote: string;
  howHeading: string;
  how: string;
  timeline: string;
  credit: string;
  faq: Faq[];
}

const en: GwMessages = {
  path: '/gravitational-waves',
  metaTitle: 'Gravitational waves: the latest LIGO, Virgo and KAGRA alerts',
  description:
    'Public LIGO, Virgo and KAGRA alerts: when black holes or neutron stars merged, how sure scientists are, alerts per month and how many have been detected.',
  home: 'Home',
  crumbParent: 'Solar system',
  crumb: 'Gravitational waves',
  title: 'Gravitational waves',
  lede: 'Ripples in space itself from colliding black holes and neutron stars, picked up by the LIGO, Virgo and KAGRA detectors. These are their public alerts, newest first.',
  loading: 'Loading alerts…',
  unavailable: 'Alerts are unavailable',
  quiet: (d) => `No new alerts for ${d} days: the detectors are between observing runs`,
  latest: (d) => `Latest alert ${d}`,
  summary: (s, a) =>
    `${s} of the ${a} most recent alerts were significant, meaning a chance false alarm would be rarer than about once a month. The rest are weak candidates that are shared so telescopes can look quickly, and most will turn out to be noise.`,
  lastAlert: (id, d) => ` The last alert, ${id}, came on ${d}. Alerts resume when the detectors start their next run.`,
  sigHeading: 'Significant alerts',
  noneSig: 'None among the latest alerts.',
  group: { CBC: 'merging black holes or neutron stars', Burst: 'a short burst of unknown origin' },
  aSignal: 'a signal',
  likely: (w, d, f) => `Likely ${w}, seen by ${d}. False alarm ${f}.`,
  kind: { CBC: 'Merger', Burst: 'Burst' },
  far: () => '',
  monthHeading: 'Alerts per month',
  monthText: (c, b) =>
    `Among the alerts listed here, ${c} significant ${c === 1 ? 'one was' : 'ones were'} from merging pairs and ${b} from unexplained bursts. Months with no alerts are gaps between runs or pauses for maintenance.`,
  monthRow: (s, l) => `${s} + ${l} weak`,
  monthLegend: (n) => `Dark: significant alerts. Light: weak candidates. The last ${n} months of the alerts listed are shown.`,
  allHeading: 'Every recent alert',
  showAll: (n) => `Show all ${n} alerts, weak ones included`,
  tableAria: 'Gravitational-wave alerts, scrollable',
  tableCaption: 'Recent gravitational-wave alerts, newest first, retracted ones left out',
  cols: { alert: 'Alert', date: 'Date (UTC)', kind: 'Kind', detectors: 'Detectors', far: 'False alarm by chance' },
  significantMark: ' (significant)',
  countHeading: 'How many have been detected',
  countText: (t, n, r) =>
    `${t} confident detections in all, as of the ${n} catalogue (${r}), which completes the fourth observing run. Alerts are the first word; each one is checked again months later, and only those that hold up go into the catalogue, so the totals below differ from the alert counts above.`,
  catalogAria: 'Catalogue releases, scrollable',
  catalogCaption: 'Gravitational-Wave Transient Catalog releases and their detections',
  catalogCols: { name: 'Catalogue', released: 'Released', covers: 'Covers', added: 'New events', total: 'Total' },
  runsAria: 'Observing runs, scrollable',
  runsCaption: 'Observing runs of the detectors',
  runsCols: { run: 'Run', from: 'From', to: 'To' },
  covers: {},
  yearRange: (a, b) => `${a} to ${b}`,
  countNote:
    'Counts are events with at least an even chance of being real, as published in the LIGO, Virgo and KAGRA collaborations’ catalogue papers. The GWTC-4.0 release did not give a running total. Almost all are pairs of black holes; only a handful involve neutron stars.',
  howHeading: 'How the detectors work',
  how: 'Each detector splits a laser beam down two arms several kilometres long and recombines it. A passing gravitational wave stretches one arm and squeezes the other by far less than the width of a proton, enough to shift the light pattern. Seeing the same signal at sites thousands of kilometres apart rules out local shaking and shows roughly where in the sky it came from. The first detection, in September 2015, was two black holes merging 1.3 billion light years away.',
  timeline: 'Black holes like these formed from stars over billions of years; see that story on the [cosmic timeline](/cosmic-timeline).',
  credit:
    'Data: GraceDB public alerts from the LIGO Scientific Collaboration, the Virgo Collaboration and the KAGRA Collaboration, copied every 6 hours. Significance as labelled by the collaboration; retracted alerts are left out.',
  faq: [],
};

const es: GwMessages = {
  path: '/es/ondas-gravitacionales',
  metaTitle: 'Ondas gravitacionales: últimas alertas de LIGO, Virgo y KAGRA',
  description:
    'Las alertas públicas de LIGO, Virgo y KAGRA: cuándo se fusionaron agujeros negros o estrellas de neutrones, su fiabilidad y cuántas se han detectado.',
  home: 'Inicio',
  crumbParent: 'Sistema solar',
  crumb: 'Ondas gravitacionales',
  title: 'Ondas gravitacionales',
  lede: 'Ondulaciones del propio espacio causadas por choques de agujeros negros y estrellas de neutrones, captadas por los detectores LIGO, Virgo y KAGRA. Estas son sus alertas públicas, de la más reciente a la más antigua.',
  loading: 'Cargando las alertas…',
  unavailable: 'Las alertas no están disponibles',
  quiet: (d) => `Ninguna alerta nueva desde hace ${d} días: los detectores están entre dos campañas de observación`,
  latest: (d) => `Última alerta: ${d}`,
  summary: (s, a) =>
    `${s} de las ${a} alertas más recientes ${s === 1 ? 'fue significativa' : 'fueron significativas'}: una falsa alarma por azar sería más rara que una vez al mes. Las demás son candidatas débiles que se comparten para que los telescopios puedan mirar enseguida, y la mayoría resultará ser ruido.`,
  lastAlert: (id, d) => ` La última alerta, ${id}, llegó el ${d}. Las alertas volverán cuando los detectores empiecen su próxima campaña.`,
  sigHeading: 'Alertas significativas',
  noneSig: 'Ninguna entre las últimas alertas.',
  group: { CBC: 'la fusión de agujeros negros o estrellas de neutrones', Burst: 'un breve estallido de origen desconocido' },
  aSignal: 'una señal',
  likely: (w, d, f) => `Probablemente ${w}. Detectores: ${d}. Falsa alarma: ${f}.`,
  kind: { CBC: 'Fusión', Burst: 'Estallido' },
  far: (k, n, c) =>
    k === 'unknown'
      ? 'frecuencia de falsas alarmas desconocida'
      : k === 'million'
        ? `menos de una vez cada millón de años${c ? ' por azar' : ''}`
        : k === 'years'
          ? `alrededor de una vez cada ${n} años${c ? ' por azar' : ''}`
          : k === 'month'
            ? `unas ${n} veces al mes${c ? ' por azar' : ''}`
            : `unas ${n} veces al año${c ? ' por azar' : ''}`,
  monthHeading: 'Alertas por mes',
  monthText: (c, b) =>
    `De las alertas de esta lista, ${c === 1 ? '1 significativa procedía' : `${c} significativas procedían`} de la fusión de parejas y ${b} de estallidos sin explicación. Los meses sin alertas son pausas entre campañas o paradas por mantenimiento.`,
  monthRow: (s, l) => `${s} + ${l} ${l === 1 ? 'débil' : 'débiles'}`,
  monthLegend: (n) => `Oscuro: alertas significativas. Claro: candidatas débiles. Se muestran los últimos ${n} meses de las alertas de la lista.`,
  allHeading: 'Todas las alertas recientes',
  showAll: (n) => `Ver las ${n} alertas, también las débiles`,
  tableAria: 'Alertas de ondas gravitacionales, con desplazamiento',
  tableCaption: 'Alertas recientes de ondas gravitacionales, de la más nueva a la más antigua, sin las retiradas',
  cols: { alert: 'Alerta', date: 'Fecha (UTC)', kind: 'Tipo', detectors: 'Detectores', far: 'Falsa alarma por azar' },
  significantMark: ' (significativa)',
  countHeading: 'Cuántas se han detectado',
  countText: (t, n, r) =>
    `${t} detecciones fiables en total, según el catálogo ${n} (${r}), que completa la cuarta campaña de observación. Las alertas son el primer aviso; cada una se vuelve a comprobar meses después y solo las que se confirman entran en el catálogo, por eso los totales de abajo no coinciden con las cifras de alertas de arriba.`,
  catalogAria: 'Publicaciones del catálogo, con desplazamiento',
  catalogCaption: 'Publicaciones del Gravitational-Wave Transient Catalog y sus detecciones',
  catalogCols: { name: 'Catálogo', released: 'Publicado', covers: 'Abarca', added: 'Eventos nuevos', total: 'Total' },
  runsAria: 'Campañas de observación, con desplazamiento',
  runsCaption: 'Campañas de observación de los detectores',
  runsCols: { run: 'Campaña', from: 'Desde', to: 'Hasta' },
  covers: { 'O1 and O2': 'O1 y O2', O3: 'O3', 'O4, first part': 'O4, primera parte', 'O4, second part': 'O4, segunda parte', 'O4, final part': 'O4, parte final' },
  yearRange: (a, b) => `de ${a} a ${b}`,
  countNote:
    'Se cuentan los eventos con al menos un 50 % de probabilidad de ser reales, según los artículos de catálogo de las colaboraciones LIGO, Virgo y KAGRA. La versión GWTC-4.0 no dio un total acumulado. Casi todos son parejas de agujeros negros; solo unos pocos incluyen estrellas de neutrones.',
  howHeading: 'Cómo funcionan los detectores',
  how: 'Cada detector divide un rayo láser en dos brazos de varios kilómetros de largo y luego lo vuelve a juntar. Una onda gravitacional al pasar estira un brazo y encoge el otro muchísimo menos que el ancho de un protón, lo suficiente para alterar el patrón de luz. Ver la misma señal en lugares separados por miles de kilómetros descarta las vibraciones locales e indica más o menos de qué parte del cielo llegó. La primera detección, en septiembre de 2015, fue la fusión de dos agujeros negros a 1300 millones de años luz.',
  timeline: 'Agujeros negros como estos se formaron a partir de estrellas a lo largo de miles de millones de años; esa historia está en la [línea del tiempo cósmica](/cosmic-timeline).',
  credit:
    'Datos: alertas públicas de GraceDB de la LIGO Scientific Collaboration, la Virgo Collaboration y la KAGRA Collaboration, copiadas cada 6 horas. La significancia es la que indica la colaboración; las alertas retiradas no se incluyen.',
  faq: [
    {
      q: '¿Qué son las ondas gravitacionales?',
      a: 'Ondulaciones del espacio-tiempo producidas por objetos muy masivos que se aceleran, como dos agujeros negros o estrellas de neutrones al fusionarse. LIGO las detectó por primera vez en 2015, lo que le valió el Premio Nobel de Física de 2017.',
    },
    {
      q: '¿Cuántas ondas gravitacionales se han detectado?',
      a: 'Unas 490 detecciones fiables según el catálogo GWTC-6.0, publicado en diciembre de 2026, que completa la cuarta campaña de observación (de mayo de 2023 a noviembre de 2025). Casi todas son fusiones de parejas de agujeros negros.',
    },
    {
      q: '¿Con qué frecuencia se detectan ondas gravitacionales?',
      a: 'Durante una campaña de observación, LIGO, Virgo y KAGRA emiten alertas de candidatas cada pocos días. Entre campañas, mientras se mejoran los detectores, no hay ninguna.',
    },
  ],
};

const pt: GwMessages = {
  path: '/pt/ondas-gravitacionais',
  metaTitle: 'Ondas gravitacionais: últimos alertas do LIGO, Virgo e KAGRA',
  description:
    'Os alertas públicos do LIGO, Virgo e KAGRA: quando buracos negros ou estrelas de nêutrons se fundiram, a confiança em cada um e quantos já foram detectados.',
  home: 'Início',
  crumbParent: 'Sistema Solar',
  crumb: 'Ondas gravitacionais',
  title: 'Ondas gravitacionais',
  lede: 'Ondulações no próprio espaço causadas pela colisão de buracos negros e estrelas de nêutrons, captadas pelos detectores LIGO, Virgo e KAGRA. Estes são os alertas públicos deles, do mais novo para o mais antigo.',
  loading: 'Carregando os alertas…',
  unavailable: 'Os alertas estão indisponíveis',
  quiet: (d) => `Nenhum alerta novo há ${d} dias: os detectores estão entre duas campanhas de observação`,
  latest: (d) => `Último alerta: ${d}`,
  summary: (s, a) =>
    `${s} dos ${a} alertas mais recentes ${s === 1 ? 'foi significativo' : 'foram significativos'}: um alarme falso por acaso seria mais raro do que cerca de uma vez por mês. Os outros são candidatos fracos, divulgados para que os telescópios possam olhar logo, e a maioria vai se revelar ruído.`,
  lastAlert: (id, d) => ` O último alerta, ${id}, chegou em ${d}. Os alertas voltam quando os detectores começarem a próxima campanha.`,
  sigHeading: 'Alertas significativos',
  noneSig: 'Nenhum entre os últimos alertas.',
  group: { CBC: 'a fusão de buracos negros ou estrelas de nêutrons', Burst: 'um breve surto de origem desconhecida' },
  aSignal: 'um sinal',
  likely: (w, d, f) => `Provavelmente ${w}. Detectores: ${d}. Alarme falso: ${f}.`,
  kind: { CBC: 'Fusão', Burst: 'Surto' },
  far: (k, n, c) =>
    k === 'unknown'
      ? 'frequência de alarmes falsos desconhecida'
      : k === 'million'
        ? `menos de uma vez a cada milhão de anos${c ? ' por acaso' : ''}`
        : k === 'years'
          ? `cerca de uma vez a cada ${n} anos${c ? ' por acaso' : ''}`
          : k === 'month'
            ? `cerca de ${n} vezes por mês${c ? ' por acaso' : ''}`
            : `cerca de ${n} vezes por ano${c ? ' por acaso' : ''}`,
  monthHeading: 'Alertas por mês',
  monthText: (c, b) =>
    `Entre os alertas desta lista, ${c === 1 ? '1 significativo veio' : `${c} significativos vieram`} da fusão de pares e ${b} de surtos sem explicação. Meses sem alertas são intervalos entre campanhas ou pausas para manutenção.`,
  monthRow: (s, l) => `${s} + ${l} ${l === 1 ? 'fraco' : 'fracos'}`,
  monthLegend: (n) => `Escuro: alertas significativos. Claro: candidatos fracos. Aparecem os últimos ${n} meses dos alertas da lista.`,
  allHeading: 'Todos os alertas recentes',
  showAll: (n) => `Mostrar os ${n} alertas, incluindo os fracos`,
  tableAria: 'Alertas de ondas gravitacionais, com rolagem',
  tableCaption: 'Alertas recentes de ondas gravitacionais, do mais novo para o mais antigo, sem os retirados',
  cols: { alert: 'Alerta', date: 'Data (UTC)', kind: 'Tipo', detectors: 'Detectores', far: 'Alarme falso por acaso' },
  significantMark: ' (significativo)',
  countHeading: 'Quantas já foram detectadas',
  countText: (t, n, r) =>
    `${t} detecções confiáveis ao todo, segundo o catálogo ${n} (${r}), que completa a quarta campanha de observação. Os alertas são o primeiro aviso; cada um é conferido de novo meses depois, e só os que se confirmam entram no catálogo, por isso os totais abaixo são diferentes das contagens de alertas acima.`,
  catalogAria: 'Versões do catálogo, com rolagem',
  catalogCaption: 'Versões do Gravitational-Wave Transient Catalog e suas detecções',
  catalogCols: { name: 'Catálogo', released: 'Publicado', covers: 'Abrange', added: 'Eventos novos', total: 'Total' },
  runsAria: 'Campanhas de observação, com rolagem',
  runsCaption: 'Campanhas de observação dos detectores',
  runsCols: { run: 'Campanha', from: 'De', to: 'Até' },
  covers: { 'O1 and O2': 'O1 e O2', O3: 'O3', 'O4, first part': 'O4, primeira parte', 'O4, second part': 'O4, segunda parte', 'O4, final part': 'O4, parte final' },
  yearRange: (a, b) => `de ${a} a ${b}`,
  countNote:
    'Contam-se os eventos com pelo menos 50% de chance de serem reais, como publicados nos artigos de catálogo das colaborações LIGO, Virgo e KAGRA. A versão GWTC-4.0 não trouxe um total acumulado. Quase todos são pares de buracos negros; só alguns poucos envolvem estrelas de nêutrons.',
  howHeading: 'Como os detectores funcionam',
  how: 'Cada detector divide um feixe de laser em dois braços de vários quilômetros e depois o junta de novo. Uma onda gravitacional que passa estica um braço e encolhe o outro muito menos que a largura de um próton, o suficiente para mudar o padrão de luz. Ver o mesmo sinal em lugares a milhares de quilômetros de distância descarta tremores locais e mostra mais ou menos de que parte do céu ele veio. A primeira detecção, em setembro de 2015, foi a fusão de dois buracos negros a 1,3 bilhão de anos-luz.',
  timeline: 'Buracos negros como esses se formaram a partir de estrelas ao longo de bilhões de anos; veja essa história na [linha do tempo cósmica](/cosmic-timeline).',
  credit:
    'Dados: alertas públicos do GraceDB da LIGO Scientific Collaboration, da Virgo Collaboration e da KAGRA Collaboration, copiados a cada 6 horas. Significância como indicada pela colaboração; alertas retirados ficam de fora.',
  faq: [
    {
      q: 'O que são ondas gravitacionais?',
      a: 'Ondulações no espaço-tempo produzidas por objetos muito massivos em aceleração, como dois buracos negros ou estrelas de nêutrons se fundindo. Foram detectadas pela primeira vez em 2015 pelo LIGO, que ganhou o Prêmio Nobel de Física de 2017.',
    },
    {
      q: 'Quantas ondas gravitacionais já foram detectadas?',
      a: 'Cerca de 490 detecções confiáveis, segundo o catálogo GWTC-6.0, publicado em dezembro de 2026, que completa a quarta campanha de observação (de maio de 2023 a novembro de 2025). Quase todas são fusões de pares de buracos negros.',
    },
    {
      q: 'Com que frequência as ondas gravitacionais são detectadas?',
      a: 'Durante uma campanha de observação, o LIGO, o Virgo e o KAGRA emitem alertas de candidatos a cada poucos dias. Entre as campanhas, quando os detectores estão sendo aprimorados, não há nenhum.',
    },
  ],
};

const de: GwMessages = {
  path: '/de/gravitationswellen',
  metaTitle: 'Gravitationswellen: aktuelle Meldungen von LIGO, Virgo und KAGRA',
  description:
    'Die öffentlichen Meldungen von LIGO, Virgo und KAGRA: wann Schwarze Löcher oder Neutronensterne verschmolzen, wie sicher das ist und wie viele es schon gibt.',
  home: 'Startseite',
  crumbParent: 'Sonnensystem',
  crumb: 'Gravitationswellen',
  title: 'Gravitationswellen',
  lede: 'Wellen im Raum selbst, ausgelöst von kollidierenden Schwarzen Löchern und Neutronensternen und aufgefangen von den Detektoren LIGO, Virgo und KAGRA. Hier sind ihre öffentlichen Meldungen, die neuesten zuerst.',
  loading: 'Meldungen werden geladen …',
  unavailable: 'Die Meldungen sind nicht verfügbar',
  quiet: (d) => `Seit ${d} Tagen keine neuen Meldungen: Die Detektoren sind zwischen zwei Beobachtungsläufen`,
  latest: (d) => `Letzte Meldung: ${d}`,
  summary: (s, a) =>
    `${s} der ${a} neuesten Meldungen ${s === 1 ? 'war signifikant' : 'waren signifikant'}: Ein zufälliger Fehlalarm wäre seltener als etwa einmal im Monat. Die übrigen sind schwache Kandidaten, die geteilt werden, damit Teleskope schnell hinschauen können; die meisten werden sich als Rauschen herausstellen.`,
  lastAlert: (id, d) => ` Die letzte Meldung, ${id}, kam am ${d}. Neue Meldungen gibt es wieder, wenn die Detektoren ihren nächsten Lauf beginnen.`,
  sigHeading: 'Signifikante Meldungen',
  noneSig: 'Keine unter den letzten Meldungen.',
  group: { CBC: 'verschmelzende Schwarze Löcher oder Neutronensterne', Burst: 'ein kurzer Ausbruch unbekannter Herkunft' },
  aSignal: 'ein Signal',
  likely: (w, d, f) => `Wahrscheinlich ${w}, registriert von ${d}. Fehlalarm: ${f}.`,
  kind: { CBC: 'Verschmelzung', Burst: 'Ausbruch' },
  far: (k, n, c) =>
    k === 'unknown'
      ? 'Fehlalarmrate unbekannt'
      : k === 'million'
        ? `${c ? 'zufällig ' : ''}seltener als einmal in einer Million Jahren`
        : k === 'years'
          ? `${c ? 'zufällig ' : ''}etwa einmal in ${n} Jahren`
          : k === 'month'
            ? `${c ? 'zufällig ' : ''}etwa ${n}-mal im Monat`
            : `${c ? 'zufällig ' : ''}etwa ${n}-mal im Jahr`,
  monthHeading: 'Meldungen pro Monat',
  monthText: (c, b) =>
    `Von den hier aufgeführten Meldungen ${c === 1 ? 'stammte 1 signifikante' : `stammten ${c} signifikante`} von verschmelzenden Paaren und ${b} von unerklärten Ausbrüchen. Monate ohne Meldungen sind Lücken zwischen Läufen oder Wartungspausen.`,
  monthRow: (s, l) => `${s} + ${l} schwach`,
  monthLegend: (n) => `Dunkel: signifikante Meldungen. Hell: schwache Kandidaten. Gezeigt werden die letzten ${n} Monate der aufgeführten Meldungen.`,
  allHeading: 'Alle neueren Meldungen',
  showAll: (n) => `Alle ${n} Meldungen zeigen, auch die schwachen`,
  tableAria: 'Gravitationswellen-Meldungen, scrollbar',
  tableCaption: 'Neuere Gravitationswellen-Meldungen, die neuesten zuerst, ohne zurückgezogene',
  cols: { alert: 'Meldung', date: 'Datum (UTC)', kind: 'Art', detectors: 'Detektoren', far: 'Zufälliger Fehlalarm' },
  significantMark: ' (signifikant)',
  countHeading: 'Wie viele nachgewiesen wurden',
  countText: (t, n, r) =>
    `Insgesamt ${t} sichere Nachweise laut Katalog ${n} (${r}), der den vierten Beobachtungslauf abschließt. Meldungen sind nur der erste Hinweis; jede wird Monate später erneut geprüft, und nur was sich bestätigt, kommt in den Katalog. Deshalb weichen die Summen unten von den Meldungszahlen oben ab.`,
  catalogAria: 'Katalogversionen, scrollbar',
  catalogCaption: 'Versionen des Gravitational-Wave Transient Catalog und ihre Nachweise',
  catalogCols: { name: 'Katalog', released: 'Erschienen', covers: 'Umfasst', added: 'Neue Ereignisse', total: 'Gesamt' },
  runsAria: 'Beobachtungsläufe, scrollbar',
  runsCaption: 'Beobachtungsläufe der Detektoren',
  runsCols: { run: 'Lauf', from: 'Von', to: 'Bis' },
  covers: { 'O1 and O2': 'O1 und O2', O3: 'O3', 'O4, first part': 'O4, erster Teil', 'O4, second part': 'O4, zweiter Teil', 'O4, final part': 'O4, letzter Teil' },
  yearRange: (a, b) => `${a} bis ${b}`,
  countNote:
    'Gezählt sind Ereignisse, die mit mindestens 50 % Wahrscheinlichkeit echt sind, wie in den Katalogartikeln der LIGO-, Virgo- und KAGRA-Kollaborationen veröffentlicht. Die Version GWTC-4.0 nannte keine Gesamtzahl. Fast alle sind Paare Schwarzer Löcher; nur eine Handvoll betrifft Neutronensterne.',
  howHeading: 'Wie die Detektoren funktionieren',
  how: 'Jeder Detektor teilt einen Laserstrahl auf zwei mehrere Kilometer lange Arme auf und führt ihn wieder zusammen. Eine durchlaufende Gravitationswelle dehnt den einen Arm und staucht den anderen, um viel weniger als die Breite eines Protons, aber genug, um das Lichtmuster zu verschieben. Dasselbe Signal an Standorten Tausende Kilometer voneinander entfernt schließt örtliche Erschütterungen aus und zeigt ungefähr, aus welcher Himmelsrichtung es kam. Der erste Nachweis im September 2015 war die Verschmelzung zweier Schwarzer Löcher in 1,3 Milliarden Lichtjahren Entfernung.',
  timeline: 'Solche Schwarzen Löcher entstanden über Milliarden Jahre aus Sternen; diese Geschichte erzählt die [kosmische Zeitleiste](/cosmic-timeline).',
  credit:
    'Daten: öffentliche GraceDB-Meldungen der LIGO Scientific Collaboration, der Virgo Collaboration und der KAGRA Collaboration, alle 6 Stunden kopiert. Signifikanz wie von der Kollaboration angegeben; zurückgezogene Meldungen sind nicht enthalten.',
  faq: [
    {
      q: 'Was sind Gravitationswellen?',
      a: 'Wellen in der Raumzeit, die entstehen, wenn sehr massereiche Objekte beschleunigt werden, etwa wenn zwei Schwarze Löcher oder Neutronensterne verschmelzen. LIGO wies sie 2015 erstmals nach; dafür gab es 2017 den Nobelpreis für Physik.',
    },
    {
      q: 'Wie viele Gravitationswellen wurden nachgewiesen?',
      a: 'Etwa 490 sichere Nachweise laut Katalog GWTC-6.0, erschienen im Dezember 2026, der den vierten Beobachtungslauf abschließt (Mai 2023 bis November 2025). Fast alle sind verschmelzende Paare Schwarzer Löcher.',
    },
    {
      q: 'Wie oft werden Gravitationswellen nachgewiesen?',
      a: 'Während eines Beobachtungslaufs geben LIGO, Virgo und KAGRA alle paar Tage Kandidatenmeldungen heraus. Zwischen den Läufen, wenn die Detektoren verbessert werden, gibt es keine.',
    },
  ],
};

const fr: GwMessages = {
  path: '/fr/ondes-gravitationnelles',
  metaTitle: 'Ondes gravitationnelles : dernières alertes LIGO, Virgo et KAGRA',
  description:
    'Les alertes publiques de LIGO, Virgo et KAGRA : quand des trous noirs ou des étoiles à neutrons ont fusionné, leur fiabilité et combien ont été détectées.',
  home: 'Accueil',
  crumbParent: 'Système solaire',
  crumb: 'Ondes gravitationnelles',
  title: 'Ondes gravitationnelles',
  lede: 'Des vaguelettes dans l’espace lui-même, nées de collisions de trous noirs et d’étoiles à neutrons, captées par les détecteurs LIGO, Virgo et KAGRA. Voici leurs alertes publiques, les plus récentes d’abord.',
  loading: 'Chargement des alertes…',
  unavailable: 'Les alertes sont indisponibles',
  quiet: (d) => `Aucune nouvelle alerte depuis ${d} jours : les détecteurs sont entre deux campagnes d’observation`,
  latest: (d) => `Dernière alerte : ${d}`,
  summary: (s, a) =>
    `${s} des ${a} alertes les plus récentes ${s <= 1 ? 'était significative' : 'étaient significatives'} : une fausse alarme due au hasard serait plus rare qu’environ une fois par mois. Les autres sont des candidates faibles, partagées pour que les télescopes puissent regarder vite ; la plupart se révéleront être du bruit.`,
  lastAlert: (id, d) => ` La dernière alerte, ${id}, date du ${d}. Les alertes reprendront quand les détecteurs lanceront leur prochaine campagne.`,
  sigHeading: 'Alertes significatives',
  noneSig: 'Aucune parmi les dernières alertes.',
  group: { CBC: 'la fusion de trous noirs ou d’étoiles à neutrons', Burst: 'un bref sursaut d’origine inconnue' },
  aSignal: 'un signal',
  likely: (w, d, f) => `Probablement ${w}. Détecteurs : ${d}. Fausse alarme : ${f}.`,
  kind: { CBC: 'Fusion', Burst: 'Sursaut' },
  far: (k, n, c) =>
    k === 'unknown'
      ? 'taux de fausses alarmes inconnu'
      : k === 'million'
        ? `moins d’une fois par million d’années${c ? ' par hasard' : ''}`
        : k === 'years'
          ? `environ une fois tous les ${n} ans${c ? ' par hasard' : ''}`
          : k === 'month'
            ? `environ ${n} fois par mois${c ? ' par hasard' : ''}`
            : `environ ${n} fois par an${c ? ' par hasard' : ''}`,
  monthHeading: 'Alertes par mois',
  monthText: (c, b) =>
    `Parmi les alertes listées ici, ${c <= 1 ? `${c} significative venait` : `${c} significatives venaient`} de fusions de paires et ${b} de sursauts inexpliqués. Les mois sans alerte sont des pauses entre campagnes ou pour maintenance.`,
  monthRow: (s, l) => `${s} + ${l} ${l <= 1 ? 'faible' : 'faibles'}`,
  monthLegend: (n) => `Foncé : alertes significatives. Clair : candidates faibles. Les ${n} derniers mois des alertes listées sont affichés.`,
  allHeading: 'Toutes les alertes récentes',
  showAll: (n) => `Afficher les ${n} alertes, faibles comprises`,
  tableAria: 'Alertes d’ondes gravitationnelles, défilable',
  tableCaption: 'Alertes récentes d’ondes gravitationnelles, les plus récentes d’abord, sans les alertes retirées',
  cols: { alert: 'Alerte', date: 'Date (UTC)', kind: 'Type', detectors: 'Détecteurs', far: 'Fausse alarme par hasard' },
  significantMark: ' (significative)',
  countHeading: 'Combien ont été détectées',
  countText: (t, n, r) =>
    `${t} détections sûres au total, selon le catalogue ${n} (${r}), qui clôt la quatrième campagne d’observation. Les alertes ne sont qu’une première annonce ; chacune est revérifiée des mois plus tard, et seules celles qui tiennent entrent dans le catalogue : les totaux ci-dessous diffèrent donc des nombres d’alertes ci-dessus.`,
  catalogAria: 'Versions du catalogue, défilable',
  catalogCaption: 'Versions du Gravitational-Wave Transient Catalog et leurs détections',
  catalogCols: { name: 'Catalogue', released: 'Publié', covers: 'Couvre', added: 'Nouveaux événements', total: 'Total' },
  runsAria: 'Campagnes d’observation, défilable',
  runsCaption: 'Campagnes d’observation des détecteurs',
  runsCols: { run: 'Campagne', from: 'Début', to: 'Fin' },
  covers: { 'O1 and O2': 'O1 et O2', O3: 'O3', 'O4, first part': 'O4, première partie', 'O4, second part': 'O4, deuxième partie', 'O4, final part': 'O4, dernière partie' },
  yearRange: (a, b) => `de ${a} à ${b}`,
  countNote:
    'Sont comptés les événements qui ont au moins une chance sur deux d’être réels, tels que publiés dans les articles de catalogue des collaborations LIGO, Virgo et KAGRA. La version GWTC-4.0 n’a pas donné de total cumulé. Presque tous sont des paires de trous noirs ; seule une poignée implique des étoiles à neutrons.',
  howHeading: 'Comment fonctionnent les détecteurs',
  how: 'Chaque détecteur sépare un faisceau laser dans deux bras de plusieurs kilomètres, puis le recombine. Une onde gravitationnelle qui passe étire un bras et comprime l’autre de bien moins que la largeur d’un proton, assez pour décaler la figure lumineuse. Voir le même signal sur des sites éloignés de milliers de kilomètres écarte les secousses locales et indique à peu près de quelle région du ciel il vient. La première détection, en septembre 2015, était la fusion de deux trous noirs à 1,3 milliard d’années-lumière.',
  timeline: 'De tels trous noirs sont nés d’étoiles au fil de milliards d’années ; cette histoire est racontée sur la [frise chronologique cosmique](/cosmic-timeline).',
  credit:
    'Données : alertes publiques GraceDB de la LIGO Scientific Collaboration, de la Virgo Collaboration et de la KAGRA Collaboration, copiées toutes les 6 heures. Significativité telle qu’indiquée par la collaboration ; les alertes retirées sont écartées.',
  faq: [
    {
      q: 'Que sont les ondes gravitationnelles ?',
      a: 'Des vaguelettes de l’espace-temps produites par des objets très massifs qui accélèrent, comme deux trous noirs ou étoiles à neutrons qui fusionnent. Elles ont été détectées pour la première fois en 2015 par LIGO, récompensé par le prix Nobel de physique 2017.',
    },
    {
      q: 'Combien d’ondes gravitationnelles a-t-on détectées ?',
      a: 'Environ 490 détections sûres, selon le catalogue GWTC-6.0 publié en décembre 2026, qui clôt la quatrième campagne d’observation (de mai 2023 à novembre 2025). Presque toutes sont des fusions de paires de trous noirs.',
    },
    {
      q: 'À quelle fréquence détecte-t-on des ondes gravitationnelles ?',
      a: 'Pendant une campagne d’observation, LIGO, Virgo et KAGRA publient des alertes de candidates tous les quelques jours. Entre deux campagnes, quand les détecteurs sont améliorés, il n’y en a aucune.',
    },
  ],
};

export const GW_MESSAGES: Record<Locale, GwMessages> = { en, es, pt, de, fr };
