import { buttonLabel } from "@/input/inputButton"
import type { InputDevice } from "@/input/inputDevice"
import { INTERACT_BUTTON } from "@/interact/interactInput"
import { pressTo } from "@/interact/interactPrompt"
import { AIM_LABELS, THROW_LABELS } from "@/throwing/aimInput"

export function grabPrompt(device: InputDevice) {
  return pressTo(device, "grab")
}

export function pullDownPrompt(device: InputDevice) {
  return pressTo(device, "pull down")
}

export function carryPrompt(device: InputDevice) {
  if (device === "touch") return "Release"
  return `${buttonLabel(INTERACT_BUTTON, device)} Release\n${AIM_LABELS[device]} Aim`
}

export function aimPrompt(device: InputDevice) {
  if (device === "touch") return null
  return `${THROW_LABELS[device]} Throw (hold to charge)`
}
