import type { GamepadState } from "@/input/gamepad"
import type { HeldKeys } from "@/input/useHeldKeys"

const GRAB_KEY = "KeyE"

export type GrabDevice = "keyboard" | "xbox" | "playstation"

const GRAB_LABEL: Record<GrabDevice, string> = {
  keyboard: "E",
  xbox: "A",
  playstation: "✕",
}

const AIM_LABEL: Record<GrabDevice, string> = {
  keyboard: "Right mouse",
  xbox: "LT",
  playstation: "L2",
}

const THROW_LABEL: Record<GrabDevice, string> = {
  keyboard: "Left mouse",
  xbox: "RT",
  playstation: "R2",
}

export function isGrabPressed(keys: HeldKeys, gamepad: GamepadState) {
  return keys.has(GRAB_KEY) || gamepad.pressed("south")
}

export function grabPrompt(device: GrabDevice) {
  return `Press ${GRAB_LABEL[device]} to grab`
}

export function carryPrompt(device: GrabDevice) {
  return `${GRAB_LABEL[device]} Release\n${AIM_LABEL[device]} Aim`
}

export function aimPrompt(device: GrabDevice) {
  return `${THROW_LABEL[device]} Throw (hold to charge)`
}
