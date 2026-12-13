import { buttonLabel } from "@/input/inputButton"
import type { InputDevice } from "@/input/inputDevice"
import { INTERACT_BUTTON } from "@/interact/interactInput"
import { AIM_LABELS, THROW_LABELS } from "@/throwing/aimInput"

export function grabPrompt(device: InputDevice) {
  return `Press ${buttonLabel(INTERACT_BUTTON, device)} to grab`
}

export function pullDownPrompt(device: InputDevice) {
  return `Press ${buttonLabel(INTERACT_BUTTON, device)} to pull down`
}

export function carryPrompt(device: InputDevice) {
  return `${buttonLabel(INTERACT_BUTTON, device)} Release\n${AIM_LABELS[device]} Aim`
}

export function aimPrompt(device: InputDevice) {
  return `${THROW_LABELS[device]} Throw (hold to charge)`
}
