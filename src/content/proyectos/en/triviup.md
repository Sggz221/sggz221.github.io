---
titulo: TriviUp
resumen: Real-time trivia contests, with rooms, turns and a host who runs the game.
periodo: Since February 2026
papel: Final degree project, with Carlos Cortés
stack: [.NET, SignalR, Angular, PostgreSQL, Redis, Docker]
imagen: ../img/triviup.png
imagenAlt: TriviUp home page with buttons to join a room and browse quizzes
web: https://triviup.up.railway.app/
codigo:
  - { nombre: Frontend code, url: 'https://github.com/Sggz221/TriviUpFrontend' }
  - { nombre: Backend code, url: 'https://github.com/charlieecy/TriviUpBackend' }
destacado: true
orden: 2
---

TriviUp lets you create a contest with your own questions, open a room and play as a group. Each answer scores according to how fast it arrives, and the host sets the pace.

## How it is built

The backend is an ASP.NET Core API with SignalR for real time, Entity Framework Core and PostgreSQL. The frontend is an Angular application. They are deployed separately, each with its own Docker image.

Turns are handed out with a queue: whoever answers goes to the back. The server decides whose turn it is and how much it scores, and the clients only show the result.

## The bug that taught me the most

Some games drifted apart: players who could not get in, and pauses that some saw and others did not. Room state lived in the memory of the process, and in production there was sometimes more than one process.

The fix was to move that state to Redis and use it to spread SignalR messages between instances too. I tell the whole story on [the blog](/en/blog/games-out-of-sync/).
