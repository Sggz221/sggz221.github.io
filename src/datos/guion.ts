// Lo que dice el asistente y en qué segundo de /voz/{idioma}.mp3 está cada frase.
// Las que llevan `pista` están en otro archivo: /voz/intro-{idioma}.mp3, /voz/extra-{idioma}.mp3, /voz/ideas-{idioma}.mp3 o /voz/visita-{idioma}.mp3.
// En español, «Samuel» se graba escrito «Samuél» para que el acento caiga al final.
// Si cambias un texto, hay que volver a grabar esa pista: mientras tanto se verá solo el subtítulo.
import type { Idioma } from '../i18n';

type Frase = { texto: string; tramo: readonly [number, number]; pista?: string };
export const GUION = {
  es: {
    saludo: { texto: '¡Hola! Hace un segundo era un donut. Ahora soy el asistente de esta página.', tramo: [0, 5.7], pista: 'intro-' },
    creador: { texto: 'Samuel me ha creado con la ayuda de Claude Code. A mí, y a todo lo que vas a ver.', tramo: [6.95, 11.99], pista: 'intro-' },
    puntos: { texto: 'Soy solo un puñado de puntos, como el fondo. Anda, dame un toque.', tramo: [13.12, 17.42], pista: 'intro-' },
    cosquillas: { texto: '¡Eh, que hace cosquillas!', tramo: [18.03, 20.5], pista: 'intro-' },
    destino: { texto: 'Bueno, ¿por dónde quieres empezar?', tramo: [21.42, 23.42], pista: 'intro-' },
    contigo: { texto: 'Perfecto. Voy contigo.', tramo: [24.44, 26.4], pista: 'intro-' },
    'shorts-studio': { texto: 'Shorts Studio es lo último de Samuel, y sigue en obras. Es una app de Mac que lleva un vídeo en 3D del guion al render.', tramo: [0, 7.39], pista: 'extra-' },
    web: { texto: 'Samuel ha hecho esta web con Astro y TypeScript, con la ayuda de Claude Code. El mar de puntos y la lente son WebGL, y mi voz es de ElevenLabs.', tramo: [8.63, 18.1], pista: 'extra-' },
    hola: { texto: 'Hola. Soy el asistente de esta página. Te acompaño mientras conoces a Samuel, su autor.', tramo: [0, 5.54] },
    proyectos: { texto: 'Estos son los proyectos de Samuel. Haz clic en el que te interese y te lo cuento.', tramo: [7.08, 11.51] },
    freesla: { texto: 'Freesla convierte el notch del MacBook en una isla dinámica. Es lo primero que Samuel ha hecho en Swift.', tramo: [12.98, 18.96] },
    triviup: { texto: 'TriviUp son concursos de trivia en tiempo real. Fue su proyecto final de grado, junto a Carlos Cortés.', tramo: [20.39, 26.38] },
    'howls-in-the-dark': { texto: 'En Howls in the Dark, el servidor hace de narrador. Así nadie puede mirar las cartas de los demás.', tramo: [27.73, 33.56] },
    dawazon: { texto: 'Dawazon es una tienda online que Samuel hizo en equipo durante el grado.', tramo: [34.88, 38.86] },
    blog: { texto: 'En el blog, Samuel cuenta qué se rompió y cómo lo arregló.', tramo: [40.2, 43.74] },
    trayectoria: { texto: 'Aquí está su trayectoria. Baja despacio: las fechas se escriben solas.', tramo: [44.93, 49.9] },
    claude: { texto: 'Samuel ha creado esta web con la ayuda de Claude Code. A mí también.', tramo: [51.33, 55.95] },
    contacto: { texto: '¿Quieres hablar con él? Aquí tienes cómo escribirle.', tramo: [5.56, 8.5], pista: 'visita-' },
    visita: { texto: 'Te lo enseño yo. Si quieres ir a tu aire, toca cualquier cosa y me aparto.', tramo: [0, 4.5], pista: 'visita-' },
    quien: { texto: 'Samuel es desarrollador full-stack. Trabaja con .NET, Spring Boot y Angular, y en su tiempo libre hace apps para Mac y juegos web.', tramo: [0, 8.95], pista: 'ideas-' },
    perdido: { texto: 'Por aquí no hay nada. Volvamos al inicio.', tramo: [71.47, 73.98] },
    idioma: { texto: 'Perfecto, seguimos en español.', tramo: [75.33, 77.5] },
  },
  en: {
    saludo: { texto: "Hi! A second ago I was a donut. Now I'm this page's assistant.", tramo: [0, 5.12], pista: 'intro-' },
    creador: { texto: "Samuel made me with help from Claude Code. Me, and everything you're about to see.", tramo: [6.28, 11.05], pista: 'intro-' },
    puntos: { texto: "I'm just a handful of dots, like the background. Go on, give me a poke.", tramo: [12.08, 16.21], pista: 'intro-' },
    cosquillas: { texto: 'Hey, that tickles!', tramo: [17.12, 19.26], pista: 'intro-' },
    destino: { texto: 'So, where do you want to start?', tramo: [20.29, 22.0], pista: 'intro-' },
    contigo: { texto: "Perfect. I'll come with you.", tramo: [23.15, 24.98], pista: 'intro-' },
    'shorts-studio': { texto: "Shorts Studio is Samuel's latest project, and it's still in progress. It's a Mac app that takes a 3D video from script to render.", tramo: [0, 8.2], pista: 'extra-' },
    web: { texto: 'Samuel built this site with Astro and TypeScript, with help from Claude Code. The sea of dots and the lens are WebGL, and my voice comes from ElevenLabs.', tramo: [9.3, 18.55], pista: 'extra-' },
    hola: { texto: "Hi. I'm this page's assistant. I'll keep you company while you get to know Samuel, its author.", tramo: [0, 5.31] },
    proyectos: { texto: "These are Samuel's projects. Click on the one you like and I'll tell you about it.", tramo: [6.37, 10.47] },
    freesla: { texto: "Freesla turns the MacBook notch into a dynamic island. It's the first thing Samuel has built in Swift.", tramo: [11.51, 17.36] },
    triviup: { texto: 'TriviUp is real-time trivia contests. It was his final degree project, built with Carlos Cortés.', tramo: [18.51, 24.64] },
    'howls-in-the-dark': { texto: "In Howls in the Dark, the server is the narrator. That way, nobody can peek at anyone else's cards.", tramo: [25.78, 32.05] },
    dawazon: { texto: 'Dawazon is an online store Samuel built with a team during his degree.', tramo: [33.21, 37.24] },
    blog: { texto: 'On the blog, Samuel writes about what broke and how he fixed it.', tramo: [38.4, 41.95] },
    trayectoria: { texto: "Here's his path so far. Scroll slowly: the dates write themselves.", tramo: [43.12, 47.74] },
    claude: { texto: 'Samuel built this site with help from Claude Code. Me too.', tramo: [48.91, 52.86] },
    contacto: { texto: "Want to talk to him? Here's how to reach him.", tramo: [6.43, 8.8], pista: 'visita-' },
    visita: { texto: "I'll show you around. If you'd rather explore on your own, touch anything and I'll step aside.", tramo: [0, 5.25], pista: 'visita-' },
    quien: { texto: 'Samuel is a full-stack developer. He works with .NET, Spring Boot and Angular, and in his spare time he makes Mac apps and web games.', tramo: [0, 8.6], pista: 'ideas-' },
    perdido: { texto: "There's nothing here. Let's head back home.", tramo: [65.71, 68.2] },
    idioma: { texto: 'Great, English it is.', tramo: [69.28, 71.08] },
  },
} as const satisfies Record<Idioma, Record<string, Frase>>;

/** La reflexión de la portada, verso a verso. Va en la misma pista que `quien`. */
export const REFLEXION: Record<Idioma, Frase[]> = {
  es: [
    { texto: 'Durante años, el software se ha hecho para millones de personas a la vez.', tramo: [9.74, 14.18] },
    { texto: 'Con la IA, también puede hacerse para una sola.', tramo: [15.09, 18.09] },
    { texto: 'Para tu forma de trabajar, tus manías y ese problema que nadie más tiene.', tramo: [19.02, 23.94] },
    { texto: 'Samuel puede ayudarte a construir el tuyo.', tramo: [24.84, 27.4] },
  ],
  en: [
    { texto: 'For years, software has been made for millions of people at once.', tramo: [9.48, 13.56] },
    { texto: 'With AI, it can also be made for just one.', tramo: [14.62, 17.62] },
    { texto: 'For the way you work, your quirks, and that problem nobody else has.', tramo: [18.6, 22.91] },
    { texto: 'Samuel can help you build yours.', tramo: [23.68, 25.8] },
  ],
};
export type Tema = keyof (typeof GUION)['es'];
