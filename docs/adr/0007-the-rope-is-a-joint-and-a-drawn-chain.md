# The Rope is a joint and a drawn chain

The Rope between a Plunger's Handle and its Ball has two separate halves. For physics it is one Rapier rope joint (a maximum distance, like the Orb Lab's Chain) between the Plunger's body and the Ball's body: that alone gives the jolt and the swing when a Plunger sticks, and lets the Ball collide with the Floor, the Tree and other Balls. For looks it is a Verlet chain of about 16 points pinned to the Handle's end and to the Ball, falling under gravity with a few distance passes per frame, so it sags when slack and straightens when taut. Nothing collides with the drawn chain, not even the Player.

## Considered Options

- **A chain of Rapier bodies joined link to link.** Rejected: 16 bodies and joints per Plunger, ten Plungers, a solver that tangles and stretches long chains, and collisions nobody asked for.
- **Only the Verlet chain, pulling the Ball itself.** Rejected: the Ball would then be moved outside Rapier and fight its own contacts with the Floor and the Tree.

## Consequences

- The drawn Rope can pass through the Tree or the Player; only the Ball cannot.
- The rope joint's length and the chain's total length must stay the same value (the Rope's length tuning).
