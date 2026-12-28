---
titulo: Freesla
resumen: Turns the MacBook notch into a dynamic island with music, files, system stats and coding agents.
periodo: Since November 2026
papel: Personal project
stack: [Swift, SwiftUI, AppKit, Swift Testing]
imagen: ../img/freesla.png
imagenAlt: Mac desktop with the Freesla island open over the notch, showing music controls
web: https://freeslaweb.xyz/
codigo:
  - { nombre: See the code, url: 'https://github.com/Sggz221/Freesla' }
destacado: true
orden: 1
---

Freesla is a free, open-source native app. When closed, the island is exactly as wide as the notch. Click it and it opens to show what is playing, the files you dropped on it, a timer or the system charts.

## Staying out of the way

An app that always sits on top of the screen has to earn its place. These decisions point that way:

- **It opens on click, not on hover.** The pointer crosses the top of the screen many times a day without meaning to open anything.
- **It takes no more room than the notch when there is nothing to say.** It only widens when music is playing or an agent is working.
- **It hides in full screen**, unless an agent needs permission to continue.
- **It measures less often when closed.** It samples every second while you are looking and every five when you are not, and stops when the display turns off.

## Coding agents

The island follows Claude Code and Codex CLI sessions: it tells you when they finish and lets you answer their permission requests without going back to the terminal. Both share the same state and permission system, and only the part specific to each one changes.

"Always allow" only appears when the agent suggests a specific rule. The app never broadens permissions on its own.

## Status

It is a pre-release. It updates itself with signed versions, but Apple has not notarized it yet, so macOS asks for confirmation the first time you open it.
