# Touch is a virtual gamepad

Phones need Walk, Look, Jump, Interact, Aim and Throw on the screen. The Touch Controls write what the fingers do into `input/touchPad.ts`, and `readGamepad()` returns that state while a finger is using it. Every feature already reads the gamepad, so Jump's hold time, Coyote Time, the Jump Buffer, Ledge Grab, Charge and Throw work by touch with no code of their own, and stay the same when tuned.

## Considered options

- **ecctrl**: it is a character controller, and would replace the Player's kinematic motion with its ledges, Jump arc and Level Bounce. Its joystick and buttons can be used alone, but the joystick stays in one place and has no dead zone, a tap shorter than a frame is lost, and sliding off a button does not turn the camera.
- **A touch reader on every `InputAxis` and `InputButton`**: more places to touch for the same result, and the Throw triggers do not use them.

## Consequences

- One press or release is shown per frame, so very fast taps on a slow phone are late by a frame instead of lost.
- A real gamepad connected to a phone works while no finger is on the Touch Controls.
- Throw means Aim and Charge together. Aiming without charging needs the Aim button.
