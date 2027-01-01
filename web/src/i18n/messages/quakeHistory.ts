/** Earthquake history near you (/earthquake-history and twins): every magnitude 5+ quake since 1900 around a place. */
import type { Locale } from '../locales';
import type { Faq } from '../../lib/faqs';
import type { HistorySort } from '../../lib/quakeHistory';
import { chanceWords } from '../../lib/quakeHistory';

type Num = (n: number, digits: number) => string;

export interface QuakeHistoryMessages {
  path: string;
  home: string;
  parent: { label: string; to: string };
  crumb: string;
  metaTitle: string;
  description: string;
  title: string;
  lede: string;
  miles: boolean;
  radius: (km: number) => string;
  sorts: Record<HistorySort, string>;
  within: string;
  magAtLeast: string;
  loading: string;
  errorTitle: string;
  errorMessage: string | null;
  noneTitle: (mag: number, radius: string, place: string) => string;
  noneText: string;
  countLabel: (mag: number, radius: string) => string;
  since1975: (n: number, perYear: string) => string;
  chance: (p: number, n: Num) => string;
  biggest: string;
  magnitude: (m: string) => string;
  away: (dist: string) => string;
  mostRecent: string;
  closest: (cls: string, mag: string, date: string, dist: string, km: string, depth: string | null) => string;
  capped: (limit: string) => string;
  decadeHeading: string;
  decadeNote: string;
  decadeLabel: (place: string, list: string) => string;
  decade: (d: number) => string;
  /** Short axis label for a decade, from its last two digits. */
  decadeTick: (yy: string) => string;
  listHeading: (sort: HistorySort) => string;
  sortGroup: string;
  sortButton: (sort: HistorySort) => string;
  deep: (km: string) => string;
  showFirst: string;
  showAll: (n: string) => string;
  aboutHeading: string;
  about: string;
  seeAlso: string;
  source: string;
  faqHeading: string;
  faq: Faq[];
}

const en: QuakeHistoryMessages = {
  path: '/earthquake-history',
  home: 'Home',
  parent: { label: 'Earthquakes', to: '/earthquakes' },
  crumb: 'Earthquake history',
  metaTitle: 'Earthquake history near you: every big quake since 1900',
  description:
    'Every magnitude 5, 6 or 7+ earthquake near your place since 1900 from the USGS catalogue: how often they happen, the biggest, the closest and the latest.',
  title: 'Earthquake history near you',
  lede: 'Every strong earthquake recorded near your place since 1900, from the US Geological Survey’s worldwide catalogue: how often they happen, the biggest, and the closest.',
  miles: true,
  radius: (km) => ({ 100: '60 miles (100 km)', 250: '155 miles (250 km)', 500: '310 miles (500 km)' })[km] ?? `${km} km`,
  sorts: { newest: 'Newest', biggest: 'Biggest', closest: 'Closest' },
  within: 'Within',
  magAtLeast: 'Magnitude at least',
  loading: 'Searching the earthquake catalogue since 1900…',
  errorTitle: 'The earthquake catalogue is unavailable',
  errorMessage: null,
  noneTitle: (m, r, p) => `No magnitude ${m}+ earthquakes on record within ${r} of ${p}`,
  noneText:
    'That doesn’t mean the ground never shakes here: smaller quakes, or larger ones farther away, can still be felt. Try a wider distance or a lower magnitude.',
  countLabel: (m, r) => `Magnitude ${m}+ within ${r}`,
  since1975: (n, y) => `${n} since 1975, about ${y} a year`,
  chance: (p) => `Chance of at least one in a given year at that rate: ${chanceWords(p)}`,
  biggest: 'Biggest',
  magnitude: (m) => `Magnitude ${m}`,
  away: (d) => `${d} miles away`,
  mostRecent: 'Most recent',
  closest: (c, m, d, dist, km, depth) =>
    `The closest magnitude ${c}+ earthquake on record was magnitude ${m} on ${d}, centred about ${dist} miles (${km} km) away${depth ? ` and ${depth} km deep` : ''}.`,
  capped: (l) => `There are more than ${l}; only the most recent are counted. Raise the magnitude to see them all.`,
  decadeHeading: 'By decade',
  decadeNote: 'Fewer early records partly reflect fewer seismometers: before about 1960, many magnitude 5 quakes in remote places were never measured.',
  decadeLabel: (p, l) => `Earthquakes per decade near ${p}: ${l}`,
  decade: (d) => `${d}s`,
  decadeTick: (y) => `${y}s`,
  listHeading: (s) => `Every earthquake, ${{ newest: 'newest', biggest: 'biggest', closest: 'closest' }[s]} first`,
  sortGroup: 'Sort the list',
  sortButton: (s) => `${{ newest: 'Newest', biggest: 'Biggest', closest: 'Closest' }[s]} first`,
  deep: (k) => `${k} km deep`,
  showFirst: 'Show the first 30',
  showAll: (n) => `Show all ${n}`,
  aboutHeading: 'About these records',
  about:
    'This searches the USGS ComCat catalogue for earthquakes whose epicentre (the point on the surface above where the rock broke) lies within your chosen distance. How much a quake shakes your place depends on its size, its depth, the distance and the ground under you, so a strong quake farther away can be felt more than a moderate one nearby. Past earthquakes show where they happen, but they can’t say when the next one will.',
  seeAlso: 'See [today’s earthquakes](/earthquakes) or learn [what magnitude means](/learn/magnitude).',
  source: 'Source: US Geological Survey, ANSS Comprehensive Catalog (public domain).',
  faqHeading: 'Questions people ask',
  faq: [],
};

const es: QuakeHistoryMessages = {
  path: '/es/historial-de-terremotos',
  home: 'Inicio',
  parent: { label: 'Terremotos', to: '/es/terremotos' },
  crumb: 'Historial de terremotos',
  metaTitle: 'Historial de terremotos cerca de ti: cada sismo fuerte desde 1900',
  description:
    'Cada terremoto de magnitud 5, 6 o 7+ cerca de tu lugar desde 1900, del catálogo del USGS: cada cuánto ocurren, el mayor, el más cercano y el último.',
  title: 'Historial de terremotos cerca de ti',
  lede: 'Cada terremoto fuerte registrado cerca de tu lugar desde 1900, del catálogo mundial del Servicio Geológico de EE. UU. (USGS): cada cuánto ocurren, el mayor y el más cercano.',
  miles: false,
  radius: (km) => `${km} km`,
  sorts: { newest: 'Más recientes', biggest: 'Mayores', closest: 'Más cercanos' },
  within: 'En un radio de',
  magAtLeast: 'Magnitud mínima',
  loading: 'Buscando en el catálogo de terremotos desde 1900…',
  errorTitle: 'El catálogo de terremotos no está disponible',
  errorMessage: 'No se pudo conectar con el USGS. Inténtalo de nuevo en unos minutos.',
  noneTitle: (m, r, p) => `No hay terremotos registrados de magnitud ${m} o más a menos de ${r} de ${p}`,
  noneText:
    'Eso no significa que aquí nunca tiemble: se pueden sentir sismos más pequeños, o más grandes y lejanos. Prueba con una distancia mayor o una magnitud menor.',
  countLabel: (m, r) => `Magnitud ${m} o más a menos de ${r}`,
  since1975: (n, y) => `${n} desde 1975, unos ${y} al año`,
  chance: (p, n) =>
    `Probabilidad de al menos uno en un año cualquiera a ese ritmo: ${
      p <= 0 ? 'ninguno registrado' : p >= 0.95 ? 'casi todos los años' : p >= 0.1 ? `alrededor del ${n(Math.round(p * 100), 0)} %` : `alrededor de 1 entre ${n(Math.round(1 / p), 0)}`
    }`,
  biggest: 'El mayor',
  magnitude: (m) => `Magnitud ${m}`,
  away: (d) => `a ${d} km`,
  mostRecent: 'El más reciente',
  closest: (c, m, d, _dist, km, depth) =>
    `De los terremotos registrados de magnitud ${c} o más, el más cercano fue uno de magnitud ${m} el ${d}, con epicentro a unos ${km} km${depth ? ` y ${depth} km de profundidad` : ''}.`,
  capped: (l) => `Hay más de ${l}; solo se cuentan los más recientes. Sube la magnitud para verlos todos.`,
  decadeHeading: 'Por décadas',
  decadeNote: 'Que haya menos registros antiguos se debe en parte a que había menos sismómetros: antes de 1960, muchos sismos de magnitud 5 en lugares remotos nunca se midieron.',
  decadeLabel: (p, l) => `Terremotos por década cerca de ${p}: ${l}`,
  decade: (d) => `años ${d % 100 === 0 ? d : String(d).slice(2)}`,
  decadeTick: (y) => y,
  listHeading: (s) => `Todos los terremotos, ${{ newest: 'primero los más recientes', biggest: 'primero los mayores', closest: 'primero los más cercanos' }[s]}`,
  sortGroup: 'Ordenar la lista',
  sortButton: (s) => ({ newest: 'Más recientes primero', biggest: 'Mayores primero', closest: 'Más cercanos primero' })[s],
  deep: (k) => `${k} km de profundidad`,
  showFirst: 'Mostrar los 30 primeros',
  showAll: (n) => `Mostrar los ${n}`,
  aboutHeading: 'Sobre estos registros',
  about:
    'Se buscan en el catálogo ComCat del USGS los terremotos cuyo epicentro (el punto de la superficie encima de donde se rompió la roca) está dentro de la distancia elegida. Cuánto sacude un sismo tu lugar depende de su tamaño, su profundidad, la distancia y el terreno bajo tus pies, así que un terremoto fuerte más lejano puede sentirse más que uno moderado cercano. Los terremotos pasados muestran dónde ocurren, pero no pueden decir cuándo será el próximo.',
  seeAlso: 'Mira los [terremotos de hoy](/es/terremotos) o el [comparador de terremotos](/es/comparador-de-terremotos) para entender la magnitud.',
  source: 'Fuente: Servicio Geológico de EE. UU., ANSS Comprehensive Catalog (dominio público).',
  faqHeading: 'Preguntas frecuentes',
  faq: [
    {
      q: '¿Cuál fue el mayor terremoto jamás registrado?',
      a: 'El terremoto de Valdivia (Chile), de magnitud 9,5, el 22 de mayo de 1960. Le siguen el de Alaska de 1964 (9,2) y el de Sumatra-Andamán de 2004 (9,1), que causó el tsunami del océano Índico. Los tsunamis más mortíferos están en [tsunamis (en inglés)](/tsunamis).',
    },
    {
      q: '¿Desde cuándo hay registros de terremotos?',
      a: 'Los registros instrumentales empiezan hacia 1900, y el catálogo mundial es bastante completo desde entonces para magnitud 7 o más. Los sismos más pequeños solo están bien registrados desde los años setenta, cuando se extendieron las redes de sismómetros. Esta página usa magnitud 5 o más desde 1900, así que los sismos pequeños antiguos faltan en los datos, no es que no ocurrieran.',
    },
    {
      q: '¿Un terremoto grande reciente hace menos probable otro?',
      a: 'No a corto plazo. A un gran terremoto le siguen réplicas durante semanas o años, y puede aumentar la tensión en fallas cercanas. A lo largo de siglos, la tensión de la falla que se rompió tiene que volver a acumularse, pero eso no protege a las fallas vecinas.',
    },
    {
      q: '¿Qué probabilidad hay de un terremoto fuerte cerca de mí este año?',
      a: 'La página la calcula con el ritmo pasado: si los sismos del tamaño y la distancia elegidos siguieran llegando con la misma frecuencia que desde 1975, da la probabilidad de al menos uno en un año. Es una media a largo plazo, no un pronóstico. Para el modelo oficial de peligro, mira el [riesgo sísmico](/es/riesgo-sismico).',
    },
  ],
};

const pt: QuakeHistoryMessages = {
  path: '/pt/historico-de-terremotos',
  home: 'Início',
  parent: { label: 'Terremotos', to: '/pt/terremotos' },
  crumb: 'Histórico de terremotos',
  metaTitle: 'Histórico de terremotos perto de você: os fortes desde 1900',
  description:
    'Cada terremoto de magnitude 5, 6 ou 7+ perto do seu lugar desde 1900, do catálogo do USGS: com que frequência acontecem, o maior, o mais próximo e o último.',
  title: 'Histórico de terremotos perto de você',
  lede: 'Cada terremoto forte registrado perto do seu lugar desde 1900, do catálogo mundial do Serviço Geológico dos EUA (USGS): com que frequência acontecem, o maior e o mais próximo.',
  miles: false,
  radius: (km) => `${km} km`,
  sorts: { newest: 'Mais recentes', biggest: 'Maiores', closest: 'Mais próximos' },
  within: 'Num raio de',
  magAtLeast: 'Magnitude mínima',
  loading: 'Buscando no catálogo de terremotos desde 1900…',
  errorTitle: 'O catálogo de terremotos não está disponível',
  errorMessage: 'Não foi possível conectar ao USGS. Tente de novo em alguns minutos.',
  noneTitle: (m, r, p) => `Nenhum terremoto de magnitude ${m} ou mais registrado a menos de ${r} de ${p}`,
  noneText:
    'Isso não quer dizer que o chão nunca treme aqui: tremores menores, ou maiores e mais distantes, ainda podem ser sentidos. Tente uma distância maior ou uma magnitude menor.',
  countLabel: (m, r) => `Magnitude ${m} ou mais num raio de ${r}`,
  since1975: (n, y) => `${n} desde 1975, cerca de ${y} por ano`,
  chance: (p, n) =>
    `Chance de pelo menos um num ano qualquer nesse ritmo: ${
      p <= 0 ? 'nenhum registrado' : p >= 0.95 ? 'quase todo ano' : p >= 0.1 ? `cerca de ${n(Math.round(p * 100), 0)}%` : `cerca de 1 em ${n(Math.round(1 / p), 0)}`
    }`,
  biggest: 'O maior',
  magnitude: (m) => `Magnitude ${m}`,
  away: (d) => `a ${d} km`,
  mostRecent: 'O mais recente',
  closest: (c, m, d, _dist, km, depth) =>
    `Dos terremotos de magnitude ${c} ou mais já registrados, o mais próximo teve magnitude ${m}, em ${d}, com epicentro a cerca de ${km} km${depth ? ` e ${depth} km de profundidade` : ''}.`,
  capped: (l) => `Há mais de ${l}; só os mais recentes entram na conta. Aumente a magnitude para ver todos.`,
  decadeHeading: 'Por década',
  decadeNote: 'Haver menos registros antigos reflete em parte o menor número de sismógrafos: antes de 1960, muitos tremores de magnitude 5 em lugares remotos nunca foram medidos.',
  decadeLabel: (p, l) => `Terremotos por década perto de ${p}: ${l}`,
  decade: (d) => `anos ${d % 100 === 0 ? d : String(d).slice(2)}`,
  decadeTick: (y) => y,
  listHeading: (s) => `Todos os terremotos, ${{ newest: 'primeiro os mais recentes', biggest: 'primeiro os maiores', closest: 'primeiro os mais próximos' }[s]}`,
  sortGroup: 'Ordenar a lista',
  sortButton: (s) => ({ newest: 'Mais recentes primeiro', biggest: 'Maiores primeiro', closest: 'Mais próximos primeiro' })[s],
  deep: (k) => `${k} km de profundidade`,
  showFirst: 'Mostrar os 30 primeiros',
  showAll: (n) => `Mostrar todos os ${n}`,
  aboutHeading: 'Sobre estes registros',
  about:
    'A busca é feita no catálogo ComCat do USGS, com os terremotos cujo epicentro (o ponto da superfície acima de onde a rocha se rompeu) fica dentro da distância escolhida. Quanto um tremor sacode o seu lugar depende do tamanho, da profundidade, da distância e do terreno, então um terremoto forte mais distante pode ser sentido mais que um moderado por perto. Os terremotos do passado mostram onde eles acontecem, mas não dizem quando será o próximo.',
  seeAlso: 'Veja os [terremotos de hoje](/pt/terremotos) ou o [comparador de terremotos](/pt/comparador-de-terremotos) para entender a magnitude.',
  source: 'Fonte: Serviço Geológico dos EUA, ANSS Comprehensive Catalog (domínio público).',
  faqHeading: 'Perguntas frequentes',
  faq: [
    {
      q: 'Qual foi o maior terremoto já registrado?',
      a: 'O terremoto de Valdivia, no Chile, de magnitude 9,5, em 22 de maio de 1960. Depois vêm o do Alasca de 1964 (9,2) e o de Sumatra-Andamã de 2004 (9,1), que causou o tsunami do oceano Índico. Os tsunamis mais mortais estão em [tsunamis (em inglês)](/tsunamis).',
    },
    {
      q: 'Desde quando existem registros de terremotos?',
      a: 'Os registros por instrumentos começam por volta de 1900, e o catálogo mundial é razoavelmente completo desde então para magnitude 7 ou mais. Tremores menores só são bem registrados a partir dos anos 1970, quando as redes de sismógrafos se espalharam. Esta página usa magnitude 5 ou mais desde 1900, então os tremores pequenos antigos faltam nos dados, não é que não tenham acontecido.',
    },
    {
      q: 'Um grande terremoto recente torna outro menos provável?',
      a: 'Não no curto prazo. Um grande terremoto é seguido de réplicas por semanas ou anos e pode aumentar a tensão em falhas próximas. Ao longo de séculos, a tensão da falha que se rompeu precisa se acumular de novo, mas isso não protege as falhas vizinhas.',
    },
    {
      q: 'Qual é a chance de um terremoto forte perto de mim este ano?',
      a: 'A página calcula pelo ritmo do passado: se tremores do tamanho e da distância escolhidos continuassem vindo com a mesma frequência que desde 1975, ela dá a chance de pelo menos um num ano. É uma média de longo prazo, não uma previsão. Para o modelo oficial de perigo, veja o [risco sísmico](/pt/risco-sismico).',
    },
  ],
};

const de: QuakeHistoryMessages = {
  path: '/de/historische-erdbeben',
  home: 'Startseite',
  parent: { label: 'Erdbeben', to: '/de/erdbeben' },
  crumb: 'Historische Erdbeben',
  metaTitle: 'Historische Erdbeben in Ihrer Nähe: jedes starke Beben seit 1900',
  description:
    'Jedes Erdbeben der Magnitude 5, 6 oder 7+ nahe Ihrem Ort seit 1900 aus dem USGS-Katalog: wie oft sie vorkommen, das stärkste, das nächste und das letzte.',
  title: 'Historische Erdbeben in Ihrer Nähe',
  lede: 'Jedes starke Erdbeben, das seit 1900 nahe Ihrem Ort verzeichnet wurde, aus dem weltweiten Katalog des US Geological Survey (USGS): wie oft sie vorkommen, das stärkste und das nächstgelegene.',
  miles: false,
  radius: (km) => `${km} km`,
  sorts: { newest: 'Neueste', biggest: 'Stärkste', closest: 'Nächste' },
  within: 'Im Umkreis von',
  magAtLeast: 'Magnitude mindestens',
  loading: 'Erdbebenkatalog seit 1900 wird durchsucht…',
  errorTitle: 'Der Erdbebenkatalog ist nicht verfügbar',
  errorMessage: 'Der USGS ist gerade nicht erreichbar. Bitte versuchen Sie es in ein paar Minuten erneut.',
  noneTitle: (m, r, p) => `Keine Erdbeben ab Magnitude ${m} im Umkreis von ${r} um ${p} verzeichnet`,
  noneText:
    'Das heißt nicht, dass hier nie die Erde bebt: Kleinere Beben oder stärkere in größerer Entfernung können trotzdem spürbar sein. Versuchen Sie einen größeren Umkreis oder eine kleinere Magnitude.',
  countLabel: (m, r) => `Magnitude ${m}+ im Umkreis von ${r}`,
  since1975: (n, y) => `${n} seit 1975, etwa ${y} pro Jahr`,
  chance: (p, n) =>
    `Wahrscheinlichkeit für mindestens eines in einem beliebigen Jahr bei dieser Rate: ${
      p <= 0 ? 'keines verzeichnet' : p >= 0.95 ? 'fast jedes Jahr' : p >= 0.1 ? `etwa ${n(Math.round(p * 100), 0)} %` : `etwa 1 zu ${n(Math.round(1 / p), 0)}`
    }`,
  biggest: 'Das stärkste',
  magnitude: (m) => `Magnitude ${m}`,
  away: (d) => `${d} km entfernt`,
  mostRecent: 'Das letzte',
  closest: (c, m, d, _dist, km, depth) =>
    `Das nächstgelegene verzeichnete Beben ab Magnitude ${c} hatte die Magnitude ${m}, am ${d}, mit dem Epizentrum etwa ${km} km entfernt${depth ? ` und in ${depth} km Tiefe` : ''}.`,
  capped: (l) => `Es sind mehr als ${l}; nur die neuesten werden gezählt. Erhöhen Sie die Magnitude, um alle zu sehen.`,
  decadeHeading: 'Nach Jahrzehnten',
  decadeNote: 'Dass es aus früher Zeit weniger Einträge gibt, liegt auch an weniger Seismometern: Vor etwa 1960 wurden viele Beben der Magnitude 5 in abgelegenen Gegenden nie gemessen.',
  decadeLabel: (p, l) => `Erdbeben pro Jahrzehnt nahe ${p}: ${l}`,
  decade: (d) => `${d % 100 === 0 ? d : String(d).slice(2)}er`,
  decadeTick: (y) => `${y}er`,
  listHeading: (s) => `Alle Erdbeben, ${{ newest: 'die neuesten', biggest: 'die stärksten', closest: 'die nächsten' }[s]} zuerst`,
  sortGroup: 'Liste sortieren',
  sortButton: (s) => ({ newest: 'Neueste zuerst', biggest: 'Stärkste zuerst', closest: 'Nächste zuerst' })[s],
  deep: (k) => `${k} km tief`,
  showFirst: 'Die ersten 30 zeigen',
  showAll: (n) => `Alle ${n} zeigen`,
  aboutHeading: 'Zu diesen Daten',
  about:
    'Durchsucht wird der ComCat-Katalog des USGS nach Erdbeben, deren Epizentrum (der Punkt an der Oberfläche über der Bruchstelle im Gestein) innerhalb des gewählten Umkreises liegt. Wie stark ein Beben Ihren Ort erschüttert, hängt von seiner Stärke, seiner Tiefe, der Entfernung und dem Untergrund ab. Ein starkes Beben weiter weg kann daher stärker zu spüren sein als ein mittleres in der Nähe. Vergangene Erdbeben zeigen, wo sie vorkommen, aber nicht, wann das nächste kommt.',
  seeAlso: 'Siehe die [Erdbeben von heute](/de/erdbeben) oder [Erdbeben vergleichen](/de/erdbeben-vergleichen), um die Magnitude zu verstehen.',
  source: 'Quelle: US Geological Survey, ANSS Comprehensive Catalog (gemeinfrei).',
  faqHeading: 'Häufige Fragen',
  faq: [
    {
      q: 'Was war das stärkste je gemessene Erdbeben?',
      a: 'Das Erdbeben von Valdivia in Chile mit Magnitude 9,5 am 22. Mai 1960. Danach folgen das Alaska-Beben von 1964 (9,2) und das Sumatra-Andamanen-Beben von 2004 (9,1), das den Tsunami im Indischen Ozean auslöste. Die verheerendsten Tsunamis zeigt [Tsunamis (auf Englisch)](/tsunamis).',
    },
    {
      q: 'Wie weit reichen Erdbebenaufzeichnungen zurück?',
      a: 'Instrumentelle Aufzeichnungen beginnen um 1900, und der weltweite Katalog ist seitdem für Magnitude 7 und mehr recht vollständig. Kleinere Beben sind erst ab den 1970er-Jahren gut erfasst, als sich die Seismometernetze ausbreiteten. Diese Seite nutzt Magnitude 5 und mehr seit 1900; ältere kleine Beben fehlen also in den Daten, sie sind nicht ausgeblieben.',
    },
    {
      q: 'Macht ein kürzliches starkes Beben ein weiteres unwahrscheinlicher?',
      a: 'Kurzfristig nicht. Auf ein starkes Beben folgen Wochen bis Jahre lang Nachbeben, und es kann die Spannung an benachbarten Verwerfungen erhöhen. Über Jahrhunderte muss sich die Spannung an der gebrochenen Verwerfung wieder aufbauen, aber das schützt die Nachbarverwerfungen nicht.',
    },
    {
      q: 'Wie wahrscheinlich ist ein starkes Erdbeben in meiner Nähe in diesem Jahr?',
      a: 'Die Seite rechnet mit der bisherigen Rate: Kämen Beben der gewählten Stärke und Entfernung weiter so oft wie seit 1975, ergibt das die Wahrscheinlichkeit für mindestens eines pro Jahr. Es ist ein langfristiger Mittelwert, keine Vorhersage. Das offizielle Gefährdungsmodell zeigt das [Erdbebenrisiko](/de/erdbebenrisiko).',
    },
  ],
};

const fr: QuakeHistoryMessages = {
  path: '/fr/historique-des-seismes',
  home: 'Accueil',
  parent: { label: 'Séismes', to: '/fr/seismes' },
  crumb: 'Historique des séismes',
  metaTitle: 'Historique des séismes près de chez vous depuis 1900',
  description:
    'Chaque séisme de magnitude 5, 6 ou 7+ près de chez vous depuis 1900, d’après le catalogue de l’USGS : leur fréquence, le plus fort, le plus proche et le dernier.',
  title: 'Historique des séismes près de chez vous',
  lede: 'Chaque séisme fort enregistré près de chez vous depuis 1900, d’après le catalogue mondial de l’Institut d’études géologiques des États-Unis (USGS) : leur fréquence, le plus fort et le plus proche.',
  miles: false,
  radius: (km) => `${km} km`,
  sorts: { newest: 'Plus récents', biggest: 'Plus forts', closest: 'Plus proches' },
  within: 'Dans un rayon de',
  magAtLeast: 'Magnitude d’au moins',
  loading: 'Recherche dans le catalogue des séismes depuis 1900…',
  errorTitle: 'Le catalogue des séismes n’est pas disponible',
  errorMessage: 'Impossible de joindre l’USGS. Réessayez dans quelques minutes.',
  noneTitle: (m, r, p) => `Aucun séisme de magnitude ${m} ou plus enregistré à moins de ${r} de ${p}`,
  noneText:
    'Cela ne veut pas dire que la terre ne tremble jamais ici : des séismes plus faibles, ou plus forts mais plus lointains, peuvent être ressentis. Essayez une distance plus grande ou une magnitude plus faible.',
  countLabel: (m, r) => `Magnitude ${m}+ à moins de ${r}`,
  since1975: (n, y) => `${n} depuis 1975, environ ${y} par an`,
  chance: (p, n) =>
    `Probabilité d’au moins un par an à ce rythme : ${
      p <= 0 ? 'aucun enregistré' : p >= 0.95 ? 'presque chaque année' : p >= 0.1 ? `environ ${n(Math.round(p * 100), 0)} %` : `environ 1 sur ${n(Math.round(1 / p), 0)}`
    }`,
  biggest: 'Le plus fort',
  magnitude: (m) => `Magnitude ${m}`,
  away: (d) => `à ${d} km`,
  mostRecent: 'Le plus récent',
  closest: (c, m, d, _dist, km, depth) =>
    `Parmi les séismes de magnitude ${c} ou plus enregistrés, le plus proche était de magnitude ${m}, le ${d}, avec un épicentre à environ ${km} km${depth ? ` et ${depth} km de profondeur` : ''}.`,
  capped: (l) => `Il y en a plus de ${l} ; seuls les plus récents sont comptés. Augmentez la magnitude pour les voir tous.`,
  decadeHeading: 'Par décennie',
  decadeNote: 'Le faible nombre de relevés anciens vient en partie du manque de sismomètres : avant 1960 environ, beaucoup de séismes de magnitude 5 dans des régions isolées n’ont jamais été mesurés.',
  decadeLabel: (p, l) => `Séismes par décennie près de ${p} : ${l}`,
  decade: (d) => `années ${d % 100 === 0 ? d : String(d).slice(2)}`,
  decadeTick: (y) => y,
  listHeading: (s) => `Tous les séismes, ${{ newest: 'les plus récents', biggest: 'les plus forts', closest: 'les plus proches' }[s]} d’abord`,
  sortGroup: 'Trier la liste',
  sortButton: (s) => ({ newest: 'Plus récents d’abord', biggest: 'Plus forts d’abord', closest: 'Plus proches d’abord' })[s],
  deep: (k) => `${k} km de profondeur`,
  showFirst: 'Afficher les 30 premiers',
  showAll: (n) => `Afficher les ${n}`,
  aboutHeading: 'À propos de ces relevés',
  about:
    'La recherche porte sur le catalogue ComCat de l’USGS, pour les séismes dont l’épicentre (le point de la surface au-dessus de l’endroit où la roche a rompu) se trouve dans la distance choisie. La secousse ressentie chez vous dépend de la taille du séisme, de sa profondeur, de la distance et du sol sous vos pieds : un séisme fort plus lointain peut donc être plus ressenti qu’un séisme modéré tout proche. Les séismes passés montrent où ils se produisent, mais pas quand viendra le prochain.',
  seeAlso: 'Voyez les [séismes du jour](/fr/seismes) ou le [comparateur de séismes](/fr/comparateur-de-seismes) pour comprendre la magnitude.',
  source: 'Source : US Geological Survey, ANSS Comprehensive Catalog (domaine public).',
  faqHeading: 'Questions fréquentes',
  faq: [
    {
      q: 'Quel est le plus fort séisme jamais enregistré ?',
      a: 'Le séisme de Valdivia, au Chili, de magnitude 9,5, le 22 mai 1960. Viennent ensuite celui d’Alaska en 1964 (9,2) et celui de Sumatra-Andaman en 2004 (9,1), qui a provoqué le tsunami de l’océan Indien. Les tsunamis les plus meurtriers sont sur [tsunamis (en anglais)](/tsunamis).',
    },
    {
      q: 'Depuis quand enregistre-t-on les séismes ?',
      a: 'Les relevés instrumentaux commencent vers 1900, et le catalogue mondial est assez complet depuis pour les magnitudes 7 et plus. Les séismes plus faibles ne sont bien enregistrés que depuis les années 1970, quand les réseaux de sismomètres se sont étendus. Cette page utilise les magnitudes 5 et plus depuis 1900 : les petits séismes anciens manquent dans les données, ils n’ont pas été absents.',
    },
    {
      q: 'Un fort séisme récent rend-il un autre moins probable ?',
      a: 'Pas à court terme. Un fort séisme est suivi de répliques pendant des semaines ou des années, et il peut augmenter la contrainte sur les failles voisines. Sur des siècles, la contrainte de la faille qui a rompu doit se reconstituer, mais cela ne protège pas les failles voisines.',
    },
    {
      q: 'Quelle est la probabilité d’un fort séisme près de chez moi cette année ?',
      a: 'La page la calcule d’après le rythme passé : si les séismes de la taille et de la distance choisies continuaient à venir aussi souvent que depuis 1975, elle donne la probabilité d’au moins un dans l’année. C’est une moyenne sur le long terme, pas une prévision. Pour le modèle officiel d’aléa, voyez le [risque sismique](/fr/risque-sismique).',
    },
  ],
};

export const QUAKE_HISTORY_MESSAGES: Record<Locale, QuakeHistoryMessages> = { en, es, pt, de, fr };
