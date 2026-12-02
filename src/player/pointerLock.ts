import { chosenOrbKind } from "@/orbs/orbPlacing"

export function canLockPointer() {
  return chosenOrbKind() === null
}

export function releasePointer() {
  if (document.pointerLockElement) document.exitPointerLock()
}
