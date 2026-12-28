---
titulo: Shorts Studio
resumen: Mac app that runs the automated production of short 3D videos, from script to render.
periodo: Since December 2026
papel: Personal project
stack: [Swift, SwiftUI, Python, OpenGL, FFmpeg, ElevenLabs]
enCurso: true
destacado: true
orden: 5
---

Shorts Studio brings together the stories, the render queue and the publishing calendar of a channel of short 3D videos. I use it to produce my own channel and I am still working on it.

## How it is built

The pipeline is written in Python. Each story is a file: the program validates it, generates the voices with ElevenLabs, renders the scenes with OpenGL and assembles the video with FFmpeg.

The app, in Swift and SwiftUI, launches those processes and shows their progress. I prepare the scripts with a coding agent that follows the project's rules.

## What is missing

Today the app depends on tools that have to be installed by hand and on a single voice provider. Next, it should install without opening the terminal and let each person choose their voice and their agent.
