import { valueStore } from "@/events/valueStore"
import { buttonLabel } from "@/input/inputButton"
import type { InputDevice } from "@/input/inputDevice"
import { INTERACT_BUTTON } from "./interactInput"

export const interactPrompt = valueStore<string | null>(null)

export function pressTo(device: InputDevice, does: string) {
  if (device === "touch") return does[0].toUpperCase() + does.slice(1)
  return `Press ${buttonLabel(INTERACT_BUTTON, device)} to ${does}`
}
