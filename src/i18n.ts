export type Idioma = 'es' | 'en';
export const IDIOMAS: Idioma[] = ['es', 'en'];

const RUTAS = {
  inicio: { es: '/', en: '/en/' },
  proyectos: { es: '/proyectos/', en: '/en/projects/' },
  blog: { es: '/blog/', en: '/en/blog/' },
  sobre: { es: '/sobre-mi/', en: '/en/about/' },
} as const;
export type Pagina = keyof typeof RUTAS;
export const ruta = (idioma: Idioma, pagina: Pagina, id = '') => RUTAS[pagina][idioma] + (id && `${id}/`);
export const rss = { es: '/rss.xml', en: '/en/rss.xml' };

export const TEXTOS = {
  es: {
    descripcion: 'Desarrollador full-stack. APIs, sistemas en tiempo real e interfaces web con .NET, Spring Boot y Angular, y apps para Mac.',
    oficio: 'desarrollador full-stack',
    saltar: 'Saltar al contenido',
    menu: { inicio: 'Inicio', proyectos: 'Proyectos', blog: 'Blog', sobre: 'Sobre mí' },
    indice: { nombre: 'Índice', abrir: 'Abrir el índice', cerrar: 'Cerrar el índice', proyecto: 'Proyecto', contacto: 'Contacto' },
    sonidoSi: 'Activar sonido',
    sonidoNo: 'Silenciar',
    otroIdioma: 'English',
    borrador: 'borrador',
    correo: 'Correo',
    hecha: 'Cómo está hecha',
    inicio: {
      titular: 'Samuel Gómez, desarrollador full-stack',
      entradilla: 'Hago APIs, sistemas en tiempo real e interfaces web. En mi tiempo libre, apps para Mac y juegos.',
      ver: 'Ver proyectos',
      todos: 'Todos los proyectos',
      todas: 'Todas las entradas',
    },
    carrusel: { nombre: 'Proyectos destacados', anterior: 'Proyecto anterior', siguiente: 'Proyecto siguiente', abrir: 'Abrir proyecto' },
    proyectos: {
      descripcion: 'Proyectos de Samuel Gómez: qué son, qué decisiones tomé y dónde verlos.',
      entradilla: 'Qué es cada uno, qué problema tuve que resolver y por qué lo resolví así.',
      visitar: 'Visitar la web', siguiente: 'Siguiente proyecto', estado: 'Estado', enCurso: 'En desarrollo', cuando: 'Cuándo', papel: 'Mi papel', stack: 'Tecnologías',
    },
    blog: {
      descripcion: 'Notas de Samuel Gómez sobre lo que construye y lo que aprende.',
      entradilla: 'Notas sobre lo que construyo, lo que se rompe y lo que aprendo al arreglarlo.',
      volver: 'Volver al blog', rss: 'Blog de Samuel Gómez',
    },
    error: { titulo: 'Esta página no existe', texto: 'Puede que la dirección esté mal escrita o que haya movido el contenido.', inicio: 'Ir al inicio' },
    terminal: {
      nombre: 'Terminal de inicio', titulo: 'portfolio, zsh', entrada: 'Escribe un comando o pulsa Enter',
      datos: { oficio: 'Oficio', backend: 'Backend', proyectos: 'Proyectos', proceso: 'Proceso' },
      consejo: 'Se disfruta mejor con sonido.', elegir: 'Idioma de la página',
      stack: 'Astro, TypeScript, WebGL, Canvas 2D, Web Audio, Motion\nVoz: ElevenLabs. Publicada con GitHub Actions y GitHub Pages.',
      oficio: 'desarrollador full-stack',
      empezar: 'Empezar', confirmar: 'Confirmar', tecla: 'Enter', saltar: 'Ir directamente a la web',
      idioma: 'Idioma', sonido: 'Sonido', si: 'con voz', no: 'en silencio',
      cargas: ['Leyendo los proyectos', 'Colocando los puntos', 'Horneando el donut'],
      ayuda: 'Puedes usar: npm run portfolio, whoami, ls proyectos, stack, clear y exit.', desconocido: 'zsh: comando no encontrado:', ronca: 'donut.c   3,14 % CPU   girando',
    },
    presentacion: {
      nombre: 'Presentación', siguiente: 'Siguiente', saltar: 'Saltar', toque: 'Dar un toque a la asistente',
      proyectos: 'Sus proyectos', sobre: 'Quién es Samuel', blog: 'Su blog', visita: 'Enséñamelo todo',
    },
    asistente: {
      nombre: 'Asistente de la página', abrir: 'Preguntar a la asistente', cerrar: 'Cerrar', pregunta: '¿Qué quieres saber?', visita: 'Enséñamelo todo', pausar: 'Pausar la visita', seguir: 'Seguir la visita',
      quien: '¿Quién es Samuel?', como: '¿Cómo está hecha esta web?', proyectos: 'Enséñame sus proyectos', contacto: '¿Cómo hablo con él?', dormir: 'Descansa un rato', repetir: 'Repite la presentación',
    },
  },
  en: {
    descripcion: 'Full-stack developer. APIs, real-time systems and web interfaces with .NET, Spring Boot and Angular, and Mac apps.',
    oficio: 'full-stack developer',
    saltar: 'Skip to content',
    menu: { inicio: 'Home', proyectos: 'Projects', blog: 'Blog', sobre: 'About me' },
    indice: { nombre: 'Index', abrir: 'Open the index', cerrar: 'Close the index', proyecto: 'Project', contacto: 'Contact' },
    sonidoSi: 'Turn sound on',
    sonidoNo: 'Mute',
    otroIdioma: 'Español',
    borrador: 'draft',
    correo: 'Email',
    hecha: 'How it is made',
    inicio: {
      titular: 'Samuel Gómez, full-stack developer',
      entradilla: 'I build APIs, real-time systems and web interfaces. In my spare time, Mac apps and games.',
      ver: 'See projects',
      todos: 'All projects',
      todas: 'All posts',
    },
    carrusel: { nombre: 'Featured projects', anterior: 'Previous project', siguiente: 'Next project', abrir: 'Open project' },
    proyectos: {
      descripcion: 'Projects by Samuel Gómez: what they are, the decisions behind them and where to see them.',
      entradilla: 'What each one is, the problem I had to solve and why I solved it that way.',
      visitar: 'Visit the site', siguiente: 'Next project', estado: 'Status', enCurso: 'In progress', cuando: 'When', papel: 'My role', stack: 'Built with',
    },
    blog: {
      descripcion: 'Notes by Samuel Gómez on what he builds and what he learns.',
      entradilla: 'Notes on what I build, what breaks and what I learn from fixing it.',
      volver: 'Back to the blog', rss: "Samuel Gómez's blog",
    },
    error: { titulo: 'This page does not exist', texto: 'The address may be mistyped, or I may have moved the content.', inicio: 'Go home' },
    terminal: {
      nombre: 'Start terminal', titulo: 'portfolio, zsh', entrada: 'Type a command or press Enter',
      datos: { oficio: 'Role', backend: 'Backend', proyectos: 'Projects', proceso: 'Process' },
      consejo: 'Best enjoyed with sound.', elegir: 'Page language',
      stack: 'Astro, TypeScript, WebGL, Canvas 2D, Web Audio, Motion\nVoice: ElevenLabs. Published with GitHub Actions and GitHub Pages.',
      oficio: 'full-stack developer',
      empezar: 'Start', confirmar: 'Confirm', tecla: 'Enter', saltar: 'Go straight to the site',
      idioma: 'Language', sonido: 'Sound', si: 'with voice', no: 'silent',
      cargas: ['Reading the projects', 'Placing the dots', 'Baking the donut'],
      ayuda: 'You can use: npm run portfolio, whoami, ls projects, stack, clear and exit.', desconocido: 'zsh: command not found:', ronca: 'donut.c   3.14 % CPU   spinning',
    },
    presentacion: {
      nombre: 'Introduction', siguiente: 'Next', saltar: 'Skip', toque: 'Give the assistant a poke',
      proyectos: 'His projects', sobre: 'Who Samuel is', blog: 'His blog', visita: 'Show me everything',
    },
    asistente: {
      nombre: 'Page assistant', abrir: 'Ask the assistant', cerrar: 'Close', pregunta: 'What would you like to know?', visita: 'Show me everything', pausar: 'Pause the tour', seguir: 'Resume the tour',
      quien: 'Who is Samuel?', como: 'How was this site made?', proyectos: 'Show me his projects', contacto: 'How do I reach him?', dormir: 'Take a break', repetir: 'Play the introduction again',
    },
  },
} as const;
export const t = (idioma: Idioma) => TEXTOS[idioma];
