# The Tree is fixed so its collider can be baked

Plungers stick to the Levels, so the Tree needs a collider that follows the visible surface: a convex hull per Level sits meters off it in the grooves between lobes, and a triangle mesh per Level keeps every part buried where the Levels pass into each other. We fixed the Tree instead: always 6 Levels (the Menu's Levels submenu and the `levelCount` store are gone), each turned 0.618 of a full turn further than the one below instead of a random angle per session, at the `levelSpacing` saved in `public/tuning.json`. `export_tree.py` builds that exact stack in Blender with the Snow on top, joins it with an exact Boolean union, keeps only the outer shell and exports it as `tree_collider`, one triangle mesh (about 80,000 triangles) that the Player, the Balls, the Plungers and the Throw Path all touch. The Player's Level Bounce takes the surface's own normal, so bounces off a lobe's flank go partly sideways.

## Considered Options

- **A convex hull per Level.** Kept at first for the Player alone; dropped once the baked mesh existed, since one collider is simpler and costs about the same per step.
- **A triangle mesh per Level, any count and any turn.** Worked, at about 110,000 triangles and a 14 ms build for each Level added from the Menu; rejected once the Tree was fixed.
- **Cutting each Level separately** (its underside and the tip covered by the Level above). Rejected: it only works if those parts stay covered at every turn, which the hollows under the Levels do not.

## Consequences

- `LEVEL_COUNT`, `LEVEL_SQUASH`, `LEVEL_SHRINK`, `LEVEL_RISE_DIVISOR` and the golden-angle turns live in both `src/tree/levelStack.ts` and `tools/blender/export_tree.py`: keep them in step.
- Changing Leva Tree `levelSpacing` moves the drawn Levels but not the collider until the Tree is exported again. The other Leva Tree values apply to the collider at runtime.
- The hollow under each Level stays in the collider: at spacing 1 the hems do not rest on the Levels below, so it is open to the outside.
