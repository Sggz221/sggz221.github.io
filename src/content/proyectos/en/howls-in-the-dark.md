---
titulo: Howls in the Dark
resumen: A hidden-role web game for groups of 5 to 20 people, with the server as narrator.
periodo: Since October 2026
papel: Personal project
stack: [TypeScript, React, Fastify, Socket.IO, PostgreSQL, Redis]
imagen: ../img/howls.png
imagenAlt: Howls in the Dark cover, with a wolf howling at the moon and the form to create a game
web: https://howlsinthedark-production.up.railway.app/
codigo:
  - { nombre: See the code, url: 'https://github.com/Sggz221/howlsinthedark' }
destacado: true
orden: 3
---

Each player gets a secret role and the game alternates between nights and days. You join from your phone with a code, with no accounts or downloads, and nobody has to sit out to be the narrator.

## The server is in charge

In a game of secrets, sending too much information ruins it. The server never sends the full state: for each player it works out a version with only what they are allowed to know. Even if someone inspects the messages they receive, they will not find anyone else's cards.

## Rules kept apart

The game logic lives in its own package, which knows nothing about the network, the clock or chance. All of that is passed in from outside. That way any situation in a game can be reproduced in a test.

## Why not .NET

I had just built TriviUp with ASP.NET Core and SignalR, and it would have worked. I chose TypeScript on both sides so that client and server share the same types and validations, instead of keeping two copies that can drift apart.
