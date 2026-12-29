import type { Idioma } from '../i18n';

interface Sobre {
  descripcion: string; entradilla: string; parrafos: string[];
  // `corto` es lo que escribe la matriz de puntos, en dos líneas.
  trayectoria: { titulo: string; etapas: { cuando: string; corto: [string, string]; que: string }[] };
  herramientas: { titulo: string; grupos: [string, string][] };
  web: { titulo: string; parrafos: string[]; codigo: string };
  contacto: { titulo: string; conCorreo: string; sinCorreo: string; correo: string; linkedin: string };
}

export const sobre: Record<Idioma, Sobre> = {
  es: {
    descripcion: 'Quién es Samuel Gómez, qué ha hecho y con qué trabaja.',
    entradilla: 'Soy programador en España. Me interesan la arquitectura, los patrones de diseño y el código que otra persona puede mantener.',
    parrafos: [
      'Trabajo en toda la aplicación: diseño la API, modelo los datos y hago la interfaz que los usa. Me interesa sobre todo que varias personas compartan el mismo estado sin que nada se desajuste. Es lo que hay debajo de TriviUp y de Howls in the Dark.',
      'Fuera del trabajo uso los proyectos propios para aprender lo que todavía no sé. Con Freesla estoy aprendiendo Swift, y parte de lo que aprendo me sirve también para Kotlin. El siguiente será un asistente para consultar documentación técnica con RAG, para practicar arquitectura con modelos de lenguaje.',
      'Programo a diario con agentes como Claude Code. Me ayudan a llegar más lejos, y por eso cuido lo que los rodea: reglas del proyecto escritas, tests y decisiones documentadas.',
    ],
    trayectoria: { titulo: 'Trayectoria', etapas: [
      { cuando: 'Durante el grado', corto: ['Seis', 'meses'], que: 'Seis meses de prácticas en consultoras. Las últimas fueron en BBVA, en un proyecto de inteligencia artificial.' },
      { cuando: 'Junio de 2026', corto: ['Junio', '2026'], que: 'Termino el grado superior en Desarrollo de Aplicaciones Web en el IES Luis Vives. El proyecto final es TriviUp.' },
      { cuando: 'Julio de 2026', corto: ['Julio', '2026'], que: 'Empiezo a trabajar como programador.' },
      { cuando: 'Noviembre de 2026', corto: ['Nov.', '2026'], que: 'Empiezo Freesla, mi primera app para Mac y mi primer proyecto en Swift.' },
    ] },
    herramientas: { titulo: 'Con qué trabajo', grupos: [
      ['Backend', 'C#, .NET, Java, Kotlin y Spring Boot'], ['Frontend', 'TypeScript, JavaScript, Angular, React, Blazor, Bootstrap y Astro'],
      ['Datos', 'PostgreSQL, MySQL, MariaDB, MongoDB y Redis'], ['APIs y tiempo real', 'REST, GraphQL, WebSocket, SignalR y Socket.IO'],
      ['Apps', 'Swift, SwiftUI, Kotlin y JavaFX'], ['Despliegue', 'Docker, Nginx, Git, GitHub Actions y Railway'],
    ] },
    web: { titulo: 'Cómo está hecha esta web', parrafos: [
      'Es un sitio estático hecho con Astro y TypeScript, con CSS propio y sin framework de interfaz. Los textos son archivos Markdown y de TypeScript, en español y en inglés.',
      'El mar de puntos del fondo y la lente del carrusel están en WebGL. La asistente, el donut y el retrato se dibujan con Canvas 2D. Los muelles y las animaciones de desplazamiento usan Motion.',
      'Los clics y los roces se generan al momento con Web Audio. La voz de la asistente es de ElevenLabs.',
      'La he hecho con la ayuda de Claude Code. Cada cambio que subo al repositorio se compila y se publica solo, con GitHub Actions y GitHub Pages.',
    ], codigo: 'Ver el código' },
    contacto: { titulo: 'Contacto', conCorreo: 'Puedes escribirme por correo o por LinkedIn.', sinCorreo: 'La forma más directa de escribirme es LinkedIn.', correo: 'Enviar un correo', linkedin: 'Escribirme en LinkedIn' },
  },
  en: {
    descripcion: 'Who Samuel Gómez is, what he has done and what he works with.',
    entradilla: 'I am a programmer based in Spain. I care about architecture, design patterns and code that someone else can maintain.',
    parrafos: [
      'I work across the whole application: I design the API, model the data and build the interface that uses them. What interests me most is getting several people to share the same state without anything drifting apart. That is what sits under TriviUp and Howls in the Dark.',
      'Outside work I use my own projects to learn what I do not know yet. With Freesla I am learning Swift, and part of what I learn carries over to Kotlin. Next will be an assistant for querying technical documentation with RAG, to practise architecture with language models.',
      'I code every day with agents like Claude Code. They help me go further, which is why I look after what surrounds them: written project rules, tests and documented decisions.',
    ],
    trayectoria: { titulo: 'My path', etapas: [
      { cuando: 'During my degree', corto: ['Six', 'months'], que: 'Six months of internships at consultancies. The last one was at BBVA, on an artificial intelligence project.' },
      { cuando: 'June 2026', corto: ['June', '2026'], que: 'I finish my higher vocational degree in Web Application Development at IES Luis Vives. The final project is TriviUp.' },
      { cuando: 'July 2026', corto: ['July', '2026'], que: 'I start working as a programmer.' },
      { cuando: 'November 2026', corto: ['Nov.', '2026'], que: 'I start Freesla, my first Mac app and my first project in Swift.' },
    ] },
    herramientas: { titulo: 'What I work with', grupos: [
      ['Backend', 'C#, .NET, Java, Kotlin and Spring Boot'], ['Frontend', 'TypeScript, JavaScript, Angular, React, Blazor, Bootstrap and Astro'],
      ['Data', 'PostgreSQL, MySQL, MariaDB, MongoDB and Redis'], ['APIs and real time', 'REST, GraphQL, WebSocket, SignalR and Socket.IO'],
      ['Apps', 'Swift, SwiftUI, Kotlin and JavaFX'], ['Deployment', 'Docker, Nginx, Git, GitHub Actions and Railway'],
    ] },
    web: { titulo: 'How this site is made', parrafos: [
      'It is a static site built with Astro and TypeScript, with its own CSS and no UI framework. The texts are Markdown and TypeScript files, in Spanish and in English.',
      'The sea of dots in the background and the carousel lens run on WebGL. The assistant, the donut and the portrait are drawn with Canvas 2D. Springs and scroll animations use Motion.',
      'Clicks and hovers are synthesised on the spot with Web Audio. The assistant\'s voice comes from ElevenLabs.',
      'I made it with help from Claude Code. Every change I push to the repository is built and published automatically, with GitHub Actions and GitHub Pages.',
    ], codigo: 'See the code' },
    contacto: { titulo: 'Contact', conCorreo: 'You can reach me by email or on LinkedIn.', sinCorreo: 'The quickest way to reach me is LinkedIn.', correo: 'Send an email', linkedin: 'Message me on LinkedIn' },
  },
};
