import type { GamepadState } from "@/input/gamepad"
import { MOUSE_PRIMARY, MOUSE_SECONDARY, type HeldKeys } from "@/input/useHeldKeys"

const TRIGGER_PRESSED = 0.5

export function isAimPressed(keys: HeldKeys, gamepad: GamepadState) {
  return keys.has(MOUSE_SECONDARY) || gamepad.leftTrigger > TRIGGER_PRESSED
}

export function isThrowPressed(keys: HeldKeys, gamepad: GamepadState) {
  return keys.has(MOUSE_PRIMARY) || gamepad.rightTrigger > TRIGGER_PRESSED
}
