/** The nearest stars (/nearest-stars and twins): a map and list of the 27 star systems within 13 light years. */
import type { Locale } from '../locales';
import { faqFor, type Faq } from '../../lib/faqs';

type Reach = 'never' | 'alwaysScope' | 'risesScope' | 'always';

export interface NearestStarsMessages {
  path: string;
  metaTitle: string;
  description: string;
  home: string;
  consCrumb: string;
  crumb: string;
  title: string;
  lede: (n: number) => string;
  mapLabel: string;
  ring: (ly: number) => string;
  pick: string;
  option: (name: string, ly: string) => string;
  /** `ly` and `dist` already formatted; the constellation link follows. */
  where: (ly: string, lyNum: number, fmt: (n: number) => string) => string;
  /** After the constellation link: the system's description. */
  kind: (k: string) => string;
  eye: string;
  brownDwarf: string;
  tooFaint: string;
  from: (place: string, verdict: string) => string;
  reach: Record<Reach, string>;
  /** Visible: best in `month` (already in this language), with a low note when `low` is a height in degrees. */
  best: (month: string, low: number | null) => string;
  mapNote: string;
  listHeading: (n: number) => string;
  /** `k` seen of `n`; `names` already listed; `blocked` when some bright ones never rise this far north/south. */
  summary: (place: string, k: number, names: string, rest: number, blocked: 'north' | 'south' | null) => string;
  caption: (place: string) => string;
  cols: { n: string; system: string; ly: string; con: string; mag: string; see: (place: string) => string };
  infrared: string;
  magNote: (limit: number) => string;
  neighbourHeading: string;
  neighbour: string;
  moreBefore: string;
  brightLink: string;
  moreMiddle: string;
  lightLink: string;
  moreAfter: string;
  credit: string;
  /** Names that change in this language (Barnard’s Star…); others stay as catalogued. */
  names: Record<string, string>;
  /** The description of each system, keyed by its English name. */
  kinds: Record<string, string>;
  faqHeading: string;
  faq: Faq[];
}

const en: NearestStarsMessages = {
  path: '/nearest-stars',
  metaTitle: 'The nearest stars to the Sun: map and list',
  description:
    'All 27 star systems within 13 light years: a map and a table of how far, how bright and in which constellation each is, and which you can see from your place.',
  home: 'Home',
  consCrumb: 'Constellations',
  crumb: 'Nearest stars',
  title: 'The nearest stars',
  lede: (n) =>
    `All ${n} star systems within 13 light years of the Sun: where they sit around us, how far away they are, which constellation they are in, and which you can see from your place without a telescope.`,
  mapLabel: 'Map of the nearest stars around the Sun, by direction in the sky and distance.',
  ring: (ly) => `${ly} ly`,
  pick: 'Choose a star system',
  option: (n, ly) => `${n}, ${ly} light years`,
  where: (ly, ly1) => `${ly} light years (${Math.round(ly1 * 5.879).toLocaleString('en-US')} trillion miles), in `,
  kind: (k) => `. ${k}.`,
  eye: 'Visible without a telescope.',
  brownDwarf: 'A brown dwarf that glows mainly in infrared: it needs a large telescope.',
  tooFaint: 'Too faint to see without a telescope.',
  from: (p, v) => ` From ${p}: ${v}.`,
  reach: {
    never: 'never rises here',
    alwaysScope: 'always up, but needs a telescope',
    risesScope: 'rises, but needs a telescope',
    always: 'yes, never sets',
  },
  best: (mo, low) => `yes, best on ${mo} evenings${low !== null ? `, low (${low}° up at best)` : ''}`,
  mapNote:
    'Map: angle shows the direction in the sky (right ascension, like longitude on the sky), distance from the Sun to scale; up-and-down position (declination) is flattened. White: visible to the eye; orange: needs a telescope.',
  listHeading: (n) => `All ${n}, nearest first`,
  summary: (p, k, names, rest, blocked) =>
    `From ${p} you can see ${k} of them without a telescope: ${names}. The other ${rest} are too faint for the eye${blocked ? ` or never rise this far ${blocked}` : ''}; most are red dwarfs.`,
  caption: (p) => `Star systems within 13 light years: distance, constellation, brightness and whether you can see them from ${p}`,
  cols: { n: '#', system: 'Star system', ly: 'Light years', con: 'Constellation', mag: 'Magnitude', see: (p) => `See it from ${p}?` },
  infrared: 'infrared only',
  magNote: (l) =>
    `Magnitude is for the brightest star in each system; lower is brighter, and about ${l} is the faintest the eye can see from a dark site. “Best on … evenings” is the month it is highest at about 9 pm.`,
  neighbourHeading: 'Our neighbourhood',
  neighbour:
    'Most of our nearest neighbours are red dwarfs: small, cool stars too faint to see without a telescope, even though they are the most common stars in the galaxy. Only a few, like Alpha Centauri, Sirius and Procyon, are bright. Light from the nearest takes over four years to reach us; the fastest spacecraft we have built would take tens of thousands of years to get there.',
  moreBefore: 'See how bright and far the brightest stars are on ',
  brightLink: 'the brightest stars',
  moreMiddle: ', and how long their light takes on ',
  lightLink: 'light travel time',
  moreAfter: '.',
  credit:
    'Systems, distances and magnitudes from the RECONS list of nearby stars and Gaia, as summarised in Wikipedia’s list of nearest stars (checked 31 December 2026); Sirius from Hipparcos; WISE and Luhman objects from NASA’s WISE mission. Constellations and visibility from your place are computed in your browser with astronomy-engine.',
  names: {},
  kinds: {},
  faqHeading: 'Questions people ask',
  faq: faqFor('/nearest-stars'),
};

const es: NearestStarsMessages = {
  path: '/es/estrellas-mas-cercanas',
  metaTitle: 'Estrellas más cercanas al Sol: mapa y lista',
  description:
    'Los 27 sistemas estelares a menos de 13 años luz: mapa y tabla con su distancia, su brillo, su constelación y cuáles puedes ver desde tu lugar a simple vista.',
  home: 'Inicio',
  consCrumb: 'Constelaciones',
  crumb: 'Estrellas más cercanas',
  title: 'Las estrellas más cercanas',
  lede: (n) =>
    `Los ${n} sistemas estelares a menos de 13 años luz del Sol: dónde están a nuestro alrededor, a qué distancia, en qué constelación y cuáles puedes ver desde tu lugar sin telescopio.`,
  mapLabel: 'Mapa de las estrellas más cercanas alrededor del Sol, según su dirección en el cielo y su distancia.',
  ring: (ly) => `${ly} a. l.`,
  pick: 'Elige un sistema estelar',
  option: (n, ly) => `${n}, ${ly} años luz`,
  where: (ly, ly1, fmt) => `A ${ly} años luz (${fmt(Math.round(ly1 * 9.461))} billones de km), en la constelación de `,
  kind: (k) => `. ${k}.`,
  eye: 'Se ve sin telescopio.',
  brownDwarf: 'Una enana marrón que brilla sobre todo en infrarrojo: hace falta un telescopio grande.',
  tooFaint: 'Demasiado débil para verse sin telescopio.',
  from: (p, v) => ` Desde ${p}: ${v}.`,
  reach: {
    never: 'nunca sale sobre el horizonte',
    alwaysScope: 'siempre está sobre el horizonte, pero hace falta un telescopio',
    risesScope: 'sale, pero hace falta un telescopio',
    always: 'sí, nunca se pone',
  },
  best: (mo, low) => `sí, mejor en las noches de ${mo}${low !== null ? `, baja (a ${low}° de altura como mucho)` : ''}`,
  mapNote:
    'Mapa: el ángulo indica la dirección en el cielo (ascensión recta, como la longitud en el cielo) y la distancia al Sol está a escala; la posición arriba o abajo (declinación) se aplana. Blanco: se ve a simple vista; naranja: hace falta telescopio.',
  listHeading: (n) => `Los ${n}, de la más cercana a la más lejana`,
  summary: (p, k, names, rest, blocked) =>
    `Desde ${p} puedes ver ${k === 1 ? '1 de ellos' : `${k} de ellos`} sin telescopio: ${names}. ${rest === 1 ? 'El otro es demasiado débil' : `Los otros ${rest} son demasiado débiles`} para el ojo${blocked ? ` o nunca salen tan al ${blocked === 'north' ? 'norte' : 'sur'}` : ''}; casi todos son enanas rojas.`,
  caption: (p) => `Sistemas estelares a menos de 13 años luz: distancia, constelación, brillo y si se ven desde ${p}`,
  cols: { n: 'N.º', system: 'Sistema estelar', ly: 'Años luz', con: 'Constelación', mag: 'Magnitud', see: (p) => `¿Se ve desde ${p}?` },
  infrared: 'solo en infrarrojo',
  magNote: (l) =>
    `La magnitud es la de la estrella más brillante de cada sistema; cuanto más baja, más brillante, y alrededor de ${l} es lo más débil que ve el ojo en un lugar oscuro. «Mejor en las noches de…» es el mes en que está más alta hacia las 21:00.`,
  neighbourHeading: 'Nuestro vecindario',
  neighbour:
    'Casi todas nuestras vecinas más cercanas son enanas rojas: estrellas pequeñas y frías, demasiado débiles para verlas sin telescopio, aunque son las más comunes de la galaxia. Solo unas pocas, como Alfa Centauri, Sirio y Proción, son brillantes. La luz de la más cercana tarda más de cuatro años en llegarnos; la nave más rápida que hemos construido tardaría decenas de miles de años en llegar allí.',
  moreBefore: 'Mira cuánto brillan y a qué distancia están las estrellas más brillantes en ',
  brightLink: 'las estrellas más brillantes (en inglés)',
  moreMiddle: ', y cuánto tarda su luz en ',
  lightLink: 'el tiempo de viaje de la luz (en inglés)',
  moreAfter: '.',
  credit:
    'Sistemas, distancias y magnitudes de la lista RECONS de estrellas cercanas y de Gaia, según el resumen de la lista de estrellas más cercanas de Wikipedia (consultada el 31 de diciembre de 2026); Sirio, de Hipparcos; los objetos WISE y Luhman, de la misión WISE de la NASA. Las constelaciones y la visibilidad desde tu lugar se calculan en tu navegador con astronomy-engine.',
  names: {
    'Alpha Centauri (incl. Proxima)': 'Alfa Centauri (con Próxima)',
    'Barnard’s Star': 'Estrella de Barnard',
    Sirius: 'Sirio',
    'Epsilon Eridani': 'Épsilon Eridani',
    Procyon: 'Proción',
    'Epsilon Indi': 'Épsilon Indi',
    'Luyten’s Star': 'Estrella de Luyten',
    'Teegarden’s Star': 'Estrella de Teegarden',
    'Kapteyn’s Star': 'Estrella de Kapteyn',
  },
  kinds: {
    'Alpha Centauri (incl. Proxima)': 'Tres estrellas: dos parecidas al Sol y la enana roja Próxima, que tiene al menos un planeta',
    'Barnard’s Star': 'Enana roja; se mueve por el cielo más rápido que ninguna otra estrella',
    'Luhman 16': 'Una pareja de enanas marrones, descubierta en 2013',
    'WISE 0855−0714': 'La enana marrón más fría que se conoce, casi tan fría como el Polo Norte',
    'Wolf 359': 'Enana roja',
    'Lalande 21185': 'Enana roja con al menos un planeta',
    Sirius: 'La estrella más brillante del cielo nocturno, con una enana blanca como compañera',
    'Luyten 726-8': 'Una pareja de enanas rojas con fulguraciones (UV Ceti y BL Ceti)',
    'Ross 154': 'Enana roja',
    'Ross 248': 'Enana roja; dentro de unos 36.000 años será la estrella más cercana',
    'Epsilon Eridani': 'Estrella naranja joven con un disco de polvo y probablemente un planeta',
    'Lacaille 9352': 'Enana roja',
    'Ross 128': 'Enana roja tranquila con un planeta del tamaño de la Tierra',
    'EZ Aquarii': 'Tres enanas rojas',
    '61 Cygni': 'Dos estrellas naranjas; la primera estrella cuya distancia se midió, en 1838',
    Procyon: 'Estrella blanca brillante con una enana blanca como compañera',
    'Struve 2398': 'Dos enanas rojas',
    'Groombridge 34': 'Dos enanas rojas',
    'DX Cancri': 'Enana roja pequeña y débil con fulguraciones',
    'Epsilon Indi': 'Estrella naranja con dos enanas marrones como compañeras y un planeta gigante',
    'Tau Ceti': 'Estrella parecida al Sol con varios posibles planetas',
    'GJ 1061': 'Enana roja con tres planetas descubiertos en 2019',
    'YZ Ceti': 'Enana roja con tres planetas pequeños',
    'Luyten’s Star': 'Enana roja con planetas, uno en la zona donde el agua podría ser líquida',
    'Teegarden’s Star': 'Enana roja muy débil, descubierta apenas en 2003, con planetas de masa parecida a la de la Tierra',
    'Kapteyn’s Star': 'Una vieja subenana roja que viene del halo de la galaxia y se mueve muy deprisa',
    'Lacaille 8760': 'La enana roja más brillante de nuestro cielo, en el límite de lo que el ojo ve con un cielo perfecto',
  },
  faqHeading: 'Preguntas frecuentes',
  faq: [
    {
      q: '¿Cuál es la estrella más cercana a la Tierra?',
      a: 'Después del Sol, Próxima Centauri, a unos 4,24 años luz. Es una pequeña enana roja demasiado débil para verla sin telescopio y forma parte del sistema de Alfa Centauri, cuyas dos estrellas más brillantes están a unos 4,37 años luz.',
    },
    {
      q: '¿Cuánto se tardaría en llegar a la estrella más cercana?',
      a: 'La Voyager 1, que viaja a unos 17 km por segundo, tardaría unos 75.000 años en recorrer la distancia hasta Próxima Centauri.',
    },
    {
      q: '¿Cuántas estrellas hay a menos de 13 años luz?',
      a: '27 sistemas estelares, contando una sola vez cada estrella doble o triple y cada pareja de enanas marrones. Solo siete son lo bastante brillantes para verse sin telescopio: Alfa Centauri, Sirio, Épsilon Eridani, 61 Cygni, Proción, Épsilon Indi y Tau Ceti. El resto son sobre todo enanas rojas débiles.',
    },
  ],
};

const pt: NearestStarsMessages = {
  path: '/pt/estrelas-mais-proximas',
  metaTitle: 'Estrelas mais próximas do Sol: mapa e lista',
  description:
    'Os 27 sistemas estelares a menos de 13 anos-luz: mapa e tabela com distância, brilho e constelação de cada um, e quais você pode ver do seu lugar a olho nu.',
  home: 'Início',
  consCrumb: 'Constelações',
  crumb: 'Estrelas mais próximas',
  title: 'As estrelas mais próximas',
  lede: (n) =>
    `Os ${n} sistemas estelares a menos de 13 anos-luz do Sol: onde ficam ao nosso redor, a que distância estão, em que constelação aparecem e quais você pode ver do seu lugar sem telescópio.`,
  mapLabel: 'Mapa das estrelas mais próximas ao redor do Sol, pela direção no céu e pela distância.',
  ring: (ly) => `${ly} a.l.`,
  pick: 'Escolha um sistema estelar',
  option: (n, ly) => `${n}, ${ly} anos-luz`,
  where: (ly, ly1, fmt) => `A ${ly} anos-luz (${fmt(Math.round(ly1 * 9.461))} trilhões de km), na constelação de `,
  kind: (k) => `. ${k}.`,
  eye: 'Visível sem telescópio.',
  brownDwarf: 'Uma anã marrom que brilha sobretudo no infravermelho: é preciso um telescópio grande.',
  tooFaint: 'Fraco demais para ser visto sem telescópio.',
  from: (p, v) => ` ${p}: ${v}.`,
  reach: {
    never: 'nunca nasce no céu daqui',
    alwaysScope: 'sempre acima do horizonte, mas precisa de telescópio',
    risesScope: 'nasce, mas precisa de telescópio',
    always: 'sim, nunca se põe',
  },
  best: (mo, low) => `sim, melhor nas noites de ${mo}${low !== null ? `, baixa (no máximo a ${low}° de altura)` : ''}`,
  mapNote:
    'Mapa: o ângulo mostra a direção no céu (ascensão reta, como a longitude no céu) e a distância do Sol está em escala; a posição para cima ou para baixo (declinação) fica achatada. Branco: visível a olho nu; laranja: precisa de telescópio.',
  listHeading: (n) => `Todos os ${n}, do mais próximo ao mais distante`,
  summary: (p, k, names, rest, blocked) =>
    `${p}: dá para ver ${k === 1 ? '1 deles' : `${k} deles`} sem telescópio (${names}). ${rest === 1 ? 'O outro é fraco demais' : `Os outros ${rest} são fracos demais`} para o olho${blocked ? ` ou nunca nascem tão ao ${blocked === 'north' ? 'norte' : 'sul'}` : ''}; a maioria é de anãs vermelhas.`,
  caption: (p) => `Sistemas estelares a menos de 13 anos-luz: distância, constelação, brilho e visibilidade (${p})`,
  cols: { n: 'Nº', system: 'Sistema estelar', ly: 'Anos-luz', con: 'Constelação', mag: 'Magnitude', see: (p) => `Dá para ver? (${p})` },
  infrared: 'só no infravermelho',
  magNote: (l) =>
    `A magnitude é a da estrela mais brilhante de cada sistema; quanto menor, mais brilhante, e cerca de ${l} é o mais fraco que o olho vê num lugar escuro. “Melhor nas noites de…” é o mês em que ela fica mais alta por volta das 21h.`,
  neighbourHeading: 'Nossa vizinhança',
  neighbour:
    'A maioria das nossas vizinhas mais próximas são anãs vermelhas: estrelas pequenas e frias, fracas demais para ver sem telescópio, embora sejam as estrelas mais comuns da galáxia. Só algumas, como Alfa Centauri, Sirius e Prócion, são brilhantes. A luz da mais próxima leva mais de quatro anos para chegar até nós; a nave mais rápida que já construímos levaria dezenas de milhares de anos para chegar lá.',
  moreBefore: 'Veja o brilho e a distância das estrelas mais brilhantes na página ',
  brightLink: 'estrelas mais brilhantes (em inglês)',
  moreMiddle: ', e quanto tempo a luz delas leva na página ',
  lightLink: 'tempo de viagem da luz (em inglês)',
  moreAfter: '.',
  credit:
    'Sistemas, distâncias e magnitudes da lista RECONS de estrelas próximas e do Gaia, conforme o resumo da lista de estrelas mais próximas da Wikipédia (consultada em 31 de dezembro de 2026); Sirius, do Hipparcos; os objetos WISE e Luhman, da missão WISE da NASA. As constelações e a visibilidade do seu lugar são calculadas no seu navegador com astronomy-engine.',
  names: {
    'Alpha Centauri (incl. Proxima)': 'Alfa Centauri (com Próxima)',
    'Barnard’s Star': 'Estrela de Barnard',
    'Epsilon Eridani': 'Épsilon Eridani',
    Procyon: 'Prócion',
    'Epsilon Indi': 'Épsilon Indi',
    'Luyten’s Star': 'Estrela de Luyten',
    'Teegarden’s Star': 'Estrela de Teegarden',
    'Kapteyn’s Star': 'Estrela de Kapteyn',
  },
  kinds: {
    'Alpha Centauri (incl. Proxima)': 'Três estrelas: duas parecidas com o Sol e a anã vermelha Próxima, que tem pelo menos um planeta',
    'Barnard’s Star': 'Anã vermelha; atravessa o céu mais depressa que qualquer outra estrela',
    'Luhman 16': 'Um par de anãs marrons, descoberto em 2013',
    'WISE 0855−0714': 'A anã marrom mais fria que se conhece, quase tão fria quanto o Polo Norte',
    'Wolf 359': 'Anã vermelha',
    'Lalande 21185': 'Anã vermelha com pelo menos um planeta',
    Sirius: 'A estrela mais brilhante do céu noturno, com uma anã branca como companheira',
    'Luyten 726-8': 'Um par de anãs vermelhas com erupções (UV Ceti e BL Ceti)',
    'Ross 154': 'Anã vermelha',
    'Ross 248': 'Anã vermelha; daqui a uns 36.000 anos será a estrela mais próxima',
    'Epsilon Eridani': 'Estrela laranja jovem com um disco de poeira e provavelmente um planeta',
    'Lacaille 9352': 'Anã vermelha',
    'Ross 128': 'Anã vermelha calma com um planeta do tamanho da Terra',
    'EZ Aquarii': 'Três anãs vermelhas',
    '61 Cygni': 'Duas estrelas laranja; a primeira estrela que teve a distância medida, em 1838',
    Procyon: 'Estrela branca brilhante com uma anã branca como companheira',
    'Struve 2398': 'Duas anãs vermelhas',
    'Groombridge 34': 'Duas anãs vermelhas',
    'DX Cancri': 'Anã vermelha pequena e fraca, com erupções',
    'Epsilon Indi': 'Estrela laranja com duas anãs marrons como companheiras e um planeta gigante',
    'Tau Ceti': 'Estrela parecida com o Sol, com vários planetas possíveis',
    'GJ 1061': 'Anã vermelha com três planetas descobertos em 2019',
    'YZ Ceti': 'Anã vermelha com três planetas pequenos',
    'Luyten’s Star': 'Anã vermelha com planetas, um deles na zona onde a água poderia ser líquida',
    'Teegarden’s Star': 'Anã vermelha muito fraca, descoberta só em 2003, com planetas de massa parecida com a da Terra',
    'Kapteyn’s Star': 'Uma velha subanã vermelha que vem do halo da galáxia e se move muito depressa',
    'Lacaille 8760': 'A anã vermelha mais brilhante do nosso céu, no limite do que o olho vê com um céu perfeito',
  },
  faqHeading: 'Perguntas frequentes',
  faq: [
    {
      q: 'Qual é a estrela mais próxima da Terra?',
      a: 'Depois do Sol, Próxima Centauri, a cerca de 4,24 anos-luz. É uma pequena anã vermelha, fraca demais para ver sem telescópio, que faz parte do sistema Alfa Centauri, cujas duas estrelas mais brilhantes estão a cerca de 4,37 anos-luz.',
    },
    {
      q: 'Quanto tempo levaria para chegar à estrela mais próxima?',
      a: 'A Voyager 1, que viaja a cerca de 17 km por segundo, levaria uns 75.000 anos para percorrer a distância até Próxima Centauri.',
    },
    {
      q: 'Quantas estrelas existem a menos de 13 anos-luz?',
      a: '27 sistemas estelares, contando uma vez só cada estrela dupla ou tripla e cada par de anãs marrons. Só sete são brilhantes o bastante para ver sem telescópio: Alfa Centauri, Sirius, Épsilon Eridani, 61 Cygni, Prócion, Épsilon Indi e Tau Ceti. O resto são quase todas anãs vermelhas fracas.',
    },
  ],
};

const de: NearestStarsMessages = {
  path: '/de/naechste-sterne',
  metaTitle: 'Die nächsten Sterne zur Sonne: Karte und Liste',
  description:
    'Alle 27 Sternsysteme im Umkreis von 13 Lichtjahren: Karte und Tabelle mit Entfernung, Helligkeit und Sternbild und welche Sie von Ihrem Ort aus sehen können.',
  home: 'Startseite',
  consCrumb: 'Sternbilder',
  crumb: 'Nächste Sterne',
  title: 'Die nächsten Sterne',
  lede: (n) =>
    `Alle ${n} Sternsysteme im Umkreis von 13 Lichtjahren um die Sonne: wo sie um uns herum stehen, wie weit sie entfernt sind, in welchem Sternbild sie liegen und welche Sie von Ihrem Ort aus ohne Teleskop sehen können.`,
  mapLabel: 'Karte der nächsten Sterne rund um die Sonne, nach Richtung am Himmel und Entfernung.',
  ring: (ly) => `${ly} Lj`,
  pick: 'Sternsystem auswählen',
  option: (n, ly) => `${n}, ${ly} Lichtjahre`,
  where: (ly, ly1, fmt) => `${ly} Lichtjahre (${fmt(Math.round(ly1 * 9.461))} Billionen km) entfernt, im Sternbild `,
  kind: (k) => `. ${k}.`,
  eye: 'Ohne Teleskop sichtbar.',
  brownDwarf: 'Ein Brauner Zwerg, der vor allem im Infraroten leuchtet: Man braucht ein großes Teleskop.',
  tooFaint: 'Zu lichtschwach für das bloße Auge.',
  from: (p, v) => ` Von ${p} aus: ${v}.`,
  reach: {
    never: 'geht hier nie auf',
    alwaysScope: 'immer über dem Horizont, aber nur mit Teleskop',
    risesScope: 'geht auf, aber nur mit Teleskop',
    always: 'ja, geht nie unter',
  },
  best: (mo, low) => `ja, am besten an Abenden im ${mo}${low !== null ? `, tief (höchstens ${low}° hoch)` : ''}`,
  mapNote:
    'Karte: Der Winkel zeigt die Richtung am Himmel (Rektaszension, eine Art Längengrad am Himmel), die Entfernung zur Sonne ist maßstabsgetreu; die Lage nach oben oder unten (Deklination) ist flachgedrückt. Weiß: mit bloßem Auge sichtbar; Orange: nur mit Teleskop.',
  listHeading: (n) => `Alle ${n}, die nächsten zuerst`,
  summary: (p, k, names, rest, blocked) =>
    `Von ${p} aus sehen Sie ${k === 1 ? 'eines davon' : `${k} davon`} ohne Teleskop: ${names}. ${rest === 1 ? 'Das andere ist' : `Die anderen ${rest} sind`} zu lichtschwach für das Auge${blocked ? ` oder gehen so weit im ${blocked === 'north' ? 'Norden' : 'Süden'} nie auf` : ''}; die meisten sind Rote Zwerge.`,
  caption: (p) => `Sternsysteme im Umkreis von 13 Lichtjahren: Entfernung, Sternbild, Helligkeit und ob sie von ${p} aus zu sehen sind`,
  cols: { n: 'Nr.', system: 'Sternsystem', ly: 'Lichtjahre', con: 'Sternbild', mag: 'Helligkeit (mag)', see: (p) => `Sichtbar von ${p}?` },
  infrared: 'nur im Infraroten',
  magNote: (l) =>
    `Die Helligkeit gilt für den hellsten Stern jedes Systems; kleinere Werte sind heller, und etwa ${l} mag ist das Schwächste, was das Auge an einem dunklen Ort sieht. „Am besten an Abenden im …“ ist der Monat, in dem das System gegen 21 Uhr am höchsten steht.`,
  neighbourHeading: 'Unsere Nachbarschaft',
  neighbour:
    'Die meisten unserer nächsten Nachbarn sind Rote Zwerge: kleine, kühle Sterne, zu lichtschwach für das bloße Auge, obwohl sie die häufigsten Sterne der Galaxis sind. Nur wenige, etwa Alpha Centauri, Sirius und Prokyon, sind hell. Das Licht des nächsten Sterns braucht über vier Jahre zu uns; die schnellste Raumsonde, die wir je gebaut haben, wäre Zehntausende Jahre unterwegs.',
  moreBefore: 'Wie hell und wie weit die hellsten Sterne sind, zeigt ',
  brightLink: 'die Seite der hellsten Sterne (auf Englisch)',
  moreMiddle: ', wie lange ihr Licht braucht, ',
  lightLink: 'die Lichtlaufzeit (auf Englisch)',
  moreAfter: '.',
  credit:
    'Systeme, Entfernungen und Helligkeiten aus der RECONS-Liste naher Sterne und von Gaia, wie in der Wikipedia-Liste der nächsten Sterne zusammengefasst (geprüft am 31. Dezember 2026); Sirius von Hipparcos; WISE- und Luhman-Objekte von der NASA-Mission WISE. Sternbilder und Sichtbarkeit an Ihrem Ort werden in Ihrem Browser mit astronomy-engine berechnet.',
  names: {
    'Alpha Centauri (incl. Proxima)': 'Alpha Centauri (mit Proxima)',
    'Barnard’s Star': 'Barnards Pfeilstern',
    Procyon: 'Prokyon',
    'Luyten’s Star': 'Luytens Stern',
    'Teegarden’s Star': 'Teegardens Stern',
    'Kapteyn’s Star': 'Kapteyns Stern',
  },
  kinds: {
    'Alpha Centauri (incl. Proxima)': 'Drei Sterne: zwei sonnenähnliche und der Rote Zwerg Proxima, der mindestens einen Planeten hat',
    'Barnard’s Star': 'Roter Zwerg; wandert schneller über den Himmel als jeder andere Stern',
    'Luhman 16': 'Ein Paar Brauner Zwerge, 2013 entdeckt',
    'WISE 0855−0714': 'Der kälteste bekannte Braune Zwerg, etwa so kalt wie der Nordpol',
    'Wolf 359': 'Roter Zwerg',
    'Lalande 21185': 'Roter Zwerg mit mindestens einem Planeten',
    Sirius: 'Der hellste Stern am Nachthimmel, mit einem Weißen Zwerg als Begleiter',
    'Luyten 726-8': 'Ein Paar Roter Zwerge mit Helligkeitsausbrüchen (UV Ceti und BL Ceti)',
    'Ross 154': 'Roter Zwerg',
    'Ross 248': 'Roter Zwerg; in etwa 36.000 Jahren wird er der nächste Stern sein',
    'Epsilon Eridani': 'Junger oranger Stern mit einer Staubscheibe und wahrscheinlich einem Planeten',
    'Lacaille 9352': 'Roter Zwerg',
    'Ross 128': 'Ruhiger Roter Zwerg mit einem erdgroßen Planeten',
    'EZ Aquarii': 'Drei Rote Zwerge',
    '61 Cygni': 'Zwei orange Sterne; der erste Stern, dessen Entfernung gemessen wurde, 1838',
    Procyon: 'Heller weißer Stern mit einem Weißen Zwerg als Begleiter',
    'Struve 2398': 'Zwei Rote Zwerge',
    'Groombridge 34': 'Zwei Rote Zwerge',
    'DX Cancri': 'Ein kleiner, lichtschwacher Roter Zwerg mit Helligkeitsausbrüchen',
    'Epsilon Indi': 'Oranger Stern mit zwei Braunen Zwergen als Begleitern und einem Riesenplaneten',
    'Tau Ceti': 'Sonnenähnlicher Stern mit mehreren möglichen Planeten',
    'GJ 1061': 'Roter Zwerg mit drei Planeten, 2019 entdeckt',
    'YZ Ceti': 'Roter Zwerg mit drei kleinen Planeten',
    'Luyten’s Star': 'Roter Zwerg mit Planeten, einer davon in der Zone, in der Wasser flüssig sein könnte',
    'Teegarden’s Star': 'Sehr lichtschwacher Roter Zwerg, erst 2003 entdeckt, mit Planeten von etwa Erdmasse',
    'Kapteyn’s Star': 'Ein alter roter Unterzwerg aus dem Halo der Galaxis auf der Durchreise, sehr schnell unterwegs',
    'Lacaille 8760': 'Der hellste Rote Zwerg an unserem Himmel, an der Grenze dessen, was das Auge bei perfektem Himmel sieht',
  },
  faqHeading: 'Häufige Fragen',
  faq: [
    {
      q: 'Welcher Stern ist der Erde am nächsten?',
      a: 'Nach der Sonne Proxima Centauri, etwa 4,24 Lichtjahre entfernt. Er ist ein kleiner Roter Zwerg, zu lichtschwach für das bloße Auge, und gehört zum System Alpha Centauri, dessen zwei hellere Sterne etwa 4,37 Lichtjahre entfernt sind.',
    },
    {
      q: 'Wie lange würde die Reise zum nächsten Stern dauern?',
      a: 'Voyager 1 fliegt mit etwa 17 km pro Sekunde und bräuchte rund 75.000 Jahre für die Strecke bis Proxima Centauri.',
    },
    {
      q: 'Wie viele Sterne gibt es im Umkreis von 13 Lichtjahren?',
      a: '27 Sternsysteme, wobei jeder Doppel- oder Dreifachstern und jedes Paar Brauner Zwerge einmal zählt. Nur sieben sind hell genug für das bloße Auge: Alpha Centauri, Sirius, Epsilon Eridani, 61 Cygni, Prokyon, Epsilon Indi und Tau Ceti. Die übrigen sind meist lichtschwache Rote Zwerge.',
    },
  ],
};

const fr: NearestStarsMessages = {
  path: '/fr/etoiles-les-plus-proches',
  metaTitle: 'Étoiles les plus proches du Soleil : carte et liste',
  description:
    'Les 27 systèmes stellaires à moins de 13 années-lumière : carte et tableau de leur distance, de leur éclat, de leur constellation, et lesquels voir depuis chez vous.',
  home: 'Accueil',
  consCrumb: 'Constellations',
  crumb: 'Étoiles les plus proches',
  title: 'Les étoiles les plus proches',
  lede: (n) =>
    `Les ${n} systèmes stellaires à moins de 13 années-lumière du Soleil : où ils se trouvent autour de nous, à quelle distance, dans quelle constellation, et lesquels vous pouvez voir de chez vous sans télescope.`,
  mapLabel: 'Carte des étoiles les plus proches autour du Soleil, selon leur direction dans le ciel et leur distance.',
  ring: (ly) => `${ly} a.l.`,
  pick: 'Choisir un système stellaire',
  option: (n, ly) => `${n}, ${ly} années-lumière`,
  where: (ly, ly1, fmt) => `À ${ly} années-lumière (${fmt(Math.round(ly1 * 9.461) * 1000)} milliards de km). Constellation : `,
  kind: (k) => `. ${k}.`,
  eye: 'Visible sans télescope.',
  brownDwarf: 'Une naine brune qui brille surtout dans l’infrarouge : il faut un grand télescope.',
  tooFaint: 'Trop faible pour l’œil nu.',
  from: (p, v) => ` Depuis ${p} : ${v}.`,
  reach: {
    never: 'ne se lève jamais ici',
    alwaysScope: 'toujours au-dessus de l’horizon, mais il faut un télescope',
    risesScope: 'se lève, mais il faut un télescope',
    always: 'oui, ne se couche jamais',
  },
  best: (mo, low) =>
    `oui, au mieux les soirs ${/^[aeiouéèh]/i.test(mo) ? 'd’' : 'de '}${mo}${low !== null ? `, basse (${low}° de hauteur au plus)` : ''}`,
  mapNote:
    'Carte : l’angle donne la direction dans le ciel (ascension droite, une sorte de longitude céleste) et la distance au Soleil est à l’échelle ; la position vers le haut ou le bas (déclinaison) est aplatie. Blanc : visible à l’œil nu ; orange : il faut un télescope.',
  listHeading: (n) => `Les ${n}, du plus proche au plus lointain`,
  summary: (p, k, names, rest, blocked) =>
    `Depuis ${p}, vous pouvez en voir ${k} sans télescope : ${names}. ${rest === 1 ? 'L’autre est trop faible' : `Les ${rest} autres sont trop faibles`} pour l’œil${blocked ? ` ou ne se lèvent jamais aussi loin au ${blocked === 'north' ? 'nord' : 'sud'}` : ''} ; ce sont surtout des naines rouges.`,
  caption: (p) => `Systèmes stellaires à moins de 13 années-lumière : distance, constellation, éclat et visibilité depuis ${p}`,
  cols: {
    n: 'N°',
    system: 'Système stellaire',
    ly: 'Années-lumière',
    con: 'Constellation',
    mag: 'Magnitude',
    see: (p) => `Visible depuis ${p} ?`,
  },
  infrared: 'infrarouge seulement',
  magNote: (l) =>
    `La magnitude est celle de l’étoile la plus brillante de chaque système ; plus elle est basse, plus l’étoile est brillante, et environ ${l} est la limite de l’œil depuis un site sombre. « Au mieux les soirs de … » indique le mois où le système est le plus haut vers 21 h.`,
  neighbourHeading: 'Notre voisinage',
  neighbour:
    'La plupart de nos plus proches voisines sont des naines rouges : de petites étoiles froides, trop faibles pour être vues sans télescope, alors que ce sont les étoiles les plus courantes de la galaxie. Seules quelques-unes, comme Alpha du Centaure, Sirius et Procyon, sont brillantes. La lumière de la plus proche met plus de quatre ans à nous parvenir ; l’engin spatial le plus rapide jamais construit mettrait des dizaines de milliers d’années pour y arriver.',
  moreBefore: 'L’éclat et la distance des étoiles les plus brillantes sont sur ',
  brightLink: 'la page des étoiles les plus brillantes (en anglais)',
  moreMiddle: ', et le temps que met leur lumière sur ',
  lightLink: 'la page du temps de trajet de la lumière (en anglais)',
  moreAfter: '.',
  credit:
    'Systèmes, distances et magnitudes tirés de la liste RECONS des étoiles proches et de Gaia, tels que résumés dans la liste des étoiles les plus proches de Wikipédia (vérifiée le 31 décembre 2026) ; Sirius d’après Hipparcos ; objets WISE et Luhman d’après la mission WISE de la NASA. Les constellations et la visibilité depuis votre lieu sont calculées dans votre navigateur avec astronomy-engine.',
  names: {
    'Alpha Centauri (incl. Proxima)': 'Alpha du Centaure (avec Proxima)',
    'Barnard’s Star': 'Étoile de Barnard',
    'Epsilon Eridani': 'Epsilon de l’Éridan',
    'Epsilon Indi': 'Epsilon de l’Indien',
    'Tau Ceti': 'Tau de la Baleine',
    'Luyten’s Star': 'Étoile de Luyten',
    'Teegarden’s Star': 'Étoile de Teegarden',
    'Kapteyn’s Star': 'Étoile de Kapteyn',
  },
  kinds: {
    'Alpha Centauri (incl. Proxima)': 'Trois étoiles : deux semblables au Soleil et la naine rouge Proxima, qui a au moins une planète',
    'Barnard’s Star': 'Naine rouge ; elle traverse le ciel plus vite que toute autre étoile',
    'Luhman 16': 'Un couple de naines brunes, découvert en 2013',
    'WISE 0855−0714': 'La naine brune la plus froide connue, à peu près aussi froide que le pôle Nord',
    'Wolf 359': 'Naine rouge',
    'Lalande 21185': 'Naine rouge avec au moins une planète',
    Sirius: 'L’étoile la plus brillante du ciel nocturne, avec une naine blanche pour compagne',
    'Luyten 726-8': 'Un couple de naines rouges à éruptions (UV Ceti et BL Ceti)',
    'Ross 154': 'Naine rouge',
    'Ross 248': 'Naine rouge ; dans environ 36 000 ans, ce sera l’étoile la plus proche',
    'Epsilon Eridani': 'Jeune étoile orange avec un disque de poussière et probablement une planète',
    'Lacaille 9352': 'Naine rouge',
    'Ross 128': 'Naine rouge calme avec une planète de la taille de la Terre',
    'EZ Aquarii': 'Trois naines rouges',
    '61 Cygni': 'Deux étoiles orange ; la première étoile dont on a mesuré la distance, en 1838',
    Procyon: 'Étoile blanche brillante avec une naine blanche pour compagne',
    'Struve 2398': 'Deux naines rouges',
    'Groombridge 34': 'Deux naines rouges',
    'DX Cancri': 'Une petite naine rouge peu lumineuse, à éruptions',
    'Epsilon Indi': 'Étoile orange avec deux naines brunes pour compagnes et une planète géante',
    'Tau Ceti': 'Étoile semblable au Soleil, avec plusieurs planètes possibles',
    'GJ 1061': 'Naine rouge avec trois planètes découvertes en 2019',
    'YZ Ceti': 'Naine rouge avec trois petites planètes',
    'Luyten’s Star': 'Naine rouge avec des planètes, dont une dans la zone où l’eau pourrait être liquide',
    'Teegarden’s Star': 'Naine rouge très faible, découverte seulement en 2003, avec des planètes de la masse de la Terre',
    'Kapteyn’s Star': 'Une vieille sous-naine rouge venue du halo de la galaxie, qui file très vite',
    'Lacaille 8760': 'La naine rouge la plus brillante de notre ciel, à la limite de ce que l’œil voit par un ciel parfait',
  },
  faqHeading: 'Questions fréquentes',
  faq: [
    {
      q: 'Quelle est l’étoile la plus proche de la Terre ?',
      a: 'Après le Soleil, Proxima du Centaure, à environ 4,24 années-lumière. C’est une petite naine rouge trop faible pour être vue sans télescope, qui fait partie du système d’Alpha du Centaure, dont les deux étoiles les plus brillantes sont à environ 4,37 années-lumière.',
    },
    {
      q: 'Combien de temps faudrait-il pour atteindre l’étoile la plus proche ?',
      a: 'Voyager 1, qui file à environ 17 km par seconde, mettrait environ 75 000 ans pour parcourir la distance jusqu’à Proxima du Centaure.',
    },
    {
      q: 'Combien d’étoiles y a-t-il à moins de 13 années-lumière ?',
      a: '27 systèmes stellaires, en comptant une seule fois chaque étoile double ou triple et chaque couple de naines brunes. Seuls sept sont assez brillants pour être vus sans télescope : Alpha du Centaure, Sirius, Epsilon de l’Éridan, 61 Cygni, Procyon, Epsilon de l’Indien et Tau de la Baleine. Les autres sont surtout de faibles naines rouges.',
    },
  ],
};

export const NEAREST_STARS_MESSAGES: Record<Locale, NearestStarsMessages> = { en, es, pt, de, fr };
