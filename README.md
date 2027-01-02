# My Christmas Tree 2.0

A cozy Christmas game around a very big tree, built with Next.js, React Three Fiber, WebGPU (with a WebGL fallback) and Rapier physics. Run, climb, grab, throw and dress up, on a computer, a gamepad or a phone.

## Getting started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The `/sphere` page is the Orb Lab, a physics playground for orbs hanging from a chain.

## Controls

| Action                      | Keyboard and mouse           | Xbox        | PlayStation | Touch                      |
| --------------------------- | ---------------------------- | ----------- | ----------- | -------------------------- |
| Walk                        | WASD or arrow keys           | Left stick  | Left stick  | Left side stick            |
| Look around                 | Mouse (click the game first) | Right stick | Right stick | Drag                       |
| Jump                        | Space                        | A           | ✕           | Jump button                |
| Grab, release, open         | E                            | X           | □           | The named button           |
| Aim                         | Right mouse button           | LT          | L2          | Aim button                 |
| Throw                       | Left mouse button            | RT          | R2          | Hold, then let go          |
| Back to checkpoint          | R                            | B           | ◯           | Checkpoint button          |
| Start over, in a Time Trial | Shift+R                      | LB+B        | L1+◯        | Restart, in the Pause Menu |
| Pause                       | Esc                          | Menu        | Options     | Button at top left         |

The game shows the same list under Options, for the device in use. Which Course Play starts is chosen in the Course Editor (`/level-editor`, only under `npm run dev`) with **Make active**.

## Time Trial

Play offers two modes: **Decorate the Tree**, and **Time Trial**, a race to every Star with a leaderboard and ghosts. The times live in a [Neon](https://neon.com) Postgres database. Put its pooled connection string in `.env.local` as `NEON_CONNECTION_STRING` (and in Vercel's environment variables), then run `npm run db:tables` once. Without it the Time Trial still plays, but nothing is ranked.

## Tuning and debugging

Under `npm run dev` the Leva panel in the top-right corner holds every tuning slider (lighting, foliage, orbs, bloom, ambient occlusion) and a **Debug** toggle that shows light helpers and the GPU time per frame. Values saved from the **Tuning** folder are written to `public/tuning.json`. The panel is hidden in production.

## Scripts

| Script                                          | What it does                                       |
| ----------------------------------------------- | -------------------------------------------------- |
| `npm run dev`                                   | Start the dev server                               |
| `npm run build`                                 | Build for production                               |
| `npm run check`                                 | Type check, lint and check formatting              |
| `npm run format`                                | Fix lint issues and format every file              |
| `npm run db:tables`                             | Create the Time Trial's tables in the database     |
| `npm run models:compress -- <in.glb> <out.glb>` | Compress a model (KTX2 textures, meshopt geometry) |

## Project docs

- [`CONTEXT.md`](./CONTEXT.md): the glossary of project terms
- [`CLAUDE.md`](./CLAUDE.md): architecture, conventions and constraints
- [`docs/adr`](./docs/adr): architecture decisions
