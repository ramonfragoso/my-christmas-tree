import { chosenOrbKind } from "@/orbs/orbPlacing"
import { isPlayerFrozen } from "./playerSpawn"

export function canLockPointer() {
  return chosenOrbKind() === null && !isPlayerFrozen()
}

export function releasePointer() {
  if (document.pointerLockElement) document.exitPointerLock()
}
