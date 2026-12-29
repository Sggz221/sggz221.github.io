# Portfolio de Samuel Gómez

Web personal hecha con Astro y publicada con GitHub Pages en https://sggz221.github.io.

## Verla en local

```bash
npm install
npm run dev
```

`npm run portfolio` hace lo mismo: es la orden que se ve en la terminal de la portada.

Se abre en http://localhost:4321.

## Estructura

La portada cuenta todo en un recorrido: quién soy, proyectos, sobre mí, reflexión y, en el pie, contacto. Solo tienen página propia cada proyecto, «Cómo está hecha» y el blog cuando haya entradas. `/proyectos/` y `/sobre-mi/` llevan a su sección.

## Añadir contenido

La web está en español y en inglés. Cada texto es un archivo en su carpeta de idioma: `es/` o `en/`.

**Una entrada del blog:** crea `src/content/blog/es/mi-entrada.md`. El nombre del archivo será la dirección.

```markdown
---
titulo: Título de la entrada
resumen: Una frase que se ve en la lista.
fecha: 2027-01-15
---

El texto, en Markdown.
```

**Su traducción:** crea otro archivo en `src/content/blog/en/`. Si le pones un nombre distinto, añade `traduccion: mi-entrada` a la cabecera para que el botón de idioma sepa a dónde ir. Si no la traduces, la entrada solo sale en español.

Mientras no haya ninguna entrada, el blog no aparece en ningún sitio. Al publicar la primera vuelven solos el índice, la sección de la portada, la opción de la presentación y el RSS.

**Un proyecto:** crea `src/content/proyectos/es/mi-proyecto.md`, copia la cabecera de `freesla.md` y repite el archivo en `en/`. La captura va en `src/content/proyectos/img/`, mejor en proporción 5:3. `orden` decide su posición en el carrusel de la portada. Con `enCurso: true` aparece como «En desarrollo». Si no tiene captura, el carrusel dibuja su inicial con puntos.

**Clic en un proyecto:** el primero hace que el asistente lo cuente y el segundo abre su página. Si el proyecto no tiene frase en `guion.ts`, se abre directamente. El título siempre va directo.

**La entrada (terminal y presentación):** sale una vez por sesión. Para verla otra vez, abre la web en una pestaña nueva o pulsa en el asistente y elige «Repite la presentación».

**La visita guiada:** si nadie toca nada, el asistente enseña la web entera. Los pasos están en `PASOS`, en `src/scripts/visita.ts`. También se puede pedir pulsando en el asistente.

**Un borrador:** empieza el nombre del archivo por `_` (por ejemplo, `es/_mi-entrada.md`) y pon `borrador: true` en la cabecera. Se ve en local y Git lo ignora, así que no llega al repositorio. Para publicarlo, quita las dos cosas.

**Tu foto:** es `src/assets/perfil.png`. La portada la dibuja con puntos a partir de `perfil-trama.png`, una versión en gris con el fondo negro, y enseña la foto real bajo el puntero o al tocarla. Si cambias la foto, cambia también la trama o bórrala: sin ella, los puntos salen de la propia foto.

**Tu correo y enlaces:** `src/config.ts`. Salen solo en el pie, que es el único sitio de contacto.

**«Sobre mí», trayectoria, tecnologías y «Cómo está hecha»:** `src/datos/sobre-mi.ts`, en los dos idiomas.

**La reflexión de la portada:** `REFLEXION`, en `src/datos/guion.ts`. Cada verso lleva su momento de la voz. Sin sonido, las palabras se rellenan al desplazarse.

**Índice, botones y otros textos cortos:** `src/i18n.ts`.

**Lo que dice la asistente:** `src/datos/guion.ts`. Las voces son de ElevenLabs: Gema en español (`public/voz/gema-es.mp3`) y Emma en inglés (`public/voz/emma-en.mp3`). Cada archivo lleva todas sus frases seguidas; `tramo` indica el segundo en que empieza y acaba cada una. Sin esos archivos funciona igual, solo con subtítulos.

**Colores y tipografía:** las variables del principio de `src/styles/global.css`.

## Publicar

Haz commit y push a `main`. GitHub Actions compila la web y la publica en uno o dos minutos.

También puedes editar desde el navegador: pulsa `.` en el repositorio, se abre github.dev, y al hacer commit se publica igual.
