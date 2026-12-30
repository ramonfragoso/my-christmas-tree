# The Active Course is mounted behind the Title Screen

Play starts one Course, chosen in the Course Editor. Mounting a Course and compiling its Pieces and Props blocks the page for several seconds, so the game mounts the Active Course from the start, lets the Warm-up compile it while the Loading Screen shows, and keeps it in the scene behind the Title Screen. Play then only moves the Player and the camera, half a second behind the Curtain.

The Course's Spawn may be hundreds of meters from the Tree, which is why a Curtain closes between the Title Screen and the game instead of the camera flying there.

## Considered options

- **Mount the Course on Play**: a shorter Loading Screen, but the Curtain stayed shut for 5 to 8 seconds under `npm run dev`, on every Play.
- **An `active` field in each Course file**: two files could both claim it. One file with the slug, `public/active-course.json`, cannot disagree with itself.

## Consequences

- Restart and going back to the Title Screen remount what can change (Props, Plungers, the Entrance) behind the Curtain, which takes longer than Play (about 4 seconds under `npm run dev`; their instanced meshes are kept, or it would be twice that); going back always leaves a fresh Course for the next Play.
- Offering several Courses to the player again would mean mounting the others on demand, with the wait that brings.
