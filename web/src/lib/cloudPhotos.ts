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
};

export const PHOTO_WORD: Record<Locale, string> = { en: 'Photo', es: 'Foto', pt: 'Foto', de: 'Foto', fr: 'Photo' };
