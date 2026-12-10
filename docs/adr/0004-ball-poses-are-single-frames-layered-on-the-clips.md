# The Ball poses are single frames layered on the clips

The Carry Pose, the Aim Pose and the forward end of the Throw Whip are not animations. `ball_idle`, `ball_run` and `aim_initial` are copies of `idle` and `run` in which only one or two frames were posed (frame 1, and frame 10 of `aim_initial`); the game reads just those frames. Each pose is stored as its difference from the same frame of the clip it was copied from (`PoseLayer`) and added, by a weight, on top of whatever the idle, the Run and the Jump Animation are showing. The arms are the exception: they take the pose outright, because a difference added to the Run's swinging arms swings with them and rocked the Ball back and forth. The Charge Bend has no pose at all: it is a formula.

## Considered Options

- **Bake full clips in Blender.** A script would write the frame-1 offset onto every frame of `ball_idle` and `ball_run`, and the game would switch clips. Rejected: the Aim Pose, the Charge Bend and the Throw Whip need a pose driven by a number (the Charge from 0 to 1, a snap that overshoots and swings back), which a clip cannot give, so layering was needed anyway; and a baked `ball_run` duplicates `run`, to be re-baked after every change to it.
- **three's additive actions on the mixer.** Rejected: an additive action cannot take a weight below 0 or above 1, and the Throw Whip needs both.

## Consequences

- Blender shows each pose only on its own frame. The carried Run can only be judged in the game.
- The other frames of the three actions are leftovers of the clip they were copied from and are never read. Posing another frame changes nothing until the code is told which frame it is (`POSE_MARKS`).
- A change to `idle` or `run` carries over to the Carry by itself.
- The layers ignore bone scale, so the squash that `aim_initial` inherited from the first frame of `run` does not show.
- `ball_run` and `aim_initial` face backwards like `run`; the exporter turns them with it (`POSED_ON_THE_RUN`, `POSED_ON_THE_SPOT`). An action re-posed facing the front must leave those lists.
- Hips and legs take a pose only while the Player Model stands; walking or in the air the legs keep the Run or the Jump Animation and only the upper body takes the Aim Pose and the Throw Whip. There the torso takes the pose outright and is turned back to its standing lean, because the Run's own spine arch added to the pose bent it twice.
- In the carried Run the feet do not follow the posed legs: they keep the plain Run's steps and the legs stretch to reach them. The pose's leg offsets were made for one frame and left the feet floating on the others.
