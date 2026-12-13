# The Player Model hangs from its hands

Everywhere else the Player Model stands exactly on the capsule's feet. While the Player holds a ledge it does not: each hand is locked to its own point on the edge (Hand Hold) and the model's height is whatever lets the Hang Loop's own arm extension reach both wrists, so the body ends up a little below or above the capsule depending on the clip and on where the hands found the edge. The capsule, `hangHeight` and the rest of the Ledge Grab are untouched; only the height comes from the hands, and sideways the model stays on the capsule, which is centered between the hands (`findHold`) and already stands off the wall by its radius.

## Considered Options

- **Keep the model on the capsule and solve only the arms.** Rejected: the Hang Loop's body is not as long as the gap `hangHeight` leaves, so the elbows would bend to make up the difference and every ledge would show a half pull-up instead of the authored pose, with the clip's arms mostly overridden.
- **Retune `hangHeight` to fit the clip.** Rejected: it changes how the Ledge Grab plays (the Jump off the ledge starts lower) and ties a physics value to an animation that is still being edited.
- **Take all three axes from the hands.** Rejected: the clip's hands are only about 0.1 m in front of its hips, so the body would sit inside the wall the capsule keeps it out of.

## Consequences

- The Player Model and the Debug capsule do not line up on a ledge. That is not the sinking bug: that one was procedural bone edits piling up on a still pose, fixed by restoring the clip pose every frame.
- Editing the `hang` clip in Blender changes how far below the edge the body hangs, with no code or Tuning change.
- The feet can dip below the capsule's feet, so with a floor close under the ledge the leg solver lifts the ankles onto it.
- The Grab Bounce scales the model about the point between the wrists, not about the feet as the landing bounce does.
- On the grab the model eases from where it was last shown to under the hands (Leva Ledge Hands `swingInTime`), which is also what hides the capsule's one-step move to the ledge.
