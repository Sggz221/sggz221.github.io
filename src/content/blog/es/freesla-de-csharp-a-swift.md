---
titulo: De C# a Swift con una isla en el notch
resumen: Qué hay detrás de Freesla, mi primera app para Mac, viniendo del backend.
fecha: 2026-12-28
---

[Freesla](/proyectos/freesla/) empezó el 1 de noviembre como una carpeta vacía de Xcode. Venía de .NET y nunca había escrito Swift. Quería una isla dinámica para el notch del MacBook.

## La ventana que no es una ventana

Lo primero que descubres es que SwiftUI no lo cubre todo. La isla tiene que flotar sobre el resto de aplicaciones, colocarse justo en el notch y no aparecer en el Dock. Para eso hay que bajar a AppKit y usar un panel propio, con la interfaz de SwiftUI dentro.

También hay que contar con las pantallas que no tienen notch. En ellas, la isla enseña un reloj.

## Lo que me sirvió del backend

- **Separar la lógica de lo que toca el sistema.** Lo que depende de procesos o de la red va en un tipo aparte, sin efectos, que se puede probar solo.
- **Diseñar por contrato.** Claude Code y Codex comparten el mismo modelo de sesiones y permisos. Cada agente aporta únicamente lo que lo distingue.
- **Que los tests no toquen nada real.** Todo lo que lee o escribe en disco recibe la ruta desde fuera, así que en las pruebas usa una carpeta temporal.

## Lo que queda

Freesla ya se puede descargar y se actualiza sola. Le falta la notarización de Apple, para que macOS no la bloquee al abrirla por primera vez. El código está en [GitHub](https://github.com/Sggz221/Freesla).
