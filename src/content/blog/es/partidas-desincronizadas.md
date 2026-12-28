---
titulo: Partidas que no eran la misma partida
resumen: Por qué TriviUp se desajustaba en producción y cómo lo arreglé con Redis.
fecha: 2026-12-28
---

En [TriviUp](/proyectos/triviup/) varias personas entran en una sala y responden por turnos. En local funcionaba. En producción, a veces, no: algunos jugadores no conseguían entrar, y cuando el anfitrión pausaba la partida, a unos se les paraba y a otros no.

Mis primeras sospechas fueron Nginx y el balanceador. El problema estaba en el código.

## El estado vivía en un solo proceso

Cada sala era un objeto guardado en un `ConcurrentDictionary` dentro del servidor. Es rápido y sencillo, y es correcto mientras haya un único servidor.

En cuanto la plataforma levanta dos instancias, por ejemplo durante un despliegue, cada una tiene su propio diccionario. Dos jugadores con el mismo código de sala pueden acabar hablando con procesos distintos, y cada proceso cree tener la partida buena.

SignalR añade la otra mitad del problema. Cuando envías un mensaje a un grupo, solo llega a los clientes conectados a esa instancia. De ahí las pausas que unos veían y otros no.

## Dos cambios, no uno

Hacía falta resolver las dos mitades:

1. **El estado de las partidas pasó a Redis.** Todas las instancias leen y escriben la misma sala.
2. **SignalR usa Redis para repartir los mensajes.** Si una instancia avisa a un grupo, las demás reenvían el aviso a sus propios clientes.

El segundo punto es una línea de configuración:

```csharp
builder.Services
    .AddSignalR()
    .AddStackExchangeRedis(redisUrl);
```

El primero es más delicado, porque obliga a decidir qué parte del estado es de la partida y qué parte es solo de la conexión.

## Que falle pronto

En desarrollo, si no hay Redis, el servidor usa memoria y funciona con una sola instancia. En producción se niega a arrancar. Prefiero un despliegue que falla a la vista antes que una partida que se rompe a medias.

## Lo que me llevo

«Funciona en local» también quiere decir «funciona con un solo proceso». Ahora, antes de guardar algo en memoria, me hago una pregunta: ¿qué pasa si hay dos como yo?
