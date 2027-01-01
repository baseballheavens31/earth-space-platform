/**
 * Words for the questions on eclipse, meteor shower, month and full moon pages (lib/skyEventFaq.ts), in each
 * language. Every answer is filled in from the page's own numbers. Written by hand; the eclipse safety answers
 * are in the native review pack (tools/build-review-pack.ts).
 */
import type { Locale } from '../locales';

export interface SkyFaqWords {
  // Eclipses
  eWhenQ: (title: string) => string;
  eWhenA: (date: string, time: string, lunar: boolean, total: string | null, whole: string | null) => string;
  eWhereQ: (solar: boolean) => string;
  /** After the region sentences: how the eclipse looks outside the path, and where the page's own times are. */
  eWhereTail: (solar: boolean, central: boolean) => string;
  eSafeQ: (solar: boolean) => string;
  eSafeA: (kind: 'total' | 'annular' | 'hybrid' | 'partial' | 'lunar') => string;
  eNoticeQ: string;
  eNoticeA: (minutes: number) => string;
  eNextQ: (solar: boolean) => string;
  eNextA: (title: string, date: string, link: string | null) => string;
  // Meteor showers
  mWhenQ: (name: string, year: number) => string;
  mWhenA: (name: string, date: string, time: string, from: string, to: string) => string;
  mHowManyQ: (name: string) => string;
  mHowManyA: (zhr: string, moonPct: string, moonBright: boolean) => string;
  mWhereQ: (name: string) => string;
  mWhereA: (name: string, north: boolean, limit: number, con: string) => string;
  mCauseQ: (name: string) => string;
  mCauseA: (name: string, parent: string) => string;
  // Months
  moFullQ: (label: string) => string;
  moFullA: (items: string, link: string) => string;
  moFullItem: (date: string, time: string, name: string) => string;
  moNewQ: (label: string) => string;
  moNewA: (dates: string) => string;
  moEventsQ: (label: string) => string;
  moEventsA: (items: string) => string;
  moEventsNone: string;
  moEventItem: (title: string, date: string) => string;
  moPast: (label: string) => string;
  // Full moons
  fWhenQ: (month: string, year: number) => string;
  fWhenA: (date: string, time: string, blue: string | null) => string;
  fNameQ: (month: string) => string;
  fNameA: (name: string, meaning: string) => string;
  fSuperQ: (month: string, year: number) => string;
  fSuperA: (km: string, size: 'supermoon' | 'micromoon' | null, eclipse: string | null) => string;
  fYearsQ: (month: string) => string;
  fYearsA: (list: string) => string;
}

const en: SkyFaqWords = {
  moEventItem: (t, d) => `${t} on ${d}`,
  eWhenQ: (t) => `When is the ${t.charAt(0).toLowerCase()}${t.slice(1)}?`,
  eWhenA: (d, t, lunar, total, whole) =>
    `Greatest eclipse is at ${t} on ${d}. ${lunar ? `Because a lunar eclipse happens at the same moment for everyone, that is the same instant everywhere: ${whole ? `from the Moon’s first touch of the outer shadow to the last it lasts ${whole}` : ''}${total ? `, with totality lasting ${total}` : ''}. ` : 'A solar eclipse reaches each place at a different time, so the local times for your place and for 52 cities are on this page. '}The section “From your place” converts it to your time zone.`,
  eWhereQ: (solar) => (solar ? 'Where can this solar eclipse be seen?' : 'Where can this lunar eclipse be seen?'),
  eWhereTail: (solar, central) =>
    solar
      ? central
        ? 'Everywhere else in those regions the Sun is only partly covered, and less the farther you are from the path.'
        : 'It is partial everywhere: the centre of the Moon’s shadow misses the Earth, and the bite is deepest near the edge of the region.'
      : 'It is seen from the whole night side of the Earth; places near the edge see the Moon rise or set during it.',
  eSafeQ: (solar) => (solar ? 'Is it safe to look at this eclipse?' : 'Is it safe to look at a lunar eclipse?'),
  eSafeA: (k) =>
    k === 'lunar'
      ? 'Yes. A lunar eclipse is only the Moon in Earth’s shadow, so it is safe to watch with the naked eye, binoculars or a telescope, for as long as you like.'
      : k === 'total'
        ? 'Only with proper eye protection, except during totality itself. Use eclipse glasses or a handheld viewer that meets ISO 12312-2, or a pinhole projector; ordinary sunglasses are not safe. Only inside the path, and only while the Sun is completely covered, can you look without them; put them back on at the first bright point of sunlight. Outside the path there is no safe moment. Cameras, binoculars and telescopes need a solar filter over the front.'
        : k === 'annular' || k === 'hybrid'
          ? 'Never without proper eye protection. Even the thin ring left around the Moon is bright enough to burn the retina without pain, so there is no moment when it is safe to look with the naked eye. Use eclipse glasses or a handheld viewer that meets ISO 12312-2, or a pinhole projector; ordinary sunglasses are not safe. Cameras, binoculars and telescopes need a solar filter over the front.'
          : 'Never without proper eye protection: the part of the Sun left uncovered can burn the retina without any pain. Use eclipse glasses or a handheld viewer that meets ISO 12312-2, or a pinhole projector; ordinary sunglasses are not safe. Cameras, binoculars and telescopes need a solar filter over the front.',
  eNoticeQ: 'Will I notice this eclipse?',
  eNoticeA: (min) =>
    `Almost certainly not by eye. The Moon only grazes Earth’s outer shadow, for about ${min} minutes, and the dimming is too slight to see. A photographer could try: take pictures of the Moon before and at greatest eclipse with exactly the same camera settings, and compare them; a faint shading on one edge may show.`,
  eNextQ: (solar) => (solar ? 'When is the next solar eclipse after this one?' : 'When is the next lunar eclipse after this one?'),
  eNextA: (t, d, link) => `The next one is the ${link ? `[${t.charAt(0).toLowerCase()}${t.slice(1)}](${link})` : `${t.charAt(0).toLowerCase()}${t.slice(1)}`}, with greatest eclipse on ${d}.`,
  mWhenQ: (n, y) => `When do the ${n} peak in ${y}?`,
  mWhenA: (n, d, t, a, b) =>
    `The ${n} are expected to peak around ${t} on ${d}. The shower is active from about ${a} to ${b}, so some meteors show on the nights either side of the peak too. Rates are highest when the radiant is high and the sky is dark, usually in the hours before dawn; the section above works out the best hour for your place.`,
  mHowManyQ: (n) => `How many ${n} can I see per hour?`,
  mHowManyA: (z, pct, bright) =>
    `About ${z} an hour at best: that is the zenithal hourly rate, the count for one observer under a perfectly dark sky with the radiant overhead. Real counts are lower: with the radiant 30° up you see about half as many, and light pollution can cut the count to a handful. At this year’s peak the Moon is ${pct} lit, ${bright ? 'so moonlight will hide the fainter meteors; keep the Moon behind you or out of your view.' : 'so the sky stays dark enough for the fainter meteors.'}`,
  mWhereQ: (n) => `Where in the world can you see the ${n}?`,
  mWhereA: (n, north, limit, con) =>
    `The ${n} come from a radiant in ${con}, ${north ? 'north' : 'south'} of the celestial equator, so they are best from the ${north ? 'northern' : 'southern'} hemisphere, where the radiant climbs highest. ${limit >= 90 ? 'Both hemispheres can see them.' : `${north ? 'South' : 'North'} of about ${limit}° ${north ? 'S' : 'N'} the radiant never rises, so few or none are seen.`}`,
  mCauseQ: (n) => `What causes the ${n}?`,
  mCauseA: (n, p) =>
    `The Earth crosses a stream of dust shed by ${p}. The grains, mostly smaller than a grain of sand, hit the upper atmosphere at high speed and burn up about 100 km overhead; because they travel side by side, their trails all seem to start from one point in the sky, the radiant, which gives the ${n} their name.`,
  moFullQ: (l) => `When is the full moon in ${l}?`,
  moFullA: (items, link) => `${items} Times are in UTC; the [full moon page](${link}) gives the time where you are, and when it rises and sets.`,
  moFullItem: (d, t, n) => `The ${n} is full on ${d} at ${t}.`,
  moNewQ: (l) => `When is the new moon in ${l}?`,
  moNewA: (dates) => `New moon is on ${dates} (UTC). The nights around it are the darkest of the month, the best for faint stars, the Milky Way and meteors.`,
  moEventsQ: (l) => `What are the main sky events in ${l}?`,
  moEventsA: (items) => `${items}. Each one has its date in the list above, with a link to the full details.`,
  moEventsNone: 'There are no eclipses, major meteor shower peaks, solstices, equinoxes or planet oppositions this month; the Moon’s phases and the planets are the things to watch.',
  moPast: (l) => `These are the dates as they happened in ${l}.`,
  fWhenQ: (m, y) => `When is the full moon in ${m} ${y}?`,
  fWhenA: (d, t, blue) =>
    `The Moon is exactly full at ${t} on ${d}. ${blue ? `It is full a second time the same month, on ${blue}: a Blue Moon. ` : ''}It looks full to the eye for about a night either side. The page converts the time to your time zone and gives moonrise and moonset for your place.`,
  fNameQ: (m) => `What is the ${m} full moon called?`,
  fNameA: (n, meaning) => `In North American almanacs it is the ${n}. ${meaning}`,
  fSuperQ: (m, y) => `Is the ${m} ${y} full moon a supermoon?`,
  fSuperA: (km, size, ecl) =>
    `${size === 'supermoon' ? 'Yes.' : size === 'micromoon' ? 'No, the opposite: it is a micromoon, one of the farthest full moons of the year.' : 'No.'} At the moment it is full, the Moon is ${km} km from Earth (the average is about 384,400 km). ${size === 'supermoon' ? 'That is close enough to be called a supermoon: it looks up to about 7% wider and brighter than an average full moon, a difference that is hard to see without a side-by-side photo.' : ''}${ecl ? ` It is also eclipsed: ${ecl}.` : ''}`.trim(),
  fYearsQ: (m) => `When is the ${m} full moon in the next years?`,
  fYearsA: (list) => `${list} (dates in UTC).`,
};

const es: SkyFaqWords = {
  moEventItem: (t, d) => `${t}, el ${d}`,
  eWhenQ: (t) => `¿Cuándo es el ${t.charAt(0).toLowerCase()}${t.slice(1)}?`,
  eWhenA: (d, t, lunar, total, whole) =>
    `El máximo es a las ${t} del ${d.toLowerCase()}. ${lunar ? `Un eclipse de Luna ocurre en el mismo instante para todos: ${whole ? `desde que la Luna toca la sombra exterior hasta que sale de ella dura ${whole}` : ''}${total ? `, con ${total} de totalidad` : ''}. ` : 'Un eclipse de Sol llega a cada lugar a una hora distinta: las horas locales para tu ubicación y para 52 ciudades están en esta página. '}La sección de tu ubicación lo pasa a tu huso horario.`,
  eWhereQ: (solar) => (solar ? '¿Desde dónde se ve este eclipse de Sol?' : '¿Desde dónde se ve este eclipse de Luna?'),
  eWhereTail: (solar, central) =>
    solar
      ? central
        ? 'En el resto de esas regiones el Sol solo se cubre en parte, y menos cuanto más lejos de la franja.'
        : 'Es parcial en todas partes: el centro de la sombra de la Luna no toca la Tierra, y la parte cubierta es mayor cerca del borde de la región.'
      : 'Se ve desde toda la mitad de la Tierra donde es de noche; cerca del borde, la Luna sale o se pone durante el eclipse.',
  eSafeQ: (solar) => (solar ? '¿Es seguro mirar este eclipse?' : '¿Es seguro mirar un eclipse de Luna?'),
  eSafeA: (k) =>
    k === 'lunar'
      ? 'Sí. Un eclipse de Luna es solo la Luna en la sombra de la Tierra: se puede mirar a simple vista, con prismáticos o con telescopio todo el tiempo que quieras.'
      : k === 'total'
        ? 'Solo con protección adecuada, salvo durante la totalidad. Usa gafas de eclipse o un visor de mano que cumpla la norma ISO 12312-2, o un proyector estenopeico; las gafas de sol normales no protegen. Solo dentro de la franja, y solo mientras el Sol está cubierto del todo, se puede mirar sin ellas; vuelve a ponértelas en cuanto aparezca el primer punto de luz. Fuera de la franja no hay ningún momento seguro. Cámaras, prismáticos y telescopios necesitan un filtro solar delante.'
        : k === 'annular' || k === 'hybrid'
          ? 'Nunca sin protección adecuada. Incluso el anillo fino que deja la Luna es tan brillante que puede quemar la retina sin dolor, así que no hay ningún momento seguro para mirar a simple vista. Usa gafas de eclipse o un visor de mano que cumpla la norma ISO 12312-2, o un proyector estenopeico; las gafas de sol normales no protegen. Cámaras, prismáticos y telescopios necesitan un filtro solar delante.'
          : 'Nunca sin protección adecuada: la parte del Sol que queda descubierta puede quemar la retina sin ningún dolor. Usa gafas de eclipse o un visor de mano que cumpla la norma ISO 12312-2, o un proyector estenopeico; las gafas de sol normales no protegen. Cámaras, prismáticos y telescopios necesitan un filtro solar delante.',
  eNoticeQ: '¿Se notará este eclipse?',
  eNoticeA: (min) =>
    `A simple vista, casi seguro que no. La Luna solo roza la sombra exterior de la Tierra, unos ${min} minutos, y el oscurecimiento es demasiado leve. Un fotógrafo puede intentarlo: fotografía la Luna antes y durante el máximo con exactamente los mismos ajustes y compara; puede verse una sombra tenue en un borde.`,
  eNextQ: (solar) => (solar ? '¿Cuándo es el siguiente eclipse de Sol?' : '¿Cuándo es el siguiente eclipse de Luna?'),
  eNextA: (t, d, link) => `El siguiente es el ${link ? `[${t.charAt(0).toLowerCase()}${t.slice(1)}](${link})` : `${t.charAt(0).toLowerCase()}${t.slice(1)}`}, con el máximo el ${d.toLowerCase()}.`,
  mWhenQ: (n, y) => `¿Cuándo es el máximo de las ${n} en ${y}?`,
  mWhenA: (n, d, t, a, b) =>
    `El máximo de las ${n} se espera hacia las ${t} del ${d}. La lluvia está activa más o menos del ${a} al ${b}, así que también se ven meteoros las noches de antes y de después. Se ven más cuando el radiante está alto y el cielo oscuro, normalmente en las horas antes del amanecer; la sección de arriba calcula la mejor hora para tu ubicación.`,
  mHowManyQ: (n) => `¿Cuántos meteoros de las ${n} se ven por hora?`,
  mHowManyA: (z, pct, bright) =>
    `Unos ${z} por hora como mucho: es la tasa horaria cenital, lo que vería una persona con un cielo perfectamente oscuro y el radiante en el cénit. En la práctica se ven menos: con el radiante a 30° de altura, la mitad, y la contaminación lumínica puede dejarlo en unos pocos. En el máximo de este año la Luna está iluminada al ${pct}, ${bright ? 'así que su luz ocultará los meteoros más débiles; ponte de espaldas a ella o fuera de tu vista.' : 'así que el cielo estará lo bastante oscuro para los meteoros más débiles.'}`,
  mWhereQ: (n) => `¿Desde dónde se ven las ${n}?`,
  mWhereA: (n, north, limit, con) =>
    `El radiante de las ${n} está en ${con}, al ${north ? 'norte' : 'sur'} del ecuador celeste, así que se ven mejor desde el hemisferio ${north ? 'norte' : 'sur'}, donde sube más alto. ${limit >= 90 ? 'Se ven desde los dos hemisferios.' : `Al ${north ? 'sur' : 'norte'} de unos ${limit}° de latitud ${north ? 'S' : 'N'} el radiante no llega a salir, y se ven pocos o ninguno.`}`,
  mCauseQ: (n) => `¿Qué causa las ${n}?`,
  mCauseA: (n, p) =>
    `La Tierra cruza una corriente de polvo que dejó el ${p}. Los granos, casi todos más pequeños que un grano de arena, entran en la alta atmósfera a gran velocidad y se queman a unos 100 km de altura; como viajan en paralelo, sus trazos parecen salir de un mismo punto del cielo, el radiante, que da nombre a las ${n}.`,
  moFullQ: (l) => `¿Cuándo es la luna llena en ${l}?`,
  moFullA: (items, link) => `${items} Horas en UTC; la [página de la luna llena](${link}) da la hora en tu ubicación y cuándo sale y se pone.`,
  moFullItem: (d, t, n) => `La ${n} es el ${d} a las ${t}.`,
  moNewQ: (l) => `¿Cuándo es la luna nueva en ${l}?`,
  moNewA: (dates) => `La luna nueva es el ${dates} (UTC). Las noches de alrededor son las más oscuras del mes, las mejores para estrellas débiles, la Vía Láctea y meteoros.`,
  moEventsQ: (l) => `¿Qué se puede ver en el cielo en ${l}?`,
  moEventsA: (items) => `${items}. Cada uno tiene su fecha en la lista de arriba, con un enlace a los detalles.`,
  moEventsNone: 'Este mes no hay eclipses, máximos de grandes lluvias de estrellas, solsticios, equinoccios ni oposiciones de planetas; lo que hay que mirar son las fases de la Luna y los planetas.',
  moPast: (l) => `Estas son las fechas tal como ocurrieron en ${l}.`,
  fWhenQ: (m, y) => `¿Cuándo es la luna llena de ${m} de ${y}?`,
  fWhenA: (d, t, blue) =>
    `La Luna está exactamente llena a las ${t} del ${d}. ${blue ? `Vuelve a estar llena el mismo mes, el ${blue}: una «luna azul». ` : ''}A simple vista parece llena más o menos una noche antes y otra después. La página pasa la hora a tu huso horario y da la salida y la puesta para tu ubicación.`,
  fNameQ: (m) => `¿Cómo se llama la luna llena de ${m}?`,
  fNameA: (n, meaning) => `En los almanaques de Norteamérica es la ${n}. ${meaning}`,
  fSuperQ: (m, y) => `¿Es una superluna la luna llena de ${m} de ${y}?`,
  fSuperA: (km, size, ecl) =>
    `${size === 'supermoon' ? 'Sí.' : size === 'micromoon' ? 'No, al contrario: es una microluna, una de las lunas llenas más lejanas del año.' : 'No.'} En el momento de la luna llena está a ${km} km de la Tierra (la media es de unos 384 400 km). ${size === 'supermoon' ? 'Está lo bastante cerca para llamarla superluna: se ve hasta un 7 % más grande y brillante que una luna llena media, una diferencia difícil de notar sin comparar fotos.' : ''}${ecl ? ` Además hay eclipse: ${ecl}.` : ''}`.trim(),
  fYearsQ: (m) => `¿Cuándo es la luna llena de ${m} en los próximos años?`,
  fYearsA: (list) => `${list} (fechas en UTC).`,
};

const pt: SkyFaqWords = {
  moEventItem: (t, d) => `${t}, em ${d}`,
  eWhenQ: (t) => `Quando é o ${t.charAt(0).toLowerCase()}${t.slice(1)}?`,
  eWhenA: (d, t, lunar, total, whole) =>
    `O máximo é às ${t} de ${d.toLowerCase()}. ${lunar ? `Um eclipse lunar acontece no mesmo instante para todos: ${whole ? `do primeiro toque da Lua na sombra externa até o último, dura ${whole}` : ''}${total ? `, com ${total} de totalidade` : ''}. ` : 'Um eclipse solar chega a cada lugar num horário diferente: os horários locais para a sua localização e para 52 cidades estão nesta página. '}A seção da sua localização converte para o seu fuso horário.`,
  eWhereQ: (solar) => (solar ? 'Onde dá para ver este eclipse solar?' : 'Onde dá para ver este eclipse lunar?'),
  eWhereTail: (solar, central) =>
    solar
      ? central
        ? 'No resto dessas regiões o Sol fica só parcialmente coberto, e menos quanto mais longe da faixa.'
        : 'É parcial em todo lugar: o centro da sombra da Lua não toca a Terra, e a parte coberta é maior perto da borda da região.'
      : 'É visível em toda a metade da Terra onde é noite; perto da borda, a Lua nasce ou se põe durante o eclipse.',
  eSafeQ: (solar) => (solar ? 'É seguro olhar este eclipse?' : 'É seguro olhar um eclipse lunar?'),
  eSafeA: (k) =>
    k === 'lunar'
      ? 'Sim. Um eclipse lunar é só a Lua na sombra da Terra: dá para olhar a olho nu, com binóculos ou telescópio, pelo tempo que você quiser.'
      : k === 'total'
        ? 'Só com proteção adequada, exceto durante a totalidade. Use óculos de eclipse ou um visor de mão que atenda à norma ISO 12312-2, ou um projetor de furo; óculos de sol comuns não protegem. Só dentro da faixa, e só enquanto o Sol está totalmente coberto, dá para olhar sem eles; coloque-os de volta no primeiro ponto de luz. Fora da faixa não há nenhum momento seguro. Câmeras, binóculos e telescópios precisam de um filtro solar na frente.'
        : k === 'annular' || k === 'hybrid'
          ? 'Nunca sem proteção adequada. Até o anel fino que sobra em volta da Lua é brilhante o bastante para queimar a retina sem dor, então não há nenhum momento seguro para olhar a olho nu. Use óculos de eclipse ou um visor de mão que atenda à norma ISO 12312-2, ou um projetor de furo; óculos de sol comuns não protegem. Câmeras, binóculos e telescópios precisam de um filtro solar na frente.'
          : 'Nunca sem proteção adequada: a parte do Sol que fica descoberta pode queimar a retina sem nenhuma dor. Use óculos de eclipse ou um visor de mão que atenda à norma ISO 12312-2, ou um projetor de furo; óculos de sol comuns não protegem. Câmeras, binóculos e telescópios precisam de um filtro solar na frente.',
  eNoticeQ: 'Vou perceber este eclipse?',
  eNoticeA: (min) =>
    `A olho nu, quase certamente não. A Lua só toca de leve a sombra externa da Terra, por cerca de ${min} minutos, e o escurecimento é fraco demais. Um fotógrafo pode tentar: fotografe a Lua antes e no máximo com exatamente as mesmas configurações e compare; pode aparecer uma sombra sutil numa borda.`,
  eNextQ: (solar) => (solar ? 'Quando é o próximo eclipse solar?' : 'Quando é o próximo eclipse lunar?'),
  eNextA: (t, d, link) => `O próximo é o ${link ? `[${t.charAt(0).toLowerCase()}${t.slice(1)}](${link})` : `${t.charAt(0).toLowerCase()}${t.slice(1)}`}, com máximo em ${d.toLowerCase()}.`,
  mWhenQ: (n, y) => `Quando é o pico das ${n} em ${y}?`,
  mWhenA: (n, d, t, a, b) =>
    `O pico das ${n} deve acontecer por volta das ${t} de ${d}. A chuva fica ativa mais ou menos de ${a} a ${b}, então também aparecem meteoros nas noites antes e depois. Aparecem mais quando o radiante está alto e o céu escuro, em geral nas horas antes do amanhecer; a seção acima calcula o melhor horário para a sua localização.`,
  mHowManyQ: (n) => `Quantos meteoros das ${n} dá para ver por hora?`,
  mHowManyA: (z, pct, bright) =>
    `Cerca de ${z} por hora no melhor caso: é a taxa horária zenital, o que uma pessoa veria num céu perfeitamente escuro com o radiante no zênite. Na prática são menos: com o radiante a 30° de altura, metade, e a poluição luminosa pode reduzir a contagem a poucos. No pico deste ano a Lua está ${pct} iluminada, ${bright ? 'então a luz dela vai esconder os meteoros mais fracos; fique de costas para ela ou com ela fora da vista.' : 'então o céu fica escuro o bastante para os meteoros mais fracos.'}`,
  mWhereQ: (n) => `De onde no mundo dá para ver as ${n}?`,
  mWhereA: (n, north, limit, con) =>
    `O radiante das ${n} fica em ${con}, ao ${north ? 'norte' : 'sul'} do equador celeste, então elas são mais bem vistas do hemisfério ${north ? 'norte' : 'sul'}, onde ele sobe mais alto. ${limit >= 90 ? 'Dá para vê-las dos dois hemisférios.' : `Ao ${north ? 'sul' : 'norte'} de cerca de ${limit}° de latitude ${north ? 'S' : 'N'} o radiante nunca nasce, e quase nenhum meteoro é visto.`}`,
  mCauseQ: (n) => `O que causa as ${n}?`,
  mCauseA: (n, p) =>
    `A Terra atravessa uma corrente de poeira deixada pelo ${p}. Os grãos, quase todos menores que um grão de areia, entram na alta atmosfera em grande velocidade e queimam a uns 100 km de altura; como viajam lado a lado, os rastros parecem sair de um mesmo ponto do céu, o radiante, que dá nome às ${n}.`,
  moFullQ: (l) => `Quando é a lua cheia em ${l}?`,
  moFullA: (items, link) => `${items} Horários em UTC; a [página da lua cheia](${link}) dá o horário na sua localização e quando ela nasce e se põe.`,
  moFullItem: (d, t, n) => `A ${n} é em ${d}, às ${t}.`,
  moNewQ: (l) => `Quando é a lua nova em ${l}?`,
  moNewA: (dates) => `A lua nova é em ${dates} (UTC). As noites em volta são as mais escuras do mês, as melhores para estrelas fracas, a Via Láctea e meteoros.`,
  moEventsQ: (l) => `O que dá para ver no céu em ${l}?`,
  moEventsA: (items) => `${items}. Cada um tem a data na lista acima, com um link para os detalhes.`,
  moEventsNone: 'Neste mês não há eclipses, picos de grandes chuvas de meteoros, solstícios, equinócios nem oposições de planetas; as fases da Lua e os planetas são o que observar.',
  moPast: (l) => `Estas são as datas como aconteceram em ${l}.`,
  fWhenQ: (m, y) => `Quando é a lua cheia de ${m} de ${y}?`,
  fWhenA: (d, t, blue) =>
    `A Lua fica exatamente cheia às ${t} de ${d}. ${blue ? `Ela fica cheia de novo no mesmo mês, em ${blue}: uma “lua azul”. ` : ''}A olho nu ela parece cheia por cerca de uma noite antes e uma depois. A página converte o horário para o seu fuso e dá o nascer e o pôr da Lua na sua localização.`,
  fNameQ: (m) => `Qual é o nome da lua cheia de ${m}?`,
  fNameA: (n, meaning) => `Nos almanaques da América do Norte ela é a ${n}. ${meaning}`,
  fSuperQ: (m, y) => `A lua cheia de ${m} de ${y} é uma superlua?`,
  fSuperA: (km, size, ecl) =>
    `${size === 'supermoon' ? 'Sim.' : size === 'micromoon' ? 'Não, o contrário: é uma microlua, uma das luas cheias mais distantes do ano.' : 'Não.'} No momento da lua cheia ela está a ${km} km da Terra (a média é de cerca de 384.400 km). ${size === 'supermoon' ? 'É perto o bastante para ser chamada de superlua: parece até uns 7% maior e mais brilhante que uma lua cheia média, diferença difícil de perceber sem comparar fotos.' : ''}${ecl ? ` Também há eclipse: ${ecl}.` : ''}`.trim(),
  fYearsQ: (m) => `Quando é a lua cheia de ${m} nos próximos anos?`,
  fYearsA: (list) => `${list} (datas em UTC).`,
};

/** "Totale Sonnenfinsternis am …" inside a sentence: the adjective in lower case. */
const deIn = (t: string) => t.replace(/^(Partielle|Totale|Ringförmige|Hybride) /, (x) => x.toLowerCase());
const de: SkyFaqWords = {
  moEventItem: (t, d) => `${t} am ${d}`,
  eWhenQ: (t) => `Wann ist die ${deIn(t)}?`,
  eWhenA: (d, t, lunar, total, whole) =>
    `Das Maximum ist um ${t} am ${d}. ${lunar ? `Eine Mondfinsternis geschieht für alle im selben Augenblick: ${whole ? `von der ersten bis zur letzten Berührung des Halbschattens dauert sie ${whole}` : ''}${total ? `, die Totalität ${total}` : ''}. ` : 'Eine Sonnenfinsternis erreicht jeden Ort zu einer anderen Zeit: Die Ortszeiten für Ihren Ort und für 52 Städte stehen auf dieser Seite. '}Der Abschnitt zu Ihrem Ort rechnet sie in Ihre Zeitzone um.`,
  eWhereQ: (solar) => (solar ? 'Wo ist diese Sonnenfinsternis zu sehen?' : 'Wo ist diese Mondfinsternis zu sehen?'),
  eWhereTail: (solar, central) =>
    solar
      ? central
        ? 'Überall sonst in diesen Gebieten wird die Sonne nur teilweise bedeckt, und umso weniger, je weiter der Ort von der Zone entfernt ist.'
        : 'Sie ist überall partiell: Die Mitte des Mondschattens verfehlt die Erde, und am Rand des Gebiets ist der bedeckte Teil am größten.'
      : 'Sie ist auf der ganzen Nachtseite der Erde zu sehen; nahe dem Rand geht der Mond während der Finsternis auf oder unter.',
  eSafeQ: (solar) => (solar ? 'Kann man diese Finsternis gefahrlos ansehen?' : 'Kann man eine Mondfinsternis gefahrlos ansehen?'),
  eSafeA: (k) =>
    k === 'lunar'
      ? 'Ja. Bei einer Mondfinsternis steht nur der Mond im Erdschatten: Man kann sie mit bloßem Auge, mit dem Fernglas oder dem Teleskop so lange ansehen, wie man möchte.'
      : k === 'total'
        ? 'Nur mit geeignetem Augenschutz, außer während der Totalität selbst. Verwenden Sie eine Finsternisbrille oder einen Handbetrachter nach ISO 12312-2 oder eine Lochkamera; normale Sonnenbrillen schützen nicht. Nur innerhalb der Zone und nur solange die Sonne ganz bedeckt ist, darf man ohne Schutz hinsehen; setzen Sie die Brille beim ersten hellen Lichtpunkt wieder auf. Außerhalb der Zone gibt es keinen sicheren Moment. Kameras, Ferngläser und Teleskope brauchen vorne einen Sonnenfilter.'
        : k === 'annular' || k === 'hybrid'
          ? 'Nie ohne geeigneten Augenschutz. Selbst der schmale Ring um den Mond ist so hell, dass er die Netzhaut schmerzlos verbrennen kann: Es gibt keinen Moment, in dem man mit bloßem Auge hinsehen darf. Verwenden Sie eine Finsternisbrille oder einen Handbetrachter nach ISO 12312-2 oder eine Lochkamera; normale Sonnenbrillen schützen nicht. Kameras, Ferngläser und Teleskope brauchen vorne einen Sonnenfilter.'
          : 'Nie ohne geeigneten Augenschutz: Der unbedeckte Teil der Sonne kann die Netzhaut schmerzlos verbrennen. Verwenden Sie eine Finsternisbrille oder einen Handbetrachter nach ISO 12312-2 oder eine Lochkamera; normale Sonnenbrillen schützen nicht. Kameras, Ferngläser und Teleskope brauchen vorne einen Sonnenfilter.',
  eNoticeQ: 'Merkt man etwas von dieser Finsternis?',
  eNoticeA: (min) =>
    `Mit bloßem Auge so gut wie sicher nicht. Der Mond streift den äußeren Erdschatten nur, etwa ${min} Minuten lang, und die Verdunkelung ist zu schwach. Fotografen können es versuchen: Den Mond vor und während des Maximums mit genau denselben Einstellungen aufnehmen und vergleichen; an einem Rand kann eine leichte Tönung zu sehen sein.`,
  eNextQ: (solar) => (solar ? 'Wann ist die nächste Sonnenfinsternis danach?' : 'Wann ist die nächste Mondfinsternis danach?'),
  eNextA: (t, d, link) => `Die nächste ist die ${link ? `[${deIn(t)}](${link})` : `${deIn(t)}`}, mit dem Maximum am ${d}.`,
  mWhenQ: (n, y) => `Wann haben die ${n} ${y} ihr Maximum?`,
  mWhenA: (n, d, t, a, b) =>
    `Das Maximum der ${n} wird um ${t} am ${d} erwartet. Der Strom ist etwa vom ${a} bis ${b} aktiv, daher zeigen sich auch in den Nächten davor und danach Sternschnuppen. Am meisten sieht man, wenn der Radiant hoch steht und der Himmel dunkel ist, meist in den Stunden vor der Morgendämmerung; der Abschnitt oben berechnet die beste Stunde für Ihren Ort.`,
  mHowManyQ: (n) => `Wie viele Sternschnuppen der ${n} sieht man pro Stunde?`,
  mHowManyA: (z, pct, bright) =>
    `Bestenfalls etwa ${z} pro Stunde: Das ist die zenitale stündliche Rate, also was eine Person unter perfekt dunklem Himmel mit dem Radianten im Zenit sehen würde. Tatsächlich sind es weniger: Steht der Radiant 30° hoch, etwa die Hälfte, und Lichtverschmutzung kann die Zahl auf eine Handvoll drücken. Beim diesjährigen Maximum ist der Mond zu ${pct} beleuchtet, ${bright ? 'sein Licht überstrahlt also die schwächeren Sternschnuppen; drehen Sie ihm den Rücken zu.' : 'der Himmel bleibt also dunkel genug für die schwächeren Sternschnuppen.'}`,
  mWhereQ: (n) => `Wo auf der Welt sieht man die ${n}?`,
  mWhereA: (n, north, limit, con) =>
    `Der Radiant der ${n} liegt im Sternbild ${con}, ${north ? 'nördlich' : 'südlich'} des Himmelsäquators; am besten sieht man sie daher von der ${north ? 'Nord' : 'Süd'}halbkugel, wo er am höchsten steigt. ${limit >= 90 ? 'Beide Halbkugeln können sie sehen.' : `${north ? 'Südlich' : 'Nördlich'} von etwa ${limit}° ${north ? 'Süd' : 'Nord'} geht der Radiant nie auf, und man sieht kaum welche.`}`,
  mCauseQ: (n) => `Woher kommen die ${n}?`,
  mCauseA: (n, p) =>
    `Die Erde kreuzt einen Staubstrom; seine Quelle: ${p}. Die Körnchen, meist kleiner als ein Sandkorn, treffen mit hoher Geschwindigkeit auf die obere Atmosphäre und verglühen in etwa 100 km Höhe; weil sie parallel fliegen, scheinen alle Spuren von einem Punkt am Himmel zu kommen, dem Radianten, nach dem die ${n} benannt sind.`,
  moFullQ: (l) => `Wann ist Vollmond im ${l}?`,
  moFullA: (items, link) => `${items} Zeiten in UTC; die [Vollmondseite](${link}) nennt die Zeit an Ihrem Ort und wann der Mond auf- und untergeht.`,
  moFullItem: (d, t, n) => `Der ${n} ist am ${d} um ${t}.`,
  moNewQ: (l) => `Wann ist Neumond im ${l}?`,
  moNewA: (dates) => `Neumond ist am ${dates} (UTC). Die Nächte um diesen Tag sind die dunkelsten des Monats, am besten für schwache Sterne, die Milchstraße und Sternschnuppen.`,
  moEventsQ: (l) => `Was ist im ${l} am Himmel zu sehen?`,
  moEventsA: (items) => `${items}. Jedes Ereignis steht mit Datum in der Liste oben, mit einem Link zu den Einzelheiten.`,
  moEventsNone: 'In diesem Monat gibt es keine Finsternis, kein Maximum eines großen Meteorstroms, keine Sonnenwende, keine Tagundnachtgleiche und keine Opposition eines Planeten; zu beobachten sind die Mondphasen und die Planeten.',
  moPast: (l) => `Das sind die Daten, wie sie im ${l} eingetreten sind.`,
  fWhenQ: (m, y) => `Wann ist Vollmond im ${m} ${y}?`,
  fWhenA: (d, t, blue) =>
    `Der Mond ist genau um ${t} am ${d} voll. ${blue ? `Im selben Monat ist er am ${blue} ein zweites Mal voll: ein „Blue Moon“. ` : ''}Für das Auge wirkt er etwa eine Nacht davor und danach voll. Die Seite rechnet die Zeit in Ihre Zeitzone um und nennt Mondauf- und -untergang für Ihren Ort.`,
  fNameQ: (m) => `Wie heißt der Vollmond im ${m}?`,
  fNameA: (n, meaning) => `In nordamerikanischen Almanachen heißt er ${n}. ${meaning}`,
  fSuperQ: (m, y) => `Ist der Vollmond im ${m} ${y} ein Supermond?`,
  fSuperA: (km, size, ecl) =>
    `${size === 'supermoon' ? 'Ja.' : size === 'micromoon' ? 'Nein, im Gegenteil: Er ist ein Minimond, einer der fernsten Vollmonde des Jahres.' : 'Nein.'} Im Moment des Vollmonds ist der Mond ${km} km von der Erde entfernt (im Mittel etwa 384.400 km). ${size === 'supermoon' ? 'Das ist nah genug für einen Supermond: Er wirkt bis zu etwa 7 % größer und heller als ein durchschnittlicher Vollmond, ein Unterschied, den man ohne Vergleichsfoto kaum sieht.' : ''}${ecl ? ` Außerdem gibt es eine Finsternis: ${ecl}.` : ''}`.trim(),
  fYearsQ: (m) => `Wann ist der Vollmond im ${m} in den nächsten Jahren?`,
  fYearsA: (list) => `${list} (Daten in UTC).`,
};

const fr: SkyFaqWords = {
  moEventItem: (t, d) => `${t}, le ${d}`,
  eWhenQ: (t) => `Quand a lieu l’${t.charAt(0).toLowerCase()}${t.slice(1)}\u00a0?`,
  eWhenA: (d, t, lunar, total, whole) =>
    `Le maximum a lieu à ${t} le ${d.toLowerCase()}. ${lunar ? `Une éclipse de Lune se produit au même instant pour tout le monde : ${whole ? `du premier au dernier contact de la Lune avec la pénombre, elle dure ${whole}` : ''}${total ? `, dont ${total} de totalité` : ''}. ` : 'Une éclipse de Soleil atteint chaque lieu à une heure différente : les horaires locaux pour votre lieu et pour 52 villes sont sur cette page. '}La section sur votre lieu convertit l’heure dans votre fuseau horaire.`,
  eWhereQ: (solar) => (solar ? 'D’où peut-on voir cette éclipse de Soleil\u00a0?' : 'D’où peut-on voir cette éclipse de Lune\u00a0?'),
  eWhereTail: (solar, central) =>
    solar
      ? central
        ? 'Partout ailleurs dans ces régions, le Soleil n’est que partiellement caché, et d’autant moins qu’on est loin de la bande.'
        : 'Elle est partielle partout : le centre de l’ombre de la Lune manque la Terre, et la part cachée est la plus grande près du bord de la région.'
      : 'Elle est visible depuis toute la moitié de la Terre où il fait nuit ; près du bord, la Lune se lève ou se couche pendant l’éclipse.',
  eSafeQ: (solar) => (solar ? 'Peut-on regarder cette éclipse sans danger\u00a0?' : 'Peut-on regarder une éclipse de Lune sans danger\u00a0?'),
  eSafeA: (k) =>
    k === 'lunar'
      ? 'Oui. Une éclipse de Lune, c’est seulement la Lune dans l’ombre de la Terre : on peut la regarder à l’œil nu, aux jumelles ou au télescope aussi longtemps qu’on veut.'
      : k === 'total'
        ? 'Seulement avec une protection adaptée, sauf pendant la totalité elle-même. Utilisez des lunettes d’éclipse ou une visionneuse à main conformes à la norme ISO 12312-2, ou un sténopé ; les lunettes de soleil ordinaires ne protègent pas. Ce n’est que dans la bande, et seulement pendant que le Soleil est entièrement caché, qu’on peut regarder sans elles ; remettez-les dès le premier point de lumière. Hors de la bande, il n’y a aucun moment sans danger. Appareils photo, jumelles et télescopes ont besoin d’un filtre solaire à l’avant.'
        : k === 'annular' || k === 'hybrid'
          ? 'Jamais sans protection adaptée. Même le mince anneau laissé autour de la Lune est assez lumineux pour brûler la rétine sans douleur : il n’y a aucun moment où l’on peut regarder à l’œil nu. Utilisez des lunettes d’éclipse ou une visionneuse à main conformes à la norme ISO 12312-2, ou un sténopé ; les lunettes de soleil ordinaires ne protègent pas. Appareils photo, jumelles et télescopes ont besoin d’un filtre solaire à l’avant.'
          : 'Jamais sans protection adaptée : la partie du Soleil qui reste découverte peut brûler la rétine sans aucune douleur. Utilisez des lunettes d’éclipse ou une visionneuse à main conformes à la norme ISO 12312-2, ou un sténopé ; les lunettes de soleil ordinaires ne protègent pas. Appareils photo, jumelles et télescopes ont besoin d’un filtre solaire à l’avant.',
  eNoticeQ: 'Verra-t-on quelque chose de cette éclipse\u00a0?',
  eNoticeA: (min) =>
    `À l’œil nu, presque certainement pas. La Lune ne fait qu’effleurer la pénombre de la Terre, pendant environ ${min} minutes, et l’assombrissement est trop faible. Un photographe peut essayer : photographiez la Lune avant et au maximum avec exactement les mêmes réglages, puis comparez ; un léger voile peut apparaître sur un bord.`,
  eNextQ: (solar) => (solar ? 'Quelle est l’éclipse de Soleil suivante\u00a0?' : 'Quelle est l’éclipse de Lune suivante\u00a0?'),
  eNextA: (t, d, link) => `La suivante est l’${link ? `[${t.charAt(0).toLowerCase()}${t.slice(1)}](${link})` : `${t.charAt(0).toLowerCase()}${t.slice(1)}`}, avec un maximum le ${d.toLowerCase()}.`,
  mWhenQ: (n, y) => `Quand est le pic des ${n} en ${y}\u00a0?`,
  mWhenA: (n, d, t, a, b) =>
    `Le pic des ${n} est attendu vers ${t} le ${d}. L’essaim est actif à peu près du ${a} au ${b} : on voit donc aussi des étoiles filantes les nuits d’avant et d’après. On en voit le plus quand le radiant est haut et le ciel noir, en général dans les heures avant l’aube ; la section ci-dessus calcule la meilleure heure pour votre lieu.`,
  mHowManyQ: (n) => `Combien d’étoiles filantes des ${n} voit-on par heure\u00a0?`,
  mHowManyA: (z, pct, bright) =>
    `Environ ${z} par heure au mieux : c’est le taux horaire zénithal, ce que verrait une personne sous un ciel parfaitement noir avec le radiant au zénith. En pratique, on en voit moins : avec le radiant à 30° de hauteur, environ la moitié, et la pollution lumineuse peut réduire le compte à quelques-unes. Au pic de cette année, la Lune est éclairée à ${pct}, ${bright ? 'sa lumière cachera donc les étoiles filantes les plus faibles ; tournez-lui le dos.' : 'le ciel restera donc assez noir pour les plus faibles.'}`,
  mWhereQ: (n) => `D’où peut-on voir les ${n} dans le monde\u00a0?`,
  mWhereA: (n, north, limit, con) =>
    `Le radiant des ${n} est dans la constellation ${con}, au ${north ? 'nord' : 'sud'} de l’équateur céleste : on les voit donc mieux depuis l’hémisphère ${north ? 'nord' : 'sud'}, où il monte le plus haut. ${limit >= 90 ? 'Les deux hémisphères peuvent les voir.' : `Au ${north ? 'sud' : 'nord'} d’environ ${limit}° de latitude ${north ? 'sud' : 'nord'}, le radiant ne se lève jamais et on n’en voit presque aucune.`}`,
  mCauseQ: (n) => `D’où viennent les ${n}\u00a0?`,
  mCauseA: (n, p) =>
    `La Terre traverse un courant de poussières laissé par ${p.startsWith('comète') ? 'la' : 'l’'}${p.startsWith('comète') ? ' ' : ''}${p}. Ces grains, presque tous plus petits qu’un grain de sable, entrent dans la haute atmosphère à grande vitesse et se consument vers 100 km d’altitude ; comme ils voyagent côte à côte, leurs traînées semblent partir d’un même point du ciel, le radiant, qui donne leur nom aux ${n}.`,
  moFullQ: (l) => `Quand est la pleine lune en ${l}\u00a0?`,
  moFullA: (items, link) => `${items} Heures en UTC ; la [page de la pleine lune](${link}) donne l’heure chez vous et les heures de lever et de coucher.`,
  moFullItem: (d, t, n) => `La ${n} a lieu le ${d} à ${t}.`,
  moNewQ: (l) => `Quand est la nouvelle lune en ${l}\u00a0?`,
  moNewA: (dates) => `La nouvelle lune a lieu le ${dates} (UTC). Les nuits autour sont les plus noires du mois, les meilleures pour les étoiles faibles, la Voie lactée et les étoiles filantes.`,
  moEventsQ: (l) => `Que voir dans le ciel en ${l}\u00a0?`,
  moEventsA: (items) => `${items}. Chaque événement figure avec sa date dans la liste ci-dessus, avec un lien vers les détails.`,
  moEventsNone: 'Ce mois-ci, pas d’éclipse, pas de pic d’un grand essaim d’étoiles filantes, pas de solstice ni d’équinoxe, et aucune planète à l’opposition ; ce sont les phases de la Lune et les planètes qu’il faut suivre.',
  moPast: (l) => `Voici les dates telles qu’elles ont eu lieu en ${l}.`,
  fWhenQ: (m, y) => `Quand est la pleine lune de ${m} ${y}\u00a0?`,
  fWhenA: (d, t, blue) =>
    `La Lune est exactement pleine à ${t} le ${d}. ${blue ? `Elle est pleine une seconde fois le même mois, le ${blue} : une « lune bleue ». ` : ''}À l’œil nu, elle paraît pleine environ une nuit avant et une nuit après. La page convertit l’heure dans votre fuseau et donne le lever et le coucher de la Lune chez vous.`,
  fNameQ: (m) => `Comment s’appelle la pleine lune de ${m}\u00a0?`,
  fNameA: (n, meaning) => `Dans les almanachs nord-américains, c’est la ${n}. ${meaning}`,
  fSuperQ: (m, y) => `La pleine lune de ${m} ${y} est-elle une super lune\u00a0?`,
  fSuperA: (km, size, ecl) =>
    `${size === 'supermoon' ? 'Oui.' : size === 'micromoon' ? 'Non, au contraire : c’est une mini-lune, l’une des pleines lunes les plus lointaines de l’année.' : 'Non.'} Au moment de la pleine lune, elle est à ${km} km de la Terre (en moyenne environ 384 400 km). ${size === 'supermoon' ? 'C’est assez proche pour parler de super lune : elle paraît jusqu’à environ 7 % plus grande et plus lumineuse qu’une pleine lune moyenne, une différence difficile à voir sans comparer des photos.' : ''}${ecl ? ` Il y a aussi une éclipse : ${ecl}.` : ''}`.trim(),
  fYearsQ: (m) => `Quand est la pleine lune de ${m} les prochaines années\u00a0?`,
  fYearsA: (list) => `${list} (dates en UTC).`,
};

export const SKY_FAQ_WORDS: Record<Locale, SkyFaqWords> = { en, es, pt, de, fr };
