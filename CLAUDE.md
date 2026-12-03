# My christmas tree

A Christmas Tree customizer built with Next.js 15, React 19, React Three Fiber, WebGPU and Rapier physics. The viewer adds or removes Levels, picks a Star and places Orbs on the Tree, on a wide Floor under Moonlight, where a capsule Player Walks, Jumps and grabs ledges with a third-person Follow Camera, on keyboard and mouse or gamepad. The `/sphere` page is the Orb Lab, where Orbs hang from a Chain under physics.

The project follows the patterns of its sibling project 6AM (`/home/ramon/6AM`): same libraries and versions, feature folders, Leva Tuning with saved defaults, the WebGPU canvas with a WebGL fallback, the counted Loading Screen with Warm-up, TSL post-processing and the same lint and format rules. When adding something 6AM already solved, look there first.

**Read `CONTEXT.md` before naming anything.** Use its terms in code, UI text and conversation, and avoid the words listed under _Avoid_.

## Commands

- `npm run dev`: dev server on http://localhost:3000
- `npm run check`: type check, ESLint and Prettier check. Run it before calling any work done.
- `npm run format`: ESLint autofix, then Prettier
- `npm run build`: production build
- `npm run models:compress -- <input.glb> <output.glb>`: KTX2 textures and meshopt geometry (see Models)

There is no test suite yet.

## Structure

Code is organized by feature, not by kind of file. `src/app` holds only routing.

| Folder               | Holds                                                                                                                                      |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| `src/app`            | `layout.tsx`, `page.tsx` (server component: lists the assets, renders `Customizer`), `sphere/page.tsx`, the tuning API                     |
| `src/world`          | `Customizer` (client boundary: Loading Screen, Menu, lazy `World`), `World` (canvas and scene), `WebGPUCanvas`, Leva                       |
| `src/loading`        | The Loading Screen: the asset list, counted downloads, `LoadingBoundary`, the Warm-up that compiles the scene in batches                   |
| `src/models`         | `useModel` (KTX2 and meshopt ready, reuses the counted downloads), `useModelPart`, `partOf`/`nodeOf`                                       |
| `src/tree`           | The Tree: Levels (`levelCount` store, `stackLevels`), Foliage material, Leva Tree, Foliage                                                 |
| `src/stars`          | The Star: the four kinds, the chosen Star store, the spinning Star and `starSpot` (height, measured from the top Level)                    |
| `src/orbs`           | Orbs: kinds, the Placing stores, aiming at Levels, the Preview, placed Orbs, spacing rules, Leva Orbs                                      |
| `src/orbLab`         | The Orb Lab: an Orb hanging from its Chain with rope joints under Rapier, Leva Orb Lab                                                     |
| `src/room`           | The Room: the mat and Trunk, the instanced Floor grid, Roof Shadow, the Floor's collider (`FloorCollider`, one box over the whole grid)    |
| `src/lights`         | Moonlight, Fire, Ember and Fill Lights, their sway, Leva Lighting                                                                          |
| `src/camera`         | The Follow Camera: its orbit position behind the Player (`followPosition`), its follow damping (`dampFollow`), Leva Camera                 |
| `src/player`         | The Player: kinematic Rapier capsule moved by the character controller (`playerMotion`), Walk (`walking`), Look, Leva Player and Walk      |
| `src/jump`           | Jump: the Jump button, the arc (`jumpArc`: rise, cut, peak and fall gravity), Leva Jump                                                    |
| `src/ledges`         | Ledge Grab and Ledge Assist: the two-ray `probeLedge`, Leva Ledges, the Debug guides and ray lines                                         |
| `src/blobShadow`     | The Blob Shadow: one ray down and one TSL gradient quad, Leva Blob Shadow                                                                  |
| `src/interact`       | Interact: the button, the nearest-wins Interactable registry, `useInteract`, the Interact Prompt                                           |
| `src/playtest`       | The Playtest Course: instanced grey boxes, their colliders and floor labels; dev only or `?playtest`, Leva Playtest                        |
| `src/input`          | Copied from 6AM: `readGamepad`, `InputAxis`/`readAxis`, `useHeldKeys`, pointer lock; plus `InputButton` (press latching) and `inputDevice` |
| `src/balls`          | The Balls: random physics spheres, Grab as an Interactable (`useBallGrabbing`, `ballHold`), their prompts                                  |
| `src/throwing`       | Aim and Throw: `aimState`, Leva Aim, `useBallThrowing`, the Throw Path, Crosshair and Throw Bar                                            |
| `src/menu`           | The Menu and its submenus (Levels, Spheres, Star), `Button`                                                                                |
| `src/postprocessing` | WebGPU `RenderPipeline`: Bloom and ambient occlusion (GTAO), both off by default                                                           |
| `src/tuning`         | `useTuningControls` (Leva with saved defaults), Save/Revert buttons, `public/tuning.json`, `fallbackTuning.json`                           |
| `src/debug`          | `IN_DEVELOPMENT`, the Debug toggle, the `slider` helper for Leva, the GPU time readout                                                     |
| `src/events`         | `eventChannel` (emit/listen) and `valueStore` (a value with `get`, `set` and a `use` hook)                                                 |
| `tools/models`       | `compress-model.mjs` (`npm run models:compress`)                                                                                           |
| `tools/browser`      | `launch-chrome.sh` and `drive.mjs`: a WebGPU-capable Chrome driven over CDP, for checking anything visual                                  |

New features get their own folder (for example `src/snow` or `src/gifts`) with their components and hooks together.

## State

- **Viewer state lives in stores, not in Leva**: Levels (`tree/levelCount.ts`), the chosen Star (`stars/stars.ts`), the chosen Orb and the Orb Placements (`orbs/orbPlacing.ts`). Each is a `valueStore` read with a `use…` hook in components or with a plain getter inside `useFrame` and event handlers. The Menu changes them; the scene reacts. See `docs/adr/0001-viewer-state-in-stores-tuning-in-leva.md`.
- **Per-frame values are plain module objects** written by one feature and read by another inside `useFrame`, without re-rendering: `starSpot.height` is written every frame by the Tree (`useStarAboveTree`, from the top Level's bounding box) and read by the Star.
- Orb Placements hold world-space points but are drawn inside the Tree's group, so they match only while Leva Tree keeps its default transform (as in the first version).

## Loading

- **Instant screen**: `app/page.tsx` (a static server component) lists every file under `public/basis`, `public/models` and `public/textures` with its size (`listSceneAssets`, read at build time; missing folders count as empty) and renders `Customizer`, the client boundary. The Loading Screen and the Menu are server-rendered; `World` (the 3D code) comes through `next/dynamic` with `ssr: false`, so its chunk downloads while the screen is already up. Anything dropped into those folders is downloaded at startup and counted.
- **Downloads** (`loading/downloads.ts`): on hydration every listed file is fetched at once (basis first, then largest first) and every byte counted. `useModel` parses the downloaded bytes instead of fetching again (`DownloadedGLTFLoader`, `DownloadedKTX2Loader`), and falls back to a normal fetch for unlisted URLs (the Orb Lab, which has no Loading Screen). Textures loaded with three's `TextureLoader` (the Foliage) fetch again, from the browser cache.
- **Waiting for the scene**: every `Suspense` in the scene is a `LoadingBoundary`, which counts itself while its fallback shows. Use it for any new boundary, or the Loading Screen can finish before what it holds has loaded.
- **Warm-up** (`useWarmUp`, `sceneReveal.ts`): once downloads are done and no boundary waits, the scene is shown to the camera in up to 24 batches, one per frame, through camera layers, so WebGPU compiles every pipeline before Customize Tree appears. Then it waits for 12 smooth frames (or 12 s). Things mounted later (a Star kind not chosen yet, the Preview, new Orbs) still compile on first use, which takes a moment on WebGPU.
- **Progress**: downloads 80 %, parsing `.glb`/`.ktx2` 5 %, Warm-up batches 12 %, smooth frames 3 %. The bar eases toward it and never goes back; at 100 % it waits 0.3 s and shows "Ready to Customize!".

## Models

- Models live in `public/models`, textures in `public/textures`. Load Models with `useModel(url)` (never drei's `useGLTF`, which would bypass the counted downloads) and take meshes with `partOf(nodes, url, name)` or `useModelPart`, which throw a clear error when a node is missing.
- Parts are drawn by their geometry alone, so a node's own transform is ignored unless the code applies it.
- **Compression**: `npm run models:compress -- <in.glb> <out.glb>` dedups and prunes, encodes textures to KTX2 with the `ktx` CLI (ETC1S for color and data, UASTC for normal maps, mipmaps, sizes rounded up to a multiple of 4, which WebGPU requires for block-compressed textures), and compresses geometry with meshopt. It quantizes only normals and tangents: quantized positions move a dequantize transform into the node, which the parts would ignore. Encodes are cached in `node_modules/.cache/compress-model`. The first time a Model with textures is compressed it copies three's basis transcoder into `public/basis`, which `useModel` needs for KTX2. The Models are not compressed yet (about 66 MB, `christmas_scenery.glb` alone 44 MB); the painting goes from 827 KB to 158 KB with about 2 % brightness change. Check every compressed Model in the browser before replacing the original.

## Rendering

- `WebGPUCanvas` (`world/`) creates `three/webgpu`'s `WebGPURenderer` (WebGL 2 fallback when no WebGPU adapter, `reversedDepthBuffer`, antialias) and `extend`s R3F with `three/webgpu`, so JSX materials become node materials. Use node materials and TSL, never `ShaderMaterial`, GLSL or WebGL-only post-processing (`@react-three/postprocessing` does not work with WebGPU; that is why the SSAO attempt failed).
- The canvas is transparent (`alpha: true`): the page background (`--background` in `globals.css`, white or near-black with the system theme) shows where the Room is open. Keep it unless the look should change.
- Shadows are `"percentage"` (PCF). three r186 removed `PCFSoftShadowMap`.
- **Post-processing** (`postprocessing/`): Leva Bloom and Ambient Occlusion, both off. While both are off nothing changes: R3F renders directly. Turning one on builds a `RenderPipeline` (`createPostProcessing`) that takes over rendering at `useFrame` priority 1: the scene pass, GTAO through `builtinAOContext` (it darkens only ambient and indirect light, from a normal pre-pass), then Bloom added on top, keeping the scene's alpha. Toggling an effect rebuilds the pipeline and disposes the old one; every other value is a uniform set in place.
- **GPU time**: Leva Debug `gpuTime` (with Debug on) reads three's GPU timestamps; compare a feature by toggling it and reading the difference.

## Performance

- **Never re-create meshes or materials on a tuning change.** Keep object counts stable and update uniforms and material properties in place (`material.setValues`, `color.set`), as the Foliage does. A new material compiles a new pipeline, which stalls WebGPU.
- Level copies are made once per place in the stack and reused when Levels are removed and added back; they share one geometry and the one Foliage material.
- Apply physical material values in their declared order: `reflectivity` is a setter that overwrites `ior`, so the later one wins (the Foliage ends up with the `ior` its `reflectivity` gives, as in the first version).
- Avoid transmission on materials: it renders the scene a second time. Prefer alpha blending for glass.
- **Lights**: every light is compiled into every lit shader, so adding or removing a light recompiles the scene. Keep the light count fixed and change intensity instead.
- Allocate vectors and matrices once (`useMemo`, refs, module scratch objects), never per frame.

## Conventions

- **Zero comments.** Express intent through names, extracted functions and named constants. Explanations of tuning values go in Leva hints (the last argument of `slider`). The lint rule only allows `eslint-disable` directives.
- **Hooks hold the logic**; components stay mostly markup.
- **"Tuning" means Leva sliders.** Each feature owns one `use<Feature>Tuning` hook, built with `useTuningControls` (never `useControls` directly) so saved values from `public/tuning.json` become the defaults. The app fetches that file statically over `src/tuning/fallbackTuning.json`; copy `public/tuning.json` over the fallback before a deploy if the tuning changed. Save in the Leva "Tuning" folder writes the file through `PUT /api/tuning`, which only works under `npm run dev`. Leva holds tuning only, never viewer state.
- **Development only**: `IN_DEVELOPMENT` (`debug/development.ts`) is true only under `npm run dev`. Outside it the Leva panel is hidden and Debug is off whatever `tuning.json` says. Gate any new debug feature on it.
- **Debug visuals** (light helpers, physics colliders) are gated by `useDebugMode()`.
- Named exports everywhere, except the default exports Next.js requires in `src/app`.
- `"use client"` only at the client boundaries: `world/Customizer.tsx` and `orbLab/OrbLab.tsx`.
- `@/` imports across folders, relative imports within a folder.
- Magic numbers become named constants.

## Formatting

Prettier (no semicolons, 100 columns) plus ESLint. The Claude Code hook `.claude/hooks/format-edited-file.sh` runs ESLint autofix and Prettier on every file Claude edits, and reports remaining lint errors back.

- Objects and type literals with 4 or more properties go one per line; up to 3 stay inline. ESLint enforces this.
- If `object-curly-newline` keeps failing on an inline type annotation, extract a named type.
- ESLint deliberately allows `any` and unused variables. Do not turn those rules back on.

## Constraints

- Versions match 6AM: three 0.186, R3F 9.8, drei 10.7, Rapier 2.2, Leva 0.10.1, Next 15.3.8, React 19.2. Upgrade both projects together.
- The dev server uses webpack, not Turbopack (Turbopack runs worse on the owner's machine). Do not add `--turbopack`.
- Next.js stays on 15.3 until an upgrade is done as its own task (it shows in `npm audit`).
- Leva must stay at 0.10.1 or later: in 0.10.0, slider hints crash the panel.
- `world/identitySwizzle.ts` drops the `swizzle: "rgba"` that three r186 puts on every WebGPU texture view, which pre-151 Chromium builds reject. Remove it once three stops sending it.
- R3F 9.8 logs "THREE.Clock: This module has been deprecated"; it is R3F's, not ours.
- **Physics**: `World` wraps the colliders (Floor, Playtest Course), the Player and the Balls in Rapier's `<Physics>` (60 Hz fixed step at `PHYSICS_STEP_PRIORITY`, interpolated). Input is read every frame at `READ_INPUT_PRIORITY` and button presses are latched (`InputButton`) until a physics step takes them; Interact runs at `INTERACT_PRIORITY`, carrying at `CARRY_PRIORITY`, both before the step. The Follow Camera runs at the default priority 0, after it, so it sees interpolated positions. The Tree, Star and placed Orbs have no colliders. Positive `useFrame` priorities take over rendering; only post-processing uses one.
- **The Player** is a kinematic body moved by Rapier's character controller inside the physics step (`useBeforePhysicsStep`), with its own gravity: see `docs/adr/0002-kinematic-player-with-its-own-gravity.md`. Its queries and the scenery rays (ledges, Blob Shadow) only see fixed colliders (`solidScenery`), so Balls are pushed by the solver but never stood on. `playerSpot` carries its state (feet, velocity, grounded, hanging, carrying) to other features.
- Placed Orbs are static meshes. The physics Orb with its Chain (`HangingOrb`) lives in the Orb Lab until it works on the Tree (the Tree has no colliders yet, so a dynamic Orb would fall through it).
- **Input** works like 6AM: never branch on the device per action; describe each control as an `InputAxis` (keys plus a gamepad reader) and read it with `readAxis`. Gamepads are polled with `readGamepad()` inside `useFrame` and only appear after a button press with the page open. Buttons are named by position: Jump is south (A, ✕), Interact is west (X, □). Space is kept from the page (no scrolling or clicking a focused Menu button). The pointer locks on a canvas click only while no Orb kind is chosen (`canLockPointer`), and choosing one frees it, so Placing still clicks where the cursor is.

## Verifying changes

1. Run `npm run check`.
2. For anything visual, run `npm run dev` and look at it in a browser with WebGPU. The Chrome DevTools MCP browser and headless Chrome have no GPU adapter, so drive a real Chrome window:
   - `tools/browser/launch-chrome.sh [port]` (run it in the background) opens Chrome 155 with WebGPU flags, a separate profile and remote debugging on port 9333, placed off-screen.
   - `node --experimental-websocket tools/browser/drive.mjs 9333 steps.json` runs a JSON list of steps: `{"op":"viewport","width":1600,"height":900}`, `{"op":"goto","url":"http://localhost:3000/"}`, `{"op":"waitFor","expr":"…"}`, `{"op":"eval","expr":"…"}`, `{"op":"move","x":800,"y":450}`, `{"op":"wait","ms":1000}`, `{"op":"shot","path":"/abs/path.png"}` and `{"op":"logs"}` (console messages and exceptions since the last `logs`). Read the screenshots to check them.
   - Wait for the Loading Screen with `{"op":"waitFor","expr":"[...document.querySelectorAll('button')].some(b => b.textContent.includes('Customize Tree'))"}` and click it from an `eval`.
   - Click the canvas with a DOM event from an `eval` (`canvas.dispatchEvent(new MouseEvent('click', {clientX, clientY, bubbles: true}))`), not a CDP mouse press: while a CDP button is held, the real cursor sends stray pointer moves that spin the Follow Camera.
   - Walk by dispatching keys from an `eval` (`window.dispatchEvent(new KeyboardEvent('keydown', {code: 'KeyW'}))`, then `keyup`). Fake a gamepad by replacing `navigator.getGamepads` with a function returning `[{id, connected: true, mapping: 'standard', axes: [leftX, leftY, rightX, rightY], buttons}]` (stick y is negative up).
   - Leva inputs have the path as id: `document.getElementById('Bloom.enabled').click()`.
   - The lights sway, so compare brightness over several frames, not one.
   - After a WebGPU validation error or a lost device (`A valid external Instance reference no longer exists`) the Chrome GPU process can stay broken even for WebGL. Restart that Chrome before trusting more results.
3. Confirm the canvas renders and the console has no errors. Turn on Debug in the Leva panel to see light helpers and the GPU time.
