# The Throw leaves from the Player Model's hands

A carried Ball is placed by the Player Model's animation, not by the capsule: it rides on the line from the chest through the posed hands, clear of the hair, moved up and down by the Ball Lag, and the arms are solved onto it. A Throw does not launch it at once either. Releasing the Throw button starts the Throw Whip with the Ball still in the hands, and the Ball flies from where it is shown when the hands reach the Let-go, a few frames later. So the start of the flight depends on the animation.

## Considered Options

- **One fixed release point over the capsule, launched on the frame of the Throw**, with the shown Ball sliding onto its real flight over a few frames. Rejected by the owner: the Ball and the hands would visibly part.
- **Launch at once from wherever the hands are.** Rejected: at a full Charge the Charge Bend holds the Ball behind the Player's back, so the flight would pass through the Player's own body and the Throw Path would start behind the Player and swing with the Charge.

## Consequences

- A Throw has up to about four frames between the button and the flight: the time the snap takes to bring the hands to the Let-go (Leva Throw Whip `snapTime`, `letGoAt`). Walking cannot cut that part short.
- The Throw Path starts at the Let-go as predicted for a standing Player Model, without Charge Bend or Ball Lag, so it holds still while the Charge fills. The real launch can be a few centimeters off it while walking or in the air; the aim point is the same.
- Changing the poses in Blender, or the Carry and Throw Whip Tuning, moves where a Throw starts.
- The Ball's physics body only follows the shown Ball during a Carry. The animation runs after the physics step, so the Balls draw the carried one where the animation put it (`SHOW_CARRIED_BALL_PRIORITY`), and the launch happens on the next step.
- If the animation never reports the Let-go, the Throw launches anyway after a short wait, so a Ball cannot stay stuck in the hands.
