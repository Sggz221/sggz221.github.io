---
titulo: Games that were not the same game
resumen: Why TriviUp drifted apart in production, and how I fixed it with Redis.
fecha: 2026-12-28
traduccion: partidas-desincronizadas
---

In [TriviUp](/en/projects/triviup/), several people join a room and take turns answering. It worked on my machine. In production, sometimes, it did not: some players could not get in, and when the host paused the game, it stopped for some and not for others.

My first suspects were Nginx and the load balancer. The problem was in the code.

## State lived in a single process

Each room was an object stored in a `ConcurrentDictionary` inside the server. That is fast and simple, and it is correct as long as there is only one server.

As soon as the platform runs two instances, during a deployment for example, each one has its own dictionary. Two players with the same room code can end up talking to different processes, and each process believes it has the real game.

SignalR adds the other half of the problem. When you send a message to a group, it only reaches the clients connected to that instance. Hence the pauses that some saw and others did not.

## Two changes, not one

Both halves needed solving:

1. **Game state moved to Redis.** Every instance reads and writes the same room.
2. **SignalR uses Redis to spread messages.** If one instance notifies a group, the others pass the message on to their own clients.

The second point is a line of configuration:

```csharp
builder.Services
    .AddSignalR()
    .AddStackExchangeRedis(redisUrl);
```

The first is more delicate, because it forces you to decide which part of the state belongs to the game and which part only to the connection.

## Fail early

In development, if there is no Redis, the server uses memory and works with a single instance. In production it refuses to start. I prefer a deployment that fails in plain sight to a game that half breaks.

## What I take away

"It works on my machine" also means "it works with a single process". Now, before keeping something in memory, I ask myself a question: what happens if there are two of me?
