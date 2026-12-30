import { valueStore } from "@/events/valueStore"
import { gamepadTouched, type GamepadState } from "./gamepad"
import type { HeldKeys } from "./useHeldKeys"

export type InputDevice = "keyboard" | "xbox" | "playstation" | "touch"

const deviceStore = valueStore<InputDevice>("keyboard")

export const inputDevice = deviceStore.get

export const useInputDevice = deviceStore.use

export const setInputDevice = deviceStore.set

export function followInputDevice(keys: HeldKeys, gamepad: GamepadState) {
  if (gamepad.family && gamepadTouched(gamepad)) setInputDevice(gamepad.family)
  else if (keys.size > 0) setInputDevice("keyboard")
}
