/** The Ring of Fire (/ring-of-fire and twins): this month's earthquakes and this week's volcanoes around the Pacific. */
import type { Locale } from '../locales';

type Arc = { name: string; countries: string };

export interface RingOfFireMessages {
  path: string;
  metaTitle: string;
  description: string;
  home: string;
  crumb: string;
  title: string;
  lede: string;
  loading: string;
  quakesError: string;
  quakesErrorText: string;
  retry: string;
  onRing: string;
  ofThose: string;
  volcanoesOnRing: string;
  of: (a: string, b: string, pct: string | null) => string;
  noneThisMonth: string;
  mapHeading: string;
  loadingMap: string;
  mapLabel: (quakes: string, volcanoes: string) => string;
  legendLabel: string;
  legend: { ring: string; off: string; volcano: string };
  mapNote: string;
  arcsHeading: string;
  arcsIntro: string;
  tableRegion: string;
  cols: { arc: string; countries: string; volcanoes: string; quakes: string; active: string; largest: string };
  unavailable: string;
  noneGreat: string;
  greatCount: (n: string) => string;
  /** Marker after a link to a page only in English ('' in English). */
  inEnglish: string;
  /** Translated arc names and countries; English uses lib/ringSegments. */
  arcs: Record<string, Arc> | null;
  arcsNote: string;
  whyHeading: string;
  why: string;
  notAllHeading: string;
  notAll: string;
  tsunamiHeading: string;
  tsunami: string;
}

const en: RingOfFireMessages = {
  path: '/ring-of-fire',
  metaTitle: 'Ring of Fire',
  description:
    'The Pacific Ring of Fire with this month’s earthquakes and this week’s erupting volcanoes, arc by arc, and why most of the world’s quakes and volcanoes are there.',
  home: 'Home',
  crumb: 'Ring of Fire',
  title: 'The Ring of Fire',
  lede: 'The horseshoe of trenches and volcanoes around the Pacific Ocean, where most of the world’s earthquakes and eruptions happen, shown with this month’s earthquakes and this week’s erupting volcanoes.',
  loading: 'Loading earthquakes and volcanoes…',
  quakesError: 'Earthquakes are unavailable',
  quakesErrorText: '',
  retry: 'Try again',
  onRing: 'Magnitude 4.5+ earthquakes in the last 30 days on the ring',
  ofThose: 'Of those magnitude 6 or more',
  volcanoesOnRing: 'Volcanoes active this week on the ring',
  of: (a, b, p) => `${a} of ${b}${p ? ` (${p})` : ''}`,
  noneThisMonth: 'None this month',
  mapHeading: 'This month around the Pacific',
  loadingMap: 'Loading the map…',
  mapLabel: (q, v) =>
    `Map of ${q} earthquakes of magnitude 4.5 or more in the last 30 days and ${v} volcanoes active this week. The figures above summarise it.`,
  legendLabel: 'Map colours',
  legend: { ring: 'Earthquake on the Ring of Fire', off: 'Earthquake elsewhere', volcano: 'Volcano active this week' },
  mapNote:
    '“On the ring” here means within 400 km of a line traced along the plate boundaries around the Pacific, a simple rule for counting, not an official boundary. Earthquakes from the U.S. Geological Survey, updated every 15 minutes; volcanoes from the Smithsonian and USGS Weekly Volcanic Activity Report. See [all recent earthquakes](/earthquakes) and [volcanoes now](/volcanoes).',
  arcsHeading: 'The ring, arc by arc',
  arcsIntro:
    'Going round the Pacific from southern Chile: the countries on each arc, volcanoes to know, what each arc has done this month, and its largest earthquake since 1900.',
  tableRegion: 'Ring of Fire arcs table, scrolls sideways',
  cols: {
    arc: 'Arc',
    countries: 'Countries and territories',
    volcanoes: 'Volcanoes to know',
    quakes: 'M4.5+ quakes, 30 days',
    active: 'Volcanoes active this week',
    largest: 'Largest quake since 1900',
  },
  unavailable: 'Unavailable',
  noneGreat: 'None of magnitude 8 or more',
  greatCount: (n) => `${n} of magnitude 8 or more`,
  inEnglish: '',
  arcs: null,
  arcsNote:
    'Each earthquake and volcano is put on the nearest arc of the traced line, if it is within 400 km of it. Largest quakes from the USGS catalogue of magnitude 8 and above since 1900; the Cascadia quake of January 1700, about magnitude 9, predates instruments and is not in it.',
  whyHeading: 'Why the Pacific is ringed with fire',
  why: 'The floor of the Pacific is made of several tectonic plates that are slowly being pushed under the plates around them, at deep ocean trenches. As a plate sinks it sticks and slips, causing earthquakes, including the largest on record: Chile in 1960 (magnitude 9.5), Alaska in 1964 (9.2), Sumatra in 2004 (9.1) and Japan in 2011 (9.1). About 100 km down, water driven out of the sinking plate melts the rock above it, and that magma rises to build the chains of volcanoes behind each trench, such as the Andes, the Cascades, Japan and Indonesia.',
  notAllHeading: 'Not everything on the Pacific is on the ring',
  notAll:
    'Hawaii’s volcanoes sit in the middle of the Pacific plate, fed by a hotspot deep in the mantle, not by a plate boundary. Iceland, Italy and the Himalayas are on other plate boundaries. And the San Andreas fault, though it runs along the Pacific rim, is a fault where two plates slide past each other rather than one sinking under the other, so it has earthquakes but no volcanoes.',
  tsunamiHeading: 'Tsunamis',
  tsunami:
    'Large earthquakes at the trenches can lift the sea floor suddenly and start a tsunami that crosses the whole Pacific in under a day, which is why the Pacific has the oldest tsunami warning system. See [tsunami warnings now](/tsunamis).',
};

const es: RingOfFireMessages = {
  path: '/es/cinturon-de-fuego-del-pacifico',
  metaTitle: 'Cinturón de Fuego del Pacífico: sismos y volcanes activos hoy',
  description:
    'El Cinturón de Fuego del Pacífico con los sismos de este mes y los volcanes en erupción esta semana, arco por arco, y por qué allí ocurren casi todos los terremotos.',
  home: 'Inicio',
  crumb: 'Cinturón de Fuego del Pacífico',
  title: 'El Cinturón de Fuego del Pacífico',
  lede: 'La herradura de fosas y volcanes que rodea el océano Pacífico, donde ocurren la mayoría de los terremotos y erupciones del mundo, con los sismos de este mes y los volcanes en erupción esta semana.',
  loading: 'Cargando sismos y volcanes…',
  quakesError: 'Los datos de sismos no están disponibles',
  quakesErrorText: 'No se pudo conectar con el Servicio Geológico de Estados Unidos (USGS). Inténtalo de nuevo en unos momentos.',
  retry: 'Reintentar',
  onRing: 'Sismos de magnitud 4,5 o más en los últimos 30 días en el cinturón',
  ofThose: 'De ellos, de magnitud 6 o más',
  volcanoesOnRing: 'Volcanes activos esta semana en el cinturón',
  of: (a, b, p) => `${a} de ${b}${p ? ` (${p})` : ''}`,
  noneThisMonth: 'Ninguno este mes',
  mapHeading: 'Este mes alrededor del Pacífico',
  loadingMap: 'Cargando el mapa…',
  mapLabel: (q, v) =>
    `Mapa de ${q} sismos de magnitud 4,5 o más en los últimos 30 días y ${v} volcanes activos esta semana. Las cifras de arriba lo resumen.`,
  legendLabel: 'Colores del mapa',
  legend: { ring: 'Sismo en el Cinturón de Fuego', off: 'Sismo en otro lugar', volcano: 'Volcán activo esta semana' },
  mapNote:
    '«En el cinturón» significa aquí a menos de 400 km de una línea trazada a lo largo de los límites de placas que rodean el Pacífico: una regla sencilla para contar, no un límite oficial. Sismos del Servicio Geológico de Estados Unidos (USGS), actualizados cada 15 minutos; volcanes del informe semanal de actividad volcánica del Smithsonian y el USGS. Consulta [todos los terremotos recientes](/es/terremotos) y los [volcanes activos](/volcanoes) (en inglés).',
  arcsHeading: 'El cinturón, arco por arco',
  arcsIntro:
    'Recorriendo el Pacífico desde el sur de Chile: los países de cada arco, sus volcanes más conocidos, lo que ha hecho cada arco este mes y su mayor terremoto desde 1900.',
  tableRegion: 'Tabla de los arcos del Cinturón de Fuego; se desplaza hacia los lados',
  cols: {
    arc: 'Arco',
    countries: 'Países y territorios',
    volcanoes: 'Volcanes conocidos',
    quakes: 'Sismos M4,5+, 30 días',
    active: 'Volcanes activos esta semana',
    largest: 'Mayor sismo desde 1900',
  },
  unavailable: 'No disponible',
  noneGreat: 'Ninguno de magnitud 8 o más',
  greatCount: (n) => `${n} de magnitud 8 o más`,
  inEnglish: ' (en inglés)',
  arcs: {
    andes: { name: 'Andes (Sudamérica)', countries: 'Chile, Argentina, Bolivia, Perú, Ecuador, Colombia' },
    'central-america': { name: 'Centroamérica y México', countries: 'Panamá, Costa Rica, Nicaragua, Honduras, El Salvador, Guatemala, México' },
    'north-america': { name: 'Costa oeste de Estados Unidos y Canadá', countries: 'Estados Unidos (California, Oregón, Washington), Canadá' },
    alaska: { name: 'Alaska y las Aleutianas', countries: 'Estados Unidos (Alaska)' },
    kamchatka: { name: 'Kamchatka y las islas Kuriles', countries: 'Rusia' },
    japan: { name: 'Japón, las Ryukyu y Taiwán', countries: 'Japón, Taiwán' },
    mariana: { name: 'Islas Izu, Bonin y Marianas', countries: 'Japón (islas Izu y Bonin), Islas Marianas del Norte y Guam (Estados Unidos)' },
    philippines: { name: 'Filipinas', countries: 'Filipinas' },
    indonesia: { name: 'Indonesia', countries: 'Indonesia, Timor Oriental' },
    'new-guinea': { name: 'Nueva Guinea y las Islas Salomón', countries: 'Papúa Nueva Guinea, Indonesia (Papúa), Islas Salomón' },
    tonga: { name: 'Vanuatu, Fiyi, Tonga y Kermadec', countries: 'Vanuatu, Nueva Caledonia (Francia), Fiyi, Tonga, Nueva Zelanda (islas Kermadec)' },
    'new-zealand': { name: 'Nueva Zelanda', countries: 'Nueva Zelanda' },
  },
  arcsNote:
    'Cada sismo y cada volcán se asigna al arco más cercano de la línea trazada, si está a menos de 400 km. Los mayores sismos vienen del catálogo del USGS de magnitud 8 o más desde 1900; el terremoto de Cascadia de enero de 1700, de magnitud 9 aproximadamente, es anterior a los instrumentos y no figura en él.',
  whyHeading: 'Por qué el Pacífico está rodeado de fuego',
  why: 'El fondo del Pacífico está formado por varias placas tectónicas que se hunden lentamente bajo las placas que las rodean, en profundas fosas oceánicas. Al hundirse, la placa se traba y se suelta de golpe, lo que provoca terremotos, entre ellos los mayores registrados: Chile en 1960 (magnitud 9,5), Alaska en 1964 (9,2), Sumatra en 2004 (9,1) y Japón en 2011 (9,1). A unos 100 km de profundidad, el agua que expulsa la placa al hundirse funde la roca de encima, y ese magma sube y forma las cadenas de volcanes que hay detrás de cada fosa, como los Andes, las Cascadas, Japón e Indonesia.',
  notAllHeading: 'No todo lo que hay en el Pacífico está en el cinturón',
  notAll:
    'Los volcanes de Hawái están en medio de la placa del Pacífico y se alimentan de un punto caliente del manto profundo, no de un límite de placas. Islandia, Italia y el Himalaya están en otros límites de placas. Y la falla de San Andrés, aunque recorre el borde del Pacífico, es una falla donde dos placas se deslizan una junto a otra en lugar de hundirse una bajo la otra, así que tiene terremotos pero no volcanes.',
  tsunamiHeading: 'Tsunamis',
  tsunami:
    'Los grandes terremotos en las fosas pueden levantar de golpe el fondo marino y generar un tsunami que cruza todo el Pacífico en menos de un día; por eso el Pacífico tiene el sistema de alerta de tsunamis más antiguo. Consulta las [alertas de tsunami vigentes](/tsunamis) (en inglés).',
};

const pt: RingOfFireMessages = {
  path: '/pt/circulo-de-fogo-do-pacifico',
  metaTitle: 'Círculo de Fogo do Pacífico: terremotos e vulcões ativos hoje',
  description:
    'O Círculo de Fogo do Pacífico com os terremotos deste mês e os vulcões em erupção nesta semana, arco por arco, e por que quase todos os terremotos acontecem ali.',
  home: 'Início',
  crumb: 'Círculo de Fogo do Pacífico',
  title: 'O Círculo de Fogo do Pacífico',
  lede: 'A ferradura de fossas e vulcões em volta do oceano Pacífico, onde acontece a maioria dos terremotos e erupções do mundo, com os terremotos deste mês e os vulcões em erupção nesta semana.',
  loading: 'Carregando terremotos e vulcões…',
  quakesError: 'Os dados de terremotos não estão disponíveis',
  quakesErrorText: 'Não foi possível conectar ao Serviço Geológico dos Estados Unidos (USGS). Tente de novo em instantes.',
  retry: 'Tentar de novo',
  onRing: 'Terremotos de magnitude 4,5 ou mais nos últimos 30 dias no Círculo',
  ofThose: 'Desses, de magnitude 6 ou mais',
  volcanoesOnRing: 'Vulcões ativos nesta semana no Círculo',
  of: (a, b, p) => `${a} de ${b}${p ? ` (${p})` : ''}`,
  noneThisMonth: 'Nenhum neste mês',
  mapHeading: 'Este mês em volta do Pacífico',
  loadingMap: 'Carregando o mapa…',
  mapLabel: (q, v) =>
    `Mapa de ${q} terremotos de magnitude 4,5 ou mais nos últimos 30 dias e ${v} vulcões ativos nesta semana. Os números acima resumem o mapa.`,
  legendLabel: 'Cores do mapa',
  legend: { ring: 'Terremoto no Círculo de Fogo', off: 'Terremoto em outro lugar', volcano: 'Vulcão ativo nesta semana' },
  mapNote:
    '“No Círculo” quer dizer aqui a menos de 400 km de uma linha traçada ao longo dos limites de placas em volta do Pacífico: uma regra simples para contar, não um limite oficial. Terremotos do Serviço Geológico dos Estados Unidos (USGS), atualizados a cada 15 minutos; vulcões do relatório semanal de atividade vulcânica do Smithsonian e do USGS. Veja [todos os terremotos recentes](/pt/terremotos) e os [vulcões ativos](/volcanoes) (em inglês).',
  arcsHeading: 'O Círculo, arco por arco',
  arcsIntro:
    'Dando a volta no Pacífico a partir do sul do Chile: os países de cada arco, os vulcões mais conhecidos, o que cada arco fez neste mês e o maior terremoto dele desde 1900.',
  tableRegion: 'Tabela dos arcos do Círculo de Fogo; rola para os lados',
  cols: {
    arc: 'Arco',
    countries: 'Países e territórios',
    volcanoes: 'Vulcões conhecidos',
    quakes: 'Terremotos M4,5+, 30 dias',
    active: 'Vulcões ativos nesta semana',
    largest: 'Maior terremoto desde 1900',
  },
  unavailable: 'Indisponível',
  noneGreat: 'Nenhum de magnitude 8 ou mais',
  greatCount: (n) => `${n} de magnitude 8 ou mais`,
  inEnglish: ' (em inglês)',
  arcs: {
    andes: { name: 'Andes (América do Sul)', countries: 'Chile, Argentina, Bolívia, Peru, Equador, Colômbia' },
    'central-america': { name: 'América Central e México', countries: 'Panamá, Costa Rica, Nicarágua, Honduras, El Salvador, Guatemala, México' },
    'north-america': { name: 'Costa oeste dos EUA e do Canadá', countries: 'Estados Unidos (Califórnia, Oregon, Washington), Canadá' },
    alaska: { name: 'Alasca e ilhas Aleutas', countries: 'Estados Unidos (Alasca)' },
    kamchatka: { name: 'Kamchatka e ilhas Curilas', countries: 'Rússia' },
    japan: { name: 'Japão, ilhas Ryukyu e Taiwan', countries: 'Japão, Taiwan' },
    mariana: { name: 'Ilhas Izu, Bonin e Marianas', countries: 'Japão (ilhas Izu e Bonin), Ilhas Marianas do Norte e Guam (Estados Unidos)' },
    philippines: { name: 'Filipinas', countries: 'Filipinas' },
    indonesia: { name: 'Indonésia', countries: 'Indonésia, Timor-Leste' },
    'new-guinea': { name: 'Nova Guiné e Ilhas Salomão', countries: 'Papua-Nova Guiné, Indonésia (Papua), Ilhas Salomão' },
    tonga: { name: 'Vanuatu, Fiji, Tonga e Kermadec', countries: 'Vanuatu, Nova Caledônia (França), Fiji, Tonga, Nova Zelândia (ilhas Kermadec)' },
    'new-zealand': { name: 'Nova Zelândia', countries: 'Nova Zelândia' },
  },
  arcsNote:
    'Cada terremoto e cada vulcão é colocado no arco mais próximo da linha traçada, se estiver a menos de 400 km dela. Os maiores terremotos vêm do catálogo do USGS de magnitude 8 ou mais desde 1900; o terremoto de Cascádia de janeiro de 1700, de magnitude 9 aproximadamente, é anterior aos instrumentos e não está nele.',
  whyHeading: 'Por que o Pacífico é cercado de fogo',
  why: 'O fundo do Pacífico é formado por várias placas tectônicas que estão sendo empurradas devagar para baixo das placas vizinhas, em fossas oceânicas profundas. Ao afundar, a placa prende e escorrega, causando terremotos, entre eles os maiores já registrados: Chile em 1960 (magnitude 9,5), Alasca em 1964 (9,2), Sumatra em 2004 (9,1) e Japão em 2011 (9,1). Por volta de 100 km de profundidade, a água expulsa da placa que afunda derrete a rocha de cima, e esse magma sobe e forma as cadeias de vulcões atrás de cada fossa, como os Andes, a Cordilheira das Cascatas, o Japão e a Indonésia.',
  notAllHeading: 'Nem tudo no Pacífico faz parte do Círculo',
  notAll:
    'Os vulcões do Havaí ficam no meio da placa do Pacífico, alimentados por um ponto quente no fundo do manto, e não por um limite de placas. A Islândia, a Itália e o Himalaia ficam em outros limites de placas. E a falha de San Andreas, embora acompanhe a borda do Pacífico, é uma falha em que duas placas deslizam lado a lado em vez de uma afundar sob a outra, por isso tem terremotos, mas não vulcões.',
  tsunamiHeading: 'Tsunamis',
  tsunami:
    'Grandes terremotos nas fossas podem levantar de repente o fundo do mar e gerar um tsunami que atravessa todo o Pacífico em menos de um dia; é por isso que o Pacífico tem o sistema de alerta de tsunami mais antigo. Veja os [alertas de tsunami em vigor](/tsunamis) (em inglês).',
};

const de: RingOfFireMessages = {
  path: '/de/pazifischer-feuerring',
  metaTitle: 'Pazifischer Feuerring: Erdbeben und aktive Vulkane heute',
  description:
    'Der Pazifische Feuerring mit den Erdbeben dieses Monats und den Vulkanen, die diese Woche aktiv sind, Bogen für Bogen, und warum dort die meisten Beben passieren.',
  home: 'Startseite',
  crumb: 'Pazifischer Feuerring',
  title: 'Der Pazifische Feuerring',
  lede: 'Der hufeisenförmige Gürtel aus Tiefseegräben und Vulkanen rund um den Pazifik, wo die meisten Erdbeben und Ausbrüche der Welt geschehen, mit den Erdbeben dieses Monats und den Vulkanen, die diese Woche ausbrechen.',
  loading: 'Erdbeben und Vulkane werden geladen …',
  quakesError: 'Erdbebendaten sind nicht verfügbar',
  quakesErrorText: 'Keine Verbindung zum US-amerikanischen Geologischen Dienst (USGS). Bitte versuchen Sie es gleich noch einmal.',
  retry: 'Erneut versuchen',
  onRing: 'Erdbeben ab Magnitude 4,5 in den letzten 30 Tagen auf dem Feuerring',
  ofThose: 'Davon ab Magnitude 6',
  volcanoesOnRing: 'Diese Woche aktive Vulkane auf dem Feuerring',
  of: (a, b, p) => `${a} von ${b}${p ? ` (${p})` : ''}`,
  noneThisMonth: 'Keines diesen Monat',
  mapHeading: 'Dieser Monat rund um den Pazifik',
  loadingMap: 'Die Karte wird geladen …',
  mapLabel: (q, v) =>
    `Karte mit ${q} Erdbeben ab Magnitude 4,5 in den letzten 30 Tagen und ${v} diese Woche aktiven Vulkanen. Die Zahlen oben fassen sie zusammen.`,
  legendLabel: 'Farben der Karte',
  legend: { ring: 'Erdbeben auf dem Feuerring', off: 'Erdbeben anderswo', volcano: 'Diese Woche aktiver Vulkan' },
  mapNote:
    '„Auf dem Feuerring“ heißt hier: weniger als 400 km von einer Linie entfernt, die entlang der Plattengrenzen rund um den Pazifik gezogen ist, eine einfache Zählregel, keine amtliche Grenze. Erdbeben vom US-amerikanischen Geologischen Dienst (USGS), alle 15 Minuten aktualisiert; Vulkane aus dem wöchentlichen Vulkanbericht der Smithsonian Institution und des USGS. Siehe [alle aktuellen Erdbeben](/de/erdbeben) und [Vulkane jetzt](/volcanoes) (auf Englisch).',
  arcsHeading: 'Der Feuerring, Bogen für Bogen',
  arcsIntro:
    'Einmal rund um den Pazifik, vom Süden Chiles aus: die Länder jedes Bogens, bekannte Vulkane, was jeder Bogen diesen Monat getan hat und sein stärkstes Erdbeben seit 1900.',
  tableRegion: 'Tabelle der Bögen des Feuerrings, seitlich scrollbar',
  cols: {
    arc: 'Bogen',
    countries: 'Länder und Gebiete',
    volcanoes: 'Bekannte Vulkane',
    quakes: 'Beben ab M4,5, 30 Tage',
    active: 'Diese Woche aktive Vulkane',
    largest: 'Stärkstes Beben seit 1900',
  },
  unavailable: 'Nicht verfügbar',
  noneGreat: 'Keines ab Magnitude 8',
  greatCount: (n) => `${n} ab Magnitude 8`,
  inEnglish: ' (auf Englisch)',
  arcs: {
    andes: { name: 'Anden (Südamerika)', countries: 'Chile, Argentinien, Bolivien, Peru, Ecuador, Kolumbien' },
    'central-america': { name: 'Mittelamerika und Mexiko', countries: 'Panama, Costa Rica, Nicaragua, Honduras, El Salvador, Guatemala, Mexiko' },
    'north-america': { name: 'Westküste der USA und Kanadas', countries: 'Vereinigte Staaten (Kalifornien, Oregon, Washington), Kanada' },
    alaska: { name: 'Alaska und die Aleuten', countries: 'Vereinigte Staaten (Alaska)' },
    kamchatka: { name: 'Kamtschatka und die Kurilen', countries: 'Russland' },
    japan: { name: 'Japan, Ryūkyū-Inseln und Taiwan', countries: 'Japan, Taiwan' },
    mariana: { name: 'Izu-, Bonin- und Marianeninseln', countries: 'Japan (Izu- und Bonininseln), Nördliche Marianen und Guam (Vereinigte Staaten)' },
    philippines: { name: 'Philippinen', countries: 'Philippinen' },
    indonesia: { name: 'Indonesien', countries: 'Indonesien, Osttimor' },
    'new-guinea': { name: 'Neuguinea und die Salomonen', countries: 'Papua-Neuguinea, Indonesien (Papua), Salomonen' },
    tonga: { name: 'Vanuatu, Fidschi, Tonga und Kermadec', countries: 'Vanuatu, Neukaledonien (Frankreich), Fidschi, Tonga, Neuseeland (Kermadecinseln)' },
    'new-zealand': { name: 'Neuseeland', countries: 'Neuseeland' },
  },
  arcsNote:
    'Jedes Erdbeben und jeder Vulkan wird dem nächstgelegenen Bogen der gezogenen Linie zugeordnet, wenn er weniger als 400 km davon entfernt ist. Die stärksten Beben stammen aus dem USGS-Katalog ab Magnitude 8 seit 1900; das Cascadia-Beben vom Januar 1700 mit etwa Magnitude 9 liegt vor der Zeit der Messgeräte und fehlt darin.',
  whyHeading: 'Warum rund um den Pazifik Feuer ist',
  why: 'Der Boden des Pazifiks besteht aus mehreren tektonischen Platten, die an tiefen Meeresgräben langsam unter die Nachbarplatten geschoben werden. Beim Abtauchen verhakt sich eine Platte und rutscht dann ruckartig weiter, was Erdbeben auslöst, darunter die stärksten je gemessenen: Chile 1960 (Magnitude 9,5), Alaska 1964 (9,2), Sumatra 2004 (9,1) und Japan 2011 (9,1). In etwa 100 km Tiefe bringt Wasser, das aus der abtauchenden Platte gepresst wird, das Gestein darüber zum Schmelzen, und dieses Magma steigt auf und baut hinter jedem Graben die Vulkanketten auf, etwa die Anden, die Kaskaden, Japan und Indonesien.',
  notAllHeading: 'Nicht alles im Pazifik gehört zum Feuerring',
  notAll:
    'Die Vulkane Hawaiis liegen mitten auf der Pazifischen Platte und werden von einem Hotspot tief im Erdmantel gespeist, nicht von einer Plattengrenze. Island, Italien und der Himalaya liegen an anderen Plattengrenzen. Und die San-Andreas-Verwerfung verläuft zwar am Rand des Pazifiks, doch dort gleiten zwei Platten aneinander vorbei, statt dass eine unter die andere abtaucht, darum gibt es dort Erdbeben, aber keine Vulkane.',
  tsunamiHeading: 'Tsunamis',
  tsunami:
    'Starke Erdbeben an den Gräben können den Meeresboden schlagartig anheben und einen Tsunami auslösen, der in weniger als einem Tag den ganzen Pazifik durchquert; deshalb hat der Pazifik das älteste Tsunami-Warnsystem. Siehe [aktuelle Tsunami-Warnungen](/tsunamis) (auf Englisch).',
};

const fr: RingOfFireMessages = {
  path: '/fr/ceinture-de-feu-du-pacifique',
  metaTitle: 'Ceinture de feu du Pacifique : séismes et volcans actifs',
  description:
    'La ceinture de feu du Pacifique avec les séismes du mois et les volcans en éruption cette semaine, arc par arc, et pourquoi la plupart des séismes ont lieu là.',
  home: 'Accueil',
  crumb: 'Ceinture de feu du Pacifique',
  title: 'La ceinture de feu du Pacifique',
  lede: 'Le fer à cheval de fosses et de volcans qui entoure l’océan Pacifique, où se produisent la plupart des séismes et des éruptions du monde, avec les séismes de ce mois et les volcans en éruption cette semaine.',
  loading: 'Chargement des séismes et des volcans…',
  quakesError: 'Les données sismiques ne sont pas disponibles',
  quakesErrorText: 'Impossible de joindre l’Institut d’études géologiques des États-Unis (USGS). Réessayez dans quelques instants.',
  retry: 'Réessayer',
  onRing: 'Séismes de magnitude 4,5 ou plus ces 30 derniers jours sur la ceinture',
  ofThose: 'Dont de magnitude 6 ou plus',
  volcanoesOnRing: 'Volcans actifs cette semaine sur la ceinture',
  of: (a, b, p) => `${a} sur ${b}${p ? ` (${p})` : ''}`,
  noneThisMonth: 'Aucun ce mois-ci',
  mapHeading: 'Ce mois-ci autour du Pacifique',
  loadingMap: 'Chargement de la carte…',
  mapLabel: (q, v) =>
    `Carte de ${q} séismes de magnitude 4,5 ou plus ces 30 derniers jours et de ${v} volcans actifs cette semaine. Les chiffres ci-dessus la résument.`,
  legendLabel: 'Couleurs de la carte',
  legend: { ring: 'Séisme sur la ceinture de feu', off: 'Séisme ailleurs', volcano: 'Volcan actif cette semaine' },
  mapNote:
    '« Sur la ceinture » signifie ici à moins de 400 km d’une ligne tracée le long des limites de plaques autour du Pacifique : une règle simple pour compter, pas une frontière officielle. Séismes de l’Institut d’études géologiques des États-Unis (USGS), mis à jour toutes les 15 minutes ; volcans du bulletin hebdomadaire d’activité volcanique du Smithsonian et de l’USGS. Voir [tous les séismes récents](/fr/seismes) et les [volcans actifs](/volcanoes) (en anglais).',
  arcsHeading: 'La ceinture, arc par arc',
  arcsIntro:
    'Le tour du Pacifique depuis le sud du Chili : les pays de chaque arc, les volcans à connaître, ce que chaque arc a fait ce mois-ci et son plus fort séisme depuis 1900.',
  tableRegion: 'Tableau des arcs de la ceinture de feu, défile sur le côté',
  cols: {
    arc: 'Arc',
    countries: 'Pays et territoires',
    volcanoes: 'Volcans à connaître',
    quakes: 'Séismes M4,5+, 30 jours',
    active: 'Volcans actifs cette semaine',
    largest: 'Plus fort séisme depuis 1900',
  },
  unavailable: 'Indisponible',
  noneGreat: 'Aucun de magnitude 8 ou plus',
  greatCount: (n) => `${n} de magnitude 8 ou plus`,
  inEnglish: ' (en anglais)',
  arcs: {
    andes: { name: 'Andes (Amérique du Sud)', countries: 'Chili, Argentine, Bolivie, Pérou, Équateur, Colombie' },
    'central-america': { name: 'Amérique centrale et Mexique', countries: 'Panama, Costa Rica, Nicaragua, Honduras, Salvador, Guatemala, Mexique' },
    'north-america': { name: 'Côte ouest des États-Unis et du Canada', countries: 'États-Unis (Californie, Oregon, Washington), Canada' },
    alaska: { name: 'Alaska et îles Aléoutiennes', countries: 'États-Unis (Alaska)' },
    kamchatka: { name: 'Kamtchatka et îles Kouriles', countries: 'Russie' },
    japan: { name: 'Japon, îles Ryūkyū et Taïwan', countries: 'Japon, Taïwan' },
    mariana: { name: 'Îles Izu, Bonin et Mariannes', countries: 'Japon (îles Izu et Bonin), îles Mariannes du Nord et Guam (États-Unis)' },
    philippines: { name: 'Philippines', countries: 'Philippines' },
    indonesia: { name: 'Indonésie', countries: 'Indonésie, Timor oriental' },
    'new-guinea': { name: 'Nouvelle-Guinée et îles Salomon', countries: 'Papouasie-Nouvelle-Guinée, Indonésie (Papouasie), îles Salomon' },
    tonga: { name: 'Vanuatu, Fidji, Tonga et Kermadec', countries: 'Vanuatu, Nouvelle-Calédonie (France), Fidji, Tonga, Nouvelle-Zélande (îles Kermadec)' },
    'new-zealand': { name: 'Nouvelle-Zélande', countries: 'Nouvelle-Zélande' },
  },
  arcsNote:
    'Chaque séisme et chaque volcan est rattaché à l’arc le plus proche de la ligne tracée, s’il se trouve à moins de 400 km. Les plus forts séismes viennent du catalogue de l’USGS, magnitude 8 et plus depuis 1900 ; le séisme de Cascadia de janvier 1700, de magnitude 9 environ, est antérieur aux instruments et n’y figure pas.',
  whyHeading: 'Pourquoi le Pacifique est cerné de feu',
  why: 'Le fond du Pacifique est fait de plusieurs plaques tectoniques qui s’enfoncent lentement sous les plaques voisines, dans des fosses océaniques profondes. En s’enfonçant, la plaque se bloque puis glisse brusquement, ce qui provoque des séismes, dont les plus forts jamais enregistrés : Chili en 1960 (magnitude 9,5), Alaska en 1964 (9,2), Sumatra en 2004 (9,1) et Japon en 2011 (9,1). Vers 100 km de profondeur, l’eau chassée de la plaque qui plonge fait fondre la roche au-dessus, et ce magma remonte pour bâtir les chaînes de volcans en arrière de chaque fosse, comme les Andes, les Cascades, le Japon et l’Indonésie.',
  notAllHeading: 'Tout ce qui est dans le Pacifique n’est pas sur la ceinture',
  notAll:
    'Les volcans d’Hawaï se trouvent au milieu de la plaque Pacifique et sont alimentés par un point chaud au fond du manteau, pas par une limite de plaques. L’Islande, l’Italie et l’Himalaya sont sur d’autres limites de plaques. Et la faille de San Andreas, bien qu’elle longe le bord du Pacifique, est une faille où deux plaques coulissent l’une contre l’autre au lieu que l’une plonge sous l’autre : elle a des séismes, mais pas de volcans.',
  tsunamiHeading: 'Tsunamis',
  tsunami:
    'Les grands séismes dans les fosses peuvent soulever brusquement le fond de la mer et déclencher un tsunami qui traverse tout le Pacifique en moins d’une journée ; c’est pourquoi le Pacifique a le plus ancien système d’alerte aux tsunamis. Voir les [alertes au tsunami en cours](/tsunamis) (en anglais).',
};

export const RING_OF_FIRE_MESSAGES: Record<Locale, RingOfFireMessages> = { en, es, pt, de, fr };
