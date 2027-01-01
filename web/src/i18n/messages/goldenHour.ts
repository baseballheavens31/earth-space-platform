/** Golden hour, blue hour and rainbows (/golden-hour and twins). */
import type { Faq } from '../../lib/faqs';
import type { Locale } from '../locales';

export type WindowKey = 'morningBlue' | 'morningGolden' | 'eveningGolden' | 'eveningBlue';
/** compassPoint() names from @esi/core/sky. */
export type Point8 = 'north' | 'north-east' | 'east' | 'south-east' | 'south' | 'south-west' | 'west' | 'north-west';

export interface GoldenHourMessages {
  path: string;
  metaTitle: string;
  description: string;
  home: string;
  crumb: string;
  title: string;
  lede: string;
  calculating: (place: string) => string;
  sunUp: (deg: string, place: string, shadow: string) => string;
  sunDown: (deg: string, place: string) => string;
  dayHeading: (day: string | null) => string;
  planDay: string;
  backToday: string;
  rows: Record<WindowKey, { label: string; note: string }>;
  span: (from: string, to: string) => string;
  noWindow: (chosen: boolean) => string;
  windowsNote: string;
  rainbowHeading: string;
  rainbowNone: (chosen: boolean, place: string) => string;
  rainbowAllDay: (chosen: boolean, from: string, to: string) => string;
  rainbowWindows: (spans: string[]) => string;
  rightNow: string;
  bowLook: (place: string, dir: Point8, top: number, fists: number, second: number) => string;
  bowTooHigh: (place: string, deg: number) => string;
  bowNight: (place: string) => string;
  rainbowNeed: string;
  diagram: { title: string; desc: string; horizon: string; antisolar: string; sunBehind: string; caption: string };
  moreHeading: string;
  more: { term: string; text: string }[];
  coloursHeading: string;
  colours: string[];
  roundHeading: string;
  round: string;
  credit: string;
  faq: Faq[];
}

const cap = (x: string) => x.charAt(0).toUpperCase() + x.slice(1);

const en: GoldenHourMessages = {
  path: '/golden-hour',
  metaTitle: 'Golden hour today, blue hour and rainbow times',
  description:
    "Today's golden hour and blue hour for your location, when a rainbow can form, how long your shadow is now, and halos and sun dogs.",
  home: 'Home',
  crumb: 'Light and rainbows',
  title: 'Golden hour, blue hour and rainbows',
  lede: "When the light is best for photographs today or on any day you plan, when a rainbow can form, and how long your shadow is right now, worked out from the Sun's height above your horizon.",
  calculating: (p) => `Calculating for ${p}…`,
  sunUp: (d, p, s) => `The Sun is ${d}° up in ${p}: a 1.8 m person casts a ${s} m shadow`,
  sunDown: (d, p) => `The Sun is down in ${p} (${d}° below the horizon)`,
  dayHeading: (d) => (d ? `Light on ${d}` : "Today's light"),
  planDay: 'Plan another day',
  backToday: 'Back to today',
  rows: {
    morningBlue: { label: 'Morning blue hour', note: 'Deep blue sky before sunrise; city lights and sky balance.' },
    morningGolden: { label: 'Morning golden hour', note: 'Low, warm, soft light with long shadows.' },
    eveningGolden: { label: 'Evening golden hour', note: 'Warm light as the Sun sinks; best for portraits and landscapes.' },
    eveningBlue: { label: 'Evening blue hour', note: 'After sunset, before dark. Look east for the pink band of the Belt of Venus.' },
  },
  span: (a, b) => `${a} to ${b}`,
  noWindow: (c) => (c ? 'Not on this day' : 'Not today'),
  windowsNote:
    "Golden hour here means the Sun between 6° above and 4° below the horizon; blue hour, between 4° and 6° below. These are photographers' conventions, so other sites may differ by a few minutes. Near the poles the windows can stretch for hours or not happen at all.",
  rainbowHeading: 'When a rainbow is possible',
  rainbowNone: (c, p) => `Not ${c ? 'on this day' : 'today'} in ${p}: the Sun does not rise.`,
  rainbowAllDay: (c, a, b) => `All day ${c ? 'on this day' : 'today'}, from ${a} to ${b}: the Sun stays below 42°.`,
  rainbowWindows: (s) => `${s.join(' and ')}. Around midday the Sun is higher than 42°, so the bow would be below the horizon.`,
  rightNow: 'Right now: ',
  bowLook: (p, dir, top, n, second) =>
    `if it is raining in front of you while the Sun shines in ${p}, look ${dir}. The top of the bow would be ${top}° above the horizon (about ${n} fist${n === 1 ? '' : 's'} at arm’s length), with a second bow ${second}° up.`,
  bowTooHigh: (p, d) =>
    `the Sun is ${d}° up in ${p}, too high: any rainbow would be below the horizon. You might still see one in spray from a hose or a waterfall, looking down.`,
  bowNight: (p) => `the Sun is down in ${p}, so no rainbow (a faint white moonbow is possible under a bright Moon).`,
  rainbowNeed:
    'You also need rain or spray in front of you and sunshine from behind. Stand with your back to the Sun: the bow is centred on the shadow of your head, 42° from it. A fainter second bow, with its colours reversed, sits at about 51°.',
  diagram: {
    title: 'How a rainbow forms',
    desc: 'The Sun is behind the viewer and low in the sky. A line from the Sun through the viewer’s head points to a spot below the horizon, the antisolar point. The rainbow is a circle 42 degrees around that spot; only the part above the horizon is seen.',
    horizon: 'horizon',
    antisolar: 'point opposite the Sun',
    sunBehind: 'Sun behind you',
    caption:
      'The bow is a circle 42° around the point opposite the Sun. The higher the Sun, the lower that point, and the less of the bow clears the horizon.',
  },
  moreHeading: 'Other things to look for',
  more: [
    {
      term: '22° halo',
      text: "A ring around the Sun or Moon, about a hand's span at arm's length in radius, made by ice crystals in thin high cloud. That cloud often runs ahead of a warm front, so a halo can be a sign that rain or snow is on its way.",
    },
    { term: 'Sun dogs', text: 'Bright, coloured patches either side of a low Sun, from the same ice crystals, lined up horizontally.' },
    {
      term: 'Green flash',
      text: 'A brief green tip on the last sliver of a setting Sun, seen over a sharp, distant horizon such as the sea. The atmosphere bends green light slightly more than red.',
    },
    {
      term: 'Crepuscular rays',
      text: 'Shafts of light and shadow fanning out from behind clouds. They are parallel; perspective makes them spread, as railway tracks seem to meet.',
    },
  ],
  coloursHeading: 'Why the sky is blue and sunsets are red',
  colours: [
    'Sunlight contains every colour. Air molecules scatter short, blue wavelengths far more than long, red ones (about five times more for blue than red), so blue light reaches your eyes from every part of the sky. The sky is not violet, though violet scatters even more, because sunlight has less violet in it and our eyes are less sensitive to it.',
    'When the Sun is low its light crosses up to 40 times more air. Most of the blue is scattered away on the way, leaving the yellows, oranges and reds. Dust and smoke scatter more light and can make sunsets deeper red; see [smoke and haze today](/air-quality).',
  ],
  roundHeading: 'Why rainbows are round and always 42°',
  round:
    'Each raindrop bends sunlight as it enters, reflects it once off the back, and bends it again on the way out. The light comes back most strongly at about 42° from the direction it was going, a little less for violet and a little more for red, which spreads the colours. So every drop sitting 42° from the point opposite the Sun sends you its colour, and together they make a circle. The ground usually hides the lower part; from a plane you can see a full circle. In the second bow the light reflects twice inside each drop, which flips the colour order and makes it fainter.',
  credit:
    "Sun positions calculated in your browser with astronomy-engine, the same calculations behind [tonight's sky](/sky-tonight). Never look straight at the Sun.",
  faq: [],
};

const es: GoldenHourMessages = {
  path: '/es/hora-dorada',
  metaTitle: 'Hora dorada hoy, hora azul y cuándo ver un arcoíris',
  description:
    'La hora dorada y la hora azul de hoy en tu ubicación, cuándo puede formarse un arcoíris, cuánto mide tu sombra ahora y los halos y parhelios.',
  home: 'Inicio',
  crumb: 'Luz y arcoíris',
  title: 'Hora dorada, hora azul y arcoíris',
  lede: 'Cuándo es mejor la luz para hacer fotos hoy o el día que elijas, cuándo puede formarse un arcoíris y cuánto mide tu sombra ahora mismo, calculado a partir de la altura del Sol sobre tu horizonte.',
  calculating: (p) => `Calculando para ${p}…`,
  sunUp: (d, p, s) => `El Sol está a ${d}° de altura en ${p}: una persona de 1,8 m proyecta una sombra de ${s} m`,
  sunDown: (d, p) => `El Sol se ha puesto en ${p} (está ${d}° bajo el horizonte)`,
  dayHeading: (d) => (d ? `La luz del ${d}` : 'La luz de hoy'),
  planDay: 'Elige otro día',
  backToday: 'Volver a hoy',
  rows: {
    morningBlue: { label: 'Hora azul de la mañana', note: 'Cielo azul intenso antes del amanecer; las luces de la ciudad y el cielo se equilibran.' },
    morningGolden: { label: 'Hora dorada de la mañana', note: 'Luz baja, cálida y suave, con sombras largas.' },
    eveningGolden: { label: 'Hora dorada de la tarde', note: 'Luz cálida mientras el Sol baja; la mejor para retratos y paisajes.' },
    eveningBlue: {
      label: 'Hora azul de la tarde',
      note: 'Después de la puesta de sol y antes de que oscurezca. Mira al este para ver la franja rosada del cinturón de Venus.',
    },
  },
  span: (a, b) => `de ${a} a ${b}`,
  noWindow: (c) => (c ? 'No ese día' : 'Hoy no'),
  windowsNote:
    'Aquí, hora dorada significa el Sol entre 6° por encima y 4° por debajo del horizonte; hora azul, entre 4° y 6° por debajo. Son convenciones de fotógrafos, así que otras webs pueden diferir en unos minutos. Cerca de los polos, estos intervalos pueden durar horas o no darse en absoluto.',
  rainbowHeading: 'Cuándo es posible un arcoíris',
  rainbowNone: (c, p) => `${c ? 'Ese día no' : 'Hoy no'} en ${p}: el Sol no sale.`,
  rainbowAllDay: (c, a, b) => `${c ? 'Todo ese día' : 'Todo el día de hoy'}, de ${a} a ${b}: el Sol no supera los 42°.`,
  rainbowWindows: (s) =>
    `${cap(s.join(' y '))}. Hacia el mediodía el Sol está a más de 42°, así que el arco quedaría por debajo del horizonte.`,
  rightNow: 'Ahora mismo: ',
  bowLook: (p, dir, top, n, second) =>
    `si llueve delante de ti mientras brilla el Sol en ${p}, mira hacia el ${ES_POINTS[dir]}. La parte más alta del arco estaría a ${top}° sobre el horizonte (unos ${n} ${n === 1 ? 'puño' : 'puños'} con el brazo extendido), con un segundo arco a ${second}°.`,
  bowTooHigh: (p, d) =>
    `el Sol está a ${d}° en ${p}, demasiado alto: cualquier arcoíris quedaría por debajo del horizonte. Aun así podrías ver uno en el agua pulverizada de una manguera o una cascada, mirando hacia abajo.`,
  bowNight: (p) => `el Sol se ha puesto en ${p}, así que no hay arcoíris (con una Luna brillante es posible un tenue arco lunar blanco).`,
  rainbowNeed:
    'También hace falta lluvia o agua pulverizada delante de ti y sol a tu espalda. Ponte de espaldas al Sol: el arco está centrado en la sombra de tu cabeza, a 42° de ella. Un segundo arco más tenue, con los colores invertidos, aparece a unos 51°.',
  diagram: {
    title: 'Cómo se forma un arcoíris',
    desc: 'El Sol está detrás del observador y bajo en el cielo. Una línea desde el Sol que pasa por la cabeza del observador apunta a un lugar bajo el horizonte, el punto antisolar. El arcoíris es un círculo de 42 grados alrededor de ese punto; solo se ve la parte que queda sobre el horizonte.',
    horizon: 'horizonte',
    antisolar: 'punto opuesto al Sol',
    sunBehind: 'Sol a tu espalda',
    caption:
      'El arco es un círculo de 42° alrededor del punto opuesto al Sol. Cuanto más alto está el Sol, más bajo queda ese punto y menos arco asoma sobre el horizonte.',
  },
  moreHeading: 'Otros fenómenos que puedes ver',
  more: [
    {
      term: 'Halo de 22°',
      text: 'Un anillo alrededor del Sol o de la Luna, con un radio de unos dos palmos con el brazo extendido, formado por cristales de hielo en nubes altas y finas. Esas nubes suelen llegar antes que un frente cálido, así que un halo puede anunciar lluvia o nieve.',
    },
    { term: 'Parhelios', text: 'Manchas brillantes y de colores a ambos lados de un Sol bajo, producidas por los mismos cristales de hielo alineados en horizontal.' },
    {
      term: 'Rayo verde',
      text: 'Un breve destello verde en el último trocito del Sol poniente, visible sobre un horizonte nítido y lejano como el mar. La atmósfera desvía la luz verde un poco más que la roja.',
    },
    {
      term: 'Rayos crepusculares',
      text: 'Haces de luz y sombra que se abren en abanico desde detrás de las nubes. En realidad son paralelos; la perspectiva hace que parezcan separarse, igual que las vías del tren parecen juntarse.',
    },
  ],
  coloursHeading: 'Por qué el cielo es azul y los atardeceres rojos',
  colours: [
    'La luz del Sol contiene todos los colores. Las moléculas del aire dispersan las longitudes de onda cortas, azules, mucho más que las largas, rojas (unas cinco veces más el azul que el rojo), así que la luz azul te llega desde todas partes del cielo. El cielo no es violeta, aunque el violeta se dispersa aún más, porque la luz solar contiene menos violeta y nuestros ojos son menos sensibles a él.',
    'Cuando el Sol está bajo, su luz atraviesa hasta 40 veces más aire. Por el camino se dispersa casi todo el azul y quedan los amarillos, naranjas y rojos. El polvo y el humo dispersan más luz y pueden hacer los atardeceres más rojos; consulta la [calidad del aire de hoy](/world-air-quality).',
  ],
  roundHeading: 'Por qué los arcoíris son redondos y siempre a 42°',
  round:
    'Cada gota de lluvia desvía la luz del Sol al entrar, la refleja una vez en su parte trasera y la vuelve a desviar al salir. La luz regresa con más fuerza a unos 42° de la dirección que llevaba, algo menos el violeta y algo más el rojo, y eso separa los colores. Así, cada gota situada a 42° del punto opuesto al Sol te envía su color, y entre todas forman un círculo. El suelo suele ocultar la parte inferior; desde un avión se puede ver el círculo completo. En el segundo arco la luz se refleja dos veces dentro de cada gota, lo que invierte el orden de los colores y lo hace más tenue.',
  credit:
    'Posiciones del Sol calculadas en tu navegador con astronomy-engine, los mismos cálculos que usa [el cielo de esta noche](/sky-tonight). No mires nunca directamente al Sol.',
  faq: [
    {
      q: '¿A qué hora es la hora dorada hoy?',
      a: 'La hora dorada es cuando el Sol está bajo, desde unos 6° sobre el horizonte hasta 4° por debajo, y da una luz cálida y suave. Las horas para tu ubicación están al principio de la página, junto con la hora azul, cuando el Sol está entre 4° y 6° bajo el horizonte.',
    },
    {
      q: '¿Cuánto dura la hora dorada?',
      a: 'Depende de dónde estés y de la época del año. Cerca del ecuador dura de 20 a 30 minutos; en latitudes altas, en verano, puede durar horas porque el Sol avanza a lo largo del horizonte en lugar de hundirse bajo él.',
    },
    {
      q: '¿Tendrá colores el atardecer de hoy?',
      a: 'Consulta la [previsión del atardecer](/sunset-forecast), que puntúa cada puesta de sol a partir de la previsión de nubes: algo de nube alta con el horizonte despejado da los mejores colores.',
    },
  ],
};

const ES_POINTS: Record<Point8, string> = {
  north: 'norte',
  'north-east': 'noreste',
  east: 'este',
  'south-east': 'sureste',
  south: 'sur',
  'south-west': 'suroeste',
  west: 'oeste',
  'north-west': 'noroeste',
};
const PT_POINTS: Record<Point8, string> = {
  north: 'norte',
  'north-east': 'nordeste',
  east: 'leste',
  'south-east': 'sudeste',
  south: 'sul',
  'south-west': 'sudoeste',
  west: 'oeste',
  'north-west': 'noroeste',
};
const DE_POINTS: Record<Point8, string> = {
  north: 'Norden',
  'north-east': 'Nordosten',
  east: 'Osten',
  'south-east': 'Südosten',
  south: 'Süden',
  'south-west': 'Südwesten',
  west: 'Westen',
  'north-west': 'Nordwesten',
};
const FR_POINTS: Record<Point8, string> = {
  north: 'le nord',
  'north-east': 'le nord-est',
  east: 'l’est',
  'south-east': 'le sud-est',
  south: 'le sud',
  'south-west': 'le sud-ouest',
  west: 'l’ouest',
  'north-west': 'le nord-ouest',
};

const pt: GoldenHourMessages = {
  path: '/pt/hora-dourada',
  metaTitle: 'Hora dourada hoje, hora azul e quando ver arco-íris',
  description:
    'A hora dourada e a hora azul de hoje no seu local, quando um arco-íris pode se formar, o tamanho da sua sombra agora e os halos e parélios.',
  home: 'Início',
  crumb: 'Luz e arco-íris',
  title: 'Hora dourada, hora azul e arco-íris',
  lede: 'Quando a luz é melhor para fotos hoje ou no dia que você escolher, quando um arco-íris pode se formar e o tamanho da sua sombra agora, calculados pela altura do Sol acima do seu horizonte.',
  calculating: (p) => `Calculando para ${p}…`,
  sunUp: (d, p, s) => `${p}: o Sol está a ${d}° de altura, e uma pessoa de 1,8 m projeta uma sombra de ${s} m`,
  sunDown: (d, p) => `${p}: o Sol já se pôs (está ${d}° abaixo do horizonte)`,
  dayHeading: (d) => (d ? `A luz de ${d}` : 'A luz de hoje'),
  planDay: 'Escolha outro dia',
  backToday: 'Voltar para hoje',
  rows: {
    morningBlue: { label: 'Hora azul da manhã', note: 'Céu azul profundo antes do nascer do sol; as luzes da cidade e o céu se equilibram.' },
    morningGolden: { label: 'Hora dourada da manhã', note: 'Luz baixa, quente e suave, com sombras longas.' },
    eveningGolden: { label: 'Hora dourada da tarde', note: 'Luz quente enquanto o Sol desce; a melhor para retratos e paisagens.' },
    eveningBlue: {
      label: 'Hora azul da tarde',
      note: 'Depois do pôr do sol e antes de escurecer. Olhe para o leste para ver a faixa rosada do Cinturão de Vênus.',
    },
  },
  span: (a, b) => `das ${a} às ${b}`,
  noWindow: (c) => (c ? 'Não neste dia' : 'Não hoje'),
  windowsNote:
    'Aqui, hora dourada significa o Sol entre 6° acima e 4° abaixo do horizonte; hora azul, entre 4° e 6° abaixo. São convenções de fotógrafos, então outros sites podem diferir em alguns minutos. Perto dos polos, esses períodos podem durar horas ou nem acontecer.',
  rainbowHeading: 'Quando um arco-íris é possível',
  rainbowNone: (c, p) => `${p}: ${c ? 'não neste dia' : 'não hoje'}, porque o Sol não nasce.`,
  rainbowAllDay: (c, a, b) => `${c ? 'O dia todo nesse dia' : 'O dia todo hoje'}, das ${a} às ${b}: o Sol fica abaixo de 42°.`,
  rainbowWindows: (s) =>
    `${cap(s.join(' e '))}. Por volta do meio-dia o Sol fica acima de 42°, então o arco ficaria abaixo do horizonte.`,
  rightNow: 'Agora: ',
  bowLook: (p, dir, top, n, second) =>
    `se estiver chovendo à sua frente enquanto o Sol brilha (${p}), olhe para o ${PT_POINTS[dir]}. O topo do arco estaria a ${top}° acima do horizonte (cerca de ${n} ${n === 1 ? 'punho' : 'punhos'} com o braço esticado), com um segundo arco a ${second}°.`,
  bowTooHigh: (p, d) =>
    `${p}: o Sol está a ${d}°, alto demais, e qualquer arco-íris ficaria abaixo do horizonte. Ainda dá para ver um no borrifo de uma mangueira ou de uma cachoeira, olhando para baixo.`,
  bowNight: (p) => `${p}: o Sol já se pôs, então não há arco-íris (com uma Lua brilhante, é possível um tênue arco-íris lunar, esbranquiçado).`,
  rainbowNeed:
    'Também é preciso chuva ou borrifo à sua frente e sol às suas costas. Fique de costas para o Sol: o arco tem o centro na sombra da sua cabeça, a 42° dela. Um segundo arco mais fraco, com as cores invertidas, fica a cerca de 51°.',
  diagram: {
    title: 'Como um arco-íris se forma',
    desc: 'O Sol está atrás do observador e baixo no céu. Uma linha do Sol passando pela cabeça do observador aponta para um lugar abaixo do horizonte, o ponto antissolar. O arco-íris é um círculo de 42 graus em volta desse ponto; só se vê a parte acima do horizonte.',
    horizon: 'horizonte',
    antisolar: 'ponto oposto ao Sol',
    sunBehind: 'Sol atrás de você',
    caption:
      'O arco é um círculo de 42° em volta do ponto oposto ao Sol. Quanto mais alto o Sol, mais baixo fica esse ponto e menos do arco aparece acima do horizonte.',
  },
  moreHeading: 'Outras coisas para observar',
  more: [
    {
      term: 'Halo de 22°',
      text: 'Um anel em volta do Sol ou da Lua, com raio de cerca de dois palmos com o braço esticado, formado por cristais de gelo em nuvens altas e finas. Essas nuvens costumam chegar antes de uma frente quente, então um halo pode indicar que vem chuva ou neve.',
    },
    { term: 'Parélios', text: 'Manchas brilhantes e coloridas dos dois lados de um Sol baixo, formadas pelos mesmos cristais de gelo alinhados na horizontal.' },
    {
      term: 'Raio verde',
      text: 'Um breve brilho verde na última lasca do Sol se pondo, visto sobre um horizonte nítido e distante, como o mar. A atmosfera desvia a luz verde um pouco mais que a vermelha.',
    },
    {
      term: 'Raios crepusculares',
      text: 'Feixes de luz e sombra que se abrem em leque por trás das nuvens. Eles são paralelos; a perspectiva faz com que pareçam se afastar, como os trilhos do trem parecem se encontrar.',
    },
  ],
  coloursHeading: 'Por que o céu é azul e o pôr do sol é vermelho',
  colours: [
    'A luz do Sol contém todas as cores. As moléculas do ar espalham os comprimentos de onda curtos, azuis, muito mais que os longos, vermelhos (cerca de cinco vezes mais o azul que o vermelho), então a luz azul chega aos seus olhos de todas as partes do céu. O céu não é violeta, embora o violeta se espalhe ainda mais, porque a luz do Sol tem menos violeta e nossos olhos são menos sensíveis a ele.',
    'Quando o Sol está baixo, a luz atravessa até 40 vezes mais ar. No caminho, quase todo o azul se espalha e sobram os amarelos, laranjas e vermelhos. Poeira e fumaça espalham mais luz e podem deixar o pôr do sol mais vermelho; veja a [qualidade do ar hoje](/world-air-quality).',
  ],
  roundHeading: 'Por que o arco-íris é redondo e sempre a 42°',
  round:
    'Cada gota de chuva desvia a luz do Sol ao entrar, reflete essa luz uma vez no fundo e a desvia de novo ao sair. A luz volta com mais força a cerca de 42° da direção em que vinha, um pouco menos para o violeta e um pouco mais para o vermelho, o que separa as cores. Assim, cada gota a 42° do ponto oposto ao Sol envia a sua cor, e juntas elas formam um círculo. O chão costuma esconder a parte de baixo; de um avião dá para ver o círculo inteiro. No segundo arco a luz se reflete duas vezes dentro de cada gota, o que inverte a ordem das cores e o deixa mais fraco.',
  credit:
    'Posições do Sol calculadas no seu navegador com astronomy-engine, os mesmos cálculos de [o céu desta noite](/sky-tonight). Nunca olhe diretamente para o Sol.',
  faq: [
    {
      q: 'Que horas é a hora dourada hoje?',
      a: 'A hora dourada é quando o Sol está baixo, de cerca de 6° acima do horizonte até 4° abaixo, e dá uma luz quente e suave. Os horários para o seu local estão no alto da página, com a hora azul, quando o Sol está entre 4° e 6° abaixo do horizonte.',
    },
    {
      q: 'Quanto tempo dura a hora dourada?',
      a: 'Depende de onde você está e da época do ano. Perto do equador ela dura de 20 a 30 minutos; em latitudes altas, no verão, pode durar horas, porque o Sol corre ao longo do horizonte em vez de descer abaixo dele.',
    },
    {
      q: 'O pôr do sol de hoje vai ser colorido?',
      a: 'Veja a [previsão do pôr do sol](/sunset-forecast), que avalia cada pôr do sol pela previsão de nuvens: um pouco de nuvem alta com o horizonte limpo dá as melhores cores.',
    },
  ],
};

const de: GoldenHourMessages = {
  path: '/de/goldene-stunde',
  metaTitle: 'Goldene Stunde heute, blaue Stunde und Regenbogen',
  description:
    'Die goldene und die blaue Stunde heute an Ihrem Ort, wann sich ein Regenbogen bilden kann, wie lang Ihr Schatten gerade ist, dazu Halos und Nebensonnen.',
  home: 'Startseite',
  crumb: 'Licht und Regenbogen',
  title: 'Goldene Stunde, blaue Stunde und Regenbogen',
  lede: 'Wann das Licht heute oder an einem Tag Ihrer Wahl am besten für Fotos ist, wann sich ein Regenbogen bilden kann und wie lang Ihr Schatten gerade ist, berechnet aus der Höhe der Sonne über Ihrem Horizont.',
  calculating: (p) => `Berechnung für ${p} …`,
  sunUp: (d, p, s) => `Die Sonne steht in ${p} ${d}° hoch: Ein 1,8 m großer Mensch wirft einen ${s} m langen Schatten`,
  sunDown: (d, p) => `Die Sonne ist in ${p} untergegangen (${d}° unter dem Horizont)`,
  dayHeading: (d) => (d ? `Das Licht am ${d}` : 'Das Licht heute'),
  planDay: 'Anderen Tag planen',
  backToday: 'Zurück zu heute',
  rows: {
    morningBlue: { label: 'Blaue Stunde am Morgen', note: 'Tiefblauer Himmel vor Sonnenaufgang; Stadtlichter und Himmel sind gleich hell.' },
    morningGolden: { label: 'Goldene Stunde am Morgen', note: 'Tiefes, warmes, weiches Licht mit langen Schatten.' },
    eveningGolden: { label: 'Goldene Stunde am Abend', note: 'Warmes Licht, während die Sonne sinkt; am besten für Porträts und Landschaften.' },
    eveningBlue: {
      label: 'Blaue Stunde am Abend',
      note: 'Nach Sonnenuntergang, vor der Dunkelheit. Im Osten zeigt sich der rosa Streifen des Venusgürtels.',
    },
  },
  span: (a, b) => `${a} bis ${b}`,
  noWindow: (c) => (c ? 'Nicht an diesem Tag' : 'Heute nicht'),
  windowsNote:
    'Goldene Stunde heißt hier: Die Sonne steht zwischen 6° über und 4° unter dem Horizont; blaue Stunde: zwischen 4° und 6° darunter. Das sind Konventionen von Fotografen, andere Seiten können um ein paar Minuten abweichen. In Polnähe können diese Zeiten stundenlang dauern oder ganz ausfallen.',
  rainbowHeading: 'Wann ein Regenbogen möglich ist',
  rainbowNone: (c, p) => `${c ? 'An diesem Tag nicht' : 'Heute nicht'} in ${p}: Die Sonne geht nicht auf.`,
  rainbowAllDay: (c, a, b) => `${c ? 'An diesem Tag' : 'Heute'} den ganzen Tag, von ${a} bis ${b}: Die Sonne bleibt unter 42°.`,
  rainbowWindows: (s) =>
    `${cap(s.join(' und '))}. Um die Mittagszeit steht die Sonne höher als 42°, dann läge der Bogen unter dem Horizont.`,
  rightNow: 'Gerade jetzt: ',
  bowLook: (p, dir, top, n, second) =>
    `Wenn es vor Ihnen regnet, während in ${p} die Sonne scheint, schauen Sie nach ${DE_POINTS[dir]}. Der höchste Punkt des Bogens läge ${top}° über dem Horizont (etwa ${n} ${n === 1 ? 'Faust' : 'Fäuste'} bei ausgestrecktem Arm), ein zweiter Bogen ${second}° hoch.`,
  bowTooHigh: (p, d) =>
    `Die Sonne steht in ${p} ${d}° hoch, zu hoch: Jeder Regenbogen läge unter dem Horizont. Im Sprühnebel eines Gartenschlauchs oder Wasserfalls sehen Sie vielleicht trotzdem einen, wenn Sie nach unten schauen.`,
  bowNight: (p) => `Die Sonne ist in ${p} untergegangen, also kein Regenbogen (bei hellem Mond ist ein schwacher, weißer Mondregenbogen möglich).`,
  rainbowNeed:
    'Außerdem braucht es Regen oder Sprühnebel vor Ihnen und Sonne im Rücken. Stellen Sie sich mit dem Rücken zur Sonne: Der Bogen liegt um den Schatten Ihres Kopfes herum, 42° davon entfernt. Ein schwächerer zweiter Bogen mit umgekehrter Farbfolge liegt bei etwa 51°.',
  diagram: {
    title: 'Wie ein Regenbogen entsteht',
    desc: 'Die Sonne steht hinter dem Betrachter und tief am Himmel. Eine Linie von der Sonne durch den Kopf des Betrachters zeigt auf einen Punkt unter dem Horizont, den Gegenpunkt der Sonne. Der Regenbogen ist ein Kreis mit 42 Grad Abstand um diesen Punkt; nur der Teil über dem Horizont ist zu sehen.',
    horizon: 'Horizont',
    antisolar: 'Gegenpunkt der Sonne',
    sunBehind: 'Sonne im Rücken',
    caption:
      'Der Bogen ist ein Kreis mit 42° Abstand um den Gegenpunkt der Sonne. Je höher die Sonne, desto tiefer liegt dieser Punkt und desto weniger vom Bogen ragt über den Horizont.',
  },
  moreHeading: 'Was Sie sonst noch sehen können',
  more: [
    {
      term: '22°-Halo',
      text: 'Ein Ring um Sonne oder Mond mit einem Radius von etwa einer gespreizten Hand bei ausgestrecktem Arm, gebildet von Eiskristallen in dünnen, hohen Wolken. Solche Wolken ziehen oft einer Warmfront voraus, ein Halo kann also Regen oder Schnee ankündigen.',
    },
    { term: 'Nebensonnen', text: 'Helle, farbige Flecken links und rechts einer tief stehenden Sonne, von denselben Eiskristallen, waagrecht ausgerichtet.' },
    {
      term: 'Grüner Blitz',
      text: 'Ein kurzes grünes Aufleuchten am letzten Rand der untergehenden Sonne, über einem klaren, fernen Horizont wie dem Meer. Die Atmosphäre bricht grünes Licht etwas stärker als rotes.',
    },
    {
      term: 'Dämmerungsstrahlen',
      text: 'Licht- und Schattenbahnen, die hinter Wolken fächerförmig auseinanderlaufen. Sie verlaufen parallel; nur die Perspektive lässt sie auseinanderstreben, so wie Bahngleise in der Ferne zusammenzulaufen scheinen.',
    },
  ],
  coloursHeading: 'Warum der Himmel blau ist und Sonnenuntergänge rot sind',
  colours: [
    'Sonnenlicht enthält alle Farben. Luftmoleküle streuen kurzwelliges, blaues Licht viel stärker als langwelliges, rotes (Blau etwa fünfmal so stark wie Rot), deshalb erreicht uns blaues Licht aus allen Richtungen des Himmels. Violett wird zwar noch stärker gestreut, doch der Himmel ist nicht violett, weil das Sonnenlicht weniger Violett enthält und unsere Augen dafür weniger empfindlich sind.',
    'Steht die Sonne tief, durchquert ihr Licht bis zu 40-mal mehr Luft. Unterwegs wird fast das ganze Blau weggestreut, übrig bleiben Gelb, Orange und Rot. Staub und Rauch streuen zusätzlich und können Sonnenuntergänge noch röter färben; siehe [Luftqualität heute](/world-air-quality).',
  ],
  roundHeading: 'Warum Regenbogen rund sind und immer bei 42° liegen',
  round:
    'Jeder Regentropfen bricht das Sonnenlicht beim Eintritt, spiegelt es einmal an seiner Rückseite und bricht es beim Austritt erneut. Am stärksten kommt das Licht etwa 42° von seiner ursprünglichen Richtung zurück, Violett etwas weniger, Rot etwas mehr, und so fächern sich die Farben auf. Jeder Tropfen, der 42° vom Gegenpunkt der Sonne entfernt ist, schickt Ihnen also seine Farbe, und zusammen ergeben sie einen Kreis. Meist verdeckt der Boden den unteren Teil; aus dem Flugzeug sieht man manchmal den ganzen Kreis. Beim zweiten Bogen wird das Licht in jedem Tropfen zweimal gespiegelt, deshalb ist die Farbfolge umgekehrt und der Bogen schwächer.',
  credit:
    'Sonnenstände berechnet in Ihrem Browser mit astronomy-engine, mit denselben Rechnungen wie [der Himmel heute Nacht](/sky-tonight). Schauen Sie nie direkt in die Sonne.',
  faq: [
    {
      q: 'Wann ist heute die goldene Stunde?',
      a: 'Die goldene Stunde ist die Zeit, in der die Sonne tief steht, von etwa 6° über bis 4° unter dem Horizont, mit warmem, weichem Licht. Die Zeiten für Ihren Ort stehen oben auf der Seite, zusammen mit der blauen Stunde, wenn die Sonne zwischen 4° und 6° unter dem Horizont steht.',
    },
    {
      q: 'Wie lange dauert die goldene Stunde?',
      a: 'Das hängt vom Ort und von der Jahreszeit ab. In Äquatornähe dauert sie 20 bis 30 Minuten; in hohen Breiten kann sie im Sommer stundenlang dauern, weil die Sonne am Horizont entlangwandert, statt darunter zu sinken.',
    },
    {
      q: 'Wird der Sonnenuntergang heute farbig?',
      a: 'Sehen Sie sich die [Sonnenuntergangs-Vorhersage](/sunset-forecast) an, die jeden Sonnenuntergang nach der Wolkenvorhersage bewertet: etwas hohe Bewölkung bei freiem Horizont gibt die schönsten Farben.',
    },
  ],
};

const fr: GoldenHourMessages = {
  path: '/fr/heure-doree',
  metaTitle: 'Heure dorée aujourd’hui, heure bleue et arc-en-ciel',
  description:
    'L’heure dorée et l’heure bleue d’aujourd’hui là où vous êtes, quand un arc-en-ciel peut se former, la longueur de votre ombre, les halos et les parhélies.',
  home: 'Accueil',
  crumb: 'Lumière et arcs-en-ciel',
  title: 'Heure dorée, heure bleue et arcs-en-ciel',
  lede: 'Quand la lumière est la meilleure pour la photo aujourd’hui ou le jour de votre choix, quand un arc-en-ciel peut se former et quelle est la longueur de votre ombre en ce moment, d’après la hauteur du Soleil au-dessus de votre horizon.',
  calculating: (p) => `Calcul pour ${p}…`,
  sunUp: (d, p, s) => `${p} : le Soleil est à ${d}° de hauteur, une personne de 1,8 m projette une ombre de ${s} m`,
  sunDown: (d, p) => `${p} : le Soleil est couché (${d}° sous l’horizon)`,
  dayHeading: (d) => (d ? `La lumière du ${d}` : 'La lumière aujourd’hui'),
  planDay: 'Choisir un autre jour',
  backToday: 'Revenir à aujourd’hui',
  rows: {
    morningBlue: { label: 'Heure bleue du matin', note: 'Ciel d’un bleu profond avant le lever du soleil ; les lumières de la ville et le ciel s’équilibrent.' },
    morningGolden: { label: 'Heure dorée du matin', note: 'Lumière basse, chaude et douce, avec de longues ombres.' },
    eveningGolden: { label: 'Heure dorée du soir', note: 'Lumière chaude quand le Soleil descend ; idéale pour les portraits et les paysages.' },
    eveningBlue: {
      label: 'Heure bleue du soir',
      note: 'Après le coucher du soleil, avant la nuit. Regardez vers l’est pour voir la bande rose de la ceinture de Vénus.',
    },
  },
  span: (a, b) => `de ${a} à ${b}`,
  noWindow: (c) => (c ? 'Pas ce jour-là' : 'Pas aujourd’hui'),
  windowsNote:
    'Ici, l’heure dorée correspond au Soleil entre 6° au-dessus et 4° sous l’horizon ; l’heure bleue, entre 4° et 6° sous l’horizon. Ce sont des conventions de photographes, d’autres sites peuvent donc différer de quelques minutes. Près des pôles, ces moments peuvent durer des heures ou ne pas se produire du tout.',
  rainbowHeading: 'Quand un arc-en-ciel est possible',
  rainbowNone: (c, p) => `${p} : ${c ? 'pas ce jour-là' : 'pas aujourd’hui'}, le Soleil ne se lève pas.`,
  rainbowAllDay: (c, a, b) => `${c ? 'Toute la journée ce jour-là' : 'Toute la journée aujourd’hui'}, de ${a} à ${b} : le Soleil reste sous 42°.`,
  rainbowWindows: (s) =>
    `${cap(s.join(' et '))}. Vers midi, le Soleil est à plus de 42° : l’arc serait alors sous l’horizon.`,
  rightNow: 'En ce moment : ',
  bowLook: (p, dir, top, n, second) =>
    `s’il pleut devant vous pendant que le Soleil brille (${p}), regardez vers ${FR_POINTS[dir]}. Le sommet de l’arc serait à ${top}° au-dessus de l’horizon (environ ${n} ${n === 1 ? 'poing' : 'poings'} à bout de bras), avec un second arc à ${second}°.`,
  bowTooHigh: (p, d) =>
    `${p} : le Soleil est à ${d}°, trop haut ; un arc-en-ciel serait sous l’horizon. Vous pourriez quand même en voir un dans les gouttelettes d’un tuyau d’arrosage ou d’une cascade, en regardant vers le bas.`,
  bowNight: (p) => `${p} : le Soleil est couché, donc pas d’arc-en-ciel (sous une Lune brillante, un pâle arc-en-ciel lunaire blanc est possible).`,
  rainbowNeed:
    'Il faut aussi de la pluie ou des gouttelettes devant vous et le Soleil dans le dos. Tournez le dos au Soleil : l’arc est centré sur l’ombre de votre tête, à 42° d’elle. Un second arc plus pâle, aux couleurs inversées, se trouve vers 51°.',
  diagram: {
    title: 'Comment se forme un arc-en-ciel',
    desc: 'Le Soleil est derrière l’observateur, bas dans le ciel. Une ligne partant du Soleil et passant par la tête de l’observateur pointe vers un endroit sous l’horizon, le point antisolaire. L’arc-en-ciel est un cercle de 42 degrés autour de ce point ; seule la partie au-dessus de l’horizon est visible.',
    horizon: 'horizon',
    antisolar: 'point opposé au Soleil',
    sunBehind: 'Soleil dans votre dos',
    caption:
      'L’arc est un cercle de 42° autour du point opposé au Soleil. Plus le Soleil est haut, plus ce point est bas, et moins l’arc dépasse l’horizon.',
  },
  moreHeading: 'D’autres phénomènes à observer',
  more: [
    {
      term: 'Halo de 22°',
      text: 'Un anneau autour du Soleil ou de la Lune, d’un rayon d’environ une main écartée à bout de bras, formé par des cristaux de glace dans des nuages hauts et fins. Ces nuages précèdent souvent un front chaud : un halo peut annoncer la pluie ou la neige.',
    },
    { term: 'Parhélies', text: 'Taches brillantes et colorées de part et d’autre d’un Soleil bas, dues aux mêmes cristaux de glace alignés à l’horizontale.' },
    {
      term: 'Rayon vert',
      text: 'Un bref éclat vert sur le dernier croissant du Soleil couchant, visible au-dessus d’un horizon net et lointain comme la mer. L’atmosphère dévie la lumière verte un peu plus que la rouge.',
    },
    {
      term: 'Rayons crépusculaires',
      text: 'Des faisceaux de lumière et d’ombre qui s’ouvrent en éventail derrière les nuages. Ils sont parallèles ; c’est la perspective qui les fait diverger, comme les rails d’une voie ferrée semblent se rejoindre.',
    },
  ],
  coloursHeading: 'Pourquoi le ciel est bleu et les couchers de soleil rouges',
  colours: [
    'La lumière du Soleil contient toutes les couleurs. Les molécules de l’air diffusent les courtes longueurs d’onde, bleues, bien plus que les longues, rouges (environ cinq fois plus pour le bleu que pour le rouge) : la lumière bleue vous parvient donc de tout le ciel. Le ciel n’est pas violet, bien que le violet soit encore plus diffusé, car la lumière solaire en contient moins et nos yeux y sont moins sensibles.',
    'Quand le Soleil est bas, sa lumière traverse jusqu’à 40 fois plus d’air. En chemin, presque tout le bleu est diffusé, il reste les jaunes, les oranges et les rouges. La poussière et la fumée diffusent davantage de lumière et peuvent rendre les couchers de soleil plus rouges ; voir [la qualité de l’air aujourd’hui](/world-air-quality).',
  ],
  roundHeading: 'Pourquoi les arcs-en-ciel sont ronds et toujours à 42°',
  round:
    'Chaque goutte de pluie dévie la lumière du Soleil en y entrant, la réfléchit une fois sur sa face arrière, puis la dévie de nouveau en sortant. La lumière revient surtout à environ 42° de sa direction d’origine, un peu moins pour le violet et un peu plus pour le rouge, ce qui sépare les couleurs. Chaque goutte située à 42° du point opposé au Soleil vous envoie donc sa couleur, et ensemble elles dessinent un cercle. Le sol cache en général la partie basse ; depuis un avion, on peut voir le cercle entier. Dans le second arc, la lumière se réfléchit deux fois dans chaque goutte, ce qui inverse l’ordre des couleurs et le rend plus pâle.',
  credit:
    'Positions du Soleil calculées dans votre navigateur avec astronomy-engine, les mêmes calculs que pour [le ciel de ce soir](/sky-tonight). Ne regardez jamais directement le Soleil.',
  faq: [
    {
      q: 'À quelle heure est l’heure dorée aujourd’hui ?',
      a: 'L’heure dorée, c’est quand le Soleil est bas, d’environ 6° au-dessus de l’horizon à 4° en dessous, avec une lumière chaude et douce. Les horaires pour votre lieu sont en haut de la page, avec l’heure bleue, quand le Soleil est entre 4° et 6° sous l’horizon.',
    },
    {
      q: 'Combien de temps dure l’heure dorée ?',
      a: 'Cela dépend du lieu et de la saison. Près de l’équateur, elle dure 20 à 30 minutes ; aux hautes latitudes, en été, elle peut durer des heures, car le Soleil longe l’horizon au lieu de passer dessous.',
    },
    {
      q: 'Le coucher de soleil sera-t-il coloré ce soir ?',
      a: 'Consultez la [prévision du coucher de soleil](/sunset-forecast), qui note chaque coucher de soleil d’après la prévision nuageuse : quelques nuages hauts avec un horizon dégagé donnent les plus belles couleurs.',
    },
  ],
};

export const GOLDEN_HOUR_MESSAGES: Record<Locale, GoldenHourMessages> = { en, es, pt, de, fr };
