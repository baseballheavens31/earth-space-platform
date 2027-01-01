/** Latest James Webb Space Telescope images (/webb-images and twins). Release titles and texts stay ESA/Webb's own, in English. */
import type { Locale } from '../locales';
import type { WebbInstrument } from '../../lib/webbView';

export interface WebbImagesMessages {
  path: string;
  home: string;
  crumb: string;
  metaTitle: string;
  description: string;
  title: string;
  lede: string;
  whereHeading: string;
  /** After the big "1,500,000 km": miles (English only), times the Moon's distance, radio delay. */
  far: (miles: string, moons: string, signal: string) => string;
  seconds: (s: string) => string;
  minutes: (n: number) => string;
  atL2: string;
  /** Days in space, days of science; [text](/path) link to the spacecraft tracker. */
  inSpace: (days: string, science: string) => string;
  loading: string;
  unavailable: string;
  errorText: string;
  /** Under the lede in translations: the release texts are in English (empty in English). */
  englishNote: string;
  newest: string;
  released: (date: string) => string;
  fullStory: string;
  recentHeading: string;
  filterLabel: string;
  all: (n: string) => string;
  filtered: (n: number, inst: string) => string;
  instHeading: string;
  instNote: string;
  instruments: Record<WebbInstrument, { full: string; range: string; what: string }>;
  aboutHeading: string;
  about: string;
  seeAlso: string;
  credit: string;
}

const en: WebbImagesMessages = {
  path: '/webb-images',
  home: 'Home',
  crumb: 'Webb images',
  metaTitle: 'Latest James Webb Space Telescope images',
  description:
    'The newest James Webb Space Telescope pictures from ESA/Webb, which instrument took each, and how far Webb is from Earth right now.',
  title: 'Latest pictures from the Webb telescope',
  lede: 'The newest images released from the James Webb Space Telescope, the largest telescope in space, which sees in infrared light from a million miles away.',
  whereHeading: 'Where is Webb now?',
  far: (miles, moons, signal) =>
    `(${miles} miles) from Earth, about ${moons} times as far as the Moon. Its pictures take ${signal} to reach us by radio.`,
  seconds: (s) => `${s} seconds`,
  minutes: (n) => `${n} minutes`,
  atL2: 'Near the Sun–Earth L2 point, about 1.5 million km (930,000 miles) beyond Earth, on the side away from the Sun.',
  inSpace: (days, science) =>
    `In space for ${days} days since its launch on 25 December 2021; taking science pictures since 12 July 2022, ${science} days ago. Distance from NASA JPL Horizons; see every probe on the [spacecraft tracker](/spacecraft).`,
  loading: 'Loading the latest Webb images…',
  unavailable: 'Webb images are unavailable',
  errorText: 'ESA’s Webb image feed did not load. Try again in a few minutes.',
  englishNote: '',
  newest: 'Newest release',
  released: (date) => `Released ${date}`,
  fullStory: 'Full story and image sizes at ESA/Webb',
  recentHeading: 'Recent releases',
  filterLabel: 'Filter by instrument',
  all: (n) => `All (${n})`,
  filtered: (n, inst) => `${n} releases with ${inst}`,
  instHeading: 'What each instrument sees',
  instNote: 'Release titles name the instrument that took the picture. The same object can look very different in each.',
  instruments: {
    NIRCam: {
      full: 'Near-Infrared Camera',
      range: '0.6 to 5 microns',
      what: 'Webb’s main camera: sharp pictures of galaxies, star clusters and the glowing edges of nebulae.',
    },
    MIRI: {
      full: 'Mid-Infrared Instrument',
      range: '5 to 28 microns',
      what: 'Sees warm dust and cool gas, so nebulae look smoky and stars fade; kept colder than any other instrument.',
    },
    NIRSpec: {
      full: 'Near-Infrared Spectrograph',
      range: '0.6 to 5 microns',
      what: 'Splits light into its colours to measure what distant galaxies and planet atmospheres are made of.',
    },
    NIRISS: {
      full: 'Near-Infrared Imager and Slitless Spectrograph',
      range: '0.8 to 5 microns',
      what: 'Studies exoplanet atmospheres and very bright objects; built by the Canadian Space Agency with the guidance sensor.',
    },
  },
  aboutHeading: 'About Webb’s pictures',
  about:
    'Webb launched on 25 December 2021 and orbits the Sun near a point about 1.5 million km (930,000 miles) beyond Earth. Its 6.5 metre gold-coated mirror collects infrared light, which passes through dust that hides newborn stars and arrives stretched from the most distant galaxies. Our eyes cannot see infrared, so each image is given colours: shorter infrared wavelengths are usually shown blue and longer ones red. The spikes on bright stars, usually eight, come from the edges of the 18 hexagonal mirror segments and the struts that hold the small secondary mirror.',
  seeAlso:
    'See where the planets are on the [solar system map](/planetary-positions) and how far light travels in the [light travel time](/light-travel-time) tool.',
  credit:
    'Images and text: ESA/Webb, NASA & CSA, released under Creative Commons Attribution 4.0; individual images also credit their science teams on each page. Descriptions read aloud by screen readers are ESA/Webb’s own image descriptions.',
};

const es: WebbImagesMessages = {
  path: '/es/imagenes-telescopio-james-webb',
  home: 'Inicio',
  crumb: 'Imágenes del Webb',
  metaTitle: 'Imágenes del telescopio James Webb: las últimas publicadas',
  description:
    'Las imágenes más recientes del telescopio espacial James Webb publicadas por ESA/Webb, qué instrumento tomó cada una y a qué distancia de la Tierra está Webb ahora.',
  title: 'Las últimas imágenes del telescopio Webb',
  lede: 'Las imágenes más recientes del telescopio espacial James Webb, el mayor telescopio en el espacio, que observa en luz infrarroja desde 1,5 millones de kilómetros de distancia.',
  whereHeading: '¿Dónde está Webb ahora?',
  far: (_miles, moons, signal) =>
    `de la Tierra, unas ${moons} veces la distancia a la Luna. Sus imágenes tardan ${signal} en llegarnos por radio.`,
  seconds: (s) => `${s} segundos`,
  minutes: (n) => (n === 1 ? '1 minuto' : `${n} minutos`),
  atL2: 'Cerca del punto L2 del sistema Sol-Tierra, a unos 1,5 millones de km más allá de la Tierra, en el lado opuesto al Sol.',
  inSpace: (days, science) =>
    `Lleva ${days} días en el espacio desde su lanzamiento el 25 de diciembre de 2021, y toma imágenes científicas desde el 12 de julio de 2022, hace ${science} días. Distancia: NASA JPL Horizons; mira todas las sondas en el [rastreador de naves espaciales](/spacecraft) (en inglés).`,
  loading: 'Cargando las últimas imágenes del Webb…',
  unavailable: 'Las imágenes del Webb no están disponibles',
  errorText: 'No se pudo cargar el canal de imágenes del Webb de la ESA. Inténtalo de nuevo dentro de unos minutos.',
  englishNote: 'Los títulos, los resúmenes y las descripciones de las imágenes son los de ESA/Webb, en inglés.',
  newest: 'Publicación más reciente',
  released: (date) => `Publicada el ${date}`,
  fullStory: 'Noticia completa e imagen en todos los tamaños en ESA/Webb (en inglés)',
  recentHeading: 'Publicaciones recientes',
  filterLabel: 'Filtrar por instrumento',
  all: (n) => `Todas (${n})`,
  filtered: (n, inst) => (n === 1 ? `1 publicación con ${inst}` : `${n} publicaciones con ${inst}`),
  instHeading: 'Qué ve cada instrumento',
  instNote: 'Los títulos de las publicaciones indican el instrumento que tomó la imagen. El mismo objeto puede verse muy distinto con cada uno.',
  instruments: {
    NIRCam: {
      full: 'cámara de infrarrojo cercano',
      range: 'de 0,6 a 5 micras',
      what: 'La cámara principal del Webb: imágenes nítidas de galaxias, cúmulos de estrellas y los bordes brillantes de las nebulosas.',
    },
    MIRI: {
      full: 'instrumento de infrarrojo medio',
      range: 'de 5 a 28 micras',
      what: 'Ve el polvo templado y el gas frío, así que las nebulosas parecen humo y las estrellas se desvanecen; se mantiene más frío que cualquier otro instrumento.',
    },
    NIRSpec: {
      full: 'espectrógrafo de infrarrojo cercano',
      range: 'de 0,6 a 5 micras',
      what: 'Descompone la luz en sus colores para medir de qué están hechas las galaxias lejanas y las atmósferas de los planetas.',
    },
    NIRISS: {
      full: 'cámara y espectrógrafo sin rendija de infrarrojo cercano',
      range: 'de 0,8 a 5 micras',
      what: 'Estudia las atmósferas de exoplanetas y objetos muy brillantes; lo construyó la Agencia Espacial Canadiense junto con el sensor de guiado.',
    },
  },
  aboutHeading: 'Sobre las imágenes del Webb',
  about:
    'Webb despegó el 25 de diciembre de 2021 y orbita el Sol cerca de un punto situado a unos 1,5 millones de km más allá de la Tierra. Su espejo de 6,5 metros recubierto de oro recoge luz infrarroja, que atraviesa el polvo que oculta las estrellas recién nacidas y llega estirada desde las galaxias más lejanas. Nuestros ojos no ven el infrarrojo, así que a cada imagen se le asignan colores: las longitudes de onda infrarrojas más cortas suelen mostrarse en azul y las más largas en rojo. Los picos de las estrellas brillantes, casi siempre ocho, se deben a los bordes de los 18 segmentos hexagonales del espejo y a los soportes del pequeño espejo secundario.',
  seeAlso:
    'Mira dónde están los planetas en el [mapa del sistema solar](/planetary-positions) y cuánto tarda la luz en viajar con la herramienta de [tiempo de viaje de la luz](/light-travel-time) (en inglés).',
  credit:
    'Imágenes y textos: ESA/Webb, NASA y CSA, publicados bajo licencia Creative Commons Atribución 4.0; cada imagen acredita además a su equipo científico en su página. Las descripciones que leen los lectores de pantalla son las de ESA/Webb.',
};

const pt: WebbImagesMessages = {
  path: '/pt/imagens-telescopio-james-webb',
  home: 'Início',
  crumb: 'Imagens do Webb',
  metaTitle: 'Imagens do telescópio James Webb: as mais recentes',
  description:
    'As imagens mais recentes do telescópio espacial James Webb divulgadas pela ESA/Webb, qual instrumento fez cada uma e a que distância da Terra o Webb está agora.',
  title: 'As últimas imagens do telescópio Webb',
  lede: 'As imagens mais recentes do telescópio espacial James Webb, o maior telescópio no espaço, que observa em luz infravermelha a 1,5 milhão de quilômetros de distância.',
  whereHeading: 'Onde está o Webb agora?',
  far: (_miles, moons, signal) =>
    `da Terra, cerca de ${moons} vezes a distância até a Lua. As imagens levam ${signal} para chegar até nós por rádio.`,
  seconds: (s) => `${s} segundos`,
  minutes: (n) => (n === 1 ? '1 minuto' : `${n} minutos`),
  atL2: 'Perto do ponto L2 do sistema Sol-Terra, a cerca de 1,5 milhão de km além da Terra, no lado oposto ao Sol.',
  inSpace: (days, science) =>
    `No espaço há ${days} dias, desde o lançamento em 25 de dezembro de 2021; faz imagens científicas desde 12 de julho de 2022, há ${science} dias. Distância: NASA JPL Horizons; veja todas as sondas no [rastreador de naves espaciais](/spacecraft) (em inglês).`,
  loading: 'Carregando as últimas imagens do Webb…',
  unavailable: 'As imagens do Webb não estão disponíveis',
  errorText: 'Não foi possível carregar o feed de imagens do Webb da ESA. Tente de novo em alguns minutos.',
  englishNote: 'Os títulos, resumos e descrições das imagens são os da ESA/Webb, em inglês.',
  newest: 'Divulgação mais recente',
  released: (date) => `Divulgada em ${date}`,
  fullStory: 'Matéria completa e imagem em todos os tamanhos na ESA/Webb (em inglês)',
  recentHeading: 'Divulgações recentes',
  filterLabel: 'Filtrar por instrumento',
  all: (n) => `Todas (${n})`,
  filtered: (n, inst) => (n === 1 ? `1 divulgação com ${inst}` : `${n} divulgações com ${inst}`),
  instHeading: 'O que cada instrumento vê',
  instNote: 'Os títulos das divulgações indicam o instrumento que fez a imagem. O mesmo objeto pode parecer muito diferente em cada um.',
  instruments: {
    NIRCam: {
      full: 'câmera de infravermelho próximo',
      range: 'de 0,6 a 5 mícrons',
      what: 'A câmera principal do Webb: imagens nítidas de galáxias, aglomerados de estrelas e das bordas brilhantes das nebulosas.',
    },
    MIRI: {
      full: 'instrumento de infravermelho médio',
      range: 'de 5 a 28 mícrons',
      what: 'Vê a poeira morna e o gás frio, então as nebulosas parecem fumaça e as estrelas somem; é mantido mais frio que qualquer outro instrumento.',
    },
    NIRSpec: {
      full: 'espectrógrafo de infravermelho próximo',
      range: 'de 0,6 a 5 mícrons',
      what: 'Decompõe a luz em suas cores para medir do que são feitas as galáxias distantes e as atmosferas de planetas.',
    },
    NIRISS: {
      full: 'câmera e espectrógrafo sem fenda de infravermelho próximo',
      range: 'de 0,8 a 5 mícrons',
      what: 'Estuda atmosferas de exoplanetas e objetos muito brilhantes; foi construído pela Agência Espacial Canadense junto com o sensor de orientação.',
    },
  },
  aboutHeading: 'Sobre as imagens do Webb',
  about:
    'O Webb foi lançado em 25 de dezembro de 2021 e orbita o Sol perto de um ponto a cerca de 1,5 milhão de km além da Terra. Seu espelho de 6,5 metros revestido de ouro capta luz infravermelha, que atravessa a poeira que esconde estrelas recém-nascidas e chega esticada das galáxias mais distantes. Nossos olhos não veem o infravermelho, então cada imagem recebe cores: os comprimentos de onda infravermelhos mais curtos costumam aparecer em azul e os mais longos em vermelho. As pontas nas estrelas brilhantes, em geral oito, vêm das bordas dos 18 segmentos hexagonais do espelho e das hastes que sustentam o pequeno espelho secundário.',
  seeAlso:
    'Veja onde estão os planetas no [mapa do sistema solar](/planetary-positions) e quanto tempo a luz leva para viajar na ferramenta de [tempo de viagem da luz](/light-travel-time) (em inglês).',
  credit:
    'Imagens e textos: ESA/Webb, NASA e CSA, publicados sob a licença Creative Commons Atribuição 4.0; cada imagem também credita sua equipe científica na própria página. As descrições lidas pelos leitores de tela são as da ESA/Webb.',
};

const de: WebbImagesMessages = {
  path: '/de/james-webb-bilder',
  home: 'Startseite',
  crumb: 'Webb-Bilder',
  metaTitle: 'James-Webb-Teleskop: die neuesten Bilder',
  description:
    'Die neuesten Bilder des James-Webb-Weltraumteleskops von ESA/Webb, welches Instrument sie aufgenommen hat und wie weit Webb gerade von der Erde entfernt ist.',
  title: 'Die neuesten Bilder des Webb-Teleskops',
  lede: 'Die neuesten Aufnahmen des James-Webb-Weltraumteleskops, des größten Teleskops im All, das aus 1,5 Millionen Kilometern Entfernung im Infrarotlicht beobachtet.',
  whereHeading: 'Wo ist Webb gerade?',
  far: (_miles, moons, signal) =>
    `von der Erde entfernt, etwa ${moons}-mal so weit wie der Mond. Seine Bilder brauchen per Funk ${signal} bis zu uns.`,
  seconds: (s) => `${s} Sekunden`,
  minutes: (n) => (n === 1 ? '1 Minute' : `${n} Minuten`),
  atL2: 'In der Nähe des Lagrange-Punkts L2 von Sonne und Erde, etwa 1,5 Millionen km jenseits der Erde auf der sonnenabgewandten Seite.',
  inSpace: (days, science) =>
    `Seit ${days} Tagen im All (Start am 25. Dezember 2021); wissenschaftliche Bilder seit dem 12. Juli 2022, also seit ${science} Tagen. Entfernung laut NASA JPL Horizons; alle Sonden im [Raumsonden-Tracker](/spacecraft) (auf Englisch).`,
  loading: 'Die neuesten Webb-Bilder werden geladen…',
  unavailable: 'Die Webb-Bilder sind nicht verfügbar',
  errorText: 'Der Bild-Feed von ESA/Webb hat nicht geladen. Versuchen Sie es in ein paar Minuten erneut.',
  englishNote: 'Titel, Zusammenfassungen und Bildbeschreibungen stammen von ESA/Webb und sind auf Englisch.',
  newest: 'Neueste Veröffentlichung',
  released: (date) => `Veröffentlicht am ${date}`,
  fullStory: 'Ganzer Artikel und alle Bildgrößen bei ESA/Webb (auf Englisch)',
  recentHeading: 'Neuere Veröffentlichungen',
  filterLabel: 'Nach Instrument filtern',
  all: (n) => `Alle (${n})`,
  filtered: (n, inst) => (n === 1 ? `1 Veröffentlichung mit ${inst}` : `${n} Veröffentlichungen mit ${inst}`),
  instHeading: 'Was jedes Instrument sieht',
  instNote: 'Der Titel einer Veröffentlichung nennt das Instrument, das das Bild aufgenommen hat. Dasselbe Objekt kann in jedem ganz anders aussehen.',
  instruments: {
    NIRCam: {
      full: 'Nahinfrarotkamera',
      range: '0,6 bis 5 Mikrometer',
      what: 'Die Hauptkamera von Webb: scharfe Bilder von Galaxien, Sternhaufen und den leuchtenden Rändern von Nebeln.',
    },
    MIRI: {
      full: 'Instrument für das mittlere Infrarot',
      range: '5 bis 28 Mikrometer',
      what: 'Sieht warmen Staub und kühles Gas, sodass Nebel rauchig wirken und Sterne verblassen; wird kälter gehalten als jedes andere Instrument.',
    },
    NIRSpec: {
      full: 'Nahinfrarot-Spektrograph',
      range: '0,6 bis 5 Mikrometer',
      what: 'Zerlegt das Licht in seine Farben und misst so, woraus ferne Galaxien und Planetenatmosphären bestehen.',
    },
    NIRISS: {
      full: 'Nahinfrarot-Kamera und spaltloser Spektrograph',
      range: '0,8 bis 5 Mikrometer',
      what: 'Untersucht Atmosphären von Exoplaneten und sehr helle Objekte; von der Kanadischen Weltraumagentur zusammen mit dem Leitsensor gebaut.',
    },
  },
  aboutHeading: 'Über die Bilder von Webb',
  about:
    'Webb startete am 25. Dezember 2021 und umkreist die Sonne nahe einem Punkt etwa 1,5 Millionen km jenseits der Erde. Sein 6,5 Meter großer, vergoldeter Spiegel sammelt Infrarotlicht, das durch den Staub dringt, der neugeborene Sterne verbirgt, und das von den fernsten Galaxien gedehnt bei uns ankommt. Unsere Augen sehen kein Infrarot, deshalb bekommt jedes Bild Farben zugewiesen: kürzere Infrarotwellenlängen meist Blau, längere Rot. Die Strahlen an hellen Sternen, meist acht, entstehen an den Kanten der 18 sechseckigen Spiegelsegmente und an den Streben, die den kleinen Sekundärspiegel halten.',
  seeAlso:
    'Wo die Planeten gerade stehen, zeigt die [Karte des Sonnensystems](/planetary-positions), wie lange Licht unterwegs ist, das Werkzeug [Lichtlaufzeit](/light-travel-time) (auf Englisch).',
  credit:
    'Bilder und Texte: ESA/Webb, NASA und CSA, veröffentlicht unter Creative Commons Namensnennung 4.0; jedes Bild nennt auf seiner Seite zusätzlich sein Wissenschaftsteam. Die Beschreibungen, die Bildschirmleser vorlesen, stammen von ESA/Webb.',
};

const fr: WebbImagesMessages = {
  path: '/fr/images-telescope-james-webb',
  home: 'Accueil',
  crumb: 'Images de Webb',
  metaTitle: 'Images du télescope James Webb : les plus récentes',
  description:
    'Les dernières images du télescope spatial James Webb publiées par ESA/Webb, l’instrument qui a pris chacune et la distance actuelle de Webb à la Terre.',
  title: 'Les dernières images du télescope Webb',
  lede: 'Les images les plus récentes du télescope spatial James Webb, le plus grand télescope dans l’espace, qui observe en lumière infrarouge à 1,5 million de kilomètres de nous.',
  whereHeading: 'Où est Webb en ce moment ?',
  far: (_miles, moons, signal) =>
    `de la Terre, environ ${moons} fois la distance de la Lune. Ses images mettent ${signal} à nous parvenir par radio.`,
  seconds: (s) => `${s} secondes`,
  minutes: (n) => (n <= 1 ? `${n} minute` : `${n} minutes`),
  atL2: 'Près du point L2 du système Soleil-Terre, à environ 1,5 million de km au-delà de la Terre, du côté opposé au Soleil.',
  inSpace: (days, science) =>
    `Dans l’espace depuis ${days} jours, depuis son lancement le 25 décembre 2021 ; prend des images scientifiques depuis le 12 juillet 2022, il y a ${science} jours. Distance : NASA JPL Horizons ; toutes les sondes sur le [suivi des engins spatiaux](/spacecraft) (en anglais).`,
  loading: 'Chargement des dernières images de Webb…',
  unavailable: 'Les images de Webb ne sont pas disponibles',
  errorText: 'Le flux d’images de Webb de l’ESA ne s’est pas chargé. Réessayez dans quelques minutes.',
  englishNote: 'Les titres, résumés et descriptions des images sont ceux d’ESA/Webb, en anglais.',
  newest: 'Dernière publication',
  released: (date) => `Publiée le ${date}`,
  fullStory: 'Article complet et image en toutes tailles sur ESA/Webb (en anglais)',
  recentHeading: 'Publications récentes',
  filterLabel: 'Filtrer par instrument',
  all: (n) => `Toutes (${n})`,
  filtered: (n, inst) => (n <= 1 ? `${n} publication avec ${inst}` : `${n} publications avec ${inst}`),
  instHeading: 'Ce que voit chaque instrument',
  instNote: 'Le titre de chaque publication indique l’instrument qui a pris l’image. Le même objet peut avoir un aspect très différent selon l’instrument.',
  instruments: {
    NIRCam: {
      full: 'caméra proche infrarouge',
      range: '0,6 à 5 microns',
      what: 'La caméra principale de Webb : des images nettes de galaxies, d’amas d’étoiles et des bords lumineux des nébuleuses.',
    },
    MIRI: {
      full: 'instrument infrarouge moyen',
      range: '5 à 28 microns',
      what: 'Voit la poussière tiède et le gaz froid : les nébuleuses semblent enfumées et les étoiles s’effacent ; c’est l’instrument maintenu le plus froid.',
    },
    NIRSpec: {
      full: 'spectrographe proche infrarouge',
      range: '0,6 à 5 microns',
      what: 'Décompose la lumière en ses couleurs pour mesurer de quoi sont faites les galaxies lointaines et les atmosphères des planètes.',
    },
    NIRISS: {
      full: 'imageur et spectrographe sans fente proche infrarouge',
      range: '0,8 à 5 microns',
      what: 'Étudie les atmosphères d’exoplanètes et les objets très lumineux ; construit par l’Agence spatiale canadienne avec le capteur de guidage.',
    },
  },
  aboutHeading: 'À propos des images de Webb',
  about:
    'Webb a été lancé le 25 décembre 2021 et tourne autour du Soleil près d’un point situé à environ 1,5 million de km au-delà de la Terre. Son miroir de 6,5 mètres recouvert d’or recueille la lumière infrarouge, qui traverse la poussière cachant les étoiles naissantes et nous arrive étirée depuis les galaxies les plus lointaines. Nos yeux ne voient pas l’infrarouge : chaque image reçoit donc des couleurs, en général le bleu pour les longueurs d’onde infrarouges les plus courtes et le rouge pour les plus longues. Les aigrettes des étoiles brillantes, le plus souvent huit, viennent des bords des 18 segments hexagonaux du miroir et des bras qui tiennent le petit miroir secondaire.',
  seeAlso:
    'Voyez où sont les planètes sur la [carte du système solaire](/planetary-positions) et le temps que met la lumière avec l’outil [temps de trajet de la lumière](/light-travel-time) (en anglais).',
  credit:
    'Images et textes : ESA/Webb, NASA et ASC, publiés sous licence Creative Commons Attribution 4.0 ; chaque image crédite aussi son équipe scientifique sur sa page. Les descriptions lues par les lecteurs d’écran sont celles d’ESA/Webb.',
};

export const WEBB_IMAGES_MESSAGES: Record<Locale, WebbImagesMessages> = { en, es, pt, de, fr };
