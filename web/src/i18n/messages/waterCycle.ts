/** The water cycle explained (/water-cycle and twins): stores, steps, yearly flows and residence times. */
import type { Locale } from '../locales';
import { RESIDENCE } from '../../lib/waterCycle';

type Flows = { oceanEvaporation: number; oceanPrecipitation: number; landPrecipitation: number; landEvapotranspiration: number; runoff: number };

export interface WaterCycleMessages {
  path: string;
  home: string;
  crumb: string;
  metaTitle: string;
  description: string;
  title: string;
  lede: string;
  /** "486,000 km³" from a whole number of km³ already formatted. */
  km3: (n: string) => string;
  whereHeading: string;
  /** Oceans, ice, groundwater, the rest: same order as the bar. */
  stores: [string, string, string, string];
  freshShare: string;
  howHeading: string;
  /** The process diagram in "How water moves": labels, a caption and the text alternative. */
  process: {
    evaporation: string;
    transpiration: string;
    condensation: string;
    precipitation: string;
    runoff: string;
    infiltration: string;
    groundwaterFlow: string;
    waterTable: string;
    wind: string;
    oceans: string;
    ice: string;
    /** "96.5% of Earth’s water", from a formatted percentage. */
    share: (pct: string) => string;
    caption: string;
    /** Shares of oceans, ice and groundwater, then the average stays in the air, ocean, deep groundwater and Antarctic ice, each as "store: time". */
    label: (ocean: string, ice: string, ground: string, air: string, sea: string, deep: string, antarctic: string) => string;
  };
  steps: [string, string][];
  flowHeading: string;
  diagramLabel: (f: Flows) => string;
  diagram: {
    evaporation: string;
    rainSnow: string;
    windCarries: string;
    plantsSoil: string;
    rivers: string;
    ocean: string;
    land: string;
    unit: string;
  };
  /** Total rain and snow a year, the depth it would make over the planet (cm, and inches in English). */
  totalRain: (total: string, cm: string, inches: string) => string;
  landAndSea: (land: string, landCm: string, ocean: string, oceanCm: string, runoff: string) => string;
  air: (inAir: string, total: string, from: string, to: string) => string;
  stayHeading: string;
  stayCaption: string;
  stayCols: { store: string; time: string };
  /** Same order as RESIDENCE in lib/waterCycle. */
  residence: [string, string][];
  stayNote: string;
  warmingHeading: string;
  warming: string;
  /** Links in [text](/path) form; English-only pages say so. */
  seeLocal: string;
  credit: string;
}

const en: WaterCycleMessages = {
  path: '/water-cycle',
  home: 'Home',
  crumb: 'The water cycle',
  metaTitle: 'The water cycle explained: where Earth’s water goes',
  description:
    'Where Earth’s water is stored, how it moves through evaporation, clouds, rain and rivers, and how little of it is usable fresh water.',
  title: 'The water cycle',
  lede: 'The same water has been moving between sea, sky and land for billions of years. Here is where it is stored, how it moves, and how little of it is fresh water we can use.',
  km3: (n) => `${n} km³`,
  whereHeading: 'Where Earth’s water is',
  stores: ['Oceans, seas and bays', 'Ice caps, glaciers and permanent snow', 'Groundwater', 'Lakes, rivers, soil, air and living things'],
  freshShare:
    'Only about 2.5% of all water is fresh, and most of that is locked in ice or deep underground. The lakes and rivers we see hold less than a hundredth of a percent of the planet’s water.',
  howHeading: 'How water moves',
  steps: [
    ['Evaporation', 'The Sun heats oceans, lakes and wet ground, turning water into vapour. About 86% of evaporation comes from the oceans.'],
    ['Transpiration', 'Plants pull water from the soil and release it from their leaves; a large oak can give off over 100 gallons on a summer day.'],
    ['Condensation', 'Rising air cools, and vapour condenses on tiny dust and salt particles to form cloud droplets.'],
    ['Precipitation', 'Droplets merge until they are heavy enough to fall as rain, snow, sleet or hail.'],
    [
      'Runoff and infiltration',
      'Some water flows over the ground into streams and rivers; some soaks in to become groundwater, which can stay underground for thousands of years.',
    ],
    [
      'Storage',
      'Water waits in oceans, ice, lakes and aquifers before the cycle continues. A water molecule spends about nine days in the air on average.',
    ],
  ],
  process: {
    evaporation: 'Evaporation',
    transpiration: 'Transpiration',
    condensation: 'Condensation',
    precipitation: 'Precipitation',
    runoff: 'Runoff',
    infiltration: 'Infiltration',
    groundwaterFlow: 'Groundwater flow',
    waterTable: 'Water table',
    wind: 'Wind carries vapour inland',
    oceans: 'Oceans',
    ice: 'Ice and snow',
    share: (pct) => `${pct} of Earth’s water`,
    caption:
      'How water moves between the ocean, the air, the land, ice and the ground. The shares of Earth’s water and the average stays come from the tables on this page.',
    label: (o, i, g, a, sea, deep, ant) =>
      `Diagram of the water cycle. The Sun evaporates water from the ocean, which holds ${o} of Earth’s water, and plants give off more by transpiration. The vapour rises, cools and condenses into clouds, and the wind carries some of it over land. It falls back as rain and snow (precipitation). On land, some water runs off over the surface into rivers and back to the sea; some soaks into the ground (infiltration) down to the water table and moves slowly through the rock back to the sea (groundwater flow). Ice caps, glaciers and snow hold ${i} of Earth’s water and groundwater ${g}. Average stays: ${a}; ${sea}; ${deep}; ${ant}.`,
  },
  flowHeading: 'How much water moves each year',
  diagramLabel: (f) =>
    `Diagram of the yearly water cycle in thousand cubic kilometres: ${f.oceanEvaporation} evaporate from the ocean and ${f.oceanPrecipitation} fall back on it as rain and snow; winds carry ${f.runoff} over land, where ${f.landPrecipitation} fall and ${f.landEvapotranspiration} rise again from soil and plants; rivers and groundwater return ${f.runoff} to the sea.`,
  diagram: {
    evaporation: 'Evaporation',
    rainSnow: 'Rain, snow',
    windCarries: 'Wind carries',
    plantsSoil: 'Plants, soil',
    rivers: 'Rivers and groundwater',
    ocean: 'Ocean',
    land: 'Land',
    unit: 'thousand km³ a year',
  },
  totalRain: (total, cm, inches) =>
    `About ${total} of rain and snow falls on Earth every year, enough to cover the whole planet ${cm} cm (about ${inches} inches) deep. The same amount evaporates, so the total stays in balance.`,
  landAndSea: (land, landCm, ocean, oceanCm, runoff) =>
    `Land gets ${land}, about ${landCm} cm a year on average, and the ocean ${ocean}, about ${oceanCm} cm. Nearly two thirds of the rain on land goes back into the air from soil, lakes and plants. The rest, ${runoff}, is the water the wind brought in from the sea, and it returns there through rivers and groundwater: roughly what all the world’s rivers carry to the sea in a year.`,
  air: (inAir, total, from, to) =>
    `The air holds only about ${inAir} of water at any moment. With ${total} falling out each year, it is replaced every ${from} to ${to} days on average.`,
  stayHeading: 'How long water stays in each place',
  stayCaption: 'Average time a water molecule spends in each store',
  stayCols: { store: 'Store', time: 'Average stay' },
  residence: RESIDENCE.map((r) => [r.store, r.time] as [string, string]),
  stayNote:
    'These are averages: a drop that falls on a hillside can reach a stream within hours, while some groundwater has been underground since the last ice age. Fast stores like the air and rivers respond to a single storm; slow ones like ice sheets and deep aquifers change over centuries.',
  warmingHeading: 'A warming world speeds it up',
  warming:
    'Warmer air holds about 7% more water vapour for each degree Celsius, so a warming climate means heavier downpours in wet places and faster drying in dry ones.',
  seeLocal: 'See it locally on [rainfall totals](/rainfall-totals), [drought](/drought) and [where your rain goes](/where-does-my-rain-go).',
  credit:
    'Water stores from the USGS Water Science School (after Gleick, 1996). Residence time and evaporation share from NASA and the USGS. Yearly flows from Trenberth and others (2007), averages for 1979–2000; residence times as summarised in Wikipedia’s Water cycle article (CC BY-SA).',
};

const es: WaterCycleMessages = {
  path: '/es/ciclo-del-agua',
  home: 'Inicio',
  crumb: 'El ciclo del agua',
  metaTitle: 'Ciclo del agua: etapas, dónde está el agua y cuánto se mueve',
  description:
    'Dónde se guarda el agua de la Tierra, cómo se mueve con la evaporación, las nubes, la lluvia y los ríos, y qué poca es agua dulce que podamos usar.',
  title: 'El ciclo del agua',
  lede: 'La misma agua lleva miles de millones de años moviéndose entre el mar, el cielo y la tierra. Aquí verás dónde se guarda, cómo se mueve y qué poca es agua dulce que podamos usar.',
  km3: (n) => `${n} km³`,
  whereHeading: 'Dónde está el agua de la Tierra',
  stores: ['Océanos, mares y bahías', 'Casquetes polares, glaciares y nieves perpetuas', 'Aguas subterráneas', 'Lagos, ríos, suelo, aire y seres vivos'],
  freshShare:
    'Solo alrededor del 2,5 % del agua es dulce, y la mayor parte está atrapada en el hielo o a gran profundidad bajo tierra. Los lagos y ríos que vemos guardan menos de una centésima parte del 1 % del agua del planeta.',
  howHeading: 'Cómo se mueve el agua',
  steps: [
    ['Evaporación', 'El Sol calienta los océanos, los lagos y el suelo húmedo y convierte el agua en vapor. Cerca del 86 % de la evaporación sale de los océanos.'],
    ['Transpiración', 'Las plantas absorben agua del suelo y la liberan por las hojas; un roble grande puede soltar más de 400 litros en un día de verano.'],
    ['Condensación', 'El aire que sube se enfría y el vapor se condensa sobre diminutas partículas de polvo y sal, formando las gotitas de las nubes.'],
    ['Precipitación', 'Las gotitas se juntan hasta que pesan lo suficiente para caer como lluvia, nieve, aguanieve o granizo.'],
    [
      'Escorrentía e infiltración',
      'Parte del agua corre por la superficie hacia arroyos y ríos; otra parte se filtra y se convierte en agua subterránea, que puede quedarse bajo tierra miles de años.',
    ],
    [
      'Almacenamiento',
      'El agua espera en océanos, hielo, lagos y acuíferos antes de seguir el ciclo. Una molécula de agua pasa en el aire unos nueve días de media.',
    ],
  ],
  process: {
    evaporation: 'Evaporación',
    transpiration: 'Transpiración',
    condensation: 'Condensación',
    precipitation: 'Precipitación',
    runoff: 'Escorrentía',
    infiltration: 'Infiltración',
    groundwaterFlow: 'Flujo subterráneo',
    waterTable: 'Nivel freático',
    wind: 'El viento lleva el vapor tierra adentro',
    oceans: 'Océanos',
    ice: 'Hielo y nieve',
    share: (pct) => `${pct} del agua de la Tierra`,
    caption:
      'Cómo se mueve el agua entre el océano, el aire, la tierra, el hielo y el subsuelo. Las proporciones del agua de la Tierra y las estancias medias salen de las tablas de esta página.',
    label: (o, i, g, a, sea, deep, ant) =>
      `Diagrama del ciclo del agua. El Sol evapora agua del océano, que guarda el ${o} del agua de la Tierra, y las plantas liberan más por transpiración. El vapor sube, se enfría y se condensa en nubes, y el viento lleva parte de él sobre tierra firme. Vuelve a caer como lluvia y nieve (precipitación). En tierra, parte del agua corre por la superficie hacia los ríos y vuelve al mar (escorrentía); otra parte se filtra en el suelo (infiltración) hasta el nivel freático y avanza despacio por las rocas de vuelta al mar (flujo subterráneo). Los casquetes polares, los glaciares y la nieve guardan el ${i} del agua de la Tierra, y las aguas subterráneas el ${g}. Estancias medias: ${a}; ${sea}; ${deep}; ${ant}.`,
  },
  flowHeading: 'Cuánta agua se mueve cada año',
  diagramLabel: (f) =>
    `Diagrama del ciclo anual del agua en miles de kilómetros cúbicos: ${f.oceanEvaporation} se evaporan del océano y ${f.oceanPrecipitation} vuelven a caer en él como lluvia y nieve; el viento lleva ${f.runoff} sobre tierra firme, donde caen ${f.landPrecipitation} y ${f.landEvapotranspiration} vuelven a subir desde el suelo y las plantas; los ríos y las aguas subterráneas devuelven ${f.runoff} al mar.`,
  diagram: {
    evaporation: 'Evaporación',
    rainSnow: 'Lluvia, nieve',
    windCarries: 'El viento lleva',
    plantsSoil: 'Plantas, suelo',
    rivers: 'Ríos y aguas subterráneas',
    ocean: 'Océano',
    land: 'Tierra',
    unit: 'miles de km³ al año',
  },
  totalRain: (total, cm) =>
    `Cada año caen en la Tierra unos ${total} de lluvia y nieve, lo bastante para cubrir todo el planeta con una capa de ${cm} cm. Se evapora la misma cantidad, así que el total se mantiene en equilibrio.`,
  landAndSea: (land, landCm, ocean, oceanCm, runoff) =>
    `En tierra firme caen ${land}, unos ${landCm} cm al año de media, y en el océano ${ocean}, unos ${oceanCm} cm. Casi dos tercios de la lluvia que cae en tierra vuelven al aire desde el suelo, los lagos y las plantas. El resto, ${runoff}, es el agua que el viento trajo del mar, y regresa a él por los ríos y las aguas subterráneas: más o menos lo que llevan al mar todos los ríos del mundo en un año.`,
  air: (inAir, total, from, to) =>
    `El aire contiene en cada momento solo unos ${inAir} de agua. Como cada año caen ${total}, esa agua se renueva de media cada ${from} a ${to} días.`,
  stayHeading: 'Cuánto tiempo pasa el agua en cada lugar',
  stayCaption: 'Tiempo medio que pasa una molécula de agua en cada reserva',
  stayCols: { store: 'Reserva', time: 'Estancia media' },
  residence: [
    ['Atmósfera', '9 días'],
    ['Humedad del suelo', '1 a 2 meses'],
    ['Ríos', '2 a 6 meses'],
    ['Nieve estacional', '2 a 6 meses'],
    ['Glaciares', '20 a 100 años'],
    ['Lagos', '50 a 100 años'],
    ['Aguas subterráneas poco profundas', '100 a 200 años'],
    ['Océanos', '3200 años'],
    ['Aguas subterráneas profundas', '10 000 años'],
    ['Hielo antártico', '20 000 años'],
  ],
  stayNote:
    'Son medias: una gota que cae en una ladera puede llegar a un arroyo en pocas horas, mientras que parte del agua subterránea lleva bajo tierra desde la última glaciación. Las reservas rápidas, como el aire y los ríos, responden a una sola tormenta; las lentas, como los casquetes de hielo y los acuíferos profundos, cambian a lo largo de siglos.',
  warmingHeading: 'Un mundo más cálido lo acelera',
  warming:
    'El aire más cálido contiene cerca de un 7 % más de vapor de agua por cada grado Celsius, así que un clima más cálido trae aguaceros más intensos en los lugares húmedos y una sequía más rápida en los secos.',
  seeLocal:
    'Míralo en tu zona en [lluvia acumulada](/rainfall-totals), [sequía](/drought) y [adónde va tu lluvia](/where-does-my-rain-go) (en inglés).',
  credit:
    'Reservas de agua: USGS Water Science School (según Gleick, 1996). Tiempo de permanencia y parte de la evaporación: NASA y USGS. Flujos anuales: Trenberth y otros (2007), medias de 1979–2000; tiempos de permanencia según el artículo «Water cycle» de Wikipedia (CC BY-SA).',
};

const pt: WaterCycleMessages = {
  path: '/pt/ciclo-da-agua',
  home: 'Início',
  crumb: 'O ciclo da água',
  metaTitle: 'Ciclo da água: etapas, onde está a água e quanto ela circula',
  description:
    'Onde a água da Terra fica guardada, como circula por evaporação, nuvens, chuva e rios, e como é pouca a água doce que podemos usar.',
  title: 'O ciclo da água',
  lede: 'A mesma água circula entre o mar, o céu e a terra há bilhões de anos. Veja onde ela fica guardada, como se movimenta e como é pouca a água doce que podemos usar.',
  km3: (n) => `${n} km³`,
  whereHeading: 'Onde está a água da Terra',
  stores: ['Oceanos, mares e baías', 'Calotas polares, geleiras e neve permanente', 'Água subterrânea', 'Lagos, rios, solo, ar e seres vivos'],
  freshShare:
    'Só cerca de 2,5% de toda a água é doce, e a maior parte dela está presa no gelo ou em grande profundidade no subsolo. Os lagos e rios que vemos guardam menos de um centésimo de 1% da água do planeta.',
  howHeading: 'Como a água circula',
  steps: [
    ['Evaporação', 'O Sol aquece oceanos, lagos e solo úmido e transforma a água em vapor. Cerca de 86% da evaporação vem dos oceanos.'],
    ['Transpiração', 'As plantas puxam água do solo e a liberam pelas folhas; um carvalho grande pode soltar mais de 400 litros num dia de verão.'],
    ['Condensação', 'O ar que sobe esfria, e o vapor se condensa em minúsculas partículas de poeira e sal, formando as gotículas das nuvens.'],
    ['Precipitação', 'As gotículas se juntam até ficarem pesadas o bastante para cair como chuva, neve, chuva congelada ou granizo.'],
    [
      'Escoamento e infiltração',
      'Parte da água escorre pela superfície até córregos e rios; outra parte se infiltra e vira água subterrânea, que pode ficar no subsolo por milhares de anos.',
    ],
    [
      'Armazenamento',
      'A água espera em oceanos, gelo, lagos e aquíferos antes de o ciclo continuar. Uma molécula de água passa em média uns nove dias no ar.',
    ],
  ],
  process: {
    evaporation: 'Evaporação',
    transpiration: 'Transpiração',
    condensation: 'Condensação',
    precipitation: 'Precipitação',
    runoff: 'Escoamento',
    infiltration: 'Infiltração',
    groundwaterFlow: 'Fluxo subterrâneo',
    waterTable: 'Lençol freático',
    wind: 'O vento leva o vapor para o continente',
    oceans: 'Oceanos',
    ice: 'Gelo e neve',
    share: (pct) => `${pct} da água da Terra`,
    caption:
      'Como a água circula entre o oceano, o ar, a terra, o gelo e o subsolo. As parcelas da água da Terra e os tempos médios de permanência vêm das tabelas desta página.',
    label: (o, i, g, a, sea, deep, ant) =>
      `Diagrama do ciclo da água. O Sol evapora a água do oceano, que guarda ${o} da água da Terra, e as plantas liberam mais por transpiração. O vapor sobe, esfria e se condensa em nuvens, e o vento leva parte dele para o continente. Ele volta a cair como chuva e neve (precipitação). Em terra, parte da água escorre pela superfície até os rios e volta ao mar (escoamento); outra parte se infiltra no solo (infiltração) até o lençol freático e avança devagar pelas rochas de volta ao mar (fluxo subterrâneo). Calotas polares, geleiras e neve guardam ${i} da água da Terra, e a água subterrânea ${g}. Permanência média: ${a}; ${sea}; ${deep}; ${ant}.`,
  },
  flowHeading: 'Quanta água circula por ano',
  diagramLabel: (f) =>
    `Diagrama do ciclo anual da água em milhares de quilômetros cúbicos: ${f.oceanEvaporation} evaporam do oceano e ${f.oceanPrecipitation} voltam a cair nele como chuva e neve; o vento leva ${f.runoff} para os continentes, onde caem ${f.landPrecipitation} e ${f.landEvapotranspiration} voltam a subir do solo e das plantas; rios e água subterrânea devolvem ${f.runoff} ao mar.`,
  diagram: {
    evaporation: 'Evaporação',
    rainSnow: 'Chuva, neve',
    windCarries: 'O vento leva',
    plantsSoil: 'Plantas, solo',
    rivers: 'Rios e água subterrânea',
    ocean: 'Oceano',
    land: 'Continente',
    unit: 'mil km³ por ano',
  },
  totalRain: (total, cm) =>
    `Todo ano caem na Terra cerca de ${total} de chuva e neve, o bastante para cobrir o planeta inteiro com uma camada de ${cm} cm. A mesma quantidade evapora, então o total fica em equilíbrio.`,
  landAndSea: (land, landCm, ocean, oceanCm, runoff) =>
    `Os continentes recebem ${land}, cerca de ${landCm} cm por ano em média, e o oceano ${ocean}, cerca de ${oceanCm} cm. Quase dois terços da chuva que cai nos continentes voltam para o ar a partir do solo, dos lagos e das plantas. O resto, ${runoff}, é a água que o vento trouxe do mar, e ela volta para lá pelos rios e pela água subterrânea: mais ou menos o que todos os rios do mundo levam ao mar em um ano.`,
  air: (inAir, total, from, to) =>
    `O ar guarda a cada momento só cerca de ${inAir} de água. Como caem ${total} por ano, essa água é renovada em média a cada ${from} a ${to} dias.`,
  stayHeading: 'Quanto tempo a água fica em cada lugar',
  stayCaption: 'Tempo médio que uma molécula de água passa em cada reservatório',
  stayCols: { store: 'Reservatório', time: 'Permanência média' },
  residence: [
    ['Atmosfera', '9 dias'],
    ['Umidade do solo', '1 a 2 meses'],
    ['Rios', '2 a 6 meses'],
    ['Neve sazonal', '2 a 6 meses'],
    ['Geleiras', '20 a 100 anos'],
    ['Lagos', '50 a 100 anos'],
    ['Água subterrânea rasa', '100 a 200 anos'],
    ['Oceanos', '3.200 anos'],
    ['Água subterrânea profunda', '10.000 anos'],
    ['Gelo da Antártida', '20.000 anos'],
  ],
  stayNote:
    'São médias: uma gota que cai numa encosta pode chegar a um córrego em poucas horas, enquanto parte da água subterrânea está no subsolo desde a última era glacial. Reservatórios rápidos, como o ar e os rios, respondem a uma única tempestade; os lentos, como as calotas de gelo e os aquíferos profundos, mudam ao longo de séculos.',
  warmingHeading: 'Um mundo mais quente acelera o ciclo',
  warming:
    'O ar mais quente guarda cerca de 7% mais vapor de água para cada grau Celsius, então um clima mais quente traz temporais mais fortes nos lugares úmidos e seca mais rápida nos lugares secos.',
  seeLocal:
    'Veja na sua região em [chuva acumulada](/rainfall-totals), [seca](/drought) e [para onde vai a sua chuva](/where-does-my-rain-go) (em inglês).',
  credit:
    'Reservatórios de água: USGS Water Science School (segundo Gleick, 1996). Tempo de permanência e parcela da evaporação: NASA e USGS. Fluxos anuais: Trenberth e outros (2007), médias de 1979–2000; tempos de permanência conforme o artigo “Water cycle” da Wikipédia (CC BY-SA).',
};

const de: WaterCycleMessages = {
  path: '/de/wasserkreislauf',
  home: 'Startseite',
  crumb: 'Der Wasserkreislauf',
  metaTitle: 'Wasserkreislauf einfach erklärt: wo das Wasser der Erde ist',
  description:
    'Wo das Wasser der Erde gespeichert ist, wie es durch Verdunstung, Wolken, Regen und Flüsse wandert und wie wenig davon nutzbares Süßwasser ist.',
  title: 'Der Wasserkreislauf',
  lede: 'Dasselbe Wasser wandert seit Milliarden Jahren zwischen Meer, Himmel und Land. Hier sehen Sie, wo es gespeichert ist, wie es sich bewegt und wie wenig davon Süßwasser ist, das wir nutzen können.',
  km3: (n) => `${n} km³`,
  whereHeading: 'Wo das Wasser der Erde ist',
  stores: ['Ozeane, Meere und Buchten', 'Eiskappen, Gletscher und Dauerschnee', 'Grundwasser', 'Seen, Flüsse, Boden, Luft und Lebewesen'],
  freshShare:
    'Nur etwa 2,5 % des gesamten Wassers sind Süßwasser, und das meiste davon ist im Eis oder tief im Untergrund gebunden. Die Seen und Flüsse, die wir sehen, enthalten weniger als ein Hundertstel Prozent des Wassers auf der Erde.',
  howHeading: 'Wie sich das Wasser bewegt',
  steps: [
    ['Verdunstung', 'Die Sonne erwärmt Ozeane, Seen und feuchten Boden und verwandelt Wasser in Dampf. Etwa 86 % der Verdunstung stammen aus den Ozeanen.'],
    ['Transpiration', 'Pflanzen ziehen Wasser aus dem Boden und geben es über ihre Blätter ab; eine große Eiche kann an einem Sommertag über 400 Liter abgeben.'],
    ['Kondensation', 'Aufsteigende Luft kühlt ab, und der Dampf kondensiert an winzigen Staub- und Salzteilchen zu Wolkentröpfchen.'],
    ['Niederschlag', 'Die Tröpfchen verbinden sich, bis sie schwer genug sind, um als Regen, Schnee, Schneeregen oder Hagel zu fallen.'],
    [
      'Abfluss und Versickerung',
      'Ein Teil des Wassers fließt oberirdisch in Bäche und Flüsse; ein Teil versickert und wird zu Grundwasser, das Tausende Jahre im Untergrund bleiben kann.',
    ],
    [
      'Speicherung',
      'Das Wasser verweilt in Ozeanen, Eis, Seen und Grundwasserleitern, bevor der Kreislauf weitergeht. Ein Wassermolekül bleibt im Mittel etwa neun Tage in der Luft.',
    ],
  ],
  process: {
    evaporation: 'Verdunstung',
    transpiration: 'Transpiration',
    condensation: 'Kondensation',
    precipitation: 'Niederschlag',
    runoff: 'Oberflächenabfluss',
    infiltration: 'Versickerung',
    groundwaterFlow: 'Grundwasserstrom',
    waterTable: 'Grundwasserspiegel',
    wind: 'Wind trägt Dampf landeinwärts',
    oceans: 'Ozeane',
    ice: 'Eis und Schnee',
    share: (pct) => `${pct} des Wassers der Erde`,
    caption:
      'Wie sich Wasser zwischen Ozean, Luft, Land, Eis und Untergrund bewegt. Die Anteile am Wasser der Erde und die mittleren Verweilzeiten stammen aus den Tabellen auf dieser Seite.',
    label: (o, i, g, a, sea, deep, ant) =>
      `Diagramm des Wasserkreislaufs. Die Sonne lässt Wasser aus dem Ozean verdunsten, der ${o} des Wassers der Erde enthält, und Pflanzen geben durch Transpiration weiteres ab. Der Dampf steigt auf, kühlt ab und kondensiert zu Wolken, und der Wind trägt einen Teil davon über das Land. Er fällt als Regen und Schnee zurück (Niederschlag). An Land fließt ein Teil des Wassers oberirdisch in Flüsse und zurück ins Meer (Oberflächenabfluss); ein Teil versickert im Boden (Versickerung) bis zum Grundwasserspiegel und fließt langsam durch das Gestein zurück ins Meer (Grundwasserstrom). Eiskappen, Gletscher und Schnee enthalten ${i} des Wassers der Erde, das Grundwasser ${g}. Mittlere Verweilzeiten: ${a}; ${sea}; ${deep}; ${ant}.`,
  },
  flowHeading: 'Wie viel Wasser jedes Jahr bewegt wird',
  diagramLabel: (f) =>
    `Schema des jährlichen Wasserkreislaufs in tausend Kubikkilometern: ${f.oceanEvaporation} verdunsten über dem Ozean und ${f.oceanPrecipitation} fallen als Regen und Schnee wieder hinein; der Wind trägt ${f.runoff} über das Land, wo ${f.landPrecipitation} fallen und ${f.landEvapotranspiration} aus Boden und Pflanzen wieder aufsteigen; Flüsse und Grundwasser bringen ${f.runoff} zurück ins Meer.`,
  diagram: {
    evaporation: 'Verdunstung',
    rainSnow: 'Regen, Schnee',
    windCarries: 'Wind trägt',
    plantsSoil: 'Pflanzen, Boden',
    rivers: 'Flüsse und Grundwasser',
    ocean: 'Ozean',
    land: 'Land',
    unit: 'tausend km³ pro Jahr',
  },
  totalRain: (total, cm) =>
    `Jedes Jahr fallen auf der Erde etwa ${total} Regen und Schnee, genug, um den ganzen Planeten ${cm} cm hoch zu bedecken. Dieselbe Menge verdunstet wieder, sodass die Bilanz ausgeglichen bleibt.`,
  landAndSea: (land, landCm, ocean, oceanCm, runoff) =>
    `Auf das Land fallen ${land}, im Mittel etwa ${landCm} cm im Jahr, auf den Ozean ${ocean}, etwa ${oceanCm} cm. Fast zwei Drittel des Regens auf dem Land gelangen aus Boden, Seen und Pflanzen wieder in die Luft. Der Rest, ${runoff}, ist das Wasser, das der Wind vom Meer herangetragen hat; es fließt über Flüsse und Grundwasser dorthin zurück – ungefähr so viel, wie alle Flüsse der Welt in einem Jahr ins Meer tragen.`,
  air: (inAir, total, from, to) =>
    `Die Luft enthält zu jedem Zeitpunkt nur etwa ${inAir} Wasser. Da jedes Jahr ${total} herausfallen, wird es im Mittel alle ${from} bis ${to} Tage erneuert.`,
  stayHeading: 'Wie lange das Wasser wo bleibt',
  stayCaption: 'Mittlere Zeit, die ein Wassermolekül in jedem Speicher verbringt',
  stayCols: { store: 'Speicher', time: 'Mittlere Verweildauer' },
  residence: [
    ['Atmosphäre', '9 Tage'],
    ['Bodenfeuchte', '1 bis 2 Monate'],
    ['Flüsse', '2 bis 6 Monate'],
    ['Saisonale Schneedecke', '2 bis 6 Monate'],
    ['Gletscher', '20 bis 100 Jahre'],
    ['Seen', '50 bis 100 Jahre'],
    ['Oberflächennahes Grundwasser', '100 bis 200 Jahre'],
    ['Ozeane', '3200 Jahre'],
    ['Tiefes Grundwasser', '10.000 Jahre'],
    ['Antarktisches Eis', '20.000 Jahre'],
  ],
  stayNote:
    'Das sind Mittelwerte: Ein Tropfen, der auf einen Hang fällt, kann binnen Stunden einen Bach erreichen, während manches Grundwasser seit der letzten Eiszeit im Untergrund liegt. Schnelle Speicher wie Luft und Flüsse reagieren auf ein einzelnes Unwetter; langsame wie Eisschilde und tiefe Grundwasserleiter verändern sich über Jahrhunderte.',
  warmingHeading: 'Eine wärmere Welt beschleunigt ihn',
  warming:
    'Wärmere Luft kann pro Grad Celsius etwa 7 % mehr Wasserdampf aufnehmen. Ein wärmeres Klima bringt deshalb heftigere Starkregen in feuchten Gegenden und schnellere Austrocknung in trockenen.',
  seeLocal:
    'Für Ihren Ort: [Niederschlagsmengen](/rainfall-totals), [Dürre](/drought) und [wohin Ihr Regen fließt](/where-does-my-rain-go) (auf Englisch).',
  credit:
    'Wasserspeicher: USGS Water Science School (nach Gleick, 1996). Verweildauer und Anteil der Verdunstung: NASA und USGS. Jährliche Flüsse: Trenberth und andere (2007), Mittel 1979–2000; Verweildauern nach dem Wikipedia-Artikel „Water cycle“ (CC BY-SA).',
};

const fr: WaterCycleMessages = {
  path: '/fr/cycle-de-l-eau',
  home: 'Accueil',
  crumb: 'Le cycle de l’eau',
  metaTitle: 'Cycle de l’eau expliqué : étapes, réserves et flux',
  description:
    'Où l’eau de la Terre est stockée, comment elle circule par évaporation, nuages, pluie et rivières, et la faible part d’eau douce utilisable.',
  title: 'Le cycle de l’eau',
  lede: 'La même eau circule entre la mer, le ciel et les terres depuis des milliards d’années. Voici où elle est stockée, comment elle se déplace et la faible part d’eau douce que nous pouvons utiliser.',
  km3: (n) => `${n} km³`,
  whereHeading: 'Où se trouve l’eau de la Terre',
  stores: ['Océans, mers et baies', 'Calottes glaciaires, glaciers et neiges éternelles', 'Eaux souterraines', 'Lacs, rivières, sols, air et êtres vivants'],
  freshShare:
    'Seulement 2,5 % environ de l’eau est douce, et la plus grande partie est prisonnière de la glace ou enfouie en profondeur. Les lacs et les rivières que nous voyons contiennent moins d’un centième de pour cent de l’eau de la planète.',
  howHeading: 'Comment l’eau circule',
  steps: [
    ['Évaporation', 'Le Soleil chauffe les océans, les lacs et les sols humides et transforme l’eau en vapeur. Environ 86 % de l’évaporation vient des océans.'],
    ['Transpiration', 'Les plantes puisent l’eau du sol et la rejettent par leurs feuilles ; un grand chêne peut en libérer plus de 400 litres par une journée d’été.'],
    ['Condensation', 'L’air qui monte se refroidit et la vapeur se condense sur de minuscules particules de poussière et de sel pour former les gouttelettes des nuages.'],
    ['Précipitations', 'Les gouttelettes s’assemblent jusqu’à devenir assez lourdes pour tomber en pluie, neige, neige fondue ou grêle.'],
    [
      'Ruissellement et infiltration',
      'Une partie de l’eau s’écoule en surface vers les ruisseaux et les rivières ; une autre s’infiltre et devient de l’eau souterraine, qui peut y rester des milliers d’années.',
    ],
    [
      'Stockage',
      'L’eau patiente dans les océans, la glace, les lacs et les nappes avant de reprendre le cycle. Une molécule d’eau passe en moyenne environ neuf jours dans l’air.',
    ],
  ],
  process: {
    evaporation: 'Évaporation',
    transpiration: 'Transpiration',
    condensation: 'Condensation',
    precipitation: 'Précipitations',
    runoff: 'Ruissellement',
    infiltration: 'Infiltration',
    groundwaterFlow: 'Écoulement souterrain',
    waterTable: 'Nappe phréatique',
    wind: 'Le vent pousse la vapeur vers les terres',
    oceans: 'Océans',
    ice: 'Glace et neige',
    share: (pct) => `${pct} de l’eau de la Terre`,
    caption:
      'Comment l’eau circule entre l’océan, l’air, les terres, la glace et le sous-sol. Les parts de l’eau de la Terre et les durées moyennes de séjour viennent des tableaux de cette page.',
    label: (o, i, g, a, sea, deep, ant) =>
      `Schéma du cycle de l’eau. Le Soleil fait évaporer l’eau de l’océan, qui contient ${o} de l’eau de la Terre, et les plantes en rejettent davantage par transpiration. La vapeur monte, se refroidit et se condense en nuages, et le vent en pousse une partie au-dessus des terres. Elle retombe en pluie et en neige (précipitations). Sur les terres, une partie de l’eau ruisselle en surface jusqu’aux rivières puis à la mer (ruissellement) ; une autre s’infiltre dans le sol (infiltration) jusqu’à la nappe phréatique et rejoint lentement la mer à travers les roches (écoulement souterrain). Les calottes glaciaires, les glaciers et la neige contiennent ${i} de l’eau de la Terre, et les eaux souterraines ${g}. Durées moyennes de séjour : ${a} ; ${sea} ; ${deep} ; ${ant}.`,
  },
  flowHeading: 'Combien d’eau circule chaque année',
  diagramLabel: (f) =>
    `Schéma du cycle annuel de l’eau en milliers de kilomètres cubes : ${f.oceanEvaporation} s’évaporent de l’océan et ${f.oceanPrecipitation} y retombent en pluie et en neige ; le vent en porte ${f.runoff} vers les terres, où ${f.landPrecipitation} tombent et ${f.landEvapotranspiration} remontent depuis les sols et les plantes ; les rivières et les eaux souterraines en rendent ${f.runoff} à la mer.`,
  diagram: {
    evaporation: 'Évaporation',
    rainSnow: 'Pluie, neige',
    windCarries: 'Le vent porte',
    plantsSoil: 'Plantes, sols',
    rivers: 'Rivières et eaux souterraines',
    ocean: 'Océan',
    land: 'Terres',
    unit: 'milliers de km³ par an',
  },
  totalRain: (total, cm) =>
    `Il tombe chaque année sur la Terre environ ${total} de pluie et de neige, de quoi recouvrir toute la planète sur ${cm} cm d’épaisseur. La même quantité s’évapore, si bien que le bilan reste équilibré.`,
  landAndSea: (land, landCm, ocean, oceanCm, runoff) =>
    `Les terres reçoivent ${land}, environ ${landCm} cm par an en moyenne, et l’océan ${ocean}, environ ${oceanCm} cm. Près des deux tiers de la pluie tombée sur les terres repartent dans l’air depuis les sols, les lacs et les plantes. Le reste, ${runoff}, est l’eau que le vent a apportée de la mer ; elle y retourne par les rivières et les eaux souterraines : à peu près ce que tous les fleuves du monde apportent à la mer en un an.`,
  air: (inAir, total, from, to) =>
    `L’air ne contient à chaque instant qu’environ ${inAir} d’eau. Comme il en tombe ${total} par an, elle se renouvelle en moyenne tous les ${from} à ${to} jours.`,
  stayHeading: 'Combien de temps l’eau reste à chaque endroit',
  stayCaption: 'Temps moyen passé par une molécule d’eau dans chaque réservoir',
  stayCols: { store: 'Réservoir', time: 'Séjour moyen' },
  residence: [
    ['Atmosphère', '9 jours'],
    ['Humidité des sols', '1 à 2 mois'],
    ['Rivières', '2 à 6 mois'],
    ['Neige saisonnière', '2 à 6 mois'],
    ['Glaciers', '20 à 100 ans'],
    ['Lacs', '50 à 100 ans'],
    ['Eaux souterraines peu profondes', '100 à 200 ans'],
    ['Océans', '3 200 ans'],
    ['Eaux souterraines profondes', '10 000 ans'],
    ['Glace de l’Antarctique', '20 000 ans'],
  ],
  stayNote:
    'Ce sont des moyennes : une goutte tombée sur une pente peut rejoindre un ruisseau en quelques heures, alors qu’une partie des eaux souterraines est enfouie depuis la dernière glaciation. Les réservoirs rapides comme l’air et les rivières réagissent à un seul orage ; les lents, comme les calottes glaciaires et les nappes profondes, changent sur des siècles.',
  warmingHeading: 'Un monde qui se réchauffe l’accélère',
  warming:
    'Un air plus chaud contient environ 7 % de vapeur d’eau en plus par degré Celsius : un climat qui se réchauffe apporte donc des averses plus violentes dans les régions humides et un assèchement plus rapide dans les régions sèches.',
  seeLocal:
    'Près de chez vous : [cumuls de pluie](/rainfall-totals), [sécheresse](/drought) et [où va votre pluie](/where-does-my-rain-go) (en anglais).',
  credit:
    'Réserves d’eau : USGS Water Science School (d’après Gleick, 1996). Temps de séjour et part de l’évaporation : NASA et USGS. Flux annuels : Trenberth et al. (2007), moyennes 1979–2000 ; temps de séjour d’après l’article « Water cycle » de Wikipédia (CC BY-SA).',
};

export const WATER_CYCLE_MESSAGES: Record<Locale, WaterCycleMessages> = { en, es, pt, de, fr };
