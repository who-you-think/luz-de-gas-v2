export const locales = ['es', 'ca', 'en'] as const;
export type Locale = typeof locales[number];

export const defaultLocale: Locale = 'es';

const dict = {
  es: {
    nav: {
      agenda:    'Agenda',
      venues:    'Locales',
      heritage:  'Historia',
      tickets:   'Entradas',
    },
    home: {
      ribbon:    [
        { label: 'PRÓXIMAMENTE', text: 'OLIMPO — 22 Mayo, 00:00–06:00', href: '/es/agenda/2026-05-22-olimpo' },
        { label: 'ESTA SEMANA',  text: 'MIMUS — 21 Mayo, 23:59', href: '/es/agenda/2026-05-21-mimus' },
        { label: 'SALA B',       text: 'TARDET CLOSING TEMPORADA — 23 Mayo, 18:00', href: '/es/agenda/' },
      ],
      hero: {
        tagline:   'Desde 1995',
        headline:  'La escena\nes aquí.',
        sub:       'Música en vivo, club y teatro en el corazón de Barcelona.',
        cta:       'Ver Agenda',
        cta2:      'Nuestros Locales',
      },
      upcoming:  'Próximas Fechas',
      venues:    'Locales',
      heritage:  'Historia',
    },
    footer: {
      tagline:   'Barcelona, desde 1995.',
      venue:     'C/ Muntaner 246, 08021 Barcelona',
      cols: {
        program:  'Programación',
        venue:    'El Espacio',
        info:     'Información',
        social:   'Redes',
      },
      links: {
        agenda:   'Agenda',
        calendar: 'Calendario',
        press:    'Prensa',
        access:   'Cómo llegar',
        contact:  'Contacto',
        heritage: 'Historia',
        faq:      'Preguntas',
      },
      copy: '© 2026 Luz de Gas. Todos los derechos reservados.',
    },
  },
  ca: {
    nav: {
      agenda:    'Agenda',
      venues:    'Locals',
      heritage:  'Història',
      tickets:   'Entrades',
    },
    home: {
      ribbon: [
        { label: 'PRÒXIMAMENT', text: 'OLIMPO — 22 Maig, 00:00–06:00', href: '/ca/agenda/' },
        { label: 'AQUESTA SETMANA', text: 'MIMUS — 21 Maig, 23:59', href: '/ca/agenda/' },
        { label: 'SALA B', text: 'TARDET CLOSING TEMPORADA — 23 Maig, 18:00', href: '/ca/agenda/' },
      ],
      hero: {
        tagline:   'Des de 1995',
        headline:  'L\'escena\nés aquí.',
        sub:       'Música en directe, club i teatre al cor de Barcelona.',
        cta:       'Veure Agenda',
        cta2:      'Els Nostres Locals',
      },
      upcoming:  'Properes Dates',
      venues:    'Locals',
      heritage:  'Història',
    },
    footer: {
      tagline:   'Barcelona, des de 1995.',
      venue:     'C/ Muntaner 246, 08021 Barcelona',
      cols: {
        program:  'Programació',
        venue:    'L\'Espai',
        info:     'Informació',
        social:   'Xarxes',
      },
      links: {
        agenda:   'Agenda',
        calendar: 'Calendari',
        press:    'Premsa',
        access:   'Com arribar',
        contact:  'Contacte',
        heritage: 'Història',
        faq:      'Preguntes',
      },
      copy: '© 2026 Luz de Gas. Tots els drets reservats.',
    },
  },
  en: {
    nav: {
      agenda:    'Agenda',
      venues:    'Venues',
      heritage:  'Heritage',
      tickets:   'Tickets',
    },
    home: {
      ribbon: [
        { label: 'COMING SOON', text: 'OLIMPO — May 22, 00:00–06:00', href: '/en/agenda/' },
        { label: 'THIS WEEK',   text: 'MIMUS — May 21, 23:59', href: '/en/agenda/' },
        { label: 'SALA B',      text: 'TARDET CLOSING SEASON — May 23, 18:00', href: '/en/agenda/' },
      ],
      hero: {
        tagline:   'Since 1995',
        headline:  'The stage\nis here.',
        sub:       'Live music, club and theatre in the heart of Barcelona.',
        cta:       'View Agenda',
        cta2:      'Our Venues',
      },
      upcoming:  'Upcoming Shows',
      venues:    'Venues',
      heritage:  'Heritage',
    },
    footer: {
      tagline:   'Barcelona, since 1995.',
      venue:     'C/ Muntaner 246, 08021 Barcelona',
      cols: {
        program:  'Programme',
        venue:    'The Space',
        info:     'Information',
        social:   'Social',
      },
      links: {
        agenda:   'Agenda',
        calendar: 'Calendar',
        press:    'Press',
        access:   'Getting Here',
        contact:  'Contact',
        heritage: 'Heritage',
        faq:      'FAQ',
      },
      copy: '© 2026 Luz de Gas. All rights reserved.',
    },
  },
} as const;

export type Dict = typeof dict['es'];

export function getDictionary(locale: Locale): Dict {
  return dict[locale] ?? dict[defaultLocale];
}

export function getLocaleFromPath(pathname: string): Locale {
  const seg = pathname.split('/')[1] as Locale;
  return locales.includes(seg) ? seg : defaultLocale;
}

export function getAlternatePaths(currentPath: string, currentLocale: Locale) {
  return locales
    .filter((l) => l !== currentLocale)
    .map((l) => ({
      locale: l,
      href: currentPath.replace(`/${currentLocale}/`, `/${l}/`),
    }));
}
