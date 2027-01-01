/** The "page not found" page, in the language of the address that was asked for. */
import type { Locale } from '../locales';

export interface NotFoundMessages {
  metaTitle: string;
  heading: string;
  text: string;
  /** Suggested pages: English address (linked to its translation when there is one) and its name. */
  links: { to: string; label: string }[];
}

const en: NotFoundMessages = {
  metaTitle: 'Page not found',
  heading: 'Nothing recorded at this address.',
  text: 'The page may have moved, or the address may be mistyped. These pages exist today:',
  links: [
    { to: '/earthquakes', label: 'Live earthquake monitor' },
    { to: '/learn/magnitude', label: 'What is earthquake magnitude?' },
    { to: '/coverage', label: 'What is covered today' },
    { to: '/', label: 'Home' },
  ],
};

const es: NotFoundMessages = {
  metaTitle: 'Página no encontrada',
  heading: 'No hay nada registrado en esta dirección.',
  text: 'Puede que la página se haya movido o que la dirección esté mal escrita. Estas páginas sí existen:',
  links: [
    { to: '/earthquakes', label: 'Terremotos en tiempo real' },
    { to: '/learn/magnitude', label: '¿Qué es la magnitud de un terremoto?' },
    { to: '/es', label: 'Inicio' },
  ],
};

const pt: NotFoundMessages = {
  metaTitle: 'Página não encontrada',
  heading: 'Nada registrado neste endereço.',
  text: 'A página pode ter mudado de lugar, ou o endereço pode estar digitado errado. Estas páginas existem:',
  links: [
    { to: '/earthquakes', label: 'Terremotos em tempo real' },
    { to: '/learn/magnitude', label: 'O que é a magnitude de um terremoto?' },
    { to: '/pt', label: 'Início' },
  ],
};

const de: NotFoundMessages = {
  metaTitle: 'Seite nicht gefunden',
  heading: 'Unter dieser Adresse ist nichts verzeichnet.',
  text: 'Die Seite ist vielleicht umgezogen, oder die Adresse ist falsch geschrieben. Diese Seiten gibt es:',
  links: [
    { to: '/earthquakes', label: 'Erdbeben aktuell' },
    { to: '/learn/magnitude', label: 'Was ist die Magnitude eines Erdbebens?' },
    { to: '/de', label: 'Startseite' },
  ],
};

const fr: NotFoundMessages = {
  metaTitle: 'Page introuvable',
  heading: 'Rien n’est enregistré à cette adresse.',
  text: 'La page a peut-être été déplacée, ou l’adresse est mal saisie. Ces pages existent :',
  links: [
    { to: '/earthquakes', label: 'Séismes en direct' },
    { to: '/learn/magnitude', label: 'Qu’est-ce que la magnitude d’un séisme ?' },
    { to: '/fr', label: 'Accueil' },
  ],
};

export const NOT_FOUND_MESSAGES: Record<Locale, NotFoundMessages> = { en, es, pt, de, fr };
