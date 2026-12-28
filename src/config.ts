export const SITIO = {
  nombre: 'Samuel Gómez',
  descripcion:
    'Desarrollador backend. APIs y sistemas en tiempo real con .NET y Spring Boot, apps para Mac y juegos web.',
  github: 'https://github.com/Sggz221',
  linkedin: 'https://www.linkedin.com/in/samuel-g%C3%B3mez-253974296/',
  // Si pones un correo aquí, aparece en el pie y en «Sobre mí».
  correo: '',
};

export const fecha = (d: Date) =>
  new Intl.DateTimeFormat('es-ES', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(d);

export const lista = (xs: string[]) =>
  new Intl.ListFormat('es', { type: 'conjunction' }).format(xs);
