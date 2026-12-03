import type { GamepadButton, GamepadState } from "./gamepad"
import type { DeviceLabels, InputDevice } from "./inputDevice"
import type { HeldKeys } from "./useHeldKeys"

export type InputButton = {
  keys: readonly string[]
  gamepad: GamepadButton
  labels: DeviceLabels
}

export type ButtonPress = { held: boolean; pressed: boolean }

export function isButtonHeld(button: InputButton, keys: HeldKeys, gamepad: GamepadState) {
  return button.keys.some((key) => keys.has(key)) || gamepad.pressed(button.gamepad)
}

export function buttonLabel(button: InputButton, device: InputDevice) {
  return button.labels[device]
}

export function createButtonPress(): ButtonPress {
  return { held: false, pressed: false }
}

export function followButton(press: ButtonPress, held: boolean) {
  if (held && !press.held) press.pressed = true
  press.held = held
}

export function takePress(press: ButtonPress) {
  const pressed = press.pressed
  press.pressed = false
  return pressed
}
