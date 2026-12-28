/** "Tonight's viewing conditions" block on the aurora pages, in five languages. */
import type { Locale } from '../locales';
import type { CloudWord } from '../../lib/darkSky';

export interface AuroraTonightMessages {
  heading: string;
  dark: (from: string, to: string) => string;
  nautical: (from: string, to: string) => string;
  noDark: string;
  clouds: Record<CloudWord, (pct: string) => string>;
  clearest: (time: string, pct: string) => string;
  cloudsUnavailable: string;
  moon: (pct: string) => string;
  moonBright: string;
  moonDim: string;
  verdictHeading: string;
  verdict: { good: string; cloudy: string; light: string; far: string };
  credit: string;
}

const en: AuroraTonightMessages = {
  heading: 'Tonight’s viewing conditions',
  dark: (a, b) => `Fully dark from ${a} to ${b}.`,
  nautical: (a, b) => `The sky never gets fully dark tonight; it is darkest from ${a} to ${b}.`,
  noDark: 'It does not get dark enough tonight to see aurora: the Sun stays too close to the horizon.',
  clouds: {
    clear: (p) => `Mostly clear in the dark hours (${p} cloud on average).`,
    partly: (p) => `Partly cloudy in the dark hours (${p} cloud on average).`,
    mostly: (p) => `Mostly cloudy in the dark hours (${p} cloud on average).`,
    overcast: (p) => `Overcast in the dark hours (${p} cloud on average).`,
  },
  clearest: (t, p) => `Clearest around ${t} (${p} cloud).`,
  cloudsUnavailable: 'The cloud forecast is unavailable right now.',
  moon: (p) => `The Moon is ${p} lit tonight.`,
  moonBright: 'Its light will wash out faint aurora; strong displays still show.',
  moonDim: 'It will not get in the way.',
  verdictHeading: 'Tonight in short',
  verdict: {
    good: 'Worth a look: the oval is close, it gets dark and the sky should be at least partly clear.',
    cloudy: 'Clouds are the problem tonight: even if aurora is overhead, you are unlikely to see it.',
    light: 'It does not get dark enough tonight.',
    far: 'The aurora is forecast to stay too far away tonight, whatever the weather.',
  },
  credit: 'Cloud forecast: Open-Meteo, CC BY 4.0. Darkness and Moon: Astronomy Engine.',
};

const es: AuroraTonightMessages = {
  heading: 'Condiciones para verla esta noche',
  dark: (a, b) => `Totalmente oscuro de ${a} a ${b}.`,
  nautical: (a, b) => `Esta noche no llega a oscurecer del todo; lo más oscuro es de ${a} a ${b}.`,
  noDark: 'Esta noche no oscurece lo suficiente para ver auroras: el Sol queda demasiado cerca del horizonte.',
  clouds: {
    clear: (p) => `Casi despejado en las horas oscuras (${p} de nubes de media).`,
    partly: (p) => `Parcialmente nublado en las horas oscuras (${p} de nubes de media).`,
    mostly: (p) => `Muy nublado en las horas oscuras (${p} de nubes de media).`,
    overcast: (p) => `Cubierto en las horas oscuras (${p} de nubes de media).`,
  },
  clearest: (t, p) => `Más despejado hacia las ${t} (${p} de nubes).`,
  cloudsUnavailable: 'La previsión de nubes no está disponible ahora.',
  moon: (p) => `La Luna está iluminada al ${p} esta noche.`,
  moonBright: 'Su luz apagará las auroras débiles; las intensas se seguirán viendo.',
  moonDim: 'No molestará.',
  verdictHeading: 'Esta noche, en resumen',
  verdict: {
    good: 'Merece la pena mirar: el óvalo está cerca, oscurece y el cielo debería estar al menos en parte despejado.',
    cloudy: 'El problema esta noche son las nubes: aunque haya auroras encima, es poco probable que las veas.',
    light: 'Esta noche no oscurece lo suficiente.',
    far: 'Se prevé que la aurora quede demasiado lejos esta noche, haga el tiempo que haga.',
  },
  credit: 'Previsión de nubes: Open-Meteo, CC BY 4.0. Oscuridad y Luna: Astronomy Engine.',
};

const pt: AuroraTonightMessages = {
  heading: 'Condições para ver esta noite',
  dark: (a, b) => `Totalmente escuro das ${a} às ${b}.`,
  nautical: (a, b) => `O céu não fica totalmente escuro esta noite; o mais escuro é das ${a} às ${b}.`,
  noDark: 'Esta noite não escurece o bastante para ver auroras: o Sol fica perto demais do horizonte.',
  clouds: {
    clear: (p) => `Céu quase limpo nas horas escuras (${p} de nuvens em média).`,
    partly: (p) => `Parcialmente nublado nas horas escuras (${p} de nuvens em média).`,
    mostly: (p) => `Muito nublado nas horas escuras (${p} de nuvens em média).`,
    overcast: (p) => `Encoberto nas horas escuras (${p} de nuvens em média).`,
  },
  clearest: (t, p) => `Mais limpo por volta das ${t} (${p} de nuvens).`,
  cloudsUnavailable: 'A previsão de nuvens não está disponível agora.',
  moon: (p) => `A Lua está ${p} iluminada esta noite.`,
  moonBright: 'A luz dela vai apagar auroras fracas; as fortes continuam visíveis.',
  moonDim: 'Ela não vai atrapalhar.',
  verdictHeading: 'Esta noite, em resumo',
  verdict: {
    good: 'Vale a pena olhar: o oval está perto, escurece e o céu deve estar pelo menos em parte limpo.',
    cloudy: 'O problema esta noite são as nuvens: mesmo com aurora no céu, é pouco provável que você a veja.',
    light: 'Esta noite não escurece o bastante.',
    far: 'A previsão é de que a aurora fique longe demais esta noite, seja qual for o tempo.',
  },
  credit: 'Previsão de nuvens: Open-Meteo, CC BY 4.0. Escuridão e Lua: Astronomy Engine.',
};

const de: AuroraTonightMessages = {
  heading: 'Sichtbedingungen heute Nacht',
  dark: (a, b) => `Ganz dunkel von ${a} bis ${b}.`,
  nautical: (a, b) => `Heute Nacht wird es nicht ganz dunkel; am dunkelsten ist es von ${a} bis ${b}.`,
  noDark: 'Heute Nacht wird es nicht dunkel genug für Polarlicht: Die Sonne bleibt zu nah am Horizont.',
  clouds: {
    clear: (p) => `In den dunklen Stunden überwiegend klar (im Mittel ${p} Bewölkung).`,
    partly: (p) => `In den dunklen Stunden teilweise bewölkt (im Mittel ${p} Bewölkung).`,
    mostly: (p) => `In den dunklen Stunden überwiegend bewölkt (im Mittel ${p} Bewölkung).`,
    overcast: (p) => `In den dunklen Stunden bedeckt (im Mittel ${p} Bewölkung).`,
  },
  clearest: (t, p) => `Am klarsten gegen ${t} (${p} Bewölkung).`,
  cloudsUnavailable: 'Die Wolkenvorhersage ist gerade nicht erreichbar.',
  moon: (p) => `Der Mond ist heute Nacht zu ${p} beleuchtet.`,
  moonBright: 'Sein Licht überstrahlt schwaches Polarlicht; starke Erscheinungen bleiben sichtbar.',
  moonDim: 'Er stört nicht.',
  verdictHeading: 'Heute Nacht in Kürze',
  verdict: {
    good: 'Ein Blick lohnt sich: Das Oval ist nah, es wird dunkel und der Himmel sollte zumindest teilweise klar sein.',
    cloudy: 'Heute Nacht sind die Wolken das Problem: Selbst wenn Polarlicht da ist, werden Sie es kaum sehen.',
    light: 'Heute Nacht wird es nicht dunkel genug.',
    far: 'Das Polarlicht bleibt heute Nacht voraussichtlich zu weit entfernt, egal wie das Wetter ist.',
  },
  credit: 'Wolkenvorhersage: Open-Meteo, CC BY 4.0. Dunkelheit und Mond: Astronomy Engine.',
};

const fr: AuroraTonightMessages = {
  heading: 'Conditions d’observation ce soir',
  dark: (a, b) => `Nuit noire de ${a} à ${b}.`,
  nautical: (a, b) => `Il ne fait pas tout à fait nuit noire ce soir ; le plus sombre va de ${a} à ${b}.`,
  noDark: 'Il ne fait pas assez sombre ce soir pour voir des aurores : le Soleil reste trop près de l’horizon.',
  clouds: {
    clear: (p) => `Ciel plutôt dégagé pendant les heures sombres (${p} de nuages en moyenne).`,
    partly: (p) => `Partiellement nuageux pendant les heures sombres (${p} de nuages en moyenne).`,
    mostly: (p) => `Très nuageux pendant les heures sombres (${p} de nuages en moyenne).`,
    overcast: (p) => `Couvert pendant les heures sombres (${p} de nuages en moyenne).`,
  },
  clearest: (t, p) => `Le plus dégagé vers ${t} (${p} de nuages).`,
  cloudsUnavailable: 'La prévision des nuages est indisponible pour le moment.',
  moon: (p) => `La Lune est éclairée à ${p} ce soir.`,
  moonBright: 'Sa lumière masquera les aurores faibles ; les fortes resteront visibles.',
  moonDim: 'Elle ne gênera pas.',
  verdictHeading: 'Ce soir en bref',
  verdict: {
    good: 'Ça vaut le coup d’œil : l’ovale est proche, il fait nuit et le ciel devrait être au moins en partie dégagé.',
    cloudy: 'Ce soir, le problème, ce sont les nuages : même avec une aurore au-dessus, vous avez peu de chances de la voir.',
    light: 'Il ne fait pas assez sombre ce soir.',
    far: 'L’aurore devrait rester trop loin ce soir, quel que soit le temps.',
  },
  credit: 'Prévision des nuages : Open-Meteo, CC BY 4.0. Obscurité et Lune : Astronomy Engine.',
};

export const AURORA_TONIGHT_MESSAGES: Record<Locale, AuroraTonightMessages> = { en, es, pt, de, fr };
