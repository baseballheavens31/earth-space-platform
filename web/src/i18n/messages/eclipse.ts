/**
 * Eclipse event page text. The Spanish and Portuguese objects must have exactly the English keys and
 * signatures (TypeScript enforces it), so a missing translation fails the build.
 * Safety wording is flagged for native review before these pages are made public.
 */
import type { Locale } from '../locales';

type SolarKind = 'total' | 'annular' | 'hybrid' | 'partial';
type LunarKind = 'total' | 'partial' | 'penumbral';
export type EclipseKind = SolarKind | LunarKind;

const en = {
  /** Date in titles: "6 February 2027". */
  titleDate: (d: Date) => new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', day: 'numeric', month: 'long', year: 'numeric' }).format(d),
  title: (body: 'solar' | 'lunar', kind: EclipseKind, date: string) =>
    `${{ partial: 'Partial', annular: 'Annular', total: 'Total', hybrid: 'Hybrid', penumbral: 'Penumbral' }[kind]} ${body} eclipse of ${date}`,
  titleSuffix: ': when and where',
  solarDescription: (kind: EclipseKind, date: string, cities: number) =>
    `Where the ${kind} solar eclipse of ${date} can be seen, local times and Sun coverage for ${cities} cities and for your own location, and how to watch it safely.`,
  lunarDescription: (kind: EclipseKind, date: string, cities: number) =>
    `When the ${kind} lunar eclipse of ${date} starts, peaks and ends in your time zone, and whether the Moon is up for it in ${cities} cities and where you are.`,
  crumbs: { home: 'Home', sky: 'Sky', eclipses: 'Eclipses' },
  solarLede: {
    total: 'The Moon covers the Sun completely along a narrow path. Inside it the sky darkens and the corona appears; outside it the eclipse is partial.',
    annular: 'The Moon is too far from Earth to cover the Sun, so along a narrow path a bright ring is left. Outside the path the eclipse is partial.',
    hybrid: 'Total along part of the path and annular along the rest, because the curve of the Earth brings some places closer to the Moon.',
    partial: 'The Moon covers only part of the Sun everywhere: the centre of its shadow misses the Earth.',
  } as Record<SolarKind, string>,
  lunarLede: {
    total: 'The whole Moon passes into Earth’s shadow and turns a coppery red. Anyone with the Moon above the horizon can see it, with no eye protection.',
    partial: 'Part of the Moon passes into Earth’s dark shadow and looks bitten. Anyone with the Moon above the horizon can see it.',
    penumbral: 'The Moon passes only through Earth’s faint outer shadow. The dimming is subtle and easy to miss.',
  } as Record<LunarKind, string>,
  penumbralShallow: (min: number) =>
    `This one is very shallow: the Moon only grazes the outer shadow, for about ${min} minutes in all, and the dimming is too slight to see by eye. Photos taken before and during it, with the same settings, may show a faint difference.`,
  past: 'This eclipse has happened. The times below are kept for reference.',
  dateOfGreatest: 'Date of greatest eclipse',
  timeOfGreatest: 'Time of greatest eclipse',
  whereGreatest: 'Where it is greatest',
  edgeOnly: 'Near the edge of the Earth (partial only)',
  totalityLasts: 'Totality lasts',
  inDarkShadow: 'Moon in the dark shadow',
  atMost: (pct: string) => `${pct} at most`,
  penumbralOnly: 'None (penumbral only)',
  longestRing: 'Longest ring of fire',
  longestTotality: 'Longest totality',
  pathWidth: 'Path width at greatest eclipse',
  width: (km: string, miles: string) => `${km} km (${miles} miles)`,
  mapHeading: { partial: 'Where it can be seen', annular: 'Path of the ring of fire', other: 'Path of totality' },
  mapPartial: 'Cities are shaded by how much of the Sun is covered: pale for a small bite, red for most of it.',
  mapCentral: (annular: boolean) =>
    `Inside the ${annular ? 'amber' : 'violet'} band the eclipse is ${annular ? 'annular' : 'total'}; the dashed line is the centre, where it lasts longest. Outside the band it is partial. Cities are shaded by how much of the Sun is covered, and your place is the blue dot.`,
  /** Hybrid eclipses: total along most of the path, annular near its ends. */
  mapHybridHeading: 'Path of the central eclipse',
  mapHybrid:
    'Inside the violet band the Moon covers the Sun’s centre: totally along most of the path, and as a thin ring of sunlight near its ends, where the ground lies farther from the Moon. The dashed line is the centre, where it lasts longest. Outside the band it is partial. Cities are shaded by how much of the Sun is covered, and your place is the blue dot.',
  mapLabel: (kind: EclipseKind, date: string) => `Map of the ${kind} solar eclipse of ${date}. The table of city times below has the same information.`,
  loadingMap: 'Loading the map…',
  shadowTouches: (a: string, b: string) =>
    `The shadow touches the Earth from ${a} to ${b}. Path calculated from the geometry of the Moon’s shadow; near the edges, check the times for your exact spot with the place picker below.`,
  fromPlace: (name: string) => `From ${name}`,
  yourPlace: 'your place',
  calculating: 'Calculating for your place…',
  centralFor: (total: boolean, d: string) => `${total ? 'Total' : 'Annular'} for ${d}`,
  partialCovered: (pct: string) => `Partial, ${pct} of the Sun covered`,
  localTimes: (a: string, b: string, c: string, day: string) => `Begins ${a}, greatest at ${b}, ends ${c} (${day}, local time).`,
  sunDownPart: ' The Sun is below the horizon for part of it.',
  notVisible: (name: string) => `Not visible from ${name}: the Moon’s shadow misses it, or the Sun is down. Pick another place to check it.`,
  moonWhole: (name: string) => `The Moon is up for the whole eclipse in ${name}.`,
  moonPart: (name: string) => `The Moon is up for part of the eclipse in ${name}.`,
  moonDown: (name: string) => `The Moon is below the horizon in ${name} during the eclipse.`,
  lunarStages: {
    penStart: 'Penumbral eclipse begins',
    partStart: 'Partial eclipse begins',
    totStart: 'Totality begins',
    greatest: 'Greatest eclipse',
    totEnd: 'Totality ends',
    partEnd: 'Partial eclipse ends',
    penEnd: 'Penumbral eclipse ends',
  },
  everyoneHeading: 'Times for everyone (UTC)',
  everyoneNote: 'A lunar eclipse happens at the same moment for everyone who can see the Moon.',
  citiesHeading: (body: 'solar' | 'lunar', n: number): string => (body === 'solar' ? `Local times in ${n} cities` : 'Where the Moon is up for it'),
  tableRegion: 'City eclipse times, scrolls sideways on small screens',
  tableCaption: 'Local start, greatest and end times, Sun covered, and length of the total or ring phase',
  cols: { city: 'City', begins: 'Begins', greatest: 'Greatest', ends: 'Ends', covered: 'Sun covered', ring: 'Ring of fire', totality: 'Totality' },
  risesEclipsed: 'Sun rises eclipsed',
  sunDown: 'Sun down',
  setsEclipsed: 'Sun sets eclipsed',
  ringFor: (total: boolean, d: string) => `${total ? 'Total' : 'Ring'} ${d}`,
  wholeEclipse: 'Whole eclipse',
  partOfIt: 'Part of it',
  greatestAt: (t: string) => `greatest ${t}`,
  notVisibleFrom: (list: string) => `Not visible from: ${list}.`,
  timesNote: 'Times are local, rounded to the minute, for sea level at the city centre.',
  safetyHeading: (solar: boolean): string => (solar ? 'Watching safely' : 'How to watch'),
  safety1:
    'Never look at the Sun without proper eye protection, even when most of it is covered: the uncovered part can burn the retina without any pain. Use eclipse glasses or a handheld viewer that meets the ISO 12312-2 standard, or watch the Sun’s image projected through a pinhole. Ordinary sunglasses are not safe.',
  safetyTotal:
    'Only during totality, when the Sun is completely covered, is it safe to look without protection. Put the glasses back on as soon as the first bright point of sunlight returns.',
  safetyNoSafeMoment: 'There is no moment when it is safe to look without protection: even the ring of an annular eclipse is too bright.',
  safetyOptics: 'Cameras, binoculars and telescopes need a proper solar filter over the front.',
  lunarSafety:
    'A lunar eclipse is safe to watch with the naked eye, binoculars or a telescope. Find a spot with a clear view of the Moon; a dark sky helps only a little, because the Moon is bright until the darkest part.',
  otherEclipses: 'Other eclipses',
  allEclipses: 'All eclipses',
  creditCalc: 'Calculated with astronomy-engine and checked against',
  creditNasa: 'NASA’s eclipse catalogue',
  creditSafety: 'Eye safety advice follows',
  creditSafetyLink: 'NASA’s eclipse safety guidance',
  duration: (h: number, m: number, s: number) => (h > 0 ? `${h} h ${m} min` : m > 0 ? `${m} min ${s} s` : `${s} s`),
  coord: (lat: number, lon: number) =>
    `${Math.abs(lat).toFixed(1)}° ${lat >= 0 ? 'N' : 'S'}, ${Math.abs(lon).toFixed(1)}° ${lon >= 0 ? 'E' : 'W'}`,
};

export type EclipseMessages = typeof en;

const KIND_ES = { partial: 'parcial', annular: 'anular', total: 'total', hybrid: 'híbrido', penumbral: 'penumbral' } as const;
const es: EclipseMessages = {
  titleDate: (d) => new Intl.DateTimeFormat('es', { timeZone: 'UTC', day: 'numeric', month: 'long', year: 'numeric' }).format(d),
  title: (body, kind, date) => `Eclipse ${body === 'solar' ? 'solar' : 'lunar'} ${KIND_ES[kind]} del ${date}`,
  titleSuffix: ': horarios',
  solarDescription: (kind, date, cities) =>
    `Dónde se ve el eclipse solar ${KIND_ES[kind]} del ${date}: horas y Sol cubierto en ${cities} ciudades y en tu ubicación, y cómo verlo sin peligro.`,
  lunarDescription: (kind, date, cities) =>
    `Horas de inicio, máximo y fin del eclipse lunar ${KIND_ES[kind]} del ${date} en tu zona horaria, y si la Luna se verá en ${cities} ciudades.`,
  crumbs: { home: 'Inicio', sky: 'Cielo', eclipses: 'Eclipses' },
  solarLede: {
    total: 'La Luna tapa el Sol por completo a lo largo de una franja estrecha. Dentro de ella el cielo se oscurece y aparece la corona; fuera, el eclipse es parcial.',
    annular: 'La Luna está demasiado lejos de la Tierra para tapar todo el Sol, así que a lo largo de una franja estrecha queda un anillo brillante, el “anillo de fuego”. Fuera de la franja el eclipse es parcial.',
    hybrid: 'Total en una parte de la franja y anular en el resto, porque la curvatura de la Tierra acerca algunos lugares a la Luna.',
    partial: 'La Luna tapa solo una parte del Sol en todas partes: el centro de su sombra no llega a tocar la Tierra.',
  },
  lunarLede: {
    total: 'Toda la Luna entra en la sombra de la Tierra y se vuelve de color rojizo. Se ve desde cualquier lugar donde la Luna esté sobre el horizonte, sin protección para los ojos.',
    partial: 'Una parte de la Luna entra en la sombra oscura de la Tierra y parece mordida. Se ve desde cualquier lugar donde la Luna esté sobre el horizonte.',
    penumbral: 'La Luna pasa solo por la sombra exterior y tenue de la Tierra. El oscurecimiento es leve y fácil de pasar por alto.',
  },
  penumbralShallow: (min) =>
    `Este es muy poco profundo: la Luna solo roza la sombra exterior, unos ${min} minutos en total, y el oscurecimiento es demasiado leve para verlo a simple vista. Fotos tomadas antes y durante el eclipse, con los mismos ajustes, pueden mostrar una diferencia tenue.`,
  past: 'Este eclipse ya ocurrió. Las horas se conservan como referencia.',
  dateOfGreatest: 'Fecha del máximo',
  timeOfGreatest: 'Hora del máximo',
  whereGreatest: 'Dónde es mayor',
  edgeOnly: 'Cerca del borde de la Tierra (solo parcial)',
  totalityLasts: 'Duración de la totalidad',
  inDarkShadow: 'Luna en la sombra oscura',
  atMost: (pct) => `${pct} como máximo`,
  penumbralOnly: 'Nada (solo penumbral)',
  longestRing: 'Anillo de fuego más largo',
  longestTotality: 'Totalidad más larga',
  pathWidth: 'Ancho de la franja en el máximo',
  width: (km) => `${km} km`,
  mapHeading: { partial: 'Dónde se ve', annular: 'Franja del anillo de fuego', other: 'Franja de totalidad' },
  mapPartial: 'Las ciudades están coloreadas según cuánto Sol se cubre: claro para un mordisco pequeño, rojo para casi todo.',
  mapCentral: (annular) =>
    `Dentro de la franja ${annular ? 'ámbar' : 'violeta'} el eclipse es ${annular ? 'anular' : 'total'}; la línea discontinua es el centro, donde dura más. Fuera de la franja es parcial. Las ciudades están coloreadas según cuánto Sol se cubre, y tu ubicación es el punto azul.`,
  /** Hybrid eclipses: total along most of the path, annular near its ends. */
  mapHybridHeading: 'Franja del eclipse central',
  mapHybrid:
    'Dentro de la franja violeta la Luna tapa el centro del Sol: por completo en la mayor parte de la franja, y dejando un fino anillo de luz cerca de sus extremos, donde el suelo queda más lejos de la Luna. La línea discontinua es el centro, donde dura más. Fuera de la franja es parcial. Las ciudades están coloreadas según cuánto Sol se cubre, y tu ubicación es el punto azul.',
  mapLabel: (kind, date) => `Mapa del eclipse solar ${KIND_ES[kind]} del ${date}. La tabla de horas por ciudad de abajo tiene la misma información.`,
  loadingMap: 'Cargando el mapa…',
  shadowTouches: (a, b) =>
    `La sombra toca la Tierra de ${a} a ${b}. Franja calculada a partir de la geometría de la sombra de la Luna; cerca de los bordes, comprueba las horas para tu lugar exacto con el selector de abajo.`,
  fromPlace: (name) => `Desde ${name}`,
  yourPlace: 'tu ubicación',
  calculating: 'Calculando para tu ubicación…',
  centralFor: (total, d) => `${total ? 'Total' : 'Anular'} durante ${d}`,
  partialCovered: (pct) => `Parcial, con el ${pct} del Sol cubierto`,
  localTimes: (a, b, c, day) => `Empieza a las ${a}, máximo a las ${b} y termina a las ${c} (${day}, hora local).`,
  sunDownPart: ' El Sol está bajo el horizonte durante una parte.',
  notVisible: (name) => `No se ve desde ${name}: la sombra de la Luna no pasa por allí o el Sol está bajo el horizonte. Elige otro lugar para comprobarlo.`,
  moonWhole: (name) => `La Luna está sobre el horizonte durante todo el eclipse en ${name}.`,
  moonPart: (name) => `La Luna está sobre el horizonte durante una parte del eclipse en ${name}.`,
  moonDown: (name) => `La Luna está bajo el horizonte en ${name} durante el eclipse.`,
  lunarStages: {
    penStart: 'Empieza el eclipse penumbral',
    partStart: 'Empieza el eclipse parcial',
    totStart: 'Empieza la totalidad',
    greatest: 'Máximo del eclipse',
    totEnd: 'Termina la totalidad',
    partEnd: 'Termina el eclipse parcial',
    penEnd: 'Termina el eclipse penumbral',
  },
  everyoneHeading: 'Horas para todos (UTC)',
  everyoneNote: 'Un eclipse de Luna ocurre en el mismo momento para todos los que ven la Luna.',
  citiesHeading: (body, n) => (body === 'solar' ? `Horas locales en ${n} ciudades` : 'Dónde está la Luna sobre el horizonte'),
  tableRegion: 'Horas del eclipse por ciudad; en pantallas pequeñas se desplaza hacia los lados',
  tableCaption: 'Hora local de inicio, máximo y fin, Sol cubierto y duración de la fase total o anular',
  cols: { city: 'Ciudad', begins: 'Empieza', greatest: 'Máximo', ends: 'Termina', covered: 'Sol cubierto', ring: 'Anillo de fuego', totality: 'Totalidad' },
  risesEclipsed: 'Sale eclipsado',
  sunDown: 'Sol bajo el horizonte',
  setsEclipsed: 'Se pone eclipsado',
  ringFor: (total, d) => `${total ? 'Total' : 'Anillo'} ${d}`,
  wholeEclipse: 'Todo el eclipse',
  partOfIt: 'Una parte',
  greatestAt: (t) => `máximo ${t}`,
  notVisibleFrom: (list) => `No se ve desde: ${list}.`,
  timesNote: 'Horas locales, redondeadas al minuto, para el nivel del mar en el centro de cada ciudad.',
  safetyHeading: (solar) => (solar ? 'Cómo verlo sin peligro' : 'Cómo verlo'),
  safety1:
    'Nunca mires al Sol sin protección adecuada para los ojos, aunque esté casi todo cubierto: la parte descubierta puede quemar la retina sin causar dolor. Usa gafas de eclipse o un visor que cumpla la norma ISO 12312-2, o mira la imagen del Sol proyectada a través de un agujero pequeño. Las gafas de sol normales no protegen.',
  safetyTotal:
    'Solo durante la totalidad, cuando el Sol está completamente tapado, se puede mirar sin protección. Vuelve a ponerte las gafas en cuanto reaparezca el primer punto brillante de Sol.',
  safetyNoSafeMoment: 'No hay ningún momento en que sea seguro mirar sin protección: incluso el anillo de un eclipse anular es demasiado brillante.',
  safetyOptics: 'Las cámaras, los prismáticos y los telescopios necesitan un filtro solar adecuado delante del objetivo.',
  lunarSafety:
    'Un eclipse de Luna se puede mirar a simple vista, con prismáticos o con telescopio, sin ningún peligro. Busca un lugar con buena vista de la Luna; un cielo oscuro ayuda poco, porque la Luna brilla hasta la fase más oscura.',
  otherEclipses: 'Otros eclipses',
  allEclipses: 'Todos los eclipses',
  creditCalc: 'Calculado con astronomy-engine y comprobado con el',
  creditNasa: 'catálogo de eclipses de la NASA',
  creditSafety: 'Los consejos para proteger la vista siguen la',
  creditSafetyLink: 'guía de seguridad de la NASA',
  duration: (h, m, s) => (h > 0 ? `${h} h ${m} min` : m > 0 ? `${m} min ${s} s` : `${s} s`),
  coord: (lat, lon) =>
    `${Math.abs(lat).toFixed(1).replace('.', ',')}° ${lat >= 0 ? 'N' : 'S'}, ${Math.abs(lon).toFixed(1).replace('.', ',')}° ${lon >= 0 ? 'E' : 'O'}`,
};

const KIND_PT = { partial: 'parcial', annular: 'anular', total: 'total', hybrid: 'híbrido', penumbral: 'penumbral' } as const;
const pt: EclipseMessages = {
  titleDate: (d) => new Intl.DateTimeFormat('pt-BR', { timeZone: 'UTC', day: 'numeric', month: 'long', year: 'numeric' }).format(d),
  title: (body, kind, date) => `Eclipse ${body === 'solar' ? 'solar' : 'lunar'} ${KIND_PT[kind]} de ${date}`,
  titleSuffix: ': horários',
  solarDescription: (kind, date, cities) =>
    `Onde ver o eclipse solar ${KIND_PT[kind]} de ${date}: horários e Sol coberto em ${cities} cidades e onde você está, e como observar com segurança.`,
  lunarDescription: (kind, date, cities) =>
    `Horários de início, máximo e fim do eclipse lunar ${KIND_PT[kind]} de ${date} no seu fuso horário, e se a Lua estará visível em ${cities} cidades.`,
  crumbs: { home: 'Início', sky: 'Céu', eclipses: 'Eclipses' },
  solarLede: {
    total: 'A Lua cobre o Sol por completo ao longo de uma faixa estreita. Dentro dela o céu escurece e a coroa aparece; fora dela o eclipse é parcial.',
    annular: 'A Lua está longe demais da Terra para cobrir o Sol inteiro, então ao longo de uma faixa estreita sobra um anel brilhante, o “anel de fogo”. Fora da faixa o eclipse é parcial.',
    hybrid: 'Total em parte da faixa e anular no resto, porque a curvatura da Terra deixa alguns lugares mais perto da Lua.',
    partial: 'A Lua cobre só uma parte do Sol em todo lugar: o centro da sua sombra não chega a tocar a Terra.',
  },
  lunarLede: {
    total: 'A Lua inteira entra na sombra da Terra e fica avermelhada. Dá para ver de qualquer lugar onde a Lua esteja acima do horizonte, sem proteção para os olhos.',
    partial: 'Uma parte da Lua entra na sombra escura da Terra e parece mordida. Dá para ver de qualquer lugar onde a Lua esteja acima do horizonte.',
    penumbral: 'A Lua passa apenas pela sombra externa e fraca da Terra. O escurecimento é sutil e fácil de não perceber.',
  },
  penumbralShallow: (min) =>
    `Este é muito raso: a Lua só toca de leve a sombra externa, por cerca de ${min} minutos no total, e o escurecimento é fraco demais para ver a olho nu. Fotos tiradas antes e durante o eclipse, com as mesmas configurações, podem mostrar uma diferença sutil.`,
  past: 'Este eclipse já aconteceu. Os horários ficam aqui como referência.',
  dateOfGreatest: 'Data do máximo',
  timeOfGreatest: 'Horário do máximo',
  whereGreatest: 'Onde é maior',
  edgeOnly: 'Perto da borda da Terra (só parcial)',
  totalityLasts: 'Duração da totalidade',
  inDarkShadow: 'Lua na sombra escura',
  atMost: (pct) => `${pct} no máximo`,
  penumbralOnly: 'Nenhuma (só penumbral)',
  longestRing: 'Anel de fogo mais longo',
  longestTotality: 'Totalidade mais longa',
  pathWidth: 'Largura da faixa no máximo',
  width: (km) => `${km} km`,
  mapHeading: { partial: 'Onde dá para ver', annular: 'Faixa do anel de fogo', other: 'Faixa da totalidade' },
  mapPartial: 'As cidades são coloridas conforme quanto do Sol fica coberto: claro para uma mordida pequena, vermelho para quase tudo.',
  mapCentral: (annular) =>
    `Dentro da faixa ${annular ? 'âmbar' : 'violeta'} o eclipse é ${annular ? 'anular' : 'total'}; a linha tracejada é o centro, onde dura mais. Fora da faixa é parcial. As cidades são coloridas conforme quanto do Sol fica coberto, e a sua localização é o ponto azul.`,
  /** Hybrid eclipses: total along most of the path, annular near its ends. */
  mapHybridHeading: 'Faixa do eclipse central',
  mapHybrid:
    'Dentro da faixa violeta a Lua cobre o centro do Sol: por completo na maior parte da faixa, e deixando um anel fino de luz perto das pontas, onde o solo fica mais longe da Lua. A linha tracejada é o centro, onde dura mais. Fora da faixa é parcial. As cidades são coloridas conforme quanto do Sol fica coberto, e a sua localização é o ponto azul.',
  mapLabel: (kind, date) => `Mapa do eclipse solar ${KIND_PT[kind]} de ${date}. A tabela de horários por cidade abaixo tem as mesmas informações.`,
  loadingMap: 'Carregando o mapa…',
  shadowTouches: (a, b) =>
    `A sombra toca a Terra das ${a} às ${b}. Faixa calculada pela geometria da sombra da Lua; perto das bordas, confira os horários para o seu local exato no seletor abaixo.`,
  fromPlace: (name) => `Local escolhido: ${name}`,
  yourPlace: 'sua localização',
  calculating: 'Calculando para a sua localização…',
  centralFor: (total, d) => `${total ? 'Total' : 'Anular'} por ${d}`,
  partialCovered: (pct) => `Parcial, com ${pct} do Sol coberto`,
  localTimes: (a, b, c, day) => `Começa às ${a}, máximo às ${b} e termina às ${c} (${day}, horário local).`,
  sunDownPart: ' O Sol está abaixo do horizonte durante uma parte.',
  notVisible: (name) => `${name}: não é visível, porque a sombra da Lua não passa por lá ou o Sol está abaixo do horizonte. Escolha outro lugar para conferir.`,
  moonWhole: (name) => `${name}: a Lua fica acima do horizonte durante todo o eclipse.`,
  moonPart: (name) => `${name}: a Lua fica acima do horizonte durante parte do eclipse.`,
  moonDown: (name) => `${name}: a Lua fica abaixo do horizonte durante o eclipse.`,
  lunarStages: {
    penStart: 'Começa o eclipse penumbral',
    partStart: 'Começa o eclipse parcial',
    totStart: 'Começa a totalidade',
    greatest: 'Máximo do eclipse',
    totEnd: 'Termina a totalidade',
    partEnd: 'Termina o eclipse parcial',
    penEnd: 'Termina o eclipse penumbral',
  },
  everyoneHeading: 'Horários para todos (UTC)',
  everyoneNote: 'Um eclipse lunar acontece no mesmo instante para todos que veem a Lua.',
  citiesHeading: (body, n) => (body === 'solar' ? `Horários locais em ${n} cidades` : 'Onde a Lua está acima do horizonte'),
  tableRegion: 'Horários do eclipse por cidade; em telas pequenas rola para os lados',
  tableCaption: 'Horário local de início, máximo e fim, Sol coberto e duração da fase total ou anular',
  cols: { city: 'Cidade', begins: 'Começa', greatest: 'Máximo', ends: 'Termina', covered: 'Sol coberto', ring: 'Anel de fogo', totality: 'Totalidade' },
  risesEclipsed: 'Nasce eclipsado',
  sunDown: 'Sol abaixo do horizonte',
  setsEclipsed: 'Se põe eclipsado',
  ringFor: (total, d) => `${total ? 'Total' : 'Anel'} ${d}`,
  wholeEclipse: 'Eclipse inteiro',
  partOfIt: 'Uma parte',
  greatestAt: (t) => `máximo às ${t}`,
  notVisibleFrom: (list) => `Não é visível em: ${list}.`,
  timesNote: 'Horários locais, arredondados para o minuto, ao nível do mar no centro de cada cidade.',
  safetyHeading: (solar) => (solar ? 'Como observar com segurança' : 'Como observar'),
  safety1:
    'Nunca olhe para o Sol sem proteção adequada para os olhos, mesmo com quase todo ele coberto: a parte descoberta pode queimar a retina sem causar dor. Use óculos de eclipse ou um visor que atenda à norma ISO 12312-2, ou veja a imagem do Sol projetada por um furinho. Óculos de sol comuns não protegem.',
  safetyTotal:
    'Só durante a totalidade, quando o Sol está completamente coberto, é seguro olhar sem proteção. Coloque os óculos de volta assim que o primeiro ponto brilhante de Sol reaparecer.',
  safetyNoSafeMoment: 'Não existe nenhum momento em que seja seguro olhar sem proteção: até o anel de um eclipse anular é brilhante demais.',
  safetyOptics: 'Câmeras, binóculos e telescópios precisam de um filtro solar adequado na frente da lente.',
  lunarSafety:
    'Um eclipse lunar pode ser visto a olho nu, com binóculos ou com telescópio, sem nenhum perigo. Procure um lugar com boa vista da Lua; céu escuro ajuda pouco, porque a Lua brilha até a fase mais escura.',
  otherEclipses: 'Outros eclipses',
  allEclipses: 'Todos os eclipses',
  creditCalc: 'Calculado com astronomy-engine e conferido com o',
  creditNasa: 'catálogo de eclipses da NASA',
  creditSafety: 'As orientações para proteger os olhos seguem o',
  creditSafetyLink: 'guia de segurança da NASA',
  duration: (h, m, s) => (h > 0 ? `${h} h ${m} min` : m > 0 ? `${m} min ${s} s` : `${s} s`),
  coord: (lat, lon) =>
    `${Math.abs(lat).toFixed(1).replace('.', ',')}° ${lat >= 0 ? 'N' : 'S'}, ${Math.abs(lon).toFixed(1).replace('.', ',')}° ${lon >= 0 ? 'L' : 'O'}`,
};


const KIND_DE_SOLAR = { partial: 'Partielle Sonnenfinsternis', annular: 'Ringförmige Sonnenfinsternis', total: 'Totale Sonnenfinsternis', hybrid: 'Hybride Sonnenfinsternis', penumbral: 'Sonnenfinsternis' } as const;
const KIND_DE_LUNAR = { partial: 'Partielle Mondfinsternis', annular: 'Mondfinsternis', total: 'Totale Mondfinsternis', hybrid: 'Mondfinsternis', penumbral: 'Halbschatten-Mondfinsternis' } as const;
const KIND_DE_ADJ = { partial: 'partielle', annular: 'ringförmige', total: 'totale', hybrid: 'hybride', penumbral: 'Halbschatten-' } as const;
/** Genitive ("der totalen Mondfinsternis"). */
const KIND_DE_GEN = { partial: 'partiellen', annular: 'ringförmigen', total: 'totalen', hybrid: 'hybriden', penumbral: 'Halbschatten-' } as const;
const de: EclipseMessages = {
  titleDate: (d) => new Intl.DateTimeFormat('de-DE', { timeZone: 'UTC', day: 'numeric', month: 'long', year: 'numeric' }).format(d),
  title: (body, kind, date) => `${body === 'solar' ? KIND_DE_SOLAR[kind] : KIND_DE_LUNAR[kind]} am ${date}`,
  titleSuffix: ': Uhrzeiten',
  solarDescription: (kind, date, cities) =>
    `Wo die ${KIND_DE_ADJ[kind]} Sonnenfinsternis am ${date} zu sehen ist: Uhrzeiten und Bedeckung in ${cities} Städten und an Ihrem Ort, und sicher beobachten.`,
  lunarDescription: (kind, date, cities) =>
    `Beginn, Maximum und Ende der ${kind === 'penumbral' ? 'Halbschatten-Mondfinsternis' : `${KIND_DE_GEN[kind]} Mondfinsternis`} am ${date} in Ihrer Zeitzone, und ob der Mond in ${cities} Städten über dem Horizont steht.`,
  crumbs: { home: 'Startseite', sky: 'Himmel', eclipses: 'Finsternisse' },
  solarLede: {
    total: 'Der Mond verdeckt die Sonne entlang eines schmalen Streifens vollständig. Dort wird der Himmel dunkel und die Korona erscheint; außerhalb ist die Finsternis partiell.',
    annular: 'Der Mond ist zu weit von der Erde entfernt, um die Sonne ganz zu verdecken. Entlang eines schmalen Streifens bleibt ein heller Ring, der „Feuerring“. Außerhalb ist die Finsternis partiell.',
    hybrid: 'Auf einem Teil des Streifens total, auf dem Rest ringförmig, weil die Erdkrümmung manche Orte näher an den Mond rückt.',
    partial: 'Der Mond verdeckt überall nur einen Teil der Sonne: Das Zentrum seines Schattens verfehlt die Erde.',
  },
  lunarLede: {
    total: 'Der ganze Mond tritt in den Erdschatten und färbt sich kupferrot. Zu sehen überall, wo der Mond über dem Horizont steht, ganz ohne Augenschutz.',
    partial: 'Ein Teil des Mondes tritt in den dunklen Erdschatten und sieht angebissen aus. Zu sehen überall, wo der Mond über dem Horizont steht.',
    penumbral: 'Der Mond durchquert nur den schwachen äußeren Erdschatten. Die Verdunkelung ist gering und leicht zu übersehen.',
  },
  penumbralShallow: (min) =>
    `Diese Finsternis ist sehr flach: Der Mond streift den äußeren Schatten nur, insgesamt etwa ${min} Minuten lang, und die Verdunkelung ist mit bloßem Auge nicht zu erkennen. Fotos vorher und währenddessen mit denselben Einstellungen können einen schwachen Unterschied zeigen.`,
  past: 'Diese Finsternis hat bereits stattgefunden. Die Zeiten bleiben zum Nachschlagen stehen.',
  dateOfGreatest: 'Datum des Maximums',
  timeOfGreatest: 'Zeitpunkt des Maximums',
  whereGreatest: 'Ort des Maximums',
  edgeOnly: 'Nahe am Rand der Erde (nur partiell)',
  totalityLasts: 'Dauer der Totalität',
  inDarkShadow: 'Mond im Kernschatten',
  atMost: (pct) => `höchstens ${pct}`,
  penumbralOnly: 'Keine (nur Halbschatten)',
  longestRing: 'Längster Feuerring',
  longestTotality: 'Längste Totalität',
  pathWidth: 'Breite des Streifens beim Maximum',
  width: (km) => `${km} km`,
  mapHeading: { partial: 'Wo sie zu sehen ist', annular: 'Streifen des Feuerrings', other: 'Streifen der Totalität' },
  mapPartial: 'Die Städte sind danach eingefärbt, wie viel von der Sonne bedeckt ist: hell für ein kleines Stück, rot für fast alles.',
  mapCentral: (annular) =>
    `Im ${annular ? 'bernsteinfarbenen' : 'violetten'} Streifen ist die Finsternis ${annular ? 'ringförmig' : 'total'}; die gestrichelte Linie ist die Mitte, wo sie am längsten dauert. Außerhalb ist sie partiell. Die Städte sind nach der Bedeckung eingefärbt, Ihr Ort ist der blaue Punkt.`,
  /** Hybrid eclipses: total along most of the path, annular near its ends. */
  mapHybridHeading: 'Streifen der zentralen Finsternis',
  mapHybrid:
    'Im violetten Streifen bedeckt der Mond die Mitte der Sonne: auf dem größten Teil des Streifens vollständig, nahe seinen Enden, wo der Boden weiter vom Mond entfernt ist, bleibt ein dünner Lichtring. Die gestrichelte Linie ist die Mitte, wo sie am längsten dauert. Außerhalb ist sie partiell. Die Städte sind nach der Bedeckung eingefärbt, Ihr Ort ist der blaue Punkt.',
  mapLabel: (kind, date) => `Karte der ${KIND_DE_GEN[kind]} Sonnenfinsternis am ${date}. Die Tabelle mit den Zeiten der Städte unten enthält dieselben Angaben.`,
  loadingMap: 'Karte wird geladen …',
  shadowTouches: (a, b) =>
    `Der Schatten trifft die Erde von ${a} bis ${b}. Streifen berechnet aus der Geometrie des Mondschattens; nahe den Rändern prüfen Sie die Zeiten für Ihren genauen Ort mit der Ortsauswahl unten.`,
  fromPlace: (name) => `Von ${name} aus`,
  yourPlace: 'Ihrem Ort',
  calculating: 'Wird für Ihren Ort berechnet …',
  centralFor: (total, d) => `${total ? 'Total' : 'Ringförmig'} für ${d}`,
  partialCovered: (pct) => `Partiell, ${pct} der Sonne bedeckt`,
  localTimes: (a, b, c, day) => `Beginn ${a}, Maximum ${b}, Ende ${c} (${day}, Ortszeit).`,
  sunDownPart: ' Die Sonne steht dabei teilweise unter dem Horizont.',
  notVisible: (name) => `In ${name} nicht zu sehen: Der Mondschatten verfehlt den Ort, oder die Sonne steht unter dem Horizont. Wählen Sie einen anderen Ort.`,
  moonWhole: (name) => `In ${name} steht der Mond während der ganzen Finsternis über dem Horizont.`,
  moonPart: (name) => `In ${name} steht der Mond während eines Teils der Finsternis über dem Horizont.`,
  moonDown: (name) => `In ${name} steht der Mond während der Finsternis unter dem Horizont.`,
  lunarStages: {
    penStart: 'Beginn der Halbschattenfinsternis',
    partStart: 'Beginn der partiellen Finsternis',
    totStart: 'Beginn der Totalität',
    greatest: 'Maximum der Finsternis',
    totEnd: 'Ende der Totalität',
    partEnd: 'Ende der partiellen Finsternis',
    penEnd: 'Ende der Halbschattenfinsternis',
  },
  everyoneHeading: 'Zeiten für alle (UTC)',
  everyoneNote: 'Eine Mondfinsternis findet für alle, die den Mond sehen, im selben Moment statt.',
  citiesHeading: (body, n) => (body === 'solar' ? `Ortszeiten in ${n} Städten` : 'Wo der Mond über dem Horizont steht'),
  tableRegion: 'Finsterniszeiten der Städte; auf kleinen Bildschirmen seitlich scrollbar',
  tableCaption: 'Ortszeit von Beginn, Maximum und Ende, bedeckter Anteil der Sonne und Dauer der totalen oder ringförmigen Phase',
  cols: { city: 'Stadt', begins: 'Beginn', greatest: 'Maximum', ends: 'Ende', covered: 'Sonne bedeckt', ring: 'Feuerring', totality: 'Totalität' },
  risesEclipsed: 'Geht verfinstert auf',
  sunDown: 'Sonne unter dem Horizont',
  setsEclipsed: 'Geht verfinstert unter',
  ringFor: (total, d) => `${total ? 'Total' : 'Ring'} ${d}`,
  wholeEclipse: 'Ganze Finsternis',
  partOfIt: 'Ein Teil',
  greatestAt: (t) => `Maximum ${t}`,
  notVisibleFrom: (list) => `Nicht zu sehen in: ${list}.`,
  timesNote: 'Ortszeiten, auf die Minute gerundet, für Meereshöhe im Stadtzentrum.',
  safetyHeading: (solar) => (solar ? 'Sicher beobachten' : 'So beobachten Sie sie'),
  safety1:
    'Schauen Sie nie ohne geeigneten Augenschutz in die Sonne, auch wenn sie fast ganz bedeckt ist: Der unbedeckte Teil kann die Netzhaut verbrennen, ohne dass es schmerzt. Nutzen Sie eine Finsternisbrille oder einen Handbetrachter nach der Norm ISO 12312-2, oder betrachten Sie das Sonnenbild, das durch ein kleines Loch projiziert wird. Normale Sonnenbrillen schützen nicht.',
  safetyTotal:
    'Nur während der Totalität, wenn die Sonne vollständig bedeckt ist, darf man ohne Schutz hinsehen. Setzen Sie die Brille wieder auf, sobald der erste helle Lichtpunkt zurückkehrt.',
  safetyNoSafeMoment: 'Es gibt keinen Moment, in dem man ohne Schutz hinsehen darf: Selbst der Ring einer ringförmigen Finsternis ist zu hell.',
  safetyOptics: 'Kameras, Ferngläser und Teleskope brauchen vorne einen geeigneten Sonnenfilter.',
  lunarSafety:
    'Eine Mondfinsternis können Sie gefahrlos mit bloßem Auge, mit dem Fernglas oder dem Teleskop beobachten. Suchen Sie sich einen Platz mit freiem Blick auf den Mond; ein dunkler Himmel hilft nur wenig, weil der Mond bis zur dunkelsten Phase hell bleibt.',
  otherEclipses: 'Weitere Finsternisse',
  allEclipses: 'Alle Finsternisse',
  creditCalc: 'Berechnet mit astronomy-engine und abgeglichen mit dem',
  creditNasa: 'Finsterniskatalog der NASA',
  creditSafety: 'Die Hinweise zum Augenschutz folgen dem',
  creditSafetyLink: 'Sicherheitsleitfaden der NASA',
  duration: (h, m, s) => (h > 0 ? `${h} h ${m} min` : m > 0 ? `${m} min ${s} s` : `${s} s`),
  coord: (lat, lon) =>
    `${Math.abs(lat).toFixed(1).replace('.', ',')}° ${lat >= 0 ? 'N' : 'S'}, ${Math.abs(lon).toFixed(1).replace('.', ',')}° ${lon >= 0 ? 'O' : 'W'}`,
};

const KIND_FR = { partial: 'partielle', annular: 'annulaire', total: 'totale', hybrid: 'hybride', penumbral: 'pénombrale' } as const;
const frDate = (d: Date) => new Intl.DateTimeFormat('fr-FR', { timeZone: 'UTC', day: 'numeric', month: 'long', year: 'numeric' }).format(d).replace(/^1 /, '1er ');
const fr: EclipseMessages = {
  titleDate: frDate,
  title: (body, kind, date) => `Éclipse ${body === 'solar' ? 'solaire' : 'lunaire'} ${KIND_FR[kind]} du ${date}`,
  titleSuffix: ' : horaires',
  solarDescription: (kind, date, cities) =>
    `Où voir l’éclipse solaire ${KIND_FR[kind]} du ${date} : horaires et part du Soleil cachée dans ${cities} villes et chez vous, et comment l’observer sans danger.`,
  lunarDescription: (kind, date, cities) =>
    `Début, maximum et fin de l’éclipse lunaire ${KIND_FR[kind]} du ${date} dans votre fuseau horaire, et si la Lune est levée dans ${cities} villes.`,
  crumbs: { home: 'Accueil', sky: 'Ciel', eclipses: 'Éclipses' },
  solarLede: {
    total: 'La Lune cache entièrement le Soleil le long d’une bande étroite. Dans cette bande le ciel s’assombrit et la couronne apparaît ; en dehors, l’éclipse est partielle.',
    annular: 'La Lune est trop loin de la Terre pour cacher tout le Soleil : le long d’une bande étroite, il reste un anneau brillant, l’« anneau de feu ». En dehors de la bande, l’éclipse est partielle.',
    hybrid: 'Totale sur une partie de la bande et annulaire sur le reste, car la courbure de la Terre rapproche certains lieux de la Lune.',
    partial: 'La Lune ne cache qu’une partie du Soleil partout : le centre de son ombre manque la Terre.',
  },
  lunarLede: {
    total: 'Toute la Lune entre dans l’ombre de la Terre et prend une teinte cuivrée. Visible partout où la Lune est au-dessus de l’horizon, sans protection pour les yeux.',
    partial: 'Une partie de la Lune entre dans l’ombre sombre de la Terre et semble entamée. Visible partout où la Lune est au-dessus de l’horizon.',
    penumbral: 'La Lune ne traverse que la pénombre de la Terre. L’assombrissement est faible et passe facilement inaperçu.',
  },
  penumbralShallow: (min) =>
    `Celle-ci est très rasante : la Lune ne fait qu’effleurer la pénombre, pendant environ ${min} minutes en tout, et l’assombrissement est trop faible pour être vu à l’œil nu. Des photos prises avant et pendant, avec les mêmes réglages, peuvent montrer une légère différence.`,
  past: 'Cette éclipse a déjà eu lieu. Les horaires sont conservés pour mémoire.',
  dateOfGreatest: 'Date du maximum',
  timeOfGreatest: 'Heure du maximum',
  whereGreatest: 'Lieu du maximum',
  edgeOnly: 'Près du bord de la Terre (partielle seulement)',
  totalityLasts: 'Durée de la totalité',
  inDarkShadow: 'Lune dans l’ombre',
  atMost: (pct) => `${pct} au maximum`,
  penumbralOnly: 'Aucune (pénombrale seulement)',
  longestRing: 'Anneau de feu le plus long',
  longestTotality: 'Totalité la plus longue',
  pathWidth: 'Largeur de la bande au maximum',
  width: (km) => `${km} km`,
  mapHeading: { partial: 'Où la voir', annular: 'Bande de l’anneau de feu', other: 'Bande de totalité' },
  mapPartial: 'Les villes sont colorées selon la part du Soleil cachée : clair pour une petite échancrure, rouge pour presque tout.',
  mapCentral: (annular) =>
    `Dans la bande ${annular ? 'ambre' : 'violette'}, l’éclipse est ${annular ? 'annulaire' : 'totale'} ; la ligne en tirets est le centre, où elle dure le plus longtemps. En dehors de la bande, elle est partielle. Les villes sont colorées selon la part du Soleil cachée, et votre lieu est le point bleu.`,
  /** Hybrid eclipses: total along most of the path, annular near its ends. */
  mapHybridHeading: 'Bande de l’éclipse centrale',
  mapHybrid:
    'Dans la bande violette, la Lune cache le centre du Soleil : entièrement sur la plus grande partie de la bande, et en laissant un mince anneau de lumière près de ses extrémités, où le sol est plus loin de la Lune. La ligne en tirets est le centre, où elle dure le plus longtemps. En dehors de la bande, elle est partielle. Les villes sont colorées selon la part du Soleil cachée, et votre lieu est le point bleu.',
  mapLabel: (kind, date) => `Carte de l’éclipse solaire ${KIND_FR[kind]} du ${date}. Le tableau des horaires par ville ci-dessous donne les mêmes informations.`,
  loadingMap: 'Chargement de la carte…',
  shadowTouches: (a, b) =>
    `L’ombre touche la Terre de ${a} à ${b}. Bande calculée d’après la géométrie de l’ombre de la Lune ; près des bords, vérifiez les horaires pour votre lieu exact avec le sélecteur ci-dessous.`,
  fromPlace: (name) => `Lieu choisi : ${name}`,
  yourPlace: 'chez vous',
  calculating: 'Calcul pour votre lieu…',
  centralFor: (total, d) => `${total ? 'Totale' : 'Annulaire'} pendant ${d}`,
  partialCovered: (pct) => `Partielle, ${pct} du Soleil caché`,
  localTimes: (a, b, c, day) => `Début à ${a}, maximum à ${b}, fin à ${c} (${day}, heure locale).`,
  sunDownPart: ' Le Soleil est sous l’horizon pendant une partie.',
  notVisible: (name) => `${name} : pas visible, car l’ombre de la Lune n’y passe pas, ou le Soleil est couché. Choisissez un autre lieu.`,
  moonWhole: (name) => `${name} : la Lune est levée pendant toute l’éclipse.`,
  moonPart: (name) => `${name} : la Lune est levée pendant une partie de l’éclipse.`,
  moonDown: (name) => `${name} : la Lune est sous l’horizon pendant l’éclipse.`,
  lunarStages: {
    penStart: 'Début de l’éclipse pénombrale',
    partStart: 'Début de l’éclipse partielle',
    totStart: 'Début de la totalité',
    greatest: 'Maximum de l’éclipse',
    totEnd: 'Fin de la totalité',
    partEnd: 'Fin de l’éclipse partielle',
    penEnd: 'Fin de l’éclipse pénombrale',
  },
  everyoneHeading: 'Horaires pour tous (UTC)',
  everyoneNote: 'Une éclipse de Lune se produit au même instant pour tous ceux qui voient la Lune.',
  citiesHeading: (body, n) => (body === 'solar' ? `Horaires locaux dans ${n} villes` : 'Où la Lune est levée'),
  tableRegion: 'Horaires de l’éclipse par ville ; défilement horizontal sur petit écran',
  tableCaption: 'Heure locale du début, du maximum et de la fin, part du Soleil cachée et durée de la phase totale ou annulaire',
  cols: { city: 'Ville', begins: 'Début', greatest: 'Maximum', ends: 'Fin', covered: 'Soleil caché', ring: 'Anneau de feu', totality: 'Totalité' },
  risesEclipsed: 'Se lève éclipsé',
  sunDown: 'Soleil couché',
  setsEclipsed: 'Se couche éclipsé',
  ringFor: (total, d) => `${total ? 'Totale' : 'Anneau'} ${d}`,
  wholeEclipse: 'Toute l’éclipse',
  partOfIt: 'Une partie',
  greatestAt: (t) => `maximum à ${t}`,
  notVisibleFrom: (list) => `Pas visible depuis : ${list}.`,
  timesNote: 'Heures locales, arrondies à la minute, au niveau de la mer au centre de chaque ville.',
  safetyHeading: (solar) => (solar ? 'Observer sans danger' : 'Comment l’observer'),
  safety1:
    'Ne regardez jamais le Soleil sans protection adaptée, même presque entièrement caché : la partie visible peut brûler la rétine sans aucune douleur. Utilisez des lunettes d’éclipse ou une visionneuse conformes à la norme ISO 12312-2, ou regardez l’image du Soleil projetée à travers un petit trou. Les lunettes de soleil ordinaires ne protègent pas.',
  safetyTotal:
    'Ce n’est que pendant la totalité, quand le Soleil est entièrement caché, qu’on peut regarder sans protection. Remettez les lunettes dès que le premier point lumineux du Soleil réapparaît.',
  safetyNoSafeMoment: 'Il n’y a aucun moment où l’on peut regarder sans protection : même l’anneau d’une éclipse annulaire est trop lumineux.',
  safetyOptics: 'Les appareils photo, jumelles et télescopes doivent être équipés d’un filtre solaire adapté à l’avant.',
  lunarSafety:
    'Une éclipse de Lune s’observe sans aucun danger à l’œil nu, aux jumelles ou au télescope. Trouvez un endroit d’où la Lune est bien visible ; un ciel noir aide peu, car la Lune reste brillante jusqu’à la phase la plus sombre.',
  otherEclipses: 'Autres éclipses',
  allEclipses: 'Toutes les éclipses',
  creditCalc: 'Calculé avec astronomy-engine et vérifié avec le',
  creditNasa: 'catalogue des éclipses de la NASA',
  creditSafety: 'Les conseils de protection des yeux suivent le',
  creditSafetyLink: 'guide de sécurité de la NASA',
  duration: (h, m, s) => (h > 0 ? `${h} h ${m} min` : m > 0 ? `${m} min ${s} s` : `${s} s`),
  coord: (lat, lon) =>
    `${Math.abs(lat).toFixed(1).replace('.', ',')}° ${lat >= 0 ? 'N' : 'S'}, ${Math.abs(lon).toFixed(1).replace('.', ',')}° ${lon >= 0 ? 'E' : 'O'}`,
};

export const ECLIPSE_MESSAGES: Record<Locale, EclipseMessages> = { en, es, pt, de, fr };
