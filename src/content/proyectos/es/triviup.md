---
titulo: TriviUp
resumen: Concursos de trivia en tiempo real, con salas, turnos y un anfitrión que dirige la partida.
periodo: Desde febrero de 2026
papel: Proyecto final del grado, junto a Carlos Cortés
stack: [.NET, SignalR, Angular, PostgreSQL, Redis, Docker]
imagen: ../img/triviup.png
imagenAlt: Página de inicio de TriviUp con los botones para unirse a una sala y ver cuestionarios
web: https://triviup.up.railway.app/
codigo:
  - { nombre: Código del frontend, url: 'https://github.com/Sggz221/TriviUpFrontend' }
  - { nombre: Código del backend, url: 'https://github.com/charlieecy/TriviUpBackend' }
destacado: true
orden: 2
---

TriviUp permite crear un concurso con preguntas propias, abrir una sala y jugar en grupo. Cada respuesta puntúa según lo rápido que llega, y el anfitrión lleva el ritmo de la partida.

## Cómo está hecho

El backend es una API en ASP.NET Core con SignalR para el tiempo real, Entity Framework Core y PostgreSQL. El frontend es una aplicación Angular. Se despliegan por separado, cada uno con su imagen de Docker.

Los turnos se reparten con una cola: quien responde vuelve al final. El servidor decide a quién le toca y cuánto puntúa, y los clientes solo muestran el resultado.

## El fallo que más me enseñó

Algunas partidas se desajustaban: había jugadores que no podían entrar y pausas que unos veían y otros no. El estado de las salas vivía en la memoria del proceso, y en producción a veces había más de un proceso.

La solución fue llevar ese estado a Redis y usarlo también para repartir los mensajes de SignalR entre instancias. Lo cuento con detalle en [el blog](/blog/partidas-desincronizadas/).
