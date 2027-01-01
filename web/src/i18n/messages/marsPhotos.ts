/** Latest Mars rover photos (/mars-rover-photos and twins). */
import type { Faq } from '../../lib/faqs';
import type { Locale } from '../locales';
import { formats } from '../format';
import { dtf, longDay } from '../batches/t06Format';

type Rover = 'Perseverance' | 'Curiosity';

export interface MarsPhotosMessages {
  path: string;
  metaTitle: string;
  description: string;
  crumb: string;
  title: string;
  lede: string;
  todayHeading: string;
  site: (en: string) => string;
  todayAt: (rover: Rover, site: string) => string;
  solBig: (sol: number) => string;
  localTime: (hhmm: string) => string;
  roverGroup: string;
  loading: string;
  unavailable: string;
  failed: string;
  retry: string;
  latest: (rover: Rover, sol: number, taken: string) => string;
  cameraGroup: string;
  allCameras: (n: number) => string;
  /** Camera name from the English one the feed parser makes ("Navigation camera, left"). */
  cam: (en: string) => string;
  imgAlt: (rover: Rover, cam: string, sol: number) => string;
  caption: (cam: string, sol: number, taken: string) => string;
  day: (d: Date) => string;
  convHeading: string;
  convIntro: string;
  rover: string;
  sol: string;
  earthDate: string;
  solSpan: (rover: Rover, sol: number) => [string, string, string];
  spanStart: (d: Date) => string;
  badSol: string;
  dateToSol: (d: Date, sol: number, rover: Rover) => [string, string, string];
  landedOn: (rover: Rover, d: Date) => string;
  aboutHeading: string;
  about1: string;
  about2: string;
  about3: string;
  credit: string;
  faq: Faq[];
}

const enDay = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
const enSpan = new Intl.DateTimeFormat('en-US', {
  weekday: 'short',
  month: 'short',
  day: 'numeric',
  year: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
  timeZone: 'UTC',
  timeZoneName: 'short',
});
const enLong = new Intl.DateTimeFormat('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' });

const en: MarsPhotosMessages = {
  path: '/mars-rover-photos',
  metaTitle: 'Latest Mars rover photos from Perseverance and Curiosity',
  description:
    'The newest raw pictures from NASA\u2019s Perseverance and Curiosity rovers, by camera, plus what sol it is on Mars today and a sol to date converter.',
  crumb: 'Mars rover photos',
  title: 'Latest photos from Mars',
  lede: 'The newest raw pictures sent back by NASA’s Perseverance and Curiosity rovers, usually within a day or two of being taken on Mars.',
  todayHeading: 'What sol it is on Mars now',
  site: (s) => s,
  todayAt: (r, s) => `${r} in ${s} today`,
  solBig: (n) => `Sol ${n.toLocaleString('en-US')}`,
  localTime: (t) => `Local time there: ${t} (Mars mean solar time)`,
  roverGroup: 'Rover',
  loading: 'Downloading pictures from Mars…',
  unavailable: 'Rover pictures are unavailable',
  failed: '',
  retry: 'Try again',
  latest: (r, sol, taken) => `${r}’s latest: sol ${sol} (Mars day ${sol} of the mission), taken ${taken}.`,
  cameraGroup: 'Camera',
  allCameras: (n) => `All cameras (${n})`,
  cam: (c) => c,
  imgAlt: (r, c, sol) => `${r} ${c} image, sol ${sol}`,
  caption: (c, sol, taken) => `${c}, sol ${sol}${taken ? ` · ${taken}` : ''}`,
  day: (d) => enDay.format(d),
  convHeading: 'Sol to Earth date converter',
  convIntro: 'Every raw picture is labelled with the sol it was taken on. Turn a sol into an Earth date, or a date into the rover’s sol.',
  rover: 'Rover',
  sol: 'Sol',
  earthDate: 'Earth date',
  solSpan: (r, sol) => [`${r}’s sol ${sol} ran from `, ' to ', '.'],
  spanStart: (d) => enSpan.format(d),
  badSol: 'Type a whole number of sols from 0 up.',
  dateToSol: (d, sol, r) => [`At noon UTC on ${enLong.format(d)} it was `, `sol ${sol}`, ` for ${r}.`],
  landedOn: (r, d) => `${r} landed on ${enLong.format(d)}; pick a later date.`,
  aboutHeading: 'About these pictures',
  about1:
    'These are raw images, straight from the rovers: many are black and white, some are small thumbnails or engineering shots, and colours are not corrected. A sol is a Martian day, 24 hours and 40 minutes. Curiosity has been exploring Gale Crater since 2012; Perseverance has been in Jezero Crater since 2021, collecting rock samples for a future return to Earth.',
  about2:
    'Each rover counts sols from its landing day, sol 0, and a new sol starts at local midnight at its site, so the two rovers’ sols change at different moments. We work them out with the Mars Sol Date, the same clock NASA’s Mars24 uses; local time is mean solar time, which can differ from a sundial by up to about 50 minutes over the Martian year.',
  about3:
    'See what sunset looks like there on [sunrise on other planets](/sunrise-on-other-planets), and where Mars is now on the [solar system map](/planetary-positions).',
  credit: 'Images: NASA/JPL-Caltech (Perseverance) and NASA/JPL-Caltech/MSSS (Curiosity), public raw image releases. Tap an image for NASA’s full page.',
  faq: [],
};

function local(l: Exclude<Locale, 'en'>, cams: [string, string][], sides: [string, string]) {
  const f = formats(l);
  const span = dtf(l, { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit', timeZone: 'UTC' });
  return {
    f,
    day: (d: Date) => dtf(l, { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }).format(d),
    spanStart: (d: Date) => `${span.format(d)} UTC`,
    long: (d: Date) => longDay(l, d, 'UTC'),
    cam: (c: string) => {
      let out = c;
      for (const [e, t] of cams) if (out.startsWith(e)) out = t + out.slice(e.length);
      return out.replace(/, left$/, `, ${sides[0]}`).replace(/, right$/, `, ${sides[1]}`);
    },
  };
}

const es: MarsPhotosMessages = (() => {
  const x = local(
    'es',
    [
      ['Navigation camera', 'Cámara de navegación'],
      ['Front hazard camera', 'Cámara de obstáculos delantera'],
      ['Rear hazard camera', 'Cámara de obstáculos trasera'],
    ],
    ['izquierda', 'derecha'],
  );
  return {
    path: '/es/fotos-de-marte',
    metaTitle: 'Últimas fotos de Marte de los rovers Perseverance y Curiosity',
    description:
      'Las imágenes en bruto más recientes de los rovers Perseverance y Curiosity de la NASA, por cámara, qué sol es hoy en Marte y un conversor de sol a fecha.',
    crumb: 'Fotos de Marte',
    title: 'Las últimas fotos de Marte',
    lede: 'Las imágenes en bruto más recientes que envían los rovers Perseverance y Curiosity de la NASA, normalmente uno o dos días después de tomarlas en Marte.',
    todayHeading: 'Qué sol es ahora en Marte',
    site: (s) => (s === 'Gale Crater' ? 'el cráter Gale' : s === 'Jezero Crater' ? 'el cráter Jezero' : s),
    todayAt: (r, s) => `${r}, hoy en ${s}`,
    solBig: (n) => `Sol ${x.f.int(n)}`,
    localTime: (t) => `Hora local allí: ${t} (hora solar media de Marte)`,
    roverGroup: 'Rover',
    loading: 'Descargando fotos de Marte…',
    unavailable: 'Las fotos de los rovers no están disponibles',
    failed: 'No se pudieron cargar las imágenes de la NASA. Inténtalo de nuevo más tarde.',
    retry: 'Volver a intentarlo',
    latest: (r, sol, taken) => `Lo último de ${r}: sol ${x.f.int(sol)} (el día marciano ${x.f.int(sol)} de la misión), tomada el ${taken}.`,
    cameraGroup: 'Cámara',
    allCameras: (n) => `Todas las cámaras (${n})`,
    cam: x.cam,
    imgAlt: (r, c, sol) => `Imagen de ${r}, ${c}, sol ${x.f.int(sol)}`,
    caption: (c, sol, taken) => `${c}, sol ${x.f.int(sol)}${taken ? ` · ${taken}` : ''}`,
    day: x.day,
    convHeading: 'Conversor de sol a fecha terrestre',
    convIntro: 'Cada imagen en bruto lleva el sol en que se tomó. Convierte un sol en una fecha terrestre, o una fecha en el sol del rover.',
    rover: 'Rover',
    sol: 'Sol',
    earthDate: 'Fecha en la Tierra',
    solSpan: (r, sol) => [`El sol ${x.f.int(sol)} de ${r} fue del `, ' al ', '.'],
    spanStart: x.spanStart,
    badSol: 'Escribe un número entero de soles, de 0 en adelante.',
    dateToSol: (d, sol, r) => [`A mediodía UTC del ${x.long(d)} era el `, `sol ${x.f.int(sol)}`, ` para ${r}.`],
    landedOn: (r, d) => `${r} se posó en Marte el ${x.long(d)}; elige una fecha posterior.`,
    aboutHeading: 'Sobre estas imágenes',
    about1:
      'Son imágenes en bruto, tal como llegan de los rovers: muchas son en blanco y negro, algunas son miniaturas o tomas técnicas, y los colores no están corregidos. Un sol es un día marciano, de 24 horas y 40 minutos. Curiosity explora el cráter Gale desde 2012; Perseverance está en el cráter Jezero desde 2021, recogiendo muestras de roca para traerlas algún día a la Tierra.',
    about2:
      'Cada rover cuenta los soles desde el día de su llegada, el sol 0, y cada sol empieza a medianoche local en su zona, así que los soles de los dos rovers cambian en momentos distintos. Los calculamos con la fecha solar de Marte (Mars Sol Date), el mismo reloj que usa Mars24 de la NASA; la hora local es la hora solar media, que puede diferir de un reloj de sol hasta unos 50 minutos a lo largo del año marciano.',
    about3:
      'Mira cómo es la puesta de Sol allí en [amaneceres en otros planetas (en inglés)](/sunrise-on-other-planets) y dónde está Marte ahora en el [mapa del sistema solar (en inglés)](/planetary-positions).',
    credit: 'Imágenes: NASA/JPL-Caltech (Perseverance) y NASA/JPL-Caltech/MSSS (Curiosity), publicaciones de imágenes en bruto. Toca una imagen para ver la página completa de la NASA.',
    faq: [
      {
        q: '¿Qué rovers hay ahora en Marte?',
        a: 'Curiosity, de la NASA, que llegó al cráter Gale en 2012, y Perseverance, que llegó al cráter Jezero en 2021. El chino Zhurong se posó en 2021, pero está inactivo desde 2022.',
      },
      {
        q: '¿Por qué algunas fotos de Marte son en blanco y negro?',
        a: 'Las cámaras de navegación y de obstáculos son monocromas, y son las que toman la mayoría de las imágenes. Las fotos en color salen de las cámaras científicas.',
      },
      {
        q: '¿Qué sol es hoy en Marte?',
        a: 'Cada rover cuenta sus propios soles desde el día de llegada, el sol 0, así que Curiosity y Perseverance van por números distintos. Las tarjetas de arriba muestran el sol de hoy y la hora local de cada rover, y el conversor pasa cualquier sol a una fecha terrestre.',
      },
      {
        q: '¿Cuánto dura un día en Marte?',
        a: 'Un sol dura 24 horas, 39 minutos y 35 segundos, así que la hora de Marte se retrasa unos 40 minutos cada día terrestre. Un año marciano tiene 668,6 soles, casi dos años terrestres.',
      },
    ],
  };
})();

const pt: MarsPhotosMessages = (() => {
  const x = local(
    'pt',
    [
      ['Navigation camera', 'Câmera de navegação'],
      ['Front hazard camera', 'Câmera de obstáculos dianteira'],
      ['Rear hazard camera', 'Câmera de obstáculos traseira'],
    ],
    ['esquerda', 'direita'],
  );
  return {
    path: '/pt/fotos-de-marte',
    metaTitle: 'Fotos de Marte mais recentes dos rovers Perseverance e Curiosity',
    description:
      'As imagens brutas mais recentes dos rovers Perseverance e Curiosity, da NASA, por câmera, que sol é hoje em Marte e um conversor de sol para data.',
    crumb: 'Fotos de Marte',
    title: 'As fotos mais recentes de Marte',
    lede: 'As imagens brutas mais recentes enviadas pelos rovers Perseverance e Curiosity, da NASA, geralmente um ou dois dias depois de feitas em Marte.',
    todayHeading: 'Que sol é agora em Marte',
    site: (s) => (s === 'Gale Crater' ? 'na cratera Gale' : s === 'Jezero Crater' ? 'na cratera Jezero' : s),
    todayAt: (r, s) => `${r}, hoje ${s}`,
    solBig: (n) => `Sol ${x.f.int(n)}`,
    localTime: (t) => `Hora local lá: ${t} (hora solar média de Marte)`,
    roverGroup: 'Rover',
    loading: 'Baixando fotos de Marte…',
    unavailable: 'As fotos dos rovers não estão disponíveis',
    failed: 'Não foi possível carregar as imagens da NASA. Tente de novo mais tarde.',
    retry: 'Tentar de novo',
    latest: (r, sol, taken) => `Mais recentes do ${r}: sol ${x.f.int(sol)} (o ${x.f.int(sol)}º dia marciano da missão), feitas em ${taken}.`,
    cameraGroup: 'Câmera',
    allCameras: (n) => `Todas as câmeras (${n})`,
    cam: x.cam,
    imgAlt: (r, c, sol) => `Imagem do ${r}, ${c}, sol ${x.f.int(sol)}`,
    caption: (c, sol, taken) => `${c}, sol ${x.f.int(sol)}${taken ? ` · ${taken}` : ''}`,
    day: x.day,
    convHeading: 'Conversor de sol para data na Terra',
    convIntro: 'Cada imagem bruta traz o sol em que foi feita. Converta um sol numa data da Terra, ou uma data no sol do rover.',
    rover: 'Rover',
    sol: 'Sol',
    earthDate: 'Data na Terra',
    solSpan: (r, sol) => [`O sol ${x.f.int(sol)} do ${r} foi de `, ' a ', '.'],
    spanStart: x.spanStart,
    badSol: 'Digite um número inteiro de sóis, a partir de 0.',
    dateToSol: (d, sol, r) => [`Ao meio-dia UTC de ${x.long(d)}, era o `, `sol ${x.f.int(sol)}`, ` do ${r}.`],
    landedOn: (r, d) => `O ${r} pousou em ${x.long(d)}; escolha uma data posterior.`,
    aboutHeading: 'Sobre estas imagens',
    about1:
      'São imagens brutas, direto dos rovers: muitas são em preto e branco, algumas são miniaturas ou registros técnicos, e as cores não são corrigidas. Um sol é um dia marciano, de 24 horas e 40 minutos. O Curiosity explora a cratera Gale desde 2012; o Perseverance está na cratera Jezero desde 2021, coletando amostras de rocha para um futuro retorno à Terra.',
    about2:
      'Cada rover conta os sóis a partir do dia do pouso, o sol 0, e um novo sol começa à meia-noite local no seu local, então os sóis dos dois rovers mudam em momentos diferentes. Nós os calculamos com a data solar de Marte (Mars Sol Date), o mesmo relógio usado pelo Mars24 da NASA; a hora local é a hora solar média, que pode diferir de um relógio de sol em até cerca de 50 minutos ao longo do ano marciano.',
    about3:
      'Veja como é o pôr do Sol lá em [nascer do Sol em outros planetas (em inglês)](/sunrise-on-other-planets) e onde Marte está agora no [mapa do Sistema Solar (em inglês)](/planetary-positions).',
    credit: 'Imagens: NASA/JPL-Caltech (Perseverance) e NASA/JPL-Caltech/MSSS (Curiosity), divulgações públicas de imagens brutas. Toque numa imagem para ver a página completa da NASA.',
    faq: [
      {
        q: 'Quais rovers estão em Marte agora?',
        a: 'O Curiosity, da NASA, que pousou na cratera Gale em 2012, e o Perseverance, que pousou na cratera Jezero em 2021. O chinês Zhurong pousou em 2021, mas está inativo desde 2022.',
      },
      {
        q: 'Por que algumas fotos de Marte são em preto e branco?',
        a: 'As câmeras de navegação e de obstáculos são monocromáticas, e são elas que fazem a maioria das imagens. As fotos coloridas vêm das câmeras científicas.',
      },
      {
        q: 'Que sol é hoje em Marte?',
        a: 'Cada rover conta os próprios sóis desde o dia do pouso, o sol 0, então Curiosity e Perseverance estão em números diferentes. Os cartões no alto da página mostram o sol de hoje e a hora local de cada rover, e o conversor transforma qualquer sol numa data da Terra.',
      },
      {
        q: 'Quanto dura um dia em Marte?',
        a: 'Um sol tem 24 horas, 39 minutos e 35 segundos, então a hora de Marte atrasa cerca de 40 minutos a cada dia da Terra. Um ano marciano tem 668,6 sóis, quase dois anos terrestres.',
      },
    ],
  };
})();

const de: MarsPhotosMessages = (() => {
  const x = local(
    'de',
    [
      ['Navigation camera', 'Navigationskamera'],
      ['Front hazard camera', 'Vordere Gefahrenkamera'],
      ['Rear hazard camera', 'Hintere Gefahrenkamera'],
    ],
    ['links', 'rechts'],
  );
  return {
    path: '/de/mars-rover-bilder',
    metaTitle: 'Neueste Bilder vom Mars: Rover Perseverance und Curiosity',
    description:
      'Die neuesten Rohbilder der NASA-Rover Perseverance und Curiosity nach Kamera, welcher Sol heute auf dem Mars ist und ein Umrechner von Sol in Datum.',
    crumb: 'Bilder vom Mars',
    title: 'Die neuesten Bilder vom Mars',
    lede: 'Die neuesten Rohbilder der NASA-Rover Perseverance und Curiosity, meist ein bis zwei Tage nach der Aufnahme auf dem Mars.',
    todayHeading: 'Welcher Sol gerade auf dem Mars ist',
    site: (s) => (s === 'Gale Crater' ? 'im Gale-Krater' : s === 'Jezero Crater' ? 'im Jezero-Krater' : s),
    todayAt: (r, s) => `${r} heute ${s}`,
    solBig: (n) => `Sol ${x.f.int(n)}`,
    localTime: (t) => `Ortszeit dort: ${t} (mittlere Sonnenzeit auf dem Mars)`,
    roverGroup: 'Rover',
    loading: 'Bilder vom Mars werden geladen …',
    unavailable: 'Die Rover-Bilder sind nicht verfügbar',
    failed: 'Die Bilder der NASA konnten nicht geladen werden. Versuchen Sie es später noch einmal.',
    retry: 'Erneut versuchen',
    latest: (r, sol, taken) => `Das Neueste von ${r}: Sol ${x.f.int(sol)} (Marstag ${x.f.int(sol)} der Mission), aufgenommen am ${taken}.`,
    cameraGroup: 'Kamera',
    allCameras: (n) => `Alle Kameras (${n})`,
    cam: x.cam,
    imgAlt: (r, c, sol) => `Bild von ${r}, ${c}, Sol ${x.f.int(sol)}`,
    caption: (c, sol, taken) => `${c}, Sol ${x.f.int(sol)}${taken ? ` · ${taken}` : ''}`,
    day: x.day,
    convHeading: 'Umrechner von Sol in Erddatum',
    convIntro: 'Jedes Rohbild trägt den Sol, an dem es aufgenommen wurde. Rechnen Sie einen Sol in ein Erddatum um oder ein Datum in den Sol des Rovers.',
    rover: 'Rover',
    sol: 'Sol',
    earthDate: 'Datum auf der Erde',
    solSpan: (r, sol) => [`Sol ${x.f.int(sol)} von ${r} dauerte von `, ' bis ', '.'],
    spanStart: x.spanStart,
    badSol: 'Geben Sie eine ganze Zahl von Sols ab 0 ein.',
    dateToSol: (d, sol, r) => [`Am ${x.long(d)} um 12:00 Uhr UTC war für ${r} `, `Sol ${x.f.int(sol)}`, '.'],
    landedOn: (r, d) => `${r} ist am ${x.long(d)} gelandet; wählen Sie ein späteres Datum.`,
    aboutHeading: 'Über diese Bilder',
    about1:
      'Das sind Rohbilder, direkt von den Rovern: Viele sind schwarz-weiß, manche sind kleine Vorschaubilder oder technische Aufnahmen, und die Farben sind nicht korrigiert. Ein Sol ist ein Marstag von 24 Stunden und 40 Minuten. Curiosity erkundet seit 2012 den Gale-Krater; Perseverance ist seit 2021 im Jezero-Krater und sammelt Gesteinsproben für eine spätere Rückkehr zur Erde.',
    about2:
      'Jeder Rover zählt die Sols ab seinem Landetag, Sol 0, und ein neuer Sol beginnt um Mitternacht Ortszeit an seinem Standort, deshalb wechseln die Sols der beiden Rover zu verschiedenen Zeitpunkten. Wir berechnen sie mit dem Mars Sol Date, derselben Uhr, die Mars24 der NASA verwendet; die Ortszeit ist die mittlere Sonnenzeit, die im Lauf des Marsjahres bis zu etwa 50 Minuten von einer Sonnenuhr abweichen kann.',
    about3:
      'Wie der Sonnenuntergang dort aussieht, zeigt [Sonnenaufgang auf anderen Planeten (auf Englisch)](/sunrise-on-other-planets), und wo der Mars gerade steht, die [Karte des Sonnensystems (auf Englisch)](/planetary-positions).',
    credit: 'Bilder: NASA/JPL-Caltech (Perseverance) und NASA/JPL-Caltech/MSSS (Curiosity), öffentlich freigegebene Rohbilder. Tippen Sie auf ein Bild für die vollständige Seite der NASA.',
    faq: [
      {
        q: 'Welche Rover sind gerade auf dem Mars?',
        a: 'Curiosity von der NASA, 2012 im Gale-Krater gelandet, und Perseverance, 2021 im Jezero-Krater gelandet. Chinas Zhurong landete 2021, ist aber seit 2022 inaktiv.',
      },
      {
        q: 'Warum sind manche Marsbilder schwarz-weiß?',
        a: 'Die Navigations- und Gefahrenkameras sind monochrom, und sie machen die meisten Bilder. Die Farbfotos stammen von den wissenschaftlichen Kameras.',
      },
      {
        q: 'Welcher Sol ist heute auf dem Mars?',
        a: 'Jeder Rover zählt seine eigenen Sols ab dem Landetag, Sol 0, deshalb haben Curiosity und Perseverance verschiedene Nummern. Die Karten oben auf der Seite zeigen den heutigen Sol und die Ortszeit an jedem Rover, und der Umrechner macht aus jedem Sol ein Erddatum.',
      },
      {
        q: 'Wie lang ist ein Tag auf dem Mars?',
        a: 'Ein Sol dauert 24 Stunden, 39 Minuten und 35 Sekunden, deshalb verschiebt sich die Marszeit jeden Erdtag um etwa 40 Minuten. Ein Marsjahr hat 668,6 Sols, fast zwei Erdjahre.',
      },
    ],
  };
})();

const fr: MarsPhotosMessages = (() => {
  const x = local(
    'fr',
    [
      ['Navigation camera', 'Caméra de navigation'],
      ['Front hazard camera', 'Caméra d’évitement avant'],
      ['Rear hazard camera', 'Caméra d’évitement arrière'],
    ],
    ['gauche', 'droite'],
  );
  return {
    path: '/fr/photos-de-mars',
    metaTitle: 'Dernières photos de Mars des rovers Perseverance et Curiosity',
    description:
      'Les images brutes les plus récentes des rovers Perseverance et Curiosity de la NASA, par caméra, le sol du jour sur Mars et un convertisseur de sol en date.',
    crumb: 'Photos de Mars',
    title: 'Les dernières photos de Mars',
    lede: 'Les images brutes les plus récentes envoyées par les rovers Perseverance et Curiosity de la NASA, en général un ou deux jours après leur prise sur Mars.',
    todayHeading: 'Quel sol il est sur Mars en ce moment',
    site: (s) => (s === 'Gale Crater' ? 'dans le cratère Gale' : s === 'Jezero Crater' ? 'dans le cratère Jezero' : s),
    todayAt: (r, s) => `${r} aujourd’hui ${s}`,
    solBig: (n) => `Sol ${x.f.int(n)}`,
    localTime: (t) => `Heure locale là-bas : ${t} (temps solaire moyen martien)`,
    roverGroup: 'Rover',
    loading: 'Téléchargement des photos de Mars…',
    unavailable: 'Les photos des rovers ne sont pas disponibles',
    failed: 'Les images de la NASA n’ont pas pu être chargées. Réessayez plus tard.',
    retry: 'Réessayer',
    latest: (r, sol, taken) => `Les plus récentes de ${r} : sol ${x.f.int(sol)} (${x.f.int(sol)}e jour martien de la mission), prises le ${taken}.`,
    cameraGroup: 'Caméra',
    allCameras: (n) => `Toutes les caméras (${n})`,
    cam: x.cam,
    imgAlt: (r, c, sol) => `Image de ${r}, ${c}, sol ${x.f.int(sol)}`,
    caption: (c, sol, taken) => `${c}, sol ${x.f.int(sol)}${taken ? ` · ${taken}` : ''}`,
    day: x.day,
    convHeading: 'Convertisseur de sol en date terrestre',
    convIntro: 'Chaque image brute porte le numéro du sol où elle a été prise. Convertissez un sol en date terrestre, ou une date en sol du rover.',
    rover: 'Rover',
    sol: 'Sol',
    earthDate: 'Date terrestre',
    solSpan: (r, sol) => [`Le sol ${x.f.int(sol)} de ${r} a duré du `, ' au ', '.'],
    spanStart: x.spanStart,
    badSol: 'Saisissez un nombre entier de sols, à partir de 0.',
    dateToSol: (d, sol, r) => [`À midi UTC le ${x.long(d)}, c’était le `, `sol ${x.f.int(sol)}`, ` pour ${r}.`],
    landedOn: (r, d) => `${r} s’est posé le ${x.long(d)} ; choisissez une date plus tardive.`,
    aboutHeading: 'À propos de ces images',
    about1:
      'Ce sont des images brutes, telles qu’elles arrivent des rovers : beaucoup sont en noir et blanc, certaines sont des vignettes ou des prises techniques, et les couleurs ne sont pas corrigées. Un sol est un jour martien de 24 heures et 40 minutes. Curiosity explore le cratère Gale depuis 2012 ; Perseverance est dans le cratère Jezero depuis 2021, où il prélève des échantillons de roche en vue d’un futur retour sur Terre.',
    about2:
      'Chaque rover compte les sols depuis son jour d’arrivée, le sol 0, et un nouveau sol commence à minuit heure locale sur son site : les sols des deux rovers changent donc à des moments différents. Nous les calculons avec la date solaire martienne (Mars Sol Date), la même horloge que Mars24 de la NASA ; l’heure locale est le temps solaire moyen, qui peut s’écarter d’un cadran solaire d’environ 50 minutes au plus au fil de l’année martienne.',
    about3:
      'Voyez à quoi ressemble le coucher du Soleil là-bas sur [lever du Soleil sur d’autres planètes (en anglais)](/sunrise-on-other-planets), et où se trouve Mars sur la [carte du système solaire (en anglais)](/planetary-positions).',
    credit: 'Images : NASA/JPL-Caltech (Perseverance) et NASA/JPL-Caltech/MSSS (Curiosity), diffusions publiques d’images brutes. Touchez une image pour la page complète de la NASA.',
    faq: [
      {
        q: 'Quels rovers sont sur Mars en ce moment ?',
        a: 'Curiosity, de la NASA, arrivé dans le cratère Gale en 2012, et Perseverance, arrivé dans le cratère Jezero en 2021. Le rover chinois Zhurong s’est posé en 2021 mais est inactif depuis 2022.',
      },
      {
        q: 'Pourquoi certaines photos de Mars sont-elles en noir et blanc ?',
        a: 'Les caméras de navigation et d’évitement des obstacles sont monochromes, et ce sont elles qui prennent la plupart des images. Les photos en couleur viennent des caméras scientifiques.',
      },
      {
        q: 'Quel sol est-il aujourd’hui sur Mars ?',
        a: 'Chaque rover compte ses propres sols depuis son arrivée, le sol 0 : Curiosity et Perseverance n’ont donc pas le même numéro. Les cartes en haut de la page donnent le sol du jour et l’heure locale de chaque rover, et le convertisseur transforme n’importe quel sol en date terrestre.',
      },
      {
        q: 'Combien dure un jour sur Mars ?',
        a: 'Un sol dure 24 heures, 39 minutes et 35 secondes : l’heure martienne recule donc d’environ 40 minutes chaque jour terrestre. Une année martienne compte 668,6 sols, presque deux années terrestres.',
      },
    ],
  };
})();

export const MARS_PHOTOS_MESSAGES: Record<Locale, MarsPhotosMessages> = { en, es, pt, de, fr };
