/** 500 rule and NPF rule calculator (/astrophotography-calculator and twins). */
import type { Locale } from '../locales';
import type { SENSORS } from '../../lib/batch5';
import type { TARGETS } from '../../lib/starTrails';

type SensorId = (typeof SENSORS)[number]['id'];
type TargetId = (typeof TARGETS)[number]['id'];

export interface AstroPhotoMessages {
  path: string;
  home: string;
  /** The stargazing forecast crumb (English site only). */
  crumbParent: string | null;
  crumb: string;
  metaTitle: string;
  description: string;
  title: string;
  lede: string;
  /** [option label, short name used in a sentence] */
  sensors: Record<SensorId, [string, string]>;
  targets: Record<TargetId, string>;
  sensorLabel: string;
  focalLabel: string;
  apertureLabel: string;
  mpLabel: string;
  aimLabel: string;
  ownDec: string;
  decLabel: string;
  decHint: string;
  npfHeading: string;
  npfNote: (pitch: string, px: string) => string;
  r500Heading: string;
  r500Note: (eqFocal: string, px: string, trails: boolean) => string;
  lensHeading: string;
  lensIntro: (fNum: string, sensor: string, mp: string, dec: string) => string;
  lensCaption: string;
  cols: { lens: string; npf: string; r500: string; drift: string };
  useLens: (mm: string) => string;
  whichHeading: string;
  /** Paragraphs; "[text](/path)" becomes a link. */
  which: string[];
  formulas: string;
}

const en: AstroPhotoMessages = {
  path: '/astrophotography-calculator',
  home: 'Home',
  crumbParent: 'Stargazing',
  crumb: 'Astrophotography calculator',
  metaTitle: '500 rule and NPF rule calculator for star photos',
  description:
    'The longest exposure for sharp stars without a tracker, from your sensor, lens and aperture, by the 500 rule and the more accurate NPF rule.',
  title: '500 rule and NPF rule calculator',
  lede: 'The longest exposure you can use for sharp stars without a tracking mount, from your camera, lens and aperture, by the quick 500 rule and the more accurate NPF rule.',
  sensors: {
    ff: ['Full frame (36 × 24 mm)', 'Full frame'],
    'apsc-nikon': ['APS-C, Nikon, Sony, Fujifilm (crop 1.5)', 'APS-C, Nikon, Sony, Fujifilm'],
    'apsc-canon': ['APS-C, Canon (crop 1.6)', 'APS-C, Canon'],
    mft: ['Micro Four Thirds (crop 2)', 'Micro Four Thirds'],
    phone: ['Phone main camera (about crop 6)', 'Phone main camera'],
  },
  targets: {
    eq: 'Celestial equator, Orion’s belt (0°)',
    mw: 'Milky Way core, Sagittarius (−29°)',
    cross: 'Southern Cross (−60°)',
    pleiades: 'Pleiades (+24°)',
    m31: 'Andromeda Galaxy (+41°)',
    dipper: 'Big Dipper (+55°)',
    polaris: 'Pole star, for star trails (+89°)',
  },
  sensorLabel: 'Camera sensor',
  focalLabel: 'Focal length (mm)',
  apertureLabel: 'Aperture (f-number)',
  mpLabel: 'Megapixels',
  aimLabel: 'Aiming at',
  ownDec: 'Your own declination',
  decLabel: 'Declination (°)',
  decHint:
    'Stars near the celestial equator (declination 0°) move fastest, so 0° gives the safest time; stars near the poles barely move. Pick a target or type its declination.',
  npfHeading: 'NPF rule (sharp at full size)',
  npfNote: (p, px) => `Pixel pitch about ${p} µm. Stars move about ${px} pixels, little enough to stay round at full size.`,
  r500Heading: '500 rule (fine for small prints and phones)',
  r500Note: (f, px, trails) => `Equivalent focal length ${f} mm. Stars move about ${px} pixels${trails ? ': short lines when you zoom in' : ''}.`,
  lensHeading: 'Every lens on this camera',
  lensIntro: (n, s, mp, d) =>
    `Longest exposures at f/${n} for ${s}, ${mp} megapixels, aiming at declination ${d}°. The last column shows why the 500 rule trails: it lets stars drift the same number of pixels whatever the lens.`,
  lensCaption: 'Longest exposure by focal length',
  cols: { lens: 'Lens', npf: 'NPF rule', r500: '500 rule', drift: 'Drift at 500 rule' },
  useLens: (mm) => `Use ${mm} mm`,
  whichHeading: 'Which rule to trust',
  which: [
    'Earth turns, so stars drift across your frame and smear into short lines if the shutter stays open too long. The 500 rule dates from film and ignores how small modern pixels are, so on a high-resolution camera it gives trails you can see when you zoom in. The NPF rule, devised by Frédéric Michaud of the Société Astronomique de France, includes pixel size and aperture and is the better guide for sharp stars.',
    'Start at the NPF time with the lens wide open and ISO 1600 to 6400, focus on a bright star using live view, and use a two-second timer so pressing the button doesn’t shake the camera. For a dark sky and the Milky Way, check the [stargazing forecast](/stargazing-forecast) and [moon calendar](/moon-calendar).',
    'Need longer than the table allows? Stack many short frames in free software, or use a star tracker, which turns the camera with the sky and allows minutes per frame. For star trails, do the opposite: aim at the pole star and take frames back to back for an hour or more.',
  ],
  formulas:
    'Formulas: 500 ÷ (focal length × crop factor); simplified NPF (35 × N + 30 × p) ÷ f, divided by cos(declination). Drift: the sky turns 15.04″ a second (times cos declination), and each pixel covers 206.3 × p ÷ f arcseconds. Pixel size assumes a 3:2 sensor. Both rules are guides; test on your own camera.',
};

const es: AstroPhotoMessages = {
  path: '/es/regla-500-astrofotografia',
  home: 'Inicio',
  crumbParent: null,
  crumb: 'Regla de los 500',
  metaTitle: 'Regla de los 500 y regla NPF: calculadora de astrofotografía',
  description:
    'El tiempo de exposición máximo para fotografiar estrellas nítidas sin montura de seguimiento, según tu sensor, objetivo y diafragma: regla de los 500 y regla NPF.',
  title: 'Calculadora de la regla de los 500 y la regla NPF',
  lede: 'La exposición más larga que puedes usar para que las estrellas salgan nítidas sin montura de seguimiento, según tu cámara, tu objetivo y el diafragma: con la rápida regla de los 500 y con la regla NPF, más precisa.',
  sensors: {
    ff: ['Formato completo (36 × 24 mm)', 'formato completo'],
    'apsc-nikon': ['APS-C: Nikon, Sony, Fujifilm (factor 1,5)', 'APS-C (Nikon, Sony, Fujifilm)'],
    'apsc-canon': ['APS-C: Canon (factor 1,6)', 'APS-C (Canon)'],
    mft: ['Micro Cuatro Tercios (factor 2)', 'Micro Cuatro Tercios'],
    phone: ['Cámara principal del teléfono (factor de unos 6)', 'la cámara principal de un teléfono'],
  },
  targets: {
    eq: 'Ecuador celeste, cinturón de Orión (0°)',
    mw: 'Centro de la Vía Láctea, Sagitario (−29°)',
    cross: 'Cruz del Sur (−60°)',
    pleiades: 'Pléyades (+24°)',
    m31: 'Galaxia de Andrómeda (+41°)',
    dipper: 'El Carro, Osa Mayor (+55°)',
    polaris: 'Estrella Polar, para trazos circumpolares (+89°)',
  },
  sensorLabel: 'Sensor de la cámara',
  focalLabel: 'Distancia focal (mm)',
  apertureLabel: 'Diafragma (número f)',
  mpLabel: 'Megapíxeles',
  aimLabel: 'Apuntando a',
  ownDec: 'Tu propia declinación',
  decLabel: 'Declinación (°)',
  decHint:
    'Las estrellas cerca del ecuador celeste (declinación 0°) son las que más rápido se mueven, así que 0° da el tiempo más seguro; las cercanas a los polos apenas se mueven. Elige un objetivo o escribe su declinación.',
  npfHeading: 'Regla NPF (nítidas a tamaño completo)',
  npfNote: (p, px) =>
    `Tamaño de píxel de unos ${p} µm. Las estrellas se desplazan unos ${px} píxeles, poco como para que sigan redondas a tamaño completo.`,
  r500Heading: 'Regla de los 500 (vale para copias pequeñas y pantallas de teléfono)',
  r500Note: (f, px, trails) =>
    `Focal equivalente: ${f} mm. Las estrellas se desplazan unos ${px} píxeles${trails ? ': al ampliar se ven como rayitas' : ''}.`,
  lensHeading: 'Todos los objetivos en esta cámara',
  lensIntro: (n, s, mp, d) =>
    `Exposiciones máximas a f/${n} con ${s}, ${mp} megapíxeles, apuntando a declinación ${d}°. La última columna muestra por qué la regla de los 500 deja trazos: permite que las estrellas se desplacen el mismo número de píxeles sea cual sea el objetivo.`,
  lensCaption: 'Exposición máxima según la distancia focal',
  cols: { lens: 'Objetivo', npf: 'Regla NPF', r500: 'Regla de los 500', drift: 'Desplazamiento con la regla de los 500' },
  useLens: (mm) => `Usar ${mm} mm`,
  whichHeading: '¿En qué regla confiar?',
  which: [
    'La Tierra gira, así que las estrellas se desplazan por el encuadre y se convierten en rayitas si el obturador queda abierto demasiado tiempo. La regla de los 500 viene de la época del carrete e ignora lo pequeños que son los píxeles actuales, de modo que en una cámara de alta resolución deja trazos que se ven al ampliar. La regla NPF, ideada por Frédéric Michaud, de la Société Astronomique de France, tiene en cuenta el tamaño del píxel y el diafragma, y es mejor guía para conseguir estrellas puntuales.',
    'Empieza con el tiempo NPF, el diafragma totalmente abierto e ISO de 1600 a 6400; enfoca una estrella brillante con la pantalla en vivo y usa el temporizador de dos segundos para no mover la cámara al pulsar el disparador. Para buscar cielo oscuro y la Vía Láctea, mira el [calendario lunar](/es/calendario-lunar) y la [previsión para observar el cielo (en inglés)](/stargazing-forecast).',
    '¿Necesitas más tiempo del que permite la tabla? Apila muchas tomas cortas con un programa gratuito o usa una montura de seguimiento (star tracker), que gira la cámara con el cielo y permite minutos por toma. Para los trazos circumpolares, haz lo contrario: apunta a la Estrella Polar y encadena tomas durante una hora o más.',
  ],
  formulas:
    'Fórmulas: 500 ÷ (distancia focal × factor de recorte); NPF simplificada (35 × N + 30 × p) ÷ f, dividida por cos(declinación). Desplazamiento: el cielo gira 15,04″ por segundo (por cos de la declinación) y cada píxel abarca 206,3 × p ÷ f segundos de arco. El tamaño de píxel supone un sensor 3:2. Las dos reglas son orientativas; haz pruebas con tu cámara.',
};

const pt: AstroPhotoMessages = {
  path: '/pt/regra-dos-500-astrofotografia',
  home: 'Início',
  crumbParent: null,
  crumb: 'Regra dos 500',
  metaTitle: 'Regra dos 500 e regra NPF: calculadora de astrofotografia',
  description:
    'O tempo de exposição máximo para fotografar estrelas nítidas sem montagem equatorial, pelo sensor, lente e abertura: regra dos 500 e a regra NPF, mais precisa.',
  title: 'Calculadora da regra dos 500 e da regra NPF',
  lede: 'A exposição mais longa que você pode usar para ter estrelas nítidas sem montagem equatorial, a partir da câmera, da lente e da abertura: pela rápida regra dos 500 e pela regra NPF, mais precisa.',
  sensors: {
    ff: ['Sensor full frame (36 × 24 mm)', 'full frame'],
    'apsc-nikon': ['APS-C: Nikon, Sony, Fujifilm (fator 1,5)', 'APS-C (Nikon, Sony, Fujifilm)'],
    'apsc-canon': ['APS-C: Canon (fator 1,6)', 'APS-C (Canon)'],
    mft: ['Micro Quatro Terços (fator 2)', 'Micro Quatro Terços'],
    phone: ['Câmera principal do celular (fator de cerca de 6)', 'a câmera principal de um celular'],
  },
  targets: {
    eq: 'Equador celeste, Três Marias (0°)',
    mw: 'Centro da Via Láctea, Sagitário (−29°)',
    cross: 'Cruzeiro do Sul (−60°)',
    pleiades: 'Plêiades (+24°)',
    m31: 'Galáxia de Andrômeda (+41°)',
    dipper: 'Ursa Maior (+55°)',
    polaris: 'Estrela Polar, para rastros de estrelas (+89°)',
  },
  sensorLabel: 'Sensor da câmera',
  focalLabel: 'Distância focal (mm)',
  apertureLabel: 'Abertura (número f)',
  mpLabel: 'Megapixels',
  aimLabel: 'Apontando para',
  ownDec: 'Sua própria declinação',
  decLabel: 'Declinação (°)',
  decHint:
    'As estrelas perto do equador celeste (declinação 0°) são as que se movem mais rápido, então 0° dá o tempo mais seguro; as estrelas perto dos polos quase não se movem. Escolha um alvo ou digite a declinação.',
  npfHeading: 'Regra NPF (nítidas no tamanho original)',
  npfNote: (p, px) =>
    `Tamanho do pixel de cerca de ${p} µm. As estrelas andam cerca de ${px} pixels, pouco o bastante para continuarem redondas no tamanho original.`,
  r500Heading: 'Regra dos 500 (serve para fotos pequenas e telas de celular)',
  r500Note: (f, px, trails) =>
    `Distância focal equivalente: ${f} mm. As estrelas andam cerca de ${px} pixels${trails ? ': viram risquinhos quando você amplia' : ''}.`,
  lensHeading: 'Todas as lentes nesta câmera',
  lensIntro: (n, s, mp, d) =>
    `Exposições máximas em f/${n} com ${s}, ${mp} megapixels, apontando para a declinação ${d}°. A última coluna mostra por que a regra dos 500 deixa rastros: ela deixa as estrelas andarem o mesmo número de pixels, qualquer que seja a lente.`,
  lensCaption: 'Exposição máxima por distância focal',
  cols: { lens: 'Lente', npf: 'Regra NPF', r500: 'Regra dos 500', drift: 'Deslocamento na regra dos 500' },
  useLens: (mm) => `Usar ${mm} mm`,
  whichHeading: 'Em qual regra confiar',
  which: [
    'A Terra gira, então as estrelas andam pelo quadro e viram risquinhos se o obturador fica aberto tempo demais. A regra dos 500 vem da época do filme e ignora como os pixels atuais são pequenos, por isso numa câmera de alta resolução ela deixa rastros visíveis quando você amplia. A regra NPF, criada por Frédéric Michaud, da Société Astronomique de France, leva em conta o tamanho do pixel e a abertura e é o melhor guia para estrelas nítidas.',
    'Comece com o tempo NPF, a lente totalmente aberta e ISO de 1600 a 6400; foque numa estrela brilhante usando o live view e use o temporizador de dois segundos para não tremer a câmera ao apertar o botão. Para céu escuro e a Via Láctea, veja o [calendário lunar](/pt/calendario-lunar) e a [previsão para observar o céu (em inglês)](/stargazing-forecast).',
    'Precisa de mais tempo do que a tabela permite? Empilhe muitas fotos curtas num programa gratuito ou use um rastreador de estrelas (star tracker), que gira a câmera junto com o céu e permite minutos por foto. Para rastros de estrelas, faça o contrário: aponte para o polo celeste e tire fotos seguidas por uma hora ou mais.',
  ],
  formulas:
    'Fórmulas: 500 ÷ (distância focal × fator de corte); NPF simplificada (35 × N + 30 × p) ÷ f, dividida por cos(declinação). Deslocamento: o céu gira 15,04″ por segundo (vezes o cosseno da declinação), e cada pixel cobre 206,3 × p ÷ f segundos de arco. O tamanho do pixel supõe um sensor 3:2. As duas regras são orientações; teste na sua câmera.',
};

const de: AstroPhotoMessages = {
  path: '/de/500er-regel-astrofotografie',
  home: 'Startseite',
  crumbParent: null,
  crumb: '500er-Regel',
  metaTitle: '500er-Regel und NPF-Regel: Rechner für Astrofotografie',
  description:
    'Die längste Belichtungszeit für punktförmige Sterne ohne Nachführung, aus Sensor, Objektiv und Blende: nach der 500er-Regel und der genaueren NPF-Regel.',
  title: 'Rechner für die 500er-Regel und die NPF-Regel',
  lede: 'Die längste Belichtungszeit für punktförmige Sterne ohne Nachführung, aus Ihrer Kamera, Ihrem Objektiv und der Blende: nach der schnellen 500er-Regel und der genaueren NPF-Regel.',
  sensors: {
    ff: ['Vollformat (36 × 24 mm)', 'Vollformat'],
    'apsc-nikon': ['APS-C: Nikon, Sony, Fujifilm (Crop 1,5)', 'APS-C (Nikon, Sony, Fujifilm)'],
    'apsc-canon': ['APS-C: Canon (Crop 1,6)', 'APS-C (Canon)'],
    mft: ['Micro Four Thirds (Cropfaktor 2)', 'Micro Four Thirds'],
    phone: ['Hauptkamera eines Smartphones (Crop etwa 6)', 'die Hauptkamera eines Smartphones'],
  },
  targets: {
    eq: 'Himmelsäquator, Oriongürtel (0°)',
    mw: 'Zentrum der Milchstraße, Schütze (−29°)',
    cross: 'Kreuz des Südens (−60°)',
    pleiades: 'Plejaden (+24°)',
    m31: 'Andromedagalaxie (+41°)',
    dipper: 'Großer Wagen (+55°)',
    polaris: 'Polarstern, für Strichspuren (+89°)',
  },
  sensorLabel: 'Kamerasensor',
  focalLabel: 'Brennweite (mm)',
  apertureLabel: 'Blende (Blendenzahl)',
  mpLabel: 'Megapixel',
  aimLabel: 'Ziel',
  ownDec: 'Eigene Deklination',
  decLabel: 'Deklination (°)',
  decHint:
    'Sterne nahe dem Himmelsäquator (Deklination 0°) bewegen sich am schnellsten, 0° ergibt also die sicherste Zeit; Sterne nahe den Polen bewegen sich kaum. Wählen Sie ein Ziel oder geben Sie seine Deklination ein.',
  npfHeading: 'NPF-Regel (scharf in voller Größe)',
  npfNote: (p, px) =>
    `Pixelgröße etwa ${p} µm. Die Sterne wandern etwa ${px} Pixel, wenig genug, um in voller Größe rund zu bleiben.`,
  r500Heading: '500er-Regel (reicht für kleine Abzüge und Handybildschirme)',
  r500Note: (f, px, trails) =>
    `Kleinbild-äquivalente Brennweite ${f} mm. Die Sterne wandern etwa ${px} Pixel${trails ? ': beim Hineinzoomen kurze Striche' : ''}.`,
  lensHeading: 'Alle Objektive an dieser Kamera',
  lensIntro: (n, s, mp, d) =>
    `Längste Belichtungszeiten bei f/${n} für ${s}, ${mp} Megapixel, Ziel bei Deklination ${d}°. Die letzte Spalte zeigt, warum die 500er-Regel Striche liefert: Sie lässt die Sterne bei jedem Objektiv gleich viele Pixel wandern.`,
  lensCaption: 'Längste Belichtungszeit nach Brennweite',
  cols: { lens: 'Objektiv', npf: 'NPF-Regel', r500: '500er-Regel', drift: 'Wanderung bei der 500er-Regel' },
  useLens: (mm) => `${mm} mm verwenden`,
  whichHeading: 'Welcher Regel Sie trauen können',
  which: [
    'Die Erde dreht sich, deshalb wandern die Sterne durchs Bild und werden zu kurzen Strichen, wenn der Verschluss zu lange offen bleibt. Die 500er-Regel stammt aus der Zeit des Films und berücksichtigt nicht, wie klein heutige Pixel sind; an einer hochauflösenden Kamera ergibt sie Striche, die man beim Hineinzoomen sieht. Die NPF-Regel von Frédéric Michaud (Société Astronomique de France) bezieht Pixelgröße und Blende ein und ist der bessere Anhaltspunkt für punktförmige Sterne.',
    'Beginnen Sie mit der NPF-Zeit bei offener Blende und ISO 1600 bis 6400, stellen Sie mit Live-View auf einen hellen Stern scharf und nutzen Sie den Zwei-Sekunden-Selbstauslöser, damit der Druck auf den Auslöser die Kamera nicht wackeln lässt. Für einen dunklen Himmel und die Milchstraße sehen Sie im [Mondkalender](/de/mondkalender) und in der [Vorhersage für die Himmelsbeobachtung (auf Englisch)](/stargazing-forecast) nach.',
    'Sie brauchen länger, als die Tabelle erlaubt? Stacken Sie viele kurze Aufnahmen mit kostenloser Software oder nutzen Sie eine Reisemontierung (Star Tracker), die die Kamera mit dem Himmel dreht und Minuten pro Aufnahme erlaubt. Für Strichspuren machen Sie es umgekehrt: Richten Sie die Kamera auf den Polarstern und nehmen Sie eine Stunde oder länger Bild für Bild auf.',
  ],
  formulas:
    'Formeln: 500 ÷ (Brennweite × Cropfaktor); vereinfachte NPF-Regel (35 × N + 30 × p) ÷ f, geteilt durch cos(Deklination). Wanderung: Der Himmel dreht sich um 15,04″ pro Sekunde (mal cos Deklination), und jedes Pixel deckt 206,3 × p ÷ f Bogensekunden ab. Die Pixelgröße setzt einen 3:2-Sensor voraus. Beide Regeln sind Richtwerte; testen Sie mit Ihrer eigenen Kamera.',
};

const fr: AstroPhotoMessages = {
  path: '/fr/regle-des-500-astrophoto',
  home: 'Accueil',
  crumbParent: null,
  crumb: 'Règle des 500',
  metaTitle: 'Règle des 500 et règle NPF : calculateur d’astrophoto',
  description:
    'Le temps de pose maximal pour des étoiles nettes sans suivi motorisé, selon votre capteur, votre objectif et l’ouverture : règle des 500 et règle NPF, plus précise.',
  title: 'Calculateur de la règle des 500 et de la règle NPF',
  lede: 'Le temps de pose le plus long possible pour des étoiles nettes sans monture motorisée, selon votre boîtier, votre objectif et l’ouverture : par la règle des 500, rapide, et par la règle NPF, plus précise.',
  sensors: {
    ff: ['Plein format (24 × 36 mm)', 'un plein format'],
    'apsc-nikon': ['APS-C : Nikon, Sony, Fujifilm (facteur 1,5)', 'un APS-C (Nikon, Sony, Fujifilm)'],
    'apsc-canon': ['APS-C : Canon (facteur 1,6)', 'un APS-C (Canon)'],
    mft: ['Micro 4/3 (facteur 2)', 'un Micro 4/3'],
    phone: ['Capteur principal d’un smartphone (facteur 6 environ)', 'le capteur principal d’un smartphone'],
  },
  targets: {
    eq: 'Équateur céleste, baudrier d’Orion (0°)',
    mw: 'Centre de la Voie lactée, Sagittaire (−29°)',
    cross: 'Croix du Sud (−60°)',
    pleiades: 'Pléiades (+24°)',
    m31: 'Galaxie d’Andromède (+41°)',
    dipper: 'Grande Ourse (+55°)',
    polaris: 'Étoile polaire, pour les filés d’étoiles (+89°)',
  },
  sensorLabel: 'Capteur',
  focalLabel: 'Focale (mm)',
  apertureLabel: 'Ouverture (nombre f)',
  mpLabel: 'Mégapixels',
  aimLabel: 'Cible',
  ownDec: 'Votre propre déclinaison',
  decLabel: 'Déclinaison (°)',
  decHint:
    'Les étoiles proches de l’équateur céleste (déclinaison 0°) bougent le plus vite, donc 0° donne le temps le plus sûr ; près des pôles, elles bougent à peine. Choisissez une cible ou saisissez sa déclinaison.',
  npfHeading: 'Règle NPF (nettes en pleine taille)',
  npfNote: (p, px) =>
    `Pas de pixel d’environ ${p} µm. Les étoiles se déplacent d’environ ${px} pixels, assez peu pour rester rondes en pleine taille.`,
  r500Heading: 'Règle des 500 (suffisante pour les petits tirages et les écrans de téléphone)',
  r500Note: (f, px, trails) =>
    `Focale équivalente : ${f} mm. Les étoiles se déplacent d’environ ${px} pixels${trails ? ' : de petits traits quand on zoome' : ''}.`,
  lensHeading: 'Tous les objectifs sur ce boîtier',
  lensIntro: (n, s, mp, d) =>
    `Temps de pose maximaux à f/${n} pour ${s}, ${mp} mégapixels, en visant la déclinaison ${d}°. La dernière colonne montre pourquoi la règle des 500 laisse des traînées : elle laisse les étoiles se déplacer du même nombre de pixels quel que soit l’objectif.`,
  lensCaption: 'Temps de pose maximal selon la focale',
  cols: { lens: 'Objectif', npf: 'Règle NPF', r500: 'Règle des 500', drift: 'Déplacement avec la règle des 500' },
  useLens: (mm) => `Choisir ${mm} mm`,
  whichHeading: 'Quelle règle suivre',
  which: [
    'La Terre tourne : les étoiles glissent dans le cadre et s’étirent en petits traits si l’obturateur reste ouvert trop longtemps. La règle des 500 date de l’argentique et ignore la petite taille des pixels actuels ; sur un boîtier à haute résolution, elle donne des traînées visibles quand on zoome. La règle NPF, mise au point par Frédéric Michaud de la Société astronomique de France, tient compte de la taille des pixels et de l’ouverture : c’est le meilleur repère pour des étoiles ponctuelles.',
    'Commencez au temps NPF, objectif grand ouvert et ISO 1600 à 6400 ; faites la mise au point sur une étoile brillante en visée écran et utilisez le retardateur de deux secondes pour que la pression sur le déclencheur ne fasse pas bouger l’appareil. Pour un ciel noir et la Voie lactée, consultez le [calendrier lunaire](/fr/calendrier-lunaire) et les [prévisions d’observation du ciel (en anglais)](/stargazing-forecast).',
    'Besoin de poser plus longtemps que le tableau ne le permet ? Empilez de nombreuses poses courtes avec un logiciel gratuit, ou utilisez une monture de suivi (star tracker), qui fait tourner l’appareil avec le ciel et autorise des minutes par pose. Pour un filé d’étoiles, faites l’inverse : visez l’étoile polaire et enchaînez les poses pendant une heure ou plus.',
  ],
  formulas:
    'Formules : 500 ÷ (focale × facteur de recadrage) ; NPF simplifiée (35 × N + 30 × p) ÷ f, divisée par cos(déclinaison). Déplacement : le ciel tourne de 15,04″ par seconde (fois cos déclinaison), et chaque pixel couvre 206,3 × p ÷ f secondes d’arc. La taille des pixels suppose un capteur 3:2. Les deux règles sont des repères ; faites des essais avec votre boîtier.',
};

export const ASTRO_PHOTO_MESSAGES: Record<Locale, AstroPhotoMessages> = { en, es, pt, de, fr };
