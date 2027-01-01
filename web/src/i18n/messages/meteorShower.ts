/** One meteor shower's own page (/meteor-showers/perseids and twins). */
import type { Locale } from '../locales';

export interface MeteorShowerMessages {
  metaTitle: (name: string, year: number) => string;
  description: (name: string, year: number, zhr: number) => string;
  title: (name: string, year: number) => string;
  lede: (name: string, peak: string) => string;
  facts: { peak: string; active: string; rate: string; speed: string; parent: string; radiant: string };
  activeRange: (from: string, to: string) => string;
  rateValue: (zhr: string) => string;
  speedValue: (kms: string) => string;
  radiantIn: string;
  yourHeading: (place: string) => string;
  best: (time: string, alt: string) => string;
  noDark: (place: string) => string;
  expected: (n: string) => string;
  moon: (pct: string, up: boolean) => string;
  clouds: (pct: string) => string;
  cloudsUnavailable: string;
  yearsHeading: string;
  yearsCols: { year: string; peak: string; moon: string };
  tipsHeading: string;
  tips: string[];
  loading: string;
  /** The year's Moon at the peak, and the darkest of the next five years ("2029", "10%"). */
  outlook: (year: number, pct: string, frac: number, bestYear: number | null, bestPct: string) => string;
  /** Where on Earth the radiant rises: `limit` is the latitude beyond which it never does. */
  hemisphere: (dec: number, limit: number) => string;
}

/** The first text that fits the limit (60 characters for titles, 165 for descriptions), else the last. */
const fit = (long: string, short: string, max = 60) => (long.length <= max ? long : short);
/** German adjectives change after an article: "die Südlichen Delta-Aquariiden". */
const deAfterArticle = (n: string) => n.replace(/^Südliche /, 'Südlichen ');

const en: MeteorShowerMessages = {
  metaTitle: (n, y) => fit(`${n} ${y}: peak, best time and where to look`, `${n} ${y}: peak and best time to watch`),
  description: (n, y, z) =>
    (`When the ${n} meteor shower peaks in ${y}, the best time to watch from your place, how many meteors to expect (up to ${z} an hour) and the Moon and clouds.`.length <= 165 ? `When the ${n} meteor shower peaks in ${y}, the best time to watch from your place, how many meteors to expect (up to ${z} an hour) and the Moon and clouds.` : `When the ${n} peak in ${y}, the best time to watch from your place, how many meteors to expect (up to ${z} an hour) and the Moon and clouds.`),
  title: (n, y) => `${n} ${y}`,
  lede: (n, p) =>
    `The ${n} peak around ${p}. Here is when to watch from your place, how many meteors to expect and how the Moon and clouds will be.`,
  facts: { peak: 'Peak', active: 'Active', rate: 'Rate at best', speed: 'Speed', parent: 'Comes from', radiant: 'Radiant' },
  activeRange: (a, b) => `${a} to ${b}`,
  rateValue: (z) => `up to ${z} an hour in a perfect sky`,
  speedValue: (k) => `${k} km/s`,
  radiantIn: 'in the constellation',
  yourHeading: (p) => `Peak night from ${p}`,
  best: (t, a) => `Best around ${t}, when the radiant is ${a} up and the sky is dark.`,
  noDark: (p) => `From ${p} the radiant stays below the horizon in the dark hours around the peak, so few if any meteors will show.`,
  expected: (n) => `Expect about ${n} an hour from a dark, clear spot; far fewer from a town.`,
  moon: (p, up) =>
    up ? `The Moon is ${p} lit and up then, which hides the fainter meteors.` : `The Moon is ${p} lit and below the horizon then.`,
  clouds: (p) => `Forecast cloud at that hour: ${p}.`,
  cloudsUnavailable: 'The cloud forecast could not be loaded.',
  yearsHeading: 'Peaks in the coming years',
  yearsCols: { year: 'Year', peak: 'Peak', moon: 'Moon lit' },
  tipsHeading: 'How to watch',
  tips: [
    'Get away from street lights and give your eyes 20 to 30 minutes to adjust; no telescope or binoculars needed.',
    'Lie back and take in as much sky as you can, about halfway up; meteors can appear anywhere, not only near the radiant.',
    'The hours after midnight are usually best, when your side of the Earth faces the way it is moving.',
  ],
  loading: 'Working out the peak night…',
  outlook: (y, p, f, b, bp) =>
    `In ${y} the Moon is ${p} lit at the peak, ${f < 0.3 ? 'so the sky stays dark: a good year to watch.' : f < 0.7 ? 'so its light washes out the fainter meteors for part of the night.' : 'so its glare hides all but the brightest meteors.'}${b ? ` Of the next five years, ${b} has the darkest sky at the peak (Moon ${bp} lit).` : ''}`,
  hemisphere: (d, l) =>
    Math.abs(d) < 25
      ? `The radiant is not far from the celestial equator, so the shower can be seen from both hemispheres; the radiant climbs a little higher from the ${d >= 0 ? 'northern' : 'southern'} one.`
      : `The radiant is far ${d > 0 ? 'north' : 'south'} in the sky, so the shower is best from the ${d > 0 ? 'northern' : 'southern'} hemisphere; ${d > 0 ? 'south' : 'north'} of about ${l}° ${d > 0 ? 'S' : 'N'} the radiant never rises and few meteors are seen.`,
};

const es: MeteorShowerMessages = {
  metaTitle: (n, y) => fit(`${n} ${y}: máximo, mejor hora y dónde mirar`, `${n} ${y}: máximo y mejor hora`),
  description: (n, y, z) =>
    fit(
      `Cuándo es el máximo de las ${n} en ${y}, la mejor hora para verlas desde tu lugar, cuántos meteoros esperar (hasta ${z} por hora) y la Luna y las nubes.`,
      `Cuándo es el máximo de las ${n} en ${y}, la mejor hora para verlas desde tu lugar, cuántos meteoros esperar (hasta ${z} por hora), Luna y nubes.`,
      165,
    ),
  title: (n, y) => `${n} ${y}`,
  lede: (n, p) =>
    `Las ${n} alcanzan su máximo hacia el ${p}. Aquí verás cuándo mirar desde tu lugar, cuántos meteoros esperar y cómo estarán la Luna y las nubes.`,
  facts: { peak: 'Máximo', active: 'Actividad', rate: 'Tasa máxima', speed: 'Velocidad', parent: 'Origen', radiant: 'Radiante' },
  activeRange: (a, b) => `del ${a} al ${b}`,
  rateValue: (z) => `hasta ${z} por hora con un cielo perfecto`,
  speedValue: (k) => `${k} km/s`,
  radiantIn: 'en la constelación de',
  yourHeading: (p) => `La noche del máximo desde ${p}`,
  best: (t, a) => `Lo mejor, hacia las ${t}, con el radiante a ${a} de altura y el cielo oscuro.`,
  noDark: (p) =>
    `Desde ${p} el radiante queda bajo el horizonte en las horas oscuras del máximo, así que se verán pocos meteoros o ninguno.`,
  expected: (n) => `Cuenta con unos ${n} por hora desde un lugar oscuro y despejado; muchos menos desde una ciudad.`,
  moon: (p, up) =>
    up
      ? `La Luna está iluminada al ${p} y sobre el horizonte, lo que oculta los meteoros más débiles.`
      : `La Luna está iluminada al ${p} y bajo el horizonte a esa hora.`,
  clouds: (p) => `Nubosidad prevista a esa hora: ${p}.`,
  cloudsUnavailable: 'No se pudo cargar la previsión de nubes.',
  yearsHeading: 'Máximos de los próximos años',
  yearsCols: { year: 'Año', peak: 'Máximo', moon: 'Luna iluminada' },
  tipsHeading: 'Cómo verlas',
  tips: [
    'Aléjate de las farolas y deja que tus ojos se adapten de 20 a 30 minutos; no hace falta telescopio ni prismáticos.',
    'Túmbate y abarca todo el cielo que puedas, a media altura; los meteoros aparecen en cualquier parte, no solo cerca del radiante.',
    'Las horas después de medianoche suelen ser las mejores, cuando tu lado de la Tierra mira hacia donde avanza.',
  ],
  loading: 'Calculando la noche del máximo…',
  outlook: (y, p, f, b, bp) =>
    `En ${y} la Luna está iluminada al ${p} en el máximo, ${f < 0.3 ? 'así que el cielo queda oscuro: un buen año para verlas.' : f < 0.7 ? 'así que su luz apaga los meteoros más débiles durante parte de la noche.' : 'así que su brillo oculta todos los meteoros salvo los más brillantes.'}${b ? ` De los próximos cinco años, ${b} es el de cielo más oscuro en el máximo (Luna iluminada al ${bp}).` : ''}`,
  hemisphere: (d, l) =>
    Math.abs(d) < 25
      ? `El radiante está cerca del ecuador celeste, así que la lluvia se ve desde los dos hemisferios; el radiante sube un poco más desde el hemisferio ${d >= 0 ? 'norte' : 'sur'}.`
      : `El radiante está muy al ${d > 0 ? 'norte' : 'sur'} del cielo, así que la lluvia se ve mejor desde el hemisferio ${d > 0 ? 'norte' : 'sur'}; al ${d > 0 ? 'sur' : 'norte'} de unos ${l}° ${d > 0 ? 'S' : 'N'} el radiante no llega a salir y se ven pocos meteoros.`,
};

const pt: MeteorShowerMessages = {
  metaTitle: (n, y) => fit(`${n} ${y}: pico, melhor horário e onde olhar`, `${n} ${y}: pico e melhor horário`),
  description: (n, y, z) =>
    `Quando é o pico das ${n} em ${y}, o melhor horário para ver do seu lugar, quantos meteoros esperar (até ${z} por hora) e a Lua e as nuvens.`,
  title: (n, y) => `${n} ${y}`,
  lede: (n, p) =>
    `As ${n} chegam ao pico por volta de ${p}. Veja quando olhar do seu lugar, quantos meteoros esperar e como estarão a Lua e as nuvens.`,
  facts: { peak: 'Pico', active: 'Atividade', rate: 'Taxa no pico', speed: 'Velocidade', parent: 'Origem', radiant: 'Radiante' },
  activeRange: (a, b) => `de ${a} a ${b}`,
  rateValue: (z) => `até ${z} por hora com céu perfeito`,
  speedValue: (k) => `${k} km/s`,
  radiantIn: 'na constelação de',
  yourHeading: (p) => `A noite do pico em ${p}`,
  best: (t, a) => `Melhor por volta das ${t}, com o radiante a ${a} de altura e o céu escuro.`,
  noDark: (p) => `Em ${p} o radiante fica abaixo do horizonte nas horas escuras do pico, então poucos meteoros ou nenhum vão aparecer.`,
  expected: (n) => `Espere cerca de ${n} por hora de um lugar escuro e limpo; bem menos numa cidade.`,
  moon: (p, up) =>
    up
      ? `A Lua está ${p} iluminada e acima do horizonte, o que esconde os meteoros mais fracos.`
      : `A Lua está ${p} iluminada e abaixo do horizonte nessa hora.`,
  clouds: (p) => `Nebulosidade prevista nessa hora: ${p}.`,
  cloudsUnavailable: 'Não foi possível carregar a previsão de nuvens.',
  yearsHeading: 'Picos nos próximos anos',
  yearsCols: { year: 'Ano', peak: 'Pico', moon: 'Lua iluminada' },
  tipsHeading: 'Como observar',
  tips: [
    'Afaste-se das luzes da rua e dê de 20 a 30 minutos para os olhos se acostumarem; não precisa de telescópio nem binóculo.',
    'Deite-se e abranja o máximo de céu possível, a meia altura; os meteoros aparecem em qualquer parte, não só perto do radiante.',
    'As horas depois da meia-noite costumam ser as melhores, quando o seu lado da Terra está voltado para onde ela avança.',
  ],
  loading: 'Calculando a noite do pico…',
  outlook: (y, p, f, b, bp) =>
    `Em ${y} a Lua está ${p} iluminada no pico, ${f < 0.3 ? 'então o céu fica escuro: um bom ano para observar.' : f < 0.7 ? 'então a luz dela apaga os meteoros mais fracos durante parte da noite.' : 'então o brilho dela esconde todos os meteoros, menos os mais brilhantes.'}${b ? ` Dos próximos cinco anos, ${b} tem o céu mais escuro no pico (Lua ${bp} iluminada).` : ''}`,
  hemisphere: (d, l) =>
    Math.abs(d) < 25
      ? `O radiante fica perto do equador celeste, então a chuva pode ser vista dos dois hemisférios; o radiante sobe um pouco mais no hemisfério ${d >= 0 ? 'norte' : 'sul'}.`
      : `O radiante fica bem ao ${d > 0 ? 'norte' : 'sul'} no céu, então a chuva é vista melhor do hemisfério ${d > 0 ? 'norte' : 'sul'}; ao ${d > 0 ? 'sul' : 'norte'} de cerca de ${l}° ${d > 0 ? 'S' : 'N'} o radiante nunca nasce e poucos meteoros aparecem.`,
};

const de: MeteorShowerMessages = {
  metaTitle: (n, y) => fit(`${n} ${y}: Maximum, beste Zeit und Richtung`, `${n} ${y}: Maximum und beste Zeit`),
  description: (n, y, z) =>
    fit(
      `Wann die ${deAfterArticle(n)} ${y} ihr Maximum erreichen, die beste Zeit an Ihrem Ort, wie viele Sternschnuppen zu erwarten sind (bis ${z} pro Stunde), Mond und Wolken.`,
      `Wann die ${deAfterArticle(n)} ${y} ihr Maximum erreichen, die beste Zeit an Ihrem Ort, wie viele Sternschnuppen kommen (bis ${z} pro Stunde), Mond und Wolken.`,
      165,
    ),
  title: (n, y) => `${n} ${y}`,
  lede: (n, p) =>
    `Die ${deAfterArticle(n)} erreichen um den ${p} ihr Maximum. Hier sehen Sie, wann Sie an Ihrem Ort schauen sollten, wie viele Sternschnuppen kommen und wie Mond und Wolken stehen.`,
  facts: { peak: 'Maximum', active: 'Aktiv', rate: 'Rate im Maximum', speed: 'Geschwindigkeit', parent: 'Herkunft', radiant: 'Radiant' },
  activeRange: (a, b) => `${a} bis ${b}`,
  rateValue: (z) => `bis zu ${z} pro Stunde bei perfektem Himmel`,
  speedValue: (k) => `${k} km/s`,
  radiantIn: 'im Sternbild',
  yourHeading: (p) => `Die Nacht des Maximums in ${p}`,
  best: (t, a) => `Am besten gegen ${t} Uhr, wenn der Radiant ${a} hoch steht und der Himmel dunkel ist.`,
  noDark: (p) =>
    `In ${p} bleibt der Radiant in den dunklen Stunden um das Maximum unter dem Horizont; es sind kaum Sternschnuppen zu sehen.`,
  expected: (n) => `Rechnen Sie mit etwa ${n} pro Stunde an einem dunklen, klaren Ort; in der Stadt deutlich weniger.`,
  moon: (p, up) =>
    up
      ? `Der Mond ist zu ${p} beleuchtet und steht am Himmel; die schwächeren Sternschnuppen gehen unter.`
      : `Der Mond ist zu ${p} beleuchtet und steht dann unter dem Horizont.`,
  clouds: (p) => `Vorhergesagte Bewölkung zu dieser Stunde: ${p}.`,
  cloudsUnavailable: 'Die Wolkenvorhersage konnte nicht geladen werden.',
  yearsHeading: 'Maxima der nächsten Jahre',
  yearsCols: { year: 'Jahr', peak: 'Maximum', moon: 'Mond beleuchtet' },
  tipsHeading: 'So beobachten Sie',
  tips: [
    'Gehen Sie weg von Straßenlaternen und geben Sie den Augen 20 bis 30 Minuten Zeit; Teleskop oder Fernglas brauchen Sie nicht.',
    'Legen Sie sich hin und überblicken Sie möglichst viel Himmel, etwa auf halber Höhe; Sternschnuppen erscheinen überall, nicht nur am Radianten.',
    'Die Stunden nach Mitternacht sind meist die besten, wenn Ihre Seite der Erde in Flugrichtung zeigt.',
  ],
  loading: 'Die Nacht des Maximums wird berechnet…',
  outlook: (y, p, f, b, bp) =>
    `${y} ist der Mond im Maximum zu ${p} beleuchtet, ${f < 0.3 ? 'der Himmel bleibt also dunkel: ein gutes Jahr zum Beobachten.' : f < 0.7 ? 'sein Licht überstrahlt also einen Teil der Nacht die schwächeren Meteore.' : 'sein Licht verdeckt also alle außer den hellsten Meteoren.'}${b ? ` Von den nächsten fünf Jahren hat ${b} im Maximum den dunkelsten Himmel (Mond zu ${bp} beleuchtet).` : ''}`,
  hemisphere: (d, l) =>
    Math.abs(d) < 25
      ? `Der Radiant liegt nicht weit vom Himmelsäquator, daher ist der Strom von beiden Erdhälften aus zu sehen; von der ${d >= 0 ? 'Nord' : 'Süd'}halbkugel steht der Radiant etwas höher.`
      : `Der Radiant steht weit im ${d > 0 ? 'Norden' : 'Süden'} des Himmels, daher ist der Strom am besten von der ${d > 0 ? 'Nord' : 'Süd'}halbkugel aus zu sehen; ${d > 0 ? 'südlich' : 'nördlich'} von etwa ${l}° ${d > 0 ? 'S' : 'N'} geht der Radiant nie auf, und man sieht nur wenige Meteore.`,
};

const fr: MeteorShowerMessages = {
  metaTitle: (n, y) => fit(`${n} ${y} : pic, meilleure heure et où regarder`, `${n} ${y} : pic et meilleure heure`),
  description: (n, y, z) =>
    fit(
      `Quand les ${n} culminent en ${y}, la meilleure heure pour les voir de chez vous, combien de météores attendre (jusqu’à ${z} par heure), la Lune et les nuages.`,
      `Quand les ${n} culminent en ${y}, la meilleure heure pour les voir de chez vous, combien de météores (jusqu’à ${z} par heure), Lune et nuages.`,
      165,
    ),
  title: (n, y) => `${n} ${y}`,
  lede: (n, p) =>
    `Les ${n} culminent vers le ${p}. Voici quand regarder de chez vous, combien de météores attendre et comment seront la Lune et les nuages.`,
  facts: { peak: 'Pic', active: 'Activité', rate: 'Taux au pic', speed: 'Vitesse', parent: 'Origine', radiant: 'Radiant' },
  activeRange: (a, b) => `du ${a} au ${b}`,
  rateValue: (z) => `jusqu’à ${z} par heure sous un ciel parfait`,
  speedValue: (k) => `${k} km/s`,
  radiantIn: 'dans la constellation',
  yourHeading: (p) => `La nuit du pic à ${p}`,
  best: (t, a) => `Le mieux vers ${t}, quand le radiant est à ${a} de hauteur et que le ciel est noir.`,
  noDark: (p) => `À ${p}, le radiant reste sous l’horizon pendant les heures sombres du pic : peu de météores, voire aucun.`,
  expected: (n) => `Comptez environ ${n} par heure depuis un lieu sombre et dégagé ; bien moins en ville.`,
  moon: (p, up) =>
    up
      ? `La Lune est éclairée à ${p} et levée, ce qui masque les météores les plus faibles.`
      : `La Lune est éclairée à ${p} et sous l’horizon à cette heure.`,
  clouds: (p) => `Nébulosité prévue à cette heure : ${p}.`,
  cloudsUnavailable: 'La prévision des nuages n’a pas pu être chargée.',
  yearsHeading: 'Les pics des prochaines années',
  yearsCols: { year: 'Année', peak: 'Pic', moon: 'Lune éclairée' },
  tipsHeading: 'Comment observer',
  tips: [
    'Éloignez-vous des lampadaires et laissez vos yeux s’habituer 20 à 30 minutes ; ni télescope ni jumelles nécessaires.',
    'Allongez-vous et embrassez le plus de ciel possible, à mi-hauteur ; les météores apparaissent partout, pas seulement près du radiant.',
    'Les heures après minuit sont souvent les meilleures, quand votre côté de la Terre fait face à sa direction de déplacement.',
  ],
  loading: 'Calcul de la nuit du pic…',
  outlook: (y, p, f, b, bp) =>
    `En ${y}, la Lune est éclairée à ${p} au moment du pic, ${f < 0.3 ? 'le ciel reste donc sombre\u00a0: une bonne année pour observer.' : f < 0.7 ? 'sa lumière efface donc les météores les plus faibles pendant une partie de la nuit.' : 'son éclat cache donc tous les météores sauf les plus brillants.'}${b ? ` Sur les cinq prochaines années, c’est en ${b} que le ciel est le plus sombre au pic (Lune éclairée à ${bp}).` : ''}`,
  hemisphere: (d, l) =>
    Math.abs(d) < 25
      ? `Le radiant est proche de l’équateur céleste, l’essaim se voit donc depuis les deux hémisphères\u00a0; le radiant monte un peu plus haut depuis l’hémisphère ${d >= 0 ? 'nord' : 'sud'}.`
      : `Le radiant est loin au ${d > 0 ? 'nord' : 'sud'} du ciel, l’essaim se voit donc mieux depuis l’hémisphère ${d > 0 ? 'nord' : 'sud'}\u00a0; au ${d > 0 ? 'sud' : 'nord'} d’environ ${l}° ${d > 0 ? 'S' : 'N'}, le radiant ne se lève jamais et on voit peu de météores.`,
};

export const METEOR_SHOWER_MESSAGES: Record<Locale, MeteorShowerMessages> = { en, es, pt, de, fr };
