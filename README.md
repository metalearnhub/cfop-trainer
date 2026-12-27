# CFOP cube trainer

A mobile-first trainer for solving the 3x3 Rubik's cube with the CFOP method. It runs as one static page with an animated 3D cube and no build step for visitors.

**Open it:** https://metalearnhub.github.io/cfop-trainer/

## What's inside

- **OLL**: all 57 cases, plus shorter routes (2-look, 4 algs, 3 algs, 2 algs) for learning with fewer algorithms.
- **PLL**: all 21 cases, plus 2-look and smaller computed sets.
- **Scramble and solve**: a random scramble with notation, then a step-by-step solve (cross, F2L, OLL, PLL) using the routes you pick.
- Follow-along playback, practice mode, building-block chips and top-down case diagrams.

## Files

- `index.html`: the built page (everything inlined). This is what GitHub Pages serves.
- `src/`: source for the page (`page.html`, `app.js`, `cube.js`, `cfop.js`, `pll.js`, `full.js`).
- `algs.json`: OLL algorithms.
- `solve/`: F2L table and solver tests. `pll/`, `search/`: scripts used to compute the smaller algorithm sets.

## Rebuild

After editing anything in `src/`, run:

```
python3 build.py
```

It inlines the sources into `index.html`.
