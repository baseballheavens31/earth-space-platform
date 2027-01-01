/** Earthquake magnitude explained (/learn/magnitude and twins), with the calculator's words. */
import type { Locale } from '../locales';
import type { Faq } from '../../lib/faqs';
import { T05_PATHS } from '../batches/t05';

export type MagnitudeClassId = 'micro' | 'minor' | 'light' | 'moderate' | 'strong' | 'major' | 'great';

/** Words of the magnitude calculator; numbers come in already formatted for the page's language. */
export interface MagnitudeCalculatorWords {
  errEmpty: string;
  errNumber: string;
  errNegative: string;
  errTooBig: string;
  warnHypothetical: string;
  labelA: string;
  helpA: string;
  labelB: string;
  helpB: string;
  tableRegion: string;
  tableCaption: string;
  cols: [string, string, string, string];
  about: (tnt: string) => string;
  prompt: string;
  copied: string;
  copy: string;
  copyFailed: string;
  howSummary: string;
  how: [string, string, string, string, string];
  same: (m: string) => string;
  compare: (big: string, small: string, energy: string, motion: string) => string;
  notDefined: string;
  /** "12 kg of TNT", "4.5 thousand tons of TNT": unit words for each size. */
  tnt: { kg: (n: string) => string; t: (n: string) => string; kt: (n: string) => string; mt: (n: string) => string; gt: (n: string) => string };
  /** Decimal separator of the language, so "6,5" is read as 6.5. */
  commaDecimal: boolean;
  classes: Record<MagnitudeClassId, string>;
}

export interface MagnitudeMessages {
  path: string;
  metaTitle: string;
  description: string;
  crumbLearn: string;
  crumb: string;
  title: string;
  shortHeading: string;
  short: [string, string, string, string, string];
  shortNote: string;
  calcHeading: string;
  calcLede: string;
  classesHeading: string;
  classesLede: string;
  classesRegion: string;
  classesCaption: string;
  classCols: [string, string, string];
  classRows: Record<MagnitudeClassId, [range: string, effects: string]>;
  logHeading: string;
  log: [string, [string, string, string]];
  termsHeading: string;
  /** Glossary entries shown on translated pages (the English page reads the shared glossary). */
  terms: { slug: string; term: string; quick: string; detail: string }[];
  footer: [string, string, string];
  calc: MagnitudeCalculatorWords;
  faq: Faq[];
}

const EN_CALC: MagnitudeCalculatorWords = {
  errEmpty: 'Enter a magnitude, for example 6.5.',
  errNumber: 'Enter a number, for example 6.5.',
  errNegative: 'Use a magnitude of 0 or higher in this calculator.',
  errTooBig: 'Enter a magnitude of 10 or less. Larger values are not meaningful on this scale.',
  warnHypothetical: 'The largest earthquake ever recorded was about magnitude 9.5, so this value is hypothetical.',
  labelA: 'Earthquake A: magnitude',
  helpA: 'Moment magnitude, usually between 2 and 9.5.',
  labelB: 'Earthquake B: magnitude',
  helpB: 'The earthquake to compare against.',
  tableRegion: 'Energy comparison table, scrollable',
  tableCaption: 'Estimated energy for each earthquake',
  cols: ['Earthquake', 'Class', 'Radiated energy', 'Energy for scale'],
  about: (t) => `about ${t}`,
  prompt: 'Enter two valid magnitudes to see the comparison.',
  copied: 'Link copied',
  copy: 'Copy link to this comparison',
  copyFailed: 'Could not copy automatically. Copy the address from your browser bar.',
  howSummary: 'How this is calculated, and its limits',
  how: [
    'Ground-motion amplitude ratio = 10 raised to the magnitude difference.',
    'Radiated energy uses the Gutenberg-Richter relation log10(E) = 1.5 × M + 4.8, with E in joules, so the energy ratio is 10 raised to 1.5 times the difference.',
    'One ton of TNT is taken as 4.184 × 10^9 joules. The TNT figure is only a way to picture the scale.',
    'This compares sources, not damage. Shaking at a place depends on depth, distance, local geology and how buildings are built. A deep magnitude 7 can shake less than a shallow magnitude 6.',
    'Energy is an approximation and applies best to moment magnitude. Other magnitude types can differ for the same earthquake.',
  ],
  same: (m) => `Earthquakes of the same magnitude (M${m}) release the same amount of energy.`,
  compare: (big, small, e, m) =>
    `A magnitude ${big} earthquake releases about ${e} times more energy than a magnitude ${small} earthquake, and its ground motion is about ${m} times larger.`,
  notDefined: 'not defined',
  tnt: {
    kg: (n) => `${n} kg of TNT`,
    t: (n) => `${n} tons of TNT`,
    kt: (n) => `${n} thousand tons of TNT`,
    mt: (n) => `${n} million tons of TNT`,
    gt: (n) => `${n} billion tons of TNT`,
  },
  commaDecimal: false,
  classes: { micro: 'Micro', minor: 'Minor', light: 'Light', moderate: 'Moderate', strong: 'Strong', major: 'Major', great: 'Great' },
};
export { EN_CALC as MAGNITUDE_CALC_EN };

const en: MagnitudeMessages = {
  path: T05_PATHS.magnitude.en,
  metaTitle: 'What is earthquake magnitude?',
  description:
    'Why a magnitude 7 earthquake releases about 32 times the energy of a magnitude 6, the Richter and moment magnitude scales, and a calculator.',
  crumbLearn: 'Learn',
  crumb: 'Earthquake magnitude',
  title: 'What is earthquake magnitude?',
  shortHeading: 'The short answer',
  short: [
    'Magnitude is a number for how big an earthquake is at its source. It is a logarithmic scale: each whole-number step up means about ',
    '10 times',
    ' more ground motion and about ',
    '32 times',
    ' more energy released.',
  ],
  shortNote: 'So a magnitude 7 earthquake is not “a bit bigger” than a magnitude 6. It releases roughly 32 times as much energy.',
  calcHeading: 'Compare two earthquakes',
  calcLede: 'Enter two magnitudes to see how much more energy and ground motion one has than the other.',
  classesHeading: 'Magnitude classes and typical effects',
  classesLede:
    'USGS groups earthquakes into classes. The effects are generalised: depth, distance, local geology and building quality matter as much as magnitude.',
  classesRegion: 'Magnitude classes table, scrollable',
  classesCaption: 'Earthquake magnitude classes',
  classCols: ['Class', 'Magnitude', 'Typical effects'],
  classRows: {} as MagnitudeMessages['classRows'],
  logHeading: 'Why the scale is logarithmic',
  log: [
    'Earthquakes range from tremors only instruments can detect to ruptures along hundreds of kilometres of fault. A logarithmic scale fits that enormous range into a handful of numbers. The recorded ground motion at a station grows tenfold per magnitude step, and because energy grows faster than motion, energy increases by a factor of about 31.6 per step.',
    [
      'Modern magnitudes for medium and large earthquakes are usually ',
      'moment magnitudes',
      ', which come from the physical size of the rupture rather than from how a particular instrument responded. Early automatic magnitudes are estimates and are often revised within hours.',
    ],
  ],
  termsHeading: 'Terms you will meet on earthquake pages',
  terms: [],
  footer: [
    'Definitions here follow standard seismological usage and USGS documentation. Want to see the numbers on real events? Open the ',
    'live earthquake monitor',
    '.',
  ],
  calc: EN_CALC,
  faq: [],
};

const es: MagnitudeMessages = {
  path: T05_PATHS.magnitude.es,
  metaTitle: 'Magnitud de un terremoto: qué es y cómo se mide, con calculadora',
  description:
    'Por qué un sismo de magnitud 7 libera unas 32 veces la energía de uno de magnitud 6, las escalas de Richter y de magnitud de momento, y una calculadora.',
  crumbLearn: 'Aprender',
  crumb: 'Magnitud de un terremoto',
  title: '¿Qué es la magnitud de un terremoto?',
  shortHeading: 'La respuesta corta',
  short: [
    'La magnitud es un número que indica el tamaño de un terremoto en su origen. La escala es logarítmica: cada punto entero más supone unas ',
    '10 veces',
    ' más movimiento del suelo y unas ',
    '32 veces',
    ' más energía liberada.',
  ],
  shortNote: 'Así que un terremoto de magnitud 7 no es «un poco mayor» que uno de magnitud 6: libera unas 32 veces más energía.',
  calcHeading: 'Compara dos terremotos',
  calcLede: 'Escribe dos magnitudes para ver cuánta más energía y movimiento del suelo tiene uno que otro.',
  classesHeading: 'Clases de magnitud y efectos habituales',
  classesLede:
    'El Servicio Geológico de EE. UU. (USGS) agrupa los terremotos en clases. Los efectos son generales: la profundidad, la distancia, el terreno y la calidad de los edificios importan tanto como la magnitud.',
  classesRegion: 'Tabla de clases de magnitud, se desplaza hacia los lados',
  classesCaption: 'Clases de magnitud de los terremotos',
  classCols: ['Clase', 'Magnitud', 'Efectos habituales'],
  classRows: {
    micro: ['menos de 3,0', 'Normalmente no lo nota la gente, pero lo registran los sismógrafos.'],
    minor: ['de 3,0 a 3,9', 'Se nota a menudo, pero casi nunca causa daños.'],
    light: ['de 4,0 a 4,9', 'Los objetos de la casa se mueven y se oyen ruidos. Es poco probable que haya daños importantes.'],
    moderate: ['de 5,0 a 5,9', 'Puede causar daños graves en edificios mal construidos en zonas pequeñas.'],
    strong: ['de 6,0 a 6,9', 'Puede ser destructivo en zonas pobladas de hasta unos 160 km de ancho.'],
    major: ['de 7,0 a 7,9', 'Puede causar daños graves en zonas más amplias.'],
    great: ['8,0 o más', 'Puede causar daños graves en zonas de varios cientos de kilómetros.'],
  },
  logHeading: 'Por qué la escala es logarítmica',
  log: [
    'Los terremotos van desde temblores que solo detectan los instrumentos hasta rupturas a lo largo de cientos de kilómetros de falla. Una escala logarítmica encaja esa enorme variedad en unos pocos números. El movimiento del suelo registrado en una estación se multiplica por diez con cada punto de magnitud y, como la energía crece más deprisa que el movimiento, se multiplica por unos 31,6 con cada punto.',
    [
      'Hoy, la magnitud de los terremotos medianos y grandes suele ser la ',
      'magnitud de momento',
      ', que se calcula a partir del tamaño físico de la ruptura y no de cómo respondió un instrumento concreto. Las primeras magnitudes automáticas son estimaciones y a menudo se corrigen en cuestión de horas.',
    ],
  ],
  termsHeading: 'Términos que verás en las páginas de terremotos',
  terms: [
    {
      slug: 'magnitude',
      term: 'Magnitud',
      quick: 'Un número que indica el tamaño de un terremoto en su origen. Cada punto entero supone unas 10 veces más movimiento del suelo y unas 32 veces más energía.',
      detail:
        'La magnitud se calcula a partir de los registros de las ondas sísmicas, así que describe el terremoto en sí, no la fuerza con que tembló un lugar concreto. Es logarítmica: por eso un magnitud 7 es muchísimo mayor que un magnitud 6. Las primeras magnitudes son estimaciones automáticas y a menudo se corrigen en cuestión de horas.',
    },
    {
      slug: 'moment-magnitude',
      term: 'Magnitud de momento (Mw)',
      quick: 'La escala de magnitud moderna de referencia para terremotos medianos y grandes, basada en cuánta roca se desplazó y en qué superficie de falla.',
      detail:
        'La magnitud de momento sale del momento sísmico: la rigidez de la roca por la superficie de falla que se desplazó por el desplazamiento medio. A diferencia de escalas más antiguas, no se satura en los terremotos más grandes. Los sismos pequeños se suelen dar con otros tipos de magnitud (como ml o md), que aparecen como «tipo de magnitud» en los datos.',
    },
    {
      slug: 'depth',
      term: 'Profundidad',
      quick: 'A cuántos kilómetros bajo la superficie empezó el terremoto.',
      detail:
        'Los sismólogos suelen llamar superficiales a los de 0 a 70 km, intermedios a los de 70 a 300 km y profundos a los de más de 300 km. Con la misma magnitud, los terremotos superficiales suelen sacudir la superficie con más fuerza que los profundos. La profundidad es uno de los datos menos seguros, sobre todo en las soluciones automáticas y en regiones remotas, y una pequeña parte de los sismos se da con una profundidad fija cuando no se puede determinar.',
    },
    {
      slug: 'epicenter',
      term: 'Epicentro',
      quick: 'El punto de la superficie de la Tierra situado justo encima de donde empezó el terremoto.',
      detail:
        'El mapa muestra epicentros. En los grandes terremotos la falla puede romperse a lo largo de decenas o cientos de kilómetros, así que los daños pueden extenderse mucho más allá del epicentro.',
    },
    {
      slug: 'hypocenter',
      term: 'Hipocentro (foco)',
      quick: 'El punto bajo tierra donde empezó la ruptura.',
      detail: 'Su profundidad es la profundidad del terremoto. El epicentro es el punto de la superficie situado justo encima.',
    },
    {
      slug: 'aftershock',
      term: 'Réplica',
      quick: 'Un terremoto menor que sigue a otro mayor (el sismo principal) en la misma zona.',
      detail:
        'Las réplicas se producen a medida que la corteza se ajusta a los cambios de tensión causados por el sismo principal. Son cada vez menos frecuentes, pero pueden seguir durante semanas o años. Decidir si un sismo es una réplica es un juicio científico, así que este sitio no marca los sismos como réplicas de forma automática.',
    },
    {
      slug: 'intensity',
      term: 'Intensidad (Mercalli modificada)',
      quick: 'Con qué fuerza se sintió la sacudida y cuántos daños causó en un lugar, en una escala del I al XII.',
      detail:
        'Un terremoto tiene una sola magnitud pero muchas intensidades: la sacudida suele ser más fuerte cerca del epicentro y varía con el terreno. El USGS combina datos de instrumentos y los avisos de «Did You Feel It?» para estimar la intensidad.',
    },
    {
      slug: 'felt-reports',
      term: 'Avisos de la gente («Did You Feel It?»)',
      quick: 'Los avisos de personas que sintieron el terremoto, recogidos por el USGS.',
      detail:
        'Más avisos suelen indicar que el terremoto lo sintió más gente, pero la cifra también depende de cuánta población vive cerca del epicentro y de lo rápido que se enviaron, así que no mide el tamaño del terremoto.',
    },
    {
      slug: 'pager-alert',
      term: 'Nivel de alerta PAGER',
      quick: 'Una estimación automática del USGS de las víctimas y pérdidas económicas probables: verde, amarillo, naranja o rojo.',
      detail:
        'PAGER (Prompt Assessment of Global Earthquakes for Response) solo se calcula para algunos terremotos y se revisa a medida que llega mejor información. Es una estimación, no una observación de lo ocurrido.',
    },
    {
      slug: 'tsunami-flag',
      term: 'Indicador de tsunami',
      quick:
        'Una marca que indica que el terremoto fue en una zona oceánica y lo bastante fuerte como para consultar a los centros de alerta de tsunamis. No significa que haya habido ni que vaya a haber un tsunami.',
      detail:
        'La marca de los datos del USGS solo remite a la información oficial sobre tsunamis. Para saber si hay peligro de tsunami, sigue a los centros oficiales de alerta y a la protección civil de tu zona.',
    },
    {
      slug: 'review-status',
      term: 'Automático o revisado',
      quick: 'Los sismos automáticos los genera un ordenador y pueden cambiar. Los revisados los ha comprobado un sismólogo.',
      detail:
        'La magnitud, la ubicación y la profundidad de una solución automática pueden cambiar bastante al revisarse. También se pueden borrar sismos que resultan no ser terremotos. Este sitio muestra si cada sismo está revisado o no.',
    },
    {
      slug: 'significance',
      term: 'Relevancia',
      quick: 'Un número del USGS que valora lo relevante que es un sismo. Cuanto mayor, más relevante.',
      detail:
        'Combina factores como la magnitud, la intensidad máxima estimada, los avisos de la gente y el impacto estimado. Es una ayuda para ordenar creada por el USGS, no una medida física.',
    },
    {
      slug: 'tsunami',
      term: 'Tsunami',
      quick: 'Una serie de olas, casi siempre provocada por un terremoto submarino, que puede inundar la costa hasta muy tierra adentro.',
      detail:
        'La primera ola a menudo no es la mayor, y el peligro puede durar horas. Un temblor fuerte en la costa, o que el mar se retire más de lo normal, es un aviso natural: sube a un lugar alto de inmediato.',
    },
  ],
  footer: [
    'Las definiciones siguen el uso habitual en sismología y la documentación del USGS. ¿Quieres ver las cifras en terremotos reales? Abre el ',
    'monitor de terremotos en directo',
    '.',
  ],
  calc: {
    errEmpty: 'Escribe una magnitud, por ejemplo 6,5.',
    errNumber: 'Escribe un número, por ejemplo 6,5.',
    errNegative: 'Usa en esta calculadora una magnitud de 0 o más.',
    errTooBig: 'Escribe una magnitud de 10 o menos. Los valores mayores no tienen sentido en esta escala.',
    warnHypothetical: 'El mayor terremoto registrado fue de una magnitud de unos 9,5, así que este valor es hipotético.',
    labelA: 'Terremoto A: magnitud',
    helpA: 'Magnitud de momento, normalmente entre 2 y 9,5.',
    labelB: 'Terremoto B: magnitud',
    helpB: 'El terremoto con el que comparar.',
    tableRegion: 'Tabla de comparación de energía, se desplaza hacia los lados',
    tableCaption: 'Energía estimada de cada terremoto',
    cols: ['Terremoto', 'Clase', 'Energía liberada', 'Energía para hacerse una idea'],
    about: (t) => `unas ${t}`,
    prompt: 'Escribe dos magnitudes válidas para ver la comparación.',
    copied: 'Enlace copiado',
    copy: 'Copiar el enlace a esta comparación',
    copyFailed: 'No se pudo copiar automáticamente. Copia la dirección de la barra del navegador.',
    howSummary: 'Cómo se calcula y sus límites',
    how: [
      'Relación de amplitud del movimiento del suelo = 10 elevado a la diferencia de magnitud.',
      'La energía liberada usa la relación de Gutenberg-Richter log10(E) = 1,5 × M + 4,8, con E en julios, así que la relación de energía es 10 elevado a 1,5 veces la diferencia.',
      'Se toma una tonelada de TNT como 4,184 × 10^9 julios. La cifra en TNT solo sirve para hacerse una idea de la escala.',
      'Esto compara el origen, no los daños. La sacudida en un lugar depende de la profundidad, la distancia, el terreno y cómo están construidos los edificios. Un magnitud 7 profundo puede sacudir menos que un magnitud 6 superficial.',
      'La energía es una aproximación y vale sobre todo para la magnitud de momento. Otros tipos de magnitud pueden dar valores distintos para el mismo terremoto.',
    ],
    same: (m) => `Los terremotos de la misma magnitud (M${m}) liberan la misma energía.`,
    compare: (big, small, e, m) =>
      `Un terremoto de magnitud ${big} libera unas ${e} veces más energía que uno de magnitud ${small}, y su movimiento del suelo es unas ${m} veces mayor.`,
    notDefined: 'sin definir',
    tnt: {
      kg: (n) => `${n} kg de TNT`,
      t: (n) => `${n} toneladas de TNT`,
      kt: (n) => `${n} mil toneladas de TNT`,
      mt: (n) => `${n} millones de toneladas de TNT`,
      gt: (n) => `${n} mil millones de toneladas de TNT`,
    },
    commaDecimal: true,
    classes: { micro: 'Micro', minor: 'Menor', light: 'Ligero', moderate: 'Moderado', strong: 'Fuerte', major: 'Mayor', great: 'Gran terremoto' },
  },
  faq: [
    {
      q: '¿Cuánto más fuerte es un terremoto de magnitud 7 que uno de 6?',
      a: 'Libera unas 32 veces más energía, y el movimiento del suelo que registran los sismógrafos es unas 10 veces mayor. Entre un 8 y un 6 la diferencia de energía es de unas 1000 veces.',
    },
    {
      q: '¿Es lo mismo la magnitud que la escala de Richter?',
      a: 'La escala de Richter fue la primera escala de magnitud, de 1935. Hoy los terremotos medianos y grandes se miden casi siempre con la magnitud de momento, que no se satura en los más grandes; los números son parecidos en el rango en que coinciden.',
    },
  ],
};

const pt: MagnitudeMessages = {
  path: T05_PATHS.magnitude.pt,
  metaTitle: 'Magnitude de terremoto: o que é e como se mede, com calculadora',
  description:
    'Por que um terremoto de magnitude 7 libera cerca de 32 vezes a energia de um de magnitude 6, as escalas Richter e de magnitude de momento, e uma calculadora.',
  crumbLearn: 'Aprender',
  crumb: 'Magnitude de terremoto',
  title: 'O que é a magnitude de um terremoto?',
  shortHeading: 'A resposta curta',
  short: [
    'A magnitude é um número que indica o tamanho de um terremoto na origem. A escala é logarítmica: cada ponto inteiro a mais significa cerca de ',
    '10 vezes',
    ' mais movimento do solo e cerca de ',
    '32 vezes',
    ' mais energia liberada.',
  ],
  shortNote: 'Ou seja, um terremoto de magnitude 7 não é “um pouco maior” que um de magnitude 6: ele libera cerca de 32 vezes mais energia.',
  calcHeading: 'Compare dois terremotos',
  calcLede: 'Digite duas magnitudes para ver quanto mais energia e movimento do solo um tem em relação ao outro.',
  classesHeading: 'Classes de magnitude e efeitos típicos',
  classesLede:
    'O Serviço Geológico dos EUA (USGS) agrupa os terremotos em classes. Os efeitos são gerais: profundidade, distância, tipo de solo e qualidade das construções pesam tanto quanto a magnitude.',
  classesRegion: 'Tabela de classes de magnitude, role para o lado',
  classesCaption: 'Classes de magnitude dos terremotos',
  classCols: ['Classe', 'Magnitude', 'Efeitos típicos'],
  classRows: {
    micro: ['abaixo de 3,0', 'Em geral as pessoas não sentem, mas os sismógrafos registram.'],
    minor: ['3,0 a 3,9', 'Costuma ser sentido, mas raramente causa danos.'],
    light: ['4,0 a 4,9', 'Objetos da casa balançam e fazem barulho. Danos sérios são improváveis.'],
    moderate: ['5,0 a 5,9', 'Pode causar danos graves a construções precárias em áreas pequenas.'],
    strong: ['6,0 a 6,9', 'Pode ser destrutivo em áreas habitadas de até cerca de 160 km de extensão.'],
    major: ['7,0 a 7,9', 'Pode causar danos graves em áreas maiores.'],
    great: ['8,0 ou mais', 'Pode causar danos graves em áreas de várias centenas de quilômetros.'],
  },
  logHeading: 'Por que a escala é logarítmica',
  log: [
    'Os terremotos vão de tremores que só os instrumentos detectam a rupturas ao longo de centenas de quilômetros de falha. Uma escala logarítmica encaixa essa variação enorme em poucos números. O movimento do solo registrado numa estação é multiplicado por dez a cada ponto de magnitude e, como a energia cresce mais rápido que o movimento, ela é multiplicada por cerca de 31,6 a cada ponto.',
    [
      'Hoje, a magnitude dos terremotos médios e grandes costuma ser a ',
      'magnitude de momento',
      ', calculada a partir do tamanho físico da ruptura, e não da resposta de um instrumento específico. As primeiras magnitudes automáticas são estimativas e muitas vezes são revistas em poucas horas.',
    ],
  ],
  termsHeading: 'Termos que você vai encontrar nas páginas de terremotos',
  terms: [
    {
      slug: 'magnitude',
      term: 'Magnitude',
      quick: 'Um número que indica o tamanho de um terremoto na origem. Cada ponto inteiro significa cerca de 10 vezes mais movimento do solo e cerca de 32 vezes mais energia.',
      detail:
        'A magnitude é calculada a partir dos registros das ondas sísmicas, então descreve o terremoto em si, e não a força com que um lugar tremeu. Ela é logarítmica: por isso um magnitude 7 é muito maior que um magnitude 6. As primeiras magnitudes são estimativas automáticas e muitas vezes são revistas em poucas horas.',
    },
    {
      slug: 'moment-magnitude',
      term: 'Magnitude de momento (Mw)',
      quick: 'A escala moderna de referência para terremotos médios e grandes, baseada em quanta rocha se deslocou e em que área de falha.',
      detail:
        'A magnitude de momento vem do momento sísmico: a rigidez da rocha vezes a área da falha que se deslocou vezes o deslocamento médio. Ao contrário das escalas mais antigas, ela não satura nos maiores terremotos. Tremores menores costumam ser informados com outros tipos de magnitude (como ml ou md), que aparecem como “tipo de magnitude” nos dados.',
    },
    {
      slug: 'depth',
      term: 'Profundidade',
      quick: 'A quantos quilômetros abaixo da superfície o terremoto começou.',
      detail:
        'Os sismólogos costumam chamar de rasos os de 0 a 70 km, de intermediários os de 70 a 300 km e de profundos os de mais de 300 km. Com a mesma magnitude, os terremotos rasos costumam sacudir a superfície com mais força que os profundos. A profundidade é um dos dados menos precisos, sobretudo nas soluções automáticas e em regiões remotas, e uma pequena parte dos tremores é informada com uma profundidade padrão quando ela não pode ser determinada.',
    },
    {
      slug: 'epicenter',
      term: 'Epicentro',
      quick: 'O ponto da superfície da Terra logo acima de onde o terremoto começou.',
      detail:
        'O mapa mostra epicentros. Nos grandes terremotos a falha pode se romper ao longo de dezenas ou centenas de quilômetros, então os danos podem ir muito além do epicentro.',
    },
    {
      slug: 'hypocenter',
      term: 'Hipocentro (foco)',
      quick: 'O ponto no subsolo onde a ruptura começou.',
      detail: 'A profundidade dele é a profundidade do terremoto. O epicentro é o ponto da superfície logo acima.',
    },
    {
      slug: 'aftershock',
      term: 'Réplica',
      quick: 'Um terremoto menor que vem depois de um maior (o tremor principal) na mesma região.',
      detail:
        'As réplicas acontecem enquanto a crosta se ajusta às mudanças de tensão causadas pelo tremor principal. Ficam cada vez menos frequentes, mas podem continuar por semanas ou anos. Dizer se um tremor é réplica é um julgamento científico, por isso este site não marca tremores como réplicas automaticamente.',
    },
    {
      slug: 'intensity',
      term: 'Intensidade (Mercalli modificada)',
      quick: 'Com que força o tremor foi sentido e quanto dano causou num lugar, numa escala de I a XII.',
      detail:
        'Um terremoto tem uma só magnitude, mas muitas intensidades: o tremor costuma ser mais forte perto do epicentro e varia com o tipo de solo. O USGS combina dados de instrumentos e os relatos do “Did You Feel It?” para estimar a intensidade.',
    },
    {
      slug: 'felt-reports',
      term: 'Relatos de quem sentiu (“Did You Feel It?”)',
      quick: 'Relatos de pessoas que sentiram o terremoto, reunidos pelo USGS.',
      detail:
        'Mais relatos em geral significam que mais gente sentiu o terremoto, mas o número também depende da população perto do epicentro e da rapidez com que os relatos chegaram, então não mede o tamanho do terremoto.',
    },
    {
      slug: 'pager-alert',
      term: 'Nível de alerta PAGER',
      quick: 'Uma estimativa automática do USGS das mortes e perdas econômicas prováveis: verde, amarelo, laranja ou vermelho.',
      detail:
        'O PAGER (Prompt Assessment of Global Earthquakes for Response) só é calculado para alguns terremotos e é revisto conforme chegam informações melhores. É uma estimativa, não uma observação do que aconteceu.',
    },
    {
      slug: 'tsunami-flag',
      term: 'Indicador de tsunami',
      quick:
        'Uma marca que indica que o terremoto foi numa região oceânica e forte o bastante para que os centros de alerta de tsunami sejam consultados. Não significa que houve ou que vai haver um tsunami.',
      detail:
        'A marca nos dados do USGS só remete às informações oficiais sobre tsunamis. Para saber se há risco de tsunami, siga os centros oficiais de alerta e a Defesa Civil da sua região.',
    },
    {
      slug: 'review-status',
      term: 'Automático ou revisado',
      quick: 'Tremores automáticos são gerados por computador e podem mudar. Os revisados foram conferidos por um sismólogo.',
      detail:
        'A magnitude, a localização e a profundidade de uma solução automática podem mudar bastante na revisão. Tremores também podem ser apagados quando se descobre que não eram terremotos. Este site mostra se cada tremor foi revisado ou não.',
    },
    {
      slug: 'significance',
      term: 'Relevância',
      quick: 'Um número do USGS que avalia quão relevante é um tremor. Quanto maior, mais relevante.',
      detail:
        'Combina fatores como magnitude, intensidade máxima estimada, relatos de quem sentiu e impacto estimado. É uma ajuda para ordenar criada pelo USGS, não uma medida física.',
    },
    {
      slug: 'tsunami',
      term: 'Tsunami',
      quick: 'Uma série de ondas, quase sempre causada por um terremoto submarino, que pode inundar o litoral até bem longe da praia.',
      detail:
        'A primeira onda muitas vezes não é a maior, e o perigo pode durar horas. Um tremor forte no litoral, ou o mar recuando muito mais que o normal, é um aviso natural: vá para um lugar alto imediatamente.',
    },
  ],
  footer: [
    'As definições seguem o uso comum na sismologia e a documentação do USGS. Quer ver os números em terremotos reais? Abra o ',
    'monitor de terremotos ao vivo',
    '.',
  ],
  calc: {
    errEmpty: 'Digite uma magnitude, por exemplo 6,5.',
    errNumber: 'Digite um número, por exemplo 6,5.',
    errNegative: 'Use nesta calculadora uma magnitude de 0 ou mais.',
    errTooBig: 'Digite uma magnitude de 10 ou menos. Valores maiores não fazem sentido nesta escala.',
    warnHypothetical: 'O maior terremoto já registrado teve magnitude de cerca de 9,5, então este valor é hipotético.',
    labelA: 'Terremoto A: magnitude',
    helpA: 'Magnitude de momento, em geral entre 2 e 9,5.',
    labelB: 'Terremoto B: magnitude',
    helpB: 'O terremoto para comparar.',
    tableRegion: 'Tabela de comparação de energia, role para o lado',
    tableCaption: 'Energia estimada de cada terremoto',
    cols: ['Terremoto', 'Classe', 'Energia liberada', 'Energia para comparar'],
    about: (t) => `cerca de ${t}`,
    prompt: 'Digite duas magnitudes válidas para ver a comparação.',
    copied: 'Link copiado',
    copy: 'Copiar o link desta comparação',
    copyFailed: 'Não foi possível copiar automaticamente. Copie o endereço da barra do navegador.',
    howSummary: 'Como isto é calculado, e seus limites',
    how: [
      'Razão de amplitude do movimento do solo = 10 elevado à diferença de magnitude.',
      'A energia liberada usa a relação de Gutenberg-Richter log10(E) = 1,5 × M + 4,8, com E em joules, então a razão de energia é 10 elevado a 1,5 vez a diferença.',
      'Uma tonelada de TNT é considerada 4,184 × 10^9 joules. O número em TNT serve só para dar uma ideia da escala.',
      'Isto compara a origem, não os danos. O tremor num lugar depende da profundidade, da distância, do tipo de solo e de como as construções foram feitas. Um magnitude 7 profundo pode tremer menos que um magnitude 6 raso.',
      'A energia é uma aproximação e vale melhor para a magnitude de momento. Outros tipos de magnitude podem dar valores diferentes para o mesmo terremoto.',
    ],
    same: (m) => `Terremotos da mesma magnitude (M${m}) liberam a mesma energia.`,
    compare: (big, small, e, m) =>
      `Um terremoto de magnitude ${big} libera cerca de ${e} vezes mais energia que um de magnitude ${small}, e o movimento do solo dele é cerca de ${m} vezes maior.`,
    notDefined: 'indefinido',
    tnt: {
      kg: (n) => `${n} kg de TNT`,
      t: (n) => `${n} toneladas de TNT`,
      kt: (n) => `${n} mil toneladas de TNT`,
      mt: (n) => `${n} milhões de toneladas de TNT`,
      gt: (n) => `${n} bilhões de toneladas de TNT`,
    },
    commaDecimal: true,
    classes: { micro: 'Micro', minor: 'Pequeno', light: 'Leve', moderate: 'Moderado', strong: 'Forte', major: 'Grande', great: 'Muito grande' },
  },
  faq: [
    {
      q: 'Quanto mais forte é um terremoto de magnitude 7 que um de 6?',
      a: 'Ele libera cerca de 32 vezes mais energia, e o movimento do solo registrado pelos sismógrafos é cerca de 10 vezes maior. Entre um 8 e um 6, a diferença de energia é de cerca de 1.000 vezes.',
    },
    {
      q: 'Magnitude é a mesma coisa que escala Richter?',
      a: 'A escala Richter foi a primeira escala de magnitude, de 1935. Hoje, terremotos médios e grandes são medidos quase sempre pela magnitude de momento, que não satura nos maiores; os números são parecidos na faixa em que as duas coincidem.',
    },
  ],
};

const de: MagnitudeMessages = {
  path: T05_PATHS.magnitude.de,
  metaTitle: 'Erdbeben-Magnitude: was die Stärke bedeutet, mit Rechner',
  description:
    'Warum ein Erdbeben der Magnitude 7 etwa 32-mal so viel Energie freisetzt wie eines der Magnitude 6, Richter- und Momenten-Magnitude, und ein Rechner.',
  crumbLearn: 'Wissen',
  crumb: 'Erdbeben-Magnitude',
  title: 'Was ist die Magnitude eines Erdbebens?',
  shortHeading: 'Die kurze Antwort',
  short: [
    'Die Magnitude ist eine Zahl für die Stärke eines Erdbebens an seinem Ursprung. Die Skala ist logarithmisch: Jede ganze Stufe mehr bedeutet etwa ',
    '10-mal',
    ' mehr Bodenbewegung und etwa ',
    '32-mal',
    ' mehr freigesetzte Energie.',
  ],
  shortNote: 'Ein Erdbeben der Magnitude 7 ist also nicht „etwas stärker“ als eines der Magnitude 6: Es setzt rund 32-mal so viel Energie frei.',
  calcHeading: 'Zwei Erdbeben vergleichen',
  calcLede: 'Geben Sie zwei Magnituden ein, um zu sehen, wie viel mehr Energie und Bodenbewegung das eine hat als das andere.',
  classesHeading: 'Magnitudenklassen und typische Auswirkungen',
  classesLede:
    'Der US-Geologiedienst (USGS) teilt Erdbeben in Klassen ein. Die Auswirkungen sind verallgemeinert: Tiefe, Entfernung, Untergrund und Bauweise zählen so viel wie die Magnitude.',
  classesRegion: 'Tabelle der Magnitudenklassen, seitlich scrollbar',
  classesCaption: 'Magnitudenklassen von Erdbeben',
  classCols: ['Klasse', 'Magnitude', 'Typische Auswirkungen'],
  classRows: {
    micro: ['unter 3,0', 'Meist nicht spürbar, aber von Seismografen aufgezeichnet.'],
    minor: ['3,0 bis 3,9', 'Oft spürbar, richtet aber selten Schäden an.'],
    light: ['4,0 bis 4,9', 'Gegenstände in Innenräumen wackeln und klirren. Größere Schäden sind unwahrscheinlich.'],
    moderate: ['5,0 bis 5,9', 'Kann an schlecht gebauten Gebäuden in kleinen Gebieten schwere Schäden verursachen.'],
    strong: ['6,0 bis 6,9', 'Kann in bewohnten Gebieten von bis zu etwa 160 km Durchmesser zerstörerisch sein.'],
    major: ['7,0 bis 7,9', 'Kann in größeren Gebieten schwere Schäden verursachen.'],
    great: ['8,0 oder mehr', 'Kann in Gebieten von mehreren hundert Kilometern Durchmesser schwere Schäden verursachen.'],
  },
  logHeading: 'Warum die Skala logarithmisch ist',
  log: [
    'Erdbeben reichen von Erschütterungen, die nur Messgeräte bemerken, bis zu Brüchen über Hunderte Kilometer einer Verwerfung. Eine logarithmische Skala bringt diese riesige Spanne in wenigen Zahlen unter. Die an einer Station gemessene Bodenbewegung verzehnfacht sich mit jeder Magnitudenstufe, und weil die Energie schneller wächst als die Bewegung, steigt sie pro Stufe um etwa das 31,6-Fache.',
    [
      'Heute werden mittlere und große Erdbeben meist mit der ',
      'Momenten-Magnitude',
      ' angegeben, die sich aus der physikalischen Größe des Bruchs ergibt und nicht daraus, wie ein bestimmtes Messgerät reagiert hat. Die ersten automatischen Magnituden sind Schätzungen und werden oft innerhalb von Stunden korrigiert.',
    ],
  ],
  termsHeading: 'Begriffe auf Erdbebenseiten',
  terms: [
    {
      slug: 'magnitude',
      term: 'Magnitude',
      quick: 'Eine Zahl für die Stärke eines Erdbebens an seinem Ursprung. Jede ganze Stufe bedeutet etwa 10-mal mehr Bodenbewegung und etwa 32-mal mehr Energie.',
      detail:
        'Die Magnitude wird aus Aufzeichnungen der Erdbebenwellen berechnet. Sie beschreibt also das Beben selbst, nicht, wie stark es an einem bestimmten Ort gebebt hat. Sie ist logarithmisch, deshalb ist ein Beben der Magnitude 7 viel stärker als eines der Magnitude 6. Die ersten Magnituden sind automatische Schätzungen und werden oft innerhalb von Stunden korrigiert.',
    },
    {
      slug: 'moment-magnitude',
      term: 'Momenten-Magnitude (Mw)',
      quick: 'Die heute übliche Magnitudenskala für mittlere und große Erdbeben, berechnet daraus, wie viel Gestein sich auf welcher Bruchfläche verschoben hat.',
      detail:
        'Die Momenten-Magnitude ergibt sich aus dem seismischen Moment: Steifigkeit des Gesteins mal Fläche des Bruchs mal mittlerer Versatz. Anders als ältere Skalen stößt sie bei den stärksten Beben nicht an eine Grenze. Kleinere Beben werden oft mit anderen Magnitudentypen (etwa ml oder md) angegeben, die in den Daten als „Magnitudentyp“ erscheinen.',
    },
    {
      slug: 'depth',
      term: 'Tiefe',
      quick: 'Wie viele Kilometer unter der Oberfläche das Erdbeben begann.',
      detail:
        'Seismologen nennen Beben von 0 bis 70 km meist flach, von 70 bis 300 km mitteltief und unter 300 km tief. Bei gleicher Magnitude erschüttern flache Beben die Oberfläche meist stärker als tiefe. Die Tiefe gehört zu den unsichersten Angaben, besonders bei automatischen Lösungen und in abgelegenen Gebieten; ein kleiner Teil der Beben wird mit einer Standardtiefe angegeben, wenn sie sich nicht bestimmen lässt.',
    },
    {
      slug: 'epicenter',
      term: 'Epizentrum',
      quick: 'Der Punkt an der Erdoberfläche direkt über dem Ort, an dem das Beben begann.',
      detail:
        'Die Karte zeigt Epizentren. Bei großen Beben kann die Verwerfung auf Dutzenden oder Hunderten Kilometern aufreißen, Schäden können also weit über das Epizentrum hinausreichen.',
    },
    {
      slug: 'hypocenter',
      term: 'Hypozentrum (Herd)',
      quick: 'Der Punkt unter der Erde, an dem der Bruch begann.',
      detail: 'Seine Tiefe ist die Bebentiefe. Das Epizentrum ist der Punkt an der Oberfläche direkt darüber.',
    },
    {
      slug: 'aftershock',
      term: 'Nachbeben',
      quick: 'Ein schwächeres Erdbeben, das in derselben Gegend auf ein stärkeres (das Hauptbeben) folgt.',
      detail:
        'Nachbeben entstehen, während sich die Erdkruste an die vom Hauptbeben veränderten Spannungen anpasst. Sie werden mit der Zeit seltener, können aber Wochen bis Jahre anhalten. Ob ein Beben ein Nachbeben ist, ist eine wissenschaftliche Einschätzung, deshalb kennzeichnet diese Seite Beben nicht automatisch als Nachbeben.',
    },
    {
      slug: 'intensity',
      term: 'Intensität (modifizierte Mercalli-Skala)',
      quick: 'Wie stark das Beben an einem Ort zu spüren war und wie viel Schaden es dort anrichtete, auf einer Skala von I bis XII.',
      detail:
        'Ein Erdbeben hat eine Magnitude, aber viele Intensitäten: Nahe dem Epizentrum bebt es meist stärker, und der Untergrund macht einen Unterschied. Der USGS schätzt die Intensität aus Messdaten und Meldungen bei „Did You Feel It?“.',
    },
    {
      slug: 'felt-reports',
      term: 'Meldungen von Betroffenen („Did You Feel It?“)',
      quick: 'Meldungen von Menschen, die das Beben gespürt haben, gesammelt vom USGS.',
      detail:
        'Mehr Meldungen heißen meist, dass mehr Menschen das Beben gespürt haben. Die Zahl hängt aber auch davon ab, wie viele Menschen nahe dem Epizentrum leben und wie schnell gemeldet wurde; sie ist also kein Maß für die Stärke des Bebens.',
    },
    {
      slug: 'pager-alert',
      term: 'PAGER-Warnstufe',
      quick: 'Eine automatische Schätzung des USGS zu wahrscheinlichen Todesopfern und wirtschaftlichen Schäden: grün, gelb, orange oder rot.',
      detail:
        'PAGER (Prompt Assessment of Global Earthquakes for Response) wird nur für manche Beben berechnet und mit besseren Informationen überarbeitet. Es ist eine Schätzung, keine Beobachtung dessen, was geschehen ist.',
    },
    {
      slug: 'tsunami-flag',
      term: 'Tsunami-Hinweis',
      quick:
        'Ein Hinweis, dass das Beben in einem Meeresgebiet lag und stark genug war, um die Tsunami-Warnzentren zu Rate zu ziehen. Er bedeutet nicht, dass es einen Tsunami gab oder geben wird.',
      detail:
        'Der Hinweis in den USGS-Daten verweist nur auf die offiziellen Tsunami-Informationen. Ob Tsunamigefahr besteht, sagen die offiziellen Warnzentren und der Katastrophenschutz vor Ort.',
    },
    {
      slug: 'review-status',
      term: 'Automatisch oder geprüft',
      quick: 'Automatische Beben erzeugt ein Computer, sie können sich noch ändern. Geprüfte hat ein Seismologe kontrolliert.',
      detail:
        'Magnitude, Ort und Tiefe einer automatischen Lösung können sich bei der Prüfung deutlich ändern. Beben können auch gelöscht werden, wenn sich herausstellt, dass es keine Erdbeben waren. Diese Seite zeigt bei jedem Beben, ob es geprüft ist.',
    },
    {
      slug: 'significance',
      term: 'Bedeutung',
      quick: 'Eine Zahl des USGS, die bewertet, wie bedeutend ein Ereignis ist. Je größer, desto bedeutender.',
      detail:
        'Sie verbindet Faktoren wie Magnitude, geschätzte höchste Intensität, Meldungen von Betroffenen und geschätzte Folgen. Es ist eine Rangfolge-Hilfe des USGS, keine physikalische Messgröße.',
    },
    {
      slug: 'tsunami',
      term: 'Tsunami',
      quick: 'Eine Folge von Meereswellen, meist durch ein Seebeben ausgelöst, die Küsten weit ins Landesinnere überfluten kann.',
      detail:
        'Die erste Welle ist oft nicht die größte, und die Gefahr kann Stunden andauern. Starkes Beben an der Küste oder ein ungewöhnlich weit zurückweichendes Meer sind natürliche Warnzeichen: Gehen Sie sofort auf höher gelegenes Gelände.',
    },
  ],
  footer: [
    'Die Begriffe folgen dem üblichen Gebrauch in der Seismologie und den Unterlagen des USGS. Die Zahlen an echten Beben sehen? Öffnen Sie die ',
    'Erdbeben-Übersicht in Echtzeit',
    '.',
  ],
  calc: {
    errEmpty: 'Geben Sie eine Magnitude ein, zum Beispiel 6,5.',
    errNumber: 'Geben Sie eine Zahl ein, zum Beispiel 6,5.',
    errNegative: 'Geben Sie in diesem Rechner eine Magnitude von 0 oder mehr ein.',
    errTooBig: 'Geben Sie eine Magnitude von höchstens 10 ein. Größere Werte sind auf dieser Skala nicht sinnvoll.',
    warnHypothetical: 'Das stärkste je gemessene Erdbeben hatte etwa Magnitude 9,5, dieser Wert ist also hypothetisch.',
    labelA: 'Erdbeben A: Magnitude',
    helpA: 'Momenten-Magnitude, meist zwischen 2 und 9,5.',
    labelB: 'Erdbeben B: Magnitude',
    helpB: 'Das Erdbeben zum Vergleich.',
    tableRegion: 'Tabelle zum Energievergleich, seitlich scrollbar',
    tableCaption: 'Geschätzte Energie jedes Erdbebens',
    cols: ['Erdbeben', 'Klasse', 'Abgestrahlte Energie', 'Energie zum Vergleich'],
    about: (t) => `etwa ${t}`,
    prompt: 'Geben Sie zwei gültige Magnituden ein, um den Vergleich zu sehen.',
    copied: 'Link kopiert',
    copy: 'Link zu diesem Vergleich kopieren',
    copyFailed: 'Automatisches Kopieren hat nicht geklappt. Kopieren Sie die Adresse aus der Adressleiste.',
    howSummary: 'Wie das berechnet wird, und wo die Grenzen liegen',
    how: [
      'Verhältnis der Bodenbewegung = 10 hoch Magnitudenunterschied.',
      'Die abgestrahlte Energie folgt der Gutenberg-Richter-Beziehung log10(E) = 1,5 × M + 4,8 mit E in Joule; das Energieverhältnis ist also 10 hoch dem 1,5-Fachen des Unterschieds.',
      'Eine Tonne TNT wird mit 4,184 × 10^9 Joule angesetzt. Die TNT-Angabe dient nur der Anschauung.',
      'Verglichen wird der Ursprung, nicht der Schaden. Wie stark es an einem Ort bebt, hängt von Tiefe, Entfernung, Untergrund und Bauweise ab. Ein tiefes Beben der Magnitude 7 kann schwächer zu spüren sein als ein flaches der Magnitude 6.',
      'Die Energie ist eine Näherung und gilt am besten für die Momenten-Magnitude. Andere Magnitudentypen können für dasselbe Beben abweichen.',
    ],
    same: (m) => `Erdbeben gleicher Magnitude (M${m}) setzen gleich viel Energie frei.`,
    compare: (big, small, e, m) =>
      `Ein Erdbeben der Magnitude ${big} setzt etwa ${e}-mal so viel Energie frei wie eines der Magnitude ${small}, und seine Bodenbewegung ist etwa ${m}-mal so stark.`,
    notDefined: 'nicht definiert',
    tnt: {
      kg: (n) => `${n} kg TNT`,
      t: (n) => `${n} Tonnen TNT`,
      kt: (n) => `${n} Tausend Tonnen TNT`,
      mt: (n) => `${n} Millionen Tonnen TNT`,
      gt: (n) => `${n} Milliarden Tonnen TNT`,
    },
    commaDecimal: true,
    classes: { micro: 'Mikro', minor: 'Sehr leicht', light: 'Leicht', moderate: 'Mittelstark', strong: 'Stark', major: 'Sehr stark', great: 'Extrem stark' },
  },
  faq: [
    {
      q: 'Wie viel stärker ist ein Erdbeben der Magnitude 7 als eines der Magnitude 6?',
      a: 'Es setzt etwa 32-mal so viel Energie frei, und die von Seismografen gemessene Bodenbewegung ist etwa 10-mal so groß. Zwischen 8 und 6 liegt ein Energieunterschied von etwa dem 1.000-Fachen.',
    },
    {
      q: 'Ist die Magnitude dasselbe wie die Richterskala?',
      a: 'Die Richterskala von 1935 war die erste Magnitudenskala. Heute werden mittlere und große Beben fast immer mit der Momenten-Magnitude gemessen, die bei den stärksten Beben nicht an eine Grenze stößt; wo sich beide überschneiden, liefern sie ähnliche Werte.',
    },
  ],
};

const fr: MagnitudeMessages = {
  path: T05_PATHS.magnitude.fr,
  metaTitle: 'Magnitude d’un séisme : ce qu’elle mesure, avec un calculateur',
  description:
    'Pourquoi un séisme de magnitude 7 libère environ 32 fois l’énergie d’un séisme de magnitude 6, les échelles de Richter et de moment, et un calculateur.',
  crumbLearn: 'Comprendre',
  crumb: 'Magnitude d’un séisme',
  title: 'Qu’est-ce que la magnitude d’un séisme ?',
  shortHeading: 'La réponse courte',
  short: [
    'La magnitude est un nombre qui mesure la taille d’un séisme à sa source. L’échelle est logarithmique : chaque degré entier de plus correspond à environ ',
    '10 fois',
    ' plus de mouvement du sol et environ ',
    '32 fois',
    ' plus d’énergie libérée.',
  ],
  shortNote: 'Un séisme de magnitude 7 n’est donc pas « un peu plus fort » qu’un séisme de magnitude 6 : il libère environ 32 fois plus d’énergie.',
  calcHeading: 'Comparer deux séismes',
  calcLede: 'Saisissez deux magnitudes pour voir combien l’un libère d’énergie et de mouvement du sol de plus que l’autre.',
  classesHeading: 'Classes de magnitude et effets habituels',
  classesLede:
    'L’institut d’études géologiques des États-Unis (USGS) classe les séismes par catégories. Les effets sont généraux : profondeur, distance, nature du sol et qualité des constructions comptent autant que la magnitude.',
  classesRegion: 'Tableau des classes de magnitude, défilement horizontal',
  classesCaption: 'Classes de magnitude des séismes',
  classCols: ['Classe', 'Magnitude', 'Effets habituels'],
  classRows: {
    micro: ['moins de 3,0', 'En général pas ressenti, mais enregistré par les sismographes.'],
    minor: ['3,0 à 3,9', 'Souvent ressenti, mais cause rarement des dégâts.'],
    light: ['4,0 à 4,9', 'Les objets bougent et s’entrechoquent à l’intérieur. Des dégâts importants sont peu probables.'],
    moderate: ['5,0 à 5,9', 'Peut causer de gros dégâts aux bâtiments mal construits sur de petites zones.'],
    strong: ['6,0 à 6,9', 'Peut être destructeur dans des zones habitées jusqu’à environ 160 km de large.'],
    major: ['7,0 à 7,9', 'Peut causer de graves dégâts sur de plus grandes zones.'],
    great: ['8,0 ou plus', 'Peut causer de graves dégâts sur des zones de plusieurs centaines de kilomètres.'],
  },
  logHeading: 'Pourquoi l’échelle est logarithmique',
  log: [
    'Les séismes vont de secousses que seuls les instruments détectent à des ruptures sur des centaines de kilomètres de faille. Une échelle logarithmique fait tenir cette énorme étendue en quelques chiffres. Le mouvement du sol enregistré par une station est multiplié par dix à chaque degré de magnitude et, comme l’énergie croît plus vite que le mouvement, elle est multipliée par environ 31,6 à chaque degré.',
    [
      'Aujourd’hui, la magnitude des séismes moyens et forts est le plus souvent la ',
      'magnitude de moment',
      ', tirée de la taille physique de la rupture et non de la réaction d’un instrument donné. Les premières magnitudes automatiques sont des estimations, souvent corrigées dans les heures qui suivent.',
    ],
  ],
  termsHeading: 'Les termes des pages sur les séismes',
  terms: [
    {
      slug: 'magnitude',
      term: 'Magnitude',
      quick: 'Un nombre qui mesure la taille d’un séisme à sa source. Chaque degré entier correspond à environ 10 fois plus de mouvement du sol et environ 32 fois plus d’énergie.',
      detail:
        'La magnitude est calculée à partir des enregistrements des ondes sismiques : elle décrit donc le séisme lui-même, pas la force de la secousse en un lieu donné. Elle est logarithmique, c’est pourquoi un séisme de magnitude 7 est bien plus fort qu’un séisme de magnitude 6. Les premières magnitudes sont des estimations automatiques, souvent corrigées dans les heures qui suivent.',
    },
    {
      slug: 'moment-magnitude',
      term: 'Magnitude de moment (Mw)',
      quick: 'L’échelle de référence actuelle pour les séismes moyens et forts, fondée sur la quantité de roche qui a glissé et sur quelle surface de faille.',
      detail:
        'La magnitude de moment découle du moment sismique : la rigidité de la roche multipliée par la surface de faille qui a glissé et par le glissement moyen. Contrairement aux échelles plus anciennes, elle ne sature pas pour les plus gros séismes. Les petits séismes sont souvent donnés avec d’autres types de magnitude (comme ml ou md), indiqués comme « type de magnitude » dans les données.',
    },
    {
      slug: 'depth',
      term: 'Profondeur',
      quick: 'À combien de kilomètres sous la surface le séisme a commencé.',
      detail:
        'Les sismologues appellent en général superficiels les séismes de 0 à 70 km, intermédiaires ceux de 70 à 300 km et profonds ceux de plus de 300 km. À magnitude égale, un séisme superficiel secoue en général plus fort la surface qu’un séisme profond. La profondeur fait partie des mesures les moins sûres, surtout pour les solutions automatiques et les régions reculées ; une petite partie des séismes est donnée à une profondeur par défaut quand elle ne peut pas être déterminée.',
    },
    {
      slug: 'epicenter',
      term: 'Épicentre',
      quick: 'Le point de la surface de la Terre situé juste au-dessus de l’endroit où le séisme a commencé.',
      detail:
        'La carte montre des épicentres. Lors des grands séismes, la faille peut rompre sur des dizaines ou des centaines de kilomètres : les dégâts peuvent donc s’étendre bien au-delà de l’épicentre.',
    },
    {
      slug: 'hypocenter',
      term: 'Hypocentre (foyer)',
      quick: 'Le point sous terre où la rupture a commencé.',
      detail: 'Sa profondeur est celle du séisme. L’épicentre est le point de la surface situé juste au-dessus.',
    },
    {
      slug: 'aftershock',
      term: 'Réplique',
      quick: 'Un séisme plus faible qui suit un séisme plus fort (le choc principal) dans la même zone.',
      detail:
        'Les répliques se produisent à mesure que la croûte s’adapte aux changements de contraintes causés par le choc principal. Elles deviennent moins fréquentes avec le temps, mais peuvent durer des semaines ou des années. Dire si un séisme est une réplique relève d’un jugement scientifique : ce site ne marque donc pas les séismes comme répliques de façon automatique.',
    },
    {
      slug: 'intensity',
      term: 'Intensité (échelle de Mercalli modifiée)',
      quick: 'La force avec laquelle la secousse a été ressentie et les dégâts qu’elle a causés en un lieu, sur une échelle de I à XII.',
      detail:
        'Un séisme a une seule magnitude mais de nombreuses intensités : la secousse est en général plus forte près de l’épicentre et varie selon la nature du sol. L’USGS combine les mesures des instruments et les témoignages « Did You Feel It? » pour estimer l’intensité.',
    },
    {
      slug: 'felt-reports',
      term: 'Témoignages (« Did You Feel It? »)',
      quick: 'Les témoignages des personnes qui ont ressenti le séisme, recueillis par l’USGS.',
      detail:
        'Plus de témoignages veut en général dire que plus de gens ont ressenti le séisme, mais leur nombre dépend aussi de la population proche de l’épicentre et de la rapidité des envois : ce n’est donc pas une mesure de la taille du séisme.',
    },
    {
      slug: 'pager-alert',
      term: 'Niveau d’alerte PAGER',
      quick: 'Une estimation automatique de l’USGS du nombre probable de victimes et des pertes économiques : vert, jaune, orange ou rouge.',
      detail:
        'PAGER (Prompt Assessment of Global Earthquakes for Response) n’est produit que pour certains séismes et révisé à mesure que de meilleures informations arrivent. C’est une estimation, pas une observation de ce qui s’est passé.',
    },
    {
      slug: 'tsunami-flag',
      term: 'Indicateur de tsunami',
      quick:
        'Une marque signalant que le séisme a eu lieu en zone océanique et qu’il était assez fort pour consulter les centres d’alerte aux tsunamis. Elle ne veut pas dire qu’un tsunami a eu lieu ou aura lieu.',
      detail:
        'La marque des données de l’USGS renvoie seulement aux informations officielles sur les tsunamis. Pour savoir s’il y a un danger de tsunami, suivez les centres d’alerte officiels et les consignes de la sécurité civile.',
    },
    {
      slug: 'review-status',
      term: 'Automatique ou révisé',
      quick: 'Les séismes automatiques sont produits par ordinateur et peuvent changer. Les séismes révisés ont été vérifiés par un sismologue.',
      detail:
        'La magnitude, la position et la profondeur d’une solution automatique peuvent nettement changer lors de la révision. Des séismes peuvent aussi être supprimés s’il s’avère que ce n’en étaient pas. Ce site indique pour chaque séisme s’il a été révisé.',
    },
    {
      slug: 'significance',
      term: 'Importance',
      quick: 'Un nombre de l’USGS qui note l’importance d’un séisme. Plus il est élevé, plus le séisme est important.',
      detail:
        'Il combine des facteurs comme la magnitude, l’intensité maximale estimée, les témoignages et l’impact estimé. C’est une aide au classement créée par l’USGS, pas une mesure physique.',
    },
    {
      slug: 'tsunami',
      term: 'Tsunami',
      quick: 'Une série de vagues, le plus souvent déclenchée par un séisme sous-marin, qui peut inonder les côtes loin à l’intérieur des terres.',
      detail:
        'La première vague n’est souvent pas la plus haute, et le danger peut durer des heures. Une forte secousse sur la côte, ou une mer qui se retire anormalement loin, est une alerte naturelle : gagnez immédiatement les hauteurs.',
    },
  ],
  footer: [
    'Ces définitions suivent l’usage courant en sismologie et la documentation de l’USGS. Envie de voir ces chiffres sur de vrais séismes ? Ouvrez le ',
    'suivi des séismes en direct',
    '.',
  ],
  calc: {
    errEmpty: 'Saisissez une magnitude, par exemple 6,5.',
    errNumber: 'Saisissez un nombre, par exemple 6,5.',
    errNegative: 'Utilisez une magnitude de 0 ou plus dans ce calculateur.',
    errTooBig: 'Saisissez une magnitude de 10 au plus. Au-delà, les valeurs n’ont pas de sens sur cette échelle.',
    warnHypothetical: 'Le plus fort séisme jamais enregistré était de magnitude 9,5 environ : cette valeur est donc hypothétique.',
    labelA: 'Séisme A : magnitude',
    helpA: 'Magnitude de moment, en général entre 2 et 9,5.',
    labelB: 'Séisme B : magnitude',
    helpB: 'Le séisme à comparer.',
    tableRegion: 'Tableau de comparaison d’énergie, défilement horizontal',
    tableCaption: 'Énergie estimée de chaque séisme',
    cols: ['Séisme', 'Classe', 'Énergie rayonnée', 'Pour se faire une idée'],
    about: (t) => `environ ${t}`,
    prompt: 'Saisissez deux magnitudes valides pour voir la comparaison.',
    copied: 'Lien copié',
    copy: 'Copier le lien de cette comparaison',
    copyFailed: 'La copie automatique n’a pas fonctionné. Copiez l’adresse dans la barre du navigateur.',
    howSummary: 'Comment c’est calculé, et les limites',
    how: [
      'Rapport d’amplitude du mouvement du sol = 10 puissance l’écart de magnitude.',
      'L’énergie rayonnée suit la relation de Gutenberg-Richter log10(E) = 1,5 × M + 4,8, avec E en joules : le rapport d’énergie vaut donc 10 puissance 1,5 fois l’écart.',
      'Une tonne de TNT est comptée pour 4,184 × 10^9 joules. Le chiffre en TNT sert seulement à se représenter l’échelle.',
      'On compare les sources, pas les dégâts. La secousse en un lieu dépend de la profondeur, de la distance, de la nature du sol et de la construction des bâtiments. Un séisme profond de magnitude 7 peut secouer moins qu’un séisme superficiel de magnitude 6.',
      'L’énergie est une approximation, valable surtout pour la magnitude de moment. D’autres types de magnitude peuvent différer pour un même séisme.',
    ],
    same: (m) => `Des séismes de même magnitude (M${m}) libèrent la même énergie.`,
    compare: (big, small, e, m) =>
      `Un séisme de magnitude ${big} libère environ ${e} fois plus d’énergie qu’un séisme de magnitude ${small}, et son mouvement du sol est environ ${m} fois plus grand.`,
    notDefined: 'non défini',
    tnt: {
      kg: (n) => `${n} kg de TNT`,
      t: (n) => `${n} tonnes de TNT`,
      kt: (n) => `${n} milliers de tonnes de TNT`,
      mt: (n) => `${n} millions de tonnes de TNT`,
      gt: (n) => `${n} milliards de tonnes de TNT`,
    },
    commaDecimal: true,
    classes: { micro: 'Micro', minor: 'Mineur', light: 'Léger', moderate: 'Modéré', strong: 'Fort', major: 'Majeur', great: 'Très fort' },
  },
  faq: [
    {
      q: 'Un séisme de magnitude 7 est-il beaucoup plus fort qu’un séisme de magnitude 6 ?',
      a: 'Il libère environ 32 fois plus d’énergie, et le mouvement du sol enregistré par les sismographes est environ 10 fois plus grand. Entre 8 et 6, l’écart d’énergie est d’environ 1 000 fois.',
    },
    {
      q: 'La magnitude, est-ce la même chose que l’échelle de Richter ?',
      a: 'L’échelle de Richter, de 1935, a été la première échelle de magnitude. Aujourd’hui, les séismes moyens et forts sont presque toujours mesurés par la magnitude de moment, qui ne sature pas pour les plus gros ; là où les deux se recoupent, elles donnent des valeurs proches.',
    },
  ],
};

export const MAGNITUDE_MESSAGES: Record<Locale, MagnitudeMessages> = { en, es, pt, de, fr };
