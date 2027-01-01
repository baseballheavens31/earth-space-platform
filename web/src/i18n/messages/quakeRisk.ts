/** Earthquake risk where I live (/earthquake-risk and twins): US design shaking, past rates, the last month, the biggest since 1900. */
import type { Locale } from '../locales';
import type { Faq } from '../../lib/faqs';
import { SDC } from '../../lib/batch7';
import { oddsWords } from '../../lib/quakeOdds';

type Num = (n: number, digits: number) => string;

export interface QuakeRiskMessages {
  path: string;
  home: string;
  parent: { label: string; to: string };
  crumb: string;
  metaTitle: string;
  description: string;
  title: string;
  lede: string;
  miles: boolean;
  loading: string;
  errorTitle: string;
  errorMessage: string | null;
  /** Design category: short level ("high") and the sentence. */
  sdc: Record<string, { level: string; text: string }>;
  sdcHeading: (cat: string, level: string) => string;
  hazardHeading: string;
  design: (pct: string, roman: string, words: string) => { text: string; bold?: boolean }[];
  /** Modified Mercalli intensity in words, I to X. */
  mmi: string[];
  notUs: (place: string) => string;
  oddsHeading: string;
  m5: string;
  m5Note: string;
  m6: string;
  m6Note: string;
  none: (since: number) => string;
  rate: (n: number, since: number, every: string, odds: string) => string;
  odds: (p: number, n: Num) => string;
  oddsNote: string;
  recentHeading: string;
  noRecent: string;
  recentCount: (n: string, largest: string) => string;
  atLeast: (n: number) => string;
  unnamed: string;
  ago: (iso: string, nowMs: number) => string;
  histHeading: string;
  noHistory: string;
  histCount: (n: string, m6: number, biggest: string, place: string, year: number) => string;
  whatHeading: string;
  what: string;
  soil: string;
  data: string;
  faqHeading: string;
  faq: Faq[];
}

const enRelative = (iso: string, nowMs: number) => {
  const t = new Date(iso).getTime();
  if (Number.isNaN(t)) return 'unknown time';
  const diff = Math.round((nowMs - t) / 1000);
  if (diff < 60) return 'just now';
  const m = Math.floor(diff / 60);
  if (m < 60) return `${m} min ago`;
  const h = Math.floor(m / 60);
  if (h < 48) return `${h} h ago`;
  return `${Math.floor(h / 24)} days ago`;
};
/** The same steps as the English, in another language's words. */
const relative = (intl: string, justNow: string) => (iso: string, nowMs: number) => {
  const t = new Date(iso).getTime();
  const rtf = new Intl.RelativeTimeFormat(intl, { numeric: 'always', style: 'long' });
  const diff = Math.round((nowMs - t) / 1000);
  if (Number.isNaN(t) || diff < 60) return justNow;
  const m = Math.floor(diff / 60);
  if (m < 60) return rtf.format(-m, 'minute');
  const h = Math.floor(m / 60);
  if (h < 48) return rtf.format(-h, 'hour');
  return rtf.format(-Math.floor(h / 24), 'day');
};

const MMI_EN = [
  'Not felt',
  'Weak, felt by a few people at rest',
  'Weak, felt indoors, like a passing truck',
  'Light, felt by many indoors; dishes rattle',
  'Moderate, felt by nearly everyone; some dishes break',
  'Strong, felt by all; furniture moves, slight damage',
  'Very strong, damage to poorly built buildings',
  'Severe, heavy damage to ordinary buildings',
  'Violent, serious damage even to strong buildings',
  'Extreme, most buildings destroyed',
];

const en: QuakeRiskMessages = {
  path: '/earthquake-risk',
  home: 'Home',
  parent: { label: 'Earthquakes', to: '/earthquakes' },
  crumb: 'Earthquake risk',
  metaTitle: 'Earthquake risk where I live: hazard and history',
  description:
    'How strong the ground could shake where you are, the chance of a big earthquake nearby in 30 years, the last month of quakes, and the largest since 1900.',
  title: 'Earthquake risk where I live',
  lede: 'How strong the ground could shake where you are, from the USGS seismic hazard model that US building codes use, how often big earthquakes have struck nearby and the chance of one in the next 30 years, the last month of activity, and the biggest since 1900.',
  miles: true,
  loading: 'Checking the hazard model…',
  errorTitle: 'Earthquake hazard is unavailable',
  errorMessage: null,
  sdc: Object.fromEntries(Object.entries(SDC).map(([k, v]) => [k, { level: v.split(':')[0]!.toLowerCase(), text: v }])),
  sdcHeading: (c, l) => `Seismic design category ${c}: ${l} hazard`,
  hazardHeading: 'Earthquake hazard',
  design: (p, r, w) => [
    { text: 'Buildings here are designed for ground shaking of about ' },
    { text: `${p} of gravity`, bold: true },
    { text: ', roughly the strongest expected once in 2,500 years. That would feel like intensity ' },
    { text: r, bold: true },
    { text: `: ${w.toLowerCase()}.` },
  ],
  mmi: MMI_EN,
  notUs: (p) => `The building-code hazard values cover the United States and its territories; below is the earthquake history near ${p}.`,
  oddsHeading: 'How often big earthquakes happen within 100 miles',
  m5: 'Magnitude 5 or more',
  m5Note: ' (damage near the epicentre is possible): ',
  m6: 'Magnitude 6 or more',
  m6Note: ' (serious damage over a wide area is possible): ',
  none: (y) => `none recorded since ${y}.`,
  rate: (n, y, every, odds) => `${n} since ${y}, about one every ${every} years. The chance of at least one in the next 30 years: ${odds}.`,
  odds: (p) => oddsWords(p),
  oddsNote:
    'Worked out from the USGS catalogue as if earthquakes came at random times at the past rate. Aftershock sequences inflate counts, older records miss some quakes, and a region can be overdue without any recent history, so treat this as a rough guide beside the hazard model above, not a forecast.',
  recentHeading: 'The last 30 days within 100 miles',
  noRecent: 'No earthquakes of magnitude 2.5 or more recorded.',
  recentCount: (n, l) => `${n} of magnitude 2.5 or more, the largest M ${l}.`,
  atLeast: (n) => `At least ${n}`,
  unnamed: 'earthquake',
  ago: enRelative,
  histHeading: 'Earthquakes within 100 miles since 1900',
  noHistory: 'None of magnitude 4.5 or larger recorded. Smaller quakes may still be felt.',
  histCount: (n, m6, b, p, y) => `${n} of magnitude 4.5 or larger${m6 ? `, ${m6} of them magnitude 6 or more` : ''}. The biggest: M ${b} ${p} in ${y}.`,
  whatHeading: 'What to do with this',
  what: 'Earthquakes cannot be predicted, but risk can be reduced. In categories D to F, strap water heaters and tall furniture, know how to shut off gas, and consider whether your home has been retrofitted. Everywhere, the advice when shaking starts is the same: drop, cover and hold on.',
  soil: 'The design shaking assumes typical firm soil; soft ground and landfill can shake more. See what people felt in recent quakes on [did you feel it?](/did-you-feel-it), and compare sizes with the [size comparer](/earthquake-size-comparer).',
  data: 'Data: USGS seismic design web service (NEHRP 2020 provisions, risk category II, default site class) and the USGS earthquake catalogue. Intensity from Worden et al. (2012). Not an engineering assessment.',
  faqHeading: 'Questions people ask',
  faq: [],
};

const es: QuakeRiskMessages = {
  path: '/es/riesgo-sismico',
  home: 'Inicio',
  parent: { label: 'Terremotos', to: '/es/terremotos' },
  crumb: 'Riesgo sísmico',
  metaTitle: 'Riesgo sísmico donde vivo: peligro e historial de terremotos',
  description:
    'Cuánto podría temblar el suelo donde estás, la probabilidad de un gran terremoto cerca en 30 años, los sismos del último mes y los mayores desde 1900.',
  title: 'Riesgo sísmico donde vivo',
  lede: 'Cuánto podría temblar el suelo donde estás, según el modelo de peligro sísmico del USGS que usan las normas de construcción de EE. UU.; cada cuánto han golpeado cerca los grandes terremotos y la probabilidad de uno en los próximos 30 años; la actividad del último mes, y los mayores desde 1900.',
  miles: false,
  loading: 'Consultando el modelo de peligro…',
  errorTitle: 'El peligro sísmico no está disponible',
  errorMessage: 'No se pudo conectar con el USGS. Inténtalo de nuevo en unos minutos.',
  sdc: {
    A: { level: 'muy bajo', text: 'Muy bajo: no se esperan sacudidas fuertes.' },
    B: { level: 'bajo', text: 'Bajo: son posibles sacudidas moderadas.' },
    C: { level: 'moderado', text: 'Moderado: son posibles sacudidas fuertes.' },
    D: { level: 'alto', text: 'Alto: son posibles sacudidas muy fuertes.' },
    E: { level: 'muy alto', text: 'Muy alto: junto a una gran falla activa.' },
    F: { level: 'muy alto', text: 'Muy alto: junto a una gran falla activa.' },
  },
  sdcHeading: (c, l) => `Categoría de diseño sísmico ${c}: peligro ${l}`,
  hazardHeading: 'Peligro sísmico',
  design: (p, r, w) => [
    { text: 'Aquí los edificios se diseñan para una sacudida del suelo de alrededor del ' },
    { text: `${p} de la gravedad`, bold: true },
    { text: ', más o menos la más fuerte que se espera una vez cada 2500 años. Se sentiría como una intensidad ' },
    { text: r, bold: true },
    { text: `: ${w.toLowerCase()}.` },
  ],
  mmi: [
    'No se siente',
    'Débil, la notan pocas personas en reposo',
    'Débil, se nota dentro de casa, como un camión que pasa',
    'Ligera, la notan muchos dentro de casa; la vajilla tintinea',
    'Moderada, la nota casi todo el mundo; se rompe algo de vajilla',
    'Fuerte, la nota todo el mundo; los muebles se mueven, daños leves',
    'Muy fuerte, daños en edificios mal construidos',
    'Severa, daños graves en edificios corrientes',
    'Violenta, daños serios incluso en edificios sólidos',
    'Extrema, la mayoría de los edificios destruidos',
  ],
  notUs: (p) => `Los valores de peligro de las normas de construcción cubren Estados Unidos y sus territorios; abajo está el historial de terremotos cerca de ${p}.`,
  oddsHeading: 'Cada cuánto hay grandes terremotos a menos de 160 km',
  m5: 'Magnitud 5 o más',
  m5Note: ' (puede haber daños cerca del epicentro): ',
  m6: 'Magnitud 6 o más',
  m6Note: ' (puede haber daños graves en una zona amplia): ',
  none: (y) => `ninguno registrado desde ${y}.`,
  rate: (n, y, every, odds) =>
    `${n} desde ${y}, más o menos ${n === 1 ? 'uno' : 'uno cada'} ${n === 1 ? `en ${every} años` : `${every} años`}. Probabilidad de al menos uno en los próximos 30 años: ${odds}.`,
  odds: (p, n) =>
    p >= 0.95 ? 'muy probable (más del 95 %)' : p < 0.01 ? 'menos de 1 entre 100' : p >= 0.5 ? `alrededor del ${n(Math.round(p * 100), 0)} %` : `alrededor de 1 entre ${n(Math.max(2, Math.round(1 / p)), 0)}`,
  oddsNote:
    'Calculado con el catálogo del USGS como si los terremotos llegaran en momentos al azar al ritmo del pasado. Las series de réplicas inflan las cifras, los registros antiguos omiten algunos sismos y una zona puede llevar mucho tiempo sin terremotos recientes y aun así acumular tensión, así que tómalo como una guía aproximada junto al modelo de peligro de arriba, no como un pronóstico.',
  recentHeading: 'Los últimos 30 días a menos de 160 km',
  noRecent: 'No se registró ningún terremoto de magnitud 2,5 o más.',
  recentCount: (n, l) => `${n} ${n === '1' ? 'sismo' : 'sismos'} de magnitud 2,5 o más; el mayor, M ${l}.`,
  atLeast: (n) => `Al menos ${n}`,
  unnamed: 'terremoto',
  ago: relative('es', 'hace un momento'),
  histHeading: 'Terremotos a menos de 160 km desde 1900',
  noHistory: 'No hay ninguno registrado de magnitud 4,5 o más. Aun así, pueden sentirse sismos más pequeños.',
  histCount: (n, m6, b, p, y) =>
    `${n} ${n === '1' ? 'sismo' : 'sismos'} de magnitud 4,5 o más${m6 ? `, ${m6} de ellos de magnitud 6 o más` : ''}. El mayor: M ${b} ${p} en ${y}.`,
  whatHeading: 'Qué hacer con esto',
  what: 'Los terremotos no se pueden predecir, pero el riesgo se puede reducir. En las categorías D a F, sujeta a la pared los calentadores de agua y los muebles altos, aprende a cerrar el gas y valora si tu casa tiene refuerzo sísmico. En todas partes, el consejo cuando empieza a temblar es el mismo: agáchate, cúbrete y sujétate.',
  soil: 'La sacudida de diseño supone un suelo firme típico; los terrenos blandos y los rellenos pueden temblar más. Mira lo que sintió la gente en sismos recientes en [¿lo sentiste? (en inglés)](/did-you-feel-it) y compara tamaños con el [comparador de terremotos](/es/comparador-de-terremotos).',
  data: 'Datos: servicio web de diseño sísmico del USGS (disposiciones NEHRP 2020, categoría de riesgo II, clase de sitio predeterminada) y catálogo de terremotos del USGS. Intensidad según Worden et al. (2012). No es una evaluación de ingeniería.',
  faqHeading: 'Preguntas frecuentes',
  faq: [
    {
      q: '¿Cómo sé si vivo en una zona sísmica?',
      a: 'Esta página muestra el modelo de peligro del Servicio Geológico de EE. UU. para tu lugar, cuando está en Estados Unidos, y el historial de terremotos cercanos en todas partes. Cualquier zona cerca del límite de una placa, como la costa oeste de EE. UU., Alaska, México, Centroamérica, Chile, Perú, Japón, Nueva Zelanda, Indonesia, Turquía o Italia, tiene un peligro alto; pero también ha habido terremotos fuertes en el interior de las placas, como los de Nuevo Madrid en 1811 y 1812. Para tu país, consulta el servicio sismológico o de protección civil nacional.',
    },
    {
      q: '¿Qué debo hacer durante un terremoto?',
      a: 'Agáchate apoyándote en manos y rodillas, cúbrete bajo una mesa resistente o junto a una pared interior lejos de las ventanas, y sujétate hasta que pare el temblor. No salgas corriendo mientras tiembla. Si estás en la cama, quédate en ella y protégete la cabeza con la almohada. En la costa, si la sacudida es fuerte o larga, sube a un lugar alto después, por si llega un tsunami.',
    },
    {
      q: '¿La probabilidad de un terremoto es lo mismo que un pronóstico?',
      a: 'No. La probabilidad sale del ritmo de los terremotos pasados y del modelo de peligro, suponiendo que el futuro se parezca al pasado. Sirve para planificar, por ejemplo seguros y construcción, pero no dice cuándo será el próximo terremoto.',
    },
  ],
};

const pt: QuakeRiskMessages = {
  path: '/pt/risco-sismico',
  home: 'Início',
  parent: { label: 'Terremotos', to: '/pt/terremotos' },
  crumb: 'Risco sísmico',
  metaTitle: 'Risco sísmico onde eu moro: perigo e histórico de terremotos',
  description:
    'Quão forte o chão pode tremer onde você está, a chance de um grande terremoto por perto em 30 anos, os tremores do último mês e os maiores desde 1900.',
  title: 'Risco sísmico onde eu moro',
  lede: 'Quão forte o chão pode tremer onde você está, pelo modelo de perigo sísmico do USGS usado nas normas de construção dos EUA; com que frequência grandes terremotos atingiram a região e a chance de um nos próximos 30 anos; a atividade do último mês e os maiores desde 1900.',
  miles: false,
  loading: 'Consultando o modelo de perigo…',
  errorTitle: 'O perigo sísmico não está disponível',
  errorMessage: 'Não foi possível conectar ao USGS. Tente de novo em alguns minutos.',
  sdc: {
    A: { level: 'muito baixo', text: 'Muito baixo: não se esperam tremores fortes.' },
    B: { level: 'baixo', text: 'Baixo: tremores moderados são possíveis.' },
    C: { level: 'moderado', text: 'Moderado: tremores fortes são possíveis.' },
    D: { level: 'alto', text: 'Alto: tremores muito fortes são possíveis.' },
    E: { level: 'muito alto', text: 'Muito alto: perto de uma grande falha ativa.' },
    F: { level: 'muito alto', text: 'Muito alto: perto de uma grande falha ativa.' },
  },
  sdcHeading: (c, l) => `Categoria de projeto sísmico ${c}: perigo ${l}`,
  hazardHeading: 'Perigo sísmico',
  design: (p, r, w) => [
    { text: 'Aqui os prédios são projetados para um tremor do chão de cerca de ' },
    { text: `${p} da gravidade`, bold: true },
    { text: ', mais ou menos o mais forte esperado uma vez a cada 2.500 anos. Seria sentido como intensidade ' },
    { text: r, bold: true },
    { text: `: ${w.toLowerCase()}.` },
  ],
  mmi: [
    'Não sentido',
    'Fraco, sentido por poucas pessoas em repouso',
    'Fraco, sentido dentro de casa, como um caminhão passando',
    'Leve, sentido por muitos dentro de casa; a louça chacoalha',
    'Moderado, sentido por quase todos; um pouco de louça quebra',
    'Forte, sentido por todos; móveis se mexem, danos leves',
    'Muito forte, danos em construções precárias',
    'Severo, danos graves em prédios comuns',
    'Violento, danos sérios até em prédios resistentes',
    'Extremo, a maioria dos prédios destruída',
  ],
  notUs: (p) => `Os valores de perigo das normas de construção cobrem os Estados Unidos e seus territórios; abaixo está o histórico de terremotos perto de ${p}.`,
  oddsHeading: 'Com que frequência há grandes terremotos a menos de 160 km',
  m5: 'Magnitude 5 ou mais',
  m5Note: ' (pode haver danos perto do epicentro): ',
  m6: 'Magnitude 6 ou mais',
  m6Note: ' (pode haver danos graves numa área ampla): ',
  none: (y) => `nenhum registrado desde ${y}.`,
  rate: (n, y, every, odds) =>
    `${n} desde ${y}, ${n === 1 ? `cerca de um em ${every} anos` : `cerca de um a cada ${every} anos`}. Chance de pelo menos um nos próximos 30 anos: ${odds}.`,
  odds: (p, n) =>
    p >= 0.95 ? 'muito provável (mais de 95%)' : p < 0.01 ? 'menos de 1 em 100' : p >= 0.5 ? `cerca de ${n(Math.round(p * 100), 0)}%` : `cerca de 1 em ${n(Math.max(2, Math.round(1 / p)), 0)}`,
  oddsNote:
    'Calculado com o catálogo do USGS como se os terremotos viessem em momentos aleatórios no ritmo do passado. Sequências de réplicas inflam as contagens, registros antigos deixam de fora alguns tremores e uma região pode estar acumulando tensão sem histórico recente, então use isto como um guia aproximado ao lado do modelo de perigo acima, não como previsão.',
  recentHeading: 'Os últimos 30 dias a menos de 160 km',
  noRecent: 'Nenhum terremoto de magnitude 2,5 ou mais registrado.',
  recentCount: (n, l) => `${n} ${n === '1' ? 'tremor' : 'tremores'} de magnitude 2,5 ou mais; o maior, M ${l}.`,
  atLeast: (n) => `Pelo menos ${n}`,
  unnamed: 'terremoto',
  ago: relative('pt-BR', 'agora mesmo'),
  histHeading: 'Terremotos a menos de 160 km desde 1900',
  noHistory: 'Nenhum de magnitude 4,5 ou mais registrado. Tremores menores ainda podem ser sentidos.',
  histCount: (n, m6, b, p, y) =>
    `${n} ${n === '1' ? 'tremor' : 'tremores'} de magnitude 4,5 ou mais${m6 ? `, ${m6} deles de magnitude 6 ou mais` : ''}. O maior: M ${b} ${p}, em ${y}.`,
  whatHeading: 'O que fazer com isso',
  what: 'Terremotos não podem ser previstos, mas o risco pode ser reduzido. Nas categorias D a F, prenda na parede aquecedores de água e móveis altos, saiba como fechar o gás e avalie se a sua casa tem reforço sísmico. Em qualquer lugar, a orientação quando o tremor começa é a mesma: abaixe-se, proteja-se e segure-se.',
  soil: 'O tremor de projeto supõe um solo firme típico; terrenos moles e aterros podem tremer mais. Veja o que as pessoas sentiram em tremores recentes em [você sentiu? (em inglês)](/did-you-feel-it) e compare tamanhos no [comparador de terremotos](/pt/comparador-de-terremotos).',
  data: 'Dados: serviço web de projeto sísmico do USGS (disposições NEHRP 2020, categoria de risco II, classe de solo padrão) e catálogo de terremotos do USGS. Intensidade segundo Worden et al. (2012). Não é uma avaliação de engenharia.',
  faqHeading: 'Perguntas frequentes',
  faq: [
    {
      q: 'Como saber se moro numa zona de terremotos?',
      a: 'Esta página mostra o modelo de perigo do Serviço Geológico dos EUA para o seu lugar, quando ele fica nos EUA, e o histórico de terremotos por perto em qualquer lugar. Qualquer região perto do limite de uma placa, como a costa oeste dos EUA, o Alasca, o Japão, o Chile, a Nova Zelândia, a Indonésia, a Turquia e a Itália, tem perigo alto; mas terremotos fortes também já aconteceram no interior das placas, como os de New Madrid em 1811 e 1812. O Brasil fica no meio de uma placa e tem perigo baixo, mas tremores pequenos acontecem.',
    },
    {
      q: 'O que fazer durante um terremoto?',
      a: 'Abaixe-se apoiando as mãos e os joelhos no chão, proteja-se embaixo de uma mesa resistente ou junto a uma parede interna longe das janelas e segure-se até o tremor parar. Não saia correndo durante o tremor. Se estiver na cama, fique nela e proteja a cabeça com o travesseiro. No litoral, se o tremor for forte ou longo, vá depois para um lugar alto, por causa do risco de tsunami.',
    },
    {
      q: 'A chance de um terremoto é o mesmo que uma previsão?',
      a: 'Não. A chance vem do ritmo dos terremotos do passado e do modelo de perigo, supondo que o futuro seja parecido com o passado. Ela serve para planejamento, como seguros e construção, mas não diz quando será o próximo terremoto.',
    },
  ],
};

const de: QuakeRiskMessages = {
  path: '/de/erdbebenrisiko',
  home: 'Startseite',
  parent: { label: 'Erdbeben', to: '/de/erdbeben' },
  crumb: 'Erdbebenrisiko',
  metaTitle: 'Erdbebenrisiko an meinem Wohnort: Gefährdung und Geschichte',
  description:
    'Wie stark der Boden bei Ihnen beben könnte, wie wahrscheinlich ein starkes Beben in 30 Jahren ist, die Beben des letzten Monats und die stärksten seit 1900.',
  title: 'Erdbebenrisiko an meinem Wohnort',
  lede: 'Wie stark der Boden bei Ihnen beben könnte, nach dem seismischen Gefährdungsmodell des USGS, auf dem die US-Bauvorschriften beruhen; wie oft starke Beben in der Nähe waren und die Wahrscheinlichkeit eines Bebens in den nächsten 30 Jahren; die Aktivität des letzten Monats und die stärksten Beben seit 1900.',
  miles: false,
  loading: 'Gefährdungsmodell wird abgefragt…',
  errorTitle: 'Die Erdbebengefährdung ist nicht verfügbar',
  errorMessage: 'Der USGS ist gerade nicht erreichbar. Bitte versuchen Sie es in ein paar Minuten erneut.',
  sdc: {
    A: { level: 'sehr geringe', text: 'Sehr gering: Starke Erschütterungen sind nicht zu erwarten.' },
    B: { level: 'geringe', text: 'Gering: Mäßige Erschütterungen sind möglich.' },
    C: { level: 'mittlere', text: 'Mittel: Starke Erschütterungen sind möglich.' },
    D: { level: 'hohe', text: 'Hoch: Sehr starke Erschütterungen sind möglich.' },
    E: { level: 'sehr hohe', text: 'Sehr hoch: nahe einer großen aktiven Verwerfung.' },
    F: { level: 'sehr hohe', text: 'Sehr hoch: nahe einer großen aktiven Verwerfung.' },
  },
  sdcHeading: (c, l) => `Erdbeben-Bemessungskategorie ${c}: ${l} Gefährdung`,
  hazardHeading: 'Erdbebengefährdung',
  design: (p, r, w) => [
    { text: 'Gebäude werden hier für Bodenerschütterungen von etwa ' },
    { text: `${p} der Erdbeschleunigung`, bold: true },
    { text: ' ausgelegt, etwa die stärksten, die einmal in 2.500 Jahren zu erwarten sind. Das würde sich wie Intensität ' },
    { text: r, bold: true },
    { text: ` anfühlen: ${w.charAt(0).toLowerCase()}${w.slice(1)}.` },
  ],
  mmi: [
    'Nicht spürbar',
    'Schwach, von wenigen ruhenden Personen bemerkt',
    'Schwach, in Gebäuden spürbar, wie ein vorbeifahrender Lastwagen',
    'Leicht, von vielen in Gebäuden bemerkt; Geschirr klirrt',
    'Mäßig, von fast allen bemerkt; etwas Geschirr zerbricht',
    'Stark, von allen bemerkt; Möbel verrutschen, leichte Schäden',
    'Sehr stark, Schäden an schlecht gebauten Gebäuden',
    'Schwer, große Schäden an gewöhnlichen Gebäuden',
    'Verwüstend, ernste Schäden selbst an stabilen Gebäuden',
    'Extrem, die meisten Gebäude zerstört',
  ],
  notUs: (p) => `Die Gefährdungswerte der Bauvorschriften gelten für die USA und ihre Außengebiete; unten folgt die Erdbebengeschichte rund um ${p}.`,
  oddsHeading: 'Wie oft starke Erdbeben im Umkreis von 160 km vorkommen',
  m5: 'Magnitude 5 oder mehr',
  m5Note: ' (Schäden nahe dem Epizentrum möglich): ',
  m6: 'Magnitude 6 oder mehr',
  m6Note: ' (schwere Schäden in einem weiten Gebiet möglich): ',
  none: (y) => `seit ${y} keines verzeichnet.`,
  rate: (n, y, every, odds) =>
    `${n} seit ${y}, im Schnitt etwa eines ${n === 1 ? `in ${every} Jahren` : `alle ${every} Jahre`}. Wahrscheinlichkeit für mindestens eines in den nächsten 30 Jahren: ${odds}.`,
  odds: (p, n) =>
    p >= 0.95 ? 'sehr wahrscheinlich (über 95 %)' : p < 0.01 ? 'weniger als 1 zu 100' : p >= 0.5 ? `etwa ${n(Math.round(p * 100), 0)} %` : `etwa 1 zu ${n(Math.max(2, Math.round(1 / p)), 0)}`,
  oddsNote:
    'Berechnet aus dem USGS-Katalog, als kämen Erdbeben zu zufälligen Zeiten mit der bisherigen Rate. Nachbebenserien treiben die Zahlen hoch, ältere Aufzeichnungen übersehen manche Beben, und in einer Region kann sich Spannung aufgebaut haben, ohne dass es zuletzt Beben gab. Nehmen Sie das als grobe Orientierung neben dem Gefährdungsmodell oben, nicht als Vorhersage.',
  recentHeading: 'Die letzten 30 Tage im Umkreis von 160 km',
  noRecent: 'Keine Erdbeben der Magnitude 2,5 oder mehr verzeichnet.',
  recentCount: (n, l) => `${n} Beben der Magnitude 2,5 oder mehr, das stärkste M ${l}.`,
  atLeast: (n) => `Mindestens ${n}`,
  unnamed: 'Erdbeben',
  ago: relative('de-DE', 'gerade eben'),
  histHeading: 'Erdbeben im Umkreis von 160 km seit 1900',
  noHistory: 'Keines der Magnitude 4,5 oder mehr verzeichnet. Kleinere Beben können trotzdem spürbar sein.',
  histCount: (n, m6, b, p, y) =>
    `${n} Beben der Magnitude 4,5 oder mehr${m6 ? `, davon ${m6} der Magnitude 6 oder mehr` : ''}. Das stärkste: M ${b} ${p}, im Jahr ${y}.`,
  whatHeading: 'Was Sie damit tun können',
  what: 'Erdbeben lassen sich nicht vorhersagen, das Risiko aber verringern. In den Kategorien D bis F sollten Sie Warmwasserspeicher und hohe Möbel an der Wand befestigen, wissen, wie man das Gas abdreht, und prüfen, ob Ihr Haus erdbebensicher nachgerüstet ist. Überall gilt, sobald die Erde bebt: auf den Boden, in Deckung gehen, festhalten.',
  soil: 'Die Bemessungserschütterung setzt typischen festen Boden voraus; weicher Untergrund und Aufschüttungen können stärker beben. Was Menschen bei jüngsten Beben gespürt haben, zeigt [Haben Sie es gespürt? (auf Englisch)](/did-you-feel-it); Stärken vergleichen Sie unter [Erdbeben vergleichen](/de/erdbeben-vergleichen).',
  data: 'Daten: seismischer Bemessungsdienst des USGS (NEHRP-2020-Bestimmungen, Risikokategorie II, Standard-Baugrundklasse) und Erdbebenkatalog des USGS. Intensität nach Worden et al. (2012). Keine ingenieurtechnische Bewertung.',
  faqHeading: 'Häufige Fragen',
  faq: [
    {
      q: 'Woher weiß ich, ob ich in einem Erdbebengebiet wohne?',
      a: 'Diese Seite zeigt für Orte in den USA das Gefährdungsmodell des US Geological Survey und überall die Erdbebengeschichte in der Nähe. Gebiete nahe einer Plattengrenze, etwa die US-Westküste, Alaska, Japan, Chile, Neuseeland, Indonesien, die Türkei und Italien, sind stark gefährdet; starke Beben gab es aber auch mitten in Platten, etwa in New Madrid 1811 und 1812. In Deutschland sind vor allem der Oberrheingraben, die Schwäbische Alb und die Niederrheinische Bucht erdbebengefährdet.',
    },
    {
      q: 'Was tue ich bei einem Erdbeben?',
      a: 'Gehen Sie auf Hände und Knie, suchen Sie Deckung unter einem stabilen Tisch oder an einer Innenwand fern von Fenstern, und halten Sie sich fest, bis das Beben aufhört. Laufen Sie während des Bebens nicht ins Freie. Wenn Sie im Bett liegen, bleiben Sie dort und schützen Sie den Kopf mit dem Kissen. An der Küste gehen Sie nach einem starken oder langen Beben auf höher gelegenes Gelände, falls ein Tsunami kommt.',
    },
    {
      q: 'Ist die Erdbebenwahrscheinlichkeit eine Vorhersage?',
      a: 'Nein. Die Wahrscheinlichkeit ergibt sich aus der Rate vergangener Beben und dem Gefährdungsmodell, unter der Annahme, dass die Zukunft der Vergangenheit ähnelt. Sie hilft bei der Planung, etwa für Versicherungen und Bauen, sagt aber nicht, wann das nächste Beben kommt.',
    },
  ],
};

const fr: QuakeRiskMessages = {
  path: '/fr/risque-sismique',
  home: 'Accueil',
  parent: { label: 'Séismes', to: '/fr/seismes' },
  crumb: 'Risque sismique',
  metaTitle: 'Risque sismique chez moi : aléa et historique des séismes',
  description:
    'À quel point le sol pourrait trembler chez vous, la probabilité d’un fort séisme à proximité en 30 ans, les séismes du dernier mois et les plus forts depuis 1900.',
  title: 'Risque sismique chez moi',
  lede: 'À quel point le sol pourrait trembler chez vous, d’après le modèle d’aléa sismique de l’USGS utilisé par les normes de construction américaines ; la fréquence des forts séismes à proximité et la probabilité d’en subir un dans les 30 prochaines années ; l’activité du dernier mois et les plus forts depuis 1900.',
  miles: false,
  loading: 'Consultation du modèle d’aléa…',
  errorTitle: 'L’aléa sismique n’est pas disponible',
  errorMessage: 'Impossible de joindre l’USGS. Réessayez dans quelques minutes.',
  sdc: {
    A: { level: 'très faible', text: 'Très faible : pas de fortes secousses attendues.' },
    B: { level: 'faible', text: 'Faible : des secousses modérées sont possibles.' },
    C: { level: 'modéré', text: 'Modéré : de fortes secousses sont possibles.' },
    D: { level: 'élevé', text: 'Élevé : de très fortes secousses sont possibles.' },
    E: { level: 'très élevé', text: 'Très élevé : à proximité d’une grande faille active.' },
    F: { level: 'très élevé', text: 'Très élevé : à proximité d’une grande faille active.' },
  },
  sdcHeading: (c, l) => `Catégorie de conception sismique ${c} : aléa ${l}`,
  hazardHeading: 'Aléa sismique',
  design: (p, r, w) => [
    { text: 'Ici, les bâtiments sont conçus pour une secousse du sol d’environ ' },
    { text: `${p} de la pesanteur`, bold: true },
    { text: ', à peu près la plus forte attendue une fois en 2\u202f500 ans. Elle serait ressentie comme une intensité ' },
    { text: r, bold: true },
    { text: ` : ${w.toLowerCase()}.` },
  ],
  mmi: [
    'Non ressentie',
    'Faible, ressentie par quelques personnes au repos',
    'Faible, ressentie à l’intérieur, comme le passage d’un camion',
    'Légère, ressentie par beaucoup à l’intérieur ; la vaisselle tinte',
    'Modérée, ressentie par presque tous ; un peu de vaisselle se casse',
    'Forte, ressentie par tous ; les meubles bougent, légers dégâts',
    'Très forte, dégâts aux bâtiments mal construits',
    'Sévère, lourds dégâts aux bâtiments ordinaires',
    'Violente, graves dégâts même aux bâtiments solides',
    'Extrême, la plupart des bâtiments détruits',
  ],
  notUs: (p) => `Les valeurs d’aléa des normes de construction couvrent les États-Unis et leurs territoires ; voici plus bas l’historique des séismes près de ${p}.`,
  oddsHeading: 'La fréquence des forts séismes à moins de 160 km',
  m5: 'Magnitude 5 ou plus',
  m5Note: ' (des dégâts sont possibles près de l’épicentre) : ',
  m6: 'Magnitude 6 ou plus',
  m6Note: ' (de graves dégâts sur une large zone sont possibles) : ',
  none: (y) => `aucun enregistré depuis ${y}.`,
  rate: (n, y, every, odds) =>
    `${n} depuis ${y}, soit environ un ${n === 1 ? `en ${every} ans` : `tous les ${every} ans`}. Probabilité d’au moins un dans les 30 prochaines années : ${odds}.`,
  odds: (p, n) =>
    p >= 0.95 ? 'très probable (plus de 95 %)' : p < 0.01 ? 'moins de 1 sur 100' : p >= 0.5 ? `environ ${n(Math.round(p * 100), 0)} %` : `environ 1 sur ${n(Math.max(2, Math.round(1 / p)), 0)}`,
  oddsNote:
    'Calculé avec le catalogue de l’USGS comme si les séismes arrivaient à des moments aléatoires au rythme du passé. Les séries de répliques gonflent les chiffres, les relevés anciens ratent certains séismes, et une région peut accumuler des contraintes sans séisme récent : prenez cela comme un repère approximatif à côté du modèle d’aléa ci-dessus, pas comme une prévision.',
  recentHeading: 'Les 30 derniers jours à moins de 160 km',
  noRecent: 'Aucun séisme de magnitude 2,5 ou plus enregistré.',
  recentCount: (n, l) => `${n} ${n === '1' ? 'séisme' : 'séismes'} de magnitude 2,5 ou plus ; le plus fort, M ${l}.`,
  atLeast: (n) => `Au moins ${n}`,
  unnamed: 'séisme',
  ago: relative('fr-FR', 'à l’instant'),
  histHeading: 'Séismes à moins de 160 km depuis 1900',
  noHistory: 'Aucun de magnitude 4,5 ou plus enregistré. Des séismes plus faibles peuvent tout de même être ressentis.',
  histCount: (n, m6, b, p, y) =>
    `${n} ${n === '1' ? 'séisme' : 'séismes'} de magnitude 4,5 ou plus${m6 ? `, dont ${m6} de magnitude 6 ou plus` : ''}. Le plus fort : M ${b} ${p}, en ${y}.`,
  whatHeading: 'Que faire de ces informations',
  what: 'On ne peut pas prévoir les séismes, mais on peut réduire le risque. Dans les catégories D à F, fixez au mur les chauffe-eau et les meubles hauts, sachez couper le gaz et demandez-vous si votre logement a été renforcé. Partout, le conseil quand la terre se met à trembler est le même : baissez-vous, abritez-vous, agrippez-vous.',
  soil: 'La secousse de conception suppose un sol ferme ordinaire ; les sols meubles et les remblais peuvent trembler davantage. Voyez ce que les gens ont ressenti lors de séismes récents sur [l’avez-vous ressenti ? (en anglais)](/did-you-feel-it), et comparez les tailles avec le [comparateur de séismes](/fr/comparateur-de-seismes).',
  data: 'Données : service web de conception sismique de l’USGS (dispositions NEHRP 2020, catégorie de risque II, classe de sol par défaut) et catalogue des séismes de l’USGS. Intensité d’après Worden et al. (2012). Ce n’est pas une étude d’ingénierie.',
  faqHeading: 'Questions fréquentes',
  faq: [
    {
      q: 'Comment savoir si j’habite en zone sismique ?',
      a: 'Cette page montre le modèle d’aléa de l’Institut d’études géologiques des États-Unis pour les lieux situés aux États-Unis, et partout l’historique des séismes proches. Toute région proche d’une limite de plaques, comme la côte ouest des États-Unis, l’Alaska, le Japon, le Chili, la Nouvelle-Zélande, l’Indonésie, la Turquie, l’Italie ou les Antilles, a un aléa élevé ; mais de forts séismes se sont aussi produits au milieu des plaques, comme à New Madrid en 1811 et 1812. En France, le zonage sismique officiel est consultable sur Géorisques.',
    },
    {
      q: 'Que faire pendant un séisme ?',
      a: 'Mettez-vous à genoux en appui sur les mains, abritez-vous sous une table solide ou contre un mur intérieur loin des fenêtres, et agrippez-vous jusqu’à la fin des secousses. Ne sortez pas en courant pendant que ça tremble. Si vous êtes au lit, restez-y et protégez-vous la tête avec l’oreiller. Sur la côte, si la secousse est forte ou longue, gagnez ensuite les hauteurs en cas de tsunami.',
    },
    {
      q: 'La probabilité d’un séisme est-elle une prévision ?',
      a: 'Non. La probabilité vient du rythme des séismes passés et du modèle d’aléa, en supposant que l’avenir ressemble au passé. Elle sert à planifier, pour l’assurance ou la construction par exemple, mais ne dit pas quand viendra le prochain séisme.',
    },
  ],
};

export const QUAKE_RISK_MESSAGES: Record<Locale, QuakeRiskMessages> = { en, es, pt, de, fr };
