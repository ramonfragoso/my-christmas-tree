import type { GamepadState } from "@/input/gamepad"
import type { DeviceLabels } from "@/input/inputDevice"
import { MOUSE_PRIMARY, MOUSE_SECONDARY, type HeldKeys } from "@/input/useHeldKeys"

const TRIGGER_PRESSED = 0.5

export const AIM_LABELS: DeviceLabels = {
  keyboard: "Right mouse",
  xbox: "LT",
  playstation: "L2",
  touch: "Aim",
}

export const THROW_LABELS: DeviceLabels = {
  keyboard: "Left mouse",
  xbox: "RT",
  playstation: "R2",
  touch: "Throw",
}

export function isAimPressed(keys: HeldKeys, gamepad: GamepadState) {
  return keys.has(MOUSE_SECONDARY) || gamepad.leftTrigger > TRIGGER_PRESSED
}

export function isThrowPressed(keys: HeldKeys, gamepad: GamepadState) {
  return keys.has(MOUSE_PRIMARY) || gamepad.rightTrigger > TRIGGER_PRESSED
}
