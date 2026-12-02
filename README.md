# My christmas tree

A customizable Christmas tree built with Next.js, React Three Fiber, WebGPU (with a WebGL fallback) and Rapier physics. Add or remove levels, pick a star and place orbs on the tree, on a wide moonlit floor.

## Getting started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The `/sphere` page is the Orb Lab, a physics playground for orbs hanging from a chain.

## Controls

| Action       | Keyboard and mouse                                   | Gamepad     |
| ------------ | ---------------------------------------------------- | ----------- |
| Walk         | WASD or arrow keys                                   | Left stick  |
| Look around  | Click the canvas, then move the mouse (Esc frees it) | Right stick |
| Place an orb | Choose it under Spheres, then click the tree         |             |

## Tuning and debugging

Under `npm run dev` the Leva panel in the top-right corner holds every tuning slider (lighting, foliage, orbs, bloom, ambient occlusion) and a **Debug** toggle that shows light helpers and the GPU time per frame. Values saved from the **Tuning** folder are written to `public/tuning.json`. The panel is hidden in production.

## Scripts

| Script                                          | What it does                                       |
| ----------------------------------------------- | -------------------------------------------------- |
| `npm run dev`                                   | Start the dev server                               |
| `npm run build`                                 | Build for production                               |
| `npm run check`                                 | Type check, lint and check formatting              |
| `npm run format`                                | Fix lint issues and format every file              |
| `npm run models:compress -- <in.glb> <out.glb>` | Compress a model (KTX2 textures, meshopt geometry) |

## Project docs

- [`CONTEXT.md`](./CONTEXT.md): the glossary of project terms
- [`CLAUDE.md`](./CLAUDE.md): architecture, conventions and constraints
- [`docs/adr`](./docs/adr): architecture decisions
