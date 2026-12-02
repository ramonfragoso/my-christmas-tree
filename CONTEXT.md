# My christmas tree

A Christmas Tree you customize in a cozy Room, built with React Three Fiber, WebGPU and Rapier physics.

## Language

Add each term here as it is introduced, with the words to _Avoid_.

- **Tree**: the Christmas tree in the middle of the Room: a stack of Levels around the Trunk, with a Star on top and Orbs placed on it. Leva Tree moves, scales and turns it. _Avoid_: model, pine, christmas tree (in code).
- **Level**: one cone of foliage, a copy of the `tree_level` node of `public/models/christmas_tree.glb`. Each Level is 0.85× the size of the one below, rises by its height ÷ 2.3 above it (so they overlap) and is turned by a random angle kept for its place in the stack. The Tree has at least 3 Levels (`FEWEST_LEVELS`) and no upper limit. _Avoid_: layer, tier, floor, section.
- **Foliage**: the one shared physical material of every Level: the alien-flesh texture set in `public/textures/alien`, with sheen, iridescence and a displacement map, tuned in Leva Foliage. _Avoid_: tree material, tree texture, leaves.
- **Trunk**: `trunk_Baked001` in the Room model, standing in the Tree's center. Its height counts toward the height the Tree Camera frames. _Avoid_: stem, log (that is the Fireplace's).
- **Star**: the topper spinning above the highest Level: one of four Star kinds (5 Point Star, 6 Point Star, Mario Star, Staryu, all meshes in the Room model) or none. Chosen in the Menu; choosing the shown one again removes it. _Avoid_: topper, tip.
- **Orb**: a bauble on the Tree, one of eight Orb kinds in `public/models/orbs.glb` (red, glitter, trees, bells, stars, gold, silver, wool). The Menu calls them Spheres (kept from the first version). _Avoid_: ball, ornament, sphere (in code).
- **Orb Placement**: one placed Orb: its kind, the point on a Level where it was clicked and that surface's normal. The Orb's center sits one Orb radius out along the normal, so it touches the Level. _Avoid_: sphere data, instance.
- **Placing**: choosing an Orb kind in the Menu, then clicking a Level to place it there. Clicks on anything but a Level, and clicks too close to another Orb (1.5 Orb radii between centers), place nothing. _Avoid_: placement mode, click spheres.
- **Preview**: the half-transparent Orb that follows the pointer over the Levels while Placing; it stays put where another Orb would be closer than 2 Orb radii. _Avoid_: ghost, cursor orb.
- **Chain**: the links an Orb hangs from (`chain_pin001` and `chain001`–`chain004` in the Orb model), joined by rope joints. Only the Orb Lab hangs Orbs from a Chain so far. _Avoid_: string, hook, rope (that is the joint).
- **Orb Lab**: the `/sphere` page: one red Orb with its Chain falling onto a platform under Rapier physics, shown as wireframe (Leva Orb Lab `wireframe`), and an Apply Force button. Work in progress toward hanging Chains on the Tree. _Avoid_: sphere page, playground, test page.
- **Room**: everything around the Tree: walls and their details, floor, the mat under the Tree, shelf, window, Fireplace, Painting and Window Glass, from `christmas_scenery.glb`, `fireplace.glb`, `painting.glb` and `glass.glb`. It is open on one side: the page background shows through there. _Avoid_: scenery (outside the file name), environment, background, house.
- **Fireplace**: `fireplace.glb`: the fireplace, its logs and three **Flames**, meshes that glow with an emissive material (Leva Fire). The Flames only brighten themselves; the Fire Light lights the Room. _Avoid_: fire (for the whole fireplace).
- **Painting**: `painting.glb`, the framed dogs-playing-poker picture above the Fireplace. _Avoid_: picture, frame (alone).
- **Window Glass**: `glass.glb`, the glowing pane inside the window, a transmissive physical material (Leva Window Glass). It casts no shadow, so the Moonlight comes through the window. _Avoid_: glass (alone), window (that is the frame in the Room model).
- **Roof Shadow**: an invisible 20 m plane at the ceiling that only casts shadows, so the Moonlight enters only through the window. _Avoid_: ceiling, roof.
- **Moonlight**: the cyan directional light from outside the window, the only light that casts shadows; its panes of light fall on the mat and the Tree. _Avoid_: sun, directional light.
- **Fire Light** and **Ember Light**: the orange and the red point lights at the Fireplace, swaying up and down and back and forth against each other (Leva Lighting `swayRange`, `swaySpeed`). **Fill Light**: the still warm point light high in the far corner. _Avoid_: point light 1, point light 3.
- **Tree Camera**: the orbit camera that frames the Tree's full height (Levels plus Trunk) and eases toward the new framing when Levels are added or removed, keeping the zoom the viewer chose. _Avoid_: camera controller, orbit.
- **Menu**: the red and green buttons, on the left on wide screens and at the bottom on narrow ones: Levels, Spheres, Star and Hide Controls. _Avoid_: toolbar, sidebar, HUD, UI.
- **Loading Screen**: the dark overlay with the percentage and the green bar, then "Ready to Customize!" and the Customize Tree button. _Avoid_: splash, preloader.
- **Warm-up**: the last part of loading: every drawable is shown to the camera in batches so WebGPU compiles its shaders before the Loading Screen offers Customize Tree. _Avoid_: precompile, prewarm.
- **Tuning**: the Leva sliders, saved to `public/tuning.json`. Only for the developer: the panel is hidden outside `npm run dev`. _Avoid_: debug UI, controls (for Leva), settings.
- **Debug**: the Leva Debug toggle: light helpers, physics colliders in the Orb Lab and the GPU time readout. _Avoid_: dev mode.
- **Model**: a `.glb` file in `public/models`. Load it with `useModel`; it may be compressed (KTX2 textures, meshopt geometry) with `npm run models:compress`. _Avoid_: asset, mesh file.
