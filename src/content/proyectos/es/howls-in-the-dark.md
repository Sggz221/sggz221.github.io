---
titulo: Howls in the Dark
resumen: Juego web de rol oculto para grupos de 5 a 20 personas, con el servidor como narrador.
periodo: Desde octubre de 2026
papel: Proyecto personal
stack: [TypeScript, React, Fastify, Socket.IO, PostgreSQL, Redis]
imagen: ../img/howls.png
imagenAlt: Portada de Howls in the Dark, con un lobo aullando a la luna y el formulario para crear una partida
web: https://howlsinthedark-production.up.railway.app/
codigo:
  - { nombre: Ver el código, url: 'https://github.com/Sggz221/howlsinthedark' }
destacado: true
orden: 3
---

Cada jugador recibe un papel secreto y la partida alterna noches y días. Se entra desde el móvil con un código, sin cuentas ni descargas, y nadie se queda fuera para hacer de narrador.

## El servidor manda

En un juego de secretos, enviar información de más es perder la partida. El servidor nunca manda el estado completo: calcula para cada jugador una versión con solo lo que puede saber. Aunque alguien inspeccione los mensajes que recibe, no encontrará las cartas de los demás.

## Las reglas, aparte

La lógica del juego vive en un paquete propio que no conoce la red, el reloj ni el azar. Todo eso se le pasa desde fuera. Así cualquier situación de una partida se puede reproducir en un test.

## Por qué no .NET

Venía de hacer TriviUp con ASP.NET Core y SignalR, y habría servido. Elegí TypeScript en los dos lados para que cliente y servidor compartan los mismos tipos y las mismas validaciones, en lugar de mantener dos copias que se pueden separar.
