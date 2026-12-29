# Thrown Crates and Gift Boxes fly under Rapier

The Plunger flies its own arc (ADR 0006) so that its Cup meets the world square and its Ball cannot pull it off the Throw Path. A Crate or a Gift Box has no Cup to aim and nothing tied to it, so at the Let-go it simply becomes a Loose Prop: a dynamic Rapier body given the Throw's velocity and a gentle tumble (Leva Props `throwSpin`), which Rapier flies, bounces and rests. Under the world's gravity and with no damping, its center follows the very arc the Throw Path draws until it first touches something; the Throw Path casts the box's own shape along that arc, so it ends where the box's sides would first touch, not where its center would.

## Considered Options

- **A scripted arc like the Plunger's, handing it to Rapier at the first hit.** Rejected: it adds a second flight mode to keep in step with the Throw Path, makes the box fly stiffly without tumbling, and buys nothing, since there is no face that has to land square.

## Consequences

- A thrown box pushes and knocks over Loose Props, Balls and Loose Plungers in its way, unlike a flying Plunger, which only ends its flight on them.
- A thrown Prop must keep no linear damping (or the Throw Path must model it), or it falls short of the line.
- It never sticks: it is Loose from the moment it leaves the hands.
