/** Earth's layers (/earth-layers and twins): cross-section, depth explorer and layer table. */
import type { Locale } from '../locales';
import type { Faq } from '../../lib/faqs';
import { LAYERS } from '../../lib/batch9';
import { LAYER_DEPTHS } from '../../lib/earthInterior';

export type LayerId = 'crust' | 'upper-mantle' | 'lower-mantle' | 'outer-core' | 'inner-core';

export interface LayerText {
  name: string;
  depth: string;
  thick: string;
  temp: string;
  made: string;
  fact: string;
  /** "in the crust, which is solid": the place and its state, agreeing in gender. */
  inLayer: string;
  /** Solid or liquid, for the table. */
  state: string;
}

export interface EarthLayersMessages {
  path: string;
  home: string;
  parent: { label: string; to: string };
  crumb: string;
  metaTitle: string;
  description: string;
  title: string;
  lede: string;
  layers: Record<LayerId, LayerText>;
  stops: [string, number][];
  drawingLabel: (depth: string) => string;
  chooseLayer: string;
  depth: string;
  thickness: string;
  temperature: string;
  madeOf: string;
  goDownHeading: string;
  goDownNote: string;
  depthLabel: string;
  jumpTo: string;
  rangeText: (km: string, layer: string) => string;
  /** The sentence for a depth; `b` marks the bold parts. */
  atDepth: (km: string, miles: string, pct: string, inLayer: string) => { text: string; bold?: boolean }[];
  pressure: string;
  pressureNote: (times: string) => string;
  density: string;
  densityNote: (times: string) => string;
  gravity: string;
  gravityNote: (pct: string) => string;
  tempHere: string;
  tempHereNote: string;
  gravityExplain: string;
  comparedHeading: string;
  tableRegion: string;
  tableCaption: string;
  cols: [string, string, string, string, string];
  range: (top: string, bottom: string) => string;
  sharesNote: string;
  howHeading: string;
  how: string;
  /** Lithosphere, asthenosphere and the named boundaries. */
  behaves: string;
  seeAlso: string;
  credit: string;
  faqHeading: string;
  faq: Faq[];
}

const layerText = (id: LayerId) => {
  const l = LAYERS.find((x) => x.id === id)!;
  const d = LAYER_DEPTHS.find((x) => x.id === id)!;
  return { name: l.name, depth: l.depth, thick: l.thick, temp: l.temp, made: l.made, fact: l.fact, inLayer: `${l.name.toLowerCase()}, which is ${d.state}`, state: d.state };
};

const en: EarthLayersMessages = {
  path: '/earth-layers',
  home: 'Home',
  parent: { label: 'Tectonic plates', to: '/tectonic-plates' },
  crumb: 'Earth’s layers',
  metaTitle: 'Earth\u2019s layers: crust, mantle and core explained',
  description:
    'An interactive cross-section of the Earth: how deep, hot and thick each layer is, what it is made of, and how we know without digging.',
  title: 'Earth’s layers',
  lede: 'Take a trip 6,371 kilometres (3,959 miles) down to the centre of the Earth. Pick a layer to see how deep it is, how hot, what it is made of and what it does.',
  layers: {
    crust: layerText('crust'),
    'upper-mantle': layerText('upper-mantle'),
    'lower-mantle': layerText('lower-mantle'),
    'outer-core': layerText('outer-core'),
    'inner-core': layerText('inner-core'),
  },
  stops: [
    ['Deepest borehole (Kola, 12 km)', 12],
    ['Base of the crust (average)', 24],
    ['Diamonds form', 150],
    ['Top of the lower mantle', 670],
    ['Top of the core', 2891],
    ['Top of the inner core', 5150],
    ['The centre', 6371],
  ],
  drawingLabel: (d) => `A cross-section of the Earth showing its layers to scale, with a dashed ring at ${d} km deep.`,
  chooseLayer: 'Choose a layer',
  depth: 'Depth',
  thickness: 'Thickness',
  temperature: 'Temperature',
  madeOf: 'Made of',
  goDownHeading: 'Go down: what it is like at any depth',
  goDownNote: 'Drag or type a depth. The dashed ring on the drawing shows where you are.',
  depthLabel: 'Depth below the surface (km)',
  jumpTo: 'Jump to a depth',
  rangeText: (km, layer) => `${km} kilometres, ${layer.toLowerCase()}`,
  atDepth: (km, mi, pct, inLayer) => {
    const [where, rest] = inLayer.split(', which is ');
    return [
      { text: 'At ' },
      { text: `${km} km`, bold: true },
      { text: ` (${mi} miles, ${pct} of the way to the centre) you are in the ` },
      { text: where!, bold: true },
      { text: `, which is ${rest}.` },
    ];
  },
  pressure: 'Pressure',
  pressureNote: (n) => `about ${n} times the air pressure at sea level`,
  density: 'Density',
  densityNote: (n) => `${n} times as dense as water`,
  gravity: 'Gravity',
  gravityNote: (p) => `${p} of what you feel at the surface`,
  tempHere: 'Temperature in this layer',
  tempHereNote: 'a rough range; deep temperatures are uncertain by hundreds of degrees',
  gravityExplain:
    'Gravity rises slightly on the way down, to a peak at the top of the core, because the dense core holds most of the mass below you; at the centre it is zero.',
  comparedHeading: 'The layers compared',
  tableRegion: 'Layers table, scrolls sideways on small screens',
  tableCaption: 'Each layer of the Earth with its depth range, state, share of Earth’s volume and share of its mass',
  cols: ['Layer', 'Depth (km)', 'State', 'Share of volume', 'Share of mass'],
  range: (a, b) => `${a} to ${b}`,
  sharesNote:
    'The mantle is about four-fifths of Earth’s volume; the core, only a sixth of the volume, holds about a third of the mass because iron is so dense.',
  howHeading: 'How we know',
  how: 'No one has drilled deeper than about 12 km, the Kola borehole in Russia. Everything below comes from earthquake waves: they speed up, slow down and bend as they pass through layers of different stiffness, and S waves cannot travel through liquid at all, which is how scientists found that the outer core is molten. Lab experiments that squeeze minerals to deep-Earth pressures fill in the rest.',
  behaves:
    'The layers above are sorted by what they are made of. Geologists also divide the outer part by how it behaves: the rigid lithosphere, the crust together with the top of the mantle, about 100 km thick on average and thinner under young ocean floor, is broken into the tectonic plates. They slide over the asthenosphere, a hotter, softer part of the upper mantle that is solid but creeps slowly over millions of years. Boundaries carry the names of the seismologists who found them: the Moho at the base of the crust (Andrija Mohorovičić, 1909), the Gutenberg discontinuity at the top of the core (Beno Gutenberg) and the Lehmann discontinuity at the inner core (Inge Lehmann, 1936).',
  seeAlso:
    'See the plates the crust is broken into on [tectonic plates](/tectonic-plates), the rock at the surface on [rocks under me](/rocks-under-me), and the field the core makes on [Earth’s magnetic field](/magnetic-declination).',
  credit:
    'Depths, density, pressure and gravity from the Preliminary Reference Earth Model (Dziewonski and Anderson, 1981), worked out here from its density profile; it uses average boundaries (crust 24 km, mantle split at 670 km) and an average 3 km ocean on top. Temperatures are rounded estimates with wide uncertainty. The drawing is to scale except the crust, which would be thinner than the outline.',
  faqHeading: 'Questions people ask',
  faq: [],
};

const es: EarthLayersMessages = {
  path: '/es/capas-de-la-tierra',
  home: 'Inicio',
  parent: { label: 'Placas tectónicas (en inglés)', to: '/tectonic-plates' },
  crumb: 'Capas de la Tierra',
  metaTitle: 'Capas de la Tierra: corteza, manto y núcleo explicados',
  description:
    'Un corte interactivo de la Tierra: a qué profundidad está cada capa, qué temperatura y grosor tiene, de qué está hecha y cómo lo sabemos sin excavar.',
  title: 'Las capas de la Tierra',
  lede: 'Haz un viaje de 6371 kilómetros hasta el centro de la Tierra. Elige una capa para ver a qué profundidad está, qué temperatura tiene, de qué está hecha y qué hace.',
  layers: {
    crust: {
      name: 'Corteza',
      depth: 'de 0 a 5–70 km',
      thick: 'unos 5 km bajo los océanos y de 30 a 70 km bajo los continentes',
      temp: 'hasta unos 900 °C en su base',
      made: 'Roca sólida: continentes de tipo granítico y fondo oceánico de basalto',
      fact: 'Menos del 1 % del volumen de la Tierra; todas las rocas que has visto vienen de aquí.',
      inLayer: 'la corteza, que es sólida',
      state: 'sólido',
    },
    'upper-mantle': {
      name: 'Manto superior',
      depth: 'hasta unos 660 km',
      thick: 'unos 600 km',
      temp: 'de unos 500 a 1900 °C',
      made: 'Roca caliente (peridotita) que fluye muy despacio; su parte alta, junto con la corteza, forma las placas tectónicas',
      fact: 'La capa blanda que hay bajo las placas, la astenosfera, les permite deslizarse unos centímetros al año.',
      inLayer: 'el manto superior, que es sólido',
      state: 'sólido',
    },
    'lower-mantle': {
      name: 'Manto inferior',
      depth: 'de 660 a 2890 km',
      thick: 'unos 2200 km',
      temp: 'de unos 1900 a 3700 °C',
      made: 'Roca sólida y densa, sobre todo el mineral bridgmanita',
      fact: 'La bridgmanita es probablemente el mineral más abundante de la Tierra, pero solo existe a estas presiones.',
      inLayer: 'el manto inferior, que es sólido',
      state: 'sólido',
    },
    'outer-core': {
      name: 'Núcleo externo',
      depth: 'de 2890 a 5150 km',
      thick: 'unos 2260 km',
      temp: 'de unos 4000 a 5000 °C',
      made: 'Hierro y níquel líquidos',
      fact: 'El metal fundido que se arremolina aquí genera el campo magnético de la Tierra.',
      inLayer: 'el núcleo externo, que es líquido',
      state: 'líquido',
    },
    'inner-core': {
      name: 'Núcleo interno',
      depth: 'de 5150 a 6371 km',
      thick: 'radio de unos 1220 km',
      temp: 'unos 5200 °C, casi como la superficie del Sol',
      made: 'Hierro y níquel, que la enorme presión mantiene sólidos',
      fact: 'Crece alrededor de un milímetro al año a medida que el núcleo se enfría lentamente.',
      inLayer: 'el núcleo interno, que es sólido',
      state: 'sólido',
    },
  },
  stops: [
    ['Pozo más profundo (Kola, 12 km)', 12],
    ['Base de la corteza (media)', 24],
    ['Donde se forman los diamantes', 150],
    ['Techo del manto inferior', 670],
    ['Techo del núcleo', 2891],
    ['Techo del núcleo interno', 5150],
    ['El centro', 6371],
  ],
  drawingLabel: (d) => `Corte de la Tierra con sus capas a escala y un anillo discontinuo a ${d} km de profundidad.`,
  chooseLayer: 'Elige una capa',
  depth: 'Profundidad',
  thickness: 'Grosor',
  temperature: 'Temperatura',
  madeOf: 'Composición',
  goDownHeading: 'Baja: cómo es a cualquier profundidad',
  goDownNote: 'Arrastra o escribe una profundidad. El anillo discontinuo del dibujo muestra dónde estás.',
  depthLabel: 'Profundidad bajo la superficie (km)',
  jumpTo: 'Ir a una profundidad',
  rangeText: (km, layer) => `${km} kilómetros, ${layer.toLowerCase()}`,
  atDepth: (km, _mi, pct, inLayer) => {
    const [where, rest] = inLayer.split(', que es ');
    return [
      { text: 'A ' },
      { text: `${km} km`, bold: true },
      { text: ` (el ${pct} del camino hasta el centro) estás en ` },
      { text: where!, bold: true },
      { text: `, que es ${rest}.` },
    ];
  },
  pressure: 'Presión',
  pressureNote: (n) => `unas ${n} veces la presión del aire al nivel del mar`,
  density: 'Densidad',
  densityNote: (n) => `${n} veces la densidad del agua`,
  gravity: 'Gravedad',
  gravityNote: (p) => `el ${p} de la que sientes en la superficie`,
  tempHere: 'Temperatura en esta capa',
  tempHereNote: 'un rango aproximado; las temperaturas profundas tienen un margen de error de cientos de grados',
  gravityExplain:
    'La gravedad aumenta un poco al bajar, hasta un máximo en el techo del núcleo, porque el núcleo, muy denso, concentra la mayor parte de la masa que queda debajo; en el centro es cero.',
  comparedHeading: 'Las capas comparadas',
  tableRegion: 'Tabla de capas; en pantallas pequeñas se desplaza hacia los lados',
  tableCaption: 'Cada capa de la Tierra con su rango de profundidad, su estado y su parte del volumen y de la masa de la Tierra',
  cols: ['Capa', 'Profundidad (km)', 'Estado', 'Parte del volumen', 'Parte de la masa'],
  range: (a, b) => `de ${a} a ${b}`,
  sharesNote:
    'El manto ocupa unas cuatro quintas partes del volumen de la Tierra; el núcleo, solo una sexta parte del volumen, reúne alrededor de un tercio de la masa porque el hierro es muy denso.',
  howHeading: 'Cómo lo sabemos',
  how: 'Nadie ha perforado a más de unos 12 km de profundidad, en el pozo de Kola, en Rusia. Todo lo que hay debajo se conoce por las ondas de los terremotos: se aceleran, se frenan y se desvían al atravesar capas de distinta rigidez, y las ondas S no pueden atravesar líquidos, así es como se descubrió que el núcleo externo está fundido. Los experimentos de laboratorio que comprimen minerales a las presiones del interior de la Tierra completan el resto.',
  behaves:
    'Las capas de arriba se distinguen por su composición. Los geólogos también dividen la parte exterior según su comportamiento: la litosfera rígida, la corteza junto con la parte alta del manto, de unos 100 km de espesor de media y más delgada bajo el fondo oceánico joven, está rota en placas tectónicas. Estas se deslizan sobre la astenosfera, una parte más caliente y blanda del manto superior que es sólida pero fluye muy despacio a lo largo de millones de años. Los límites llevan el nombre de los sismólogos que los descubrieron: el Moho en la base de la corteza (Andrija Mohorovičić, 1909), la discontinuidad de Gutenberg en el techo del núcleo (Beno Gutenberg) y la discontinuidad de Lehmann en el núcleo interno (Inge Lehmann, 1936).',
  seeAlso:
    'Mira las placas en que se divide la corteza en [placas tectónicas (en inglés)](/tectonic-plates), la roca de la superficie en [rocas bajo mis pies (en inglés)](/rocks-under-me) y el campo que genera el núcleo en [campo magnético de la Tierra (en inglés)](/magnetic-declination). Y los temblores de hoy en [terremotos](/es/terremotos).',
  credit:
    'Profundidades, densidad, presión y gravedad del Preliminary Reference Earth Model (Dziewonski y Anderson, 1981), calculadas aquí a partir de su perfil de densidad; usa límites medios (corteza de 24 km, manto dividido a 670 km) y un océano medio de 3 km encima. Las temperaturas son estimaciones redondeadas con mucha incertidumbre. El dibujo está a escala salvo la corteza, que sería más fina que el contorno.',
  faqHeading: 'Preguntas frecuentes',
  faq: [
    {
      q: '¿Cuáles son las capas de la Tierra?',
      a: 'La corteza (de 5 a 70 km de grosor), el manto (hasta unos 2900 km de profundidad), el núcleo externo líquido (hasta unos 5150 km) y el núcleo interno sólido en el centro, a unos 6370 km de profundidad.',
    },
    {
      q: '¿Qué temperatura tiene el núcleo de la Tierra?',
      a: 'Entre unos 5000 y 6000 °C en el centro, casi como la superficie del Sol. El núcleo interno sigue sólido pese al calor por la enorme presión.',
    },
    {
      q: '¿Cómo sabemos qué hay dentro de la Tierra?',
      a: 'Por las ondas de los terremotos. Se aceleran, se frenan y se desvían al atravesar las distintas capas, y las ondas S no atraviesan líquidos, lo que demostró que el núcleo externo está fundido.',
    },
    {
      q: '¿Cuál es la presión en el centro de la Tierra?',
      a: 'Unos 364 gigapascales, aproximadamente 3,6 millones de veces la presión del aire al nivel del mar, según el Preliminary Reference Earth Model. En el techo del núcleo, a 2890 km, es de unos 136 gigapascales. Usa el explorador de profundidad de arriba para ver la presión, la densidad y la gravedad a cualquier profundidad.',
    },
  ],
};

const pt: EarthLayersMessages = {
  path: '/pt/camadas-da-terra',
  home: 'Início',
  parent: { label: 'Placas tectônicas (em inglês)', to: '/tectonic-plates' },
  crumb: 'Camadas da Terra',
  metaTitle: 'Camadas da Terra: crosta, manto e núcleo explicados',
  description:
    'Um corte interativo da Terra: a que profundidade fica cada camada, quão quente e espessa ela é, do que é feita e como sabemos disso sem cavar.',
  title: 'As camadas da Terra',
  lede: 'Faça uma viagem de 6.371 quilômetros até o centro da Terra. Escolha uma camada para ver a que profundidade ela fica, quão quente é, do que é feita e o que faz.',
  layers: {
    crust: {
      name: 'Crosta',
      depth: 'de 0 a 5–70 km',
      thick: 'cerca de 5 km sob os oceanos e de 30 a 70 km sob os continentes',
      temp: 'até cerca de 900 °C na base',
      made: 'Rocha sólida: continentes de tipo granítico e fundo do mar de basalto',
      fact: 'Menos de 1% do volume da Terra; todas as rochas que você já viu vêm daqui.',
      inLayer: 'na crosta, que é sólida',
      state: 'sólido',
    },
    'upper-mantle': {
      name: 'Manto superior',
      depth: 'até cerca de 660 km',
      thick: 'cerca de 600 km',
      temp: 'de cerca de 500 a 1.900 °C',
      made: 'Rocha quente (peridotito) que flui muito devagar; a parte de cima, junto com a crosta, forma as placas tectônicas',
      fact: 'A camada mole sob as placas, a astenosfera, permite que elas deslizem alguns centímetros por ano.',
      inLayer: 'no manto superior, que é sólido',
      state: 'sólido',
    },
    'lower-mantle': {
      name: 'Manto inferior',
      depth: 'de 660 a 2.890 km',
      thick: 'cerca de 2.200 km',
      temp: 'de cerca de 1.900 a 3.700 °C',
      made: 'Rocha sólida e densa, principalmente o mineral bridgmanita',
      fact: 'A bridgmanita é provavelmente o mineral mais comum da Terra, mas só existe sob essas pressões.',
      inLayer: 'no manto inferior, que é sólido',
      state: 'sólido',
    },
    'outer-core': {
      name: 'Núcleo externo',
      depth: 'de 2.890 a 5.150 km',
      thick: 'cerca de 2.260 km',
      temp: 'de cerca de 4.000 a 5.000 °C',
      made: 'Ferro e níquel líquidos',
      fact: 'O metal derretido que circula aqui gera o campo magnético da Terra.',
      inLayer: 'no núcleo externo, que é líquido',
      state: 'líquido',
    },
    'inner-core': {
      name: 'Núcleo interno',
      depth: 'de 5.150 a 6.371 km',
      thick: 'raio de cerca de 1.220 km',
      temp: 'cerca de 5.200 °C, quase como a superfície do Sol',
      made: 'Ferro e níquel, mantidos sólidos pela pressão enorme',
      fact: 'Ele cresce cerca de um milímetro por ano à medida que o núcleo esfria lentamente.',
      inLayer: 'no núcleo interno, que é sólido',
      state: 'sólido',
    },
  },
  stops: [
    ['Poço mais profundo (Kola, 12 km)', 12],
    ['Base da crosta (média)', 24],
    ['Onde se formam diamantes', 150],
    ['Topo do manto inferior', 670],
    ['Topo do núcleo', 2891],
    ['Topo do núcleo interno', 5150],
    ['O centro', 6371],
  ],
  drawingLabel: (d) => `Corte da Terra com as camadas em escala e um anel tracejado a ${d} km de profundidade.`,
  chooseLayer: 'Escolha uma camada',
  depth: 'Profundidade',
  thickness: 'Espessura',
  temperature: 'Temperatura',
  madeOf: 'Composição',
  goDownHeading: 'Desça: como é em qualquer profundidade',
  goDownNote: 'Arraste ou digite uma profundidade. O anel tracejado no desenho mostra onde você está.',
  depthLabel: 'Profundidade abaixo da superfície (km)',
  jumpTo: 'Ir para uma profundidade',
  rangeText: (km, layer) => `${km} quilômetros, ${layer.toLowerCase()}`,
  atDepth: (km, _mi, pct, inLayer) => {
    const [where, rest] = inLayer.split(', que é ');
    return [
      { text: 'A ' },
      { text: `${km} km`, bold: true },
      { text: ` (${pct} do caminho até o centro) você está ` },
      { text: where!, bold: true },
      { text: `, que é ${rest}.` },
    ];
  },
  pressure: 'Pressão',
  pressureNote: (n) => `cerca de ${n} vezes a pressão do ar ao nível do mar`,
  density: 'Densidade',
  densityNote: (n) => `${n} vezes a densidade da água`,
  gravity: 'Gravidade',
  gravityNote: (p) => `${p} do que você sente na superfície`,
  tempHere: 'Temperatura nesta camada',
  tempHereNote: 'uma faixa aproximada; as temperaturas profundas têm incerteza de centenas de graus',
  gravityExplain:
    'A gravidade aumenta um pouco na descida, até um máximo no topo do núcleo, porque o núcleo denso concentra a maior parte da massa abaixo de você; no centro ela é zero.',
  comparedHeading: 'As camadas comparadas',
  tableRegion: 'Tabela das camadas; em telas pequenas, role para o lado',
  tableCaption: 'Cada camada da Terra com sua faixa de profundidade, seu estado e sua parcela do volume e da massa da Terra',
  cols: ['Camada', 'Profundidade (km)', 'Estado', 'Parcela do volume', 'Parcela da massa'],
  range: (a, b) => `de ${a} a ${b}`,
  sharesNote:
    'O manto ocupa cerca de quatro quintos do volume da Terra; o núcleo, só um sexto do volume, concentra cerca de um terço da massa porque o ferro é muito denso.',
  howHeading: 'Como sabemos',
  how: 'Ninguém perfurou mais fundo do que cerca de 12 km, no poço de Kola, na Rússia. Tudo o que está abaixo vem das ondas dos terremotos: elas aceleram, desaceleram e se curvam ao atravessar camadas de rigidez diferente, e as ondas S não atravessam líquidos, foi assim que os cientistas descobriram que o núcleo externo é derretido. Experimentos de laboratório que comprimem minerais às pressões do interior da Terra completam o resto.',
  behaves:
    'As camadas acima se distinguem pela composição. Os geólogos também dividem a parte externa pelo comportamento: a litosfera rígida, a crosta junto com o topo do manto, com cerca de 100 km de espessura em média e mais fina sob o fundo oceânico jovem, é partida nas placas tectônicas. Elas deslizam sobre a astenosfera, uma parte mais quente e mole do manto superior que é sólida, mas flui muito devagar ao longo de milhões de anos. Os limites levam o nome dos sismólogos que os descobriram: o Moho na base da crosta (Andrija Mohorovičić, 1909), a descontinuidade de Gutenberg no topo do núcleo (Beno Gutenberg) e a descontinuidade de Lehmann no núcleo interno (Inge Lehmann, 1936).',
  seeAlso:
    'Veja as placas em que a crosta se divide em [placas tectônicas (em inglês)](/tectonic-plates), a rocha da superfície em [rochas sob meus pés (em inglês)](/rocks-under-me) e o campo que o núcleo gera em [campo magnético da Terra (em inglês)](/magnetic-declination). E os tremores de hoje em [terremotos](/pt/terremotos).',
  credit:
    'Profundidades, densidade, pressão e gravidade do Preliminary Reference Earth Model (Dziewonski e Anderson, 1981), calculadas aqui a partir do seu perfil de densidade; ele usa limites médios (crosta de 24 km, manto dividido a 670 km) e um oceano médio de 3 km por cima. As temperaturas são estimativas arredondadas, com grande incerteza. O desenho está em escala, exceto a crosta, que seria mais fina que o contorno.',
  faqHeading: 'Perguntas frequentes',
  faq: [
    {
      q: 'Quais são as camadas da Terra?',
      a: 'A crosta (de 5 a 70 km de espessura), o manto (até cerca de 2.900 km de profundidade), o núcleo externo líquido (até cerca de 5.150 km) e o núcleo interno sólido no centro, a cerca de 6.370 km de profundidade.',
    },
    {
      q: 'Qual é a temperatura do núcleo da Terra?',
      a: 'Cerca de 5.000 a 6.000 °C no centro, quase como a superfície do Sol. O núcleo interno continua sólido apesar do calor por causa da pressão enorme.',
    },
    {
      q: 'Como sabemos o que há dentro da Terra?',
      a: 'Pelas ondas dos terremotos. Elas aceleram, desaceleram e se curvam ao passar pelas diferentes camadas, e as ondas S não atravessam líquidos, o que mostrou que o núcleo externo é derretido.',
    },
    {
      q: 'Qual é a pressão no centro da Terra?',
      a: 'Cerca de 364 gigapascals, aproximadamente 3,6 milhões de vezes a pressão do ar ao nível do mar, segundo o Preliminary Reference Earth Model. No topo do núcleo, a 2.890 km, é de cerca de 136 gigapascals. Use o explorador de profundidade acima para ver a pressão, a densidade e a gravidade em qualquer profundidade.',
    },
  ],
};

const de: EarthLayersMessages = {
  path: '/de/aufbau-der-erde',
  home: 'Startseite',
  parent: { label: 'Tektonische Platten (auf Englisch)', to: '/tectonic-plates' },
  crumb: 'Aufbau der Erde',
  metaTitle: 'Aufbau der Erde: Kruste, Mantel und Kern erklärt',
  description:
    'Ein interaktiver Schnitt durch die Erde: wie tief, heiß und dick jede Schicht ist, woraus sie besteht und woher wir das wissen, ohne zu graben.',
  title: 'Der Aufbau der Erde',
  lede: 'Reisen Sie 6.371 Kilometer hinab zum Mittelpunkt der Erde. Wählen Sie eine Schicht, um zu sehen, wie tief sie liegt, wie heiß sie ist, woraus sie besteht und was sie bewirkt.',
  layers: {
    crust: {
      name: 'Erdkruste',
      depth: '0 bis 5–70 km',
      thick: 'etwa 5 km unter den Ozeanen, 30–70 km unter den Kontinenten',
      temp: 'bis etwa 900 °C an ihrer Unterseite',
      made: 'Festes Gestein: granitähnliche Kontinente, Ozeanboden aus Basalt',
      fact: 'Weniger als 1 % des Erdvolumens; jedes Gestein, das Sie je gesehen haben, stammt von hier.',
      inLayer: 'in der Erdkruste, die fest ist',
      state: 'fest',
    },
    'upper-mantle': {
      name: 'Oberer Erdmantel',
      depth: 'bis etwa 660 km',
      thick: 'etwa 600 km',
      temp: 'etwa 500 bis 1.900 °C',
      made: 'Heißes Gestein (Peridotit), das langsam fließt; sein oberster Teil bildet mit der Kruste die tektonischen Platten',
      fact: 'Die weiche Schicht unter den Platten, die Asthenosphäre, lässt sie einige Zentimeter pro Jahr gleiten.',
      inLayer: 'im oberen Erdmantel, der fest ist',
      state: 'fest',
    },
    'lower-mantle': {
      name: 'Unterer Erdmantel',
      depth: '660 bis 2.890 km',
      thick: 'etwa 2.200 km',
      temp: 'etwa 1.900 bis 3.700 °C',
      made: 'Dichtes, festes Gestein, vor allem das Mineral Bridgmanit',
      fact: 'Bridgmanit ist wohl das häufigste Mineral der Erde, existiert aber nur unter diesem Druck.',
      inLayer: 'im unteren Erdmantel, der fest ist',
      state: 'fest',
    },
    'outer-core': {
      name: 'Äußerer Erdkern',
      depth: '2.890 bis 5.150 km',
      thick: 'etwa 2.260 km',
      temp: 'etwa 4.000 bis 5.000 °C',
      made: 'Flüssiges Eisen und Nickel',
      fact: 'Hier erzeugt wirbelndes flüssiges Metall das Magnetfeld der Erde.',
      inLayer: 'im äußeren Erdkern, der flüssig ist',
      state: 'flüssig',
    },
    'inner-core': {
      name: 'Innerer Erdkern',
      depth: '5.150 bis 6.371 km',
      thick: 'Radius etwa 1.220 km',
      temp: 'etwa 5.200 °C, fast so heiß wie die Sonnenoberfläche',
      made: 'Eisen und Nickel, durch den enormen Druck fest',
      fact: 'Er wächst um etwa einen Millimeter pro Jahr, während der Kern langsam abkühlt.',
      inLayer: 'im inneren Erdkern, der fest ist',
      state: 'fest',
    },
  },
  stops: [
    ['Tiefste Bohrung (Kola, 12 km)', 12],
    ['Unterkante der Kruste (Mittel)', 24],
    ['Hier entstehen Diamanten', 150],
    ['Oberkante des unteren Mantels', 670],
    ['Oberkante des Kerns', 2891],
    ['Oberkante des inneren Kerns', 5150],
    ['Der Mittelpunkt', 6371],
  ],
  drawingLabel: (d) => `Ein maßstabsgetreuer Schnitt durch die Erde mit ihren Schichten und einem gestrichelten Ring in ${d} km Tiefe.`,
  chooseLayer: 'Schicht wählen',
  depth: 'Tiefe',
  thickness: 'Dicke',
  temperature: 'Temperatur',
  madeOf: 'Besteht aus',
  goDownHeading: 'Hinab: wie es in jeder Tiefe aussieht',
  goDownNote: 'Ziehen Sie den Regler oder geben Sie eine Tiefe ein. Der gestrichelte Ring in der Zeichnung zeigt, wo Sie sind.',
  depthLabel: 'Tiefe unter der Oberfläche (km)',
  jumpTo: 'Zu einer Tiefe springen',
  rangeText: (km, layer) => `${km} Kilometer, ${layer}`,
  atDepth: (km, _mi, pct, inLayer) => {
    const [where, rest] = inLayer.split(/, (?=der |die )/);
    return [
      { text: 'In ' },
      { text: `${km} km`, bold: true },
      { text: ` Tiefe (${pct} des Wegs zum Mittelpunkt) sind Sie ` },
      { text: where!, bold: true },
      { text: `, ${rest}.` },
    ];
  },
  pressure: 'Druck',
  pressureNote: (n) => `etwa das ${n}-Fache des Luftdrucks auf Meereshöhe`,
  density: 'Dichte',
  densityNote: (n) => `${n}-mal so dicht wie Wasser`,
  gravity: 'Schwerkraft',
  gravityNote: (p) => `${p} dessen, was Sie an der Oberfläche spüren`,
  tempHere: 'Temperatur in dieser Schicht',
  tempHereNote: 'ein grober Bereich; Temperaturen in der Tiefe sind um Hunderte Grad unsicher',
  gravityExplain:
    'Die Schwerkraft nimmt nach unten leicht zu, bis zu einem Höchstwert an der Oberkante des Kerns, weil der dichte Kern den Großteil der Masse unter Ihnen enthält; im Mittelpunkt ist sie null.',
  comparedHeading: 'Die Schichten im Vergleich',
  tableRegion: 'Tabelle der Schichten, auf kleinen Bildschirmen seitlich scrollbar',
  tableCaption: 'Jede Schicht der Erde mit Tiefenbereich, Zustand, Anteil am Volumen und Anteil an der Masse der Erde',
  cols: ['Schicht', 'Tiefe (km)', 'Zustand', 'Anteil am Volumen', 'Anteil an der Masse'],
  range: (a, b) => `${a} bis ${b}`,
  sharesNote:
    'Der Mantel macht etwa vier Fünftel des Erdvolumens aus; der Kern, nur ein Sechstel des Volumens, enthält etwa ein Drittel der Masse, weil Eisen so dicht ist.',
  howHeading: 'Woher wir das wissen',
  how: 'Niemand hat tiefer als etwa 12 km gebohrt, in der Kola-Bohrung in Russland. Alles darunter wissen wir aus Erdbebenwellen: Sie werden schneller, langsamer und lenken ab, wenn sie Schichten unterschiedlicher Steifigkeit durchlaufen, und S-Wellen können Flüssigkeiten gar nicht durchqueren. So fanden Forschende heraus, dass der äußere Kern flüssig ist. Laborversuche, die Minerale auf den Druck im Erdinneren pressen, ergänzen den Rest.',
  behaves:
    'Die Schichten oben sind nach ihrer Zusammensetzung geordnet. Geologen teilen den äußeren Teil auch nach seinem Verhalten ein: Die starre Lithosphäre, die Kruste zusammen mit dem obersten Mantel, im Mittel etwa 100 km dick und unter jungem Ozeanboden dünner, ist in die tektonischen Platten zerbrochen. Diese gleiten über die Asthenosphäre, einen heißeren, weicheren Teil des oberen Mantels, der fest ist, aber über Jahrmillionen langsam fließt. Die Grenzen tragen die Namen der Seismologen, die sie fanden: die Moho an der Basis der Kruste (Andrija Mohorovičić, 1909), die Gutenberg-Diskontinuität an der Obergrenze des Kerns (Beno Gutenberg) und die Lehmann-Diskontinuität am inneren Kern (Inge Lehmann, 1936).',
  seeAlso:
    'Die Platten, in die die Kruste zerbrochen ist, zeigt [Tektonische Platten (auf Englisch)](/tectonic-plates), das Gestein an der Oberfläche [Gestein unter mir (auf Englisch)](/rocks-under-me) und das Feld, das der Kern erzeugt, [Magnetfeld der Erde (auf Englisch)](/magnetic-declination). Aktuelle Beben finden Sie unter [Erdbeben](/de/erdbeben).',
  credit:
    'Tiefen, Dichte, Druck und Schwerkraft aus dem Preliminary Reference Earth Model (Dziewonski und Anderson, 1981), hier aus seinem Dichteprofil berechnet; es nutzt mittlere Grenzen (Kruste 24 km, Mantelgrenze bei 670 km) und einen mittleren 3 km tiefen Ozean obenauf. Die Temperaturen sind gerundete Schätzungen mit großer Unsicherheit. Die Zeichnung ist maßstabsgetreu bis auf die Kruste, die dünner als die Umrisslinie wäre.',
  faqHeading: 'Häufige Fragen',
  faq: [
    {
      q: 'Aus welchen Schichten besteht die Erde?',
      a: 'Aus der Erdkruste (5 bis 70 km dick), dem Erdmantel (bis etwa 2.900 km Tiefe), dem flüssigen äußeren Kern (bis etwa 5.150 km) und dem festen inneren Kern im Mittelpunkt, rund 6.370 km tief.',
    },
    {
      q: 'Wie heiß ist der Erdkern?',
      a: 'Etwa 5.000 bis 6.000 °C im Mittelpunkt, fast so heiß wie die Sonnenoberfläche. Der innere Kern bleibt trotz der Hitze fest, weil der Druck so enorm ist.',
    },
    {
      q: 'Woher wissen wir, wie es im Erdinneren aussieht?',
      a: 'Aus Erdbebenwellen. Sie werden in den verschiedenen Schichten schneller oder langsamer und lenken ab, und S-Wellen durchqueren keine Flüssigkeiten. Daran zeigte sich, dass der äußere Kern flüssig ist.',
    },
    {
      q: 'Wie hoch ist der Druck im Erdmittelpunkt?',
      a: 'Etwa 364 Gigapascal, rund das 3,6-Millionen-Fache des Luftdrucks auf Meereshöhe, im Preliminary Reference Earth Model. An der Oberkante des Kerns in 2.890 km Tiefe sind es etwa 136 Gigapascal. Mit dem Tiefen-Regler oben sehen Sie Druck, Dichte und Schwerkraft in jeder Tiefe.',
    },
  ],
};

const fr: EarthLayersMessages = {
  path: '/fr/couches-de-la-terre',
  home: 'Accueil',
  parent: { label: 'Plaques tectoniques (en anglais)', to: '/tectonic-plates' },
  crumb: 'Couches de la Terre',
  metaTitle: 'Couches de la Terre : croûte, manteau et noyau expliqués',
  description:
    'Une coupe interactive de la Terre : profondeur, température et épaisseur de chaque couche, sa composition, et comment on le sait sans creuser.',
  title: 'Les couches de la Terre',
  lede: 'Descendez de 6\u202f371 kilomètres jusqu’au centre de la Terre. Choisissez une couche pour voir à quelle profondeur elle se trouve, sa température, sa composition et son rôle.',
  layers: {
    crust: {
      name: 'Croûte',
      depth: 'de 0 à 5–70 km',
      thick: 'environ 5 km sous les océans, 30 à 70 km sous les continents',
      temp: 'jusqu’à environ 900 °C à sa base',
      made: 'Roche solide : continents de type granitique, plancher océanique basaltique',
      fact: 'Moins de 1 % du volume de la Terre ; toutes les roches que vous avez vues viennent d’ici.',
      inLayer: 'dans la croûte, qui est solide',
      state: 'solide',
    },
    'upper-mantle': {
      name: 'Manteau supérieur',
      depth: 'jusqu’à environ 660 km',
      thick: 'environ 600 km',
      temp: 'environ 500 à 1\u202f900 °C',
      made: 'Roche chaude (péridotite) qui flue lentement ; sa partie haute forme avec la croûte les plaques tectoniques',
      fact: 'La couche molle sous les plaques, l’asthénosphère, leur permet de glisser de quelques centimètres par an.',
      inLayer: 'dans le manteau supérieur, qui est solide',
      state: 'solide',
    },
    'lower-mantle': {
      name: 'Manteau inférieur',
      depth: 'de 660 à 2\u202f890 km',
      thick: 'environ 2\u202f200 km',
      temp: 'environ 1\u202f900 à 3\u202f700 °C',
      made: 'Roche solide et dense, surtout de la bridgmanite',
      fact: 'La bridgmanite est sans doute le minéral le plus répandu sur Terre, mais elle n’existe qu’à ces pressions.',
      inLayer: 'dans le manteau inférieur, qui est solide',
      state: 'solide',
    },
    'outer-core': {
      name: 'Noyau externe',
      depth: 'de 2\u202f890 à 5\u202f150 km',
      thick: 'environ 2\u202f260 km',
      temp: 'environ 4\u202f000 à 5\u202f000 °C',
      made: 'Fer et nickel liquides',
      fact: 'Les mouvements du métal en fusion y produisent le champ magnétique terrestre.',
      inLayer: 'dans le noyau externe, qui est liquide',
      state: 'liquide',
    },
    'inner-core': {
      name: 'Noyau interne',
      depth: 'de 5\u202f150 à 6\u202f371 km',
      thick: 'rayon d’environ 1\u202f220 km',
      temp: 'environ 5\u202f200 °C, presque comme la surface du Soleil',
      made: 'Fer et nickel, maintenus solides par une pression énorme',
      fact: 'Il grandit d’environ un millimètre par an à mesure que le noyau se refroidit lentement.',
      inLayer: 'dans le noyau interne (la graine), qui est solide',
      state: 'solide',
    },
  },
  stops: [
    ['Forage le plus profond (Kola, 12 km)', 12],
    ['Base de la croûte (moyenne)', 24],
    ['Là où naissent les diamants', 150],
    ['Sommet du manteau inférieur', 670],
    ['Sommet du noyau', 2891],
    ['Sommet de la graine', 5150],
    ['Le centre', 6371],
  ],
  drawingLabel: (d) => `Coupe de la Terre montrant ses couches à l’échelle, avec un anneau en pointillés à ${d} km de profondeur.`,
  chooseLayer: 'Choisir une couche',
  depth: 'Profondeur',
  thickness: 'Épaisseur',
  temperature: 'Température',
  madeOf: 'Composition',
  goDownHeading: 'Descendre : comment c’est à toute profondeur',
  goDownNote: 'Faites glisser le curseur ou saisissez une profondeur. L’anneau en pointillés sur le dessin montre où vous êtes.',
  depthLabel: 'Profondeur sous la surface (km)',
  jumpTo: 'Aller à une profondeur',
  rangeText: (km, layer) => `${km} kilomètres, ${layer.toLowerCase()}`,
  atDepth: (km, _mi, pct, inLayer) => {
    const [where, rest] = inLayer.split(', qui est ');
    return [
      { text: 'À ' },
      { text: `${km} km`, bold: true },
      { text: ` (${pct} du chemin vers le centre), vous êtes ` },
      { text: where!, bold: true },
      { text: `, qui est ${rest}.` },
    ];
  },
  pressure: 'Pression',
  pressureNote: (n) => `environ ${n} fois la pression de l’air au niveau de la mer`,
  density: 'Densité',
  densityNote: (n) => `${n} fois plus dense que l’eau`,
  gravity: 'Pesanteur',
  gravityNote: (p) => `${p} de ce que vous ressentez en surface`,
  tempHere: 'Température dans cette couche',
  tempHereNote: 'une fourchette approximative ; les températures profondes sont incertaines de plusieurs centaines de degrés',
  gravityExplain:
    'La pesanteur augmente légèrement en descendant, jusqu’à un maximum au sommet du noyau, car le noyau très dense contient l’essentiel de la masse sous vos pieds ; au centre, elle est nulle.',
  comparedHeading: 'Les couches comparées',
  tableRegion: 'Tableau des couches, défilement horizontal sur petit écran',
  tableCaption: 'Chaque couche de la Terre avec sa profondeur, son état, sa part du volume et sa part de la masse de la Terre',
  cols: ['Couche', 'Profondeur (km)', 'État', 'Part du volume', 'Part de la masse'],
  range: (a, b) => `${a} à ${b}`,
  sharesNote:
    'Le manteau représente environ les quatre cinquièmes du volume de la Terre ; le noyau, un sixième seulement du volume, contient environ un tiers de la masse, car le fer est très dense.',
  howHeading: 'Comment on le sait',
  how: 'Personne n’a foré plus profond qu’environ 12 km, au forage de Kola en Russie. Tout ce qui est en dessous vient des ondes sismiques : elles accélèrent, ralentissent et dévient en traversant des couches plus ou moins rigides, et les ondes S ne traversent pas du tout les liquides. C’est ainsi que les scientifiques ont découvert que le noyau externe est en fusion. Des expériences de laboratoire qui compriment des minéraux aux pressions des profondeurs complètent le reste.',
  behaves:
    'Les couches ci-dessus sont classées selon leur composition. Les géologues découpent aussi la partie externe selon son comportement : la lithosphère rigide, la croûte avec le haut du manteau, épaisse d’environ 100 km en moyenne et plus mince sous les jeunes fonds océaniques, est morcelée en plaques tectoniques. Celles-ci glissent sur l’asthénosphère, une partie plus chaude et plus molle du manteau supérieur, solide mais qui flue lentement sur des millions d’années. Les limites portent le nom des sismologues qui les ont découvertes : le Moho à la base de la croûte (Andrija Mohorovičić, 1909), la discontinuité de Gutenberg au sommet du noyau (Beno Gutenberg) et la discontinuité de Lehmann au noyau interne (Inge Lehmann, 1936).',
  seeAlso:
    'Voyez les plaques qui découpent la croûte sur [plaques tectoniques (en anglais)](/tectonic-plates), la roche en surface sur [les roches sous mes pieds (en anglais)](/rocks-under-me) et le champ produit par le noyau sur [champ magnétique terrestre (en anglais)](/magnetic-declination). Et les séismes du jour sur [séismes](/fr/seismes).',
  credit:
    'Profondeurs, densité, pression et pesanteur tirées du Preliminary Reference Earth Model (Dziewonski et Anderson, 1981), calculées ici à partir de son profil de densité ; il utilise des limites moyennes (croûte de 24 km, manteau séparé à 670 km) et un océan moyen de 3 km en surface. Les températures sont des estimations arrondies, très incertaines. Le dessin est à l’échelle, sauf la croûte, qui serait plus fine que le contour.',
  faqHeading: 'Questions fréquentes',
  faq: [
    {
      q: 'Quelles sont les couches de la Terre ?',
      a: 'La croûte (5 à 70 km d’épaisseur), le manteau (jusqu’à environ 2\u202f900 km de profondeur), le noyau externe liquide (jusqu’à environ 5\u202f150 km) et le noyau interne solide, la graine, au centre, vers 6\u202f370 km de profondeur.',
    },
    {
      q: 'Quelle est la température du noyau terrestre ?',
      a: 'Environ 5\u202f000 à 6\u202f000 °C au centre, presque comme la surface du Soleil. La graine reste solide malgré la chaleur à cause de la pression énorme.',
    },
    {
      q: 'Comment sait-on ce qu’il y a à l’intérieur de la Terre ?',
      a: 'Grâce aux ondes sismiques. Elles accélèrent, ralentissent et dévient en traversant les différentes couches, et les ondes S ne traversent pas les liquides, ce qui a montré que le noyau externe est en fusion.',
    },
    {
      q: 'Quelle est la pression au centre de la Terre ?',
      a: 'Environ 364 gigapascals, soit à peu près 3,6 millions de fois la pression de l’air au niveau de la mer, selon le Preliminary Reference Earth Model. Au sommet du noyau, à 2\u202f890 km, elle est d’environ 136 gigapascals. Le curseur de profondeur ci-dessus donne la pression, la densité et la pesanteur à toute profondeur.',
    },
  ],
};

export const EARTH_LAYERS_MESSAGES: Record<Locale, EarthLayersMessages> = { en, es, pt, de, fr };
