---
titulo: From C# to Swift with an island in the notch
resumen: What is behind Freesla, my first Mac app, coming from the backend.
fecha: 2026-12-28
traduccion: freesla-de-csharp-a-swift
---

[Freesla](/en/projects/freesla/) started on 1 November as an empty Xcode folder. I came from .NET and had never written Swift. I wanted a dynamic island for the MacBook notch.

## The window that is not a window

The first thing you find out is that SwiftUI does not cover everything. The island has to float above other apps, sit exactly on the notch and stay out of the Dock. For that you have to go down to AppKit and use your own panel, with the SwiftUI interface inside.

You also have to allow for displays without a notch. On those, the island shows a clock.

## What the backend taught me

- **Separate logic from what touches the system.** Whatever depends on processes or the network goes in its own type, with no side effects, that can be tested alone.
- **Design by contract.** Claude Code and Codex share the same model for sessions and permissions. Each agent only provides what makes it different.
- **Tests never touch anything real.** Everything that reads or writes to disk gets its path from outside, so tests use a temporary folder.

## What is left

Freesla can already be downloaded, and it updates itself. It still needs Apple's notarization, so that macOS does not block it the first time you open it. The code is on [GitHub](https://github.com/Sggz221/Freesla).
