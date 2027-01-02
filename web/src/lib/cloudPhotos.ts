// Licensed photos for /cloud-types, from Wikimedia Commons. Each one is credited on the page with its
// author, licence and a link to its file page (the licences require it). Add a photo only after checking
// its file page: the licence must allow commercial use (CC0, public domain, CC BY or CC BY-SA; never NC or
// GFDL-only). Resized copies of CC BY-SA photos stay under CC BY-SA. Types without a photo keep the sketch.
import type { Locale } from '../i18n/locales';

export interface CloudPhoto {
  src: string;
  width: number;
  height: number;
  author: string;
  license: 'CC BY-SA 2.5' | 'CC BY-SA 3.0' | 'CC BY-SA 4.0' | 'CC BY 4.0' | 'CC0' | 'Public domain';
  file: string; // Commons file page
  alt: Record<Locale, string>;
}

export const LICENSE_URLS: Record<CloudPhoto['license'], string | null> = {
  'CC BY-SA 2.5': 'https://creativecommons.org/licenses/by-sa/2.5/',
  'CC BY-SA 3.0': 'https://creativecommons.org/licenses/by-sa/3.0/',
  'CC BY-SA 4.0': 'https://creativecommons.org/licenses/by-sa/4.0/',
  'CC BY 4.0': 'https://creativecommons.org/licenses/by/4.0/',
  CC0: 'https://creativecommons.org/publicdomain/zero/1.0/',
  'Public domain': null,
};

export const CLOUD_PHOTOS: Partial<Record<string, CloudPhoto>> = {
  cirrus: {
    src: '/images/clouds/cirrus.webp',
    width: 480,
    height: 360,
    author: 'Rasbak',
    license: 'CC BY-SA 3.0',
    file: 'https://commons.wikimedia.org/wiki/File:Wolken_cirrus_(3).jpg',
    alt: {
      en: 'Thin white streaks of cirrus cloud brushed across a blue sky, with trees at the edges.',
      es: 'Finas estelas blancas de cirros extendidas por un cielo azul, con árboles en los bordes.',
      pt: 'Finos riscos brancos de cirros espalhados por um céu azul, com árvores nas bordas.',
      de: 'Dünne weiße Schlieren von Cirruswolken an einem blauen Himmel, am Rand Bäume.',
      fr: 'Fines traînées blanches de cirrus étirées dans un ciel bleu, avec des arbres sur les côtés.',
    },
  },
  cirrostratus: {
    src: '/images/clouds/cirrostratus.webp',
    width: 480,
    height: 360,
    author: 'Simon Eugster',
    license: 'CC BY-SA 2.5',
    file: 'https://commons.wikimedia.org/wiki/File:Clouds_CH7.jpg',
    alt: {
      en: 'A thin, milky veil of cirrostratus across the sky, with the Sun shining through and part of a faint halo beside it.',
      es: 'Un velo fino y lechoso de cirrostratos cubre el cielo; el Sol brilla a través y a su lado se ve parte de un halo tenue.',
      pt: 'Um véu fino e leitoso de cirrostratos cobre o céu; o Sol brilha através dele e ao lado aparece parte de um halo suave.',
      de: 'Ein dünner, milchiger Schleier aus Cirrostratus am Himmel; die Sonne scheint hindurch, daneben ein Teil eines schwachen Halos.',
      fr: 'Un voile fin et laiteux de cirrostratus couvre le ciel ; le Soleil brille au travers, avec une partie d’un halo pâle à côté.',
    },
  },
  cumulus: {
    src: '/images/clouds/cumulus.webp',
    width: 480,
    height: 360,
    author: 'Rasbak',
    license: 'CC BY-SA 3.0',
    file: 'https://commons.wikimedia.org/wiki/File:Cumulus_humilis.jpg',
    alt: {
      en: 'Small, puffy white cumulus clouds with flat bases scattered across a blue sky above a line of trees.',
      es: 'Pequeños cúmulos blancos y esponjosos, de base plana, repartidos por un cielo azul sobre una hilera de árboles.',
      pt: 'Pequenos cúmulos brancos e fofos, de base plana, espalhados por um céu azul acima de uma fileira de árvores.',
      de: 'Kleine, bauschige weiße Cumuluswolken mit flacher Unterseite, verstreut über einen blauen Himmel oberhalb einer Baumreihe.',
      fr: 'Petits cumulus blancs et cotonneux à la base plate, éparpillés dans un ciel bleu au-dessus d’une rangée d’arbres.',
    },
  },
  altocumulus: {
    src: '/images/clouds/altocumulus.webp',
    width: 480,
    height: 360,
    author: 'Jean-Pol GRANDMONT',
    license: 'CC BY 4.0',
    file: 'https://commons.wikimedia.org/wiki/File:Alto-cumulus_flocus_-_Havr%C3%A9_(1).JPG',
    alt: {
      en: 'Rows of rounded white and grey altocumulus clumps fill a blue evening sky, with the sunset glowing low behind rooftops.',
      es: 'Filas de grumos redondeados de altocúmulos, blancos y grises, llenan un cielo azul de atardecer, con el ocaso brillando tras los tejados.',
      pt: 'Fileiras de tufos arredondados de altocúmulos, brancos e cinzentos, enchem um céu azul de fim de tarde, com o pôr do sol brilhando atrás dos telhados.',
      de: 'Reihen runder weißer und grauer Altocumulus-Ballen füllen einen blauen Abendhimmel, tief hinter den Dächern glüht der Sonnenuntergang.',
      fr: 'Des rangées de flocons arrondis d’altocumulus, blancs et gris, remplissent un ciel bleu du soir, le coucher de soleil rougeoyant derrière les toits.',
    },
  },
  altostratus: {
    src: '/images/clouds/altostratus.webp',
    width: 480,
    height: 360,
    author: 'Simon Eugster',
    license: 'CC BY-SA 3.0',
    file: 'https://commons.wikimedia.org/wiki/File:Sun_through_Altostratus.JPG',
    alt: {
      en: 'A smooth grey sheet of altostratus covers the sky; the Sun shows as a dim disc, as if behind frosted glass, above snowy roofs and bare trees.',
      es: 'Una capa gris y lisa de altoestratos cubre el cielo; el Sol se ve como un disco pálido, como tras un cristal esmerilado, sobre tejados nevados y árboles sin hojas.',
      pt: 'Uma camada cinzenta e lisa de altoestratos cobre o céu; o Sol aparece como um disco pálido, como atrás de um vidro fosco, sobre telhados com neve e árvores sem folhas.',
      de: 'Eine glatte graue Altostratus-Schicht bedeckt den Himmel; die Sonne erscheint als matte Scheibe wie hinter Milchglas, über verschneiten Dächern und kahlen Bäumen.',
      fr: 'Une nappe grise et lisse d’altostratus couvre le ciel ; le Soleil apparaît comme un disque pâle, comme derrière un verre dépoli, au-dessus de toits enneigés et d’arbres nus.',
    },
  },
  nimbostratus: {
    src: '/images/clouds/nimbostratus.webp',
    width: 480,
    height: 360,
    author: 'Simon Eugster',
    license: 'CC BY-SA 3.0',
    file: 'https://commons.wikimedia.org/wiki/File:Ns1.jpg',
    alt: {
      en: 'A thick, pale grey nimbostratus layer hides the sky on a rainy day, with darker ragged patches below it and a misty, grey horizon.',
      es: 'Una capa espesa de nimboestratos, de gris pálido, oculta el cielo en un día de lluvia, con jirones más oscuros debajo y un horizonte gris y brumoso.',
      pt: 'Uma camada espessa de nimbostratos, cinza-clara, esconde o céu num dia de chuva, com farrapos mais escuros por baixo e um horizonte cinzento e enevoado.',
      de: 'Eine dicke, hellgraue Nimbostratus-Schicht verdeckt an einem Regentag den Himmel, darunter dunklere Fetzen, am Horizont grauer Dunst.',
      fr: 'Une épaisse couche de nimbostratus gris pâle masque le ciel un jour de pluie, avec des lambeaux plus sombres dessous et un horizon gris et brumeux.',
    },
  },
  stratocumulus: {
    src: '/images/clouds/stratocumulus.webp',
    width: 480,
    height: 360,
    author: 'Simon Eugster',
    license: 'CC BY-SA 3.0',
    file: 'https://commons.wikimedia.org/wiki/File:Cirrocumulus_lacunosus_behind_Stratocumulus.jpg',
    alt: {
      en: 'Lumpy grey and white stratocumulus clouds with gaps of blue sky; through the gaps, much smaller, higher cirrocumulus ripples show.',
      es: 'Estratocúmulos grumosos, grises y blancos, con claros de cielo azul; por los huecos se ven ondas mucho más pequeñas y altas de cirrocúmulos.',
      pt: 'Estratocúmulos encaroçados, cinzentos e brancos, com abertas de céu azul; pelas abertas veem-se ondulações muito menores e mais altas de cirrocúmulos.',
      de: 'Klumpige graue und weiße Stratocumuluswolken mit blauen Lücken; durch die Lücken sind viel kleinere, höhere Cirrocumulus-Rippel zu sehen.',
      fr: 'Des stratocumulus grumeleux, gris et blancs, avec des trouées de ciel bleu ; par les trouées on voit des ondulations de cirrocumulus bien plus petites et plus hautes.',
    },
  },
  stratus: {
    src: '/images/clouds/stratus.webp',
    width: 480,
    height: 360,
    author: 'Simon Eugster',
    license: 'CC BY-SA 3.0',
    file: 'https://commons.wikimedia.org/wiki/File:St1.jpg',
    alt: {
      en: 'A flat, even grey stratus layer covers the whole sky above a dark line of fir trees, like fog that has lifted off the ground.',
      es: 'Una capa de estratos gris, plana y uniforme, cubre todo el cielo sobre una hilera oscura de abetos, como una niebla que se ha levantado del suelo.',
      pt: 'Uma camada de estratos cinzenta, plana e uniforme, cobre todo o céu sobre uma fileira escura de abetos, como nevoeiro que se levantou do chão.',
      de: 'Eine flache, gleichmäßig graue Stratus-Schicht bedeckt den ganzen Himmel über einer dunklen Reihe von Tannen, wie vom Boden gehobener Nebel.',
      fr: 'Une couche de stratus grise, plate et uniforme, couvre tout le ciel au-dessus d’une rangée sombre de sapins, comme un brouillard qui s’est levé du sol.',
    },
  },
  cirrocumulus: {
    src: '/images/clouds/cirrocumulus.webp',
    width: 480,
    height: 360,
    author: 'Famartin',
    license: 'CC BY-SA 4.0',
    file: 'https://commons.wikimedia.org/wiki/File:2021-11-27_15_52_16_Cirrocumulus_%22Mackeral_sky%22_above_the_Franklin_Farm_section_of_Oak_Hill,_Fairfax_County,_Virginia.jpg',
    alt: {
      en: 'A high sheet of cirrocumulus: tiny white grains and ripples in rows across a blue sky, the pattern called a mackerel sky.',
      es: 'Una capa alta de cirrocúmulos: granos y ondas blancos diminutos en filas sobre un cielo azul, el dibujo llamado cielo aborregado.',
      pt: 'Uma camada alta de cirrocúmulos: grãos e ondulações brancos minúsculos em fileiras num céu azul, o padrão chamado céu encarneirado.',
      de: 'Eine hohe Cirrocumulus-Schicht: winzige weiße Körnchen und Rippel in Reihen an einem blauen Himmel, die sogenannten Schäfchenwolken.',
      fr: 'Une nappe élevée de cirrocumulus : minuscules grains et ondulations blancs en rangées dans un ciel bleu, le motif appelé ciel pommelé.',
    },
  },
  cumulonimbus: {
    src: '/images/clouds/cumulonimbus.webp',
    width: 480,
    height: 360,
    author: 'Famartin',
    license: 'CC BY-SA 4.0',
    file: 'https://commons.wikimedia.org/wiki/File:2023-06-25_13_19_51_View_up_towards_the_anvil_of_a_cumulonimbus_cloud_from_Mountain_View_Road_in_the_Mountainview_section_of_Ewing_Township,_Mercer_County,_New_Jersey.jpg',
    alt: {
      en: 'A towering cumulonimbus seen from below: dark grey cauliflower-like masses on the left and a white, streaky anvil top spreading across the sky.',
      es: 'Un cumulonimbo imponente visto desde abajo: masas gris oscuro con forma de coliflor a la izquierda y un yunque blanco y estriado extendiéndose por el cielo.',
      pt: 'Um cumulonimbo imponente visto de baixo: massas cinza-escuras em forma de couve-flor à esquerda e uma bigorna branca e estriada espalhando-se pelo céu.',
      de: 'Ein hoch aufragender Cumulonimbus von unten: dunkelgraue, blumenkohlartige Massen links und ein weißer, faseriger Amboss, der sich über den Himmel ausbreitet.',
      fr: 'Un cumulonimbus imposant vu d’en dessous : masses gris foncé en chou-fleur à gauche et une enclume blanche et striée qui s’étale dans le ciel.',
    },
  },
};

export const PHOTO_WORD: Record<Locale, string> = { en: 'Photo', es: 'Foto', pt: 'Foto', de: 'Foto', fr: 'Photo' };
