# Machine Plungers are made ahead and recycled

A Plunger Machine can be used forever, and a spit must not stutter. A Plunger is two rigid bodies, three colliders, a rope joint, a simulated Rope and an instance in several meshes, and mounting one in the middle of the game means a React commit, new bodies and possibly new pipelines.

So a Course with a Plunger Machine mounts all the Plungers it may ever need with the Course (Leva Plunger Machine `maxPlungers`, 30, shared by every machine). They wait as fixed sensors far below the world. A spit only moves one, changes its body type and picks its Ball Kind. When none is spare, the oldest Machine Plunger that is not carried or flying is taken back, even if the Player is standing on it. Plungers placed in the Course are never taken.

Nothing inside the machine is simulated. The Plunger and its Ball follow a script with the planks that push them, and physics takes over once each has cleared the front.

## Considered Options

- **Mount a Plunger on each spit.** Rejected: it mounts bodies and rebuilds the Ropes' mesh mid-game, and the cost of the living ones grows without end.
- **Park the spares with `setEnabled(false)`.** Rejected: Rapier 0.19 crashed in `world.step` after a few spits, when disabled bodies tied by a joint were enabled again.
- **A physical cage with one open side.** Rejected: a Ball almost as wide as the hole could jam in it, and nobody can see the inside for more than a moment.

## Consequences

- `maxPlungers` is read when the Plungers mount, so a change applies on the next Play.
- The machine's size is fixed at export from the Ball's tuned radius. A bigger Ball will clip through the hole until the Props are exported again.
- A Plunger spat by a machine sticks to a Target but does not count for a Trigger until the Player throws it.
