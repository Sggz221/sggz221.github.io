---
titulo: Shorts Studio
resumen: App de Mac que dirige la producción automatizada de vídeos cortos en 3D, del guion al render.
periodo: Desde diciembre de 2026
papel: Proyecto personal
stack: [Swift, SwiftUI, Python, OpenGL, FFmpeg, ElevenLabs]
enCurso: true
destacado: true
orden: 5
---

Shorts Studio reúne en una app las historias, la cola de renderizado y el calendario de publicación de un canal de vídeos cortos en 3D. Lo uso para producir mi propio canal y sigo trabajando en él.

## Cómo está hecho

El pipeline está escrito en Python. Cada historia es un archivo: el programa la valida, genera las voces con ElevenLabs, renderiza las escenas con OpenGL y monta el vídeo con FFmpeg.

La app, en Swift y SwiftUI, lanza esos procesos y enseña su progreso. Los guiones los preparo con un agente de código que sigue las reglas del proyecto.

## Qué falta

Hoy la app depende de herramientas que hay que instalar a mano y de un único proveedor de voz. Lo siguiente es que se pueda instalar sin abrir la terminal y que cada persona elija su voz y su agente.
