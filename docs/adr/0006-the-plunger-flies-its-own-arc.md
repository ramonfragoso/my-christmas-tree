# The Plunger flies its own arc

A thrown Plunger must fly Cup first and land exactly where the Throw Path ends, like an arrow, and stick only when its Cup meets the still world square enough. So in flight it is not a free Rapier body: each physics step the Plunger code moves it along the ballistic arc of its launch (the same arc the Throw Path draws, under the world's gravity), turns the Cup along its velocity, and casts its box from where it was to where it goes. The cast's hit gives the contact point, the surface normal and the face that touched; a hit on the Cup's end face within the sticking angle, against a fixed collider, makes it a Stuck Plunger, anything else hands it to Rapier as a Loose Plunger with its velocity at that moment. The Ball, tied by its Rope, trails behind and never pulls the Plunger off its arc.

## Considered Options

- **A dynamic body with its rotation turned along its velocity every step.** Rejected: contacts resolve inside the step, so the Plunger would already have bounced or spun when the code saw the hit, and the Ball's pull on the rope joint would bend the arc away from the Throw Path.
- **A dynamic body with continuous collision detection and collision events.** Rejected for the same reasons: the events come after the solver has acted, without the face that touched.

## Consequences

- The Throw Path is exact: it and the flight are the same arc.
- A flying Plunger does not push anything; Balls and the Player in its way only end its flight (it goes Loose).
- The box cast runs once per physics step per flying Plunger, and nothing runs for a Stuck one.
