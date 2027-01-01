/** Leap seconds and Earth's rotation (/leap-seconds and twins). */
import type { Locale } from '../locales';
import type { Faq } from '../../lib/faqs';
import { T05_PATHS } from '../batches/t05';

export interface LeapSecondsMessages {
  path: string;
  metaTitle: string;
  description: string;
  crumbSeasons: string;
  crumb: string;
  title: string;
  lede: string;
  sumHeading: string;
  sum: [string, string, string];
  clocksHeading: string;
  clocks: { utc: [string, string]; gps: [string, (s: number) => string]; tai: [string, (s: number) => string] };
  clocksNote: (tai: number) => string;
  lifeHeading: string;
  birthday: string;
  lifePrompt: string;
  lifeNone: string;
  lived: (n: number) => string;
  yearsHeading: string;
  yearsLabel: (last: number, total: number) => string;
  yearTitle: (y: string, n: number) => string;
  yearsNote: string;
  tableSummary: (n: number) => string;
  tableRegion: string;
  tableCaption: string;
  cols: [string, string, string, string];
  tableNote: string;
  whyHeading: string;
  why: [string, string, string];
  seeAlso: [string, string, string, string, string];
  sources: string;
  faq: Faq[];
}

const en: LeapSecondsMessages = {
  path: T05_PATHS.leapSeconds.en,
  metaTitle: 'Leap seconds and Earth’s rotation: why they are ending',
  description:
    'Every leap second since 1972 with TAI and GPS offsets, live atomic and GPS clocks, why Earth’s day varies, and the 2026 vote ending leap seconds in 2027.',
  crumbSeasons: 'Seasons',
  crumb: 'Leap seconds',
  title: 'Leap seconds and Earth’s rotation',
  lede: 'Atomic clocks keep perfect time, but Earth’s spin does not. Since 1972, 27 extra seconds have been added to keep clocks in step with the planet. Now the world has voted to stop.',
  sumHeading: 'No leap second since 2016, and none to come',
  sum: [
    '27 leap seconds have been added since 1972, the last on December 31, 2016.',
    'The international timekeeping service (IERS) confirmed there will be none at the end of 2026.',
    'On October 15, 2026 the General Conference on Weights and Measures voted to stop inserting leap seconds; from May 20, 2027, UTC runs continuously and is allowed to drift up to an hour from Earth’s rotation, enough for several centuries.',
  ],
  clocksHeading: 'Atomic time, GPS time and UTC right now',
  clocks: {
    utc: ['UTC', 'World clock time, with the 27 leap seconds'],
    gps: ['GPS time', (s) => `No leap seconds since 1980: ${s} s ahead of UTC`],
    tai: ['TAI (atomic time)', (s) => `No leap seconds ever: ${s} s ahead of UTC`],
  },
  clocksNote: (tai) =>
    `Read from your device’s clock, which may be a little off. TAI is the average of about 450 atomic clocks round the world; UTC is TAI minus ${tai} seconds; GPS satellites keep TAI minus 19 seconds and broadcast the difference to UTC so receivers can show local time.`,
  lifeHeading: 'How many leap seconds have you lived through?',
  birthday: 'Your birthday',
  lifePrompt: 'Enter a date to count the extra seconds added to the world’s clocks since then.',
  lifeNone: 'None: the last leap second was added on December 31, 2016.',
  lived: (n) =>
    `${n} leap second${n === 1 ? '' : 's'}: your life so far has been ${n} second${n === 1 ? '' : 's'} longer than the clocks’ count of days alone.`,
  yearsHeading: 'Every leap second',
  yearsLabel: (last, total) => `Leap seconds by year, 1972 to ${last}: ${total} in all.`,
  yearTitle: (y, n) => `${y}: ${n}`,
  yearsNote: 'Filled squares: years with a leap second (1972 had two).',
  tableSummary: (n) => `Table of all ${n} leap seconds, with the running total`,
  tableRegion: 'Leap second table, scrolls sideways on small screens',
  tableCaption: 'Each leap second, when it took effect, and TAI minus UTC afterwards',
  cols: ['#', 'Added at 23:59:60 UTC on', 'TAI − UTC from then', 'GPS − UTC'],
  tableNote: 'TAI − UTC was 10 s when the system began on January 1, 1972. GPS time began on January 6, 1980.',
  whyHeading: 'Why Earth’s day is not exactly 24 hours',
  why: [
    'Tides slowly brake Earth’s spin, lengthening the day by about 2 milliseconds a century, but the planet also speeds up and slows down by tiny amounts as the molten core, oceans, atmosphere and ice shift. In the 1970s days ran a few milliseconds long, so seconds piled up quickly. Since about 2020 Earth has been spinning slightly faster, which is why no leap second has been needed, and why a first-ever negative leap second had been discussed.',
    'A leap second is added as an extra second after 23:59:59 UTC, so the clock reads 23:59:60 before midnight. Because it happens at the same instant everywhere, the last one, in 2016, came at 6:59:60 p.m. on December 31 in New York and at 8:59:60 a.m. on January 1 in Tokyo.',
    'Leap seconds caused real trouble: computer systems that could not handle a minute with 61 seconds crashed websites and airline systems in 2012. Under the new rule, the gap between atomic time and Earth’s rotation will be allowed to grow, and corrected far less often.',
  ],
  seeAlso: ['See how Earth’s tilt makes the seasons on ', 'the seasons', ', and today’s light on ', 'sunrise and sunset', '.'],
  sources:
    'Sources: IERS Bulletin C 72 (July 2026); Resolution 5 of the 28th CGPM (October 2026) and the CIPM decision fixing 20 May 2027 (BIPM); leap-second dates and TAI − UTC from IERS. Clocks computed from your device’s time.',
  faq: [],
};

const es: LeapSecondsMessages = {
  path: T05_PATHS.leapSeconds.es,
  metaTitle: 'Segundo intercalar: qué es y por qué desaparece en 2027',
  description:
    'Todos los segundos intercalares desde 1972, relojes atómico y GPS en directo, por qué varía el día de la Tierra y la votación de 2026 que los suprime en 2027.',
  crumbSeasons: 'Estaciones',
  crumb: 'Segundo intercalar',
  title: 'El segundo intercalar y la rotación de la Tierra',
  lede: 'Los relojes atómicos marcan el tiempo con total precisión, pero la Tierra no gira con la misma regularidad. Desde 1972 se han añadido 27 segundos para que los relojes sigan el ritmo del planeta. Ahora el mundo ha votado dejar de hacerlo.',
  sumHeading: 'Ningún segundo intercalar desde 2016, y no habrá más',
  sum: [
    'Desde 1972 se han añadido 27 segundos intercalares; el último, el 31 de diciembre de 2016.',
    'El servicio internacional encargado de la hora (IERS) confirmó que no habrá ninguno a finales de 2026.',
    'El 15 de octubre de 2026, la Conferencia General de Pesas y Medidas votó dejar de añadir segundos intercalares: desde el 20 de mayo de 2027, la hora UTC corre sin saltos y puede separarse hasta una hora de la rotación de la Tierra, margen suficiente para varios siglos.',
  ],
  clocksHeading: 'Hora atómica, hora GPS y UTC ahora mismo',
  clocks: {
    utc: ['UTC', 'La hora de referencia mundial, con los 27 segundos intercalares'],
    gps: ['Hora GPS', (s) => `Sin segundos intercalares desde 1980: ${s} s por delante de UTC`],
    tai: ['TAI (tiempo atómico)', (s) => `Nunca ha tenido segundos intercalares: ${s} s por delante de UTC`],
  },
  clocksNote: (tai) =>
    `Según el reloj de tu dispositivo, que puede ir algo desajustado. El TAI es el promedio de unos 450 relojes atómicos de todo el mundo; UTC es el TAI menos ${tai} segundos; los satélites GPS mantienen el TAI menos 19 segundos y emiten la diferencia con UTC para que los receptores muestren la hora local.`,
  lifeHeading: '¿Cuántos segundos intercalares has vivido?',
  birthday: 'Tu fecha de nacimiento',
  lifePrompt: 'Escribe una fecha para contar los segundos añadidos desde entonces a los relojes del mundo.',
  lifeNone: 'Ninguno: el último segundo intercalar se añadió el 31 de diciembre de 2016.',
  lived: (n) =>
    n === 1
      ? '1 segundo intercalar: tu vida ha durado hasta ahora 1 segundo más de lo que indica la simple cuenta de días.'
      : `${n} segundos intercalares: tu vida ha durado hasta ahora ${n} segundos más de lo que indica la simple cuenta de días.`,
  yearsHeading: 'Todos los segundos intercalares',
  yearsLabel: (last, total) => `Segundos intercalares por año, de 1972 a ${last}: ${total} en total.`,
  yearTitle: (y, n) => `${y}: ${n}`,
  yearsNote: 'Casillas rellenas: años con segundo intercalar (en 1972 hubo dos).',
  tableSummary: (n) => `Tabla de los ${n} segundos intercalares, con el total acumulado`,
  tableRegion: 'Tabla de segundos intercalares; en pantallas pequeñas se desplaza hacia los lados',
  tableCaption: 'Cada segundo intercalar, cuándo entró en vigor y la diferencia TAI − UTC desde entonces',
  cols: ['N.º', 'Añadido a las 23:59:60 UTC del', 'TAI − UTC desde entonces', 'GPS − UTC'],
  tableNote: 'TAI − UTC era de 10 s cuando empezó el sistema, el 1 de enero de 1972. La hora GPS empezó el 6 de enero de 1980.',
  whyHeading: 'Por qué el día no dura exactamente 24 horas',
  why: [
    'Las mareas frenan poco a poco el giro de la Tierra y alargan el día unos 2 milisegundos por siglo, pero el planeta también se acelera y se frena muy ligeramente según se mueven el núcleo fundido, los océanos, la atmósfera y el hielo. En los años setenta los días duraban unos milisegundos de más, así que los segundos se acumulaban deprisa. Desde 2020, más o menos, la Tierra gira algo más rápido: por eso no ha hecho falta ningún segundo intercalar, y hasta se llegó a plantear el primer segundo intercalar negativo.',
    'El segundo intercalar se añade justo después de las 23:59:59 UTC, de modo que el reloj marca 23:59:60 antes de la medianoche. Como ocurre en el mismo instante en todo el mundo, el último, en 2016, llegó a las 18:59:60 del 31 de diciembre en Nueva York y a las 8:59:60 del 1 de enero en Tokio.',
    'Los segundos intercalares causaron problemas reales: en 2012, sistemas informáticos que no sabían manejar un minuto de 61 segundos tumbaron sitios web y sistemas de aerolíneas. Con la nueva regla se dejará crecer la diferencia entre la hora atómica y la rotación de la Tierra, y se corregirá con mucha menos frecuencia.',
  ],
  seeAlso: ['Mira cómo la inclinación de la Tierra produce las estaciones en ', 'las estaciones del año', ', y la luz de hoy en ', 'salida y puesta del sol', '.'],
  sources:
    'Fuentes: Boletín C 72 del IERS (julio de 2026); Resolución 5 de la 28.ª CGPM (octubre de 2026) y decisión del CIPM que fija el 20 de mayo de 2027 (BIPM); fechas de los segundos intercalares y TAI − UTC, del IERS. Relojes calculados a partir de la hora de tu dispositivo.',
  faq: [
    {
      q: '¿Qué es un segundo intercalar?',
      a: 'Un segundo que se añade a los relojes a finales de junio o de diciembre para que la hora atómica siga el ritmo de la rotación de la Tierra, que es algo irregular. Desde 1972 se han añadido 27; el último, a finales de 2016.',
    },
    {
      q: '¿Se van a suprimir los segundos intercalares?',
      a: 'Sí. En octubre de 2026, la Conferencia General de Pesas y Medidas votó dejar de añadirlos: desde el 20 de mayo de 2027, UTC funciona sin segundos intercalares y puede separarse hasta una hora de la rotación de la Tierra. En 2022 ya se había acordado eliminarlos antes de 2035.',
    },
    {
      q: '¿Qué diferencia hay entre UTC, TAI y la hora GPS?',
      a: 'El TAI es tiempo atómico puro, sin segundos intercalares. UTC es el TAI menos 37 segundos: los 10 de diferencia fijados en 1972 más los 27 segundos intercalares añadidos desde entonces. La hora GPS coincidía con UTC en 1980 y no ha tenido segundos intercalares desde entonces, así que va 18 segundos por delante de UTC.',
    },
  ],
};

const pt: LeapSecondsMessages = {
  path: T05_PATHS.leapSeconds.pt,
  metaTitle: 'Segundo bissexto: o que é e por que vai acabar em 2027',
  description:
    'Todos os segundos bissextos desde 1972, relógios atômico e GPS ao vivo, por que o dia da Terra varia e a votação de 2026 que acaba com eles em 2027.',
  crumbSeasons: 'Estações do ano',
  crumb: 'Segundo bissexto',
  title: 'O segundo bissexto e a rotação da Terra',
  lede: 'Os relógios atômicos marcam o tempo com perfeição, mas a rotação da Terra não é tão regular. Desde 1972, 27 segundos extras foram adicionados para manter os relógios em sintonia com o planeta. Agora o mundo votou para parar.',
  sumHeading: 'Nenhum segundo bissexto desde 2016, e não haverá outros',
  sum: [
    'Desde 1972 foram adicionados 27 segundos bissextos; o último, em 31 de dezembro de 2016.',
    'O serviço internacional responsável pela hora (IERS) confirmou que não haverá nenhum no fim de 2026.',
    'Em 15 de outubro de 2026, a Conferência Geral de Pesos e Medidas votou pelo fim dos segundos bissextos: a partir de 20 de maio de 2027, o UTC corre sem interrupções e pode se afastar até uma hora da rotação da Terra, margem suficiente para vários séculos.',
  ],
  clocksHeading: 'Hora atômica, hora GPS e UTC agora',
  clocks: {
    utc: ['UTC', 'A hora de referência mundial, com os 27 segundos bissextos'],
    gps: ['Hora GPS', (s) => `Sem segundos bissextos desde 1980: ${s} s à frente do UTC`],
    tai: ['TAI (tempo atômico)', (s) => `Nunca teve segundos bissextos: ${s} s à frente do UTC`],
  },
  clocksNote: (tai) =>
    `Lido do relógio do seu aparelho, que pode estar um pouco fora. O TAI é a média de cerca de 450 relógios atômicos do mundo todo; o UTC é o TAI menos ${tai} segundos; os satélites GPS mantêm o TAI menos 19 segundos e transmitem a diferença para o UTC, para que os receptores mostrem a hora local.`,
  lifeHeading: 'Quantos segundos bissextos você já viveu?',
  birthday: 'Sua data de nascimento',
  lifePrompt: 'Digite uma data para contar os segundos adicionados aos relógios do mundo desde então.',
  lifeNone: 'Nenhum: o último segundo bissexto foi adicionado em 31 de dezembro de 2016.',
  lived: (n) =>
    n === 1
      ? '1 segundo bissexto: até agora, sua vida durou 1 segundo a mais do que a simples contagem dos dias.'
      : `${n} segundos bissextos: até agora, sua vida durou ${n} segundos a mais do que a simples contagem dos dias.`,
  yearsHeading: 'Todos os segundos bissextos',
  yearsLabel: (last, total) => `Segundos bissextos por ano, de 1972 a ${last}: ${total} no total.`,
  yearTitle: (y, n) => `${y}: ${n}`,
  yearsNote: 'Quadrados preenchidos: anos com segundo bissexto (1972 teve dois).',
  tableSummary: (n) => `Tabela dos ${n} segundos bissextos, com o total acumulado`,
  tableRegion: 'Tabela de segundos bissextos; em telas pequenas, role para o lado',
  tableCaption: 'Cada segundo bissexto, quando entrou em vigor e a diferença TAI − UTC a partir de então',
  cols: ['N.º', 'Adicionado às 23:59:60 UTC de', 'TAI − UTC a partir de então', 'GPS − UTC'],
  tableNote: 'TAI − UTC era de 10 s quando o sistema começou, em 1º de janeiro de 1972. A hora GPS começou em 6 de janeiro de 1980.',
  whyHeading: 'Por que o dia não tem exatamente 24 horas',
  why: [
    'As marés freiam lentamente a rotação da Terra e alongam o dia em cerca de 2 milissegundos por século, mas o planeta também acelera e desacelera um pouquinho conforme se movem o núcleo derretido, os oceanos, a atmosfera e o gelo. Nos anos 1970 os dias duravam alguns milissegundos a mais, então os segundos se acumulavam depressa. Desde mais ou menos 2020 a Terra gira um pouco mais rápido: por isso nenhum segundo bissexto foi necessário, e chegou-se a discutir o primeiro segundo bissexto negativo da história.',
    'O segundo bissexto é adicionado logo depois das 23:59:59 UTC, e o relógio marca 23:59:60 antes da meia-noite. Como isso acontece no mesmo instante no mundo todo, o último, em 2016, caiu às 21:59:60 de 31 de dezembro em São Paulo e às 8:59:60 de 1º de janeiro em Tóquio.',
    'Os segundos bissextos causaram problemas de verdade: em 2012, sistemas que não sabiam lidar com um minuto de 61 segundos derrubaram sites e sistemas de companhias aéreas. Com a nova regra, a diferença entre a hora atômica e a rotação da Terra poderá crescer e será corrigida com muito menos frequência.',
  ],
  seeAlso: ['Veja como a inclinação da Terra produz as estações em ', 'as estações do ano', ', e a luz de hoje em ', 'nascer e pôr do sol', '.'],
  sources:
    'Fontes: Boletim C 72 do IERS (julho de 2026); Resolução 5 da 28ª CGPM (outubro de 2026) e decisão do CIPM que fixa 20 de maio de 2027 (BIPM); datas dos segundos bissextos e TAI − UTC, do IERS. Relógios calculados a partir da hora do seu aparelho.',
  faq: [
    {
      q: 'O que é o segundo bissexto?',
      a: 'Um segundo adicionado aos relógios no fim de junho ou de dezembro para manter a hora atômica em sintonia com a rotação da Terra, que é um pouco irregular. Desde 1972 foram adicionados 27; o último, no fim de 2016.',
    },
    {
      q: 'O segundo bissexto vai acabar?',
      a: 'Sim. Em outubro de 2026, a Conferência Geral de Pesos e Medidas votou pelo fim dos segundos bissextos: a partir de 20 de maio de 2027, o UTC funciona sem eles e pode se afastar até uma hora da rotação da Terra. Em 2022 já se tinha decidido acabar com eles até 2035.',
    },
    {
      q: 'Qual é a diferença entre UTC, TAI e hora GPS?',
      a: 'O TAI é tempo atômico puro, sem segundos bissextos. O UTC é o TAI menos 37 segundos: a diferença de 10 segundos fixada em 1972 mais os 27 segundos bissextos adicionados desde então. A hora GPS coincidia com o UTC em 1980 e não teve segundos bissextos desde então, por isso está 18 segundos à frente do UTC.',
    },
  ],
};

const de: LeapSecondsMessages = {
  path: T05_PATHS.leapSeconds.de,
  metaTitle: 'Schaltsekunde: was sie ist und warum sie 2027 wegfällt',
  description:
    'Alle Schaltsekunden seit 1972, Atom- und GPS-Uhr live, warum die Tageslänge schwankt und der Beschluss von 2026, der Schaltsekunden ab 2027 abschafft.',
  crumbSeasons: 'Jahreszeiten',
  crumb: 'Schaltsekunde',
  title: 'Die Schaltsekunde und die Erdrotation',
  lede: 'Atomuhren gehen perfekt, die Erde dreht sich aber nicht ganz gleichmäßig. Seit 1972 wurden 27 Sekunden eingefügt, damit die Uhren mit dem Planeten Schritt halten. Jetzt hat die Welt beschlossen, damit aufzuhören.',
  sumHeading: 'Keine Schaltsekunde seit 2016, und es kommt keine mehr',
  sum: [
    'Seit 1972 wurden 27 Schaltsekunden eingefügt, die letzte am 31. Dezember 2016.',
    'Der Internationale Dienst für Erdrotation und Referenzsysteme (IERS) hat bestätigt, dass es Ende 2026 keine gibt.',
    'Am 15. Oktober 2026 hat die Generalkonferenz für Maß und Gewicht beschlossen, keine Schaltsekunden mehr einzufügen: Ab dem 20. Mai 2027 läuft UTC ohne Sprünge weiter und darf bis zu einer Stunde von der Erdrotation abweichen, genug für mehrere Jahrhunderte.',
  ],
  clocksHeading: 'Atomzeit, GPS-Zeit und UTC in diesem Moment',
  clocks: {
    utc: ['UTC', 'Die Weltzeit, mit den 27 Schaltsekunden'],
    gps: ['GPS-Zeit', (s) => `Keine Schaltsekunden seit 1980: ${s} s vor UTC`],
    tai: ['TAI (Internationale Atomzeit)', (s) => `Nie Schaltsekunden: ${s} s vor UTC`],
  },
  clocksNote: (tai) =>
    `Nach der Uhr Ihres Geräts, die etwas falsch gehen kann. TAI ist der Mittelwert von etwa 450 Atomuhren weltweit; UTC ist TAI minus ${tai} Sekunden; GPS-Satelliten führen TAI minus 19 Sekunden und senden den Unterschied zu UTC mit, damit Empfänger die Ortszeit anzeigen können.`,
  lifeHeading: 'Wie viele Schaltsekunden haben Sie erlebt?',
  birthday: 'Ihr Geburtsdatum',
  lifePrompt: 'Geben Sie ein Datum ein, um die Sekunden zu zählen, die seitdem in die Uhren der Welt eingefügt wurden.',
  lifeNone: 'Keine: Die letzte Schaltsekunde wurde am 31. Dezember 2016 eingefügt.',
  lived: (n) =>
    n === 1
      ? '1 Schaltsekunde: Ihr bisheriges Leben war 1 Sekunde länger, als die bloße Zahl der Tage ergibt.'
      : `${n} Schaltsekunden: Ihr bisheriges Leben war ${n} Sekunden länger, als die bloße Zahl der Tage ergibt.`,
  yearsHeading: 'Alle Schaltsekunden',
  yearsLabel: (last, total) => `Schaltsekunden nach Jahr, 1972 bis ${last}: insgesamt ${total}.`,
  yearTitle: (y, n) => `${y}: ${n}`,
  yearsNote: 'Gefüllte Kästchen: Jahre mit Schaltsekunde (1972 gab es zwei).',
  tableSummary: (n) => `Tabelle aller ${n} Schaltsekunden, mit laufender Summe`,
  tableRegion: 'Tabelle der Schaltsekunden, auf kleinen Bildschirmen seitlich scrollbar',
  tableCaption: 'Jede Schaltsekunde, wann sie galt und TAI minus UTC danach',
  cols: ['Nr.', 'Eingefügt um 23:59:60 UTC am', 'TAI − UTC ab dann', 'GPS − UTC'],
  tableNote: 'TAI − UTC betrug 10 s, als das System am 1. Januar 1972 begann. Die GPS-Zeit begann am 6. Januar 1980.',
  whyHeading: 'Warum ein Tag nicht genau 24 Stunden dauert',
  why: [
    'Die Gezeiten bremsen die Erdrotation langsam ab und verlängern den Tag um etwa 2 Millisekunden pro Jahrhundert. Zugleich wird die Erde winzig schneller und langsamer, je nachdem, wie sich der flüssige Kern, die Ozeane, die Atmosphäre und das Eis verlagern. In den 1970er-Jahren waren die Tage einige Millisekunden zu lang, deshalb kamen schnell Sekunden zusammen. Seit etwa 2020 dreht sich die Erde etwas schneller: Darum war keine Schaltsekunde nötig, und es wurde sogar über die erste negative Schaltsekunde diskutiert.',
    'Eine Schaltsekunde wird nach 23:59:59 UTC eingefügt, die Uhr zeigt also 23:59:60 vor Mitternacht. Weil das überall im selben Augenblick geschieht, kam die letzte 2016 in Berlin am 1. Januar um 0:59:60 Uhr, in New York am 31. Dezember um 18:59:60 Uhr und in Tokio am 1. Januar um 8:59:60 Uhr.',
    'Schaltsekunden haben echte Probleme verursacht: 2012 stürzten Computersysteme ab, die mit einer Minute aus 61 Sekunden nicht umgehen konnten, darunter Websites und Systeme von Fluggesellschaften. Nach der neuen Regel darf der Abstand zwischen Atomzeit und Erdrotation wachsen und wird viel seltener korrigiert.',
  ],
  seeAlso: ['Wie die Neigung der Erdachse die Jahreszeiten macht, zeigt ', 'die Seite zu den Jahreszeiten', '; das heutige Tageslicht steht bei ', 'Sonnenaufgang und Sonnenuntergang', '.'],
  sources:
    'Quellen: IERS Bulletin C 72 (Juli 2026); Resolution 5 der 28. CGPM (Oktober 2026) und der Beschluss des CIPM zum 20. Mai 2027 (BIPM); Daten der Schaltsekunden und TAI − UTC vom IERS. Uhren nach der Zeit Ihres Geräts berechnet.',
  faq: [
    {
      q: 'Was ist eine Schaltsekunde?',
      a: 'Eine Sekunde, die Ende Juni oder Ende Dezember in die Uhren eingefügt wird, damit die Atomzeit mit der leicht unregelmäßigen Erdrotation Schritt hält. Seit 1972 gab es 27, die letzte Ende 2016.',
    },
    {
      q: 'Wird die Schaltsekunde abgeschafft?',
      a: 'Ja. Im Oktober 2026 hat die Generalkonferenz für Maß und Gewicht beschlossen, keine mehr einzufügen: Ab dem 20. Mai 2027 läuft UTC ohne Schaltsekunden und darf bis zu einer Stunde von der Erdrotation abweichen. Schon 2022 war vereinbart worden, sie bis 2035 abzuschaffen.',
    },
    {
      q: 'Was ist der Unterschied zwischen UTC, TAI und GPS-Zeit?',
      a: 'TAI ist reine Atomzeit ohne Schaltsekunden. UTC ist TAI minus 37 Sekunden: die 1972 festgelegten 10 Sekunden plus die 27 Schaltsekunden seitdem. Die GPS-Zeit stimmte 1980 mit UTC überein und hatte seitdem keine Schaltsekunden, deshalb geht sie 18 Sekunden vor UTC.',
    },
  ],
};

const fr: LeapSecondsMessages = {
  path: T05_PATHS.leapSeconds.fr,
  metaTitle: 'Seconde intercalaire : ce que c’est et pourquoi elle disparaît',
  description:
    'Toutes les secondes intercalaires depuis 1972, horloges atomique et GPS en direct, pourquoi la durée du jour varie, et le vote de 2026 qui les supprime en 2027.',
  crumbSeasons: 'Saisons',
  crumb: 'Seconde intercalaire',
  title: 'La seconde intercalaire et la rotation de la Terre',
  lede: 'Les horloges atomiques sont parfaitement régulières, la rotation de la Terre ne l’est pas. Depuis 1972, 27 secondes ont été ajoutées pour que les horloges restent en phase avec la planète. Le monde vient de voter pour arrêter.',
  sumHeading: 'Aucune seconde intercalaire depuis 2016, et il n’y en aura plus',
  sum: [
    '27 secondes intercalaires ont été ajoutées depuis 1972, la dernière le 31 décembre 2016.',
    'Le service international de la rotation terrestre (IERS) a confirmé qu’il n’y en aura pas fin 2026.',
    'Le 15 octobre 2026, la Conférence générale des poids et mesures a voté la fin des secondes intercalaires : à partir du 20 mai 2027, le temps UTC s’écoule sans saut et peut s’écarter jusqu’à une heure de la rotation de la Terre, de quoi tenir plusieurs siècles.',
  ],
  clocksHeading: 'Temps atomique, temps GPS et UTC en ce moment',
  clocks: {
    utc: ['UTC', 'Le temps universel coordonné, avec ses 27 secondes intercalaires'],
    gps: ['Temps GPS', (s) => `Aucune seconde intercalaire depuis 1980 : ${s} s d’avance sur UTC`],
    tai: ['TAI (temps atomique)', (s) => `Jamais de seconde intercalaire : ${s} s d’avance sur UTC`],
  },
  clocksNote: (tai) =>
    `D’après l’horloge de votre appareil, qui peut être légèrement décalée. Le TAI est la moyenne d’environ 450 horloges atomiques dans le monde ; UTC vaut le TAI moins ${tai} secondes ; les satellites GPS conservent le TAI moins 19 secondes et diffusent l’écart avec UTC pour que les récepteurs affichent l’heure locale.`,
  lifeHeading: 'Combien de secondes intercalaires avez-vous vécues ?',
  birthday: 'Votre date de naissance',
  lifePrompt: 'Saisissez une date pour compter les secondes ajoutées depuis aux horloges du monde.',
  lifeNone: 'Aucune : la dernière seconde intercalaire a été ajoutée le 31 décembre 2016.',
  lived: (n) =>
    n === 1
      ? '1 seconde intercalaire : votre vie a duré jusqu’ici 1 seconde de plus que le simple compte des jours.'
      : `${n} secondes intercalaires : votre vie a duré jusqu’ici ${n} secondes de plus que le simple compte des jours.`,
  yearsHeading: 'Toutes les secondes intercalaires',
  yearsLabel: (last, total) => `Secondes intercalaires par année, de 1972 à ${last} : ${total} au total.`,
  yearTitle: (y, n) => `${y} : ${n}`,
  yearsNote: 'Cases pleines : années avec une seconde intercalaire (deux en 1972).',
  tableSummary: (n) => `Tableau des ${n} secondes intercalaires, avec le total cumulé`,
  tableRegion: 'Tableau des secondes intercalaires, défilement horizontal sur petit écran',
  tableCaption: 'Chaque seconde intercalaire, sa date d’effet et l’écart TAI − UTC qui en résulte',
  cols: ['N°', 'Ajoutée à 23:59:60 UTC le', 'TAI − UTC ensuite', 'GPS − UTC'],
  tableNote: 'L’écart TAI − UTC était de 10 s au départ du système, le 1er janvier 1972. Le temps GPS a commencé le 6 janvier 1980.',
  whyHeading: 'Pourquoi un jour ne dure pas exactement 24 heures',
  why: [
    'Les marées freinent lentement la rotation de la Terre et allongent le jour d’environ 2 millisecondes par siècle, mais la planète accélère et ralentit aussi très légèrement au gré des mouvements du noyau liquide, des océans, de l’atmosphère et des glaces. Dans les années 1970, les jours duraient quelques millisecondes de trop : les secondes s’accumulaient vite. Depuis 2020 environ, la Terre tourne un peu plus vite ; c’est pourquoi aucune seconde intercalaire n’a été nécessaire, et l’on a même envisagé la toute première seconde intercalaire négative.',
    'La seconde intercalaire s’ajoute juste après 23:59:59 UTC : l’horloge affiche 23:59:60 avant minuit. Comme cela se produit au même instant partout, la dernière, en 2016, est tombée à 0:59:60 le 1er janvier à Paris, à 18:59:60 le 31 décembre à New York et à 8:59:60 le 1er janvier à Tokyo.',
    'Les secondes intercalaires ont causé de vrais problèmes : en 2012, des systèmes informatiques incapables de gérer une minute de 61 secondes ont fait tomber des sites web et des systèmes de compagnies aériennes. Avec la nouvelle règle, l’écart entre le temps atomique et la rotation de la Terre pourra grandir et sera corrigé beaucoup plus rarement.',
  ],
  seeAlso: ['Voyez comment l’inclinaison de la Terre fait les saisons sur ', 'la page des saisons', ', et la lumière du jour sur ', 'lever et coucher du soleil', '.'],
  sources:
    'Sources : Bulletin C 72 de l’IERS (juillet 2026) ; résolution 5 de la 28e CGPM (octobre 2026) et décision du CIPM fixant le 20 mai 2027 (BIPM) ; dates des secondes intercalaires et TAI − UTC de l’IERS. Horloges calculées à partir de l’heure de votre appareil.',
  faq: [
    {
      q: 'Qu’est-ce qu’une seconde intercalaire ?',
      a: 'Une seconde ajoutée aux horloges fin juin ou fin décembre pour garder le temps atomique en phase avec la rotation légèrement irrégulière de la Terre. Il y en a eu 27 depuis 1972, la dernière fin 2016.',
    },
    {
      q: 'La seconde intercalaire va-t-elle être supprimée ?',
      a: 'Oui. En octobre 2026, la Conférence générale des poids et mesures a voté la fin de leur ajout : à partir du 20 mai 2027, UTC fonctionne sans seconde intercalaire et peut s’écarter jusqu’à une heure de la rotation de la Terre. En 2022, elle avait déjà décidé de les supprimer d’ici 2035.',
    },
    {
      q: 'Quelle est la différence entre UTC, TAI et temps GPS ?',
      a: 'Le TAI est le temps atomique pur, sans seconde intercalaire. UTC vaut le TAI moins 37 secondes : l’écart de 10 secondes fixé en 1972 plus les 27 secondes intercalaires ajoutées depuis. Le temps GPS coïncidait avec UTC en 1980 et n’a eu aucune seconde intercalaire depuis : il a donc 18 secondes d’avance sur UTC.',
    },
  ],
};

export const LEAP_SECONDS_MESSAGES: Record<Locale, LeapSecondsMessages> = { en, es, pt, de, fr };
