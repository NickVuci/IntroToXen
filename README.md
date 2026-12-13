# Just Intonation lesson

A minimal branch holding the one complete lesson of Intro to Xen: intro, animation, lab,
exercises (with XenStudio) and quiz. The full concept map and the other lessons are on `main`.

Run from the repository root with `python3 -m http.server` and open `http://localhost:8000/`.
The writing exercises need XenStudio at `/XenCore/workstation/` on the same origin.

Tests: `node --import ./tests/xencore.mjs --test tests/*.test.*`
