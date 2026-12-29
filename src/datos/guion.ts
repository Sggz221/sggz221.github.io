// Lo que dice la asistente y en qué segundo del audio de su idioma está cada frase: /voz/gema-es.mp3 y /voz/emma-en.mp3.
// En español, «Samuel» se graba escrito «Samuél» para que el acento caiga al final.
// Si cambias un texto, hay que volver a grabar ese archivo: mientras tanto se verá solo el subtítulo.
import type { Idioma } from '../i18n';

type Frase = { texto: string; tramo: readonly [number, number] };
export const GUION = {
  es: {
    saludo: { texto: '¡Hola! Hace un segundo era un donut. Ahora soy la asistente de esta página.', tramo: [0, 4.6] },
    creador: { texto: 'Samuel me ha creado con la ayuda de Claude Code. A mí, y a todo lo que vas a ver.', tramo: [6.0, 10.55] },
    puntos: { texto: 'Soy solo un puñado de puntos, como el fondo. Anda, dame un toque.', tramo: [11.77, 15.6] },
    cosquillas: { texto: '¡Eh, que hace cosquillas!', tramo: [16.0, 18.25] },
    destino: { texto: 'Bueno, ¿por dónde quieres empezar?', tramo: [19.1, 20.9] },
    contigo: { texto: 'Perfecto. Voy contigo.', tramo: [21.82, 23.45] },
    'shorts-studio': { texto: 'Shorts Studio es lo último de Samuel, y sigue en obras. Es una app de Mac que lleva un vídeo en 3D del guion al render.', tramo: [70.47, 77.6] },
    web: { texto: 'Samuel ha hecho esta web con Astro y TypeScript, con la ayuda de Claude Code. El mar de puntos y la lente son WebGL, y mi voz es de ElevenLabs.', tramo: [91.48, 100.15] },
    hola: { texto: 'Hola. Soy la asistente de esta página. Te acompaño mientras conoces a Samuel, su autor.', tramo: [29.35, 34.25] },
    proyectos: { texto: 'Estos son los proyectos de Samuel. Haz clic en el que te interese y te lo cuento.', tramo: [35.18, 39.25] },
    freesla: { texto: 'Freesla convierte el notch del MacBook en una isla dinámica. Es lo primero que Samuel ha hecho en Swift.', tramo: [46.4, 51.85] },
    triviup: { texto: 'TriviUp son concursos de trivia en tiempo real. Fue su proyecto final de grado, junto a Carlos Cortés.', tramo: [53.1, 58.85] },
    'howls-in-the-dark': { texto: 'En Howls in the Dark, el servidor hace de narrador. Así nadie puede mirar las cartas de los demás.', tramo: [59.73, 65.1] },
    dawazon: { texto: 'Dawazon es una tienda online que Samuel hizo en equipo durante el grado.', tramo: [66.0, 69.6] },
    blog: { texto: 'Este es el blog. Lo que hay aquí lo escribe Samuel.', tramo: [108.48, 111.4] },
    trayectoria: { texto: 'Aquí está su trayectoria. Las fechas se escriben solas al bajar.', tramo: [87.23, 90.62] },
    claude: { texto: 'Samuel ha creado esta web con la ayuda de Claude Code. A mí también.', tramo: [100.77, 104.5] },
    contacto: { texto: '¿Quieres hablar con él? Aquí tienes cómo escribirle.', tramo: [105.1, 107.7] },
    visita: { texto: 'Te lo enseño yo. Si quieres ir a tu aire, toca cualquier cosa y me aparto.', tramo: [24.4, 28.4] },
    quien: { texto: 'Samuel es desarrollador full-stack. Trabaja con .NET, Spring Boot y Angular, y en su tiempo libre hace apps para Mac y juegos web.', tramo: [78.4, 86.45] },
    perdido: { texto: 'Por aquí no hay nada. Volvamos al inicio.', tramo: [40.26, 42.45] },
    idioma: { texto: 'Perfecto, seguimos en español.', tramo: [43.52, 45.4] },
  },
  en: {
    saludo: { texto: "Hi! A second ago I was a donut. Now I'm this page's assistant.", tramo: [0.05, 4.9] },
    creador: { texto: "Samuel made me with help from Claude Code. Me, and everything you're about to see.", tramo: [5.95, 11.25] },
    puntos: { texto: "I'm just a handful of dots, like the background. Go on, give me a poke.", tramo: [12.22, 16.4] },
    cosquillas: { texto: 'Hey, that tickles!', tramo: [16.79, 18.9] },
    destino: { texto: 'So, where do you want to start?', tramo: [19.83, 21.6] },
    contigo: { texto: "Perfect. I'll come with you.", tramo: [22.55, 24.35] },
    'shorts-studio': { texto: "Shorts Studio is Samuel's latest project, and it's still in progress. It's a Mac app that takes a 3D video from script to render.", tramo: [77.82, 86.25] },
    web: { texto: 'Samuel built this site with Astro and TypeScript, with help from Claude Code. The sea of dots and the lens are WebGL, and my voice comes from ElevenLabs.', tramo: [102.03, 111.7] },
    hola: { texto: "Hi. I'm this page's assistant. I'll keep you company while you get to know Samuel, its author.", tramo: [31.6, 37.05] },
    proyectos: { texto: "These are Samuel's projects. Click on the one you like and I'll tell you about it.", tramo: [38.05, 42.3] },
    freesla: { texto: "Freesla turns the MacBook notch into a dynamic island. It's the first thing Samuel has built in Swift.", tramo: [49.68, 56.1] },
    triviup: { texto: 'TriviUp is real-time trivia contests. It was his final degree project, built with Carlos Cortés.', tramo: [57.24, 63.87] },
    'howls-in-the-dark': { texto: "In Howls in the Dark, the server is the narrator. That way, nobody can peek at anyone else's cards.", tramo: [65.04, 71.35] },
    dawazon: { texto: 'Dawazon is an online store Samuel built with a team during his degree.', tramo: [72.38, 76.75] },
    blog: { texto: 'This is the blog. Everything here is written by Samuel.', tramo: [120.5, 124.3] },
    trayectoria: { texto: "Here's his path so far. The dates write themselves as you scroll.", tramo: [97.24, 100.95] },
    claude: { texto: 'Samuel built this site with help from Claude Code. Me too.', tramo: [112.74, 116.3] },
    contacto: { texto: "Want to talk to him? Here's how to reach him.", tramo: [117.3, 119.5] },
    visita: { texto: "I'll show you around. If you'd rather explore on your own, touch anything and I'll step aside.", tramo: [25.2, 30.6] },
    quien: { texto: 'Samuel is a full-stack developer. He works with .NET, Spring Boot and Angular, and in his spare time he makes Mac apps and web games.', tramo: [87.35, 96.2] },
    perdido: { texto: "There's nothing here. Let's head back home.", tramo: [43.37, 45.93] },
    idioma: { texto: 'Great, English it is.', tramo: [46.94, 48.65] },
  },
} as const satisfies Record<Idioma, Record<string, Frase>>;

/** La reflexión de la portada, verso a verso. Va en el mismo archivo. */
export const REFLEXION: Record<Idioma, Frase[]> = {
  es: [
    { texto: 'Durante años, el software se ha hecho para millones de personas a la vez.', tramo: [112.5, 116.6] },
    { texto: 'Con la IA, también puede hacerse para una sola.', tramo: [117.8, 120.55] },
    { texto: 'Para tu forma de trabajar, tus manías y ese problema que nadie más tiene.', tramo: [121.73, 126.1] },
    { texto: 'Samuel puede ayudarte a construir el tuyo.', tramo: [126.87, 129.1] },
  ],
  en: [
    { texto: 'For years, software has been made for millions of people at once.', tramo: [125.28, 129.55] },
    { texto: 'With AI, it can also be made for just one.', tramo: [130.23, 133.5] },
    { texto: 'For the way you work, your quirks, and that problem nobody else has.', tramo: [134.43, 139.0] },
    { texto: 'Samuel can help you build yours.', tramo: [139.59, 141.7] },
  ],
};
export type Tema = keyof (typeof GUION)['es'];
