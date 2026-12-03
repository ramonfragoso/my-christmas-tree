# My christmas tree

A Christmas Tree you customize in a cozy Room, built with React Three Fiber, WebGPU and Rapier physics.

## Language

Add each term here as it is introduced, with the words to _Avoid_.

- **Tree**: the Christmas tree in the middle of the Room: a stack of Levels around the Trunk, with a Star on top and Orbs placed on it. Leva Tree moves, scales and turns it. _Avoid_: model, pine, christmas tree (in code).
- **Level**: one cone of foliage, a copy of the `tree_level` node of `public/models/christmas_tree.glb`. Each Level is 0.85× the size of the one below, rises by its height ÷ 2.3 above it (so they overlap) and is turned by a random angle kept for its place in the stack. The Tree has at least 3 Levels (`FEWEST_LEVELS`) and no upper limit. _Avoid_: layer, tier, floor, section.
- **Foliage**: the one shared physical material of every Level: the alien-flesh texture set in `public/textures/alien`, with sheen, iridescence and a displacement map, tuned in Leva Foliage. _Avoid_: tree material, tree texture, leaves.
- **Trunk**: `trunk_Baked001` in the Room model, standing in the Tree's center. _Avoid_: stem, log (that is the Fireplace's).
- **Star**: the topper spinning above the highest Level: one of four Star kinds (5 Point Star, 6 Point Star, Mario Star, Staryu, all meshes in the Room model) or none. Chosen in the Menu; choosing the shown one again removes it. _Avoid_: topper, tip.
- **Orb**: a bauble on the Tree, one of eight Orb kinds in `public/models/orbs.glb` (red, glitter, trees, bells, stars, gold, silver, wool). The Menu calls them Spheres (kept from the first version). _Avoid_: ball, ornament, sphere (in code).
- **Orb Placement**: one placed Orb: its kind, the point on a Level where it was clicked and that surface's normal. The Orb's center sits one Orb radius out along the normal, so it touches the Level. _Avoid_: sphere data, instance.
- **Placing**: choosing an Orb kind in the Menu, then clicking a Level to place it there. Clicks on anything but a Level, and clicks too close to another Orb (1.5 Orb radii between centers), place nothing. _Avoid_: placement mode, click spheres.
- **Preview**: the half-transparent Orb that follows the pointer over the Levels while Placing; it stays put where another Orb would be closer than 2 Orb radii. _Avoid_: ghost, cursor orb.
- **Chain**: the links an Orb hangs from (`chain_pin001` and `chain001`–`chain004` in the Orb model), joined by rope joints. Only the Orb Lab hangs Orbs from a Chain so far. _Avoid_: string, hook, rope (that is the joint).
- **Orb Lab**: the `/sphere` page: one red Orb with its Chain falling onto a platform under Rapier physics, shown as wireframe (Leva Orb Lab `wireframe`), and an Apply Force button. Work in progress toward hanging Chains on the Tree. _Avoid_: sphere page, playground, test page.
- **Room**: everything around the Tree from `christmas_scenery.glb`: the Floor, the mat under the Tree and the Trunk. It has no walls, window, shelf, Painting or Fireplace; the page background shows beyond the Floor. _Avoid_: scenery (outside the file name), environment, background, house.
- **Floor**: the oak floor of the Room model (`floor_Baked001`, about 10 m square) repeated in a 10 × 10 grid, one instanced draw call (`FLOOR_TILES_PER_SIDE`). The original tile keeps its place under the Tree, so the grid reaches one tile further on its negative x and z sides. _Avoid_: ground, plane, terrain.
- **Roof Shadow**: an invisible 20 m plane 9 m up that only casts shadows: it shades the Moonlight over the Floor tile under the Tree (left from the walled Room). _Avoid_: ceiling, roof.
- **Ball**: one of 10 plain colored spheres of random size (0.15 to 0.5 m radius) dropped around the Tree at startup, bouncing on the Floor and on each other under Rapier. Not an Orb: it is never placed on the Tree. _Avoid_: orb, sphere (in code).
- **Interact**: the button that acts on whatever is in reach: E or the gamepad's west button (X, □). Of every Interactable in reach the nearest wins; something the Player carries takes the button over until released. _Avoid_: action button, use, activate.
- **Interactable**: anything Interact can act on, with its reach and its Interact Prompt. Balls are the first. _Avoid_: usable, pickup.
- **Interact Prompt**: the box at the bottom of the screen naming the button and what it does, shown while an Interactable is in reach or something is carried. _Avoid_: tooltip, hint, ball prompt.
- **Grab**: the Interaction with a Ball: Interact picks up the nearest Ball within 1 m; it floats just above the Player's head, walking along, until Interact releases it. _Avoid_: pick up, hold.
- **Aim**: holding right mouse (pointer locked) or LT, with or without a Ball: the Follow Camera moves over the Player's shoulder with its own field of view, look sensitivity and Walk speed. Releasing it cancels any Charge and the Player keeps the Ball. Without a Ball, aiming shows the crosshair and nothing else. While aiming, Interact does nothing. _Avoid_: zoom, scope, target mode.
- **Throw**: releasing left mouse (pointer locked) or RT while aiming launches the carried Ball along the Follow Camera's look direction. A Throw held for less than the tap time goes at the minimum speed. _Avoid_: shoot, fire, toss.
- **Charge**: holding the Throw button past the tap time, up to 2 seconds: the launch speed rises from the minimum to the maximum and the view zooms in further. It stays full until released. _Avoid_: power, wind-up.
- **Throw Bar**: the bar showing the Charge, visible only once the Charge starts. _Avoid_: power bar, meter.
- **Throw Path**: the dotted line of the Ball's flight at the current Charge, from the Player's hand to the first impact (Floor, wall or roof), ending in the landing ring. Bounces are not shown. _Avoid_: trajectory, laser, guide.
- **Moonlight**: the cyan directional light, the only light that casts shadows. _Avoid_: sun, directional light.
- **Fire Light** and **Ember Light**: the orange and the red point lights where the fireplace was, swaying up and down and back and forth against each other (Leva Lighting `swayRange`, `swaySpeed`). **Fill Light**: the still warm point light high in the far corner. _Avoid_: point light 1, point light 3.
- **Player**: the capsule the viewer moves around the Floor, 1.6 m tall (Leva Player `capsuleRadius` sets its thickness). It stands on the Floor and on Courses, pushes Balls without standing on them, and walks through the Tree. It falls under its own gravity, not the world's. Falling below 20 m under the Floor puts it back at the Spawn (in front of the Tree when no Course is played). _Avoid_: character, avatar, hero, user.
- **Walk**: moving the Player with WASD, the arrow keys or the gamepad's left stick, relative to where the Follow Camera faces. Speed builds up and dies down over a short time instead of snapping, and turning back costs time; the slightest stick tilt walks at a minimum speed. In the air the Player steers with less grip. _Avoid_: move, run.
- **Jump**: Space or the gamepad's south button (A, ✕). Holding it reaches the highest jump, a tap the lowest; gravity eases at the peak while held and grows on the way down, up to a top fall speed. Keeping it held does not jump again on landing. _Avoid_: hop, leap.
- **Coyote Time**: a short moment after walking off an edge in which Jump still works as if on the ground. Never after a Jump. _Avoid_: grace period, late jump.
- **Jump Buffer**: a Jump pressed a moment before landing, kept and done on landing. _Avoid_: early jump, input queue.
- **Ledge Grab**: falling past a ledge whose top is between the Player's chest and just above its head catches the Player, hanging by the edge. From there Jump is a normal Jump; Walking away from the wall drops. Never while carrying a Ball. _Avoid_: edge grab, hang, climb.
- **Ledge Assist**: a ledge top just under the Player's waist, met in the air, lifts the Player onto it. Works while carrying a Ball. _Avoid_: step up, mantle, edge snap.
- **Blob Shadow**: the soft dark circle under the Player on the first surface below it, shrinking and fading as the Player rises. The Player's only shadow: it casts none from the Moonlight. _Avoid_: drop shadow, fake shadow, decal.
- **Look**: orbiting the Follow Camera around the Player with the mouse (pointer locked by a click on the canvas, freed with Esc) or the gamepad's right stick. _Avoid_: aim, rotate camera.
- **Follow Camera**: the third-person camera a few meters behind and above the Player, looking at a point at chest height (Leva Camera `distance`, `lookHeight`, `shoulder`, `fov`). It never goes below the Floor. _Avoid_: tree camera, orbit controls, chase cam.
- **Course**: grey Pieces and a Spawn on the Floor for trying Walk, Jump and the ledges, saved as one JSON file in `public/courses` (its file name is the Course's slug). The Course Picker plays one; the Course Editor makes and changes them. _Avoid_: level (that is the Tree's), stage, map, greybox, obstacle course, test area.
- **Piece**: one Box, Ramp or Cylinder of a Course, with its position, rotation in degrees, size in meters and an optional shade. Pieces are solid: the Player stands on them. _Avoid_: block, object, prop, brush, obstacle.
- **Ramp**: a wedge Piece rising toward its back (−z before rotation), its slope as steep as its height over its depth. _Avoid_: slope, incline, tilted box.
- **Spawn**: where the Player starts on a Course and which way it faces; falling off the Course puts it back there. _Avoid_: start, spawn point, checkpoint.
- **Course Label**: text lying on the Floor of a Course, such as "2 m gap". Kept in the Course file; the Course Editor shows them but does not edit them yet. _Avoid_: sign, caption.
- **Playtest Course**: the first Course (`playtest-course.json`), converted from the old hard-coded one: steps of growing height, Ramps from 15° to 60°, gaps from 2 to 5 m, a 6 m tower and a 2.2 m ceiling, to the right of the Tree.
- **Course Picker**: the Course buttons under Customize Tree on the Loading Screen; choosing one plays that Course, with the Player at its Spawn. Customize Tree plays none. _Avoid_: level select, menu.
- **Course Editor**: the `/level-editor` page, only under `npm run dev`: choose a Course or make a new one, then change it in Edit and try it in Play without reloading. _Avoid_: level editor (outside the URL), builder, tool.
- **Edit** and **Play**: the Course Editor's two modes, switched with P. Edit freezes the Player and flies the Fly Camera; Play gives the Player back, at the Spawn or where the Fly Camera is, with the Follow Camera. _Avoid_: build mode, test mode, preview.
- **Fly Camera**: the Course Editor's free camera in Edit: right mouse held turns it, WASD moves it, Q and E lower and raise it, Shift speeds it up. _Avoid_: editor camera, free cam, noclip.
- **Gizmo**: the arrows, rings and handles on the selected Piece or Spawn that Move, Turn or Size it with the mouse, snapping to the grid (Leva Course Editor). _Avoid_: handles, manipulator, transform controls (outside code).
- **Menu**: the red and green buttons, on the left on wide screens and at the bottom on narrow ones: Levels, Spheres, Star and Hide Controls. _Avoid_: toolbar, sidebar, HUD, UI.
- **Loading Screen**: the dark overlay with the percentage and the green bar, then "Ready to Customize!", the Customize Tree button and the Course Picker (in the Course Editor, its Course chooser instead). _Avoid_: splash, preloader.
- **Warm-up**: the last part of loading: every drawable is shown to the camera in batches so WebGPU compiles its shaders before the Loading Screen offers Customize Tree. _Avoid_: precompile, prewarm.
- **Tuning**: the Leva sliders, saved to `public/tuning.json`. Only for the developer: the panel is hidden outside `npm run dev`. _Avoid_: debug UI, controls (for Leva), settings.
- **Debug**: the Leva Debug toggle: light helpers, physics colliders in the Orb Lab and the GPU time readout. _Avoid_: dev mode.
- **Model**: a `.glb` file in `public/models`. Load it with `useModel`; it may be compressed (KTX2 textures, meshopt geometry) with `npm run models:compress`. _Avoid_: asset, mesh file.
