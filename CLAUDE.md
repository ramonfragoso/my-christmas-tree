# My christmas tree

A Christmas Tree customizer built with Next.js 15, React 19, React Three Fiber, WebGPU and Rapier physics. The viewer adds or removes Levels, picks a Star and places Orbs on the Tree, optionally plays a Course (grey Pieces saved as JSON), on a wide Floor under Moonlight, where a capsule Player Walks, Jumps and grabs ledges with a third-person Follow Camera, on keyboard and mouse or gamepad. The `/sphere` page is the Orb Lab, where Orbs hang from a Chain under physics. The `/level-editor` page (dev only) is the Course Editor.

The project follows the patterns of its sibling project 6AM (`/home/ramon/6AM`): same libraries and versions, feature folders, Leva Tuning with saved defaults, the WebGPU canvas with a WebGL fallback, the counted Loading Screen with Warm-up, TSL post-processing and the same lint and format rules. When adding something 6AM already solved, look there first.

**Read `CONTEXT.md` before naming anything.** Use its terms in code, UI text and conversation, and avoid the words listed under _Avoid_.

## Commands

- `npm run dev`: dev server on http://localhost:3000
- `npm run check`: type check, ESLint and Prettier check. Run it before calling any work done.
- `npm run format`: ESLint autofix, then Prettier
- `npm run build`: production build
- `npm run models:compress -- <input.glb> <output.glb>`: KTX2 textures and meshopt geometry (see Models)
- `<blender> -b <file.blend> --python tools/blender/export_player_model.py [-- --subdiv 1 --ao-samples 128 --ao-distance 0.15 --output <path>]`: export the selected objects as the Player Model to `public/models/player.glb`, compressed (see Models). Headless only: save the `.blend` with the objects selected first; it refuses to run inside the Blender UI.

There is no test suite yet.

## Structure

Code is organized by feature, not by kind of file. `src/app` holds only routing.

| Folder               | Holds                                                                                                                                                                                                                                                    |
| -------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/app`            | `layout.tsx`, `page.tsx` (server component: lists the assets and Courses, renders `Customizer`), `sphere/page.tsx`, `level-editor/page.tsx`, the tuning and Course APIs                                                                                  |
| `src/world`          | `Customizer` (client boundary: Loading Screen with the Course Picker, Menu, lazy `World`), `WorldCanvas` (canvas and the shared scene), `World` (the game's extras), `WebGPUCanvas`, Leva                                                                |
| `src/loading`        | The Loading Screen: the asset list, counted downloads, `LoadingBoundary`, the Warm-up that compiles the scene in batches                                                                                                                                 |
| `src/models`         | `useModel` (KTX2 and meshopt ready, reuses the counted downloads), `useModelPart`, `partOf`/`nodeOf`                                                                                                                                                     |
| `src/tree`           | The Tree: Levels (`levelCount` store, `stackLevels`), Foliage material, Leva Tree, Foliage                                                                                                                                                               |
| `src/stars`          | The Star: the four kinds, the chosen Star store, the spinning Star and `starSpot` (height, measured from the top Level)                                                                                                                                  |
| `src/orbs`           | Orbs: kinds, the Placing stores, aiming at Levels, the Preview, placed Orbs, spacing rules, Leva Orbs                                                                                                                                                    |
| `src/orbLab`         | The Orb Lab: an Orb hanging from its Chain with rope joints under Rapier, Leva Orb Lab                                                                                                                                                                   |
| `src/room`           | The Room: the mat and Trunk, the instanced Floor grid, Roof Shadow, the Floor's collider (`FloorCollider`, one box over the whole grid)                                                                                                                  |
| `src/lights`         | Moonlight, Fire, Ember and Fill Lights, their sway, Leva Lighting; the Key Light and Hemisphere Light with environment and shadow settings (`RenderLights`, Leva Render / Lights), `keyLight`                                                            |
| `src/camera`         | The Follow Camera: its orbit position behind the Player (`followPosition`), its follow damping (`dampFollow`), Leva Camera                                                                                                                               |
| `src/player`         | The Player: kinematic Rapier capsule moved by the character controller (`playerMotion`), Walk (`walking`), Look, the Player Model and its facing, Leva Player and Walk                                                                                   |
| `src/jump`           | Jump: the Jump button, the arc (`jumpArc`: rise, cut, peak and fall gravity), Leva Jump                                                                                                                                                                  |
| `src/ledges`         | Ledge Grab and Ledge Assist: the two-ray `probeLedge`, Leva Ledges, the Debug guides and ray lines                                                                                                                                                       |
| `src/blobShadow`     | The Blob Shadow: one ray down and one TSL gradient quad, Leva Blob Shadow                                                                                                                                                                                |
| `src/animeFace`      | The Anime Face: Face Parts and Expressions as data, the SDF shaders in TSL (`faceShaders`), `AnimeFace` (meshes, per-face uniforms, the gameplay API), the head fit, Leva Face                                                                           |
| `src/skin`           | The Skin: `PlayerSkin` (per-Player uniforms, materials and settings, the customization API), colors derived from one skin color, the Wrap, PBR and Toon ramp lighting models, Leva Character / Skin                                                      |
| `src/interact`       | Interact: the button, the nearest-wins Interactable registry, `useInteract`, the Interact Prompt                                                                                                                                                         |
| `src/courses`        | Courses as data: the format and its parser (`course.ts`), reading and writing `public/courses` (`courseFiles.ts`, server only), `CoursePieces` (one instanced mesh per shape), `CourseColliders`, Course Labels, the chosen Course and the Course Picker |
| `src/courseEditor`   | The Course Editor: client boundary `CourseEditor`, the draft and its undo history, Edit and Play, the Fly Camera, the Gizmo, the Spawn marker, toolbar, panel, shortcuts, Leva Course Editor                                                             |
| `src/input`          | Copied from 6AM: `readGamepad`, `InputAxis`/`readAxis`, `useHeldKeys`, pointer lock; plus `InputButton` (press latching) and `inputDevice`                                                                                                               |
| `src/balls`          | The Balls: random physics spheres, Grab as an Interactable (`useBallGrabbing`, `ballHold`), their prompts                                                                                                                                                |
| `src/throwing`       | Aim and Throw: `aimState`, Leva Aim, `useBallThrowing`, the Throw Path, Crosshair and Throw Bar                                                                                                                                                          |
| `src/menu`           | The Menu and its submenus (Levels, Spheres, Star), `Button`                                                                                                                                                                                              |
| `src/postprocessing` | WebGPU `RenderPipeline`: Bloom and ambient occlusion (GTAO), both off by default                                                                                                                                                                         |
| `src/render`         | Leva Render / Color: output color space, tone mapping and exposure applied live (`RenderColor`), `refreshMaterials`                                                                                                                                      |
| `src/tuning`         | `useTuningControls` (Leva with saved defaults), Save/Revert buttons, `public/tuning.json`, `fallbackTuning.json`                                                                                                                                         |
| `src/debug`          | `IN_DEVELOPMENT`, the Debug toggle, the `slider` helper for Leva, the GPU time readout                                                                                                                                                                   |
| `src/events`         | `eventChannel` (emit/listen) and `valueStore` (a value with `get`, `set` and a `use` hook)                                                                                                                                                               |
| `tools/models`       | `compress-model.mjs` (`npm run models:compress`)                                                                                                                                                                                                         |
| `tools/blender`      | `export_player_model.py`: the Player Model from the selected objects in Blender                                                                                                                                                                          |
| `tools/browser`      | `launch-chrome.sh` and `drive.mjs`: a WebGPU-capable Chrome driven over CDP, for checking anything visual                                                                                                                                                |

New features get their own folder (for example `src/snow` or `src/gifts`) with their components and hooks together.

## State

- **Viewer state lives in stores, not in Leva**: Levels (`tree/levelCount.ts`), the chosen Star (`stars/stars.ts`), the chosen Orb and the Orb Placements (`orbs/orbPlacing.ts`). Each is a `valueStore` read with a `use…` hook in components or with a plain getter inside `useFrame` and event handlers. The Menu changes them; the scene reacts. See `docs/adr/0001-viewer-state-in-stores-tuning-in-leva.md`.
- The chosen Course (`courses/chosenCourse.ts`) is viewer state too; `playCourse` also moves the Player's Spawn there. The Course Editor's draft (`courseEditor/courseDraft.ts`) is a store of immutable Courses, so undo and redo keep whole Courses.
- **Per-frame values are plain module objects** written by one feature and read by another inside `useFrame`, without re-rendering: `starSpot.height` is written every frame by the Tree (`useStarAboveTree`, from the top Level's bounding box) and read by the Star.
- Orb Placements hold world-space points but are drawn inside the Tree's group, so they match only while Leva Tree keeps its default transform (as in the first version).

## Loading

- **Instant screen**: `app/page.tsx` (a static server component) lists every file under `public/basis`, `public/models` and `public/textures` with its size (`listSceneAssets`, read at build time; missing folders count as empty) and renders `Customizer`, the client boundary. The Loading Screen and the Menu are server-rendered; `World` (the 3D code) comes through `next/dynamic` with `ssr: false`, so its chunk downloads while the screen is already up. Anything dropped into those folders is downloaded at startup and counted.
- **Downloads** (`loading/downloads.ts`): on hydration every listed file is fetched at once (basis first, then largest first) and every byte counted. `useModel` parses the downloaded bytes instead of fetching again (`DownloadedGLTFLoader`, `DownloadedKTX2Loader`), and falls back to a normal fetch for unlisted URLs (the Orb Lab, which has no Loading Screen). Textures loaded with three's `TextureLoader` (the Foliage) fetch again, from the browser cache.
- **Courses**: the same server components read `public/courses/*.json` (`listCourses`, checked by `parseCourse`) and pass them down; no Course is fetched at runtime. A Course chosen after the Warm-up compiles its Piece meshes on first use.
- **Waiting for the scene**: every `Suspense` in the scene is a `LoadingBoundary`, which counts itself while its fallback shows. Use it for any new boundary, or the Loading Screen can finish before what it holds has loaded.
- **Warm-up** (`useWarmUp`, `sceneReveal.ts`): once downloads are done and no boundary waits, the scene is shown to the camera in up to 24 batches, one per frame, through camera layers, so WebGPU compiles every pipeline before Customize Tree appears. Then it waits for 12 smooth frames (or 12 s). Things mounted later (a Star kind not chosen yet, the Preview, new Orbs) still compile on first use, which takes a moment on WebGPU.
- **Progress**: downloads 80 %, parsing `.glb`/`.ktx2` 5 %, Warm-up batches 12 %, smooth frames 3 %. The bar eases toward it and never goes back; at 100 % it waits 0.3 s and shows "Ready to Customize!".

## Models

- Models live in `public/models`, textures in `public/textures`. Load Models with `useModel(url)` (never drei's `useGLTF`, which would bypass the counted downloads) and take meshes with `partOf(nodes, url, name)` or `useModelPart`, which throw a clear error when a node is missing.
- Parts are drawn by their geometry alone, so a node's own transform is ignored unless the code applies it.
- **Compression**: `npm run models:compress -- <in.glb> <out.glb>` dedups and prunes, encodes textures to KTX2 with the `ktx` CLI (ETC1S for color and data, UASTC for normal maps, mipmaps, sizes rounded up to a multiple of 4, which WebGPU requires for block-compressed textures), and compresses geometry with meshopt. It quantizes only normals and tangents: quantized positions move a dequantize transform into the node, which the parts would ignore. Encodes are cached in `node_modules/.cache/compress-model`. The first time a Model with textures is compressed it copies three's basis transcoder into `public/basis`, which `useModel` needs for KTX2. The Models are not compressed yet (about 66 MB, `christmas_scenery.glb` alone 44 MB); the painting goes from 827 KB to 158 KB with about 2 % brightness change. Check every compressed Model in the browser before replacing the original.
- **The Player Model** (`player.glb`) is exported from Blender, not hand-placed: `tools/blender/export_player_model.py` runs headless on a saved `.blend`. It copies the selected objects (the `head` mesh must be among them) with Mirror applied, adds Subdivision Surface (`--subdiv`, default 1: 1,628 to 6,624 triangles), shades them smooth, and bakes Cycles ambient occlusion (`--ao-samples`, `--ao-distance` in game meters) into a linear float color attribute `AO`, exported as `COLOR_0`; nothing else is baked. It wraps the copies in a `player` root node that puts the feet at the origin and scales the model to `PLAYER_HEIGHT` (measured after subdivision), turns an emission-only material into a lit base color (metalness 0, roughness 1), then runs `npm run models:compress`. The original objects and the file are left as they were. `PlayerModel` draws a clone of the whole scene (`SkeletonUtils.clone`, ready for a rig), so node transforms apply, unlike the parts; `dressPlayerModel` turns off the `vertexColors` that GLTFLoader enables for `COLOR_0`, because the Skin reads the AO itself.

## Rendering

- `WebGPUCanvas` (`world/`) creates `three/webgpu`'s `WebGPURenderer` (WebGL 2 fallback when no WebGPU adapter, `reversedDepthBuffer`, antialias) and `extend`s R3F with `three/webgpu`, so JSX materials become node materials. Use node materials and TSL, never `ShaderMaterial`, GLSL or WebGL-only post-processing (`@react-three/postprocessing` does not work with WebGPU; that is why the SSAO attempt failed).
- The canvas is transparent (`alpha: true`): the page background (`--background` in `globals.css`, white or near-black with the system theme) shows where the Room is open. Keep it unless the look should change.
- Shadows are `"percentage"` (PCF). three r186 removed `PCFSoftShadowMap`.
- **Post-processing** (`postprocessing/`): Leva Bloom and Ambient Occlusion, both off. While both are off nothing changes: R3F renders directly. Turning one on builds a `RenderPipeline` (`createPostProcessing`) that takes over rendering at `useFrame` priority 1: the scene pass, GTAO through `builtinAOContext` (it darkens only ambient and indirect light, from a normal pre-pass), then Bloom added on top, keeping the scene's alpha. Toggling an effect rebuilds the pipeline and disposes the old one; every other value is a uniform set in place.
- **Render / Color** (`render/`) sets the renderer's output color space, tone mapping and exposure live; its defaults are R3F's (sRGB, ACES Filmic, 1). WebGPU tone-maps the whole frame in one output pass and ignores `material.toneMapped`, so Render / Color `face parts follow tone mapping` off instead pre-compensates the Anime Face's colors with the inverse of the current tone mapper (Linear, Reinhard, Cineon, ACES Filmic; AgX and Neutral cannot be inverted and keep following).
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
- `"use client"` only at the client boundaries: `world/Customizer.tsx`, `orbLab/OrbLab.tsx` and `courseEditor/CourseEditor.tsx`.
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
- **Physics**: `WorldCanvas` wraps the colliders (Floor, Course), the Player and the Balls in Rapier's `<Physics>` (60 Hz fixed step at `PHYSICS_STEP_PRIORITY`, interpolated). Input is read every frame at `READ_INPUT_PRIORITY` and button presses are latched (`InputButton`) until a physics step takes them; Interact runs at `INTERACT_PRIORITY`, carrying at `CARRY_PRIORITY`, both before the step. The Follow Camera runs at the default priority 0, after it, so it sees interpolated positions. The Tree, Star and placed Orbs have no colliders. Positive `useFrame` priorities take over rendering; only post-processing uses one.
- **The Player** is a kinematic body moved by Rapier's character controller inside the physics step (`useBeforePhysicsStep`), with its own gravity: see `docs/adr/0002-kinematic-player-with-its-own-gravity.md`. Its queries and the scenery rays (ledges, Blob Shadow) only see fixed colliders (`solidScenery`), so Balls are pushed by the solver but never stood on. `playerSpot` carries its state (feet, velocity, grounded, hanging, carrying) to other features.
- **Spawn and holding the Player** (`player/playerSpawn.ts`): `playerSpawn` is where the Player starts and respawns; `setPlayerSpawn` changes it, `placePlayerAtSpawn` moves the Player there on the next physics step, `freezePlayer` stops its motion and the Follow Camera (the Course Editor's Edit). `usePlayerMovement` calls `holdPlayer` before each step; that is the only hook into the Player code.
- **Courses** render one `InstancedMesh` per shape (Box, Ramp, Cylinder) with one shared material, their capacity growing in steps of 32, and one fixed body with a collider per Piece (cuboid, convex hull, cylinder). A Piece's collider is keyed by its transform, so an edit replaces only that collider.
- **The Anime Face** (`animeFace/`) is the prototype in `docs/anime-face-reference.html` ported to the game: same SDFs, constants, Expressions and timings, with every per-frame ease `f` turned into `1 - (1 - f) ^ (dt × 60)`. `attachPlayerFace` (`player/playerFace.ts`) is the one place that hangs it on the `head` node and turns its front (+z) to the model's front (−z); move it to the head bone once there is a rig. The face root is scaled to the head radius, so the prototype's unit-head numbers apply unchanged. Gameplay drives it through `AnimeFace`: `setExpression`, `setEffect`, `setMouth`, `blink`, `setLook`, `setLookMode`, `update(dt, camera)`, `dispose`; Leva Face calls the same methods, and `subscribe` keeps the panel showing the face's state. Leva Face Expression, Effects and Mouth are left out of Save (`leaveUnsaved`); placements, Global, Head fit and Look are tuning. Its materials set `toneMapped = false`, but r186's WebGPU renderer tone-maps the whole frame in its output pass, so ACES still shifts the face colors (white shows as 227).
- **The Skin** (`skin/`): every Player has one `PlayerSkin` whose single material (one per shading mode, swapped on `mesh.material`) draws its `body`, `head` and `ears`; the hair keeps the Model's material. All of the look comes from one skin color: shadow, warm zone, terminator and rim colors are derived in sRGB HSL whenever a setting changes and uploaded as that Player's uniforms; the painted texture only adds its brightness relative to the authored skin tone (`paintDetail`). The Wrap and Toon ramp models light the shadow side and part of the ambient (`ambientWarmth`) with the shadow color. Gameplay and a future customization UI use `setSkinColor`, `getSkinSettings` and `applySkinSettings`; Leva Character / Skin drives the same API, and `subscribe` keeps the panel in step. The Skin reads the Key Light's direction from `keyLight`, written each frame by `RenderLights`.
- Placed Orbs are static meshes. The physics Orb with its Chain (`HangingOrb`) lives in the Orb Lab until it works on the Tree (the Tree has no colliders yet, so a dynamic Orb would fall through it).
- **Input** works like 6AM: never branch on the device per action; describe each control as an `InputAxis` (keys plus a gamepad reader) and read it with `readAxis`. Gamepads are polled with `readGamepad()` inside `useFrame` and only appear after a button press with the page open. Buttons are named by position: Jump is south (A, ✕), Interact is west (X, □). Space is kept from the page (no scrolling or clicking a focused Menu button). The pointer locks on a canvas click only while no Orb kind is chosen (`canLockPointer`), and choosing one frees it, so Placing still clicks where the cursor is.

## Courses and the Course Editor

- A Course is `public/courses/<slug>.json`: `name`, `spawn` (`position` of the feet, `yaw` in degrees, 0 faces −z), `pieces` (`shape` box, ramp or cylinder; `position` is the center of its bounds, `rotation` Euler XYZ in degrees, `size` in meters, optional `shade` like `#6c7177`; a Cylinder's depth follows its width) and `labels` (`text`, `position` on the Floor). The file keeps one Piece per line (`formatCourse`); `public` is not Prettier-checked.
- `/level-editor` and `PUT /api/courses/<slug>` only work under `npm run dev`: the page is a 404 and the route answers 403 in a production build. The route checks the slug and the Course with `parseCourse` before writing.
- Save in the editor (Ctrl+S) writes the file; check it in like code. A new Course's slug comes from its name; renaming later keeps the file name.
- In the editor, keys are ignored while a text or number field has focus, and only P works in Play, so the game's keys stay the game's. Letter shortcuts (W/E/R) are ignored while right mouse is held for the Fly Camera.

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
   - A real gamepad connected to the machine drives every Chrome window; replace `navigator.getGamepads` with `() => []` before checking movement.
   - The window is off-screen and unfocused, so `focus()` and `blur()` fire no events; send `Emulation.setFocusEmulationEnabled` over CDP before testing form fields.
   - The Course Editor warns before leaving a Course with unsaved changes, so a `goto` then waits on a `beforeunload` dialog.
   - Leva's Tuning Save is the first button whose text is "Save"; pick the editor's buttons more precisely, or press Ctrl+S.
   - After a WebGPU validation error or a lost device (`A valid external Instance reference no longer exists`) the Chrome GPU process can stay broken even for WebGL. Restart that Chrome before trusting more results.
3. Confirm the canvas renders and the console has no errors. Turn on Debug in the Leva panel to see light helpers and the GPU time.
