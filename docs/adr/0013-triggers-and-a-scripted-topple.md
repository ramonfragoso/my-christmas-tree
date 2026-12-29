# Triggers, and a Topple that is scripted, not physics

The tutorial's bridge, 17 Platforms standing 50 m tall, must fall onto the spawn's cylinder once three Targets have each been hit by a thrown Plunger, then stay put to be walked on. Each Target is tied to the bridge by a Tether.

A Course now holds `triggers`: a When (a Condition) and a Then (an Action), both naming Selection Groups. Groups are stored on the items (as before), so a Trigger survives adding and deleting items. There is one Condition (Targets Hit) and one Action (Topple); new kinds are added when a level needs them, not ahead.

The Topple is scripted. The End Pose is saved as one rigid move of the group (`rotation`, `offset`, so p′ = R·p + t), and the Hinge is worked out from it: any rigid move is a turn about one line plus a slide along it (Chasles). The group turns about that line like a toppling rod: its angular acceleration comes from how fast its middle drops as it turns, the moment of inertia of a rod about its end, and Leva Topple `gravityScale`, after a small push. At the End Pose it bounces back with Leva Topple `bounceKeep` of its turning speed until a bounce would lift it less than `restAngle`. During the fall the Platforms are kinematic and in their own collision group, which the Player's queries leave out, so they pass through the Player. When they land they turn fixed again and the Player is pushed out of them along the shortest way.

The Tethers are real Rapier rope joints between a Target and whatever body holds the Tether Point, so the falling bridge drags and swings the Targets.

## Considered Options

- **Count a Target only when a Plunger sticks to its disc.** Tried first and rejected: a hit on the planks knocks the Target off its base uncounted, and a Target dangling from its Tether is too hard to hit again, so the Player was stuck. Any touch by a thrown Plunger counts.
- **Let Rapier drop the bridge.** Rejected: 17 dynamic Platforms with joints between them would wobble, could miss the cylinder, and could fall into the void.
- **Author the Hinge by hand.** Rejected: the Gizmo turns about the group's box center, so a separate Hinge tool would be needed. Working it out from the End Pose needs no extra authoring, and the editor draws the line it found.
- **Blend from start to End Pose.** Rejected: a 50 m tower would swim through the air instead of falling.
- **Let the Tethers pay out during the Topple.** Rejected by the owner, who wanted the Targets dragged and swinging; a top speed, CCD and a stiffer Plunger hold keep them from being lost.

## Consequences

- Only Props topple; a Piece in the toppled group stays where it is, because Pieces are drawn from the Course's data, not from bodies.
- An End Pose that is not a fall (a pure slide, or a turn that lifts the group) gives a Hinge that looks wrong in the editor; fix the pose.
- A Trigger fires once per Play and nothing resets a toppled group except playing the Course again.
- The Tether Point is saved as a world point. Moving the bridge in the editor does not move it; tie it again.
