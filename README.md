# Portfolio de Samuel Gómez

Web personal hecha con Astro y publicada con GitHub Pages en https://sggz221.github.io.

## Verla en local

```bash
npm install
npm run dev
```

Se abre en http://localhost:4321.

## Añadir contenido

**Una entrada del blog:** crea `src/content/blog/mi-entrada.md`. El nombre del archivo será la dirección.

```markdown
---
titulo: Título de la entrada
resumen: Una frase que se ve en la lista.
fecha: 2027-01-15
---

El texto, en Markdown.
```

**Un proyecto:** crea `src/content/proyectos/mi-proyecto.md` y copia la cabecera de `freesla.md`. La captura va en `src/content/proyectos/img/`, mejor en proporción 5:3. Con `destacado: true` sale en la portada, y `orden` decide la posición.

**Un borrador:** empieza el nombre del archivo por `_` (por ejemplo, `_mi-entrada.md`) y pon `borrador: true` en la cabecera. Se ve en local y Git lo ignora, así que no llega al repositorio. Para publicarlo, quita las dos cosas.

**Tu foto:** guárdala como `src/assets/perfil.jpg` (también vale `.png` o `.webp`), en vertical y con el fondo oscuro si puedes. Sustituye a las iniciales de la portada: se ve como una trama de puntos y la foto aparece bajo el puntero. Al hacer clic o tocarla se ve entera.

**Tu correo y enlaces:** `src/config.ts`.

**Trayectoria y tecnologías:** `src/pages/sobre-mi.astro`.

**Colores y tipografía:** las variables del principio de `src/styles/global.css`.

## Publicar

Haz commit y push a `main`. GitHub Actions compila la web y la publica en uno o dos minutos.

También puedes editar desde el navegador: pulsa `.` en el repositorio, se abre github.dev, y al hacer commit se publica igual.
