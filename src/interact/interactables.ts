import type { Vector3 } from "three"
import type { InputDevice } from "@/input/inputDevice"

export const OUT_OF_REACH = Infinity

export type Interactable = {
  carrying: () => boolean
  gapFrom: (center: Vector3) => number
  prompt: (device: InputDevice) => string | null
  interact: () => void
}

const interactables = new Set<Interactable>()

export function addInteractable(interactable: Interactable) {
  interactables.add(interactable)
  return () => void interactables.delete(interactable)
}

export function chooseInteractable(center: Vector3) {
  let nearest: Interactable | null = null
  let nearestGap = OUT_OF_REACH
  for (const interactable of interactables) {
    if (interactable.carrying()) return interactable
    const gap = interactable.gapFrom(center)
    if (gap >= nearestGap) continue
    nearest = interactable
    nearestGap = gap
  }
  return nearest
}
