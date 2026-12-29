import { gamepadTouched, type GamepadState } from "./gamepad"
import type { HeldKeys } from "./useHeldKeys"

export type InputDevice = "keyboard" | "xbox" | "playstation" | "touch"

export type DeviceLabels = Record<InputDevice, string>

export const inputDevice = { current: "keyboard" as InputDevice }

export function followInputDevice(keys: HeldKeys, gamepad: GamepadState) {
  if (gamepad.family && gamepadTouched(gamepad)) inputDevice.current = gamepad.family
  else if (keys.size > 0) inputDevice.current = "keyboard"
}
