import type { InputAxis } from "@/input/inputAxis"

export const STRAFE: InputAxis = {
  negativeKeys: ["KeyA", "ArrowLeft"],
  positiveKeys: ["KeyD", "ArrowRight"],
  gamepad: (gamepad) => gamepad.leftStick.x,
}

export const WALK: InputAxis = {
  negativeKeys: ["KeyS", "ArrowDown"],
  positiveKeys: ["KeyW", "ArrowUp"],
  gamepad: (gamepad) => gamepad.leftStick.y,
}
