---
titulo: Freesla
resumen: Convierte el notch del MacBook en una isla dinámica con música, archivos, estado del sistema y agentes de código.
periodo: Desde noviembre de 2026
papel: Proyecto personal
stack: [Swift, SwiftUI, AppKit, Swift Testing]
imagen: ../img/freesla.png
imagenAlt: Escritorio de Mac con la isla de Freesla abierta sobre el notch, mostrando los controles de música
web: https://freeslaweb.xyz/
codigo:
  - { nombre: Ver el código, url: 'https://github.com/Sggz221/Freesla' }
destacado: true
orden: 1
---

Freesla es una app nativa, gratuita y de código abierto. Cerrada, la isla mide lo mismo que el notch. Al hacer clic se abre y enseña lo que está sonando, los archivos que has soltado en ella, un temporizador o las gráficas del sistema.

## Que no moleste

Una app que vive siempre encima de la pantalla tiene que ganarse el sitio. Estas decisiones van en esa dirección:

- **Se abre con un clic, no al pasar por encima.** El puntero cruza la parte alta de la pantalla muchas veces al día sin querer abrir nada.
- **No ocupa más que el notch si no hay nada que contar.** Solo se ensancha cuando suena música o cuando un agente está trabajando.
- **Se esconde a pantalla completa**, salvo que un agente necesite permiso para continuar.
- **Mide con menos frecuencia cuando está cerrada.** Toma datos cada segundo si la estás mirando y cada cinco si no, y para cuando la pantalla se apaga.

## Los agentes de código

La isla sigue las sesiones de Claude Code y Codex CLI: avisa cuando terminan y permite responder a sus permisos sin volver a la terminal. Los dos comparten el mismo sistema de estado y permisos, y solo cambia la parte específica de cada uno.

«Permitir siempre» únicamente aparece cuando el agente propone una regla concreta. La app nunca amplía permisos de forma genérica.

## Estado

Está en fase preliminar. Se actualiza sola con versiones firmadas, pero todavía no está notarizada por Apple, así que macOS pide confirmación la primera vez que la abres.
