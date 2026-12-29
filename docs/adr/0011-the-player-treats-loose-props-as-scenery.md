# The Player treats Loose Props as scenery

The Player's character controller, its ledge rays and the Blob Shadow see only the still world (ADR 0002): Balls and Loose Plungers are pushed aside but never stood on. Crates are meant to be stacked and climbed, so Loose Props join the Player's scenery although they are dynamic bodies: the controller stands on them and pushes them by walking into them (with impulses, as heavy as Leva Props `playerPush`), the ledge rays find their edges for the Ledge Grab and the Ledge Assist, and the Blob Shadow falls on them. A Loose Prop knocked away while the Player hangs from it drops the Player, through the same check that lets go when the capsule is blocked. Balls and Loose Plungers stay outside the Player's scenery.

## Considered Options

- **Stand on them, but no ledges.** Rejected: a Crate is climbed by its edge like any Piece; refusing the Ledge Grab only because it could move would feel arbitrary.
- **Treat them like Balls, pushed and never stood on.** Rejected: stacking and climbing Crates is the point of having them.

## Consequences

- Loose Props have their own collision group, included in the Player's queries, so a Prop being thrown or carried can be left out of them.
- Standing on a light Prop while walking can shove it along under the Player; its mass (Leva Props) is the remedy, not a special case.
- A stack of Crates the Player stands on can be knocked over by a thrown one, taking the Player down with it.
