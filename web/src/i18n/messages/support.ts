/** Ways to support the site: tip page, affiliate disclosure, and where to buy safe eclipse glasses. */
import type { Locale } from '../locales';

export interface SupportMessages {
  path: string;
  footer: string;
  metaTitle: string;
  description: string;
  title: string;
  lede: string;
  body: string[];
  button: string;
  gearHeading: string;
  disclosure: string;
  glassesHeading: string;
  glasses: string;
  glassesLink: string;
}

const en: SupportMessages = {
  path: '/support',
  footer: 'Support the site',
  metaTitle: 'Support Earth & Space Intelligence',
  description: 'The site is free, with no ads and no tracking. If it is useful to you, a small tip helps pay for hosting and keeps it that way.',
  title: 'Support the site',
  lede: 'Everything here is free, with no ads, no accounts and no tracking. If it has been useful to you, you can help keep it that way.',
  body: [
    'Tips pay for hosting, the database and the time it takes to keep every page working as data sources change.',
    'Tips are completely optional and change nothing on the site: every page stays free for everyone.',
  ],
  button: 'Leave a tip',
  gearHeading: 'Recommended gear',
  disclosure: 'If you buy through these links, the site may earn a small commission at no extra cost to you. It does not change what we recommend.',
  glassesHeading: 'Where to get safe eclipse glasses',
  glasses:
    'Buy eclipse glasses and solar viewers only from suppliers that astronomers have vetted, not from whatever appears first in ads or search results. The American Astronomical Society keeps a list of suppliers whose products meet the ISO 12312-2 standard:',
  glassesLink: 'AAS list of safe solar viewers and filters',
};

const es: SupportMessages = {
  path: '/es/apoyar',
  footer: 'Apoya el sitio',
  metaTitle: 'Apoya Earth & Space Intelligence',
  description: 'El sitio es gratuito, sin anuncios y sin rastreo. Si te resulta útil, una pequeña propina ayuda a pagar el alojamiento y a que siga así.',
  title: 'Apoya el sitio',
  lede: 'Todo aquí es gratis, sin anuncios, sin cuentas y sin rastreo. Si te ha sido útil, puedes ayudar a que siga así.',
  body: [
    'Las propinas pagan el alojamiento, la base de datos y el tiempo necesario para que cada página siga funcionando cuando cambian las fuentes de datos.',
    'Las propinas son totalmente opcionales y no cambian nada en el sitio: todas las páginas siguen siendo gratuitas para todos.',
  ],
  button: 'Dejar una propina',
  gearHeading: 'Material recomendado',
  disclosure: 'Si compras a través de estos enlaces, el sitio puede ganar una pequeña comisión sin coste adicional para ti. No cambia lo que recomendamos.',
  glassesHeading: 'Dónde conseguir gafas de eclipse seguras',
  glasses:
    'Compra gafas y visores de eclipse solo a proveedores revisados por astrónomos, no lo primero que aparezca en anuncios o buscadores. La Sociedad Astronómica Americana mantiene una lista de proveedores cuyos productos cumplen la norma ISO 12312-2:',
  glassesLink: 'Lista de la AAS de visores y filtros solares seguros (en inglés)',
};

const pt: SupportMessages = {
  path: '/pt/apoiar',
  footer: 'Apoie o site',
  metaTitle: 'Apoie o Earth & Space Intelligence',
  description: 'O site é gratuito, sem anúncios e sem rastreamento. Se ele é útil para você, uma pequena gorjeta ajuda a pagar a hospedagem e mantê-lo assim.',
  title: 'Apoie o site',
  lede: 'Tudo aqui é gratuito, sem anúncios, sem contas e sem rastreamento. Se foi útil para você, você pode ajudar a mantê-lo assim.',
  body: [
    'As gorjetas pagam a hospedagem, o banco de dados e o tempo necessário para manter cada página funcionando quando as fontes de dados mudam.',
    'As gorjetas são totalmente opcionais e não mudam nada no site: todas as páginas continuam gratuitas para todos.',
  ],
  button: 'Deixar uma gorjeta',
  gearHeading: 'Equipamento recomendado',
  disclosure: 'Se você comprar por estes links, o site pode receber uma pequena comissão, sem custo extra para você. Isso não muda o que recomendamos.',
  glassesHeading: 'Onde conseguir óculos de eclipse seguros',
  glasses:
    'Compre óculos e visores de eclipse apenas de fornecedores verificados por astrônomos, não o que aparecer primeiro em anúncios ou buscadores. A Sociedade Astronômica Americana mantém uma lista de fornecedores cujos produtos atendem à norma ISO 12312-2:',
  glassesLink: 'Lista da AAS de visores e filtros solares seguros (em inglês)',
};

const de: SupportMessages = {
  path: '/de/unterstuetzen',
  footer: 'Die Website unterstützen',
  metaTitle: 'Earth & Space Intelligence unterstützen',
  description: 'Die Website ist kostenlos, ohne Werbung und ohne Tracking. Wenn sie Ihnen nützt, hilft ein kleines Trinkgeld, das Hosting zu bezahlen und das so zu halten.',
  title: 'Die Website unterstützen',
  lede: 'Alles hier ist kostenlos, ohne Werbung, ohne Konten und ohne Tracking. Wenn es Ihnen genützt hat, können Sie helfen, dass es so bleibt.',
  body: [
    'Trinkgelder bezahlen Hosting, Datenbank und die Zeit, die nötig ist, damit jede Seite weiter funktioniert, wenn sich Datenquellen ändern.',
    'Trinkgelder sind völlig freiwillig und ändern nichts an der Website: Alle Seiten bleiben für alle kostenlos.',
  ],
  button: 'Trinkgeld geben',
  gearHeading: 'Empfohlene Ausrüstung',
  disclosure: 'Wenn Sie über diese Links kaufen, erhält die Website eventuell eine kleine Provision, ohne Mehrkosten für Sie. An unseren Empfehlungen ändert das nichts.',
  glassesHeading: 'Wo es sichere Finsternisbrillen gibt',
  glasses:
    'Kaufen Sie Finsternisbrillen und Sonnenfilter nur bei Anbietern, die Astronomen geprüft haben, nicht das, was zuerst in Werbung oder Suchergebnissen erscheint. Die Amerikanische Astronomische Gesellschaft führt eine Liste von Anbietern, deren Produkte die Norm ISO 12312-2 erfüllen:',
  glassesLink: 'AAS-Liste sicherer Sonnenbetrachter und Filter (auf Englisch)',
};

const fr: SupportMessages = {
  path: '/fr/soutenir',
  footer: 'Soutenir le site',
  metaTitle: 'Soutenir Earth & Space Intelligence',
  description: 'Le site est gratuit, sans publicité ni pistage. S’il vous est utile, un petit pourboire aide à payer l’hébergement et à ce qu’il reste ainsi.',
  title: 'Soutenir le site',
  lede: 'Tout ici est gratuit, sans publicité, sans compte et sans pistage. S’il vous a été utile, vous pouvez aider à ce qu’il le reste.',
  body: [
    'Les pourboires paient l’hébergement, la base de données et le temps nécessaire pour que chaque page continue de fonctionner quand les sources de données changent.',
    'Les pourboires sont entièrement facultatifs et ne changent rien au site : toutes les pages restent gratuites pour tous.',
  ],
  button: 'Laisser un pourboire',
  gearHeading: 'Matériel recommandé',
  disclosure: 'Si vous achetez via ces liens, le site peut toucher une petite commission, sans surcoût pour vous. Cela ne change pas nos recommandations.',
  glassesHeading: 'Où trouver des lunettes d’éclipse sûres',
  glasses:
    'N’achetez des lunettes et visionneuses d’éclipse qu’auprès de fournisseurs vérifiés par des astronomes, pas ce qui apparaît en premier dans les publicités ou les résultats de recherche. La Société astronomique américaine tient une liste de fournisseurs dont les produits respectent la norme ISO 12312-2 :',
  glassesLink: 'Liste de l’AAS des visionneuses et filtres solaires sûrs (en anglais)',
};

export const SUPPORT_MESSAGES: Record<Locale, SupportMessages> = { en, es, pt, de, fr };
export const AAS_SOLAR_FILTERS_URL = 'https://eclipse.aas.org/resources/solar-filters';
