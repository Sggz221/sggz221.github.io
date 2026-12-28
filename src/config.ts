import type { Idioma } from './i18n';

export const SITIO = {
  nombre: 'Samuel Gómez',
  github: 'https://github.com/Sggz221',
  repositorio: 'https://github.com/Sggz221/sggz221.github.io',
  linkedin: 'https://www.linkedin.com/in/samuel-g%C3%B3mez-253974296/',
  // Si pones un correo aquí, aparece en el pie y en «Sobre mí».
  correo: '',
};

export const fecha = (d: Date, idioma: Idioma = 'es') =>
  new Intl.DateTimeFormat(idioma === 'es' ? 'es-ES' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(d);
