import type { InputDevice } from "@/input/inputDevice"

export const TRIAL_DEVICES = ["phone", "pc", "gamepad"] as const

export type TrialDevice = (typeof TRIAL_DEVICES)[number]

export function isTrialDevice(value: unknown): value is TrialDevice {
  return TRIAL_DEVICES.includes(value as TrialDevice)
}

export function trialDeviceOf(device: InputDevice): TrialDevice {
  if (device === "touch") return "phone"
  return device === "keyboard" ? "pc" : "gamepad"
}
