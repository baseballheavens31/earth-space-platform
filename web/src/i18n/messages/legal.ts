/**
 * Privacy, terms and about pages in every language. Paragraphs may contain links written [text](/path); bullet
 * lists are paragraphs starting with "• ". Keep every language in step with the English, which is the version
 * that applies (each translation says so). In docs/native-review.md: these need a native speaker and a lawyer.
 */
import type { Locale } from '../locales';

export interface LegalSection {
  id: string;
  title: string;
  paras: string[];
  /** Adds the "write to <mailbox>" line after the section, with this lead-in. */
  contact?: string;
}
export interface LegalPage {
  path: string;
  crumb: string;
  title: string;
  /** Search title and description (title at most 65 characters, description 70 to 165). */
  metaTitle: string;
  description: string;
  lede: string;
  sections: LegalSection[];
  /** Shown first in bold in the first section (terms: the warning). */
  strongFirst?: boolean;
}
export interface LegalMessages {
  home: string;
  updated: (date: string) => string;
  date: string;
  /** Translations only: which version applies. */
  translationNote: string;
  privacy: LegalPage;
  terms: LegalPage;
  about: LegalPage;
}

const en: LegalMessages = {
  home: 'Home',
  updated: (d) => `Last updated ${d}.`,
  date: '26 December 2026',
  translationNote: '',
  privacy: {
    path: '/privacy',
    crumb: 'Privacy',
    title: 'Privacy',
    metaTitle: 'Privacy',
    description: 'No accounts, ads or tracking. What the site does with your location, the settings kept on your device, and the alerts you can turn off.',
    lede: 'This site has no accounts, no ads and no tracking. Here is everything it does with information about you, and how to remove it.',
    sections: [
      {
        id: 'short',
        title: 'In short',
        paras: [
          '• We do not ask for your name or email, and there is nothing to sign up for.',
          '• We use no analytics, advertising or tracking cookies, and we do not sell or share personal information.',
          '• Your location is used to work out what a page shows. It is kept on your device, except when you turn on alerts.',
          '• If you turn on alerts, we keep the place you chose (rounded to about 1 km) until you turn them off.',
        ],
      },
      {
        id: 'location',
        title: 'Your location',
        paras: [
          'Many pages work for a place: sunrise times, the aurora chance, nearby earthquakes, the forecast. You can pick a city, type coordinates or let your browser share your location. Your browser asks you first, and you can say no and still use every page by choosing a city.',
          'The calculations (sunrise, Moon, planets, eclipses) run in your browser. For live data, your browser sends the coordinates to the data source to ask for that place: for example the US National Weather Service for a forecast, or USGS for nearby earthquakes. A few lookups (the aurora chance, nearby tide stations, air quality) go through this site’s own server, which answers them without storing the coordinates.',
        ],
      },
      {
        id: 'device',
        title: 'What stays on your device',
        paras: [
          'The site saves a few settings in your browser’s storage so they are there next time: your light or dark theme, places you saved, and your recent searches. They never leave your device. Clearing your browser’s site data removes them.',
        ],
      },
      {
        id: 'alerts',
        title: 'Alerts',
        paras: [
          '[Alerts](/alerts) are optional. If you turn them on, our server keeps: the place you chose, rounded to about 1 km, and its name; which alerts you picked; and the anonymous delivery address your browser creates for notifications. It also logs which alerts it sent, so it does not send the same one twice. There is no name, email or account attached.',
          'Notifications travel through your browser maker’s push service (for example Google, Mozilla or Apple), as all web notifications do. Turning alerts off on the alerts page deletes everything above from our server straight away. If your browser stops accepting notifications, we delete the subscription the next time a delivery fails.',
        ],
      },
      {
        id: 'others',
        title: 'Other services your browser talks to',
        paras: [
          'Live data comes straight from its publishers, mostly US government agencies such as USGS, NOAA, NASA and the National Weather Service, and maps come from OpenFreeMap. When a page loads their data, your browser connects to them, so they see your IP address like any website you visit, under their own privacy policies. The [sources page](/methodology) lists them.',
          'The site is hosted by Vercel and its database runs on Supabase. Like all web hosts, they keep short-lived server logs, which include IP addresses, for security and to keep the service running.',
          'Widgets you place on your own site load from this site and work the same way: they keep nothing about your visitors.',
        ],
      },
      {
        id: 'children',
        title: 'Children',
        paras: ['The site is for a general audience and does not knowingly collect personal information from anyone, including children.'],
      },
      {
        id: 'changes',
        title: 'Changes and questions',
        paras: ['If what the site collects ever changes, this page will change first, with a new date below.'],
        contact: 'Questions about privacy, or a request about your data: write to',
      },
    ],
  },
  terms: {
    path: '/terms',
    crumb: 'Terms of use',
    title: 'Terms of use',
    metaTitle: 'Terms of use',
    description: 'The site is free and informational, not an official warning service. What you can rely on it for, data credits and using the widgets.',
    lede: 'The site is free to use. These terms explain what you can rely on it for, and what you cannot.',
    strongFirst: true,
    sections: [
      {
        id: 'warnings',
        title: 'Not an official warning service',
        paras: [
          'This site is not a warning system. In an emergency, follow your local authorities and your national weather, geological and civil protection services.',
          'Pages summarise data published by agencies such as USGS, NOAA, NASA and the National Weather Service, and calculations made from it. Data can arrive late, change after it is published, or stop. Alerts can be delayed or not arrive. Never decide whether you are safe from this site alone.',
        ],
      },
      {
        id: 'accuracy',
        title: 'Accuracy',
        paras: [
          'We work to show the data correctly and to say how fresh it is and where it comes from. The site is still provided as it is, without any promise that it is complete, correct, available or fit for a particular purpose. To the extent the law allows, we are not liable for loss or harm from using it or relying on it.',
          'Eclipse pages give safety advice for watching the Sun. Follow it, and the instructions that come with any eclipse glasses or filter you use.',
        ],
      },
      {
        id: 'data',
        title: 'Data and credits',
        paras: [
          'The data belongs to its publishers and is used under their terms; each page credits its sources, and the [sources page](/methodology) lists them all. Map data is © OpenStreetMap contributors. The site’s own text, design and code are ours.',
        ],
      },
      {
        id: 'use',
        title: 'Using the site',
        paras: [
          'You may use the site and link to any page. You may place the [widgets](/widgets) on your own website for free, as long as you keep the credit link they carry. Please do not copy the site wholesale, present it as your own, or send automated traffic heavy enough to slow it down for others.',
        ],
      },
      {
        id: 'changes',
        title: 'Changes',
        paras: ['We may change these terms. The date below shows the latest version.'],
        contact: 'Questions or corrections: write to',
      },
    ],
  },
  about: {
    path: '/about',
    crumb: 'About',
    title: 'About this site',
    metaTitle: 'About this site',
    description: 'An independent, free site with live Earth and space data in plain language: what it covers, where the data comes from and how it is made.',
    lede: 'What is happening on Earth and in the sky right now, for the place you care about, explained in plain language.',
    sections: [
      {
        id: 'what',
        title: 'What it is',
        paras: [
          'The site brings together live data that is public but scattered across dozens of agency websites: earthquakes, storms and warnings, the aurora, the Moon and planets, eclipses, rivers, wildfires, air, ice and climate records. Each page answers a plain question, such as “will I see the aurora tonight?” or “how strong was that earthquake?”, and shows where the answer comes from and how fresh it is.',
          'It is free, with no accounts, no ads and no tracking.',
        ],
      },
      {
        id: 'independent',
        title: 'Independent',
        paras: [
          'The site is independent. It is not run by, or affiliated with, NASA, NOAA, USGS, the National Weather Service or any other agency, though it relies on their work and credits it on every page. It is not an official warning service: in an emergency, follow your local authorities.',
        ],
      },
      {
        id: 'how',
        title: 'How it is made',
        paras: [
          'Live data is read from the agencies that publish it. Sky events are calculated with astronomy-engine, an open-source astronomy library. Where a page shows a copy of data rather than the live feed, it says how old the copy is. The [sources and methodology](/methodology) page has the details, and [what is covered](/coverage) lists every page.',
          'Some pages are also in Spanish, Portuguese, German and French. Translated safety advice is checked by native speakers before those pages are listed in search engines.',
        ],
      },
      {
        id: 'contact',
        title: 'Corrections',
        paras: ['If something looks wrong, it may be the data or it may be us. Either way, we want to know.'],
        contact: 'Write to',
      },
    ],
  },
};

const es: LegalMessages = {
  home: 'Inicio',
  updated: (d) => `Última actualización: ${d}.`,
  date: '26 de diciembre de 2026',
  translationNote: 'Esta es una traducción. Si difiere de la [versión en inglés](EN), se aplica la versión en inglés.',
  privacy: {
    path: '/es/privacidad',
    crumb: 'Privacidad',
    title: 'Privacidad',
    metaTitle: 'Privacidad',
    description: 'Sin cuentas, sin anuncios y sin rastreo. Qué hace el sitio con tu ubicación, los ajustes guardados en tu dispositivo y las alertas que puedes desactivar.',
    lede: 'Este sitio no tiene cuentas, ni anuncios, ni rastreo. Aquí está todo lo que hace con la información sobre ti y cómo eliminarla.',
    sections: [
      {
        id: 'short',
        title: 'En resumen',
        paras: [
          '• No te pedimos nombre ni correo, y no hay nada en lo que registrarse.',
          '• No usamos analítica, publicidad ni cookies de rastreo, y no vendemos ni compartimos información personal.',
          '• Tu ubicación sirve para calcular lo que muestra una página. Se queda en tu dispositivo, salvo si activas las alertas.',
          '• Si activas las alertas, guardamos el lugar que elegiste (redondeado a 1 km aproximadamente) hasta que las desactives.',
        ],
      },
      {
        id: 'location',
        title: 'Tu ubicación',
        paras: [
          'Muchas páginas funcionan para un lugar: la hora del amanecer, la probabilidad de auroras, los terremotos cercanos, el pronóstico. Puedes elegir una ciudad, escribir coordenadas o dejar que el navegador comparta tu ubicación. El navegador te lo pregunta antes, y puedes decir que no y usar igualmente todas las páginas eligiendo una ciudad.',
          'Los cálculos (amanecer, Luna, planetas, eclipses) se hacen en tu navegador. Para los datos en directo, el navegador envía las coordenadas a la fuente de datos para pedir los de ese lugar: por ejemplo, al Servicio Meteorológico Nacional de EE. UU. para un pronóstico, o al USGS para los terremotos cercanos. Algunas consultas (la probabilidad de auroras, las estaciones de mareas cercanas, la calidad del aire) pasan por el servidor de este sitio, que las responde sin guardar las coordenadas.',
        ],
      },
      {
        id: 'device',
        title: 'Lo que se queda en tu dispositivo',
        paras: [
          'El sitio guarda algunos ajustes en el almacenamiento de tu navegador para que sigan ahí la próxima vez: el tema claro u oscuro, los lugares guardados y tus búsquedas recientes. Nunca salen de tu dispositivo. Al borrar los datos del sitio en el navegador, se eliminan.',
        ],
      },
      {
        id: 'alerts',
        title: 'Alertas',
        paras: [
          'Las [alertas](/alerts) son opcionales (página en inglés). Si las activas, nuestro servidor guarda: el lugar que elegiste, redondeado a 1 km aproximadamente, y su nombre; las alertas que elegiste; y la dirección de entrega anónima que tu navegador crea para las notificaciones. También registra qué alertas envió, para no enviar la misma dos veces. No hay nombre, correo ni cuenta asociados.',
          'Las notificaciones viajan por el servicio de notificaciones del fabricante de tu navegador (por ejemplo Google, Mozilla o Apple), como todas las notificaciones web. Al desactivar las alertas en la página de alertas, todo lo anterior se borra de nuestro servidor al instante. Si tu navegador deja de aceptar notificaciones, borramos la suscripción la próxima vez que falle un envío.',
        ],
      },
      {
        id: 'others',
        title: 'Otros servicios con los que habla tu navegador',
        paras: [
          'Los datos en directo vienen directamente de quienes los publican, sobre todo organismos públicos de EE. UU. como el USGS, la NOAA, la NASA y el Servicio Meteorológico Nacional, y los mapas vienen de OpenFreeMap. Cuando una página carga sus datos, tu navegador se conecta a ellos, así que ven tu dirección IP como cualquier sitio que visitas, según sus propias políticas de privacidad. La [página de fuentes](/methodology) (en inglés) los enumera.',
          'El sitio está alojado en Vercel y su base de datos funciona en Supabase. Como todos los servicios de alojamiento, guardan registros del servidor durante poco tiempo, con direcciones IP, por seguridad y para mantener el servicio funcionando.',
          'Los widgets que pongas en tu propio sitio se cargan desde este sitio y funcionan igual: no guardan nada sobre tus visitantes.',
        ],
      },
      {
        id: 'children',
        title: 'Menores',
        paras: ['El sitio es para todo el público y no recoge a sabiendas información personal de nadie, tampoco de menores.'],
      },
      {
        id: 'changes',
        title: 'Cambios y preguntas',
        paras: ['Si algún día cambia lo que recoge el sitio, esta página cambiará antes, con una nueva fecha abajo.'],
        contact: 'Para preguntas sobre privacidad o una solicitud sobre tus datos, escribe a',
      },
    ],
  },
  terms: {
    path: '/es/condiciones',
    crumb: 'Condiciones de uso',
    title: 'Condiciones de uso',
    metaTitle: 'Condiciones de uso',
    description: 'El sitio es gratuito e informativo, no un servicio oficial de alertas. Para qué puedes usarlo, los créditos de los datos y el uso de los widgets.',
    lede: 'El sitio es de uso gratuito. Estas condiciones explican para qué puedes confiar en él y para qué no.',
    strongFirst: true,
    sections: [
      {
        id: 'warnings',
        title: 'No es un servicio oficial de alertas',
        paras: [
          'Este sitio no es un sistema de alertas. En una emergencia, sigue a las autoridades locales y a los servicios nacionales de meteorología, geología y protección civil.',
          'Las páginas resumen datos publicados por organismos como el USGS, la NOAA, la NASA y el Servicio Meteorológico Nacional de EE. UU., y cálculos hechos a partir de ellos. Los datos pueden llegar tarde, cambiar después de publicarse o dejar de llegar. Las alertas pueden retrasarse o no llegar. Nunca decidas si estás a salvo solo con este sitio.',
        ],
      },
      {
        id: 'accuracy',
        title: 'Exactitud',
        paras: [
          'Procuramos mostrar los datos correctamente e indicar lo recientes que son y de dónde vienen. Aun así, el sitio se ofrece tal cual, sin garantía de que esté completo, sea correcto, esté disponible o sirva para un fin concreto. En la medida en que la ley lo permita, no somos responsables de pérdidas o daños por usarlo o confiar en él.',
          'Las páginas de eclipses dan consejos de seguridad para mirar el Sol. Síguelos, junto con las instrucciones de las gafas o filtros para eclipses que uses.',
        ],
      },
      {
        id: 'data',
        title: 'Datos y créditos',
        paras: [
          'Los datos pertenecen a quienes los publican y se usan según sus condiciones; cada página cita sus fuentes y la [página de fuentes](/methodology) (en inglés) las enumera todas. Datos de los mapas © colaboradores de OpenStreetMap. Los textos, el diseño y el código propios del sitio son nuestros.',
        ],
      },
      {
        id: 'use',
        title: 'Uso del sitio',
        paras: [
          'Puedes usar el sitio y enlazar a cualquier página. Puedes poner los [widgets](/widgets) en tu propio sitio web gratis, siempre que conserves el enlace de crédito que llevan. Por favor, no copies el sitio entero, no lo presentes como tuyo ni envíes tráfico automático tan intenso que lo ralentice para los demás.',
        ],
      },
      {
        id: 'changes',
        title: 'Cambios',
        paras: ['Podemos cambiar estas condiciones. La fecha de abajo indica la última versión.'],
        contact: 'Para preguntas o correcciones, escribe a',
      },
    ],
  },
  about: {
    path: '/es/acerca-de',
    crumb: 'Acerca de',
    title: 'Acerca de este sitio',
    metaTitle: 'Acerca de este sitio',
    description: 'Un sitio independiente y gratuito con datos en directo de la Tierra y el espacio en lenguaje claro: qué cubre, de dónde vienen los datos y cómo se hace.',
    lede: 'Lo que pasa ahora mismo en la Tierra y en el cielo, para el lugar que te importa, explicado con claridad.',
    sections: [
      {
        id: 'what',
        title: 'Qué es',
        paras: [
          'El sitio reúne datos en directo que son públicos pero están repartidos en decenas de sitios de organismos: terremotos, tormentas y avisos, auroras, la Luna y los planetas, eclipses, ríos, incendios, aire, hielo y registros del clima. Cada página responde a una pregunta sencilla, como «¿veré auroras esta noche?» o «¿qué fuerza tuvo ese terremoto?», e indica de dónde viene la respuesta y lo reciente que es.',
          'Es gratuito, sin cuentas, sin anuncios y sin rastreo.',
        ],
      },
      {
        id: 'independent',
        title: 'Independiente',
        paras: [
          'El sitio es independiente. No lo gestiona ni está vinculado a la NASA, la NOAA, el USGS, el Servicio Meteorológico Nacional de EE. UU. ni ningún otro organismo, aunque se basa en su trabajo y lo cita en cada página. No es un servicio oficial de alertas: en una emergencia, sigue a las autoridades locales.',
        ],
      },
      {
        id: 'how',
        title: 'Cómo se hace',
        paras: [
          'Los datos en directo se leen de los organismos que los publican. Los eventos del cielo se calculan con astronomy-engine, una biblioteca de astronomía de código abierto. Cuando una página muestra una copia de los datos y no la fuente en directo, indica su antigüedad. La [página de fuentes y metodología](/methodology) da los detalles y [lo que cubre el sitio](/coverage) enumera todas las páginas (ambas en inglés).',
          'Algunas páginas están también en español, portugués, alemán y francés. Los consejos de seguridad traducidos los revisan hablantes nativos antes de que esas páginas aparezcan en los buscadores.',
        ],
      },
      {
        id: 'contact',
        title: 'Correcciones',
        paras: ['Si algo parece estar mal, puede ser de los datos o nuestro. En cualquier caso, queremos saberlo.'],
        contact: 'Escribe a',
      },
    ],
  },
};

const pt: LegalMessages = {
  home: 'Início',
  updated: (d) => `Última atualização: ${d}.`,
  date: '26 de dezembro de 2026',
  translationNote: 'Esta é uma tradução. Se ela divergir da [versão em inglês](EN), vale a versão em inglês.',
  privacy: {
    path: '/pt/privacidade',
    crumb: 'Privacidade',
    title: 'Privacidade',
    metaTitle: 'Privacidade',
    description: 'Sem contas, sem anúncios e sem rastreamento. O que o site faz com a sua localização, as configurações guardadas no aparelho e os alertas que você desliga.',
    lede: 'Este site não tem contas, nem anúncios, nem rastreamento. Aqui está tudo o que ele faz com informações sobre você e como apagá-las.',
    sections: [
      {
        id: 'short',
        title: 'Em resumo',
        paras: [
          '• Não pedimos seu nome nem seu e-mail, e não há cadastro.',
          '• Não usamos análise de audiência, publicidade nem cookies de rastreamento, e não vendemos nem compartilhamos informações pessoais.',
          '• Sua localização serve para calcular o que uma página mostra. Ela fica no seu aparelho, exceto quando você ativa os alertas.',
          '• Se você ativar os alertas, guardamos o lugar escolhido (arredondado a cerca de 1 km) até você desativá-los.',
        ],
      },
      {
        id: 'location',
        title: 'Sua localização',
        paras: [
          'Muitas páginas funcionam para um lugar: o horário do nascer do sol, a chance de auroras, os terremotos próximos, a previsão do tempo. Você pode escolher uma cidade, digitar coordenadas ou deixar o navegador compartilhar sua localização. O navegador pergunta antes, e você pode recusar e continuar usando todas as páginas escolhendo uma cidade.',
          'Os cálculos (nascer do sol, Lua, planetas, eclipses) são feitos no seu navegador. Para dados ao vivo, o navegador envia as coordenadas à fonte de dados para pedir os daquele lugar: por exemplo, ao Serviço Meteorológico Nacional dos EUA para uma previsão, ou ao USGS para terremotos próximos. Algumas consultas (a chance de auroras, as estações de maré próximas, a qualidade do ar) passam pelo servidor deste site, que as responde sem guardar as coordenadas.',
        ],
      },
      {
        id: 'device',
        title: 'O que fica no seu aparelho',
        paras: [
          'O site guarda algumas configurações no armazenamento do navegador para que estejam lá na próxima vez: o tema claro ou escuro, os lugares salvos e suas buscas recentes. Elas nunca saem do seu aparelho. Apagar os dados do site no navegador as remove.',
        ],
      },
      {
        id: 'alerts',
        title: 'Alertas',
        paras: [
          'Os [alertas](/alerts) são opcionais (página em inglês). Se você os ativar, nosso servidor guarda: o lugar escolhido, arredondado a cerca de 1 km, e o nome dele; os alertas que você escolheu; e o endereço de entrega anônimo que o navegador cria para as notificações. Ele também registra quais alertas enviou, para não mandar o mesmo duas vezes. Não há nome, e-mail nem conta associados.',
          'As notificações passam pelo serviço de notificações do fabricante do seu navegador (por exemplo Google, Mozilla ou Apple), como todas as notificações da web. Desativar os alertas na página de alertas apaga tudo isso do nosso servidor na hora. Se o navegador deixar de aceitar notificações, apagamos a inscrição na próxima vez que um envio falhar.',
        ],
      },
      {
        id: 'others',
        title: 'Outros serviços com que o seu navegador se comunica',
        paras: [
          'Os dados ao vivo vêm direto de quem os publica, principalmente órgãos públicos dos EUA como USGS, NOAA, NASA e o Serviço Meteorológico Nacional, e os mapas vêm do OpenFreeMap. Quando uma página carrega esses dados, o navegador se conecta a eles, que então veem o seu endereço IP como qualquer site que você visita, de acordo com as políticas de privacidade deles. A [página de fontes](/methodology) (em inglês) lista todos.',
          'O site é hospedado pela Vercel e o banco de dados roda no Supabase. Como todos os serviços de hospedagem, eles mantêm por pouco tempo registros do servidor, com endereços IP, por segurança e para manter o serviço funcionando.',
          'Os widgets que você colocar no seu próprio site carregam a partir deste site e funcionam do mesmo jeito: não guardam nada sobre os seus visitantes.',
        ],
      },
      {
        id: 'children',
        title: 'Crianças',
        paras: ['O site é para o público em geral e não coleta intencionalmente informações pessoais de ninguém, inclusive de crianças.'],
      },
      {
        id: 'changes',
        title: 'Mudanças e dúvidas',
        paras: ['Se o que o site coleta mudar algum dia, esta página mudará antes, com uma nova data abaixo.'],
        contact: 'Dúvidas sobre privacidade ou um pedido sobre os seus dados: escreva para',
      },
    ],
  },
  terms: {
    path: '/pt/termos-de-uso',
    crumb: 'Termos de uso',
    title: 'Termos de uso',
    metaTitle: 'Termos de uso',
    description: 'O site é gratuito e informativo, não um serviço oficial de alertas. Para que você pode usá-lo, os créditos dos dados e o uso dos widgets.',
    lede: 'O site é de uso gratuito. Estes termos explicam para que você pode confiar nele e para que não pode.',
    strongFirst: true,
    sections: [
      {
        id: 'warnings',
        title: 'Não é um serviço oficial de alertas',
        paras: [
          'Este site não é um sistema de alertas. Em uma emergência, siga as autoridades locais e os serviços nacionais de meteorologia, geologia e defesa civil.',
          'As páginas resumem dados publicados por órgãos como USGS, NOAA, NASA e o Serviço Meteorológico Nacional dos EUA, e cálculos feitos a partir deles. Os dados podem chegar atrasados, mudar depois de publicados ou parar de chegar. Os alertas podem atrasar ou não chegar. Nunca decida se você está em segurança apenas com base neste site.',
        ],
      },
      {
        id: 'accuracy',
        title: 'Precisão',
        paras: [
          'Trabalhamos para mostrar os dados corretamente e dizer o quão recentes são e de onde vêm. Mesmo assim, o site é oferecido no estado em que se encontra, sem garantia de que esteja completo, correto, disponível ou adequado a um fim específico. Na medida em que a lei permitir, não nos responsabilizamos por perdas ou danos decorrentes do uso do site ou da confiança nele.',
          'As páginas de eclipses dão orientações de segurança para observar o Sol. Siga-as, junto com as instruções dos óculos ou filtros para eclipse que você usar.',
        ],
      },
      {
        id: 'data',
        title: 'Dados e créditos',
        paras: [
          'Os dados pertencem a quem os publica e são usados conforme os termos deles; cada página cita suas fontes, e a [página de fontes](/methodology) (em inglês) lista todas. Dados dos mapas © colaboradores do OpenStreetMap. Os textos, o design e o código próprios do site são nossos.',
        ],
      },
      {
        id: 'use',
        title: 'Uso do site',
        paras: [
          'Você pode usar o site e criar links para qualquer página. Você pode colocar os [widgets](/widgets) no seu próprio site de graça, desde que mantenha o link de crédito que eles trazem. Por favor, não copie o site inteiro, não o apresente como seu nem envie tráfego automático tão intenso que o deixe lento para os outros.',
        ],
      },
      {
        id: 'changes',
        title: 'Mudanças',
        paras: ['Podemos mudar estes termos. A data abaixo mostra a versão mais recente.'],
        contact: 'Dúvidas ou correções: escreva para',
      },
    ],
  },
  about: {
    path: '/pt/sobre',
    crumb: 'Sobre',
    title: 'Sobre este site',
    metaTitle: 'Sobre este site',
    description: 'Um site independente e gratuito com dados ao vivo da Terra e do espaço em linguagem simples: o que cobre, de onde vêm os dados e como é feito.',
    lede: 'O que está acontecendo agora na Terra e no céu, para o lugar que importa para você, explicado em linguagem simples.',
    sections: [
      {
        id: 'what',
        title: 'O que é',
        paras: [
          'O site reúne dados ao vivo que são públicos, mas estão espalhados por dezenas de sites de órgãos: terremotos, tempestades e avisos, auroras, a Lua e os planetas, eclipses, rios, queimadas, ar, gelo e registros do clima. Cada página responde a uma pergunta simples, como “vou ver auroras esta noite?” ou “qual foi a força daquele terremoto?”, e mostra de onde vem a resposta e o quão recente ela é.',
          'É gratuito, sem contas, sem anúncios e sem rastreamento.',
        ],
      },
      {
        id: 'independent',
        title: 'Independente',
        paras: [
          'O site é independente. Não é administrado pela NASA, NOAA, USGS, Serviço Meteorológico Nacional dos EUA nem por qualquer outro órgão, nem tem vínculo com eles, embora dependa do trabalho deles e o cite em todas as páginas. Não é um serviço oficial de alertas: em uma emergência, siga as autoridades locais.',
        ],
      },
      {
        id: 'how',
        title: 'Como é feito',
        paras: [
          'Os dados ao vivo são lidos dos órgãos que os publicam. Os eventos do céu são calculados com o astronomy-engine, uma biblioteca de astronomia de código aberto. Quando uma página mostra uma cópia dos dados em vez da fonte ao vivo, ela informa a idade da cópia. A [página de fontes e metodologia](/methodology) traz os detalhes, e [o que o site cobre](/coverage) lista todas as páginas (ambas em inglês).',
          'Algumas páginas estão também em espanhol, português, alemão e francês. As orientações de segurança traduzidas são revisadas por falantes nativos antes que essas páginas apareçam nos buscadores.',
        ],
      },
      {
        id: 'contact',
        title: 'Correções',
        paras: ['Se algo parecer errado, pode ser dos dados ou nosso. Em qualquer caso, queremos saber.'],
        contact: 'Escreva para',
      },
    ],
  },
};

const de: LegalMessages = {
  home: 'Startseite',
  updated: (d) => `Zuletzt aktualisiert: ${d}.`,
  date: '26. Dezember 2026',
  translationNote: 'Dies ist eine Übersetzung. Weicht sie von der [englischen Fassung](EN) ab, gilt die englische Fassung.',
  privacy: {
    path: '/de/datenschutz',
    crumb: 'Datenschutz',
    title: 'Datenschutz',
    metaTitle: 'Datenschutz',
    description: 'Keine Konten, keine Werbung, kein Tracking. Was die Website mit Ihrem Standort macht, welche Einstellungen auf dem Gerät bleiben und wie Sie Alarme abschalten.',
    lede: 'Diese Website hat keine Konten, keine Werbung und kein Tracking. Hier steht alles, was sie mit Informationen über Sie macht, und wie Sie sie löschen.',
    sections: [
      {
        id: 'short',
        title: 'Kurz gesagt',
        paras: [
          '• Wir fragen weder nach Ihrem Namen noch nach Ihrer E-Mail-Adresse, und es gibt nichts, wofür Sie sich anmelden müssten.',
          '• Wir verwenden keine Analyse-, Werbe- oder Tracking-Cookies und verkaufen oder teilen keine personenbezogenen Daten.',
          '• Ihr Standort dient dazu, den Inhalt einer Seite zu berechnen. Er bleibt auf Ihrem Gerät, außer wenn Sie Alarme einschalten.',
          '• Wenn Sie Alarme einschalten, speichern wir den gewählten Ort (auf etwa 1 km gerundet), bis Sie sie wieder ausschalten.',
        ],
      },
      {
        id: 'location',
        title: 'Ihr Standort',
        paras: [
          'Viele Seiten gelten für einen Ort: die Zeit des Sonnenaufgangs, die Polarlicht-Chance, Erdbeben in der Nähe, die Vorhersage. Sie können eine Stadt wählen, Koordinaten eingeben oder Ihren Browser den Standort teilen lassen. Der Browser fragt vorher, und Sie können ablehnen und trotzdem jede Seite nutzen, indem Sie eine Stadt wählen.',
          'Die Berechnungen (Sonnenaufgang, Mond, Planeten, Finsternisse) laufen in Ihrem Browser. Für Live-Daten schickt der Browser die Koordinaten an die jeweilige Datenquelle, um die Daten für diesen Ort abzufragen: zum Beispiel an den Nationalen Wetterdienst der USA für eine Vorhersage oder an den USGS für Erdbeben in der Nähe. Einige Abfragen (Polarlicht-Chance, Gezeitenstationen in der Nähe, Luftqualität) laufen über den Server dieser Website, der sie beantwortet, ohne die Koordinaten zu speichern.',
        ],
      },
      {
        id: 'device',
        title: 'Was auf Ihrem Gerät bleibt',
        paras: [
          'Die Website speichert einige Einstellungen im Speicher Ihres Browsers, damit sie beim nächsten Mal noch da sind: helles oder dunkles Design, gespeicherte Orte und Ihre letzten Suchen. Sie verlassen Ihr Gerät nie. Wenn Sie die Website-Daten im Browser löschen, sind sie weg.',
        ],
      },
      {
        id: 'alerts',
        title: 'Alarme',
        paras: [
          '[Alarme](/alerts) sind freiwillig (Seite auf Englisch). Wenn Sie sie einschalten, speichert unser Server: den gewählten Ort, auf etwa 1 km gerundet, und seinen Namen; welche Alarme Sie gewählt haben; und die anonyme Zustelladresse, die Ihr Browser für Benachrichtigungen erzeugt. Außerdem protokolliert er, welche Alarme er verschickt hat, damit derselbe nicht zweimal kommt. Es sind kein Name, keine E-Mail-Adresse und kein Konto damit verbunden.',
          'Benachrichtigungen laufen über den Push-Dienst Ihres Browserherstellers (zum Beispiel Google, Mozilla oder Apple), wie alle Web-Benachrichtigungen. Wenn Sie die Alarme auf der Alarmseite ausschalten, wird all das sofort von unserem Server gelöscht. Nimmt Ihr Browser keine Benachrichtigungen mehr an, löschen wir das Abonnement, sobald eine Zustellung fehlschlägt.',
        ],
      },
      {
        id: 'others',
        title: 'Andere Dienste, mit denen Ihr Browser spricht',
        paras: [
          'Live-Daten kommen direkt von ihren Herausgebern, vor allem US-Behörden wie USGS, NOAA, NASA und dem Nationalen Wetterdienst, und Karten von OpenFreeMap. Wenn eine Seite deren Daten lädt, verbindet sich Ihr Browser mit ihnen; sie sehen dann Ihre IP-Adresse wie jede Website, die Sie besuchen, nach ihren eigenen Datenschutzregeln. Die [Quellenseite](/methodology) (auf Englisch) nennt sie alle.',
          'Die Website wird von Vercel gehostet, ihre Datenbank läuft bei Supabase. Wie alle Hosting-Dienste speichern sie kurzzeitig Server-Protokolle mit IP-Adressen, aus Sicherheitsgründen und für den Betrieb.',
          'Widgets, die Sie auf Ihrer eigenen Website einbinden, laden von dieser Website und funktionieren genauso: Sie speichern nichts über Ihre Besucher.',
        ],
      },
      {
        id: 'children',
        title: 'Kinder',
        paras: ['Die Website richtet sich an alle und erhebt wissentlich keine personenbezogenen Daten, auch nicht von Kindern.'],
      },
      {
        id: 'changes',
        title: 'Änderungen und Fragen',
        paras: ['Sollte sich ändern, was die Website erhebt, ändert sich zuerst diese Seite, mit neuem Datum unten.'],
        contact: 'Fragen zum Datenschutz oder ein Anliegen zu Ihren Daten: schreiben Sie an',
      },
    ],
  },
  terms: {
    path: '/de/nutzungsbedingungen',
    crumb: 'Nutzungsbedingungen',
    title: 'Nutzungsbedingungen',
    metaTitle: 'Nutzungsbedingungen',
    description: 'Die Website ist kostenlos und informativ, kein offizieller Warndienst. Worauf Sie sich verlassen können, Datennachweise und die Nutzung der Widgets.',
    lede: 'Die Nutzung der Website ist kostenlos. Diese Bedingungen erklären, worauf Sie sich verlassen können und worauf nicht.',
    strongFirst: true,
    sections: [
      {
        id: 'warnings',
        title: 'Kein offizieller Warndienst',
        paras: [
          'Diese Website ist kein Warnsystem. Folgen Sie im Notfall den Behörden vor Ort und den nationalen Wetter-, Geologie- und Katastrophenschutzdiensten.',
          'Die Seiten fassen Daten von Behörden wie USGS, NOAA, NASA und dem Nationalen Wetterdienst der USA zusammen, dazu daraus abgeleitete Berechnungen. Daten können verspätet ankommen, nach der Veröffentlichung geändert werden oder ausbleiben. Alarme können sich verzögern oder nicht ankommen. Entscheiden Sie nie allein anhand dieser Website, ob Sie in Sicherheit sind.',
        ],
      },
      {
        id: 'accuracy',
        title: 'Genauigkeit',
        paras: [
          'Wir bemühen uns, die Daten richtig darzustellen und anzugeben, wie aktuell sie sind und woher sie stammen. Die Website wird dennoch so angeboten, wie sie ist, ohne Zusage, dass sie vollständig, richtig, verfügbar oder für einen bestimmten Zweck geeignet ist. Soweit gesetzlich zulässig, haften wir nicht für Verluste oder Schäden aus ihrer Nutzung oder dem Vertrauen auf sie.',
          'Die Finsternis-Seiten geben Sicherheitshinweise zur Beobachtung der Sonne. Befolgen Sie sie und die Anleitung Ihrer Finsternisbrille oder Ihres Filters.',
        ],
      },
      {
        id: 'data',
        title: 'Daten und Nachweise',
        paras: [
          'Die Daten gehören ihren Herausgebern und werden nach deren Bedingungen genutzt; jede Seite nennt ihre Quellen, und die [Quellenseite](/methodology) (auf Englisch) führt alle auf. Kartendaten © OpenStreetMap-Mitwirkende. Eigene Texte, Gestaltung und Code der Website gehören uns.',
        ],
      },
      {
        id: 'use',
        title: 'Nutzung der Website',
        paras: [
          'Sie dürfen die Website nutzen und auf jede Seite verlinken. Sie dürfen die [Widgets](/widgets) kostenlos auf Ihrer eigenen Website einbinden, solange der Quellenlink darin erhalten bleibt. Bitte kopieren Sie die Website nicht als Ganzes, geben Sie sie nicht als Ihre eigene aus und senden Sie keinen automatisierten Verkehr, der sie für andere verlangsamt.',
        ],
      },
      {
        id: 'changes',
        title: 'Änderungen',
        paras: ['Wir können diese Bedingungen ändern. Das Datum unten zeigt die neueste Fassung.'],
        contact: 'Fragen oder Korrekturen: schreiben Sie an',
      },
    ],
  },
  about: {
    path: '/de/ueber-uns',
    crumb: 'Über uns',
    title: 'Über diese Website',
    metaTitle: 'Über diese Website',
    description: 'Eine unabhängige, kostenlose Website mit Live-Daten zu Erde und Weltraum in klarer Sprache: was sie abdeckt, woher die Daten kommen und wie sie entsteht.',
    lede: 'Was gerade auf der Erde und am Himmel passiert, für den Ort, der Ihnen wichtig ist, in klarer Sprache erklärt.',
    sections: [
      {
        id: 'what',
        title: 'Was sie ist',
        paras: [
          'Die Website bündelt Live-Daten, die öffentlich sind, aber über Dutzende Behörden-Websites verstreut: Erdbeben, Stürme und Warnungen, Polarlicht, Mond und Planeten, Finsternisse, Flüsse, Waldbrände, Luft, Eis und Klimadaten. Jede Seite beantwortet eine einfache Frage, etwa „Sehe ich heute Nacht Polarlicht?“ oder „Wie stark war dieses Erdbeben?“, und zeigt, woher die Antwort stammt und wie aktuell sie ist.',
          'Sie ist kostenlos, ohne Konten, ohne Werbung und ohne Tracking.',
        ],
      },
      {
        id: 'independent',
        title: 'Unabhängig',
        paras: [
          'Die Website ist unabhängig. Sie wird nicht von NASA, NOAA, USGS, dem Nationalen Wetterdienst der USA oder einer anderen Behörde betrieben und ist nicht mit ihnen verbunden, stützt sich aber auf deren Arbeit und nennt sie auf jeder Seite. Sie ist kein offizieller Warndienst: Folgen Sie im Notfall den Behörden vor Ort.',
        ],
      },
      {
        id: 'how',
        title: 'Wie sie entsteht',
        paras: [
          'Live-Daten werden bei den Behörden abgerufen, die sie veröffentlichen. Himmelsereignisse werden mit astronomy-engine berechnet, einer quelloffenen Astronomie-Bibliothek. Zeigt eine Seite eine Kopie statt des Live-Datenstroms, steht dabei, wie alt die Kopie ist. Die [Seite zu Quellen und Methodik](/methodology) hat die Einzelheiten, und [was die Website abdeckt](/coverage) listet jede Seite auf (beide auf Englisch).',
          'Einige Seiten gibt es auch auf Spanisch, Portugiesisch, Deutsch und Französisch. Übersetzte Sicherheitshinweise werden von Muttersprachlern geprüft, bevor diese Seiten in Suchmaschinen erscheinen.',
        ],
      },
      {
        id: 'contact',
        title: 'Korrekturen',
        paras: ['Wenn etwas falsch aussieht, kann es an den Daten liegen oder an uns. In beiden Fällen möchten wir es wissen.'],
        contact: 'Schreiben Sie an',
      },
    ],
  },
};

const fr: LegalMessages = {
  home: 'Accueil',
  updated: (d) => `Dernière mise à jour : ${d}.`,
  date: '26 décembre 2026',
  translationNote: 'Ceci est une traduction. En cas de différence avec la [version anglaise](EN), c’est la version anglaise qui s’applique.',
  privacy: {
    path: '/fr/confidentialite',
    crumb: 'Confidentialité',
    title: 'Confidentialité',
    metaTitle: 'Confidentialité',
    description: 'Ni compte, ni publicité, ni pistage. Ce que le site fait de votre position, les réglages gardés sur votre appareil et les alertes que vous pouvez couper.',
    lede: 'Ce site n’a ni comptes, ni publicité, ni pistage. Voici tout ce qu’il fait des informations qui vous concernent, et comment les effacer.',
    sections: [
      {
        id: 'short',
        title: 'En bref',
        paras: [
          '• Nous ne demandons ni votre nom ni votre adresse e-mail, et il n’y a rien à quoi s’inscrire.',
          '• Nous n’utilisons ni mesure d’audience, ni publicité, ni cookies de pistage, et nous ne vendons ni ne partageons aucune donnée personnelle.',
          '• Votre position sert à calculer ce qu’une page affiche. Elle reste sur votre appareil, sauf si vous activez les alertes.',
          '• Si vous activez les alertes, nous gardons le lieu choisi (arrondi à environ 1 km) jusqu’à ce que vous les désactiviez.',
        ],
      },
      {
        id: 'location',
        title: 'Votre position',
        paras: [
          'Beaucoup de pages fonctionnent pour un lieu : l’heure du lever du soleil, la chance d’aurores, les séismes proches, la prévision. Vous pouvez choisir une ville, saisir des coordonnées ou laisser votre navigateur partager votre position. Le navigateur vous le demande d’abord, et vous pouvez refuser et utiliser quand même toutes les pages en choisissant une ville.',
          'Les calculs (lever du soleil, Lune, planètes, éclipses) se font dans votre navigateur. Pour les données en direct, le navigateur envoie les coordonnées à la source de données pour demander celles de ce lieu : par exemple au Service météorologique national des États-Unis pour une prévision, ou à l’USGS pour les séismes proches. Quelques requêtes (la chance d’aurores, les stations de marée proches, la qualité de l’air) passent par le serveur de ce site, qui y répond sans conserver les coordonnées.',
        ],
      },
      {
        id: 'device',
        title: 'Ce qui reste sur votre appareil',
        paras: [
          'Le site enregistre quelques réglages dans le stockage de votre navigateur pour les retrouver la fois suivante : thème clair ou sombre, lieux enregistrés et recherches récentes. Ils ne quittent jamais votre appareil. Effacer les données du site dans le navigateur les supprime.',
        ],
      },
      {
        id: 'alerts',
        title: 'Alertes',
        paras: [
          'Les [alertes](/alerts) sont facultatives (page en anglais). Si vous les activez, notre serveur conserve : le lieu choisi, arrondi à environ 1 km, et son nom ; les alertes choisies ; et l’adresse de livraison anonyme que votre navigateur crée pour les notifications. Il note aussi quelles alertes il a envoyées, pour ne pas envoyer deux fois la même. Aucun nom, e-mail ni compte n’y est associé.',
          'Les notifications passent par le service de notifications de l’éditeur de votre navigateur (par exemple Google, Mozilla ou Apple), comme toutes les notifications web. Désactiver les alertes sur la page des alertes efface immédiatement tout cela de notre serveur. Si votre navigateur n’accepte plus les notifications, nous supprimons l’abonnement au prochain échec d’envoi.',
        ],
      },
      {
        id: 'others',
        title: 'Autres services avec lesquels votre navigateur communique',
        paras: [
          'Les données en direct viennent directement de ceux qui les publient, surtout des organismes publics américains comme l’USGS, la NOAA, la NASA et le Service météorologique national, et les cartes viennent d’OpenFreeMap. Quand une page charge leurs données, votre navigateur s’y connecte : ils voient donc votre adresse IP comme tout site que vous visitez, selon leur propre politique de confidentialité. La [page des sources](/methodology) (en anglais) les énumère.',
          'Le site est hébergé par Vercel et sa base de données fonctionne chez Supabase. Comme tous les hébergeurs, ils gardent brièvement des journaux serveur, avec des adresses IP, pour la sécurité et le bon fonctionnement du service.',
          'Les widgets que vous placez sur votre propre site se chargent depuis ce site et fonctionnent de la même façon : ils ne conservent rien sur vos visiteurs.',
        ],
      },
      {
        id: 'children',
        title: 'Enfants',
        paras: ['Le site s’adresse à tous les publics et ne collecte sciemment aucune donnée personnelle de qui que ce soit, enfants compris.'],
      },
      {
        id: 'changes',
        title: 'Modifications et questions',
        paras: ['Si ce que le site collecte change un jour, cette page changera d’abord, avec une nouvelle date ci-dessous.'],
        contact: 'Pour une question sur la confidentialité ou une demande concernant vos données, écrivez à',
      },
    ],
  },
  terms: {
    path: '/fr/conditions-utilisation',
    crumb: 'Conditions d’utilisation',
    title: 'Conditions d’utilisation',
    metaTitle: 'Conditions d’utilisation',
    description: 'Le site est gratuit et informatif, ce n’est pas un service d’alerte officiel. Ce sur quoi vous pouvez compter, les crédits des données et les widgets.',
    lede: 'L’utilisation du site est gratuite. Ces conditions expliquent ce sur quoi vous pouvez compter, et ce sur quoi vous ne pouvez pas.',
    strongFirst: true,
    sections: [
      {
        id: 'warnings',
        title: 'Pas un service d’alerte officiel',
        paras: [
          'Ce site n’est pas un système d’alerte. En cas d’urgence, suivez les autorités locales et les services nationaux de météorologie, de géologie et de protection civile.',
          'Les pages résument des données publiées par des organismes comme l’USGS, la NOAA, la NASA et le Service météorologique national des États-Unis, et des calculs faits à partir d’elles. Les données peuvent arriver en retard, changer après leur publication ou s’interrompre. Les alertes peuvent être retardées ou ne pas arriver. Ne décidez jamais si vous êtes en sécurité à partir de ce seul site.',
        ],
      },
      {
        id: 'accuracy',
        title: 'Exactitude',
        paras: [
          'Nous veillons à afficher les données correctement et à indiquer leur fraîcheur et leur origine. Le site est néanmoins fourni tel quel, sans garantie qu’il soit complet, exact, disponible ou adapté à un usage particulier. Dans la mesure permise par la loi, nous ne sommes pas responsables des pertes ou dommages liés à son utilisation ou à la confiance qu’on lui accorde.',
          'Les pages d’éclipses donnent des conseils de sécurité pour observer le Soleil. Suivez-les, ainsi que les instructions des lunettes ou filtres d’éclipse que vous utilisez.',
        ],
      },
      {
        id: 'data',
        title: 'Données et crédits',
        paras: [
          'Les données appartiennent à ceux qui les publient et sont utilisées selon leurs conditions ; chaque page cite ses sources et la [page des sources](/methodology) (en anglais) les énumère toutes. Données cartographiques © contributeurs d’OpenStreetMap. Les textes, le design et le code propres au site nous appartiennent.',
        ],
      },
      {
        id: 'use',
        title: 'Utilisation du site',
        paras: [
          'Vous pouvez utiliser le site et créer un lien vers n’importe quelle page. Vous pouvez placer gratuitement les [widgets](/widgets) sur votre propre site, à condition de garder le lien de crédit qu’ils portent. Merci de ne pas copier le site en entier, de ne pas le présenter comme le vôtre et de ne pas envoyer de trafic automatisé au point de le ralentir pour les autres.',
        ],
      },
      {
        id: 'changes',
        title: 'Modifications',
        paras: ['Nous pouvons modifier ces conditions. La date ci-dessous indique la dernière version.'],
        contact: 'Questions ou corrections : écrivez à',
      },
    ],
  },
  about: {
    path: '/fr/a-propos',
    crumb: 'À propos',
    title: 'À propos de ce site',
    metaTitle: 'À propos de ce site',
    description: 'Un site indépendant et gratuit de données en direct sur la Terre et l’espace, en langage clair : ce qu’il couvre, d’où viennent les données et comment il est fait.',
    lede: 'Ce qui se passe en ce moment sur Terre et dans le ciel, pour le lieu qui vous intéresse, expliqué clairement.',
    sections: [
      {
        id: 'what',
        title: 'Ce que c’est',
        paras: [
          'Le site rassemble des données en direct, publiques mais dispersées sur des dizaines de sites d’organismes : séismes, tempêtes et alertes, aurores, la Lune et les planètes, éclipses, rivières, incendies, air, glace et relevés climatiques. Chaque page répond à une question simple, comme « verrai-je des aurores cette nuit ? » ou « quelle était la force de ce séisme ? », et indique d’où vient la réponse et à quel point elle est récente.',
          'Il est gratuit, sans compte, sans publicité et sans pistage.',
        ],
      },
      {
        id: 'independent',
        title: 'Indépendant',
        paras: [
          'Le site est indépendant. Il n’est ni géré par la NASA, la NOAA, l’USGS, le Service météorologique national des États-Unis ou un autre organisme, ni lié à eux, même s’il s’appuie sur leur travail et le cite sur chaque page. Ce n’est pas un service d’alerte officiel : en cas d’urgence, suivez les autorités locales.',
        ],
      },
      {
        id: 'how',
        title: 'Comment il est fait',
        paras: [
          'Les données en direct sont lues auprès des organismes qui les publient. Les événements du ciel sont calculés avec astronomy-engine, une bibliothèque d’astronomie libre. Quand une page affiche une copie des données plutôt que le flux en direct, elle indique l’âge de la copie. La [page des sources et de la méthode](/methodology) donne les détails, et [ce que couvre le site](/coverage) énumère toutes les pages (toutes deux en anglais).',
          'Certaines pages existent aussi en espagnol, en portugais, en allemand et en français. Les conseils de sécurité traduits sont relus par des locuteurs natifs avant que ces pages apparaissent dans les moteurs de recherche.',
        ],
      },
      {
        id: 'contact',
        title: 'Corrections',
        paras: ['Si quelque chose semble faux, cela peut venir des données ou de nous. Dans les deux cas, nous voulons le savoir.'],
        contact: 'Écrivez à',
      },
    ],
  },
};

export const LEGAL_MESSAGES: Record<Locale, LegalMessages> = { en, es, pt, de, fr };
export type LegalKind = 'privacy' | 'terms' | 'about';
