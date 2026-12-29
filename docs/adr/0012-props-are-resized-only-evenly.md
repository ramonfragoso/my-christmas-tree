# Props are resized only evenly

A Piece is sized freely per axis because its Surface is laid by the shader from the Piece's size and never stretches (ADR 0009). A Prop's maps are baked onto its model: the Crate's beams and bolts, the Plank's grain, the Platform's posts, rails and grille. Sized per axis they would stretch, and a Crate would stop being the cube the hands hold by its sides. So a Prop is saved with one scale, the Gizmo's Size handles scale it evenly, and the export decides what scale 1 is: a Plank 3 m long, a Platform 2.5 m long (the Corner Platform by the same factor, so their ends meet), every other Prop as modeled next to the Player. A Plunger has no scale of its own: Leva Plunger `size` sizes them all, because its Cup, grip, carry spot and sticking face are tuned together.

## Considered Options

- **Per-axis sizes, like Pieces.** Rejected: every baked texture and modeled detail would stretch.
- **Even scale, plus a free length for Planks only.** Rejected for now: the grain would hide a longer Plank well, but one exception makes every Prop rule carry a special case.

## Consequences

- Course files save a single `scale` for a Prop and a `size` in meters for a Piece; allowing per-axis Prop sizes later means changing the format.
- A Prop's colliders scale with it, and its mass grows with the cube of its scale.
