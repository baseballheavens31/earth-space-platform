/** Volcanic Explosivity Index (/volcano-vei and twins): the scale, a calculator, comparisons and famous eruptions. */
import type { Locale } from '../locales';
import type { Faq } from '../../lib/faqs';

export type EruptionId =
  | 'kilauea'
  | 'ruiz'
  | 'eyjafjallajokull'
  | 'vesuvius'
  | 'st-helens'
  | 'hunga-tonga'
  | 'krakatoa'
  | 'novarupta'
  | 'pinatubo'
  | 'huaynaputina'
  | 'tambora'
  | 'samalas'
  | 'taupo-232'
  | 'santorini'
  | 'oruanui'
  | 'toba'
  | 'yellowstone';

type Eruption = { name: string; when: string };
export interface VeiMessages {
  path: string;
  home: string;
  crumb: string;
  metaTitle: string;
  description: string;
  title: string;
  lede: string;
  inShortLead: string;
  inShort: string;
  chartAria: string;
  chartLabel: (v: number) => string;
  circlesNote: string;
  tableAria: string;
  caption: string;
  cols: string[];
  /** Per level 0 to 8: description, volume thrown out, column height, example. */
  levels: { word: string; ejecta: string; column: string; example: string }[];
  /** How often, as a table cell (capitalised) and inside a sentence. */
  howOften: string[];
  howOftenIn: string[];
  calcHeading: string;
  calcIntro: string;
  volume: string;
  unit: string;
  units: { km3: string; mi3: string; m3: string };
  calcResult: (word: string, often: string, example: string) => string;
  enterVolume: string;
  calcNote: string;
  cmpHeading: string;
  first: string;
  second: string;
  option: (name: string, when: string, vei: number) => string;
  same: (a: Eruption, b: Eruption, vei: number) => string;
  vsZero: (big: Eruption, bigVei: number, small: Eruption) => string;
  times: (big: Eruption, bigVei: number, ratio: string, small: Eruption, smallVei: number) => string;
  famousHeading: string;
  famous: Record<EruptionId, { name: string; when: string; note: string }>;
  perspectiveHeading: string;
  perspective: string;
  deadly: string;
  links: { text: string; to: string }[];
  credit: string;
  faq: Faq[];
}

const en: VeiMessages = {
  path: '/volcano-vei',
  home: 'Home',
  crumb: 'Eruption size (VEI)',
  metaTitle: 'Volcanic Explosivity Index (VEI): eruption sizes compared',
  description:
    'The 0 to 8 scale for volcanic eruptions: how much rock and ash each level throws out, how high the column rises, and famous examples.',
  title: 'How big was that eruption? The VEI scale',
  lede: 'The Volcanic Explosivity Index rates eruptions from 0 to 8 by how much rock and ash they throw out and how high the column rises. Each step up is about ten times bigger.',
  inShortLead: 'In short:',
  inShort:
    'VEI 0–1 eruptions happen every day, a VEI 4 like Eyjafjallajökull about every year and a half, a VEI 6 like Pinatubo every 50 to 100 years, and a VEI 7 like Tambora (1815, the largest in recorded history) every 500 to 1,000 years. VEI 8 “supereruptions” are rarer than once in 50,000 years; the last was about 26,500 years ago.',
  chartAria: 'VEI scale chart, scrolls sideways on small screens',
  chartLabel: () => 'Circles for VEI 1 to 8, each about ten times the volume of the one before.',
  circlesNote: 'Circles grow steadily to fit the page; the real jump in volume is ten times per step.',
  tableAria: 'VEI table, scrolls sideways on small screens',
  caption: 'Volcanic Explosivity Index levels with ejected volume, column height, how often they happen and an example',
  cols: ['VEI', 'Description', 'Rock and ash thrown out', 'Eruption column', 'How often worldwide', 'Example'],
  levels: [],
  howOften: [],
  howOftenIn: [],
  calcHeading: 'VEI from an eruption’s volume',
  calcIntro: 'Enter the bulk volume of rock, ash and pumice thrown out (often given in news reports and studies).',
  volume: 'Volume',
  unit: 'Unit',
  units: { km3: 'cubic kilometres (km³)', mi3: 'cubic miles (mi³)', m3: 'cubic metres (m³)' },
  calcResult: (w, o, e) => ` (${w}): eruptions this size happen ${o} somewhere in the world. Example: ${e}.`,
  enterVolume: 'Enter a volume of zero or more.',
  calcNote: 'The full rating also weighs column height and how long the blast lasted, so a published VEI can differ by one from the volume alone.',
  cmpHeading: 'Compare two eruptions',
  first: 'First eruption',
  second: 'Second eruption',
  option: (n, w, v) => `${n}, ${w} (VEI ${v})`,
  same: () => '',
  vsZero: () => '',
  times: () => '',
  famousHeading: 'Famous eruptions by size',
  famous: {} as VeiMessages['famous'],
  perspectiveHeading: 'Putting it in perspective',
  perspective:
    'VEI 0 and 1 eruptions happen somewhere almost every day. A VEI 5 like Mount St. Helens comes about once a decade worldwide. VEI 6 eruptions such as Pinatubo in 1991 can cool the whole planet by about half a degree Celsius for a year or two, by filling the stratosphere with sulfur haze. Tambora (VEI 7) caused the “year without a summer” of 1816. No VEI 8 eruption has happened in recorded history.',
  deadly: '',
  links: [],
  credit:
    'Scale after Newhall and Self (1982), as used by the Smithsonian Global Volcanism Program. Example eruptions as rated by the Smithsonian. How often each size happens is a rough worldwide average from the eruption record.',
  faq: [],
};

const es: VeiMessages = {
  path: '/es/indice-de-explosividad-volcanica',
  home: 'Inicio',
  crumb: 'Índice de explosividad volcánica',
  metaTitle: 'Índice de explosividad volcánica (IEV): tamaño de las erupciones',
  description:
    'La escala de 0 a 8 de las erupciones volcánicas: cuánta roca y ceniza expulsa cada nivel, a qué altura sube la columna y erupciones famosas.',
  title: '¿De qué tamaño fue esa erupción? La escala IEV',
  lede: 'El índice de explosividad volcánica (IEV, o VEI en inglés) clasifica las erupciones de 0 a 8 según cuánta roca y ceniza expulsan y a qué altura sube la columna eruptiva. Cada nivel es unas diez veces mayor que el anterior.',
  inShortLead: 'En resumen:',
  inShort:
    'Las erupciones de IEV 0–1 ocurren a diario; una de IEV 4 como la del Eyjafjallajökull, cada año y medio más o menos; una de IEV 6 como la del Pinatubo, cada 50 a 100 años, y una de IEV 7 como la del Tambora (1815, la mayor de la historia registrada), cada 500 a 1000 años. Las «supererupciones» de IEV 8 ocurren menos de una vez cada 50 000 años; la última fue hace unos 26 500 años.',
  chartAria: 'Gráfico de la escala IEV; en pantallas pequeñas se desplaza hacia los lados',
  chartLabel: () => 'Círculos para los IEV 1 a 8; cada uno representa unas diez veces el volumen del anterior.',
  circlesNote: 'Los círculos crecen poco a poco para caber en la página; el salto real de volumen es de diez veces por nivel.',
  tableAria: 'Tabla del IEV; en pantallas pequeñas se desplaza hacia los lados',
  caption: 'Niveles del índice de explosividad volcánica con el volumen expulsado, la altura de la columna, la frecuencia y un ejemplo',
  cols: ['IEV', 'Descripción', 'Roca y ceniza expulsadas', 'Columna eruptiva', 'Frecuencia en el mundo', 'Ejemplo'],
  levels: [
    { word: 'No explosiva', ejecta: 'menos de 10 000 m³', column: 'menos de 100 m', example: 'coladas de lava del Kīlauea, Hawái' },
    { word: 'Suave', ejecta: '10 000 m³ o más', column: 'de 100 m a 1 km', example: 'Stromboli, Italia (pequeñas explosiones frecuentes)' },
    { word: 'Explosiva', ejecta: '1 millón de m³ o más', column: 'de 1 a 5 km', example: 'Sakurajima, Japón (erupciones habituales)' },
    { word: 'Severa', ejecta: '10 millones de m³ o más', column: 'de 3 a 15 km', example: 'Nevado del Ruiz, Colombia, 1985' },
    { word: 'Cataclísmica', ejecta: '0,1 km³ o más', column: 'de 10 a 25 km', example: 'Eyjafjallajökull, Islandia, 2010' },
    { word: 'Paroxística', ejecta: '1 km³ o más', column: 'más de 25 km', example: 'monte Santa Helena, EE. UU., 1980' },
    { word: 'Colosal', ejecta: '10 km³ o más', column: 'más de 25 km', example: 'Pinatubo, Filipinas, 1991' },
    { word: 'Supercolosal', ejecta: '100 km³ o más', column: 'más de 25 km', example: 'Tambora, Indonesia, 1815' },
    { word: 'Megacolosal', ejecta: '1000 km³ o más', column: 'más de 25 km', example: 'Yellowstone, hace unos 2,1 millones de años' },
  ],
  howOften: [
    'Continuamente',
    'Cada día',
    'Cada dos semanas aprox.',
    'Cada tres meses aprox.',
    'Cada 18 meses aprox.',
    'Cada 12 años aprox.',
    'Cada 50 a 100 años',
    'Cada 500 a 1000 años',
    'Menos de una vez cada 50 000 años',
  ],
  howOftenIn: [
    'continuamente',
    'cada día',
    'más o menos cada dos semanas',
    'más o menos cada tres meses',
    'más o menos cada 18 meses',
    'más o menos cada 12 años',
    'cada 50 a 100 años',
    'cada 500 a 1000 años',
    'menos de una vez cada 50 000 años',
  ],
  calcHeading: 'El IEV a partir del volumen de una erupción',
  calcIntro: 'Introduce el volumen total de roca, ceniza y pómez expulsado (suele aparecer en noticias y estudios).',
  volume: 'Volumen',
  unit: 'Unidad',
  units: { km3: 'kilómetros cúbicos (km³)', mi3: 'millas cúbicas (mi³)', m3: 'metros cúbicos (m³)' },
  calcResult: (w, o, e) => ` (${w.toLowerCase()}): las erupciones de este tamaño ocurren ${o} en algún lugar del mundo. Ejemplo: ${e}.`,
  enterVolume: 'Introduce un volumen de cero o más.',
  calcNote:
    'La clasificación completa también tiene en cuenta la altura de la columna y la duración de la explosión, así que un IEV publicado puede diferir en un nivel del que da solo el volumen.',
  cmpHeading: 'Compara dos erupciones',
  first: 'Primera erupción',
  second: 'Segunda erupción',
  option: (n, w, v) => `${n}, ${w} (IEV ${v})`,
  same: (a, b, v) =>
    `${a.name} (${a.when}) y ${b.name} (${b.when}) tienen ambas IEV ${v}: el mismo orden de tamaño, aunque dentro de un mismo nivel una puede ser hasta unas diez veces mayor que la otra.`,
  vsZero: (big, bv, small) =>
    `${big.name} (${big.when}, IEV ${bv}) fue una erupción explosiva; ${small.name} (IEV 0) es sobre todo lava que fluye, con menos de 10 000 m³ de ceniza, así que en realidad no son comparables en tamaño.`,
  times: (big, bv, r, small, sv) =>
    `${big.name} (${big.when}, IEV ${bv}) expulsó unas ${r} veces más roca y ceniza que ${small.name} (${small.when}, IEV ${sv}), comparando la erupción más pequeña de cada nivel.`,
  famousHeading: 'Erupciones famosas por tamaño',
  famous: {
    kilauea: { name: 'Kīlauea, Hawái', when: 'coladas de lava en curso', note: 'La lava sale sin grandes explosiones; la erupción de 2018 destruyó cientos de casas sin una gran explosión.' },
    ruiz: { name: 'Nevado del Ruiz, Colombia', when: '1985', note: 'Una erupción pequeña que fundió el hielo de la cumbre; los lahares que siguieron sepultaron la ciudad de Armero.' },
    eyjafjallajokull: { name: 'Eyjafjallajökull, Islandia', when: '2010', note: 'Su nube de ceniza cerró gran parte del espacio aéreo europeo durante una semana.' },
    vesuvius: { name: 'Vesubio, Italia', when: '79 d. C.', note: 'Sepultó Pompeya y Herculano.' },
    'st-helens': { name: 'Monte Santa Helena, EE. UU.', when: '1980', note: 'Una explosión lateral tras el derrumbe de la cara norte en un deslizamiento.' },
    'hunga-tonga': {
      name: 'Hunga Tonga–Hunga Haʻapai, Tonga',
      when: '2022',
      note: 'Una explosión submarina cuya onda de presión dio varias vueltas al planeta y provocó un tsunami en todo el Pacífico.',
    },
    krakatoa: { name: 'Krakatoa, Indonesia', when: '1883', note: 'Se oyó a miles de kilómetros; sus tsunamis causaron la mayoría de las muertes.' },
    novarupta: { name: 'Novarupta, Alaska', when: '1912', note: 'La mayor erupción del siglo XX por volumen, en un valle remoto.' },
    pinatubo: { name: 'Pinatubo, Filipinas', when: '1991', note: 'Enfrió el planeta alrededor de medio grado Celsius en 1992.' },
    huaynaputina: { name: 'Huaynaputina, Perú', when: '1600', note: 'La mayor erupción de la historia registrada de Sudamérica.' },
    tambora: { name: 'Tambora, Indonesia', when: '1815', note: 'La mayor de la historia registrada; 1816 fue el «año sin verano».' },
    samalas: { name: 'Samalas, Indonesia', when: '1257', note: 'Se descubrió por el azufre en los hielos polares antes de identificar el volcán.' },
    'taupo-232': { name: 'Taupō, Nueva Zelanda', when: 'hacia el 232 d. C.', note: 'Arrasó bosques en gran parte de la Isla Norte, antes de que hubiera gente allí.' },
    santorini: { name: 'Santorini (Thera), Grecia', when: 'hacia el 1600 a. C.', note: 'Sepultó la ciudad de la Edad del Bronce de Akrotiri.' },
    oruanui: { name: 'Oruanui (Taupō), Nueva Zelanda', when: 'hace unos 26 500 años', note: 'La erupción de IEV 8 más reciente.' },
    toba: { name: 'Toba, Indonesia', when: 'hace unos 74 000 años', note: 'Dejó el lago Toba, un lago de cráter de unos 100 km de largo.' },
    yellowstone: {
      name: 'Yellowstone, EE. UU.',
      when: 'hace unos 2,1 millones de años',
      note: 'La erupción de Huckleberry Ridge, la mayor de las tres erupciones de caldera de Yellowstone.',
    },
  },
  perspectiveHeading: 'Para ponerlo en perspectiva',
  perspective:
    'Las erupciones de IEV 0 y 1 ocurren en algún lugar casi cada día. Una de IEV 5 como la del monte Santa Helena llega más o menos una vez por década en el mundo. Las de IEV 6, como la del Pinatubo en 1991, pueden enfriar todo el planeta alrededor de medio grado Celsius durante uno o dos años, al llenar la estratosfera de una bruma de azufre. El Tambora (IEV 7) provocó el «año sin verano» de 1816. En la historia registrada no ha habido ninguna erupción de IEV 8.',
  deadly:
    'El IEV mide el tamaño, no la letalidad: una erupción pequeña puede ser mortal si funde glaciares y provoca lahares, como en el Nevado del Ruiz en 1985.',
  links: [
    { text: 'Compara también con los ', to: '' },
    { text: 'terremotos de hoy', to: '/es/terremotos' },
    { text: '.', to: '' },
  ],
  credit:
    'Escala según Newhall y Self (1982), tal como la usa el Global Volcanism Program de la Smithsonian. Erupciones de ejemplo según la clasificación de la Smithsonian. La frecuencia de cada tamaño es una media mundial aproximada del registro de erupciones.',
  faq: [
    {
      q: '¿Qué es el índice de explosividad volcánica?',
      a: 'Una escala de 0 a 8 para el tamaño de las erupciones explosivas, basada sobre todo en cuánto material expulsan y a qué altura sube la columna. Cada nivel supone unas diez veces más material. Las coladas de lava tranquilas como las de Hawái son IEV 0 o 1; el monte Santa Helena en 1980 fue IEV 5, y el Pinatubo en 1991, IEV 6.',
    },
    {
      q: '¿Cuál fue la mayor erupción de la historia?',
      a: 'En la historia registrada, la del Tambora, en Indonesia, en 1815 (IEV 7), que causó el «año sin verano» de 1816. Erupciones mayores, de IEV 8, como la del Toba hace unos 74 000 años y las de Yellowstone, ocurrieron mucho antes de que hubiera registros escritos.',
    },
    {
      q: '¿Puede una gran erupción cambiar el clima?',
      a: 'Sí, durante uno o dos años. El gas de azufre que llega a la estratosfera forma gotitas diminutas que reflejan la luz del Sol. El Pinatubo enfrió el mundo unos 0,5 °C en 1992. El efecto desaparece a medida que las gotitas caen.',
    },
    {
      q: '¿Cada cuánto ocurren las mayores erupciones?',
      a: 'Aproximadamente: una de IEV 5 como la del Santa Helena cada 12 años en algún lugar del mundo, una de IEV 6 como la del Pinatubo cada 50 a 100 años, una de IEV 7 como la del Tambora cada 500 a 1000 años, y una de IEV 8 menos de una vez cada 50 000 años. La última de IEV 8 fue la de Oruanui, en Nueva Zelanda, hace unos 26 500 años.',
    },
  ],
};

const pt: VeiMessages = {
  path: '/pt/indice-de-explosividade-vulcanica',
  home: 'Início',
  crumb: 'Índice de explosividade vulcânica',
  metaTitle: 'Índice de explosividade vulcânica (IEV): tamanho das erupções',
  description:
    'A escala de 0 a 8 das erupções vulcânicas: quanta rocha e cinza cada nível lança, a que altura sobe a coluna e exemplos de erupções famosas.',
  title: 'Qual foi o tamanho daquela erupção? A escala IEV',
  lede: 'O índice de explosividade vulcânica (IEV, ou VEI em inglês) classifica as erupções de 0 a 8 pela quantidade de rocha e cinza lançadas e pela altura da coluna eruptiva. Cada nível é cerca de dez vezes maior que o anterior.',
  inShortLead: 'Em resumo:',
  inShort:
    'Erupções de IEV 0–1 acontecem todos os dias; uma de IEV 4 como a do Eyjafjallajökull, mais ou menos a cada ano e meio; uma de IEV 6 como a do Pinatubo, a cada 50 a 100 anos; e uma de IEV 7 como a do Tambora (1815, a maior da história registrada), a cada 500 a 1.000 anos. As “supererupções” de IEV 8 ocorrem menos de uma vez a cada 50 mil anos; a última foi há cerca de 26.500 anos.',
  chartAria: 'Gráfico da escala IEV; em telas pequenas, role para os lados',
  chartLabel: () => 'Círculos para os IEV 1 a 8; cada um representa cerca de dez vezes o volume do anterior.',
  circlesNote: 'Os círculos crescem aos poucos para caber na página; o salto real de volume é de dez vezes por nível.',
  tableAria: 'Tabela do IEV; em telas pequenas, role para os lados',
  caption: 'Níveis do índice de explosividade vulcânica com o volume lançado, a altura da coluna, a frequência e um exemplo',
  cols: ['IEV', 'Descrição', 'Rocha e cinza lançadas', 'Coluna eruptiva', 'Frequência no mundo', 'Exemplo'],
  levels: [
    { word: 'Não explosiva', ejecta: 'menos de 10.000 m³', column: 'menos de 100 m', example: 'derrames de lava do Kīlauea, Havaí' },
    { word: 'Suave', ejecta: '10.000 m³ ou mais', column: 'de 100 m a 1 km', example: 'Stromboli, Itália (pequenas explosões frequentes)' },
    { word: 'Explosiva', ejecta: '1 milhão de m³ ou mais', column: 'de 1 a 5 km', example: 'Sakurajima, Japão (erupções típicas)' },
    { word: 'Severa', ejecta: '10 milhões de m³ ou mais', column: 'de 3 a 15 km', example: 'Nevado del Ruiz, Colômbia, 1985' },
    { word: 'Cataclísmica', ejecta: '0,1 km³ ou mais', column: 'de 10 a 25 km', example: 'Eyjafjallajökull, Islândia, 2010' },
    { word: 'Paroxística', ejecta: '1 km³ ou mais', column: 'mais de 25 km', example: 'Monte Santa Helena, EUA, 1980' },
    { word: 'Colossal', ejecta: '10 km³ ou mais', column: 'mais de 25 km', example: 'Pinatubo, Filipinas, 1991' },
    { word: 'Supercolossal', ejecta: '100 km³ ou mais', column: 'mais de 25 km', example: 'Tambora, Indonésia, 1815' },
    { word: 'Megacolossal', ejecta: '1.000 km³ ou mais', column: 'mais de 25 km', example: 'Yellowstone, há cerca de 2,1 milhões de anos' },
  ],
  howOften: [
    'O tempo todo',
    'Todo dia',
    'A cada duas semanas, mais ou menos',
    'A cada três meses, mais ou menos',
    'A cada 18 meses, mais ou menos',
    'A cada 12 anos, mais ou menos',
    'A cada 50 a 100 anos',
    'A cada 500 a 1.000 anos',
    'Menos de uma vez a cada 50 mil anos',
  ],
  howOftenIn: [
    'o tempo todo',
    'todo dia',
    'mais ou menos a cada duas semanas',
    'mais ou menos a cada três meses',
    'mais ou menos a cada 18 meses',
    'mais ou menos a cada 12 anos',
    'a cada 50 a 100 anos',
    'a cada 500 a 1.000 anos',
    'menos de uma vez a cada 50 mil anos',
  ],
  calcHeading: 'O IEV a partir do volume de uma erupção',
  calcIntro: 'Informe o volume total de rocha, cinza e pedra-pomes lançado (costuma aparecer em notícias e estudos).',
  volume: 'Volume',
  unit: 'Unidade',
  units: { km3: 'quilômetros cúbicos (km³)', mi3: 'milhas cúbicas (mi³)', m3: 'metros cúbicos (m³)' },
  calcResult: (w, o, e) => ` (${w.toLowerCase()}): erupções desse tamanho acontecem ${o} em algum lugar do mundo. Exemplo: ${e}.`,
  enterVolume: 'Informe um volume de zero ou mais.',
  calcNote:
    'A classificação completa também considera a altura da coluna e a duração da explosão, então um IEV publicado pode ficar um nível acima ou abaixo do que indica só o volume.',
  cmpHeading: 'Compare duas erupções',
  first: 'Primeira erupção',
  second: 'Segunda erupção',
  option: (n, w, v) => `${n}, ${w} (IEV ${v})`,
  same: (a, b, v) =>
    `${a.name} (${a.when}) e ${b.name} (${b.when}) têm ambas IEV ${v}: a mesma ordem de tamanho, embora dentro do mesmo nível uma possa ser até umas dez vezes maior que a outra.`,
  vsZero: (big, bv, small) =>
    `${big.name} (${big.when}, IEV ${bv}) foi uma erupção explosiva; ${small.name} (IEV 0) é sobretudo lava que escorre, com menos de 10.000 m³ de cinza, então as duas não são realmente comparáveis em tamanho.`,
  times: (big, bv, r, small, sv) =>
    `${big.name} (${big.when}, IEV ${bv}) lançou cerca de ${r} vezes mais rocha e cinza que ${small.name} (${small.when}, IEV ${sv}), comparando a menor erupção de cada nível.`,
  famousHeading: 'Erupções famosas por tamanho',
  famous: {
    kilauea: { name: 'Kīlauea, Havaí', when: 'derrames de lava em andamento', note: 'A lava escorre em vez de explodir; a erupção de 2018 destruiu centenas de casas sem uma grande explosão.' },
    ruiz: { name: 'Nevado del Ruiz, Colômbia', when: '1985', note: 'Uma erupção pequena que derreteu o gelo do cume; as avalanches de lama que vieram depois soterraram a cidade de Armero.' },
    eyjafjallajokull: { name: 'Eyjafjallajökull, Islândia', when: '2010', note: 'Sua nuvem de cinzas fechou boa parte do espaço aéreo da Europa por cerca de uma semana.' },
    vesuvius: { name: 'Vesúvio, Itália', when: '79 d.C.', note: 'Soterrou Pompeia e Herculano.' },
    'st-helens': { name: 'Monte Santa Helena, EUA', when: '1980', note: 'Uma explosão lateral depois que a face norte desabou num deslizamento.' },
    'hunga-tonga': {
      name: 'Hunga Tonga–Hunga Haʻapai, Tonga',
      when: '2022',
      note: 'Uma explosão submarina cuja onda de pressão deu várias voltas ao planeta e provocou um tsunami em todo o Pacífico.',
    },
    krakatoa: { name: 'Krakatoa, Indonésia', when: '1883', note: 'Foi ouvida a milhares de quilômetros; seus tsunamis causaram a maioria das mortes.' },
    novarupta: { name: 'Novarupta, Alasca', when: '1912', note: 'A maior erupção do século 20 em volume, num vale remoto.' },
    pinatubo: { name: 'Pinatubo, Filipinas', when: '1991', note: 'Esfriou o planeta em cerca de meio grau Celsius em 1992.' },
    huaynaputina: { name: 'Huaynaputina, Peru', when: '1600', note: 'A maior erupção da história registrada da América do Sul.' },
    tambora: { name: 'Tambora, Indonésia', when: '1815', note: 'A maior da história registrada; 1816 ficou conhecido como o “ano sem verão”.' },
    samalas: { name: 'Samalas, Indonésia', when: '1257', note: 'Foi descoberta pelo enxofre no gelo polar antes de o vulcão ser identificado.' },
    'taupo-232': { name: 'Taupō, Nova Zelândia', when: 'por volta de 232 d.C.', note: 'Derrubou florestas em boa parte da Ilha Norte, antes de haver gente lá.' },
    santorini: { name: 'Santorini (Thera), Grécia', when: 'por volta de 1600 a.C.', note: 'Soterrou a cidade de Akrotiri, da Idade do Bronze.' },
    oruanui: { name: 'Oruanui (Taupō), Nova Zelândia', when: 'há cerca de 26.500 anos', note: 'A erupção de IEV 8 mais recente.' },
    toba: { name: 'Toba, Indonésia', when: 'há cerca de 74 mil anos', note: 'Deixou o lago Toba, um lago de cratera com cerca de 100 km de comprimento.' },
    yellowstone: {
      name: 'Yellowstone, EUA',
      when: 'há cerca de 2,1 milhões de anos',
      note: 'A erupção de Huckleberry Ridge, a maior das três erupções de caldeira de Yellowstone.',
    },
  },
  perspectiveHeading: 'Para ter uma ideia',
  perspective:
    'Erupções de IEV 0 e 1 acontecem em algum lugar quase todos os dias. Uma de IEV 5 como a do Monte Santa Helena ocorre mais ou menos uma vez por década no mundo. As de IEV 6, como a do Pinatubo em 1991, podem esfriar o planeta inteiro em cerca de meio grau Celsius por um ou dois anos, ao encher a estratosfera de uma névoa de enxofre. O Tambora (IEV 7) causou o “ano sem verão” de 1816. Nenhuma erupção de IEV 8 aconteceu na história registrada.',
  deadly:
    'O IEV mede o tamanho, não o perigo: uma erupção pequena pode ser mortal se derreter geleiras e provocar avalanches de lama, como no Nevado del Ruiz em 1985.',
  links: [
    { text: 'Compare também com os ', to: '' },
    { text: 'terremotos de hoje', to: '/pt/terremotos' },
    { text: '.', to: '' },
  ],
  credit:
    'Escala de Newhall e Self (1982), como a usa o Global Volcanism Program do Smithsonian. Exemplos de erupções segundo a classificação do Smithsonian. A frequência de cada tamanho é uma média mundial aproximada do registro de erupções.',
  faq: [
    {
      q: 'O que é o índice de explosividade vulcânica?',
      a: 'Uma escala de 0 a 8 para o tamanho das erupções explosivas, baseada principalmente em quanto material elas lançam e na altura da coluna. Cada nível corresponde a cerca de dez vezes mais material. Derrames de lava tranquilos como os do Havaí são IEV 0 ou 1; o Monte Santa Helena em 1980 foi IEV 5, e o Pinatubo em 1991, IEV 6.',
    },
    {
      q: 'Qual foi a maior erupção da história?',
      a: 'Na história registrada, a do Tambora, na Indonésia, em 1815 (IEV 7), que causou o “ano sem verão” de 1816. Erupções maiores, de IEV 8, como a do Toba há cerca de 74 mil anos e as de Yellowstone, aconteceram muito antes dos registros escritos.',
    },
    {
      q: 'Uma grande erupção pode mudar o clima?',
      a: 'Sim, por um ou dois anos. O gás de enxofre que chega à estratosfera forma gotículas minúsculas que refletem a luz do Sol. O Pinatubo esfriou o mundo em cerca de 0,5 °C em 1992. O efeito some à medida que as gotículas caem.',
    },
    {
      q: 'Com que frequência acontecem as maiores erupções?',
      a: 'Mais ou menos: uma de IEV 5 como a do Santa Helena a cada 12 anos em algum lugar do mundo, uma de IEV 6 como a do Pinatubo a cada 50 a 100 anos, uma de IEV 7 como a do Tambora a cada 500 a 1.000 anos, e uma de IEV 8 menos de uma vez a cada 50 mil anos. A última de IEV 8 foi a de Oruanui, na Nova Zelândia, há cerca de 26.500 anos.',
    },
  ],
};

const de: VeiMessages = {
  path: '/de/vulkanexplosivitaetsindex',
  home: 'Startseite',
  crumb: 'Vulkanexplosivitätsindex',
  metaTitle: 'Vulkanexplosivitätsindex (VEI): Ausbrüche im Größenvergleich',
  description:
    'Die Skala von 0 bis 8 für Vulkanausbrüche: wie viel Gestein und Asche jede Stufe auswirft, wie hoch die Eruptionssäule steigt, und berühmte Beispiele.',
  title: 'Wie groß war dieser Ausbruch? Die VEI-Skala',
  lede: 'Der Vulkanexplosivitätsindex (VEI) stuft Ausbrüche von 0 bis 8 danach ein, wie viel Gestein und Asche sie auswerfen und wie hoch die Eruptionssäule steigt. Jede Stufe ist etwa zehnmal größer als die vorige.',
  inShortLead: 'Kurz gesagt:',
  inShort:
    'Ausbrüche der Stufe VEI 0–1 gibt es täglich, einen VEI 4 wie den des Eyjafjallajökull etwa alle anderthalb Jahre, einen VEI 6 wie den des Pinatubo alle 50 bis 100 Jahre und einen VEI 7 wie den des Tambora (1815, der größte der überlieferten Geschichte) alle 500 bis 1000 Jahre. „Supereruptionen“ der Stufe VEI 8 sind seltener als einmal in 50.000 Jahren; die letzte liegt etwa 26.500 Jahre zurück.',
  chartAria: 'Diagramm der VEI-Skala, auf kleinen Bildschirmen seitlich scrollbar',
  chartLabel: () => 'Kreise für VEI 1 bis 8, jeder etwa zehnmal so viel Volumen wie der vorige.',
  circlesNote: 'Die Kreise wachsen gleichmäßig, damit sie auf die Seite passen; tatsächlich verzehnfacht sich das Volumen mit jeder Stufe.',
  tableAria: 'VEI-Tabelle, auf kleinen Bildschirmen seitlich scrollbar',
  caption: 'Stufen des Vulkanexplosivitätsindex mit Auswurfvolumen, Säulenhöhe, Häufigkeit und einem Beispiel',
  cols: ['VEI', 'Bezeichnung', 'Ausgeworfenes Gestein und Asche', 'Eruptionssäule', 'Häufigkeit weltweit', 'Beispiel'],
  levels: [
    { word: 'Nicht explosiv', ejecta: 'unter 10.000 m³', column: 'unter 100 m', example: 'Lavaströme des Kīlauea, Hawaii' },
    { word: 'Schwach', ejecta: '10.000 m³ oder mehr', column: '100 m bis 1 km', example: 'Stromboli, Italien (häufige kleine Explosionen)' },
    { word: 'Explosiv', ejecta: '1 Million m³ oder mehr', column: '1 bis 5 km', example: 'Sakurajima, Japan (typische Ausbrüche)' },
    { word: 'Heftig', ejecta: '10 Millionen m³ oder mehr', column: '3 bis 15 km', example: 'Nevado del Ruiz, Kolumbien, 1985' },
    { word: 'Kataklysmisch', ejecta: '0,1 km³ oder mehr', column: '10 bis 25 km', example: 'Eyjafjallajökull, Island, 2010' },
    { word: 'Paroxysmal', ejecta: '1 km³ oder mehr', column: 'über 25 km', example: 'Mount St. Helens, USA, 1980' },
    { word: 'Kolossal', ejecta: '10 km³ oder mehr', column: 'über 25 km', example: 'Pinatubo, Philippinen, 1991' },
    { word: 'Superkolossal', ejecta: '100 km³ oder mehr', column: 'über 25 km', example: 'Tambora, Indonesien, 1815' },
    { word: 'Megakolossal', ejecta: '1000 km³ oder mehr', column: 'über 25 km', example: 'Yellowstone, vor etwa 2,1 Millionen Jahren' },
  ],
  howOften: [
    'Ständig',
    'Täglich',
    'Etwa alle zwei Wochen',
    'Etwa alle drei Monate',
    'Etwa alle 18 Monate',
    'Etwa alle 12 Jahre',
    'Alle 50 bis 100 Jahre',
    'Alle 500 bis 1000 Jahre',
    'Seltener als einmal in 50.000 Jahren',
  ],
  howOftenIn: [
    'ständig',
    'täglich',
    'etwa alle zwei Wochen',
    'etwa alle drei Monate',
    'etwa alle 18 Monate',
    'etwa alle 12 Jahre',
    'alle 50 bis 100 Jahre',
    'alle 500 bis 1000 Jahre',
    'seltener als einmal in 50.000 Jahren',
  ],
  calcHeading: 'Der VEI aus dem Volumen eines Ausbruchs',
  calcIntro: 'Geben Sie das Gesamtvolumen an ausgeworfenem Gestein, Asche und Bims ein (steht oft in Nachrichten und Studien).',
  volume: 'Volumen',
  unit: 'Einheit',
  units: { km3: 'Kubikkilometer (km³)', mi3: 'Kubikmeilen (mi³)', m3: 'Kubikmeter (m³)' },
  calcResult: (w, o, e) => ` (${w.toLowerCase()}): Ausbrüche dieser Größe gibt es ${o} irgendwo auf der Welt. Beispiel: ${e}.`,
  enterVolume: 'Geben Sie ein Volumen von null oder mehr ein.',
  calcNote:
    'Die vollständige Einstufung berücksichtigt auch die Säulenhöhe und die Dauer der Explosion, daher kann ein veröffentlichter VEI um eine Stufe vom reinen Volumenwert abweichen.',
  cmpHeading: 'Zwei Ausbrüche vergleichen',
  first: 'Erster Ausbruch',
  second: 'Zweiter Ausbruch',
  option: (n, w, v) => `${n}, ${w} (VEI ${v})`,
  same: (a, b, v) =>
    `${a.name} (${a.when}) und ${b.name} (${b.when}) haben beide VEI ${v}: dieselbe Größenordnung, auch wenn innerhalb einer Stufe einer bis zu etwa zehnmal größer sein kann als der andere.`,
  vsZero: (big, bv, small) =>
    `${big.name} (${big.when}, VEI ${bv}) war ein explosiver Ausbruch; ${small.name} (VEI 0) ist vor allem ausfließende Lava mit weniger als 10.000 m³ Asche, daher lassen sich beide in der Größe kaum vergleichen.`,
  times: (big, bv, r, small, sv) =>
    `${big.name} (${big.when}, VEI ${bv}) warf rund ${r}-mal so viel Gestein und Asche aus wie ${small.name} (${small.when}, VEI ${sv}), gemessen am kleinsten Ausbruch jeder Stufe.`,
  famousHeading: 'Berühmte Ausbrüche nach Größe',
  famous: {
    kilauea: { name: 'Kīlauea, Hawaii', when: 'andauernde Lavaströme', note: 'Die Lava fließt aus, statt zu explodieren; der Ausbruch von 2018 zerstörte Hunderte Häuser ohne große Explosion.' },
    ruiz: { name: 'Nevado del Ruiz, Kolumbien', when: '1985', note: 'Ein kleiner Ausbruch, der das Gipfeleis schmolz; die folgenden Schlammströme begruben die Stadt Armero.' },
    eyjafjallajokull: { name: 'Eyjafjallajökull, Island', when: '2010', note: 'Seine Aschewolke legte etwa eine Woche lang große Teile des europäischen Luftraums still.' },
    vesuvius: { name: 'Vesuv, Italien', when: '79 n. Chr.', note: 'Begrub Pompeji und Herculaneum.' },
    'st-helens': { name: 'Mount St. Helens, USA', when: '1980', note: 'Eine seitliche Explosion, nachdem die Nordflanke in einem Erdrutsch abgegangen war.' },
    'hunga-tonga': {
      name: 'Hunga Tonga–Hunga Haʻapai, Tonga',
      when: '2022',
      note: 'Eine Unterwasserexplosion, deren Druckwelle mehrmals um die Erde lief und einen Tsunami im ganzen Pazifik auslöste.',
    },
    krakatoa: { name: 'Krakatau, Indonesien', when: '1883', note: 'Noch Tausende Kilometer entfernt zu hören; die meisten Todesopfer forderten seine Tsunamis.' },
    novarupta: { name: 'Novarupta, Alaska', when: '1912', note: 'Der größte Ausbruch des 20. Jahrhunderts nach Volumen, in einem abgelegenen Tal.' },
    pinatubo: { name: 'Pinatubo, Philippinen', when: '1991', note: 'Kühlte die Erde 1992 um etwa ein halbes Grad Celsius ab.' },
    huaynaputina: { name: 'Huaynaputina, Peru', when: '1600', note: 'Der größte Ausbruch der überlieferten Geschichte Südamerikas.' },
    tambora: { name: 'Tambora, Indonesien', when: '1815', note: 'Der größte der überlieferten Geschichte; 1816 wurde zum „Jahr ohne Sommer“.' },
    samalas: { name: 'Samalas, Indonesien', when: '1257', note: 'Wurde anhand von Schwefel in polaren Eisbohrkernen entdeckt, bevor der Vulkan selbst bekannt war.' },
    'taupo-232': { name: 'Taupō, Neuseeland', when: 'um 232 n. Chr.', note: 'Legte Wälder auf weiten Teilen der Nordinsel nieder, bevor dort Menschen lebten.' },
    santorini: { name: 'Santorin (Thera), Griechenland', when: 'um 1600 v. Chr.', note: 'Begrub die bronzezeitliche Stadt Akrotiri.' },
    oruanui: { name: 'Oruanui (Taupō), Neuseeland', when: 'vor etwa 26.500 Jahren', note: 'Der jüngste Ausbruch der Stufe VEI 8.' },
    toba: { name: 'Toba, Indonesien', when: 'vor etwa 74.000 Jahren', note: 'Hinterließ den Tobasee, einen etwa 100 km langen Kratersee.' },
    yellowstone: {
      name: 'Yellowstone, USA',
      when: 'vor etwa 2,1 Millionen Jahren',
      note: 'Der Huckleberry-Ridge-Ausbruch, der größte der drei Calderaausbrüche des Yellowstone.',
    },
  },
  perspectiveHeading: 'Zur Einordnung',
  perspective:
    'Ausbrüche der Stufen VEI 0 und 1 gibt es irgendwo fast jeden Tag. Ein VEI 5 wie der des Mount St. Helens kommt weltweit etwa einmal pro Jahrzehnt vor. Ausbrüche der Stufe VEI 6 wie der des Pinatubo 1991 können die ganze Erde für ein oder zwei Jahre um etwa ein halbes Grad Celsius abkühlen, weil sie die Stratosphäre mit Schwefeldunst füllen. Der Tambora (VEI 7) verursachte 1816 das „Jahr ohne Sommer“. In der überlieferten Geschichte gab es keinen Ausbruch der Stufe VEI 8.',
  deadly:
    'Der VEI misst die Größe, nicht die Gefahr: Auch ein kleiner Ausbruch kann tödlich sein, wenn er Gletscher schmilzt und Schlammströme auslöst, wie 1985 am Nevado del Ruiz.',
  links: [
    { text: 'Zum Vergleich: ', to: '' },
    { text: 'Erdbeben heute', to: '/de/erdbeben' },
    { text: '.', to: '' },
  ],
  credit:
    'Skala nach Newhall und Self (1982), wie sie das Global Volcanism Program der Smithsonian verwendet. Beispielausbrüche nach Einstufung der Smithsonian. Die Häufigkeit jeder Größe ist ein grober weltweiter Durchschnitt aus der Ausbruchsstatistik.',
  faq: [
    {
      q: 'Was ist der Vulkanexplosivitätsindex?',
      a: 'Eine Skala von 0 bis 8 für die Größe explosiver Ausbrüche, vor allem danach, wie viel Material sie auswerfen und wie hoch die Säule steigt. Jede Stufe bedeutet etwa zehnmal so viel Material. Ruhige Lavaströme wie auf Hawaii sind VEI 0 oder 1; der Mount St. Helens 1980 war VEI 5, der Pinatubo 1991 VEI 6.',
    },
    {
      q: 'Was war der größte Vulkanausbruch der Geschichte?',
      a: 'In der überlieferten Geschichte der Tambora in Indonesien 1815 (VEI 7), der 1816 das „Jahr ohne Sommer“ auslöste. Größere Ausbrüche der Stufe VEI 8, etwa der des Toba vor rund 74.000 Jahren und die des Yellowstone, ereigneten sich lange vor schriftlichen Aufzeichnungen.',
    },
    {
      q: 'Kann ein großer Ausbruch das Klima verändern?',
      a: 'Ja, für ein oder zwei Jahre. Schwefelgas, das die Stratosphäre erreicht, bildet winzige Tröpfchen, die Sonnenlicht zurückwerfen. Der Pinatubo kühlte die Erde 1992 um etwa 0,5 °C ab. Die Wirkung lässt nach, wenn die Tröpfchen absinken.',
    },
    {
      q: 'Wie oft gibt es die größten Ausbrüche?',
      a: 'Grob gesagt: einen VEI 5 wie den des Mount St. Helens etwa alle 12 Jahre irgendwo auf der Welt, einen VEI 6 wie den des Pinatubo alle 50 bis 100 Jahre, einen VEI 7 wie den des Tambora alle 500 bis 1000 Jahre und einen VEI 8 seltener als einmal in 50.000 Jahren. Der letzte VEI 8 war der Oruanui-Ausbruch in Neuseeland vor etwa 26.500 Jahren.',
    },
  ],
};

const fr: VeiMessages = {
  path: '/fr/indice-d-explosivite-volcanique',
  home: 'Accueil',
  crumb: 'Indice d’explosivité volcanique',
  metaTitle: 'Indice d’explosivité volcanique (VEI) : la taille des éruptions',
  description:
    'L’échelle de 0 à 8 des éruptions volcaniques : combien de roche et de cendre chaque niveau projette, à quelle hauteur monte la colonne, et des exemples célèbres.',
  title: 'Quelle était la taille de cette éruption ? L’échelle VEI',
  lede: 'L’indice d’explosivité volcanique (VEI) classe les éruptions de 0 à 8 selon la quantité de roche et de cendre projetée et la hauteur de la colonne éruptive. Chaque niveau est environ dix fois plus grand que le précédent.',
  inShortLead: 'En bref :',
  inShort:
    'Les éruptions de VEI 0–1 ont lieu chaque jour ; une VEI 4 comme celle de l’Eyjafjallajökull, environ tous les ans et demi ; une VEI 6 comme celle du Pinatubo, tous les 50 à 100 ans ; et une VEI 7 comme celle du Tambora (1815, la plus grande de l’histoire connue), tous les 500 à 1 000 ans. Les « super-éruptions » de VEI 8 sont plus rares qu’une fois tous les 50 000 ans ; la dernière remonte à environ 26 500 ans.',
  chartAria: 'Graphique de l’échelle VEI, défile horizontalement sur les petits écrans',
  chartLabel: () => 'Cercles pour les VEI 1 à 8, chacun représentant environ dix fois le volume du précédent.',
  circlesNote: 'Les cercles grandissent régulièrement pour tenir sur la page ; en réalité, le volume est multiplié par dix à chaque niveau.',
  tableAria: 'Tableau du VEI, défile horizontalement sur les petits écrans',
  caption: 'Niveaux de l’indice d’explosivité volcanique avec le volume projeté, la hauteur de la colonne, la fréquence et un exemple',
  cols: ['VEI', 'Qualificatif', 'Roche et cendre projetées', 'Colonne éruptive', 'Fréquence dans le monde', 'Exemple'],
  levels: [
    { word: 'Non explosive', ejecta: 'moins de 10 000 m³', column: 'moins de 100 m', example: 'coulées de lave du Kīlauea, Hawaï' },
    { word: 'Faible', ejecta: '10 000 m³ ou plus', column: 'de 100 m à 1 km', example: 'Stromboli, Italie (petites explosions fréquentes)' },
    { word: 'Explosive', ejecta: '1 million de m³ ou plus', column: 'de 1 à 5 km', example: 'Sakurajima, Japon (éruptions habituelles)' },
    { word: 'Violente', ejecta: '10 millions de m³ ou plus', column: 'de 3 à 15 km', example: 'Nevado del Ruiz, Colombie, 1985' },
    { word: 'Cataclysmique', ejecta: '0,1 km³ ou plus', column: 'de 10 à 25 km', example: 'Eyjafjallajökull, Islande, 2010' },
    { word: 'Paroxysmale', ejecta: '1 km³ ou plus', column: 'plus de 25 km', example: 'mont Saint Helens, États-Unis, 1980' },
    { word: 'Colossale', ejecta: '10 km³ ou plus', column: 'plus de 25 km', example: 'Pinatubo, Philippines, 1991' },
    { word: 'Super-colossale', ejecta: '100 km³ ou plus', column: 'plus de 25 km', example: 'Tambora, Indonésie, 1815' },
    { word: 'Méga-colossale', ejecta: '1 000 km³ ou plus', column: 'plus de 25 km', example: 'Yellowstone, il y a environ 2,1 millions d’années' },
  ],
  howOften: [
    'En permanence',
    'Chaque jour',
    'Environ toutes les deux semaines',
    'Environ tous les trois mois',
    'Environ tous les 18 mois',
    'Environ tous les 12 ans',
    'Tous les 50 à 100 ans',
    'Tous les 500 à 1 000 ans',
    'Moins d’une fois tous les 50 000 ans',
  ],
  howOftenIn: [
    'en permanence',
    'chaque jour',
    'environ toutes les deux semaines',
    'environ tous les trois mois',
    'environ tous les 18 mois',
    'environ tous les 12 ans',
    'tous les 50 à 100 ans',
    'tous les 500 à 1 000 ans',
    'moins d’une fois tous les 50 000 ans',
  ],
  calcHeading: 'Le VEI d’après le volume d’une éruption',
  calcIntro: 'Saisissez le volume total de roche, de cendre et de ponce projeté (souvent cité dans la presse et les études).',
  volume: 'Volume',
  unit: 'Unité',
  units: { km3: 'kilomètres cubes (km³)', mi3: 'milles cubes (mi³)', m3: 'mètres cubes (m³)' },
  calcResult: (w, o, e) => ` (${w.toLowerCase()}) : des éruptions de cette taille ont lieu ${o} quelque part dans le monde. Exemple : ${e}.`,
  enterVolume: 'Saisissez un volume supérieur ou égal à zéro.',
  calcNote:
    'Le classement complet tient aussi compte de la hauteur de la colonne et de la durée de l’explosion : un VEI publié peut donc différer d’un niveau de celui que donne le seul volume.',
  cmpHeading: 'Comparer deux éruptions',
  first: 'Première éruption',
  second: 'Deuxième éruption',
  option: (n, w, v) => `${n}, ${w} (VEI ${v})`,
  same: (a, b, v) =>
    `${a.name} (${a.when}) et ${b.name} (${b.when}) sont toutes deux de VEI ${v} : le même ordre de grandeur, même si, à l’intérieur d’un niveau, l’une peut être jusqu’à environ dix fois plus grande que l’autre.`,
  vsZero: (big, bv, small) =>
    `${big.name} (${big.when}, VEI ${bv}) était une éruption explosive ; ${small.name} (VEI 0), c’est surtout de la lave qui s’écoule, avec moins de 10 000 m³ de cendre : leurs tailles ne sont pas vraiment comparables.`,
  times: (big, bv, r, small, sv) =>
    `${big.name} (${big.when}, VEI ${bv}) a projeté environ ${r} fois plus de roche et de cendre que ${small.name} (${small.when}, VEI ${sv}), en comparant la plus petite éruption de chaque niveau.`,
  famousHeading: 'Éruptions célèbres par taille',
  famous: {
    kilauea: { name: 'Kīlauea, Hawaï', when: 'coulées de lave en cours', note: 'La lave s’écoule au lieu d’exploser ; l’éruption de 2018 a détruit des centaines de maisons sans grande explosion.' },
    ruiz: { name: 'Nevado del Ruiz, Colombie', when: '1985', note: 'Une petite éruption qui a fait fondre la glace du sommet ; les coulées de boue qui ont suivi ont enseveli la ville d’Armero.' },
    eyjafjallajokull: { name: 'Eyjafjallajökull, Islande', when: '2010', note: 'Son nuage de cendres a fermé une grande partie de l’espace aérien européen pendant environ une semaine.' },
    vesuvius: { name: 'Vésuve, Italie', when: '79 apr. J.-C.', note: 'A enseveli Pompéi et Herculanum.' },
    'st-helens': { name: 'Mont Saint Helens, États-Unis', when: '1980', note: 'Une explosion latérale après l’effondrement du flanc nord dans un glissement de terrain.' },
    'hunga-tonga': {
      name: 'Hunga Tonga–Hunga Haʻapai, Tonga',
      when: '2022',
      note: 'Une explosion sous-marine dont l’onde de pression a fait plusieurs fois le tour du globe et déclenché un tsunami dans tout le Pacifique.',
    },
    krakatoa: { name: 'Krakatoa, Indonésie', when: '1883', note: 'Entendue à des milliers de kilomètres ; ses tsunamis ont causé la plupart des morts.' },
    novarupta: { name: 'Novarupta, Alaska', when: '1912', note: 'La plus grande éruption du XXe siècle en volume, dans une vallée isolée.' },
    pinatubo: { name: 'Pinatubo, Philippines', when: '1991', note: 'A refroidi la planète d’environ un demi-degré Celsius en 1992.' },
    huaynaputina: { name: 'Huaynaputina, Pérou', when: '1600', note: 'La plus grande éruption de l’histoire connue de l’Amérique du Sud.' },
    tambora: { name: 'Tambora, Indonésie', when: '1815', note: 'La plus grande de l’histoire connue ; 1816 est devenue « l’année sans été ».' },
    samalas: { name: 'Samalas, Indonésie', when: '1257', note: 'Repérée grâce au soufre des carottes de glace polaires avant que le volcan lui-même ne soit identifié.' },
    'taupo-232': { name: 'Taupō, Nouvelle-Zélande', when: 'vers 232 apr. J.-C.', note: 'A rasé les forêts d’une grande partie de l’île du Nord, avant l’arrivée des humains.' },
    santorini: { name: 'Santorin (Théra), Grèce', when: 'vers 1600 av. J.-C.', note: 'A enseveli la ville d’Akrotiri, de l’âge du bronze.' },
    oruanui: { name: 'Oruanui (Taupō), Nouvelle-Zélande', when: 'il y a environ 26 500 ans', note: 'La plus récente éruption de VEI 8.' },
    toba: { name: 'Toba, Indonésie', when: 'il y a environ 74 000 ans', note: 'A laissé le lac Toba, un lac de cratère d’environ 100 km de long.' },
    yellowstone: {
      name: 'Yellowstone, États-Unis',
      when: 'il y a environ 2,1 millions d’années',
      note: 'L’éruption de Huckleberry Ridge, la plus grande des trois éruptions à caldeira de Yellowstone.',
    },
  },
  perspectiveHeading: 'Pour se faire une idée',
  perspective:
    'Les éruptions de VEI 0 et 1 ont lieu quelque part presque chaque jour. Une VEI 5 comme celle du mont Saint Helens survient environ une fois par décennie dans le monde. Les éruptions de VEI 6, comme celle du Pinatubo en 1991, peuvent refroidir toute la planète d’environ un demi-degré Celsius pendant un ou deux ans, en remplissant la stratosphère d’une brume soufrée. Le Tambora (VEI 7) a provoqué « l’année sans été » de 1816. Aucune éruption de VEI 8 n’a eu lieu dans l’histoire connue.',
  deadly:
    'Le VEI mesure la taille, pas le danger : une petite éruption peut être meurtrière si elle fait fondre des glaciers et provoque des coulées de boue, comme au Nevado del Ruiz en 1985.',
  links: [
    { text: 'À comparer avec les ', to: '' },
    { text: 'séismes du jour', to: '/fr/seismes' },
    { text: '.', to: '' },
  ],
  credit:
    'Échelle de Newhall et Self (1982), telle que l’utilise le Global Volcanism Program de la Smithsonian. Éruptions données en exemple selon le classement de la Smithsonian. La fréquence de chaque taille est une moyenne mondiale approximative tirée des archives des éruptions.',
  faq: [
    {
      q: 'Qu’est-ce que l’indice d’explosivité volcanique ?',
      a: 'Une échelle de 0 à 8 pour la taille des éruptions explosives, surtout d’après la quantité de matériaux projetés et la hauteur de la colonne. Chaque niveau correspond à environ dix fois plus de matériaux. Les coulées de lave calmes comme à Hawaï sont de VEI 0 ou 1 ; le mont Saint Helens en 1980 était de VEI 5, le Pinatubo en 1991 de VEI 6.',
    },
    {
      q: 'Quelle a été la plus grande éruption de l’histoire ?',
      a: 'Dans l’histoire connue, celle du Tambora, en Indonésie, en 1815 (VEI 7), qui a provoqué « l’année sans été » en 1816. Des éruptions plus grandes, de VEI 8, comme celle du Toba il y a environ 74 000 ans et celles de Yellowstone, ont eu lieu bien avant l’écriture.',
    },
    {
      q: 'Une grande éruption peut-elle changer le climat ?',
      a: 'Oui, pendant un ou deux ans. Le gaz soufré qui atteint la stratosphère forme de minuscules gouttelettes qui renvoient la lumière du Soleil. Le Pinatubo a refroidi le monde d’environ 0,5 °C en 1992. L’effet s’estompe à mesure que les gouttelettes retombent.',
    },
    {
      q: 'À quelle fréquence se produisent les plus grandes éruptions ?',
      a: 'En gros : une VEI 5 comme celle du mont Saint Helens tous les 12 ans environ quelque part dans le monde, une VEI 6 comme celle du Pinatubo tous les 50 à 100 ans, une VEI 7 comme celle du Tambora tous les 500 à 1 000 ans, et une VEI 8 moins d’une fois tous les 50 000 ans. La dernière VEI 8 était celle d’Oruanui, en Nouvelle-Zélande, il y a environ 26 500 ans.',
    },
  ],
};

export const VEI_MESSAGES: Record<Locale, VeiMessages> = { en, es, pt, de, fr };
