/** Star chart (/sky-chart and twins). Directions come in already worded (dirName / dirIn in t10Shared). */
import type { Locale } from '../locales';

export interface SkyChartMessages {
  path: string;
  metaTitle: string;
  description: string;
  home: string;
  sky: string;
  crumb: string;
  title: string;
  lede: string;
  date: string;
  clock: string;
  backToNow: string;
  shift: string;
  now: string;
  reset: string;
  facing: string;
  pointOn: string;
  pointOff: string;
  lines: string;
  aria: (place: string, time: string, facing: string, facingIn: string) => string;
  hold: (dir: string, dirIn: string) => string;
  twilight: string;
  unnamed: string;
  picked: (name: string, mag: string | null, alt: number, dirIn: string) => string;
  brightHeading: (time: string) => string;
  upAt: (alt: number, dir: string) => string;
  belowHeading: (time: string) => string;
  rises: (time: string) => string;
  noRise: string;
  glare: string;
  creditA: string;
  creditB: string;
  seeAlso: string;
  tonight: string;
  and: string;
  stargazing: string;
}

const en: SkyChartMessages = {
  path: '/sky-chart',
  metaTitle: 'Star chart: the night sky above you, at any time',
  description:
    'An interactive map of the whole sky above your place, with planets, the Moon, bright stars and constellations, for now or any time; point your phone to find them.',
  home: 'Home',
  sky: 'Sky',
  crumb: 'Star chart',
  title: 'Star chart',
  lede: 'The whole sky above your place, with the planets, the Moon and the constellations, now or on any date and time you pick. Tap a bright point to name it, or turn on phone pointing and hold your phone toward the sky.',
  date: 'Date',
  clock: 'Clock',
  backToNow: 'Back to now',
  shift: 'Shift hours',
  now: 'Now',
  reset: 'Reset',
  facing: 'Facing',
  pointOn: 'Use phone pointing',
  pointOff: 'Stop phone pointing',
  lines: 'Constellations',
  aria: (p, t, d) => `Star chart for ${p} at ${t}, facing ${d}. The list below names the brightest objects and where they are.`,
  hold: (d) =>
    `The edge of the circle is the horizon and the centre is straight overhead. Hold it above your head with the ${d} edge toward ${d}.`,
  twilight: ' The Sun is up or it is twilight, so most stars will not be visible yet.',
  unnamed: 'An unnamed star',
  picked: (n, mag, alt, d) => `${n}${mag === null ? '' : `, magnitude ${mag}`}: ${alt}° up ${d}.`,
  brightHeading: (t) => `Brightest in the sky at ${t}`,
  upAt: (alt, d) => `${alt}° up, ${d}`,
  belowHeading: (t) => `Below the horizon at ${t}`,
  rises: (t) => `rises ${t}`,
  noRise: 'does not rise in the next 2 days',
  glare: 'A planet that rises in daylight is lost in the Sun’s glare until it is higher in a darker sky; Mercury and Venus are never far from the Sun.',
  creditA: 'Stars brighter than magnitude 5 and constellation lines from',
  creditB: 'by Olaf Frohn (BSD licence), from the Hipparcos catalogue (ESA). Planets and Moon calculated with astronomy-engine.',
  seeAlso: 'See also',
  tonight: 'tonight’s planets and Moon',
  and: 'and',
  stargazing: 'the stargazing forecast',
};

const es: SkyChartMessages = {
  path: '/es/mapa-estelar',
  metaTitle: 'Mapa estelar: el cielo sobre ti ahora o en cualquier fecha',
  description:
    'Un mapa interactivo de todo el cielo sobre tu lugar, con los planetas, la Luna, las estrellas brillantes y las constelaciones, ahora o en la fecha que elijas.',
  home: 'Inicio',
  sky: 'Cielo esta noche',
  crumb: 'Mapa estelar',
  title: 'Mapa estelar',
  lede: 'Todo el cielo sobre tu lugar, con los planetas, la Luna y las constelaciones, ahora o en la fecha y la hora que elijas. Toca un punto brillante para ver su nombre, o activa el modo brújula y apunta el móvil hacia el cielo.',
  date: 'Fecha',
  clock: 'Hora',
  backToNow: 'Volver a ahora',
  shift: 'Mover las horas',
  now: 'Ahora',
  reset: 'Restablecer',
  facing: 'Orientación',
  pointOn: 'Usar el móvil como brújula',
  pointOff: 'Dejar de usar la brújula',
  lines: 'Constelaciones',
  aria: (p, t, d) => `Mapa estelar de ${p}, ${t}, mirando hacia el ${d}. La lista de abajo nombra los objetos más brillantes y dónde están.`,
  hold: (d, i) =>
    `El borde del círculo es el horizonte y el centro es el punto justo encima de tu cabeza. Sostenlo por encima de la cabeza con el borde inferior orientado ${i}.`,
  twilight: ' El Sol está sobre el horizonte o es de crepúsculo, así que la mayoría de las estrellas todavía no se ven.',
  unnamed: 'Una estrella sin nombre',
  picked: (n, mag, alt, d) => `${n}${mag === null ? '' : `, magnitud ${mag}`}: a ${alt}° de altura ${d}.`,
  brightHeading: (t) => `Lo más brillante del cielo: ${t}`,
  upAt: (alt, d) => `a ${alt}° de altura, ${d}`,
  belowHeading: (t) => `Bajo el horizonte: ${t}`,
  rises: (t) => `sale: ${t}`,
  noRise: 'no sale en los próximos 2 días',
  glare: 'Un planeta que sale de día se pierde en el resplandor del Sol hasta que está más alto en un cielo más oscuro; Mercurio y Venus nunca se alejan mucho del Sol.',
  creditA: 'Estrellas más brillantes que la magnitud 5 y líneas de las constelaciones de',
  creditB: 'de Olaf Frohn (licencia BSD), a partir del catálogo Hipparcos (ESA). Planetas y Luna calculados con astronomy-engine.',
  seeAlso: 'Consulta también',
  tonight: 'los planetas y la Luna de esta noche',
  and: 'y',
  stargazing: 'la previsión astronómica',
};

const pt: SkyChartMessages = {
  path: '/pt/mapa-celeste',
  metaTitle: 'Mapa celeste: o céu acima de você agora ou em qualquer data',
  description:
    'Um mapa interativo de todo o céu acima de onde você está, com os planetas, a Lua, as estrelas brilhantes e as constelações, agora ou na data que escolher.',
  home: 'Início',
  sky: 'Céu esta noite',
  crumb: 'Mapa celeste',
  title: 'Mapa celeste',
  lede: 'Todo o céu acima de onde você está, com os planetas, a Lua e as constelações, agora ou na data e no horário que você escolher. Toque num ponto brilhante para ver o nome, ou ative o modo bússola e aponte o celular para o céu.',
  date: 'Data',
  clock: 'Horário',
  backToNow: 'Voltar para agora',
  shift: 'Avançar as horas',
  now: 'Agora',
  reset: 'Redefinir',
  facing: 'Direção',
  pointOn: 'Usar o celular como bússola',
  pointOff: 'Parar de usar a bússola',
  lines: 'Constelações',
  aria: (p, t, d) => `Mapa celeste (${p}), ${t}, olhando para o ${d}. A lista abaixo mostra os objetos mais brilhantes e onde estão.`,
  hold: (d) =>
    `A borda do círculo é o horizonte e o centro é o ponto bem acima da sua cabeça. Segure o mapa acima da cabeça com a borda de baixo virada para o ${d}.`,
  twilight: ' O Sol está acima do horizonte ou é crepúsculo, então a maioria das estrelas ainda não aparece.',
  unnamed: 'Uma estrela sem nome',
  picked: (n, mag, alt, d) => `${n}${mag === null ? '' : `, magnitude ${mag}`}: a ${alt}° de altura ${d}.`,
  brightHeading: (t) => `O mais brilhante no céu: ${t}`,
  upAt: (alt, d) => `a ${alt}° de altura, ${d}`,
  belowHeading: (t) => `Abaixo do horizonte: ${t}`,
  rises: (t) => `nasce: ${t}`,
  noRise: 'não nasce nos próximos 2 dias',
  glare: 'Um planeta que nasce de dia se perde no clarão do Sol até ficar mais alto num céu mais escuro; Mercúrio e Vênus nunca ficam longe do Sol.',
  creditA: 'Estrelas mais brilhantes que a magnitude 5 e linhas das constelações do',
  creditB: 'de Olaf Frohn (licença BSD), a partir do catálogo Hipparcos (ESA). Planetas e Lua calculados com astronomy-engine.',
  seeAlso: 'Veja também',
  tonight: 'os planetas e a Lua desta noite',
  and: 'e',
  stargazing: 'a previsão astronômica',
};

const de: SkyChartMessages = {
  path: '/de/sternkarte',
  metaTitle: 'Sternkarte: der Himmel über Ihnen, jetzt oder zu jeder Zeit',
  description:
    'Eine interaktive Karte des ganzen Himmels über Ihrem Ort, mit Planeten, Mond, hellen Sternen und Sternbildern, für jetzt oder jedes Datum, auch per Handy.',
  home: 'Startseite',
  sky: 'Sternenhimmel heute',
  crumb: 'Sternkarte',
  title: 'Sternkarte',
  lede: 'Der ganze Himmel über Ihrem Ort, mit den Planeten, dem Mond und den Sternbildern, jetzt oder zu jedem Datum und jeder Uhrzeit. Tippen Sie auf einen hellen Punkt, um seinen Namen zu sehen, oder schalten Sie den Kompassmodus ein und halten Sie Ihr Handy zum Himmel.',
  date: 'Datum',
  clock: 'Uhrzeit',
  backToNow: 'Zurück zu jetzt',
  shift: 'Stunden verschieben',
  now: 'Jetzt',
  reset: 'Zurücksetzen',
  facing: 'Blickrichtung',
  pointOn: 'Handy als Kompass nutzen',
  pointOff: 'Kompassmodus beenden',
  lines: 'Sternbilder',
  aria: (p, t, d) => `Sternkarte für ${p}, ${t}, Blick nach ${d}. Die Liste darunter nennt die hellsten Objekte und wo sie stehen.`,
  hold: (d) =>
    `Der Rand des Kreises ist der Horizont, die Mitte der Punkt genau über Ihnen. Halten Sie die Karte über den Kopf, mit dem unteren Rand nach ${d}.`,
  twilight: ' Die Sonne steht über dem Horizont oder es dämmert, daher sind die meisten Sterne noch nicht zu sehen.',
  unnamed: 'Ein Stern ohne Namen',
  picked: (n, mag, alt, d) => `${n}${mag === null ? '' : `, Helligkeit ${mag} mag`}: ${alt}° hoch ${d}.`,
  brightHeading: (t) => `Das Hellste am Himmel: ${t}`,
  upAt: (alt, d) => `${alt}° hoch, ${d}`,
  belowHeading: (t) => `Unter dem Horizont: ${t}`,
  rises: (t) => `Aufgang: ${t}`,
  noRise: 'kein Aufgang in den nächsten 2 Tagen',
  glare: 'Ein Planet, der am Tag aufgeht, verschwindet im Glanz der Sonne, bis er an einem dunkleren Himmel höher steht; Merkur und Venus stehen nie weit von der Sonne.',
  creditA: 'Sterne heller als 5 mag und Sternbildlinien aus',
  creditB: 'von Olaf Frohn (BSD-Lizenz), nach dem Hipparcos-Katalog (ESA). Planeten und Mond berechnet mit astronomy-engine.',
  seeAlso: 'Siehe auch',
  tonight: 'Planeten und Mond heute Nacht',
  and: 'und',
  stargazing: 'das Astrowetter',
};

const fr: SkyChartMessages = {
  path: '/fr/carte-du-ciel',
  metaTitle: 'Carte du ciel : le ciel au-dessus de vous, à toute heure',
  description:
    'Une carte interactive de tout le ciel au-dessus de chez vous, avec les planètes, la Lune, les étoiles brillantes et les constellations, maintenant ou à toute date.',
  home: 'Accueil',
  sky: 'Ciel ce soir',
  crumb: 'Carte du ciel',
  title: 'Carte du ciel',
  lede: 'Tout le ciel au-dessus de chez vous, avec les planètes, la Lune et les constellations, maintenant ou à la date et à l’heure de votre choix. Touchez un point brillant pour voir son nom, ou activez le mode boussole et tenez votre téléphone vers le ciel.',
  date: 'Date',
  clock: 'Heure',
  backToNow: 'Revenir à maintenant',
  shift: 'Décaler les heures',
  now: 'Maintenant',
  reset: 'Réinitialiser',
  facing: 'Orientation',
  pointOn: 'Utiliser le téléphone comme boussole',
  pointOff: 'Arrêter le mode boussole',
  lines: 'Constellations',
  aria: (p, t, _d, i) => `Carte du ciel pour ${p}, ${t}, orientée ${i}. La liste ci-dessous nomme les objets les plus brillants et indique où ils sont.`,
  hold: (_d, i) =>
    `Le bord du cercle est l’horizon et le centre, le point juste au-dessus de votre tête. Tenez la carte au-dessus de votre tête, le bord du bas orienté ${i}.`,
  twilight: ' Le Soleil est levé ou c’est le crépuscule : la plupart des étoiles ne sont pas encore visibles.',
  unnamed: 'Une étoile sans nom',
  picked: (n, mag, alt, d) => `${n}${mag === null ? '' : `, magnitude ${mag}`} : à ${alt}° de hauteur ${d}.`,
  brightHeading: (t) => `Le plus brillant dans le ciel : ${t}`,
  upAt: (alt, d) => `à ${alt}° de hauteur, ${d}`,
  belowHeading: (t) => `Sous l’horizon : ${t}`,
  rises: (t) => `lever : ${t}`,
  noRise: 'pas de lever dans les 2 prochains jours',
  glare: 'Une planète qui se lève en plein jour se perd dans l’éclat du Soleil jusqu’à ce qu’elle soit plus haute dans un ciel plus sombre ; Mercure et Vénus ne s’éloignent jamais beaucoup du Soleil.',
  creditA: 'Étoiles plus brillantes que la magnitude 5 et tracés des constellations issus de',
  creditB: 'par Olaf Frohn (licence BSD), d’après le catalogue Hipparcos (ESA). Planètes et Lune calculées avec astronomy-engine.',
  seeAlso: 'Voir aussi',
  tonight: 'les planètes et la Lune ce soir',
  and: 'et',
  stargazing: 'la météo astronomique',
};

export const SKY_CHART_MESSAGES: Record<Locale, SkyChartMessages> = { en, es, pt, de, fr };
