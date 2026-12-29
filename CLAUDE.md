# Portfolio de Samuel Gómez

Web personal con proyectos y blog, en https://sggz221.github.io. Astro 7, HTML estático, CSS propio y algo de TypeScript. Sin framework de interfaz.

El repositorio es **público**. Todo lo que se suba lo puede leer cualquiera, este archivo incluido.

## Comandos

- `npm run dev` o `npm run portfolio`: servidor local en http://localhost:4321, con borradores. La segunda es la orden que se ve en la terminal de la portada
- `npm run build`: compila en `dist/`. Ejecútalo antes de dar algo por terminado
- Push a `main`: publica la web con `.github/workflows/publicar.yml`. Ese archivo no se borra

## Estructura

Un solo recorrido en la portada, en este orden: quién es, proyectos (`#proyectos`), sobre mí (`#sobre-mi`), blog si hay entradas, reflexión y pie con el contacto (`#contacto`). Página propia solo para lo que tiene fondo: cada proyecto, «Cómo está hecha» y el blog.

- Cada cosa se dice en un único sitio. Antes de añadir una sección, un enlace o un botón, comprueba que no esté ya en otro.
- El contacto está solo en el pie: correo a la vista, LinkedIn y GitHub, sin frases que inviten a escribir ni botones en otras secciones. La única invitación es el último verso de la reflexión. La asistente da el contacto si se lo preguntan, nunca por su cuenta.
- `/proyectos/` y `/sobre-mi/` redirigen a su sección (`redirects` en `astro.config.mjs`).

## Dónde está cada cosa

- `src/content/proyectos/{es,en}/*.md` y `src/content/blog/{es,en}/*.md`: contenido por idioma. El esquema está en `src/content.config.ts`
- `src/i18n.ts`: rutas de cada idioma y textos de la interfaz
- `src/vistas/`: las páginas de verdad, con `idioma` como propiedad. Los archivos de `src/pages/` y `src/pages/en/` solo las llaman
- `src/content/proyectos/img/`: capturas, en proporción 5:3
- `src/config.ts`: nombre, enlaces y correo
- `src/datos/sobre-mi.ts`: textos, trayectoria y tecnologías de «Sobre mí», y el texto de «Cómo está hecha»
- `src/datos/guion.ts`: frases de la asistente y de la reflexión (`REFLEXION`), con el segundo en que está cada una en `public/voz/gema-es.mp3` y `emma-en.mp3`
- `src/styles/global.css`: variables de color, tipografía y estilos comunes
- `src/components/Retrato.astro`: retrato en puntos. La foto es `src/assets/perfil.png` y los puntos salen de `perfil-trama.png`, la misma en gris y con el fondo a negro. Si cambias una, cambia la otra. Sin foto dibuja las iniciales
- `src/components/SobreMi.astro`: sección «Sobre mí» de la portada
- `src/vistas/Hecha.astro`: página «Cómo está hecha»
- `src/components/Tarjeta.astro`: lámina de proyecto, para la tira que se ve sin WebGL o con movimiento reducido
- `src/components/Trayectoria.astro`: trayectoria animada con el desplazamiento
- `src/components/Portada.astro` y `src/scripts/portada.ts`: terminal y presentación, una vez por sesión
- `src/components/Indice.astro` y `src/scripts/indice.ts`: índice a pantalla completa con el tambor
- `src/components/Karaoke.astro` y `src/scripts/karaoke.ts`: reflexión narrada de la portada
- `src/scripts/visita.ts`: visita guiada, sus pasos y cuándo se detiene
- `src/scripts/puntos.ts`: inicial en puntos para proyectos sin captura
- `src/scripts/campo.ts`: el fondo de puntos con oleaje, en WebGL
- `src/components/Asistente.astro` y `src/scripts/asistente.ts`: la pelota de puntos, sus subtítulos y su panel
- `src/components/Carrusel.astro` y `src/scripts/carrusel.ts`: carrusel con lente, en WebGL
- `src/components/Icono.astro`: iconos de Tabler
- `src/scripts/sonido.ts`: sonidos sintetizados y reproducción de la voz
- `src/scripts/pagina.ts`: `alEntrar`, para código que se inicia en cada página
- `src/scripts/carga.ts`: esqueleto y frente de carga
- `src/scripts/puntero.ts`: luz e imán de los botones e inclinación de las láminas

## Navegación sin recarga

La web usa `ClientRouter` para que el asistente y su voz no se corten. Los módulos se ejecutan una sola vez, así que todo script de página va dentro de `alEntrar((senal) => …)` y para lo suyo cuando `senal` se aborta. Nada de código suelto que busque elementos al cargar.

## Contenido

- Todo texto visible existe en español y en inglés. Si cambias uno, cambia el otro. Al traducir no añadas ni quites datos.
- Los textos van en primera persona, salvo los del asistente. Hablan en nombre de Samuel: no inventes hechos, cifras, opiniones ni experiencias. Si falta un dato, pregúntalo.
- Un proyecto a medias se publica con `enCurso: true`, que muestra «En desarrollo».
- La página «Cómo está hecha» y el comando `stack` de la terminal dicen qué tecnologías usa la web. Si cambian, actualízalos.
- Un borrador empieza por `_` y lleva `borrador: true`. Git lo ignora.
- Samuel se presenta como desarrollador full-stack, no backend.
- Las entradas del blog las escribe Samuel. No redactes ninguna: como mucho corrige las suyas sin cambiarles la voz. Sin entradas, el blog desaparece solo (`hayBlog`).
- No menciones proyectos de empresas o clientes sin que Samuel lo pida.
- Nada de claves, datos personales ni detalles de infraestructura.
- No cambies las direcciones de páginas publicadas ni los nombres del índice sin preguntar.

## Diseño

Lectura del encargo: portfolio de desarrollador full-stack, para quien contrata y para otros programadores. Sobrio, elegante y moderno. Manda la profesionalidad sobre el efecto.

Nivel de cada eje, de 1 a 10: variedad de composición 6, movimiento 8, densidad 4.

### Decisiones cerradas

Las eligió Samuel. No las cambies aunque una regla general diga otra cosa.

- Solo tema oscuro, en todas las páginas y secciones.
- Tonos polarizados: fondo casi negro y letras marfil muy claras. Evita los tonos medios, también en el texto secundario.
- Un único acento: `--acento`. Usa siempre las variables de `global.css`, sin colores sueltos.
- Source Serif 4 como única familia, también en botones y menú. Titulares en peso 500 y eje `opsz` fijo en 17, para que no se afinen al crecer. Monoespaciada solo para código y para la terminal.
- Fondo: un mar de puntos con oleaje, siempre en movimiento. Fuerte en la portada y tranquilo en el resto (`campo.oleaje`). Todo lo que se mueve lo toca: el puntero lo ilumina, un clic lanza una onda, botones, láminas y ventanas apartan los puntos y el asistente deja estela. Para que un elemento los aparte al pasar por encima, ponle `data-hueco`. Junto con el retrato en puntos, es el elemento distintivo.
- Entrada en tres actos. Primero, una terminal grande que flota, con el donut ASCII clásico girando, y que funciona de verdad (`whoami`, `ls proyectos`, `help`). Ahí todavía no hay asistente: ni ojos ni nada que lo delate. Después, `npm run portfolio`, idioma, sonido y carga. Por último, el donut sale de la terminal, crece, sus letras se vuelven puntos y el agujero se cierra: esa esfera es el asistente, que se presenta en grande, se deja tocar y pregunta por dónde empezar. Nunca aparece de la nada, tampoco al saltarse la presentación.
- Nadie queda atrapado en la entrada: saltar está siempre a la vista, Esc sale y Enter avanza.
- La terminal deja cambiar el idioma desde el primer momento, en su barra. Por defecto, el del sistema, y si no es español, inglés. Avisa de que la web se disfruta mejor con sonido.
- Índice en lugar de menú: botones redondos arriba (inicio, idioma, sonido, índice) y un tambor de revólver a pantalla completa. La entrada central es grande y las vecinas se alejan girando. Rueda, dedo y flechas, con un chasquido por entrada. Con movimiento reducido es una lista.
- Reflexión de la portada: fija en el centro, con el asistente encima. Las palabras se rellenan como un karaoke con la voz o con el desplazamiento.
- La web se enseña sola. Si el visitante no hace nada, la terminal arranca, la presentación avanza y el asistente recorre la portada: proyectos, sobre mí, trayectoria y reflexión. Acaba al final de la página, en silencio. Cualquier gesto lo detiene al momento (mover el puntero o activar el sonido, no) y un botón deja seguir donde se quedó. Quien se salta la entrada no recibe visita, y con movimiento reducido no hay. Sin respuesta, el sonido se queda apagado.
- Asistente: una pelota de puntos que se estira hacia donde se mueve y enciende la retícula a su paso. Habla con el visitante y de Samuel en tercera persona, nunca como si fuera él. Dice que la web se ha hecho con ayuda de Claude Code. Cada frase, una vez por sesión, y sin tapar el texto que se está leyendo.
- Para colocarlo junto a algo, pon `<span class="ancla" data-guia="tema"></span>` a su lado. `tema` es una clave de `guion.ts`.
- Portada con carrusel de lente: la del centro, nítida; hacia los lados el cristal pinza la imagen, separa sus colores y la deshace en puntos. La del centro se inclina con paralaje hacia el puntero, como las láminas.
- Los nombres de todos los proyectos están siempre a la vista encima del carrusel, y al pulsar uno pasa al centro.
- Clic en un proyecto: el primero hace que el asistente lo cuente y muestra «Abrir proyecto»; el segundo lo abre. El título, el teclado y abrir en otra pestaña van directos. Los proyectos no se cuentan solos al pasar de uno a otro.
- Voz: Gema en español y Emma en inglés, porque la de Gema falla en inglés. Por eso el asistente habla en femenino («soy la asistente»). En español «Samuel» lleva el acento al final. Para grabarlo se escribe «Samuél»; en los subtítulos, «Samuel».
- Sonido solo con permiso (la terminal o el botón de la cabecera). Roces casi imperceptibles y clics cortos y graves, sintetizados. Nada de archivos de efectos.
- Los proyectos sin captura muestran su inicial en puntos.
- Al pasar el puntero, la lámina entera se inclina como una pieza, con un reflejo en bandas diagonales que se deshacen en puntos. La luz radial del puntero solo se ve en el canto, nunca sobre la captura.
- Lenguaje de movimiento: la luz viaja siempre en diagonal, de arriba a la izquierda a abajo a la derecha, y la materia son los puntos. Toda animación nueva sale de ahí.
- Botones: al pasar el puntero crecen un poco y una luz radial nace en el puntero y lo sigue con un muelle. Ilumina el interior y el canto, siempre recortada a la forma del botón.
- Carga en esqueleto con un frente diagonal. Todo bloque de contenido nuevo lleva `data-carga`. No uses ese atributo en contenedores que ya tengan otro dentro.
- Trayectoria guiada por el desplazamiento, con la fecha escrita en una matriz de puntos.

### Composición

- Portada: titular de 2 líneas como máximo en escritorio, texto de 20 palabras como máximo, un botón principal y uno secundario. Todo visible sin desplazarse.
- La cabecera acompaña al desplazarse: se aparta al bajar y vuelve al subir.
- Cabecera en una sola línea y con menos de 80 px de alto, también en móvil. Por debajo de 460 px se quita el botón de inicio, porque la marca ya lleva allí.
- No repitas la misma composición en dos secciones de una página, ni más de dos bloques seguidos de imagen y texto alternados.
- Nada de tres tarjetas iguales en fila. Usa tarjetas solo si aportan jerarquía; si no, espacio en blanco.
- Una cuadrícula tiene tantas celdas como contenido. Sin huecos.
- Las listas de más de 5 elementos se agrupan. Evita una línea divisoria en cada fila.
- Título de sección y explicación, uno debajo del otro. Sin párrafos sueltos a la derecha del título.
- Radios: 8 px en botones, 24 px en los redondos de la cabecera, 14 px en láminas y capturas, 10 px en bloques de código. No añadas otros.
- Piensa primero en móvil: define cómo queda en una columna y amplía desde ahí. CSS Grid para las columnas.
- Zonas táctiles de 40 px de alto como mínimo.
- `100dvh`, nunca `100vh`.

### Textos de la interfaz

- Sin rayas (`—` ni `–`). Usa punto, coma, dos puntos o paréntesis. Para rangos, guion normal.
- Sin etiquetas pequeñas en mayúsculas encima de los títulos.
- Sin secciones numeradas, puntos de color decorativos, «desliza para ver más», números de versión, ni tiras de ciudad, hora o tiempo.
- Sin etiquetas encima de las imágenes ni pies de foto decorativos.
- Una sola forma de nombrar cada acción en toda la web.
- Los botones caben en una línea.
- Frases concretas. Fuera «potenciar», «revolucionar», «sin fisuras», las metáforas forzadas y la falsa modestia.
- Relee todos los textos visibles antes de terminar. Si dudas de una frase, cámbiala por otra sencilla.

### Imágenes e iconos

- Capturas reales de los proyectos. Nunca interfaces falsas hechas con `<div>`, ni imágenes de relleno.
- Si falta una imagen, dilo.
- Iconos: solo Tabler, con `Icono.astro`. Llevan icono los enlaces y botones cuando aclara a dónde van. Al pasar el puntero se vuelven a dibujar, y las flechas salen por un lado y entran por el otro. No dibujes trazados a mano.

### Movimiento

- Cada animación responde a una acción o explica un cambio. Si no puedes justificarla en una frase, quítala.
- Anima solo `transform` y `opacity`. Los cambios suaves de color y sombra al pasar el puntero están permitidos.
- Respeta siempre `prefers-reduced-motion`. En táctil no hay efectos de puntero.
- Los lienzos (retrato, trayectoria, carrusel) dejan de dibujar cuando nada se mueve o no se ven.
- Nada de `addEventListener('scroll')`: usa `scroll` e `inView` de Motion.
- Sin cursores propios, neones, degradados en titulares ni bucles infinitos. Las excepciones son el oleaje del fondo, la terminal en espera y la respiración del asistente.
- Motion (`motion`, sin React) para muelles, desplazamiento y secuencias; CSS para lo demás. No añadas React, Tailwind ni GSAP sin preguntar.
- Sin JavaScript, con movimiento reducido o al volver atrás, el contenido se ve entero desde el principio.

### Accesibilidad y rendimiento

- Contraste AA como mínimo (4,5:1 en texto normal), también en botones y al pasar el puntero.
- Foco visible y navegación completa con teclado.
- `alt` descriptivo en las capturas.
- Objetivos: LCP por debajo de 2,5 s, INP de 200 ms y CLS de 0,1. Imágenes con `<Image>` de Astro.

## Antes de terminar

1. `npm run build` sin errores.
2. Míralo a 320, 375, 820 y 1440 px de ancho, sin desplazamiento horizontal, en los dos idiomas.
3. Navega entre páginas sin recargar y vuelve atrás: nada debe duplicarse ni quedarse parado.
4. Prueba el teclado y el modo de movimiento reducido.
5. Repasa los textos y las reglas de diseño de arriba.
6. Comprueba con `git status` que no sube ningún borrador ni archivo ajeno.

---

Las reglas de diseño adaptan a este proyecto la guía «tasteskill: Anti-Slop Frontend Skill».
