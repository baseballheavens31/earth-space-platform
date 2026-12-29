/** How far away is the storm? (/thunder-distance and twins): flash-to-bang calculator. */
import type { Locale } from '../locales';
import type { StormTrend, ThunderRisk } from '../../lib/thunder';

export interface ThunderMessages {
  path: string;
  home: string;
  crumb: string;
  metaTitle: string;
  description: string;
  title: string;
  lede: string;
  timerHeading: string;
  flash: string;
  thunder: string;
  counting: (s: string) => string;
  reset: string;
  secondsLabel: string;
  tempLabel: string;
  away: (km: string, miles: string) => string;
  risk: Record<ThunderRisk, string>;
  ruleHeading: string;
  rule: string;
  ruleOfThumb: string;
  logHeading: string;
  logRow: (time: string, secs: string, km: string, mi: string) => string;
  trend: Record<StormTrend, string>;
  waitUntil: (time: string, minutes: number) => string;
  allClear: string;
  clearLog: string;
  tableHeading: string;
  tableCols: { seconds: string; distance: string };
  howHeading: string;
  how: string;
  credit: string;
}

const en: ThunderMessages = {
  path: '/thunder-distance',
  home: 'Home',
  crumb: 'How far is the storm?',
  metaTitle: 'How far away is the lightning? Thunder distance calculator',
  description:
    'Count the seconds from the lightning flash to the thunder to find how far away the storm is, with a tap timer and lightning safety guidance.',
  title: 'How far away is the storm?',
  lede: 'Tap when you see the flash and again when you hear the thunder, or type in the seconds you counted.',
  timerHeading: 'Time it',
  flash: 'Flash!',
  thunder: 'Thunder!',
  counting: (s) => `Counting: ${s} s`,
  reset: 'Start again',
  secondsLabel: 'Seconds from flash to thunder',
  tempLabel: 'Air temperature (°F)',
  away: (km, mi) => `The lightning struck about ${km} km (${mi} miles) away.`,
  risk: {
    close: 'Very close. Get inside a building or a hard-topped car now, and stay away from windows and plumbing.',
    near: 'Within striking distance. Lightning can reach you here: go indoors now.',
    far: 'Probably more than 10 km away, but storms move fast. If you can hear thunder at all, head for shelter.',
  },
  ruleHeading: 'When thunder roars, go indoors',
  rule: 'Lightning can strike more than 10 km (6 miles) from a storm, so if you can hear thunder you are close enough to be struck. There is no safe place outdoors. Wait 30 minutes after the last thunder before going back outside.',
  ruleOfThumb: 'Rule of thumb: 3 seconds per kilometre, or 5 seconds per mile.',
  logHeading: 'Strikes you timed',
  logRow: (t, s, k, mi) => `${t}: ${s} s, ${k} km (${mi} mi)`,
  trend: {
    closer: 'The storm is getting closer.',
    away: 'The storm is moving away.',
    steady: 'The storm is about the same distance away.',
  },
  waitUntil: (t, n) => `If you hear no more thunder, wait until ${t} (${n} min) before going back outside.`,
  allClear: 'It has been 30 minutes since the last thunder you timed.',
  clearLog: 'Clear the list',
  tableHeading: 'Seconds to distance',
  tableCols: { seconds: 'Seconds from flash to thunder', distance: 'Distance' },
  howHeading: 'How it works',
  how: 'The flash reaches you almost instantly, but sound travels about 343 metres a second (a little slower in cold air, faster in warm). So the delay before the thunder tells you the distance. Counting is only as good as your timing, and thunder from a strike more than about 15 km away is often not heard at all.',
  credit: 'Safety guidance: US National Weather Service.',
};

const es: ThunderMessages = {
  path: '/es/distancia-de-una-tormenta',
  home: 'Inicio',
  crumb: '¿A qué distancia está la tormenta?',
  metaTitle: '¿A qué distancia cayó el rayo? Calculadora de tormentas',
  description:
    'Cuenta los segundos entre el relámpago y el trueno para saber a qué distancia está la tormenta, con un cronómetro y consejos de seguridad frente a los rayos.',
  title: '¿A qué distancia está la tormenta?',
  lede: 'Toca cuando veas el relámpago y otra vez cuando oigas el trueno, o escribe los segundos que contaste.',
  timerHeading: 'Cronométralo',
  flash: '¡Relámpago!',
  thunder: '¡Trueno!',
  counting: (s) => `Contando: ${s} s`,
  reset: 'Empezar de nuevo',
  secondsLabel: 'Segundos entre relámpago y trueno',
  tempLabel: 'Temperatura del aire (°C)',
  away: (km, mi) => `El rayo cayó a unos ${km} km (${mi} millas).`,
  risk: {
    close: 'Muy cerca. Entra ahora en un edificio o en un coche con techo rígido y aléjate de ventanas y tuberías.',
    near: 'Dentro del alcance de los rayos. Aquí te puede alcanzar uno: ponte a cubierto ya.',
    far: 'Probablemente a más de 10 km, pero las tormentas avanzan rápido. Si oyes truenos, busca refugio.',
  },
  ruleHeading: 'Si oyes truenos, ponte a cubierto',
  rule: 'Un rayo puede caer a más de 10 km de la tormenta, así que si oyes truenos estás lo bastante cerca para que te alcance. Al aire libre no hay ningún lugar seguro. Espera 30 minutos después del último trueno antes de volver a salir.',
  ruleOfThumb: 'Regla práctica: 3 segundos por kilómetro.',
  logHeading: 'Rayos que has cronometrado',
  logRow: (t, s, k, mi) => `${t}: ${s} s, ${k} km`,
  trend: { closer: 'La tormenta se acerca.', away: 'La tormenta se aleja.', steady: 'La tormenta sigue más o menos a la misma distancia.' },
  waitUntil: (t, n) => `Si no oyes más truenos, espera hasta las ${t} (${n} min) antes de volver a salir.`,
  allClear: 'Han pasado 30 minutos desde el último trueno que cronometraste.',
  clearLog: 'Borrar la lista',
  tableHeading: 'De segundos a distancia',
  tableCols: { seconds: 'Segundos entre relámpago y trueno', distance: 'Distancia' },
  howHeading: 'Cómo funciona',
  how: 'El destello llega casi al instante, pero el sonido viaja a unos 343 metros por segundo (algo más despacio con aire frío y más rápido con aire cálido). Por eso el retraso del trueno indica la distancia. El resultado depende de lo bien que cuentes, y el trueno de un rayo a más de unos 15 km a menudo no llega a oírse.',
  credit: 'Consejos de seguridad: Servicio Meteorológico Nacional de EE. UU.',
};

const pt: ThunderMessages = {
  path: '/pt/distancia-do-trovao',
  home: 'Início',
  crumb: 'A que distância está a tempestade?',
  metaTitle: 'A que distância caiu o raio? Calculadora do trovão',
  description:
    'Conte os segundos entre o relâmpago e o trovão para saber a que distância está a tempestade, com cronômetro e orientações de segurança contra raios.',
  title: 'A que distância está a tempestade?',
  lede: 'Toque quando vir o relâmpago e de novo quando ouvir o trovão, ou digite os segundos que você contou.',
  timerHeading: 'Cronometre',
  flash: 'Relâmpago!',
  thunder: 'Trovão!',
  counting: (s) => `Contando: ${s} s`,
  reset: 'Recomeçar',
  secondsLabel: 'Segundos entre relâmpago e trovão',
  tempLabel: 'Temperatura do ar (°C)',
  away: (km, mi) => `O raio caiu a cerca de ${km} km (${mi} milhas).`,
  risk: {
    close: 'Muito perto. Entre agora num prédio ou num carro fechado e fique longe de janelas e encanamentos.',
    near: 'Dentro do alcance dos raios. Um raio pode atingir você aqui: procure abrigo já.',
    far: 'Provavelmente a mais de 10 km, mas as tempestades andam rápido. Se dá para ouvir trovões, procure abrigo.',
  },
  ruleHeading: 'Ouviu trovão, procure abrigo',
  rule: 'Um raio pode cair a mais de 10 km da tempestade, então, se você ouve trovões, está perto o bastante para ser atingido. Ao ar livre não há lugar seguro. Espere 30 minutos depois do último trovão antes de sair de novo.',
  ruleOfThumb: 'Regra prática: 3 segundos por quilômetro.',
  logHeading: 'Raios que você cronometrou',
  logRow: (t, s, k, mi) => `${t}: ${s} s, ${k} km`,
  trend: {
    closer: 'A tempestade está se aproximando.',
    away: 'A tempestade está se afastando.',
    steady: 'A tempestade continua mais ou menos à mesma distância.',
  },
  waitUntil: (t, n) => `Se não ouvir mais trovões, espere até as ${t} (${n} min) antes de voltar para fora.`,
  allClear: 'Já se passaram 30 minutos desde o último trovão que você cronometrou.',
  clearLog: 'Limpar a lista',
  tableHeading: 'De segundos para distância',
  tableCols: { seconds: 'Segundos entre o relâmpago e o trovão', distance: 'Distância' },
  howHeading: 'Como funciona',
  how: 'O clarão chega quase na hora, mas o som viaja a cerca de 343 metros por segundo (um pouco mais devagar no ar frio, mais rápido no quente). Por isso o atraso do trovão indica a distância. O resultado depende da sua contagem, e o trovão de um raio a mais de uns 15 km muitas vezes nem é ouvido.',
  credit: 'Orientações de segurança: Serviço Nacional de Meteorologia dos EUA.',
};

const de: ThunderMessages = {
  path: '/de/gewitter-entfernung',
  home: 'Startseite',
  crumb: 'Wie weit ist das Gewitter?',
  metaTitle: 'Wie weit ist das Gewitter entfernt? Blitz-Donner-Rechner',
  description:
    'Zählen Sie die Sekunden zwischen Blitz und Donner, um zu erfahren, wie weit das Gewitter entfernt ist, mit Stoppuhr und Hinweisen zum Schutz vor Blitzen.',
  title: 'Wie weit ist das Gewitter entfernt?',
  lede: 'Tippen Sie, wenn Sie den Blitz sehen, und noch einmal beim Donner, oder geben Sie die gezählten Sekunden ein.',
  timerHeading: 'Stoppen',
  flash: 'Blitz!',
  thunder: 'Donner!',
  counting: (s) => `Zähle: ${s} s`,
  reset: 'Neu starten',
  secondsLabel: 'Sekunden zwischen Blitz und Donner',
  tempLabel: 'Lufttemperatur (°C)',
  away: (km, mi) => `Der Blitz schlug etwa ${km} km (${mi} Meilen) entfernt ein.`,
  risk: {
    close:
      'Sehr nah. Gehen Sie sofort in ein Gebäude oder ein Auto mit festem Dach und halten Sie Abstand zu Fenstern und Wasserleitungen.',
    near: 'In Reichweite der Blitze. Hier kann ein Blitz Sie treffen: Suchen Sie jetzt Schutz.',
    far: 'Wahrscheinlich mehr als 10 km entfernt, aber Gewitter ziehen schnell. Wenn Sie Donner hören, suchen Sie Schutz.',
  },
  ruleHeading: 'Hören Sie Donner, gehen Sie hinein',
  rule: 'Blitze können mehr als 10 km vom Gewitter entfernt einschlagen. Wer Donner hört, ist also nah genug, um getroffen zu werden. Im Freien gibt es keinen sicheren Ort. Warten Sie nach dem letzten Donner 30 Minuten, bevor Sie wieder hinausgehen.',
  ruleOfThumb: 'Faustregel: 3 Sekunden pro Kilometer.',
  logHeading: 'Gemessene Blitze',
  logRow: (t, s, k, mi) => `${t} Uhr: ${s} s, ${k} km`,
  trend: { closer: 'Das Gewitter kommt näher.', away: 'Das Gewitter zieht ab.', steady: 'Das Gewitter bleibt etwa gleich weit entfernt.' },
  waitUntil: (t, n) => `Wenn kein Donner mehr kommt, warten Sie bis ${t} Uhr (${n} Min.), bevor Sie wieder hinausgehen.`,
  allClear: 'Seit dem letzten gemessenen Donner sind 30 Minuten vergangen.',
  clearLog: 'Liste leeren',
  tableHeading: 'Sekunden in Entfernung',
  tableCols: { seconds: 'Sekunden zwischen Blitz und Donner', distance: 'Entfernung' },
  howHeading: 'So funktioniert es',
  how: 'Das Licht des Blitzes kommt fast sofort an, der Schall aber legt nur etwa 343 Meter pro Sekunde zurück (in kalter Luft etwas weniger, in warmer etwas mehr). Die Verzögerung des Donners verrät deshalb die Entfernung. Das Ergebnis ist nur so genau wie Ihr Zählen, und den Donner eines Blitzes in mehr als etwa 15 km Entfernung hört man oft gar nicht.',
  credit: 'Sicherheitshinweise: US National Weather Service.',
};

const fr: ThunderMessages = {
  path: '/fr/distance-orage',
  home: 'Accueil',
  crumb: 'À quelle distance est l’orage ?',
  metaTitle: 'À quelle distance est tombée la foudre ? Calcul de l’orage',
  description:
    'Comptez les secondes entre l’éclair et le tonnerre pour savoir à quelle distance se trouve l’orage, avec un chronomètre et les consignes de sécurité.',
  title: 'À quelle distance est l’orage ?',
  lede: 'Touchez quand vous voyez l’éclair puis quand vous entendez le tonnerre, ou saisissez les secondes comptées.',
  timerHeading: 'Chronométrer',
  flash: 'Éclair !',
  thunder: 'Tonnerre !',
  counting: (s) => `Je compte : ${s} s`,
  reset: 'Recommencer',
  secondsLabel: 'Secondes entre l’éclair et le tonnerre',
  tempLabel: 'Température de l’air (°C)',
  away: (km, mi) => `La foudre est tombée à environ ${km} km (${mi} miles).`,
  risk: {
    close: 'Très proche. Entrez tout de suite dans un bâtiment ou une voiture à toit rigide, loin des fenêtres et des canalisations.',
    near: 'À portée de foudre. Elle peut vous atteindre ici : mettez-vous à l’abri maintenant.',
    far: 'Sans doute à plus de 10 km, mais les orages se déplacent vite. Si vous entendez le tonnerre, cherchez un abri.',
  },
  ruleHeading: 'Quand le tonnerre gronde, rentrez',
  rule: 'La foudre peut tomber à plus de 10 km de l’orage : si vous entendez le tonnerre, vous êtes assez près pour être touché. Aucun endroit n’est sûr à l’extérieur. Attendez 30 minutes après le dernier coup de tonnerre avant de ressortir.',
  ruleOfThumb: 'Règle simple : 3 secondes par kilomètre.',
  logHeading: 'Éclairs chronométrés',
  logRow: (t, s, k, mi) => `${t} : ${s} s, ${k} km`,
  trend: { closer: 'L’orage se rapproche.', away: 'L’orage s’éloigne.', steady: 'L’orage reste à peu près à la même distance.' },
  waitUntil: (t, n) => `Si vous n’entendez plus de tonnerre, attendez ${t} (${n} min) avant de ressortir.`,
  allClear: 'Cela fait 30 minutes depuis le dernier tonnerre chronométré.',
  clearLog: 'Effacer la liste',
  tableHeading: 'Des secondes à la distance',
  tableCols: { seconds: 'Secondes entre l’éclair et le tonnerre', distance: 'Distance' },
  howHeading: 'Comment ça marche',
  how: 'La lumière de l’éclair arrive presque instantanément, mais le son ne parcourt qu’environ 343 mètres par seconde (un peu moins dans l’air froid, un peu plus dans l’air chaud). Le retard du tonnerre donne donc la distance. Le résultat dépend de la précision du comptage, et le tonnerre d’un éclair à plus de 15 km environ n’est souvent pas audible.',
  credit: 'Consignes de sécurité : National Weather Service (États-Unis).',
};

export const THUNDER_MESSAGES: Record<Locale, ThunderMessages> = { en, es, pt, de, fr };
