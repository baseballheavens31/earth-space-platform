/** Laundry drying forecast (/laundry-drying-forecast and twins): Open-Meteo hourly forecast. */
import type { Locale } from '../locales';
import type { DryLevel } from '../../lib/laundry';

export interface LaundryMessages {
  path: string;
  home: string;
  crumb: string;
  metaTitle: string;
  description: string;
  title: string;
  lede: string;
  loading: string;
  unavailable: string;
  retry: string;
  today: string;
  levels: Record<DryLevel, string>;
  advice: Record<DryLevel, string>;
  window: (from: string, to: string) => string;
  conditions: (temp: string, humidity: string, wind: string) => string;
  bestDay: (day: string) => string;
  noBestDay: string;
  bringIn: (time: string) => string;
  dryTimes: (light: string, heavy: string) => string;
  windy: string;
  hours: (h: string) => string;
  howHeading: string;
  how: string;
  tips: string;
  credit: string;
}

const en: LaundryMessages = {
  path: '/laundry-drying-forecast',
  home: 'Home',
  crumb: 'Laundry drying forecast',
  metaTitle: 'Laundry drying forecast: is it a good day to hang washing out?',
  description:
    'Is today a good drying day? A seven-day forecast for hanging washing outside anywhere, with the best dry hours and how fast clothes will dry.',
  title: 'Laundry drying forecast',
  lede: 'Whether it is worth hanging the washing outside, and the best hours to do it, for the next seven days.',
  loading: 'Loading the forecast…',
  unavailable: 'The forecast is unavailable',
  retry: 'Try again in a few minutes.',
  today: 'Today',
  levels: { none: 'Keep it indoors', poor: 'Poor', fair: 'Fair', good: 'Good', great: 'Great' },
  advice: {
    none: 'Rain is likely through the day.',
    poor: 'Dry, but the air is damp and still: clothes will stay wet for a long time.',
    fair: 'Light things will dry; heavy cotton and towels may need finishing indoors.',
    good: 'A good drying day for most loads.',
    great: 'A perfect drying day: thirsty air and a breeze.',
  },
  window: (a, b) => `Best dry hours: ${a} to ${b}`,
  conditions: (t, h, w) => `${t}, humidity ${h}, wind ${w}`,
  bestDay: (d) => `Best day to hang washing out this week: ${d}.`,
  noBestDay: 'No good drying day outdoors this week: use a rack indoors near an open window or a dryer.',
  bringIn: (t) => `Rain is likely from ${t}: bring it in before then.`,
  dryTimes: (l, h) => `Roughly ${l} for shirts and light things, ${h} for jeans and towels in full sun or a breeze.`,
  windy: 'Windy: peg everything well.',
  hours: (h) => `${h} h`,
  howHeading: 'How the forecast works',
  how: 'Washing dries fastest when the air can take up a lot of water and a breeze carries the damp air away. The forecast looks at daytime hours between 8 am and 7 pm, finds the longest stretch without rain or a strong chance of it, and rates it from how much more water the air could hold (the vapour pressure deficit) and the wind. Warm, dry, breezy afternoons are best; cool, humid, still days are slow even without rain.',
  tips: 'In winter, even a fair day helps: clothes lose most of their water outside and finish quickly indoors. Thick items dry faster turned inside out and well spaced.',
  credit: 'Forecast: Open-Meteo (national weather service models), CC BY 4.0.',
};

const es: LaundryMessages = {
  path: '/es/tender-la-ropa',
  home: 'Inicio',
  crumb: 'Previsión para tender la ropa',
  metaTitle: '¿Es buen día para tender la ropa? Previsión de secado',
  description:
    '¿Es buen día para tender? Previsión de siete días para secar la ropa al aire libre en cualquier lugar, con las mejores horas sin lluvia y lo rápido que se secará.',
  title: 'Previsión para tender la ropa',
  lede: 'Si merece la pena tender la ropa fuera y las mejores horas para hacerlo, para los próximos siete días.',
  loading: 'Cargando la previsión…',
  unavailable: 'La previsión no está disponible',
  retry: 'Vuelve a intentarlo en unos minutos.',
  today: 'Hoy',
  levels: { none: 'Mejor dentro', poor: 'Malo', fair: 'Regular', good: 'Bueno', great: 'Excelente' },
  advice: {
    none: 'Es probable que llueva durante el día.',
    poor: 'No llueve, pero el aire está húmedo y quieto: la ropa tardará mucho en secarse.',
    fair: 'La ropa ligera se secará; el algodón grueso y las toallas quizá haya que terminarlos dentro.',
    good: 'Un buen día de secado para casi toda la colada.',
    great: 'Un día perfecto para tender: aire seco y algo de brisa.',
  },
  window: (a, b) => `Mejores horas sin lluvia: de ${a} a ${b}`,
  conditions: (t, h, w) => `${t}, humedad ${h}, viento ${w}`,
  bestDay: (d) => `Mejor día para tender la ropa esta semana: ${d}.`,
  noBestDay: 'No hay un buen día para secar fuera esta semana: usa un tendedero dentro, cerca de una ventana abierta, o la secadora.',
  bringIn: (t) => `Es probable que llueva desde las ${t}: recógela antes.`,
  dryTimes: (l, h) => `Más o menos ${l} para camisetas y prendas finas y ${h} para vaqueros y toallas, con sol o brisa.`,
  windy: 'Viento fuerte: sujeta bien todo con pinzas.',
  hours: (h) => `${h} h`,
  howHeading: 'Cómo funciona la previsión',
  how: 'La ropa se seca antes cuando el aire puede absorber mucha agua y la brisa se lleva el aire húmedo. La previsión mira las horas de luz entre las 8 y las 19, busca el tramo más largo sin lluvia ni alta probabilidad de lluvia y lo califica según cuánta agua más podría contener el aire (el déficit de presión de vapor) y el viento. Las tardes cálidas, secas y con brisa son las mejores; los días frescos, húmedos y sin viento secan despacio aunque no llueva.',
  tips: 'En invierno, incluso un día regular ayuda: la ropa pierde fuera la mayor parte del agua y termina de secarse rápido dentro. Las prendas gruesas se secan antes del revés y bien separadas.',
  credit: 'Previsión: Open-Meteo (modelos de los servicios meteorológicos nacionales), CC BY 4.0.',
};

const pt: LaundryMessages = {
  path: '/pt/secar-roupa-no-varal',
  home: 'Início',
  crumb: 'Previsão para secar roupa',
  metaTitle: 'Hoje é um bom dia para secar roupa no varal? Previsão',
  description:
    'Hoje é dia de estender roupa? Previsão de sete dias para secar roupa no varal em qualquer lugar, com as melhores horas sem chuva e a rapidez da secagem.',
  title: 'Previsão para secar roupa',
  lede: 'Se vale a pena estender a roupa lá fora e os melhores horários para isso, nos próximos sete dias.',
  loading: 'Carregando a previsão…',
  unavailable: 'A previsão não está disponível',
  retry: 'Tente de novo em alguns minutos.',
  today: 'Hoje',
  levels: { none: 'Melhor dentro de casa', poor: 'Ruim', fair: 'Regular', good: 'Bom', great: 'Ótimo' },
  advice: {
    none: 'Deve chover ao longo do dia.',
    poor: 'Sem chuva, mas o ar está úmido e parado: a roupa vai demorar muito para secar.',
    fair: 'Roupas leves secam; algodão grosso e toalhas talvez precisem terminar dentro de casa.',
    good: 'Um bom dia de secagem para quase tudo.',
    great: 'Um dia perfeito para o varal: ar seco e uma brisa.',
  },
  window: (a, b) => `Melhores horas sem chuva: das ${a} às ${b}`,
  conditions: (t, h, w) => `${t}, umidade ${h}, vento ${w}`,
  bestDay: (d) => `Melhor dia para estender a roupa nesta semana: ${d}.`,
  noBestDay: 'Nenhum bom dia para secar ao ar livre nesta semana: use um varal dentro de casa perto de uma janela aberta ou a secadora.',
  bringIn: (t) => `Deve chover a partir das ${t}: recolha antes disso.`,
  dryTimes: (l, h) => `Cerca de ${l} para camisetas e peças leves e ${h} para jeans e toalhas, com sol ou vento.`,
  windy: 'Ventando forte: prenda tudo bem com prendedores.',
  hours: (h) => `${h} h`,
  howHeading: 'Como a previsão funciona',
  how: 'A roupa seca mais rápido quando o ar consegue absorver muita água e uma brisa leva embora o ar úmido. A previsão olha as horas de luz entre 8h e 19h, encontra o trecho mais longo sem chuva nem grande chance de chuva e o classifica pela quantidade de água que o ar ainda poderia absorver (o déficit de pressão de vapor) e pelo vento. Tardes quentes, secas e com brisa são as melhores; dias frescos, úmidos e sem vento secam devagar mesmo sem chuva.',
  tips: 'No inverno, até um dia regular ajuda: a roupa perde lá fora a maior parte da água e termina de secar rápido dentro de casa. Peças grossas secam mais rápido do avesso e bem espaçadas.',
  credit: 'Previsão: Open-Meteo (modelos dos serviços meteorológicos nacionais), CC BY 4.0.',
};

const de: LaundryMessages = {
  path: '/de/waesche-trocknen-wetter',
  home: 'Startseite',
  crumb: 'Wäschetrocken-Wetter',
  metaTitle: 'Wäsche draußen trocknen: Ist heute ein guter Tag dafür?',
  description:
    'Kann die Wäsche heute raus? Eine Vorhersage für sieben Tage an jedem Ort, mit den besten trockenen Stunden und wie schnell die Wäsche trocknet.',
  title: 'Wäschetrocken-Wetter',
  lede: 'Ob es sich lohnt, die Wäsche draußen aufzuhängen, und zu welchen Stunden, für die nächsten sieben Tage.',
  loading: 'Vorhersage wird geladen…',
  unavailable: 'Die Vorhersage ist nicht erreichbar',
  retry: 'Versuchen Sie es in ein paar Minuten noch einmal.',
  today: 'Heute',
  levels: { none: 'Lieber drinnen', poor: 'Schlecht', fair: 'Mäßig', good: 'Gut', great: 'Sehr gut' },
  advice: {
    none: 'Im Lauf des Tages ist Regen wahrscheinlich.',
    poor: 'Trocken, aber die Luft ist feucht und still: Die Wäsche bleibt lange nass.',
    fair: 'Leichtes trocknet; dicke Baumwolle und Handtücher müssen vielleicht drinnen nachtrocknen.',
    good: 'Ein guter Trockentag für die meisten Wäschen.',
    great: 'Ein perfekter Trockentag: trockene Luft und eine Brise.',
  },
  window: (a, b) => `Beste trockene Stunden: ${a} bis ${b}`,
  conditions: (t, h, w) => `${t}, Luftfeuchte ${h}, Wind ${w}`,
  bestDay: (d) => `Bester Tag zum Wäscheaufhängen diese Woche: ${d}.`,
  noBestDay: 'Diese Woche kein guter Tag zum Trocknen draußen: Wäscheständer drinnen an einem offenen Fenster oder Trockner.',
  bringIn: (t) => `Ab ${t} Uhr ist Regen wahrscheinlich: vorher abnehmen.`,
  dryTimes: (l, h) => `Etwa ${l} für Hemden und leichte Sachen, ${h} für Jeans und Handtücher, bei Sonne oder Wind.`,
  windy: 'Windig: alles gut festklammern.',
  hours: (h) => `${h} Std.`,
  howHeading: 'So funktioniert die Vorhersage',
  how: 'Wäsche trocknet am schnellsten, wenn die Luft viel Wasser aufnehmen kann und eine Brise die feuchte Luft wegträgt. Die Vorhersage betrachtet die hellen Stunden zwischen 8 und 19 Uhr, sucht den längsten Abschnitt ohne Regen oder hohe Regenwahrscheinlichkeit und bewertet ihn danach, wie viel Wasser die Luft noch aufnehmen könnte (das Sättigungsdefizit), und nach dem Wind. Warme, trockene, windige Nachmittage sind am besten; kühle, feuchte, windstille Tage trocknen langsam, auch ohne Regen.',
  tips: 'Im Winter hilft selbst ein mäßiger Tag: Draußen verliert die Wäsche das meiste Wasser und trocknet drinnen schnell fertig. Dicke Teile trocknen schneller auf links gedreht und mit Abstand aufgehängt.',
  credit: 'Vorhersage: Open-Meteo (Modelle nationaler Wetterdienste), CC BY 4.0.',
};

const fr: LaundryMessages = {
  path: '/fr/secher-le-linge-dehors',
  home: 'Accueil',
  crumb: 'Météo pour sécher le linge',
  metaTitle: 'Sécher le linge dehors : est-ce un bon jour aujourd’hui ?',
  description:
    'Peut-on étendre le linge aujourd’hui ? Une prévision sur sept jours pour sécher le linge dehors partout, avec les meilleures heures sans pluie.',
  title: 'Météo pour sécher le linge',
  lede: 'S’il vaut la peine d’étendre le linge dehors, et à quelles heures, pour les sept prochains jours.',
  loading: 'Chargement de la prévision…',
  unavailable: 'La prévision est indisponible',
  retry: 'Réessayez dans quelques minutes.',
  today: 'Aujourd’hui',
  levels: { none: 'Plutôt à l’intérieur', poor: 'Médiocre', fair: 'Moyen', good: 'Bon', great: 'Excellent' },
  advice: {
    none: 'De la pluie est probable dans la journée.',
    poor: 'Pas de pluie, mais l’air est humide et calme : le linge restera longtemps mouillé.',
    fair: 'Le linge léger séchera ; le coton épais et les serviettes devront peut-être finir à l’intérieur.',
    good: 'Une bonne journée de séchage pour la plupart des lessives.',
    great: 'Une journée idéale pour étendre : air sec et un peu de vent.',
  },
  window: (a, b) => `Meilleures heures sans pluie : de ${a} à ${b}`,
  conditions: (t, h, w) => `${t}, humidité ${h}, vent ${w}`,
  bestDay: (d) => `Meilleur jour pour étendre le linge cette semaine : ${d}.`,
  noBestDay: 'Pas de bon jour pour sécher dehors cette semaine : un étendoir à l’intérieur près d’une fenêtre ouverte, ou le sèche-linge.',
  bringIn: (t) => `De la pluie est probable à partir de ${t} : rentrez le linge avant.`,
  dryTimes: (l, h) => `Environ ${l} pour les chemises et le linge léger, ${h} pour les jeans et les serviettes, au soleil ou au vent.`,
  windy: 'Venteux : fixez bien le tout avec des pinces.',
  hours: (h) => `${h} h`,
  howHeading: 'Comment fonctionne la prévision',
  how: 'Le linge sèche plus vite quand l’air peut absorber beaucoup d’eau et qu’un vent emporte l’air humide. La prévision regarde les heures de jour entre 8 h et 19 h, cherche la plus longue période sans pluie ni forte probabilité de pluie, et la note selon la quantité d’eau que l’air pourrait encore contenir (le déficit de pression de vapeur) et le vent. Les après-midi chauds, secs et venteux sont les meilleurs ; les journées fraîches, humides et sans vent sèchent lentement même sans pluie.',
  tips: 'En hiver, même une journée moyenne aide : le linge perd dehors l’essentiel de son eau et finit vite de sécher à l’intérieur. Les pièces épaisses sèchent plus vite retournées et bien espacées.',
  credit: 'Prévision : Open-Meteo (modèles des services météorologiques nationaux), CC BY 4.0.',
};

export const LAUNDRY_MESSAGES: Record<Locale, LaundryMessages> = { en, es, pt, de, fr };
