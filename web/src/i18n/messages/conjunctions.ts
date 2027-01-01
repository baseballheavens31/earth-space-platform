/** Planet conjunctions calendar (/planet-conjunctions and twins), worked out in the browser. */
import type { Locale } from '../locales';
import { faqFor, type Faq } from '../../lib/faqs';
import { sepWords } from '../../lib/skyPairs';
import { aroundTime } from '../batches/t07Format';

const w = (x: { day: string; clock: string }) => `(${x.day}, ${aroundTime(x.clock, 'pt')})`;

type Sky = 'evening' | 'morning';
type Num = (n: number, digits: number) => string;
/** A moment: the day ("Mon, Feb 3" in English, the long weekday and date elsewhere) and the clock time. */
type When = { day: string; clock: string };

export interface ConjunctionsMessages {
  path: string;
  metaTitle: string;
  description: string;
  home: string;
  planetsCrumb: string;
  crumb: string;
  title: string;
  lede: string;
  working: string;
  /** Two names; `a` may be the Moon (already in this language). */
  pair: (a: string, b: string, moon: boolean) => string;
  sep: (deg: number, num: Num) => string;
  next: (pair: string, date: string) => string;
  noNext: (place: string) => string;
  look: (sep: string, when: When, alt: number, dir: string) => string;
  listHeading: (seen: number, place: string) => string;
  faint: string;
  hidden: (n: number, glare: number) => string;
  moonHeading: string;
  moonNote: (place: string) => string;
  /** The rest of a row after the pair's name. */
  rowLine: (sep: string, moon: boolean, sky: Sky, con: string) => string;
  mags: (moon: boolean, b: string, magA: string, magB: string, binoculars: boolean, sunDeg: number) => string;
  where: (place: string, v: { when: When; alt: number; dir: string; sep: string | null; sunAlt: number } | null) => string;
  whatHeading: string;
  what1: string;
  what2: string;
  seeBefore: string;
  planetsLink: string;
  seeMiddle1: string;
  alignLink: string;
  seeMiddle2: string;
  retroLink: string;
  seeAfter: string;
  credit: (place: string) => string;
  faqHeading: string;
  faq: Faq[];
}

const en: ConjunctionsMessages = {
  path: '/planet-conjunctions',
  metaTitle: 'Planet conjunctions calendar: when planets meet in the sky',
  description:
    'When two planets, or the Moon and a planet, pass close together in the next two years: how close, morning or evening sky, and when and where to look from your place.',
  home: 'Home',
  planetsCrumb: 'The planets',
  crumb: 'Planet conjunctions',
  title: 'Planet conjunctions calendar',
  lede: 'When two planets, or the Moon and a planet, pass close together in the sky over the next two years: how close they get, in the morning or evening sky, and when and where to look from your place.',
  working: 'Working out planet positions…',
  pair: (a, b, moon) => (moon ? `The Moon and ${b}` : `${a} and ${b}`),
  sep: (d) => sepWords(d),
  next: (p, d) => `Next: ${p}, ${d}`,
  noNext: (p) => `No close planet pairings visible from ${p} in the next two years`,
  look: (s, w, a, d) => `${s}. Look around ${w.day}, ${w.clock}, ${a}° up in the ${d}.`,
  listHeading: (n, p) => `Planet pairs: ${n} you can see from ${p} in the next two years`,
  faint: 'Include Uranus and Neptune (binoculars needed)',
  hidden: (n, g) => `${n} more happen within ${g}° of the Sun, lost in its glare.`,
  moonHeading: 'The Moon passing the planets, next 12 months',
  moonNote: (p) =>
    `Within 3°. The Moon is near enough that the gap you see shifts by up to a degree with where you stand, so the separation from ${p} at the best time is given too.`,
  rowLine: (s, moon, sky, c) => `, ${s}${moon ? ' as seen from Earth’s centre' : ''}, in the ${sky} sky, in ${c}.`,
  mags: (moon, b, ma, mb, bin, sun) =>
    `${moon ? `${b} magnitude ${mb}` : `Magnitudes ${ma} and ${mb}`}${bin ? ', so you need binoculars' : ''}; ${Math.round(sun)}° from the Sun${sun < 20 ? ', low in bright twilight' : ''}.`,
  where: (p, v) =>
    v
      ? `From ${p}: best around ${v.when.day}, ${v.when.clock}, ${v.alt}° up in the ${v.dir}${v.sep ? `, ${v.sep} from there` : ''}.${v.alt < 8 ? ' Low: you need a clear, flat horizon that way.' : ''}${
          v.sunAlt > -9 ? ' The sky is still bright, so binoculars help.' : ''
        }`
      : `From ${p}: too low in the twilight to see.`,
  whatHeading: 'What a conjunction is',
  what1:
    'The planets all travel close to the same path across the sky, the ecliptic, so from time to time a faster one overtakes a slower one and they appear side by side. They are not really close: they are just lined up from where we stand, often hundreds of millions of miles apart. Venus and Jupiter, the two brightest, make the most striking pairs. A whole hand at arm’s length covers about 20°, a finger about 1°, and the full Moon half a degree.',
  what2:
    'A pair east of the Sun shows in the evening sky after sunset; one west of it in the morning before sunrise. Pairs close to the Sun are low in twilight: look as soon as the sky darkens, with a clear horizon in that direction. Lower magnitudes are brighter; anything fainter than about 6 needs binoculars.',
  seeBefore: 'See where each planet is tonight on ',
  planetsLink: 'the planets',
  seeMiddle1: ', when four or more line up on ',
  alignLink: 'planetary alignment',
  seeMiddle2: ', and when they seem to reverse on ',
  retroLink: 'retrograde dates',
  seeAfter: '.',
  credit: (p) =>
    `Computed in your browser with astronomy-engine. Dates are the closest approach as seen from Earth’s centre, in ${p}’s time zone; “best around” is when the lower of the two is highest while the Sun is at least 4° below the horizon, within 14 hours of that moment. Planet pairs within 5°, Moon passes within 3°.`,
  faqHeading: 'Questions people ask',
  faq: faqFor('/planet-conjunctions'),
};

const es: ConjunctionsMessages = {
  path: '/es/conjunciones-planetarias',
  metaTitle: 'Conjunciones planetarias: calendario de planetas juntos',
  description:
    'Cuándo dos planetas, o la Luna y un planeta, se ven muy juntos en los próximos dos años: a qué distancia, en el cielo de la tarde o del amanecer, y dónde mirar.',
  home: 'Inicio',
  planetsCrumb: 'Los planetas',
  crumb: 'Conjunciones planetarias',
  title: 'Calendario de conjunciones planetarias',
  lede: 'Cuándo dos planetas, o la Luna y un planeta, pasan muy juntos en el cielo durante los próximos dos años: cuánto se acercan, si se ven al anochecer o al amanecer, y cuándo y hacia dónde mirar desde tu lugar.',
  working: 'Calculando las posiciones de los planetas…',
  pair: (a, b, moon) => (moon ? `La Luna y ${b}` : `${a} y ${b}`),
  sep: (d, num) =>
    d < 1
      ? `${Math.round(d * 60)} minutos de arco de separación (${d < 0.5 ? 'menos que el ancho de la luna llena' : 'de una a dos veces el ancho de la Luna'})`
      : `${num(d, 1)}° de separación (${d < 2 ? 'más o menos el ancho de un dedo con el brazo extendido' : `unos ${Math.round(d)} dedos con el brazo extendido`})`,
  next: (p, d) => `Próxima: ${p}, ${d}`,
  noNext: (p) => `Ninguna pareja de planetas cercana visible desde ${p} en los próximos dos años`,
  look: (s, w, a, d) => `${s}. Mira el ${w.day}, ${aroundTime(w.clock, 'es')}, a ${a}° de altura ${d}.`,
  listHeading: (n, p) => `Parejas de planetas: ${n === 1 ? '1 visible' : `${n} visibles`} desde ${p} en los próximos dos años`,
  faint: 'Incluir Urano y Neptuno (hacen falta prismáticos)',
  hidden: (n, g) =>
    n === 1
      ? `1 más ocurre a menos de ${g}° del Sol y se pierde en su resplandor.`
      : `${n} más ocurren a menos de ${g}° del Sol y se pierden en su resplandor.`,
  moonHeading: 'La Luna pasando junto a los planetas, próximos 12 meses',
  moonNote: (p) =>
    `A menos de 3°. La Luna está tan cerca que la separación que ves cambia hasta un grado según dónde estés, así que también se da la separación vista desde ${p} en el mejor momento.`,
  rowLine: (s, moon, sky, c) =>
    `, ${s}${moon ? ' vista desde el centro de la Tierra' : ''}, en el cielo ${sky === 'evening' ? 'del anochecer' : 'del amanecer'}, en ${c}.`,
  mags: (moon, b, ma, mb, bin, sun) =>
    `${moon ? `${b}: magnitud ${mb}` : `Magnitudes ${ma} y ${mb}`}${bin ? ', así que hacen falta prismáticos' : ''}; a ${Math.round(sun)}° del Sol${sun < 20 ? ', bajo en pleno crepúsculo' : ''}.`,
  where: (p, v) =>
    v
      ? `Desde ${p}: mejor el ${v.when.day}, ${aroundTime(v.when.clock, 'es')}, a ${v.alt}° de altura ${v.dir}${v.sep ? `, con ${v.sep} vista desde allí` : ''}.${v.alt < 8 ? ' Bajo: necesitas un horizonte despejado y llano en esa dirección.' : ''}${
          v.sunAlt > -9 ? ' El cielo aún está claro, así que unos prismáticos ayudan.' : ''
        }`
      : `Desde ${p}: demasiado bajo en el crepúsculo para verlo.`,
  whatHeading: 'Qué es una conjunción',
  what1:
    'Todos los planetas recorren casi el mismo camino por el cielo, la eclíptica, así que de vez en cuando uno más rápido adelanta a otro más lento y se ven uno junto al otro. En realidad no están cerca: solo están alineados desde donde miramos, a menudo a cientos de millones de kilómetros. Venus y Júpiter, los dos más brillantes, forman las parejas más llamativas. Una mano abierta con el brazo extendido cubre unos 20°, un dedo 1° y la luna llena medio grado.',
  what2:
    'Una pareja al este del Sol se ve en el cielo del anochecer, después de la puesta; una al oeste, por la mañana antes de la salida del Sol. Las parejas cercanas al Sol quedan bajas en el crepúsculo: mira en cuanto oscurezca, con el horizonte despejado en esa dirección. Cuanto más baja la magnitud, más brillo; lo que pase de 6 necesita prismáticos.',
  seeBefore: 'Mira dónde está cada planeta esta noche en ',
  planetsLink: 'los planetas (en inglés)',
  seeMiddle1: ', cuándo se alinean cuatro o más en ',
  alignLink: 'alineación planetaria (en inglés)',
  seeMiddle2: ' y cuándo parecen retroceder en ',
  retroLink: 'fechas de movimiento retrógrado (en inglés)',
  seeAfter: '.',
  credit: (p) =>
    `Calculado en tu navegador con astronomy-engine. Las fechas son las del máximo acercamiento visto desde el centro de la Tierra, en la zona horaria de ${p}; «mejor hacia» es cuando el más bajo de los dos está más alto con el Sol al menos 4° bajo el horizonte, dentro de las 14 horas en torno a ese momento. Parejas de planetas a menos de 5° y pasos de la Luna a menos de 3°.`,
  faqHeading: 'Preguntas frecuentes',
  faq: [
    {
      q: '¿Qué es una conjunción planetaria?',
      a: 'Cuando dos planetas, o un planeta y la Luna, se ven muy juntos en nuestro cielo. No están cerca de verdad: solo quedan en la misma dirección vistos desde la Tierra.',
    },
    {
      q: '¿Cuándo fue la gran conjunción de Júpiter y Saturno?',
      a: 'La última fue el 21 de diciembre de 2020, cuando se vieron a solo 0,1° de distancia. Se encuentran más o menos cada 20 años; la próxima será en noviembre de 2040.',
    },
    {
      q: '¿Puedo ver una conjunción desde donde vivo?',
      a: 'Normalmente sí, si la pareja está lo bastante lejos del Sol y por encima de tu horizonte. La lista da para tu lugar la mejor hora para mirar, a qué altura está la pareja y en qué dirección, o avisa cuando queda demasiado baja en el crepúsculo.',
    },
  ],
};

const pt: ConjunctionsMessages = {
  path: '/pt/conjuncoes-planetarias',
  metaTitle: 'Conjunções planetárias: calendário de planetas juntos',
  description:
    'Quando dois planetas, ou a Lua e um planeta, aparecem bem juntos nos próximos dois anos: a que distância, no céu da noite ou da madrugada, e para onde olhar.',
  home: 'Início',
  planetsCrumb: 'Os planetas',
  crumb: 'Conjunções planetárias',
  title: 'Calendário de conjunções planetárias',
  lede: 'Quando dois planetas, ou a Lua e um planeta, passam bem perto um do outro no céu nos próximos dois anos: quanto se aproximam, se aparecem ao anoitecer ou de madrugada, e quando e para onde olhar do seu lugar.',
  working: 'Calculando as posições dos planetas…',
  pair: (a, b, moon) => (moon ? `A Lua e ${b}` : `${a} e ${b}`),
  sep: (d, num) =>
    d < 1
      ? `${Math.round(d * 60)} minutos de arco de distância (${d < 0.5 ? 'menos que a largura da lua cheia' : 'de uma a duas larguras da Lua'})`
      : `${num(d, 1)}° de distância (${d < 2 ? 'mais ou menos a largura de um dedo com o braço esticado' : `cerca de ${Math.round(d)} dedos com o braço esticado`})`,
  next: (p, d) => `Próxima: ${p}, ${d}`,
  noNext: (p) => `${p}: nenhum par de planetas próximo visível nos próximos dois anos`,
  look: (s, w, a, d) => `${s}. Melhor momento: ${w.day}, ${aroundTime(w.clock, 'pt')}, a ${a}° de altura ${d}.`,
  listHeading: (n, p) => `Pares de planetas: ${n === 1 ? '1 visível' : `${n} visíveis`} nos próximos dois anos (${p})`,
  faint: 'Incluir Urano e Netuno (precisa de binóculo)',
  hidden: (n, g) =>
    n === 1
      ? `Mais 1 acontece a menos de ${g}° do Sol e se perde no brilho dele.`
      : `Mais ${n} acontecem a menos de ${g}° do Sol e se perdem no brilho dele.`,
  moonHeading: 'A Lua passando pelos planetas, próximos 12 meses',
  moonNote: (p) =>
    `A menos de 3°. A Lua está tão perto que a distância que você vê muda até um grau conforme o lugar onde você está, por isso também aparece a distância vista no melhor momento (${p}).`,
  rowLine: (s, moon, sky, c) =>
    `, ${s}${moon ? ' vista do centro da Terra' : ''}, no céu ${sky === 'evening' ? 'do anoitecer' : 'da madrugada'}, em ${c}.`,
  mags: (moon, b, ma, mb, bin, sun) =>
    `${moon ? `${b}: magnitude ${mb}` : `Magnitudes ${ma} e ${mb}`}${bin ? ', então precisa de binóculo' : ''}; a ${Math.round(sun)}° do Sol${sun < 20 ? ', baixo no crepúsculo ainda claro' : ''}.`,
  where: (p, v) =>
    v
      ? `${p}: melhor momento ${w(v.when)}, a ${v.alt}° de altura ${v.dir}${v.sep ? `, com ${v.sep} vista daí` : ''}.${v.alt < 8 ? ' Baixo: você precisa de um horizonte livre e plano nessa direção.' : ''}${
          v.sunAlt > -9 ? ' O céu ainda está claro, então um binóculo ajuda.' : ''
        }`
      : `${p}: baixo demais no crepúsculo para ver.`,
  whatHeading: 'O que é uma conjunção',
  what1:
    'Todos os planetas percorrem quase o mesmo caminho no céu, a eclíptica, então de vez em quando um mais rápido ultrapassa um mais lento e os dois aparecem lado a lado. Eles não estão perto de verdade: só estão alinhados de onde olhamos, muitas vezes a centenas de milhões de quilômetros um do outro. Vênus e Júpiter, os dois mais brilhantes, formam os pares mais bonitos. A mão aberta com o braço esticado cobre cerca de 20°, um dedo cerca de 1° e a lua cheia meio grau.',
  what2:
    'Um par a leste do Sol aparece no céu do anoitecer, depois do pôr do sol; um a oeste, de manhã, antes do nascer do sol. Pares perto do Sol ficam baixos no crepúsculo: olhe assim que o céu escurecer, com o horizonte livre nessa direção. Quanto menor a magnitude, maior o brilho; o que for mais fraco que cerca de 6 precisa de binóculo.',
  seeBefore: 'Veja onde está cada planeta hoje à noite em ',
  planetsLink: 'os planetas (em inglês)',
  seeMiddle1: ', quando quatro ou mais se alinham em ',
  alignLink: 'alinhamento planetário (em inglês)',
  seeMiddle2: ' e quando parecem andar para trás em ',
  retroLink: 'datas de movimento retrógrado (em inglês)',
  seeAfter: '.',
  credit: (p) =>
    `Calculado no seu navegador com astronomy-engine. As datas são as da maior aproximação vista do centro da Terra, no fuso horário do lugar escolhido (${p}); “melhor por volta de” é quando o mais baixo dos dois está mais alto com o Sol pelo menos 4° abaixo do horizonte, num intervalo de 14 horas em torno desse momento. Pares de planetas a menos de 5° e passagens da Lua a menos de 3°.`,
  faqHeading: 'Perguntas frequentes',
  faq: [
    {
      q: 'O que é uma conjunção planetária?',
      a: 'É quando dois planetas, ou um planeta e a Lua, aparecem bem juntos no nosso céu. Eles não estão de fato perto um do outro: só ficam na mesma direção vistos da Terra.',
    },
    {
      q: 'Quando foi a grande conjunção de Júpiter e Saturno?',
      a: 'A última foi em 21 de dezembro de 2020, quando apareceram a apenas 0,1° de distância. Eles se encontram mais ou menos a cada 20 anos; a próxima será em novembro de 2040.',
    },
    {
      q: 'Dá para ver uma conjunção de onde eu moro?',
      a: 'Em geral sim, se o par estiver longe o bastante do Sol e acima do seu horizonte. A lista mostra para o seu lugar o melhor horário para olhar, a que altura o par fica e em que direção, ou avisa quando ele fica baixo demais no crepúsculo.',
    },
  ],
};

const de: ConjunctionsMessages = {
  path: '/de/planetenkonjunktionen',
  metaTitle: 'Planetenkonjunktionen: wann Planeten sich am Himmel treffen',
  description:
    'Wann zwei Planeten oder Mond und Planet in den nächsten zwei Jahren eng beieinanderstehen: wie nah, ob am Abend- oder Morgenhimmel, und wann und wohin Sie schauen.',
  home: 'Startseite',
  planetsCrumb: 'Die Planeten',
  crumb: 'Planetenkonjunktionen',
  title: 'Kalender der Planetenkonjunktionen',
  lede: 'Wann zwei Planeten oder der Mond und ein Planet in den nächsten zwei Jahren eng beieinander am Himmel stehen: wie nah sie sich kommen, ob am Morgen- oder Abendhimmel, und wann und wohin Sie von Ihrem Ort aus schauen.',
  working: 'Planetenpositionen werden berechnet…',
  pair: (a, b, moon) => (moon ? `Mond und ${b}` : `${a} und ${b}`),
  sep: (d, num) =>
    d < 1
      ? `${Math.round(d * 60)} Bogenminuten Abstand (${d < 0.5 ? 'weniger als die Breite des Vollmonds' : 'etwa ein bis zwei Mondbreiten'})`
      : `${num(d, 1)}° Abstand (${d < 2 ? 'etwa eine Fingerbreite bei ausgestrecktem Arm' : `etwa ${Math.round(d)} Fingerbreiten bei ausgestrecktem Arm`})`,
  next: (p, d) => `Als Nächstes: ${p}, ${d}`,
  noNext: (p) => `In den nächsten zwei Jahren ist von ${p} aus keine enge Planetenbegegnung zu sehen`,
  look: (s, w, a, d) => `${s}. Schauen Sie am ${w.day}, ${aroundTime(w.clock, 'de')}, ${a}° hoch ${d}.`,
  listHeading: (n, p) => `Planetenpaare: ${n} in den nächsten zwei Jahren von ${p} aus sichtbar`,
  faint: 'Uranus und Neptun einbeziehen (Fernglas nötig)',
  hidden: (n, g) =>
    n === 1
      ? `1 weitere findet weniger als ${g}° von der Sonne entfernt statt und geht in ihrem Glanz unter.`
      : `${n} weitere finden weniger als ${g}° von der Sonne entfernt statt und gehen in ihrem Glanz unter.`,
  moonHeading: 'Der Mond bei den Planeten, die nächsten 12 Monate',
  moonNote: (p) =>
    `Weniger als 3°. Der Mond ist so nah, dass sich der sichtbare Abstand je nach Standort um bis zu ein Grad verschiebt; deshalb steht auch der Abstand von ${p} aus zur besten Zeit dabei.`,
  rowLine: (s, moon, sky, c) =>
    `, ${s}${moon ? ' vom Erdmittelpunkt aus gesehen' : ''}, am ${sky === 'evening' ? 'Abendhimmel' : 'Morgenhimmel'}, im Sternbild ${c}.`,
  mags: (moon, b, ma, mb, bin, sun) =>
    `${moon ? `${b}: Helligkeit ${mb} mag` : `Helligkeiten ${ma} und ${mb} mag`}${bin ? ', also mit Fernglas' : ''}; ${Math.round(sun)}° von der Sonne entfernt${sun < 20 ? ', tief in der hellen Dämmerung' : ''}.`,
  where: (p, v) =>
    v
      ? `Von ${p} aus: am besten am ${v.when.day}, ${aroundTime(v.when.clock, 'de')}, ${v.alt}° hoch ${v.dir}${v.sep ? `, dort ${v.sep}` : ''}.${v.alt < 8 ? ' Tief: Sie brauchen in dieser Richtung einen freien, flachen Horizont.' : ''}${
          v.sunAlt > -9 ? ' Der Himmel ist noch hell, ein Fernglas hilft.' : ''
        }`
      : `Von ${p} aus: zu tief in der Dämmerung, um es zu sehen.`,
  whatHeading: 'Was eine Konjunktion ist',
  what1:
    'Alle Planeten ziehen fast auf derselben Bahn über den Himmel, der Ekliptik, deshalb überholt ab und zu ein schnellerer einen langsameren, und beide stehen nebeneinander. Wirklich nah sind sie sich nicht: Sie liegen von uns aus nur in derselben Richtung, oft Hunderte Millionen Kilometer voneinander entfernt. Venus und Jupiter, die beiden hellsten, bilden die eindrucksvollsten Paare. Eine ganze Hand am ausgestreckten Arm deckt etwa 20° ab, ein Finger etwa 1° und der Vollmond ein halbes Grad.',
  what2:
    'Ein Paar östlich der Sonne zeigt sich am Abendhimmel nach Sonnenuntergang, eines westlich von ihr am Morgen vor Sonnenaufgang. Paare nahe der Sonne stehen tief in der Dämmerung: Schauen Sie, sobald es dunkel wird, mit freiem Horizont in dieser Richtung. Kleinere Helligkeitswerte sind heller; alles schwächer als etwa 6 mag braucht ein Fernglas.',
  seeBefore: 'Wo jeder Planet heute Nacht steht, zeigt ',
  planetsLink: 'die Planetenseite (auf Englisch)',
  seeMiddle1: ', wann sich vier oder mehr aufreihen, ',
  alignLink: 'die Planetenparade (auf Englisch)',
  seeMiddle2: ', und wann sie scheinbar rückwärts laufen, ',
  retroLink: 'die Rückläufigkeitstermine (auf Englisch)',
  seeAfter: '.',
  credit: (p) =>
    `In Ihrem Browser mit astronomy-engine berechnet. Die Daten sind die engste Annäherung vom Erdmittelpunkt aus, in der Zeitzone von ${p}; „am besten gegen“ ist der Zeitpunkt, an dem der tiefere der beiden am höchsten steht, während die Sonne mindestens 4° unter dem Horizont ist, innerhalb von 14 Stunden um diesen Moment. Planetenpaare innerhalb von 5°, Mondbegegnungen innerhalb von 3°.`,
  faqHeading: 'Häufige Fragen',
  faq: [
    {
      q: 'Was ist eine Planetenkonjunktion?',
      a: 'Wenn zwei Planeten oder ein Planet und der Mond an unserem Himmel eng beieinander erscheinen. Räumlich sind sie sich nicht nah; sie liegen von der Erde aus nur in derselben Richtung.',
    },
    {
      q: 'Wann war die Große Konjunktion von Jupiter und Saturn?',
      a: 'Die letzte war am 21. Dezember 2020, als sie nur 0,1° voneinander entfernt erschienen. Sie begegnen sich etwa alle 20 Jahre; die nächste ist im November 2040.',
    },
    {
      q: 'Kann ich eine Konjunktion von meinem Wohnort aus sehen?',
      a: 'Meistens ja, wenn das Paar weit genug von der Sonne entfernt ist und über Ihrem Horizont steht. Die Liste nennt für Ihren Ort die beste Zeit, die Höhe des Paares und die Richtung oder sagt, wann es zu tief in der Dämmerung steht.',
    },
  ],
};

const fr: ConjunctionsMessages = {
  path: '/fr/conjonctions-planetaires',
  metaTitle: 'Conjonctions planétaires : calendrier des planètes proches',
  description:
    'Quand deux planètes, ou la Lune et une planète, se rapprochent dans le ciel ces deux prochaines années : à quel point, le soir ou le matin, et où regarder.',
  home: 'Accueil',
  planetsCrumb: 'Les planètes',
  crumb: 'Conjonctions planétaires',
  title: 'Calendrier des conjonctions planétaires',
  lede: 'Quand deux planètes, ou la Lune et une planète, passent tout près l’une de l’autre dans le ciel au cours des deux prochaines années : à quel point elles se rapprochent, le matin ou le soir, et quand et où regarder depuis chez vous.',
  working: 'Calcul des positions des planètes…',
  pair: (a, b, moon) => (moon ? `La Lune et ${b}` : `${a} et ${b}`),
  sep: (d, num) =>
    d < 1
      ? `${Math.round(d * 60)} minutes d’arc d’écart (${d < 0.5 ? 'moins que la largeur de la pleine Lune' : 'une à deux largeurs de Lune'})`
      : `${num(d, 1)}° d’écart (${d < 2 ? 'environ la largeur d’un doigt à bout de bras' : `environ ${Math.round(d)} doigts à bout de bras`})`,
  next: (p, d) => `Prochaine : ${p}, ${d}`,
  noNext: (p) => `Aucun rapprochement de planètes visible depuis ${p} ces deux prochaines années`,
  look: (s, w, a, d) => `${s}. Regardez le ${w.day} ${aroundTime(w.clock, 'fr')}, à ${a}° de hauteur ${d}.`,
  listHeading: (n, p) => `Couples de planètes : ${n} visibles depuis ${p} ces deux prochaines années`,
  faint: 'Inclure Uranus et Neptune (jumelles nécessaires)',
  hidden: (n, g) =>
    n === 1
      ? `1 autre a lieu à moins de ${g}° du Soleil, noyée dans son éclat.`
      : `${n} autres ont lieu à moins de ${g}° du Soleil, noyées dans son éclat.`,
  moonHeading: 'La Lune près des planètes, les 12 prochains mois',
  moonNote: (p) =>
    `À moins de 3°. La Lune est si proche que l’écart que vous voyez varie jusqu’à un degré selon l’endroit où vous êtes ; l’écart vu depuis ${p} au meilleur moment est donc aussi indiqué.`,
  rowLine: (s, moon, sky, c) =>
    `, ${s}${moon ? ' vu du centre de la Terre' : ''}, dans le ciel du ${sky === 'evening' ? 'soir' : 'matin'} (constellation : ${c}).`,
  mags: (moon, b, ma, mb, bin, sun) =>
    `${moon ? `${b} : magnitude ${mb}` : `Magnitudes ${ma} et ${mb}`}${bin ? ', il faut donc des jumelles' : ''} ; à ${Math.round(sun)}° du Soleil${sun < 20 ? ', bas dans un crépuscule encore clair' : ''}.`,
  where: (p, v) =>
    v
      ? `Depuis ${p} : au mieux le ${v.when.day} ${aroundTime(v.when.clock, 'fr')}, à ${v.alt}° de hauteur ${v.dir}${v.sep ? `, avec ${v.sep} vu d’ici` : ''}.${v.alt < 8 ? ' Bas : il faut un horizon dégagé et plat dans cette direction.' : ''}${
          v.sunAlt > -9 ? ' Le ciel est encore clair, des jumelles aident.' : ''
        }`
      : `Depuis ${p} : trop bas dans le crépuscule pour être vu.`,
  whatHeading: 'Qu’est-ce qu’une conjonction ?',
  what1:
    'Les planètes suivent toutes à peu près le même chemin dans le ciel, l’écliptique : de temps en temps, une planète plus rapide en double une plus lente et elles apparaissent côte à côte. Elles ne sont pas vraiment proches : elles sont simplement alignées vues de chez nous, souvent à des centaines de millions de kilomètres l’une de l’autre. Vénus et Jupiter, les deux plus brillantes, forment les couples les plus spectaculaires. Une main entière à bout de bras couvre environ 20°, un doigt environ 1° et la pleine Lune un demi-degré.',
  what2:
    'Un couple à l’est du Soleil se voit le soir après le coucher du Soleil ; un couple à l’ouest, le matin avant son lever. Les couples proches du Soleil sont bas dans le crépuscule : regardez dès que le ciel s’assombrit, avec un horizon dégagé dans cette direction. Plus la magnitude est basse, plus l’astre est brillant ; au-delà de 6 environ, il faut des jumelles.',
  seeBefore: 'Où se trouve chaque planète ce soir : ',
  planetsLink: 'les planètes (en anglais)',
  seeMiddle1: ' ; quand quatre ou plus s’alignent : ',
  alignLink: 'alignement des planètes (en anglais)',
  seeMiddle2: ' ; quand elles semblent reculer : ',
  retroLink: 'dates de rétrogradation (en anglais)',
  seeAfter: '.',
  credit: (p) =>
    `Calculé dans votre navigateur avec astronomy-engine. Les dates sont celles du plus grand rapprochement vu du centre de la Terre, dans le fuseau horaire du lieu choisi (${p}) ; « au mieux vers » est le moment où la plus basse des deux est la plus haute alors que le Soleil est au moins 4° sous l’horizon, dans les 14 heures autour de ce moment. Couples de planètes à moins de 5°, passages de la Lune à moins de 3°.`,
  faqHeading: 'Questions fréquentes',
  faq: [
    {
      q: 'Qu’est-ce qu’une conjonction planétaire ?',
      a: 'C’est quand deux planètes, ou une planète et la Lune, apparaissent tout près l’une de l’autre dans notre ciel. Elles ne sont pas réellement voisines : elles se trouvent simplement dans la même direction vues de la Terre.',
    },
    {
      q: 'Quand a eu lieu la grande conjonction de Jupiter et Saturne ?',
      a: 'La dernière a eu lieu le 21 décembre 2020 : les deux planètes n’étaient séparées que de 0,1°. Elles se rencontrent environ tous les 20 ans ; la prochaine aura lieu en novembre 2040.',
    },
    {
      q: 'Puis-je voir une conjonction depuis chez moi ?',
      a: 'En général oui, si le couple est assez loin du Soleil et au-dessus de votre horizon. La liste donne pour votre lieu le meilleur moment pour regarder, la hauteur du couple et sa direction, ou signale quand il est trop bas dans le crépuscule.',
    },
  ],
};

export const CONJUNCTIONS_MESSAGES: Record<Locale, ConjunctionsMessages> = { en, es, pt, de, fr };
