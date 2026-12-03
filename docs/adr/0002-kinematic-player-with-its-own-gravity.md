# Kinematic Player with its own gravity

The Player was a dynamic Rapier body: Walk set its horizontal velocity every frame and the world's gravity pulled it down. For Jump, Coyote Time, Ledge Grab and Ledge Assist, ramps and steps, we made it a kinematic body moved by Rapier's character controller, inside the fixed physics step, with a velocity the Player code owns entirely: Walk acceleration, its own gravity (eased at the peak, stronger when falling, with a top fall speed), and grounded state from the controller's own result. The world's gravity stays −9.81 for the Balls.

## Considered Options

- **Keep the dynamic body.** Rejected: per-Player gravity curves would fight the world's gravity through `gravityScale` and counter-forces, ramps make it slide and corners catch it, and knowing whether it stands on something needs a ground ray every frame anyway.
- **Move it per render frame.** Rejected: jump heights would change with the frame rate; the fixed 60 Hz step keeps them the same on a slow laptop and a 144 Hz screen, with presses latched between steps.

## Consequences

- Nothing pushes the Player: Balls are obstacles it pushes with impulses on contact, and they never count as ground.
- Slopes, steps and snapping to the ground are the controller's settings (Leva Walk), not physics materials.
