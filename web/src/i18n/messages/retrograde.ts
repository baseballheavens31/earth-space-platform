/** Planet retrograde dates (/retrograde and twins), worked out in the browser. */
import type { Locale } from '../locales';

type Kind = 'opposition' | 'inferior conjunction';

export interface RetrogradeMessages {
  path: string;
  metaTitle: string;
  description: string;
  home: string;
  crumb: string;
  title: string;
  lede: string;
  working: string;
  nowHeading: (planets: string) => string;
  noneNow: string;
  since: (start: string, end: string, daysLeft: number) => string;
  nextMercury: string;
  range: (a: string, b: string) => string;
  then: (rest: string) => string;
  checkHeading: string;
  checkIntro: string;
  date: string;
  clear: string;
  onDate: (day: string, planets: string | null) => string;
  upHeading: string;
  tzNote: (tz: string) => string;
  detail: (days: number, back: string, constellation: string, kind: Kind, middle: string) => string;
  whyHeading: string;
  why: [string, string, string];
  credit: string;
}

const en: RetrogradeMessages = {
  path: '/retrograde',
  metaTitle: 'Planet retrograde dates: when planets seem to move backwards',
  description:
    'Every planet’s retrograde dates for the next two years to the minute, how far each slides back, a checker for any date, and why it happens. Astronomy, not astrology.',
  home: 'Home',
  crumb: 'Retrograde dates',
  title: 'Planet retrograde dates',
  lede: 'When each planet appears to stop and drift backwards against the stars over the next two years, to the minute, how far it slides back, and the simple geometry that causes it. Astronomy, not astrology.',
  working: 'Working out planet motions…',
  nowHeading: (p) => `In retrograde now: ${p}`,
  noneNow: 'No planet is in retrograde right now',
  since: (s, e, n) => ` since ${s}, until ${e} (${n} days to go).`,
  nextMercury: 'Next Mercury retrograde: ',
  range: (a, b) => `${a} to ${b}`,
  then: (r) => `, then ${r}`,
  checkHeading: 'Check a date',
  checkIntro: 'Pick any day from 1900 to 2100, a birthday or a trip, to see which planets were or will be retrograde.',
  date: 'Date',
  clear: 'Clear',
  onDate: (d, p) => (p ? `On ${d}: ${p} retrograde.` : `On ${d}: no planet retrograde, every one moving forward (east) against the stars.`),
  upHeading: 'Coming up',
  tzNote: (tz) => `Times are when the planet stands still before turning, in your time zone${tz ? ` (${tz})` : ''}.`,
  detail: (days, back, con, kind, mid) =>
    `${days} days, sliding back ${back}° in ${con}. ${
      kind === 'opposition'
        ? `Opposition, when it is closest and brightest and up all night, on ${mid}.`
        : `Passes between Earth and the Sun (inferior conjunction) on ${mid}, so it is hidden in the glare mid-loop.`
    }`,
  whyHeading: 'Why planets seem to go backwards',
  why: [
    'Every planet always orbits the same way. Retrograde is an illusion of perspective, like passing a slower car on the highway: for a while it seems to slide backwards against the distant hills. Earth overtakes the outer planets on its inside track, so Mars, Jupiter and the rest drift backwards for a few weeks or months around opposition, when they are closest and brightest. Mercury and Venus do it when they pass between us and the Sun.',
    'How often it happens depends on how fast Earth laps each planet: Mercury about three times a year for three weeks, Venus every 19 months for about six weeks, Mars every 26 months for ten to eleven weeks, and the slow outer planets once a year for four to five months. The nearer the planet, the bigger the loop it traces.',
    'Retrograde has no effect on Earth, people or electronics. See the planets’ real positions on the [solar system map](/planetary-positions) and when two of them pass close together on [planet conjunctions](/planet-conjunctions).',
  ],
  credit:
    'Computed in your browser with astronomy-engine from each planet’s apparent longitude along the ecliptic, as seen from Earth’s centre; the turning points are found to the minute.',
};

const es: RetrogradeMessages = {
  path: '/es/planetas-retrogrados',
  metaTitle: 'Planetas retrógrados: fechas de Mercurio retrógrado y más',
  description:
    'Las fechas en que cada planeta está retrógrado en los próximos dos años, al minuto, cuánto retrocede, un buscador para cualquier fecha y por qué ocurre.',
  home: 'Inicio',
  crumb: 'Planetas retrógrados',
  title: 'Planetas retrógrados: fechas',
  lede: 'Cuándo cada planeta parece detenerse y retroceder respecto a las estrellas en los próximos dos años, al minuto, cuánto retrocede y la geometría sencilla que lo explica. Astronomía, no astrología.',
  working: 'Calculando el movimiento de los planetas…',
  nowHeading: (p) => `En movimiento retrógrado ahora: ${p}`,
  noneNow: 'Ningún planeta está retrógrado en este momento',
  since: (s, e, n) => ` desde el ${s} hasta el ${e} (${n === 1 ? 'falta 1 día' : `faltan ${n} días`}).`,
  nextMercury: 'Próximo Mercurio retrógrado: ',
  range: (a, b) => `del ${a} al ${b}`,
  then: (r) => `; después, ${r}`,
  checkHeading: 'Consulta una fecha',
  checkIntro: 'Elige cualquier día entre 1900 y 2100, un cumpleaños o un viaje, para ver qué planetas estaban o estarán retrógrados.',
  date: 'Fecha',
  clear: 'Borrar',
  onDate: (d, p) =>
    p
      ? `${d}: ${p} en movimiento retrógrado.`
      : `${d}: ningún planeta retrógrado; todos avanzan (hacia el este) respecto a las estrellas.`,
  upHeading: 'Próximos periodos retrógrados',
  tzNote: (tz) => `Las horas son el momento en que el planeta se detiene antes de cambiar de sentido, en tu zona horaria${tz ? ` (${tz})` : ''}.`,
  detail: (days, back, con, kind, mid) =>
    `${days} días; retrocede ${back}° en ${con}. ${
      kind === 'opposition'
        ? `Oposición el ${mid}: es cuando está más cerca y más brillante, y se ve toda la noche.`
        : `Pasa entre la Tierra y el Sol (conjunción inferior) el ${mid}, así que a mitad del bucle queda oculto por el resplandor del Sol.`
    }`,
  whyHeading: 'Por qué los planetas parecen ir hacia atrás',
  why: [
    'Todos los planetas giran siempre en el mismo sentido. El movimiento retrógrado es una ilusión de perspectiva, como cuando adelantas a un coche más lento en la autopista: durante un rato parece retroceder respecto a las colinas lejanas. La Tierra adelanta a los planetas exteriores por la vía interior, así que Marte, Júpiter y los demás retroceden durante unas semanas o meses alrededor de la oposición, cuando están más cerca y más brillantes. Mercurio y Venus lo hacen cuando pasan entre nosotros y el Sol.',
    'La frecuencia depende de lo rápido que la Tierra le saca una vuelta a cada planeta: Mercurio unas tres veces al año durante tres semanas, Venus cada 19 meses durante unas seis semanas, Marte cada 26 meses durante diez u once semanas, y los lentos planetas exteriores una vez al año durante cuatro o cinco meses. Cuanto más cerca está el planeta, mayor es el bucle que dibuja.',
    'El movimiento retrógrado no tiene ningún efecto sobre la Tierra, las personas ni los aparatos electrónicos. Mira la posición real de los planetas en el [mapa del sistema solar](/planetary-positions) (en inglés) y cuándo dos de ellos pasan muy cerca en [conjunciones de planetas](/planet-conjunctions) (en inglés).',
  ],
  credit:
    'Calculado en tu navegador con astronomy-engine a partir de la longitud aparente de cada planeta sobre la eclíptica, vista desde el centro de la Tierra; los puntos de giro se determinan al minuto.',
};

const pt: RetrogradeMessages = {
  path: '/pt/planetas-retrogrados',
  metaTitle: 'Planetas retrógrados: datas de Mercúrio retrógrado e outros',
  description:
    'As datas em que cada planeta fica retrógrado nos próximos dois anos, ao minuto, quanto ele recua, uma consulta para qualquer data e por que isso acontece.',
  home: 'Início',
  crumb: 'Planetas retrógrados',
  title: 'Planetas retrógrados: datas',
  lede: 'Quando cada planeta parece parar e recuar em relação às estrelas nos próximos dois anos, ao minuto, quanto ele recua e a geometria simples por trás disso. Astronomia, não astrologia.',
  working: 'Calculando o movimento dos planetas…',
  nowHeading: (p) => `Em movimento retrógrado agora: ${p}`,
  noneNow: 'Nenhum planeta está retrógrado neste momento',
  since: (s, e, n) => ` desde ${s} até ${e} (${n === 1 ? 'falta 1 dia' : `faltam ${n} dias`}).`,
  nextMercury: 'Próximo Mercúrio retrógrado: ',
  range: (a, b) => `de ${a} a ${b}`,
  then: (r) => `; depois, ${r}`,
  checkHeading: 'Consulte uma data',
  checkIntro: 'Escolha qualquer dia entre 1900 e 2100, um aniversário ou uma viagem, para ver quais planetas estavam ou estarão retrógrados.',
  date: 'Data',
  clear: 'Limpar',
  onDate: (d, p) =>
    p
      ? `${d}: ${p} em movimento retrógrado.`
      : `${d}: nenhum planeta retrógrado; todos avançam (para leste) em relação às estrelas.`,
  upHeading: 'Próximos períodos retrógrados',
  tzNote: (tz) => `Os horários são o momento em que o planeta para antes de mudar de sentido, no seu fuso horário${tz ? ` (${tz})` : ''}.`,
  detail: (days, back, con, kind, mid) =>
    `${days} dias; recua ${back}° na constelação de ${con}. ${
      kind === 'opposition'
        ? `Oposição em ${mid}: é quando ele está mais perto e mais brilhante, visível a noite toda.`
        : `Passa entre a Terra e o Sol (conjunção inferior) em ${mid}, por isso fica escondido no brilho do Sol no meio do laço.`
    }`,
  whyHeading: 'Por que os planetas parecem andar para trás',
  why: [
    'Todos os planetas giram sempre no mesmo sentido. O movimento retrógrado é uma ilusão de perspectiva, como ultrapassar um carro mais lento na estrada: por um tempo ele parece andar para trás em relação aos morros ao longe. A Terra ultrapassa os planetas externos pela pista de dentro, então Marte, Júpiter e os outros recuam por algumas semanas ou meses perto da oposição, quando estão mais perto e mais brilhantes. Mercúrio e Vênus fazem isso quando passam entre nós e o Sol.',
    'A frequência depende de quão rápido a Terra dá uma volta a mais que cada planeta: Mercúrio cerca de três vezes por ano, por três semanas; Vênus a cada 19 meses, por umas seis semanas; Marte a cada 26 meses, por dez a onze semanas; e os lentos planetas externos uma vez por ano, por quatro a cinco meses. Quanto mais perto o planeta, maior o laço que ele desenha.',
    'O movimento retrógrado não tem nenhum efeito sobre a Terra, as pessoas ou os aparelhos eletrônicos. Veja a posição real dos planetas no [mapa do sistema solar](/planetary-positions) (em inglês) e quando dois deles passam bem perto em [conjunções de planetas](/planet-conjunctions) (em inglês).',
  ],
  credit:
    'Calculado no seu navegador com astronomy-engine a partir da longitude aparente de cada planeta ao longo da eclíptica, vista do centro da Terra; os pontos de virada são encontrados ao minuto.',
};

const de: RetrogradeMessages = {
  path: '/de/ruecklaeufige-planeten',
  metaTitle: 'Rückläufige Planeten: wann Merkur und Co. rückläufig sind',
  description:
    'Wann jeder Planet in den nächsten zwei Jahren rückläufig ist, auf die Minute, wie weit er zurückwandert, eine Abfrage für jedes Datum und warum es passiert.',
  home: 'Startseite',
  crumb: 'Rückläufige Planeten',
  title: 'Rückläufige Planeten: die Termine',
  lede: 'Wann jeder Planet in den nächsten zwei Jahren scheinbar stehen bleibt und vor den Sternen zurückwandert, auf die Minute, wie weit er zurückgeht und welche einfache Geometrie dahintersteckt. Astronomie, keine Astrologie.',
  working: 'Die Bewegungen der Planeten werden berechnet …',
  nowHeading: (p) => `Jetzt rückläufig: ${p}`,
  noneNow: 'Gerade ist kein Planet rückläufig',
  since: (s, e, n) => ` seit dem ${s}, bis zum ${e} (${n === 1 ? 'noch 1 Tag' : `noch ${n} Tage`}).`,
  nextMercury: 'Nächste rückläufige Phase des Merkur: ',
  range: (a, b) => `${a} bis ${b}`,
  then: (r) => `, danach ${r}`,
  checkHeading: 'Ein Datum prüfen',
  checkIntro: 'Wählen Sie einen beliebigen Tag zwischen 1900 und 2100, etwa einen Geburtstag oder eine Reise, und sehen Sie, welche Planeten rückläufig waren oder sein werden.',
  date: 'Datum',
  clear: 'Löschen',
  onDate: (d, p) =>
    p ? `${d}: ${p} rückläufig.` : `${d}: kein Planet rückläufig, alle bewegen sich vor den Sternen vorwärts (nach Osten).`,
  upHeading: 'Die nächsten rückläufigen Phasen',
  tzNote: (tz) => `Die Zeiten geben an, wann der Planet vor der Umkehr stillsteht, in Ihrer Zeitzone${tz ? ` (${tz})` : ''}.`,
  detail: (days, back, con, kind, mid) =>
    `${days} Tage lang, ${back}° rückwärts im Sternbild ${con}. ${
      kind === 'opposition'
        ? `Opposition am ${mid}: Dann ist er am nächsten, am hellsten und die ganze Nacht zu sehen.`
        : `Zieht am ${mid} zwischen Erde und Sonne hindurch (untere Konjunktion) und ist mitten in der Schleife im Sonnenlicht verborgen.`
    }`,
  whyHeading: 'Warum Planeten scheinbar rückwärts laufen',
  why: [
    'Jeder Planet umläuft die Sonne immer in derselben Richtung. Die Rückläufigkeit ist eine Täuschung der Perspektive, wie beim Überholen eines langsameren Autos auf der Autobahn: Eine Weile scheint es vor den fernen Hügeln zurückzufallen. Die Erde überholt die äußeren Planeten auf der Innenbahn, darum laufen Mars, Jupiter und die anderen einige Wochen oder Monate rund um die Opposition rückwärts, wenn sie am nächsten und hellsten sind. Merkur und Venus tun es, wenn sie zwischen uns und der Sonne hindurchziehen.',
    'Wie oft das geschieht, hängt davon ab, wie schnell die Erde jeden Planeten überrundet: Merkur etwa dreimal im Jahr für drei Wochen, Venus alle 19 Monate für etwa sechs Wochen, Mars alle 26 Monate für zehn bis elf Wochen und die langsamen äußeren Planeten einmal im Jahr für vier bis fünf Monate. Je näher der Planet, desto größer die Schleife, die er zieht.',
    'Die Rückläufigkeit hat keinerlei Wirkung auf die Erde, auf Menschen oder auf Elektronik. Die wirklichen Positionen der Planeten zeigt die [Karte des Sonnensystems](/planetary-positions) (auf Englisch), und wann zwei von ihnen nah aneinander vorbeiziehen, die Seite [Planetenkonjunktionen](/planet-conjunctions) (auf Englisch).',
  ],
  credit:
    'In Ihrem Browser mit astronomy-engine berechnet, aus der scheinbaren ekliptikalen Länge jedes Planeten vom Erdmittelpunkt aus gesehen; die Umkehrpunkte sind auf die Minute bestimmt.',
};

const fr: RetrogradeMessages = {
  path: '/fr/planetes-retrogrades',
  metaTitle: 'Planètes rétrogrades : dates de Mercure rétrograde et des autres',
  description:
    'Les dates où chaque planète est rétrograde ces deux prochaines années, à la minute près, de combien elle recule, une recherche par date et pourquoi cela arrive.',
  home: 'Accueil',
  crumb: 'Planètes rétrogrades',
  title: 'Planètes rétrogrades : les dates',
  lede: 'Quand chaque planète semble s’arrêter et reculer devant les étoiles ces deux prochaines années, à la minute près, de combien elle recule, et la géométrie toute simple qui l’explique. De l’astronomie, pas de l’astrologie.',
  working: 'Calcul du mouvement des planètes…',
  nowHeading: (p) => `En mouvement rétrograde en ce moment : ${p}`,
  noneNow: 'Aucune planète n’est rétrograde en ce moment',
  since: (s, e, n) => ` depuis le ${s}, jusqu’au ${e} (${n === 1 ? 'encore 1 jour' : `encore ${n} jours`}).`,
  nextMercury: 'Prochaine rétrogradation de Mercure : ',
  range: (a, b) => `du ${a} au ${b}`,
  then: (r) => `, puis ${r}`,
  checkHeading: 'Vérifier une date',
  checkIntro: 'Choisissez n’importe quel jour entre 1900 et 2100, un anniversaire ou un voyage, pour voir quelles planètes étaient ou seront rétrogrades.',
  date: 'Date',
  clear: 'Effacer',
  onDate: (d, p) =>
    p
      ? `${d} : ${p} en mouvement rétrograde.`
      : `${d} : aucune planète rétrograde, toutes avancent (vers l’est) devant les étoiles.`,
  upHeading: 'Prochaines rétrogradations',
  tzNote: (tz) => `Les heures indiquent quand la planète s’immobilise avant de faire demi-tour, dans votre fuseau horaire${tz ? ` (${tz})` : ''}.`,
  detail: (days, back, con, kind, mid) =>
    `${days} jours, recul de ${back}° (constellation : ${con}). ${
      kind === 'opposition'
        ? `Opposition le ${mid} : c’est là qu’elle est la plus proche, la plus brillante et visible toute la nuit.`
        : `Passe entre la Terre et le Soleil (conjonction inférieure) le ${mid} : au milieu de la boucle, elle est noyée dans l’éclat du Soleil.`
    }`,
  whyHeading: 'Pourquoi les planètes semblent reculer',
  why: [
    'Toutes les planètes tournent toujours dans le même sens. La rétrogradation est une illusion de perspective, comme lorsqu’on double une voiture plus lente sur l’autoroute : pendant un moment, elle semble reculer devant les collines au loin. La Terre double les planètes extérieures par la corde, si bien que Mars, Jupiter et les autres reculent pendant quelques semaines ou quelques mois autour de l’opposition, quand elles sont au plus près et au plus brillant. Mercure et Vénus le font quand elles passent entre nous et le Soleil.',
    'La fréquence dépend de la vitesse à laquelle la Terre prend un tour d’avance sur chaque planète : Mercure environ trois fois par an pendant trois semaines, Vénus tous les 19 mois pendant environ six semaines, Mars tous les 26 mois pendant dix à onze semaines, et les lentes planètes extérieures une fois par an pendant quatre à cinq mois. Plus la planète est proche, plus la boucle qu’elle trace est grande.',
    'La rétrogradation n’a aucun effet sur la Terre, sur les gens ni sur l’électronique. Voyez la position réelle des planètes sur la [carte du système solaire](/planetary-positions) (en anglais) et quand deux d’entre elles se rapprochent sur [conjonctions de planètes](/planet-conjunctions) (en anglais).',
  ],
  credit:
    'Calculé dans votre navigateur avec astronomy-engine à partir de la longitude apparente de chaque planète sur l’écliptique, vue du centre de la Terre ; les points de rebroussement sont trouvés à la minute près.',
};

export const RETROGRADE_MESSAGES: Record<Locale, RetrogradeMessages> = { en, es, pt, de, fr };
